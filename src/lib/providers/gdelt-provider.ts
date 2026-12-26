import { getCategoryBySlug } from '@/config/categories';
import { SITE_CONFIG } from '@/config/site';
import { makeArticleId } from '@/lib/article-store';
import type { Article } from '@/types/news';
import type { NewsProvider, ProviderFetchOptions } from './types';

interface GdeltArticle {
  url: string;
  title: string;
  seendate: string;
  socialimage?: string;
  domain?: string;
  language?: string;
}

let lastGdeltCallAt = 0;

function parseGdeltDate(seendate?: string): string {
  if (!seendate || seendate.length < 15) return new Date().toISOString();
  // Format: YYYYMMDDTHHMMSSZ
  const iso = `${seendate.slice(0, 4)}-${seendate.slice(4, 6)}-${seendate.slice(6, 8)}T${seendate.slice(9, 11)}:${seendate.slice(11, 13)}:${seendate.slice(13, 15)}Z`;
  const dt = new Date(iso);
  return Number.isNaN(dt.getTime()) ? new Date().toISOString() : dt.toISOString();
}

export class GdeltProvider implements NewsProvider {
  readonly id = 'gdelt';
  readonly name = 'GDELT Project DOC 2.0';
  readonly requiresKey = false;

  isConfigured(): boolean {
    return process.env.ENABLE_GDELT === 'true';
  }

  async fetchCategory(categorySlug: string, pageSize = 12): Promise<Article[]> {
    const cat = getCategoryBySlug(categorySlug);
    return this.search({
      query: cat?.name || categorySlug,
      categorySlug,
      pageSize
    });
  }

  async search(options: ProviderFetchOptions): Promise<Article[]> {
    if (!this.isConfigured() || !options.query) return [];

    // Enforce GDELT's 1 request per 5 seconds rate limit
    const now = Date.now();
    if (now - lastGdeltCallAt < 5200) return [];
    lastGdeltCallAt = now;

    const params = new URLSearchParams({
      query: `${options.query} sourcelang:eng`,
      mode: 'artlist',
      maxrecords: String(Math.min(options.pageSize || 15, 30)),
      format: 'json'
    });

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7000);
      const res = await fetch(`https://api.gdeltproject.org/api/v2/doc/doc?${params.toString()}`, {
        signal: controller.signal,
        headers: { 'User-Agent': SITE_CONFIG.userAgent }
      });
      clearTimeout(timer);
      if (!res.ok) return [];
      const text = await res.text();
      if (!text.trim().startsWith('{')) return [];
      const data = JSON.parse(text);
      const items: GdeltArticle[] = data?.articles || [];
      const cat = getCategoryBySlug(options.categorySlug || 'world');

      return items
        .filter((item) => item.title && item.url)
        .map((item) => ({
          id: makeArticleId('gdelt', item.url, item.title),
          title: item.title,
          summary: `Indexed via GDELT Project global news monitor from ${item.domain || 'international press'}.`,
          paragraphs: [
            `Published by ${item.domain || 'international press'} and indexed by the GDELT Project global news archive. Follow the original source link below to read the complete dispatch.`
          ],
          contentType: 'excerpt' as const,
          author: item.domain || 'GDELT Wire',
          publishedAt: parseGdeltDate(item.seendate),
          imageUrl: item.socialimage || undefined,
          imageAlt: item.title,
          categorySlug: cat?.slug || 'world',
          categoryName: cat?.name || 'World / Global News',
          source: {
            id: item.domain || 'gdelt',
            name: item.domain || 'GDELT Project',
            url: item.domain ? `https://${item.domain}` : 'https://www.gdeltproject.org/'
          },
          originalUrl: item.url,
          provider: 'gdelt'
        }));
    } catch {
      return [];
    }
  }
}
