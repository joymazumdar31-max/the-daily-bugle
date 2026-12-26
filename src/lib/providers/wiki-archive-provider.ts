import { CATEGORIES, getCategoryBySlug } from '@/config/categories';
import { SITE_CONFIG } from '@/config/site';
import { makeArticleId } from '@/lib/article-store';
import { MONTH_NAMES } from '@/lib/date';
import type { Article } from '@/types/news';
import type { NewsProvider, ProviderFetchOptions } from './types';

function decodeHtml(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#8211;/g, '–')
    .replace(/&#8212;/g, '—')
    .replace(/&nbsp;/g, ' ');
}

function stripTags(html: string): string {
  return decodeHtml(html).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
}

function inferCategoryFromHeadingAndText(heading: string, text: string): { slug: string; name: string } {
  const combined = `${heading} ${text}`.toLowerCase();
  if (combined.includes('india') || combined.includes('new delhi') || combined.includes('mumbai')) {
    return { slug: 'india', name: 'India' };
  }
  if (combined.includes('artificial intelligence') || combined.includes('openai') || combined.includes('machine learning')) {
    return { slug: 'artificial-intelligence', name: 'Artificial Intelligence' };
  }
  if (combined.includes('nasa') || combined.includes('isro') || combined.includes('spacex') || combined.includes('space')) {
    return { slug: 'space', name: 'Space' };
  }
  if (combined.includes('sport') || combined.includes('olympic') || combined.includes('cricket') || combined.includes('football')) {
    return { slug: 'sports', name: 'Sports' };
  }
  if (combined.includes('business') || combined.includes('economy') || combined.includes('bank') || combined.includes('market')) {
    return { slug: 'business', name: 'Business' };
  }
  if (combined.includes('science') || combined.includes('technology') || combined.includes('software')) {
    return { slug: 'technology', name: 'Technology' };
  }
  if (combined.includes('health') || combined.includes('who') || combined.includes('vaccine') || combined.includes('medicine')) {
    return { slug: 'health', name: 'Health' };
  }
  if (combined.includes('law') || combined.includes('crime') || combined.includes('court') || combined.includes('arrest')) {
    return { slug: 'crime-justice', name: 'Crime & Justice' };
  }
  if (combined.includes('politics') || combined.includes('election') || combined.includes('parliament')) {
    return { slug: 'politics', name: 'Politics' };
  }
  if (combined.includes('international relations') || combined.includes('diplomacy') || combined.includes('treaty')) {
    return { slug: 'international-relations', name: 'International Relations' };
  }
  if (combined.includes('environment') || combined.includes('climate') || combined.includes('earthquake')) {
    return { slug: 'environment', name: 'Environment' };
  }
  if (combined.includes('arts') || combined.includes('culture') || combined.includes('film') || combined.includes('music')) {
    return { slug: 'entertainment', name: 'Entertainment' };
  }
  return { slug: 'world', name: 'World / Global News' };
}

/**
 * Fetches Wikipedia's Portal:Current_events/YYYY_Month_D (available daily from ~2006 to present)
 * and extracts real historical news items with their original publisher citations.
 */
async function fetchPortalCurrentEvents(dateStr: string): Promise<Article[]> {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return [];
  const monthName = MONTH_NAMES[m - 1];
  const pageTitle = `Portal:Current_events/${y}_${monthName}_${d}`;
  const url = `https://en.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(pageTitle)}&prop=text&format=json`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7500);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': SITE_CONFIG.userAgent },
      next: { revalidate: 86400 }
    });
    clearTimeout(timer);
    if (!res.ok) return [];
    const data = await res.json();
    const html: string | undefined = data?.parse?.text?.['*'];
    if (!html) return [];

    const articles: Article[] = [];
    // Split by section headings (<p><b>Topic</b></p> or <div class="current-events-content">)
    const contentMatch = html.match(/<div class="current-events-content[^"]*">([\s\S]*?)<\/div>/i);
    const body = contentMatch ? contentMatch[1] : html;

    let currentHeading = 'World';
    const tokenRegex = /<p><b>([^<]+)<\/b><\/p>|<li[^>]*>([\s\S]*?)<\/li>/gi;
    let match: RegExpExecArray | null;

    while ((match = tokenRegex.exec(body)) !== null) {
      if (match[1]) {
        currentHeading = stripTags(match[1]);
        continue;
      }
      const rawLi = match[2];
      if (!rawLi || rawLi.includes('<ul>')) continue; // Skip wrapper <li> that only groups sub-bullets

      const cleanText = stripTags(rawLi).replace(/\(\s*[^)]+\s*\)\s*$/, '').trim();
      if (cleanText.length < 30) continue;

      // Extract external citation link if present
      const extMatch = rawLi.match(/<a[^>]+class="external text"[^>]+href="(https?:\/\/[^"]+)"[^>]*>([^<]+)<\/a>/i);
      const sourceUrl = extMatch
        ? decodeHtml(extMatch[1])
        : `https://en.wikipedia.org/wiki/${encodeURIComponent(pageTitle)}`;
      const sourceName = extMatch ? stripTags(extMatch[2]) : 'Wikipedia Current Events Archive';

      // Extract headline (first sentence) and context
      const firstSentenceEnd = cleanText.search(/[.!?](?:\s|$)/);
      const title =
        firstSentenceEnd > 20 && firstSentenceEnd < 180
          ? cleanText.slice(0, firstSentenceEnd + 1)
          : cleanText.slice(0, 140) + (cleanText.length > 140 ? '…' : '');

      const inferred = inferCategoryFromHeadingAndText(currentHeading, cleanText);

      articles.push({
        id: makeArticleId('wiki-archive', `${dateStr}:${title}`, title),
        title,
        subheading: `${currentHeading} · Historical Archive (${monthName} ${d}, ${y})`,
        summary: cleanText,
        paragraphs: [
          cleanText,
          `Recorded in the ${monthName} ${d}, ${y} historical news ledger under ${currentHeading}. Original reporting attributed to ${sourceName}.`
        ],
        contentType: 'archive-entry',
        author: sourceName,
        publishedAt: `${dateStr}T12:00:00.000Z`,
        categorySlug: inferred.slug,
        categoryName: inferred.name,
        source: {
          id: 'wiki-current-events',
          name: sourceName,
          url: sourceUrl
        },
        originalUrl: sourceUrl,
        tags: [currentHeading, String(y)],
        provider: 'wiki-archive'
      });
    }

    return articles;
  } catch {
    return [];
  }
}

