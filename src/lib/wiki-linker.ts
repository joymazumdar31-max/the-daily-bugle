import { SITE_CONFIG } from '@/config/site';
import { wikiCache } from '@/lib/cache';
import type { Article } from '@/types/news';
import type { ContextualLinksResult, EnrichedParagraph, TextSegment, WikiEntity } from '@/types/wiki';

const DAY_MS = 24 * 60 * 60 * 1000;

/** High-value lowercase concepts that deserve contextual Wikipedia links even when not capitalized */
const NOTABLE_CONCEPTS = [
  'artificial intelligence',
  'machine learning',
  'climate change',
  'quantum computing',
  'central bank',
  'interest rates',
  'cryptocurrency',
  'blockchain',
  'renewable energy',
  'semiconductors',
  'gross domestic product',
  'inflation',
  'supreme court',
  'cybersecurity',
  'electric vehicles',
  'gene editing',
  'nuclear fusion'
];

/** Common words/phrases that start sentences or appear capitalized but should NOT be linked */
const IGNORED_TERMS = new Set([
  'The', 'This', 'That', 'These', 'Those', 'There', 'Here', 'When', 'Where',
  'While', 'After', 'Before', 'During', 'Since', 'Because', 'Although', 'However',
  'Meanwhile', 'Furthermore', 'Moreover', 'According', 'Monday', 'Tuesday',
  'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday', 'January', 'February',
  'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October',
  'November', 'December', 'Today', 'Yesterday', 'Tomorrow', 'Police', 'Government',
  'Officials', 'Sources', 'Experts', 'Analysts', 'Report', 'News', 'Daily', 'Bugle',
  'New', 'First', 'Second', 'Third', 'Last', 'Next', 'Many', 'Most', 'Some', 'Other'
]);

/**
 * Extracts candidate entities (proper noun phrases & notable concepts) from article paragraphs.
 */
export function extractCandidateEntities(paragraphs: string[], maxCandidates = 14): string[] {
  const text = paragraphs.join('\n');
  const candidates = new Set<string>();

  // 1. Notable multi-word concepts (case-insensitive)
  const lower = text.toLowerCase();
  for (const concept of NOTABLE_CONCEPTS) {
    if (lower.includes(concept)) {
      candidates.add(concept);
    }
  }

  // 2. Proper noun phrases (1 to 4 capitalized words, allowing short connectors like "of", "the", "and" inside)
  const properNounRegex =
    /\b([A-Z][a-zA-Z0-9&'-]{2,}(?:\s+(?:of|the|for|and|in|on)\s+[A-Z][a-zA-Z0-9&'-]{2,}|\s+[A-Z][a-zA-Z0-9&'-]{2,}){0,3})\b/g;

  // Also capture well-known acronyms (NASA, ISRO, NATO, OPEC, BRICS, CERN, WHO, IMF, RBI, UN)
  const acronymRegex = /\b(NASA|ISRO|NATO|OPEC|BRICS|CERN|WHO|IMF|RBI|UNESCO|UNICEF|SpaceX|OpenAI|DeepMind)\b/g;

  let m: RegExpExecArray | null;
  while ((m = acronymRegex.exec(text)) !== null) {
    candidates.add(m[1]);
  }

  while ((m = properNounRegex.exec(text)) !== null) {
    const phrase = m[1].trim();
    if (phrase.length < 3 || phrase.length > 48) continue;
    if (IGNORED_TERMS.has(phrase)) continue;

    // Skip single words that appear only at sentence start unless they are multi-word
    const words = phrase.split(/\s+/);
    if (words.length === 1 && m.index !== undefined) {
      const preceding = text.slice(Math.max(0, m.index - 2), m.index);
      if (m.index === 0 || /[.!?\n]\s*$/.test(preceding)) {
        continue;
      }
    }
    candidates.add(phrase);
    if (candidates.size >= maxCandidates * 2) break;
  }

  // Prioritize longer, more specific multi-word entities first
  return Array.from(candidates)
    .sort((a, b) => b.length - a.length)
    .slice(0, maxCandidates);
}

/**
 * Verifies candidate entities in a single batched Wikipedia Action API request.
 * Filters out missing pages, disambiguation pages, and ultra-short stubs.
 */
async function verifyWikipediaEntities(terms: string[]): Promise<Map<string, WikiEntity>> {
  const verified = new Map<string, WikiEntity>();
  const toFetch: string[] = [];

  for (const term of terms) {
    const cached = wikiCache.get(`wiki:${term.toLowerCase()}`) as WikiEntity | null | undefined;
    if (cached === null) continue; // Cached negative lookup
    if (cached) {
      verified.set(term.toLowerCase(), cached);
    } else {
      toFetch.push(term);
    }
  }

  if (toFetch.length === 0) return verified;

  try {
    const titlesParam = toFetch.slice(0, 12).join('|');
    const url =
      `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(titlesParam)}` +
      `&redirects=1&format=json&prop=extracts|pageprops|pageimages&exintro=1&explaintext=1&exsentences=2&piprop=thumbnail&pithumbsize=160`;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': SITE_CONFIG.userAgent }
    });
    clearTimeout(timer);
    if (!res.ok) return verified;

    const data = await res.json();
    const normalizedMap = new Map<string, string>();
    for (const n of data?.query?.normalized || []) {
      normalizedMap.set(n.from.toLowerCase(), n.to);
    }
    const redirectMap = new Map<string, string>();
    for (const r of data?.query?.redirects || []) {
      redirectMap.set(r.from.toLowerCase(), r.to);
    }

    const pagesByTitle = new Map<
      string,
      {
        missing?: string;
        title: string;
        extract?: string;
        pageprops?: { disambiguation?: string };
        thumbnail?: { source?: string };
      }
    >();

    for (const page of Object.values(data?.query?.pages || {}) as {
      missing?: string;
      title: string;
      extract?: string;
      pageprops?: { disambiguation?: string };
      thumbnail?: { source?: string };
    }[]) {
      if (page?.title) {
        pagesByTitle.set(page.title.toLowerCase(), page);
      }
    }

    for (const term of toFetch.slice(0, 12)) {
      let resolved = normalizedMap.get(term.toLowerCase()) || term;
      resolved = redirectMap.get(resolved.toLowerCase()) || resolved;
      const page = pagesByTitle.get(resolved.toLowerCase());

      if (
        !page ||
        page.missing !== undefined ||
        page.pageprops?.disambiguation !== undefined ||
        !page.extract ||
        page.extract.trim().length < 40 ||
        page.extract.toLowerCase().includes('may refer to:')
      ) {
        wikiCache.set(`wiki:${term.toLowerCase()}`, null, DAY_MS);
        continue;
      }

      const entity: WikiEntity = {
        term,
        title: page.title,
        url: `https://en.wikipedia.org/wiki/${encodeURIComponent(page.title.replace(/\s+/g, '_'))}`,
        summary: page.extract.trim().slice(0, 260),
        thumbnailUrl: page.thumbnail?.source,
        kind: 'wikipedia'
      };

      wikiCache.set(`wiki:${term.toLowerCase()}`, entity, DAY_MS);
      verified.set(term.toLowerCase(), entity);
    }
  } catch {
    // Gracefully return whatever was already cached without breaking article rendering
  }

  return verified;
}

