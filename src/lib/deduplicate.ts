import type { Article } from '@/types/news';

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of',
  'with', 'by', 'from', 'as', 'is', 'are', 'was', 'were', 'be', 'been', 'it',
  'its', 'this', 'that', 'after', 'over', 'into', 'about', 'new', 'says', 'say'
]);

export function tokenizeHeadline(title: string): Set<string> {
  const cleaned = title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((token) => token.length > 2 && !STOP_WORDS.has(token));
  return new Set(cleaned);
}

export function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  for (const token of Array.from(a)) {
    if (b.has(token)) intersection++;
  }
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

/**
 * Removes duplicate articles across multiple publishers by comparing canonical URLs
 * and headline token similarity (Jaccard >= threshold). Prefers articles with richer
 * content (full text or featured images).
 */
export function deduplicateArticles(articles: Article[], similarityThreshold = 0.62): Article[] {
  const seenUrls = new Set<string>();
  const kept: { article: Article; tokens: Set<string> }[] = [];

  // Prefer articles with images and longer content first
  const sorted = [...articles].sort((a, b) => {
    const scoreA = (a.contentType === 'full' ? 3 : 0) + (a.imageUrl ? 2 : 0) + (a.paragraphs.length > 2 ? 1 : 0);
    const scoreB = (b.contentType === 'full' ? 3 : 0) + (b.imageUrl ? 2 : 0) + (b.paragraphs.length > 2 ? 1 : 0);
    if (scoreB !== scoreA) return scoreB - scoreA;
    return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
  });

  for (const article of sorted) {
    const normalizedUrl = article.originalUrl.split('?')[0].replace(/\/$/, '').toLowerCase();
    if (seenUrls.has(normalizedUrl)) continue;

    const tokens = tokenizeHeadline(article.title);
    const isDuplicate = kept.some((item) => {
      if (item.article.title.toLowerCase().trim() === article.title.toLowerCase().trim()) {
        return true;
      }
      return jaccardSimilarity(item.tokens, tokens) >= similarityThreshold;
    });

    if (!isDuplicate) {
      seenUrls.add(normalizedUrl);
      kept.push({ article, tokens });
    }
  }

  return kept
    .map((k) => k.article)
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
}
