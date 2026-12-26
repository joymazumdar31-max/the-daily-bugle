import { CATEGORIES, getCategoryBySlug, HOMEPAGE_CATEGORY_SECTIONS } from '@/config/categories';
import { getRelatedStoredArticles, getStoredArticle, rememberArticles } from '@/lib/article-store';
import { feedCache } from '@/lib/cache';
import { clampArchiveDate, formatEditorialDate, getTodayISO, shiftDateISO } from '@/lib/date';
import { deduplicateArticles } from '@/lib/deduplicate';
import type {
  ArchiveResponse,
  Article,
  HomepageData,
  NewsFeedResponse,
  ProviderStatus,
  SearchResponse,
  TrendingTopic
} from '@/types/news';
import { GdeltProvider } from './gdelt-provider';
import { GuardianApiProvider } from './guardian-provider';
import { NewsApiProvider } from './newsapi-provider';
import { NytApiProvider } from './nyt-provider';
import { RssFeedProvider } from './rss-provider';
import { WikiArchiveProvider } from './wiki-archive-provider';

const guardianProvider = new GuardianApiProvider();
const rssProvider = new RssFeedProvider();
const nytProvider = new NytApiProvider();
const newsApiProvider = new NewsApiProvider();
const gdeltProvider = new GdeltProvider();
const wikiArchiveProvider = new WikiArchiveProvider();

const FIVE_MINUTES = 5 * 60 * 1000;
const FIFTEEN_MINUTES = 15 * 60 * 1000;

export function getProviderStatuses(): ProviderStatus[] {
  return [
    {
      id: guardianProvider.id,
      name: guardianProvider.name,
      active: guardianProvider.isConfigured(),
      requiresKey: true,
      historicalSince: '1999-01-01',
      note: guardianProvider.isConfigured()
        ? 'Active: full-text articles and daily archive since 1999.'
        : 'Add free GUARDIAN_API_KEY in .env.local for full-text articles and daily archives back to 1999.'
    },
    {
      id: rssProvider.id,
      name: rssProvider.name,
      active: true,
      requiresKey: false,
      note: 'Active: live multi-publisher RSS wire (The Guardian, BBC News, The Hindu, TechCrunch, Space.com, CoinDesk).'
    },
    {
      id: wikiArchiveProvider.id,
      name: wikiArchiveProvider.name,
      active: true,
      requiresKey: false,
      historicalSince: '2000-01-01',
      note: 'Active: zero-key historical archive (2000–present) via Wikipedia Current Events and Wikimedia On This Day.'
    },
    {
      id: nytProvider.id,
      name: nytProvider.name,
      active: nytProvider.isConfigured(),
      requiresKey: true,
      historicalSince: '1851-09-18',
      note: nytProvider.isConfigured()
        ? 'Active: historical archive metadata & abstracts back to 1851.'
        : 'Optional: add free NYT_API_KEY for New York Times historical archive coverage.'
    },
    {
      id: newsApiProvider.id,
      name: newsApiProvider.name,
      active: newsApiProvider.isConfigured(),
      requiresKey: true,
      note: newsApiProvider.isConfigured()
        ? 'Active: multi-source headlines (free tier limited to dev/localhost & 30-day lookback).'
        : 'Optional: add NEWSAPI_KEY (note: free plan is development-only with 24h delay).'
    },
    {
      id: gdeltProvider.id,
      name: gdeltProvider.name,
      active: gdeltProvider.isConfigured(),
      requiresKey: false,
      note: gdeltProvider.isConfigured()
        ? 'Active: global news index (rate-limited to 1 request per 5 seconds).'
        : 'Optional: set ENABLE_GDELT=true to include GDELT DOC 2.0 in search.'
    }
  ];
}

/**
 * Extracts real trending topics from currently fetched live headlines (never fabricated).
 */
