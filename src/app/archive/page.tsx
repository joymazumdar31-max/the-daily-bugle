import type { Metadata } from 'next';
import { ArchiveExplorer } from '@/components/archive/ArchiveExplorer';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { getTodayISO } from '@/lib/date';
import { getArchiveNews } from '@/lib/providers';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Historical News Archive (2000–Present)',
  description:
    'Browse verified news archives by exact date and category from January 1, 2000 to the present day.'
};

export default async function ArchivePage({
  searchParams
}: {
  searchParams: { date?: string; endDate?: string; category?: string };
}) {
  const requestedDate = searchParams.date || getTodayISO();
  const initialData = await getArchiveNews(
    requestedDate,
    searchParams.category,
    searchParams.endDate
  );

  return (
    <div className="editorial-container py-8">
      <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'Historical Archive' }]} />

      <header className="mb-8 border-b-2 border-bugle-navy pb-5 dark:border-slate-700">
        <p className="section-kicker">January 1, 2000 — Present Day</p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-bugle-navy sm:text-4xl dark:text-white">
          The Daily Bugle Archive
        </h1>
        <p className="mt-2 max-w-3xl text-sm text-bugle-muted dark:text-slate-400">
          Explore historical reporting and documented world events for any date since the start of
          the 21st century. Combine exact dates with any of our 25 editorial categories.
        </p>
      </header>

      <ArchiveExplorer initialData={initialData} />
    </div>
  );
}
