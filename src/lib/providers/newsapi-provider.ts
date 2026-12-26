import { getCategoryBySlug } from '@/config/categories';
import { SITE_CONFIG } from '@/config/site';
import { makeArticleId } from '@/lib/article-store';
import type { Article } from '@/types/news';
import type { NewsProvider, ProviderFetchOptions } from './types';

interface NewsApiItem {
  source?: { id?: string | null; name?: string };
  author?: string | null;
  title?: string;
  description?: string | null;
  url?: string;
  urlToImage?: string | null;
  publishedAt?: string;
  content?: string | null;
}

export class NewsApiProvider implements NewsProvider {
  readonly id = 'newsapi';
  readonly name = 'NewsAPI.org';
  readonly requiresKey = true;

  private getApiKey(): string | undefined {
    const key = process.env.NEWSAPI_KEY?.trim();
    return key && key.length > 0 ? key : undefined;
  }

  isConfigured(): boolean {
    return Boolean(this.getApiKey());
  }

  private mapItem(item: NewsApiItem, categorySlug = 'world'): Article | null {
    if (!item.title || !item.url || item.title === '[Removed]') return null;
    const cat = getCategoryBySlug(categorySlug);
    const cleanedContent = (item.content || '').replace(/\[\+\d+\s+chars\]$/, '').trim();
    const summary = item.description || cleanedContent || item.title;
    const paragraphs = [item.description, cleanedContent]
      .filter((p): p is string => Boolean(p && p.trim().length > 15))
      .filter((p, idx, arr) => arr.indexOf(p) === idx);

    return {
      id: makeArticleId('newsapi', item.url, item.title),
      title: item.title,
      summary,
      paragraphs: paragraphs.length > 0 ? paragraphs : [summary],
      contentType: 'excerpt',
      author: item.author || item.source?.name || 'Wire Desk',
      publishedAt: item.publishedAt || new Date().toISOString(),
      imageUrl: item.urlToImage || undefined,
      imageAlt: item.title,
      categorySlug: cat?.slug || categorySlug,
      categoryName: cat?.name || 'World / Global News',
      source: {
        id: item.source?.id || 'newsapi',
        name: item.source?.name || 'NewsAPI Publisher',
        url: new URL(item.url).origin
      },
      originalUrl: item.url,
      provider: 'newsapi'
    };
  }

  async fetchCategory(categorySlug: string, pageSize = 15): Promise<Article[]> {
    const cat = getCategoryBySlug(categorySlug);
    return this.search({
      query: cat?.keywords.slice(0, 3).join(' OR ') || categorySlug,
      categorySlug,
      sort: 'newest',
      pageSize
    });
  }

  async search(options: ProviderFetchOptions): Promise<Article[]> {
    const apiKey = this.getApiKey();
    if (!apiKey || !options.query) return [];

    const params = new URLSearchParams({
      q: options.query,
      language: 'en',
      pageSize: String(Math.min(options.pageSize || 20, 40)),
      sortBy: options.sort === 'newest' ? 'publishedAt' : 'relevancy'
    });
    if (options.fromDate) params.set('from', options.fromDate);
    if (options.toDate) params.set('to', options.toDate);

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7000);
      const res = await fetch(`https://newsapi.org/v2/everything?${params.toString()}`, {
        signal: controller.signal,
        headers: {
          'X-Api-Key': apiKey,
          'User-Agent': SITE_CONFIG.userAgent
        },
        next: { revalidate: 300 }
      });
      clearTimeout(timer);
      if (!res.ok) return [];
      const data = await res.json();
      const items: NewsApiItem[] = data?.articles || [];
      return items
        .map((item) => this.mapItem(item, options.categorySlug || 'world'))
        .filter((a): a is Article => a !== null);
    } catch {
      return [];
    }
  }
}