export function extractTrendingTopics(articles: Article[], limit = 8): TrendingTopic[] {
  const stopPhrases = new Set([
    'The', 'This', 'That', 'With', 'From', 'After', 'Over', 'Into', 'About', 'More',
    'New', 'Live', 'Watch', 'Video', 'News', 'Report', 'Update', 'Says', 'Will',
    'Could', 'Would', 'Should', 'How', 'Why', 'What', 'When', 'Where', 'Who',
    'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday',
    'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August',
    'September', 'October', 'November', 'December', 'Today', 'World', 'Global'
  ]);

  const counts = new Map<string, { count: number; categorySlug?: string }>();

  for (const article of articles) {
    // 1. Prefer explicit publisher tags when available
    if (article.tags && article.tags.length > 0) {
      for (const rawTag of article.tags) {
        const tag = rawTag.trim();
        if (tag.length < 3 || tag.length > 28 || stopPhrases.has(tag)) continue;
        const prev = counts.get(tag) || { count: 0, categorySlug: article.categorySlug };
        counts.set(tag, { count: prev.count + 2, categorySlug: prev.categorySlug });
      }
    }

    // 2. Also extract capitalized multi-word or notable proper nouns from headlines
    const matches = article.title.match(/\b[A-Z][a-zA-Z]{2,}(?:\s+[A-Z][a-zA-Z]{2,}){0,2}\b/g) || [];
    const seenInTitle = new Set<string>();
    for (const phrase of matches) {
      const cleaned = phrase.trim();
      if (cleaned.length < 3 || stopPhrases.has(cleaned) || seenInTitle.has(cleaned)) continue;
      seenInTitle.add(cleaned);
      const prev = counts.get(cleaned) || { count: 0, categorySlug: article.categorySlug };
      counts.set(cleaned, { count: prev.count + 1, categorySlug: prev.categorySlug });
    }
  }

  return Array.from(counts.entries())
    .filter(([, meta]) => meta.count >= 2)
    .sort((a, b) => b[1].count - a[1].count)
    .slice(0, limit)
    .map(([label, meta]) => ({
      label,
      query: label,
      count: meta.count,
      categorySlug: meta.categorySlug
    }));
}

export async function getCategoryFeed(categorySlug: string, pageSize = 20): Promise<NewsFeedResponse> {
  const normalizedSlug = categorySlug.toLowerCase();
  const cacheKey = `category:${normalizedSlug}:${pageSize}`;
  const cached = feedCache.get(cacheKey) as NewsFeedResponse | undefined;
  if (cached) return cached;

  const providersUsed: string[] = [];
  const tasks: Promise<Article[]>[] = [];

  if (guardianProvider.isConfigured()) {
    providersUsed.push(guardianProvider.name);
    tasks.push(guardianProvider.fetchCategory(normalizedSlug, pageSize));
  }

  providersUsed.push(rssProvider.name);
  tasks.push(rssProvider.fetchCategory(normalizedSlug, pageSize));

  if (newsApiProvider.isConfigured()) {
    providersUsed.push(newsApiProvider.name);
    tasks.push(newsApiProvider.fetchCategory(normalizedSlug, 10));
  }

  const results = await Promise.all(tasks);
  const deduped = deduplicateArticles(results.flat()).slice(0, pageSize);
  rememberArticles(deduped);

  const response: NewsFeedResponse = {
    articles: deduped,
    total: deduped.length,
    providersUsed,
    notice:
      deduped.length === 0
        ? 'Live news providers are temporarily unreachable or returned no articles for this section. Please try refreshing in a moment.'
        : undefined,
    fetchedAt: new Date().toISOString()
  };

  if (deduped.length > 0) {
    feedCache.set(cacheKey, response, FIVE_MINUTES);
  }
  return response;
}

export async function getLatestFeed(limit = 30): Promise<NewsFeedResponse> {
  const cacheKey = `latest:${limit}`;
  const cached = feedCache.get(cacheKey) as NewsFeedResponse | undefined;
  if (cached) return cached;

  const coreSlugs = ['world', 'india', 'business', 'technology', 'science', 'sports', 'entertainment', 'politics'];
  const feeds = await Promise.all(coreSlugs.map((slug) => getCategoryFeed(slug, 8)));

  const providersSet = new Set<string>();
  const allArticles: Article[] = [];
  for (const feed of feeds) {
    feed.providersUsed.forEach((p) => providersSet.add(p));
    allArticles.push(...feed.articles);
  }

  const deduped = deduplicateArticles(allArticles).slice(0, limit);
  rememberArticles(deduped);

  const response: NewsFeedResponse = {
    articles: deduped,
    total: deduped.length,
    providersUsed: Array.from(providersSet),
    notice:
      deduped.length === 0
        ? 'Unable to reach live news feeds right now. Check your network connection or API key configuration.'
        : undefined,
    fetchedAt: new Date().toISOString()
  };

  if (deduped.length > 0) {
    feedCache.set(cacheKey, response, FIVE_MINUTES);
  }
  return response;
}

