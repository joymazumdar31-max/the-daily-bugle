'use client';

import { useState } from 'react';
import Link from 'next/link';
import { formatPublishedTime } from '@/lib/date';
import type { Article } from '@/types/news';

interface ArticleCardProps {
  article: Article;
  variant?: 'standard' | 'compact' | 'horizontal';
  showImage?: boolean;
}

export function ArticleCard({
  article,
  variant = 'standard',
  showImage = true
}: ArticleCardProps) {
  const [imgError, setImgError] = useState(false);
  const canShowImage = showImage && Boolean(article.imageUrl) && !imgError;

  if (variant === 'compact') {
    return (
      <article className="group border-b border-bugle-border py-3.5 first:pt-0 last:border-b-0 dark:border-slate-800">
        <div className="mb-1 flex items-center gap-2 text-[11px]">
          <Link
            href={`/category/${article.categorySlug}`}
            className="section-kicker hover:underline"
          >
            {article.categoryName}
          </Link>
          <span className="text-bugle-border-strong dark:text-slate-700">·</span>
          <span className="font-mono text-bugle-muted dark:text-slate-400">
            {formatPublishedTime(article.publishedAt)}
          </span>
        </div>
        <h3 className="font-serif text-[17px] font-semibold leading-snug text-bugle-navy transition-colors duration-editorial group-hover:text-bugle-blue dark:text-slate-100 dark:group-hover:text-blue-400">
          <Link href={`/article/${article.id}`}>{article.title}</Link>
        </h3>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-bugle-muted dark:text-slate-400">
          {article.summary}
        </p>
        <p className="mt-2 text-[11px] font-medium text-bugle-muted dark:text-slate-500">
          {article.source.name}
        </p>
      </article>
    );
  }

  if (variant === 'horizontal') {
    return (
      <article className="group flex flex-col gap-4 border-b border-bugle-border py-5 first:pt-0 sm:flex-row sm:items-start dark:border-slate-800">
        {canShowImage && (
          <Link
            href={`/article/${article.id}`}
            className="block w-full shrink-0 overflow-hidden border border-bugle-border bg-slate-100 sm:w-48 dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="aspect-[16/10] w-full overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={article.imageUrl}
                alt={article.imageAlt || article.title}
                loading="lazy"
                onError={() => setImgError(true)}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
              />
            </div>
          </Link>
        )}

        <div className="min-w-0 flex-1">
          <div className="mb-1.5 flex flex-wrap items-center gap-2 text-[11px]">
            <Link
              href={`/category/${article.categorySlug}`}
              className="section-kicker hover:underline"
            >
              {article.categoryName}
            </Link>
            <span className="text-bugle-border-strong dark:text-slate-700">·</span>
            <span className="font-mono text-bugle-muted dark:text-slate-400">
              {formatPublishedTime(article.publishedAt)}
            </span>
            <span className="text-bugle-border-strong dark:text-slate-700">·</span>
            <span className="font-medium text-bugle-ink/80 dark:text-slate-300">
              {article.source.name}
            </span>
          </div>

          <h3 className="font-serif text-xl font-semibold leading-snug text-bugle-navy transition-colors duration-editorial group-hover:text-bugle-blue dark:text-slate-100 dark:group-hover:text-blue-400">
            <Link href={`/article/${article.id}`}>{article.title}</Link>
          </h3>

          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-bugle-muted dark:text-slate-400">
            {article.summary}
          </p>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex h-full flex-col border border-bugle-border bg-white transition-colors duration-editorial hover:border-bugle-border-strong dark:border-slate-800 dark:bg-[#112031] dark:hover:border-slate-700">
      {canShowImage && (
        <Link
          href={`/article/${article.id}`}
          className="block overflow-hidden border-b border-bugle-border bg-slate-100 dark:border-slate-800 dark:bg-slate-900"
        >
          <div className="aspect-[16/10] w-full overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={article.imageUrl}
              alt={article.imageAlt || article.title}
              loading="lazy"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
            />
          </div>
        </Link>
      )}

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1.5 flex items-center gap-2 text-[11px]">
          <Link
            href={`/category/${article.categorySlug}`}
            className="section-kicker hover:underline"
          >
            {article.categoryName}
          </Link>
          <span className="text-bugle-border-strong dark:text-slate-700">·</span>
          <span className="font-mono text-bugle-muted dark:text-slate-400">
            {formatPublishedTime(article.publishedAt)}
          </span>
        </div>

        <h3 className="font-serif text-lg font-semibold leading-snug text-bugle-navy transition-colors duration-editorial group-hover:text-bugle-blue dark:text-slate-100 dark:group-hover:text-blue-400">
          <Link href={`/article/${article.id}`}>{article.title}</Link>
        </h3>

        <p className="mt-2 line-clamp-3 flex-1 text-xs leading-relaxed text-bugle-muted dark:text-slate-400">
          {article.summary}
        </p>

        <div className="mt-3 flex items-center justify-between border-t border-bugle-border pt-2.5 text-[11px] text-bugle-muted dark:border-slate-800 dark:text-slate-400">
          <span className="truncate font-medium text-bugle-ink/80 dark:text-slate-300">
            {article.source.name}
          </span>
          <span className="shrink-0 text-bugle-blue dark:text-blue-400">Read →</span>
        </div>
      </div>
    </article>
  );
}
