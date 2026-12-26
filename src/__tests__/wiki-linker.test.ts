import { describe, expect, it } from 'vitest';
import {
  applyContextualLinksToParagraphs,
  extractCandidateEntities
} from '@/lib/wiki-linker';
import type { WikiEntity } from '@/types/wiki';

describe('Wikipedia-Style Contextual Hyperlink Engine', () => {
  it('extracts notable proper nouns, acronyms, and concepts while ignoring noise', () => {
    const paragraphs = [
      'Apple announced its latest developments in artificial intelligence during a conference in California with engineers from NASA.'
    ];
    const candidates = extractCandidateEntities(paragraphs);
    expect(candidates).toContain('artificial intelligence');
    expect(candidates).toContain('NASA');
    expect(candidates).toContain('California');
  });

  it('links each entity at most once and respects per-paragraph density cap', () => {
    const paragraphs = [
      'Apple expanded its artificial intelligence research in California while partnering with OpenAI.',
      'Apple later noted that artificial intelligence hardware demand grew.'
    ];

    const entityMap = new Map<string, WikiEntity>([
      [
        'apple',
        {
          term: 'Apple',
          title: 'Apple Inc.',
          url: 'https://en.wikipedia.org/wiki/Apple_Inc.',
          summary: 'American multinational technology company.',
          kind: 'wikipedia'
        }
      ],
      [
        'artificial intelligence',
        {
          term: 'artificial intelligence',
          title: 'Artificial intelligence',
          url: 'https://en.wikipedia.org/wiki/Artificial_intelligence',
          summary: 'Intelligence demonstrated by machines.',
          kind: 'wikipedia'
        }
      ],
      [
        'california',
        {
          term: 'California',
          title: 'California',
          url: 'https://en.wikipedia.org/wiki/California',
          summary: 'State in the Western United States.',
          kind: 'wikipedia'
        }
      ]
    ]);

    const result = applyContextualLinksToParagraphs(paragraphs, entityMap, 8, 2);
    const p1Links = result.paragraphs[0].segments.filter((s) => s.type === 'link');
    const p2Links = result.paragraphs[1].segments.filter((s) => s.type === 'link');

    // Paragraph 1 capped at max 2 links
    expect(p1Links).toHaveLength(2);
    // Second paragraph should not duplicate already-linked entities
    const linkedTerms = [...p1Links, ...p2Links].map((s) => s.entity?.term.toLowerCase());
    expect(new Set(linkedTerms).size).toBe(linkedTerms.length);
  });
});
