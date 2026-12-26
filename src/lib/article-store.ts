import crypto from 'crypto';
import type { Article } from '@/types/news';

const globalForStore = globalThis as unknown as {
  __bugleArticleStore?: Map<string, Article>;
};

const articleMap =
  globalForStore.__bugleArticleStore ??
  (globalForStore.__bugleArticleStore = new Map<string, Article>());

const MAX_STORED_ARTICLES = 2500;

export function makeArticleId(provider: string, uniqueSeed: string, title: string): string {
  const hash = crypto.createHash('sha1').update(`${provider}:${uniqueSeed}`).digest('hex').slice(0, 10);
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 56);
  return `${slug || 'story'}-${hash}`;
}

export function rememberArticles(articles: Article[]): void {
  for (const article of articles) {
    if (articleMap.size >= MAX_STORED_ARTICLES) {
      const oldestKey = articleMap.keys().next().value;
      if (oldestKey) articleMap.delete(oldestKey);
    }
    articleMap.set(article.id, article);
  }
}

export function getStoredArticle(id: string): Article | undefined {
  return articleMap.get(id);
}

export function getRelatedStoredArticles(article: Article, limit = 4): Article[] {
  const candidates: Article[] = [];
  for (const item of Array.from(articleMap.values())) {
    if (item.id === article.id) continue;
    if (item.categorySlug === article.categorySlug) {
      candidates.push(item);
    }
  }
  candidates.sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
  return candidates.slice(0, limit);
}

export function getAllStoredArticles(): Article[] {
  return Array.from(articleMap.values());
}