export async function getHomepageData(): Promise<HomepageData> {
  const cacheKey = 'homepage:v1';
  const cached = feedCache.get(cacheKey) as HomepageData | undefined;
  if (cached) return cached;

  const requiredSlugs = [
    'world',
    'india',
    'business',
    'finance',
    'technology',
    'artificial-intelligence',
    'sports',
    'entertainment',
    'science'
  ];

  const feedMap = new Map<string, NewsFeedResponse>();
  const results = await Promise.all(
    requiredSlugs.map(async (slug) => [slug, await getCategoryFeed(slug, 10)] as const)
  );
  for (const [slug, res] of results) {
    feedMap.set(slug, res);
  }

  const providersSet = new Set<string>();
  const allArticles: Article[] = [];
  for (const res of Array.from(feedMap.values())) {
    res.providersUsed.forEach((p) => providersSet.add(p));
    allArticles.push(...res.articles);
  }

  const combined = deduplicateArticles(allArticles);
  rememberArticles(combined);

  // Breaking stories: genuinely recent stories (published within the last 6 hours)
  const sixHoursAgo = Date.now() - 6 * 60 * 60 * 1000;
  const breaking = combined
    .filter((a) => new Date(a.publishedAt).getTime() >= sixHoursAgo)
    .slice(0, 4)
    .map((a) => ({ ...a, isBreaking: true }));

  // Lead story: top recent story with a high-quality image
  const leadStory = combined.find((a) => Boolean(a.imageUrl)) || combined[0] || null;
  const supportingStories = combined
    .filter((a) => a.id !== leadStory?.id)
    .slice(0, 4);

  const usedTopIds = new Set<string>([
    ...(leadStory ? [leadStory.id] : []),
    ...supportingStories.map((s) => s.id)
  ]);

  const categorySections = HOMEPAGE_CATEGORY_SECTIONS.map((section) => {
    const merged = deduplicateArticles(
      section.sourceSlugs.flatMap((slug) => feedMap.get(slug)?.articles || [])
    );
    const preferred = merged.filter((a) => !usedTopIds.has(a.id));
    const finalArticles = (preferred.length >= 3 ? preferred : merged).slice(0, 4);
    return {
      slug: section.slug,
      title: section.title,
      viewAllSlug: section.viewAllSlug,
      articles: finalArticles
    };
  });

  const latestFeed = combined.slice(0, 14);
  const trendingTopics = extractTrendingTopics(combined, 8);

  const data: HomepageData = {
    breaking,
    leadStory,
    supportingStories,
    categorySections,
    latestFeed,
    trendingTopics,
    providersUsed: Array.from(providersSet),
    notice:
      combined.length === 0
        ? 'Live news providers could not be reached. Please verify internet connectivity or configure API keys in .env.local.'
        : undefined,
    fetchedAt: new Date().toISOString()
  };

  if (combined.length > 0) {
    feedCache.set(cacheKey, data, FIVE_MINUTES);
  }
  return data;
}

