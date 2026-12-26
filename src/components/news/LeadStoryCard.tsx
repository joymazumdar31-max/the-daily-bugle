'use client';

import { useState } from 'react';
import Link from 'next/link';
import { formatPublishedTime } from '@/lib/date';
import type { Article } from '@/types/news';

export function LeadStoryCard({ article }: { article: Article }) {
  const [imgError, setImgError] = useState(false);

  return (
    <article className="group flex flex-col">
      {article.imageUrl && !imgError && (
        <Link
          href={`/article/${article.id}`}
          className="mb-4 block overflow-hidden border border-bugle-border bg-slate-100 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="aspect-[16/10] w-full overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={article.imageUrl}
              alt={article.imageAlt || article.title}
              onError={() => setImgError(true)}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.015]"
            />
          </div>
        </Link>
      )}

      <div className="mb-2 flex items-center gap-2 text-xs">
        <Link
          href={`/category/${article.categorySlug}`}
          className="section-kicker hover:underline"
        >
          {article.categoryName}
        </Link>
        <span className="text-bugle-border-strong dark:text-slate-700">·</span>
        <span className="font-mono text-[11px] text-bugle-muted dark:text-slate-400">
          {formatPublishedTime(article.publishedAt)}
        </span>
      </div>

      <h1 className="font-serif text-2xl font-bold leading-[1.2] tracking-tight text-bugle-navy transition-colors duration-editorial group-hover:text-bugle-blue sm:text-3xl lg:text-[34px] dark:text-white dark:group-hover:text-blue-400">
        <Link href={`/article/${article.id}`}>{article.title}</Link>
      </h1>

      <p className="mt-3 text-sm leading-relaxed text-bugle-ink/85 sm:text-[15px] dark:text-slate-300">
        {article.summary}
      </p>

      <div className="mt-4 flex items-center justify-between border-t border-bugle-border pt-3 text-xs text-bugle-muted dark:border-slate-800 dark:text-slate-400">
        <span>
          By <span className="font-medium text-bugle-ink dark:text-slate-200">{article.author}</span>
        </span>
        <span className="font-medium text-bugle-navy dark:text-slate-300">{article.source.name}</span>
      </div>
    </article>
  );
}
