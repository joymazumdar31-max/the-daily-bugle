'use client';

import { useState } from 'react';
import Link from 'next/link';
import { BookOpen, ExternalLink } from 'lucide-react';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { ArticleCard } from '@/components/news/ArticleCard';
import type { Article } from '@/types/news';
import type { ContextualLinksResult } from '@/types/wiki';
import { ShareBar } from './ShareBar';
import { WikiLinkPopover } from './WikiLinkPopover';

interface ArticleReaderProps {
  article: Article;
  contextual: ContextualLinksResult;
  related: Article[];
}

export function ArticleReader({ article, contextual, related }: ArticleReaderProps) {
  const [imgError, setImgError] = useState(false);

  const formattedDateTime = new Date(article.publishedAt).toLocaleString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZoneName: 'short'
  });

  return (
    <div className="editorial-container py-8">
      <div className="mx-auto max-w-article">
        <Breadcrumbs
          items={[
            { label: 'Home', href: '/' },
            { label: article.categoryName, href: `/category/${article.categorySlug}` },
            { label: article.title.slice(0, 48) + (article.title.length > 48 ? '…' : '') }
          ]}
        />

        <article>
          {/* Kicker & Metadata */}
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
            <Link
              href={`/category/${article.categorySlug}`}
              className="section-kicker hover:underline"
            >
              {article.categoryName}
            </Link>
            <span className="text-bugle-border-strong dark:text-slate-700">·</span>
            <span className="font-medium text-bugle-navy dark:text-slate-200">
              {article.source.name}
            </span>
          </div>

          {/* Headline */}
          <h1 className="font-serif text-3xl font-bold leading-[1.18] tracking-tight text-bugle-navy sm:text-4xl dark:text-white">
            {article.title}
          </h1>

          {/* Subheading */}
          {article.subheading && article.subheading !== article.title && (
            <p className="mt-3.5 text-lg leading-relaxed text-bugle-muted dark:text-slate-300">
              {article.subheading}
            </p>
          )}

          {/* Byline & Dateline */}
          <div className="mt-5 flex flex-col gap-1 border-y border-bugle-border py-3.5 text-xs text-bugle-muted sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:text-slate-400">
            <div>
              By{' '}
              <span className="font-semibold text-bugle-navy dark:text-slate-200">
                {article.author}
              </span>{' '}
              · {article.source.name}
            </div>
            <time dateTime={article.publishedAt} className="font-mono text-[11px]">
              {formattedDateTime}
            </time>
          </div>

          {/* Share Controls */}
          <div className="mt-4">
            <ShareBar title={article.title} originalUrl={article.originalUrl} />
          </div>

          {/* Featured Image */}
          {article.imageUrl && !imgError && (
            <figure className="my-7 border border-bugle-border bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={article.imageUrl}
                alt={article.imageAlt || article.title}
                onError={() => setImgError(true)}
                className="max-h-[460px] w-full object-cover"
              />
              <figcaption className="border-t border-bugle-border bg-white px-3.5 py-2 text-[11px] text-bugle-muted dark:border-slate-800 dark:bg-[#0F1E2E] dark:text-slate-400">
                Image via {article.source.name}
              </figcaption>
            </figure>
          )}

          {/* Contextual Hyperlinks Note (when entities were verified) */}
          {contextual.entities.length > 0 && (
            <div className="mb-6 flex items-center gap-2 border-l-2 border-bugle-blue bg-white px-3.5 py-2 text-xs text-bugle-muted dark:border-blue-400 dark:bg-[#112031] dark:text-slate-300">
              <BookOpen className="h-3.5 w-3.5 shrink-0 text-bugle-blue dark:text-blue-400" aria-hidden="true" />
              <span>
                Underlined terms link to verified Wikipedia reference articles or related Daily Bugle
                reporting. Hover or focus any link for a summary.
              </span>
            </div>
          )}

          {/* Article Body with Wikipedia-style Contextual Hyperlinks */}
          <div className="space-y-5 font-serif text-[18px] leading-[1.8] text-bugle-ink dark:text-slate-200">
            {contextual.paragraphs.map((para, pIdx) => (
              <p key={pIdx}>
                {para.segments.map((seg, sIdx) =>
                  seg.type === 'link' && seg.entity ? (
                    <WikiLinkPopover key={sIdx} text={seg.text} entity={seg.entity} />
                  ) : (
                    <span key={sIdx}>{seg.text}</span>
                  )
                )}
              </p>
            ))}
          </div>

          {/* Original Source Attribution Box */}
          <div className="mt-9 border border-bugle-border bg-white p-5 dark:border-slate-800 dark:bg-[#112031]">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-bugle-muted dark:text-slate-400">
                  Source & Attribution
                </p>
                <p className="mt-1 text-sm text-bugle-ink dark:text-slate-200">
                  Originally published by{' '}
                  <span className="font-semibold text-bugle-navy dark:text-white">
                    {article.source.name}
                  </span>
                  {article.contentType !== 'full'
                    ? '. Read the complete report directly on the publisher website.'
                    : '.'}
                </p>
              </div>
              <a
                href={article.originalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-sm bg-bugle-navy px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-bugle-blue dark:bg-blue-600 dark:hover:bg-blue-500"
              >
                <span>Read Original Source</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Contextual References Index */}
          {contextual.entities.length > 0 && (
            <aside className="mt-6 border-t border-bugle-border pt-5 dark:border-slate-800">
              <h2 className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-bugle-muted dark:text-slate-400">
                Contextual References Mentioned
              </h2>
              <div className="flex flex-wrap gap-2">
                {contextual.entities.map((entity) =>
                  entity.kind === 'internal' ? (
                    <Link
                      key={entity.url}
                      href={entity.url}
                      className="rounded-sm border border-bugle-border bg-white px-2.5 py-1 text-xs text-bugle-blue hover:border-bugle-blue dark:border-slate-700 dark:bg-slate-900 dark:text-blue-400"
                    >
                      {entity.term} (Daily Bugle)
                    </Link>
                  ) : (
                    <a
                      key={entity.url}
                      href={entity.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-sm border border-bugle-border bg-white px-2.5 py-1 text-xs text-bugle-ink hover:border-bugle-blue hover:text-bugle-blue dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-blue-400"
                    >
                      <span>{entity.title}</span>
                      <ExternalLink className="h-3 w-3 opacity-60" aria-hidden="true" />
                    </a>
                  )
                )}
              </div>
            </aside>
          )}
        </article>
      </div>

      {/* Related Daily Bugle Coverage */}
      {related.length > 0 && (
        <section className="mt-14 border-t-2 border-bugle-navy pt-6 dark:border-slate-700">
          <div className="mb-5 flex items-baseline justify-between">
            <h2 className="font-serif text-2xl font-bold text-bugle-navy dark:text-white">
              Related Coverage in {article.categoryName}
            </h2>
            <Link
              href={`/category/${article.categorySlug}`}
              className="text-xs font-semibold uppercase tracking-[0.1em] text-bugle-blue hover:underline dark:text-blue-400"
            >
              More {article.categoryName} →
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((item) => (
              <ArticleCard key={item.id} article={item} variant="standard" />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