export async function getArchiveNews(
  rawDate: string,
  categorySlug?: string,
  rawEndDate?: string
): Promise<ArchiveResponse> {
  const todayISO = getTodayISO();
  const date = clampArchiveDate(rawDate, todayISO);
  const endDate = rawEndDate ? clampArchiveDate(rawEndDate, todayISO) : undefined;
  const effectiveEnd = endDate && endDate >= date ? endDate : undefined;
  const cleanCategory =
    categorySlug && categorySlug !== 'all' && getCategoryBySlug(categorySlug)
      ? categorySlug
      : undefined;

  const cacheKey = `archive:${date}:${effectiveEnd || date}:${cleanCategory || 'all'}`;
  const cached = feedCache.get(cacheKey) as ArchiveResponse | undefined;
  if (cached) return cached;

  const providersUsed: string[] = [];
  const tasks: Promise<Article[]>[] = [];

  if (guardianProvider.isConfigured()) {
    providersUsed.push(guardianProvider.name);
    tasks.push(guardianProvider.fetchByDate(date, cleanCategory, effectiveEnd));
  }

  if (nytProvider.isConfigured()) {
    providersUsed.push(nytProvider.name);
    tasks.push(nytProvider.fetchByDate(date, cleanCategory, effectiveEnd));
  }

  // If querying recent dates (today or within last 30 days) and no keyed API returned full data, also check RSS wire
  const thirtyDaysAgo = shiftDateISO(todayISO, -30);
  if (date >= thirtyDaysAgo) {
    providersUsed.push(rssProvider.name);
    tasks.push(
      (async () => {
        const items = cleanCategory
          ? await rssProvider.fetchCategory(cleanCategory, 25)
          : (await getLatestFeed(50)).articles;
        const maxDate = effectiveEnd || date;
        return items.filter((item) => {
          const itemDate = item.publishedAt.slice(0, 10);
          return itemDate >= date && itemDate <= maxDate;
        });
      })()
    );
  }

  // Always include Wikimedia Historical Archive for single-day queries (2000–present, zero-key)
  if (!effectiveEnd || effectiveEnd === date) {
    providersUsed.push(wikiArchiveProvider.name);
    tasks.push(wikiArchiveProvider.fetchByDate(date, cleanCategory));
  } else {
    // For multi-day ranges without Guardian/NYT keys, sample up to 3 recent dates in the range from wiki-archive
    providersUsed.push(wikiArchiveProvider.name);
    tasks.push(wikiArchiveProvider.fetchByDate(effectiveEnd, cleanCategory));
  }

  const results = await Promise.all(tasks);
  const articles = deduplicateArticles(results.flat());
  rememberArticles(articles);

  const hasDeepArchiveKey = guardianProvider.isConfigured() || nytProvider.isConfigured();
  let coverageLevel: ArchiveResponse['coverageLevel'] = 'full';
  let notice: string | undefined;

  if (articles.length === 0) {
    coverageLevel = 'unavailable';
    notice = hasDeepArchiveKey
      ? `No published articles were found in the configured archives for ${formatEditorialDate(date)}${cleanCategory ? ` in ${getCategoryBySlug(cleanCategory)?.name}` : ''}. Try clearing the category filter or choosing an adjacent date.`
      : `Limited zero-key archive coverage for ${formatEditorialDate(date)}${cleanCategory ? ` in ${getCategoryBySlug(cleanCategory)?.name}` : ''}. Free Wikimedia historical digests do not index every category on every date. Add a free GUARDIAN_API_KEY (1999–present) or NYT_API_KEY (1851–present) in .env.local for complete daily archival coverage.`;
  } else if (!hasDeepArchiveKey && date < thirtyDaysAgo) {
    coverageLevel = 'summary';
    notice = `Showing verified historical records from Wikimedia's public archive for ${formatEditorialDate(date)}. For full-text newspaper articles from 2000 onward across all 25 categories, configure a free GUARDIAN_API_KEY or NYT_API_KEY in .env.local.`;
  }

  const response: ArchiveResponse = {
    date,
    endDate: effectiveEnd,
    category: cleanCategory,
    articles,
    total: articles.length,
    providersUsed: Array.from(new Set(providersUsed)),
    coverageLevel,
    notice,
    fetchedAt: new Date().toISOString()
  };

  feedCache.set(cacheKey, response, FIFTEEN_MINUTES);
  return response;
}