/**
 * Applies verified Wikipedia & related Daily Bugle contextual hyperlinks to paragraphs.
 * Enforces editorial restraint: each entity linked at most once, max 2 links per paragraph,
 * and max 8 links across the entire article.
 */
export function applyContextualLinksToParagraphs(
  paragraphs: string[],
  entityMap: Map<string, WikiEntity>,
  maxTotalLinks = 8,
  maxPerParagraph = 2
): ContextualLinksResult {
  const usedEntities = new Set<string>();
  const activeEntities: WikiEntity[] = [];
  let totalLinks = 0;

  const sortedEntities = Array.from(entityMap.values()).sort(
    (a, b) => b.term.length - a.term.length
  );

  const enriched: EnrichedParagraph[] = paragraphs.map((paragraph) => {
    if (totalLinks >= maxTotalLinks || sortedEntities.length === 0) {
      return { segments: [{ type: 'text', text: paragraph }] };
    }

    let linksInParagraph = 0;
    let segments: TextSegment[] = [{ type: 'text', text: paragraph }];

    for (const entity of sortedEntities) {
      if (totalLinks >= maxTotalLinks || linksInParagraph >= maxPerParagraph) break;
      const key = entity.term.toLowerCase();
      if (usedEntities.has(key)) continue;

      const escaped = entity.term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(`\\b(${escaped})\\b`, 'i');

      let matchedThisEntity = false;
      const nextSegments: TextSegment[] = [];

      for (const seg of segments) {
        if (seg.type !== 'text' || matchedThisEntity) {
          nextSegments.push(seg);
          continue;
        }
        const match = regex.exec(seg.text);
        if (!match || match.index === undefined) {
          nextSegments.push(seg);
          continue;
        }

        const before = seg.text.slice(0, match.index);
        const found = match[0];
        const after = seg.text.slice(match.index + found.length);

        if (before) nextSegments.push({ type: 'text', text: before });
        nextSegments.push({ type: 'link', text: found, entity });
        if (after) nextSegments.push({ type: 'text', text: after });

        matchedThisEntity = true;
        usedEntities.add(key);
        activeEntities.push(entity);
        linksInParagraph++;
        totalLinks++;
      }

      segments = nextSegments;
    }

    return { segments };
  });

  return { paragraphs: enriched, entities: activeEntities };
}

/**
 * Full pipeline: detects entities, verifies via Wikipedia API, optionally links
 * matching related Daily Bugle articles, and returns cleanly segmented paragraphs.
 */
export async function enrichArticleWithContextualLinks(
  paragraphs: string[],
  relatedArticles: Article[] = []
): Promise<ContextualLinksResult> {
  const candidates = extractCandidateEntities(paragraphs, 12);
  const entityMap = await verifyWikipediaEntities(candidates);

  // Also check if any related Daily Bugle article shares a distinct multi-word tag/topic
  for (const rel of relatedArticles.slice(0, 2)) {
    const tag = rel.tags?.find((t) => t.length >= 4 && t.length <= 28);
    if (tag && !entityMap.has(tag.toLowerCase())) {
      const escaped = tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (new RegExp(`\\b${escaped}\\b`, 'i').test(paragraphs.join(' '))) {
        entityMap.set(tag.toLowerCase(), {
          term: tag,
          title: rel.title,
          url: `/article/${rel.id}`,
          summary: `Related coverage on The Daily Bugle: ${rel.summary.slice(0, 180)}`,
          kind: 'internal'
        });
      }
    }
  }

  return applyContextualLinksToParagraphs(paragraphs, entityMap, 8, 2);
}
