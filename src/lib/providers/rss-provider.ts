import { getCategoryBySlug } from '@/config/categories';
import { SITE_CONFIG } from '@/config/site';
import { makeArticleId } from '@/lib/article-store';
import type { Article } from '@/types/news';
import type { NewsProvider, ProviderFetchOptions } from './types';

function decodeEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
}

function stripHtml(html: string): string {
  return decodeEntities(html)
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function extractTag(block: string, tagName: string): string {
  const regex = new RegExp(`<${tagName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tagName}>`, 'i');
  const match = block.match(regex);
  return match ? match[1].trim() : '';
}

function extractImageUrl(block: string): string | undefined {
  // Prefer highest-width media:content
  const mediaMatches = Array.from(
    block.matchAll(/<media:content[^>]+url=["']([^"']+)["'][^>]*(?:width=["'](\d+)["'])?[^>]*>/gi)
  );
  if (mediaMatches.length > 0) {
    mediaMatches.sort((a, b) => Number(b[2] || 0) - Number(a[2] || 0));
    return decodeEntities(mediaMatches[0][1]);
  }

  const thumbMatch = block.match(/<media:thumbnail[^>]+url=["']([^"']+)["']/i);
  if (thumbMatch) return decodeEntities(thumbMatch[1]);

  const enclosureMatch = block.match(/<enclosure[^>]+url=["']([^"']+)["'][^>]*type=["']image\/[^"']+["']/i);
  if (enclosureMatch) return decodeEntities(enclosureMatch[1]);

  const imgInDesc = block.match(/<img[^>]+src=["'](https?:\/\/[^"']+)["']/i);
  if (imgInDesc) return decodeEntities(imgInDesc[1]);

  return undefined;
}

export function parseRssXml(
  xml: string,
  categorySlug: string,
  categoryName: string,
  sourceName: string
): Article[] {
  const itemMatches = Array.from(xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi));
  const articles: Article[] = [];

  for (const match of itemMatches) {
    const block = match[1];
    const rawTitle = extractTag(block, 'title');
    const title = stripHtml(rawTitle);
    const link = stripHtml(extractTag(block, 'link'));
    if (!title || !link || !link.startsWith('http')) continue;

    const rawDesc = extractTag(block, 'description');
    const rawEncoded = extractTag(block, 'content:encoded');
    const fullText = stripHtml(rawEncoded || rawDesc);
    const paragraphs = fullText
      .split(/\n+/)
      .map((p) => p.trim())
      .filter((p) => p.length > 25 && !p.toLowerCase().startsWith('continue reading'));

    const summary =
      paragraphs[0]?.slice(0, 260) ||
      stripHtml(rawDesc).slice(0, 260) ||
      title;

    const pubDateRaw = extractTag(block, 'pubDate') || extractTag(block, 'dc:date');
    const parsedDate = pubDateRaw ? new Date(stripHtml(pubDateRaw)) : new Date();
    const publishedAt = Number.isNaN(parsedDate.getTime())
      ? new Date().toISOString()
      : parsedDate.toISOString();

    const rawAuthor = extractTag(block, 'dc:creator') || extractTag(block, 'author');
    const author = stripHtml(rawAuthor) || `${sourceName} News Desk`;

    const imageUrl = extractImageUrl(block);
    const tagMatches = Array.from(block.matchAll(/<category[^>]*>([\s\S]*?)<\/category>/gi))
      .map((m) => stripHtml(m[1]))
      .filter((t) => t.length > 1 && t.length < 40)
      .slice(0, 5);

    const contentParagraphs =
      paragraphs.length > 0 ? paragraphs : [summary];

    articles.push({
      id: makeArticleId('rss', link, title),
      title,
      subheading: paragraphs.length > 1 ? paragraphs[0] : undefined,
      summary,
      paragraphs: contentParagraphs,
      contentType: contentParagraphs.length >= 4 ? 'full' : 'excerpt',
      author,
      publishedAt,
      imageUrl,
      imageAlt: title,
      categorySlug,
      categoryName,
      source: {
        id: sourceName.toLowerCase().replace(/\s+/g, '-'),
        name: sourceName,
        url: new URL(link).origin
      },
      originalUrl: link,
      tags: tagMatches,
      provider: 'rss'
    });
  }

  return articles;
}

async function fetchSingleFeed(
  url: string,
  categorySlug: string,
  categoryName: string,
  sourceName: string
): Promise<Article[]> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 7500);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': SITE_CONFIG.userAgent,
        Accept: 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8'
      },
      next: { revalidate: 300 }
    });
    clearTimeout(timer);
    if (!res.ok) return [];
    const xml = await res.text();
    return parseRssXml(xml, categorySlug, categoryName, sourceName);
  } catch {
    return [];
  }
}

export class RssFeedProvider implements NewsProvider {
  readonly id = 'rss';
  readonly name = 'Publisher RSS Wire (The Guardian, BBC News, The Hindu)';
  readonly requiresKey = false;

  isConfigured(): boolean {
    return true;
  }

  async fetchCategory(categorySlug: string, pageSize = 18): Promise<Article[]> {
    const category = getCategoryBySlug(categorySlug);
    if (!category) return [];

    const feedResults = await Promise.all(
      category.rssFeeds.map((feed) =>
        fetchSingleFeed(feed.url, category.slug, category.name, feed.sourceName)
      )
    );

    const merged = feedResults.flat();
    return merged.slice(0, pageSize * 2);
  }

  async search(options: ProviderFetchOptions): Promise<Article[]> {
    const slugs = options.categorySlug
      ? [options.categorySlug]
      : ['world', 'india', 'business', 'technology', 'science', 'sports', 'entertainment', 'politics'];

    const batches = await Promise.all(slugs.map((slug) => this.fetchCategory(slug, 15)));
    const all = batches.flat();

    if (!options.query) return all.slice(0, options.pageSize || 24);

    const terms = options.query
      .toLowerCase()
      .split(/\s+/)
      .filter((t) => t.length > 1);

    const matched = all.filter((article) => {
      const haystack = `${article.title} ${article.summary} ${article.categoryName} ${(article.tags || []).join(' ')} ${article.source.name}`.toLowerCase();
      return terms.every((term) => haystack.includes(term));
    });

    return matched.slice(0, options.pageSize || 30);
  }
}
