import type { Metadata } from 'next';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { SearchInterface } from '@/components/search/SearchInterface';
import { searchNews } from '@/lib/providers';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Search News',
  description: 'Search headlines, people, companies, countries, events, topics, and categories on The Daily Bugle.'
};

export default async function SearchPage({
  searchParams
}: {
  searchParams: { q?: string; sort?: string; category?: string };
}) {
  const q = searchParams.q || '';
  const sort =
    searchParams.sort === 'newest' || searchParams.sort === 'oldest'
      ? searchParams.sort
      : 'relevance';
  const initialData = await searchNews(q, sort, searchParams.category);

  return (
    <div className="editorial-container py-8">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Search' }]} />

      <header className="mb-8 border-b-2 border-bugle-navy pb-5 dark:border-slate-700">
        <p className="section-kicker">Newsroom Index</p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-bugle-navy sm:text-4xl dark:text-white">
          Search The Daily Bugle
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-bugle-muted dark:text-slate-400">
          Search across live dispatches, organizations, public figures, countries, and editorial
          sections.
        </p>
      </header>

      <SearchInterface initialData={initialData} />
    </div>
  );
}
