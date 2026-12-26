import { getCategoryBySlug } from '@/config/categories';
import { SITE_CONFIG } from '@/config/site';
import { makeArticleId } from '@/lib/article-store';
import type { Article } from '@/types/news';
import type { NewsProvider, ProviderFetchOptions } from './types';

interface NytDoc {
  _id: string;
  web_url: string;
  snippet?: string;
  abstract?: string;
  lead_paragraph?: string;
  pub_date: string;
  headline?: { main?: string };
  byline?: { original?: string };
  multimedia?: { url: string; subtype?: string }[];
  news_desk?: string;
  keywords?: { value: string }[];
}

export class NytApiProvider implements NewsProvider {
  readonly id = 'nyt';
  readonly name = 'The New York Times Article Search API';
  readonly requiresKey = true;
  readonly historicalSince = '1851-09-18';

  private getApiKey(): string | undefined {
    const key = process.env.NYT_API_KEY?.trim();
    return key && key.length > 0 ? key : undefined;
  }

  isConfigured(): boolean {
    return Boolean(this.getApiKey());
  }

  private mapDoc(doc: NytDoc, categorySlug = 'world'): Article {
    const cat = getCategoryBySlug(categorySlug);
    const title = doc.headline?.main || 'Untitled Dispatch';
    const summary = doc.abstract || doc.snippet || title;
    const paragraphs = [doc.abstract, doc.lead_paragraph]
      .filter((p): p is string => Boolean(p && p.trim().length > 10))
      .filter((p, idx, arr) => arr.indexOf(p) === idx);

    const media = doc.multimedia?.find((m) => m.url);
    const imageUrl = media
      ? media.url.startsWith('http')
        ? media.url
        : `https://www.nytimes.com/${media.url}`
      : undefined;

    return {
      id: makeArticleId('nyt', doc._id || doc.web_url, title),
      title,
      summary,
      paragraphs: paragraphs.length > 0 ? paragraphs : [summary],
      contentType: 'excerpt',
      author: doc.byline?.original?.replace(/^By\s+/i, '') || 'The New York Times',
      publishedAt: doc.pub_date,
      imageUrl,
      imageAlt: title,
      categorySlug: cat?.slug || categorySlug,
      categoryName: cat?.name || doc.news_desk || 'World / Global News',
      source: {
        id: 'nyt',
        name: 'The New York Times',
        url: 'https://www.nytimes.com'
      },
      originalUrl: doc.web_url,
      tags: doc.keywords?.map((k) => k.value).slice(0, 5),
      provider: 'nyt'
    };
  }

  async fetchCategory(categorySlug: string, pageSize = 10): Promise<Article[]> {
    const cat = getCategoryBySlug(categorySlug);
    return this.search({
      categorySlug,
      query: cat?.name,
      sort: 'newest',
      pageSize
    });
  }

  async search(options: ProviderFetchOptions): Promise<Article[]> {
    const apiKey = this.getApiKey();
    if (!apiKey) return [];

    const params = new URLSearchParams({
      'api-key': apiKey,
      sort: options.sort === 'oldest' ? 'oldest' : options.sort === 'newest' ? 'newest' : 'relevance'
    });

    if (options.query) params.set('q', options.query);
    if (options.fromDate) params.set('begin_date', options.fromDate.replace(/-/g, ''));
    if (options.toDate) params.set('end_date', options.toDate.replace(/-/g, ''));
    if (options.categorySlug) {
      const cat = getCategoryBySlug(options.categorySlug);
      if (cat?.nytDesk) params.set('fq', `news_desk:("${cat.nytDesk}")`);
    }

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      const res = await fetch(
        `https://api.nytimes.com/svc/search/v2/articlesearch.json?${params.toString()}`,
        {
          signal: controller.signal,
          headers: { 'User-Agent': SITE_CONFIG.userAgent },
          next: { revalidate: 600 }
        }
      );
      clearTimeout(timer);
      if (!res.ok) return [];
      const data = await res.json();
      const docs: NytDoc[] = data?.response?.docs || [];
      return docs.slice(0, options.pageSize || 15).map((doc) => this.mapDoc(doc, options.categorySlug || 'world'));
    } catch {
      return [];
    }
  }

  async fetchByDate(date: string, categorySlug?: string, endDate?: string): Promise<Article[]> {
    return this.search({
      fromDate: date,
      toDate: endDate || date,
      categorySlug,
      sort: 'newest',
      pageSize: 20
    });
  }
}
