'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ExternalLink, BookOpen } from 'lucide-react';
import type { WikiEntity } from '@/types/wiki';

interface WikiLinkPopoverProps {
  text: string;
  entity: WikiEntity;
}

export function WikiLinkPopover({ text, entity }: WikiLinkPopoverProps) {
  const [open, setOpen] = useState(false);
  const isInternal = entity.kind === 'internal';

  return (
    <span
      className="relative inline-block"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      {isInternal ? (
        <Link
          href={entity.url}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          className="wiki-contextual-link"
        >
          {text}
        </Link>
      ) : (
        <a
          href={entity.url}
          target="_blank"
          rel="noopener noreferrer"
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          className="wiki-contextual-link"
        >
          {text}
        </a>
      )}

      {open && (
        <span
          role="tooltip"
          className="absolute bottom-full left-1/2 z-40 mb-2 w-72 -translate-x-1/2 border border-bugle-border bg-white p-3.5 text-left shadow-lg dark:border-slate-700 dark:bg-[#0F1E2E]"
        >
          <span className="mb-1 flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-bugle-blue dark:text-blue-400">
            <span className="inline-flex items-center gap-1">
              <BookOpen className="h-3 w-3" aria-hidden="true" />
              {isInternal ? 'Related on The Daily Bugle' : 'Wikipedia Reference'}
            </span>
            {!isInternal && <ExternalLink className="h-3 w-3" aria-hidden="true" />}
          </span>
          <span className="block font-serif text-sm font-bold text-bugle-navy dark:text-white">
            {entity.title}
          </span>
          <span className="mt-1 block font-sans text-xs font-normal leading-relaxed text-bugle-muted dark:text-slate-300">
            {entity.summary}
          </span>
        </span>
      )}
    </span>
  );
}
