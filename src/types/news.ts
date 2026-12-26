export interface NewsSource {
  id: string;
  name: string;
  url?: string;
}

export interface Article {
  /** Stable URL-safe identifier used for /article/[id] routing */
  id: string;
  title: string;
  subheading?: string;
  summary: string;
  /** Full article paragraphs if available, or publisher excerpt paragraphs */
  paragraphs: string[];
  /** Indicates whether full body text was provided or only an excerpt */
  contentType: 'full' | 'excerpt' | 'archive-entry';
  author: string;
  publishedAt: string; // ISO 8601 timestamp
  imageUrl?: string;
  imageAlt?: string;
  categorySlug: string;
  categoryName: string;
  source: NewsSource;
  originalUrl: string;
  tags?: string[];
  isBreaking?: boolean;
  /** Internal provider identifier (guardian, rss, nyt, newsapi, gdelt, wiki-archive) */
  provider: string;
}

export interface TrendingTopic {
  label: string;
  query: string;
  count: number;
  categorySlug?: string;
}

export interface ProviderStatus {
  id: string;
  name: string;
  active: boolean;
  requiresKey: boolean;
  historicalSince?: string;
  note: string;
}

export interface NewsFeedResponse {
  articles: Article[];
  total: number;
  providersUsed: string[];
  notice?: string;
  fetchedAt: string;
}

export interface ArchiveResponse {
  date: string; // YYYY-MM-DD
  endDate?: string; // Optional range end date (e.g. last 7 / 30 days)
  category?: string;
  articles: Article[];
  total: number;
  providersUsed: string[];
  coverageLevel: 'full' | 'summary' | 'limited' | 'unavailable';
  notice?: string;
  fetchedAt: string;
}

export interface SearchResponse {
  query: string;
  sort: 'relevance' | 'newest' | 'oldest';
  category?: string;
  articles: Article[];
  total: number;
  providersUsed: string[];
  suggestions: string[];
  notice?: string;
  fetchedAt: string;
}

export interface HomepageData {
  breaking: Article[];
  leadStory: Article | null;
  supportingStories: Article[];
  categorySections: {
    slug: string;
    title: string;
    viewAllSlug: string;
    articles: Article[];
  }[];
  latestFeed: Article[];
  trendingTopics: TrendingTopic[];
  providersUsed: string[];
  notice?: string;
  fetchedAt: string;
}
