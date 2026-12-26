'use client';

import { useState } from 'react';
import { Check, Link2, Printer, Share2 } from 'lucide-react';

interface ShareBarProps {
  title: string;
  originalUrl: string;
}

export function ShareBar({ title, originalUrl }: ShareBarProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback if clipboard unavailable
    }
  }

  async function handleNativeShare() {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title, url: window.location.href });
      } catch {
        // User cancelled share
      }
    } else {
      await handleCopy();
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1.5 rounded-sm border border-bugle-border bg-white px-3 py-1.5 text-xs font-medium text-bugle-ink transition-colors hover:border-bugle-navy hover:text-bugle-navy dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-500"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            <span>Link copied</span>
          </>
        ) : (
          <>
            <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Copy link</span>
          </>
        )}
      </button>

      <button
        type="button"
        onClick={handleNativeShare}
        className="inline-flex items-center gap-1.5 rounded-sm border border-bugle-border bg-white px-3 py-1.5 text-xs font-medium text-bugle-ink transition-colors hover:border-bugle-navy hover:text-bugle-navy dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-500"
      >
        <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Share</span>
      </button>

      <button
        type="button"
        onClick={() => window.print()}
        className="inline-flex items-center gap-1.5 rounded-sm border border-bugle-border bg-white px-3 py-1.5 text-xs font-medium text-bugle-ink transition-colors hover:border-bugle-navy hover:text-bugle-navy dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-500"
      >
        <Printer className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Print</span>
      </button>

      <a
        href={originalUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="ml-auto text-xs font-medium text-bugle-blue hover:underline dark:text-blue-400"
      >
        Original Publisher →
      </a>
    </div>
  );
}
