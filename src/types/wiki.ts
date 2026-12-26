export interface WikiEntity {
  term: string;
  title: string;
  url: string;
  summary: string;
  thumbnailUrl?: string;
  kind: 'wikipedia' | 'internal';
}

export interface TextSegment {
  type: 'text' | 'link';
  text: string;
  entity?: WikiEntity;
}

export interface EnrichedParagraph {
  segments: TextSegment[];
}

export interface ContextualLinksResult {
  paragraphs: EnrichedParagraph[];
  entities: WikiEntity[];
}
