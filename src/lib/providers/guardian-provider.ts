import { getCategoryBySlug } from '@/config/categories';
import { SITE_CONFIG } from '@/config/site';
import { makeArticleId } from '@/lib/article-store';
import type { Article } from '@/types/news';
import type { NewsProvider, ProviderFetchOptions } from './types';

interface GuardianResult {
  id: string;
  sectionId: string;
  sectionName: string;
  webPublicationDate: string;
  webTitle: string;
  webUrl: string;
  fields?: {
    headline?: string;
    trailText?: string;
    standfirst?: string;
    byline?: string;
    thumbnail?: string;
    bodyText?: string;
  };
  tags?: { webTitle: string }[];
}

function stripTags(html?: string): string {
  if (!html) return '';
  return html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

function splitBodyText(bodyText?: string, fallbackSummary?: string): string[] {
  if (!bodyText || bodyText.trim().length < 40) {
    return fallbackSummary ? [fallbackSummary] : [];
  }
  // Guardian bodyText is often single-spaced sentences; split into clean editorial paragraphs (~3 sentences each)
  const sentences = bodyText
    .replace(/\s+/g, ' ')
    .trim()
    .match(/[^.!?]+[.!?]+(?:\s|$)/g);

  if (!sentences || sentences.length <= 3) {
    return [bodyText.trim()];
  }

  const paragraphs: string[] = [];
  for (let i = 0; i < sentences.length; i += 3) {
    paragraphs.push(sentences.slice(i, i + 3).join('').trim());
  }
  return paragraphs.slice(0, 18);
}

export class GuardianApiProvider implements NewsProvider {
  readonly id = 'guardian';
  readonly name = 'The Guardian Open Platform';
  readonly requiresKey = true;
  readonly historicalSince = '1999-01-01';

  private getApiKey(): string | undefined {
    const key = process.env.GUARDIAN_API_KEY?.trim();
    return key && key.length > 0 ? key : undefined;
  }

  isConfigured(): boolean {
    return Boolean(this.getApiKey());
  }

  private mapResult(item: GuardianResult, fallbackCategorySlug = 'world'): Article {
    const cat = getCategoryBySlug(fallbackCategorySlug);
    const title = item.fields?.headline || item.webTitle;
    const summary = stripTags(item.fields?.trailText || item.fields?.standfirst) || title;
    const paragraphs = splitBodyText(item.fields?.bodyText, summary);

    return {
      id: makeArticleId('guardian', item.id, title),
      title,
      subheading: stripTags(item.fields?.standfirst || item.fields?.trailText) || undefined,
      summary,
      paragraphs: paragraphs.length > 0 ? paragraphs : [summary],
      contentType: paragraphs.length >= 3 ? 'full' : 'excerpt',
      author: item.fields?.byline || 'The Guardian Staff',
      publishedAt: item.webPublicationDate,
      imageUrl: item.fields?.thumbnail,
      imageAlt: title,
      categorySlug: cat?.slug || fallbackCategorySlug,
      categoryName: cat?.name || item.sectionName || 'World / Global News',
      source: {
        id: 'the-guardian',
        name: 'The Guardian',
        url: 'https://www.theguardian.com'
      },
      originalUrl: item.webUrl,
      tags: item.tags?.map((t) => t.webTitle).slice(0, 6),
      provider: 'guardian'
    };
  }

  private async queryApi(params: URLSearchParams, categorySlug = 'world'): Promise<Article[]> {
    const apiKey = this.getApiKey();
    if (!apiKey) return [];

    params.set('api-key', apiKey);
    params.set('show-fields', 'headline,trailText,standfirst,byline,thumbnail,bodyText');
    params.set('show-tags', 'keyword');

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(`https://content.guardianapis.com/search?${params.toString()}`, {
        signal: controller.signal,
        headers: { 'User-Agent': SITE_CONFIG.userAgent },
        next: { revalidate: 300 }
      });
      clearTimeout(timer);
      if (!res.ok) return [];
      const data = await res.json();
      const results: GuardianResult[] = data?.response?.results || [];
      return results.map((item) => this.mapResult(item, categorySlug));
    } catch {
      return [];
    }
  }

  async fetchCategory(categorySlug: string, pageSize = 16): Promise<Article[]> {
    const category = getCategoryBySlug(categorySlug);
    const params = new URLSearchParams({
      'page-size': String(pageSize),
      'order-by': 'newest'
    });
    if (category?.guardianSection) {
      params.set('section', category.guardianSection);
    }
    if (category?.guardianQuery) {
      params.set('q', category.guardianQuery);
    }
    return this.queryApi(params, categorySlug);
  }

  async search(options: ProviderFetchOptions): Promise<Article[]> {
    const params = new URLSearchParams({
      'page-size': String(options.pageSize || 24),
      'order-by': options.sort === 'oldest' ? 'oldest' : options.sort === 'newest' ? 'newest' : 'relevance'
    });
    if (options.query) params.set('q', options.query);
    if (options.fromDate) params.set('from-date', options.fromDate);
    if (options.toDate) params.set('to-date', options.toDate);
    if (options.categorySlug) {
      const cat = getCategoryBySlug(options.categorySlug);
      if (cat?.guardianSection) params.set('section', cat.guardianSection);
      if (!options.query && cat?.guardianQuery) params.set('q', cat.guardianQuery);
    }
    return this.queryApi(params, options.categorySlug || 'world');
  }

  async fetchByDate(date: string, categorySlug?: string, endDate?: string): Promise<Article[]> {
    return this.search({
      fromDate: date,
      toDate: endDate || date,
      categorySlug,
      sort: 'newest',
      pageSize: 30
    });
  }
}
