import Link from 'next/link';
import { formatPublishedTime } from '@/lib/date';
import type { Article } from '@/types/news';

export function BreakingNewsBar({ articles }: { articles: Article[] }) {
  if (!articles || articles.length === 0) return null;

  return (
    <section
      aria-label="Breaking news"
      className="border-b border-bugle-border bg-white dark:border-slate-800 dark:bg-[#0D1A28]"
    >
      <div className="editorial-container flex flex-col gap-2 py-2.5 sm:flex-row sm:items-center sm:gap-4">
        <span className="inline-flex w-fit shrink-0 items-center gap-1.5 border border-red-800/30 bg-red-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] text-bugle-breaking dark:border-red-500/30 dark:bg-red-950/50 dark:text-red-300">
          <span className="h-1.5 w-1.5 rounded-full bg-bugle-breaking dark:bg-red-400" />
          Developing
        </span>
        <div className="flex flex-1 flex-col gap-1.5 overflow-hidden sm:flex-row sm:items-center sm:gap-6">
          {articles.slice(0, 2).map((item, idx) => (
            <div
              key={item.id}
              className={`min-w-0 flex-1 ${idx === 1 ? 'hidden border-l border-bugle-border pl-6 lg:block dark:border-slate-800' : ''}`}
            >
              <Link
                href={`/article/${item.id}`}
                className="group flex items-baseline gap-2 text-xs text-bugle-ink hover:text-bugle-blue dark:text-slate-200 dark:hover:text-blue-400"
              >
                <span className="truncate font-medium">{item.title}</span>
                <span className="shrink-0 font-mono text-[10px] text-bugle-muted dark:text-slate-400">
                  {formatPublishedTime(item.publishedAt)}
                </span>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
