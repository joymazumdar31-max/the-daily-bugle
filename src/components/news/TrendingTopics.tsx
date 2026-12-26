import Link from 'next/link';
import { TrendingUp } from 'lucide-react';
import type { TrendingTopic } from '@/types/news';

export function TrendingTopics({ topics }: { topics: TrendingTopic[] }) {
  if (!topics || topics.length === 0) return null;

  return (
    <section
      aria-label="Trending topics"
      className="border-y border-bugle-border bg-white py-3.5 dark:border-slate-800 dark:bg-[#0F1E2E]"
    >
      <div className="editorial-container flex flex-wrap items-center gap-2.5">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-bugle-navy dark:text-slate-200">
          <TrendingUp className="h-3.5 w-3.5 text-bugle-blue dark:text-blue-400" aria-hidden="true" />
          Trending
        </span>
        <span className="text-bugle-border-strong dark:text-slate-700">|</span>
        <div className="flex flex-wrap items-center gap-2">
          {topics.map((topic) => (
            <Link
              key={topic.label}
              href={`/search?q=${encodeURIComponent(topic.query)}`}
              className="rounded-sm border border-bugle-border bg-bugle-bg px-2.5 py-1 text-xs font-medium text-bugle-ink transition-colors duration-editorial hover:border-bugle-blue hover:text-bugle-blue dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-blue-400 dark:hover:text-blue-400"
            >
              {topic.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
