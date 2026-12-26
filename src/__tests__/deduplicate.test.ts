import { describe, expect, it } from 'vitest';
import { deduplicateArticles } from '@/lib/deduplicate';
import type { Article } from '@/types/news';

function makeArticle(overrides: Partial<Article>): Article {
  return {
    id: 'test-1',
    title: 'Reserve Bank of India holds benchmark interest rates steady',
    summary: 'Central bank maintains stance amid inflation monitoring.',
    paragraphs: ['Central bank maintains stance amid inflation monitoring.'],
    contentType: 'excerpt',
    author: 'News Desk',
    publishedAt: '2026-12-26T10:00:00.000Z',
    categorySlug: 'india',
    categoryName: 'India',
    source: { id: 'source-a', name: 'Source A' },
    originalUrl: 'https://example.com/a',
    provider: 'rss',
    ...overrides
  };
}

describe('Multi-Publisher Article Deduplication', () => {
  it('removes near-duplicate stories across different publishers and keeps richer version', () => {
    const a = makeArticle({
      id: 'a',
      title: 'Reserve Bank of India holds benchmark interest rates steady',
      originalUrl: 'https://publisher-a.example/rbi-rates',
      imageUrl: undefined
    });
    const b = makeArticle({
      id: 'b',
      title: 'Reserve Bank of India holds benchmark interest rates steady today',
      originalUrl: 'https://publisher-b.example/rbi-rates-decision',
      imageUrl: 'https://publisher-b.example/img.jpg',
      contentType: 'full'
    });
    const c = makeArticle({
      id: 'c',
      title: 'ISRO announces next lunar orbital mission timeline',
      originalUrl: 'https://publisher-c.example/isro-moon'
    });

    const result = deduplicateArticles([a, b, c]);
    expect(result).toHaveLength(2);
    expect(result.some((item) => item.id === 'b')).toBe(true);
    expect(result.some((item) => item.id === 'c')).toBe(true);
  });
});