/**
 * Fallback for 2000–2005 (and any date where Portal:Current_events has no daily page):
 * Queries Wikimedia's On This Day REST API for MM/DD and filters strictly to events
 * that occurred in the exact requested year.
 */
async function fetchOnThisDayExactYear(dateStr: string): Promise<Article[]> {
  const [y, m, d] = dateStr.split('-').map(Number);
  if (!y || !m || !d) return [];
  const mm = String(m).padStart(2, '0');
  const dd = String(d).padStart(2, '0');
  const url = `https://en.wikipedia.org/api/rest_v1/feed/onthisday/events/${mm}/${dd}`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7500);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': SITE_CONFIG.userAgent },
      next: { revalidate: 86400 }
    });
    clearTimeout(timer);
    if (!res.ok) return [];
    const data = await res.json();
    const events: {
      text: string;
      year: number;
      pages?: {
        titles?: { normalized?: string };
        extract?: string;
        thumbnail?: { source?: string };
        content_urls?: { desktop?: { page?: string } };
      }[];
    }[] = data?.events || [];

    const exactMatches = events.filter((ev) => ev.year === y);
    const monthName = MONTH_NAMES[m - 1];

    return exactMatches.map((ev) => {
      const primaryPage = ev.pages?.[0];
      const pageUrl =
        primaryPage?.content_urls?.desktop?.page ||
        `https://en.wikipedia.org/wiki/${encodeURIComponent(`${monthName}_${d}`)}`;
      const inferred = inferCategoryFromHeadingAndText('', ev.text);
      const paragraphs = [ev.text];
      if (primaryPage?.extract && primaryPage.extract !== ev.text) {
        paragraphs.push(primaryPage.extract);
      }

      return {
        id: makeArticleId('wiki-otd', `${dateStr}:${ev.text}`, ev.text),
        title: ev.text,
        subheading: `Historical Record · ${monthName} ${d}, ${y}`,
        summary: primaryPage?.extract || ev.text,
        paragraphs,
        contentType: 'archive-entry' as const,
        author: 'Wikimedia Historical Archive',
        publishedAt: `${dateStr}T12:00:00.000Z`,
        imageUrl: primaryPage?.thumbnail?.source,
        imageAlt: primaryPage?.titles?.normalized || ev.text,
        categorySlug: inferred.slug,
        categoryName: inferred.name,
        source: {
          id: 'wikimedia-archive',
          name: 'Wikipedia Historical Record',
          url: pageUrl
        },
        originalUrl: pageUrl,
        tags: ['Historical Archive', String(y)],
        provider: 'wiki-archive'
      };
    });
  } catch {
    return [];
  }
}

export class WikiArchiveProvider implements NewsProvider {
  readonly id = 'wiki-archive';
  readonly name = 'Wikimedia Historical News Archive';
  readonly requiresKey = false;
  readonly historicalSince = '2000-01-01';

  isConfigured(): boolean {
    return true;
  }

  async fetchCategory(): Promise<Article[]> {
    return [];
  }

  async search(_options: ProviderFetchOptions): Promise<Article[]> {
    return [];
  }

  async fetchByDate(date: string, categorySlug?: string): Promise<Article[]> {
    let articles = await fetchPortalCurrentEvents(date);
    if (articles.length === 0) {
      articles = await fetchOnThisDayExactYear(date);
    }

    if (categorySlug && categorySlug !== 'all') {
      const cat = getCategoryBySlug(categorySlug);
      if (cat) {
        const keywords = cat.keywords;
        const filtered = articles.filter((a) => {
          if (a.categorySlug === cat.slug) return true;
          const text = `${a.title} ${a.summary} ${(a.tags || []).join(' ')}`.toLowerCase();
          return keywords.some((kw) => text.includes(kw));
        });
        return filtered;
      }
    }

    return articles;
  }
}

export function listAllCategorySlugs(): string[] {
  return CATEGORIES.map((c) => c.slug);
}
