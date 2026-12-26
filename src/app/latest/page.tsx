import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { ArticleCard } from '@/components/news/ArticleCard';
import { ProviderNotice } from '@/components/news/ProviderNotice';
import { CATEGORIES } from '@/config/categories';
import { getLatestFeed } from '@/lib/providers';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Latest News',
  description: 'Chronological live news wire across World, India, Business, Technology, Science, Sports, and Culture.'
};

export default async function LatestNewsPage() {
  const feed = await getLatestFeed(36);

  return (
    <div className="editorial-container py-8">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Latest News' }]} />

      <header className="mb-8 border-b-2 border-bugle-navy pb-5 dark:border-slate-700">
        <p className="section-kicker">Chronological Wire</p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-bugle-navy sm:text-4xl dark:text-white">
          Latest News
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-bugle-muted dark:text-slate-400">
          Real-time dispatches aggregated and deduplicated from verified international and Indian
          newsrooms, ordered newest first.
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          {CATEGORIES.slice(0, 10).map((cat) => (
            <Link
              key={cat.slug}
              href={`/category/${cat.slug}`}
              className="rounded-sm border border-bugle-border bg-white px-2.5 py-1 text-xs font-medium text-bugle-ink transition-colors hover:border-bugle-blue hover:text-bugle-blue dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
            >
              {cat.shortName}
            </Link>
          ))}
        </div>
      </header>

      {feed.notice && <ProviderNotice message={feed.notice} tone="warning" />}

      {feed.articles.length > 0 ? (
        <div className="border border-bugle-border bg-white p-6 dark:border-slate-800 dark:bg-[#112031]">
          {feed.articles.map((article) => (
            <ArticleCard key={article.id} article={article} variant="horizontal" />
          ))}
        </div>
      ) : (
        <div className="border border-bugle-border bg-white p-10 text-center text-sm text-bugle-muted dark:border-slate-800 dark:bg-[#112031]">
          No live dispatches available right now. Please refresh shortly.
        </div>
      )}
    </div>
  );
}
