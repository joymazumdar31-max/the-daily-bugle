import type { Metadata } from 'next';
import Link from 'next/link';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { SITE_CONFIG } from '@/config/site';
import { getProviderStatuses } from '@/lib/providers';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'About The Daily Bugle',
  description: 'Editorial mission, architecture, source attribution, and connected news providers.'
};

export default function AboutPage() {
  const providers = getProviderStatuses();

  return (
    <div className="editorial-container py-8">
      <div className="mx-auto max-w-3xl">
        <Breadcrumbs items={[{ label: 'Home', href: '/' }, { label: 'About' }]} />

        <header className="mb-8 border-b-2 border-bugle-navy pb-5 dark:border-slate-700">
          <p className="section-kicker">About the Publication</p>
          <h1 className="mt-1 font-serif text-3xl font-bold text-bugle-navy sm:text-4xl dark:text-white">
            {SITE_CONFIG.shortName}
          </h1>
          <p className="mt-2 font-serif text-lg italic text-bugle-muted dark:text-slate-300">
            &ldquo;{SITE_CONFIG.tagline}&rdquo;
          </p>
        </header>

        <div className="space-y-6 text-sm leading-relaxed text-bugle-ink dark:text-slate-300">
          <p>
            <strong>The Daily Bugle</strong> is a modern, minimalist global news platform designed
            around the clarity of a print newspaper and the speed of the modern web. Rather than
            competing for attention with pop-ups, autoplay video, or algorithmic outrage, it
            organizes verified reporting into 25 structured sections, a historical archive spanning
            January 1, 2000 to the present day, and distraction-free article pages enhanced with
            verified Wikipedia contextual references.
          </p>

          <section className="border-t border-bugle-border pt-6 dark:border-slate-800">
            <h2 className="mb-3 font-serif text-2xl font-bold text-bugle-navy dark:text-white">
              Zero-Fabrication Journalism Commitment
            </h2>
            <p>
              Every headline, publication timestamp, and historical archive entry displayed on The
              Daily Bugle is sourced directly from real news publishers, open journalism APIs, or
              Wikimedia&apos;s public historical records. Whenever coverage for an older date or
              specific category is unavailable from active providers, the platform states that gap
              transparently instead of generating synthetic articles.
            </p>
          </section>

          <section className="border-t border-bugle-border pt-6 dark:border-slate-800">
            <h2 className="mb-3 font-serif text-2xl font-bold text-bugle-navy dark:text-white">
              Connected Data Providers & Live Status
            </h2>
            <div className="overflow-x-auto border border-bugle-border bg-white dark:border-slate-800 dark:bg-[#112031]">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-bugle-border bg-bugle-bg text-[11px] uppercase tracking-wider text-bugle-navy dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Provider</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Coverage Notes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-bugle-border dark:divide-slate-800">
                  {providers.map((p) => (
                    <tr key={p.id}>
                      <td className="px-4 py-3 font-medium text-bugle-navy dark:text-slate-100">
                        {p.name}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded-sm px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                            p.active
                              ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                              : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                          }`}
                        >
                          {p.active ? 'Active' : 'Optional'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-bugle-muted dark:text-slate-400">{p.note}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="flex flex-wrap gap-4 border-t border-bugle-border pt-6 text-xs font-semibold dark:border-slate-800">
            <Link href="/legal/editorial-policy" className="text-bugle-blue hover:underline dark:text-blue-400">
              Editorial Policy →
            </Link>
            <Link href="/legal/sources-and-attribution" className="text-bugle-blue hover:underline dark:text-blue-400">
              Sources & Attribution →
            </Link>
            <Link href="/archive" className="text-bugle-blue hover:underline dark:text-blue-400">
              Explore the 2000–Present Archive →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