export async function searchNews(
  rawQuery: string,
  sort: 'relevance' | 'newest' | 'oldest' = 'relevance',
  categorySlug?: string
): Promise<SearchResponse> {
  const query = rawQuery.trim();
  const cleanCategory =
    categorySlug && categorySlug !== 'all' && getCategoryBySlug(categorySlug)
      ? categorySlug
      : undefined;

  // Build helpful suggestions from category names + popular topics
  const categorySuggestions = CATEGORIES.filter((c) =>
    query ? c.name.toLowerCase().includes(query.toLowerCase()) : false
  ).map((c) => c.name);

  const defaultSuggestions = [
    'Artificial Intelligence',
    'India Economy',
    'Climate Change',
    'Space Exploration',
    'Global Markets',
    'Cricket'
  ];

  if (!query) {
    return {
      query: '',
      sort,
      category: cleanCategory,
      articles: [],
      total: 0,
      providersUsed: [],
      suggestions: defaultSuggestions,
      fetchedAt: new Date().toISOString()
    };
  }

  const cacheKey = `search:${query.toLowerCase()}:${sort}:${cleanCategory || 'all'}`;
  const cached = feedCache.get(cacheKey) as SearchResponse | undefined;
  if (cached) return cached;

  const providersUsed: string[] = [];
  const tasks: Promise<Article[]>[] = [];

  if (guardianProvider.isConfigured()) {
    providersUsed.push(guardianProvider.name);
    tasks.push(guardianProvider.search({ query, sort, categorySlug: cleanCategory, pageSize: 24 }));
  }

  if (nytProvider.isConfigured()) {
    providersUsed.push(nytProvider.name);
    tasks.push(nytProvider.search({ query, sort, categorySlug: cleanCategory, pageSize: 12 }));
  }

  if (newsApiProvider.isConfigured()) {
    providersUsed.push(newsApiProvider.name);
    tasks.push(newsApiProvider.search({ query, sort, categorySlug: cleanCategory, pageSize: 15 }));
  }

  if (gdeltProvider.isConfigured()) {
    providersUsed.push(gdeltProvider.name);
    tasks.push(gdeltProvider.search({ query, categorySlug: cleanCategory, pageSize: 12 }));
  }

  providersUsed.push(rssProvider.name);
  tasks.push(rssProvider.search({ query, categorySlug: cleanCategory, pageSize: 24 }));

  const results = await Promise.all(tasks);
  let articles = deduplicateArticles(results.flat());

  if (sort === 'newest') {
    articles = articles.sort(
      (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );
  } else if (sort === 'oldest') {
    articles = articles.sort(
      (a, b) => new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime()
    );
  } else {
    // Relevance boost: title matches rank ahead of summary-only matches
    const qLower = query.toLowerCase();
    articles = articles.sort((a, b) => {
      const aTitle = a.title.toLowerCase().includes(qLower) ? 2 : 0;
      const bTitle = b.title.toLowerCase().includes(qLower) ? 2 : 0;
      if (bTitle !== aTitle) return bTitle - aTitle;
      return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
    });
  }

  rememberArticles(articles);

  const response: SearchResponse = {
    query,
    sort,
    category: cleanCategory,
    articles,
    total: articles.length,
    providersUsed: Array.from(new Set(providersUsed)),
    suggestions: categorySuggestions.length > 0 ? categorySuggestions : defaultSuggestions,
    notice:
      articles.length === 0 && !guardianProvider.isConfigured()
        ? 'Live RSS search covers current wire stories only. Add a free GUARDIAN_API_KEY or NYT_API_KEY in .env.local to search millions of historical articles.'
        : undefined,
    fetchedAt: new Date().toISOString()
  };

  feedCache.set(cacheKey, response, FIVE_MINUTES);
  return response;
}

export async function getArticleWithRelated(id: string): Promise<{
  article: Article | null;
  related: Article[];
}> {
  let article = getStoredArticle(id);

  // Warm the store from homepage feeds if server restarted before user opened a bookmarked link
  if (!article) {
    await getHomepageData();
    article = getStoredArticle(id);
  }

  if (!article) {
    return { article: null, related: [] };
  }

  let related = getRelatedStoredArticles(article, 4);
  if (related.length < 3) {
    const catFeed = await getCategoryFeed(article.categorySlug, 8);
    related = catFeed.articles.filter((a) => a.id !== article!.id).slice(0, 4);
  }

  return { article, related };
}
