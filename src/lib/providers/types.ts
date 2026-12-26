import type { Article } from '@/types/news';

export interface ProviderFetchOptions {
  categorySlug?: string;
  query?: string;
  fromDate?: string; // YYYY-MM-DD
  toDate?: string; // YYYY-MM-DD
  pageSize?: number;
  sort?: 'relevance' | 'newest' | 'oldest';
}

export interface NewsProvider {
  readonly id: string;
  readonly name: string;
  readonly requiresKey: boolean;
  readonly historicalSince?: string;
  isConfigured(): boolean;
  fetchCategory(categorySlug: string, pageSize?: number): Promise<Article[]>;
  search(options: ProviderFetchOptions): Promise<Article[]>;
  fetchByDate?(date: string, categorySlug?: string, endDate?: string): Promise<Article[]>;
}
