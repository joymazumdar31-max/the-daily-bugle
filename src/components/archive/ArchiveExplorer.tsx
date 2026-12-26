'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Calendar, Filter, Loader2 } from 'lucide-react';
import { CATEGORIES, CATEGORY_GROUPS, getCategoriesByGroup, getCategoryBySlug } from '@/config/categories';
import { formatEditorialDate } from '@/lib/date';
import { ArticleCard } from '@/components/news/ArticleCard';
import { ProviderNotice } from '@/components/news/ProviderNotice';
import type { ArchiveResponse } from '@/types/news';
import { ArchiveDatePicker } from './ArchiveDatePicker';

interface ArchiveExplorerProps {
  initialData: ArchiveResponse;
}

export function ArchiveExplorer({ initialData }: ArchiveExplorerProps) {
  const router = useRouter();
  const [data, setData] = useState<ArchiveResponse>(initialData);
  const [selectedDate, setSelectedDate] = useState<string>(initialData.date);
  const [endDate, setEndDate] = useState<string | undefined>(initialData.endDate);
  const [activePreset, setActivePreset] = useState<string | null>(null);
  const [category, setCategory] = useState<string>(initialData.category || 'all');
  const [loading, setLoading] = useState(false);

  async function fetchArchive(nextDate: string, nextCategory: string, nextEndDate?: string) {
    setLoading(true);
    const params = new URLSearchParams({ date: nextDate });
    if (nextEndDate && nextEndDate !== nextDate) params.set('endDate', nextEndDate);
    if (nextCategory && nextCategory !== 'all') params.set('category', nextCategory);

    router.replace(`/archive?${params.toString()}`, { scroll: false });

    try {
      const res = await fetch(`/api/archive?${params.toString()}`);
      if (res.ok) {
        const json: ArchiveResponse = await res.json();
        setData(json);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    setData(initialData);
    setSelectedDate(initialData.date);
    setEndDate(initialData.endDate);
    setCategory(initialData.category || 'all');
  }, [initialData]);

  function handleSelectDate(nextDate: string) {
    setActivePreset(null);
    setSelectedDate(nextDate);
    setEndDate(undefined);
    fetchArchive(nextDate, category, undefined);
  }

  function handleSelectRange(start: string, end: string, label: string) {
    setActivePreset(label);
    setSelectedDate(start);
    setEndDate(end);
    fetchArchive(start, category, end);
  }

  function handleCategoryChange(nextCategory: string) {
    setCategory(nextCategory);
    fetchArchive(selectedDate, nextCategory, endDate);
  }

  const activeCategoryObj = category !== 'all' ? getCategoryBySlug(category) : undefined;
  const headingDateLabel =
    endDate && endDate !== selectedDate
      ? `${formatEditorialDate(selectedDate)} — ${formatEditorialDate(endDate)}`
      : formatEditorialDate(selectedDate);

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      {/* Left Sidebar: Editorial Date & Category Controls */}
      <aside className="space-y-5 lg:col-span-4 xl:col-span-3">
        <ArchiveDatePicker
          selectedDate={selectedDate}
          onSelectDate={handleSelectDate}
          onSelectRange={handleSelectRange}
          activePreset={activePreset}
        />

        {/* Category Filter */}
        <div className="border border-bugle-border bg-white p-5 dark:border-slate-800 dark:bg-[#112031]">
          <label
            htmlFor="archive-category-select"
            className="mb-2 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-bugle-muted dark:text-slate-400"
          >
            <Filter className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Filter by Category</span>
          </label>
          <select
            id="archive-category-select"
            value={category}
            onChange={(e) => handleCategoryChange(e.target.value)}
            className="w-full rounded-sm border border-bugle-border bg-bugle-bg px-3 py-2 text-sm text-bugle-navy focus:border-bugle-blue focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          >
            <option value="all">All 25 Categories</option>
            {CATEGORY_GROUPS.map((group) => (
              <optgroup key={group.id} label={group.label}>
                {getCategoriesByGroup(group.id).map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>

          <p className="mt-3 text-[11px] leading-relaxed text-bugle-muted dark:text-slate-400">
            Example: Select any date from January 1, 2000 to today and combine it with a section
            such as Technology or India.
          </p>
        </div>

        {/* Notable Historical Jump Dates */}
        <div className="border border-bugle-border bg-white p-5 dark:border-slate-800 dark:bg-[#112031]">
          <p className="mb-2.5 text-[11px] font-bold uppercase tracking-[0.14em] text-bugle-muted dark:text-slate-400">
            Notable Archive Dates
          </p>
          <div className="space-y-1.5 text-xs">
            {[
              { date: '2024-06-04', label: 'June 4, 2024 — Indian General Election Results' },
              { date: '2023-08-23', label: 'August 23, 2023 — Chandrayaan-3 Lunar Landing' },
              { date: '2020-03-11', label: 'March 11, 2020 — WHO Pandemic Declaration' },
              { date: '2008-09-15', label: 'September 15, 2008 — Lehman Brothers Collapse' },
              { date: '2001-09-11', label: 'September 11, 2001 — Global Historical Record' }
            ].map((item) => (
              <button
                key={item.date}
                type="button"
                onClick={() => handleSelectDate(item.date)}
                className="block w-full rounded-sm px-2 py-1.5 text-left text-bugle-ink transition-colors hover:bg-bugle-bg hover:text-bugle-blue dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Main Archive Edition Results */}
      <div className="lg:col-span-8 xl:col-span-9">
        <div className="mb-6 flex flex-col justify-between gap-2 border-b-2 border-bugle-navy pb-4 sm:flex-row sm:items-end dark:border-slate-700">
          <div>
            <p className="section-kicker flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Historical Edition</span>
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold text-bugle-navy sm:text-3xl dark:text-white">
              {headingDateLabel}
              {activeCategoryObj ? ` · ${activeCategoryObj.name}` : ''}
            </h2>
          </div>
          <div className="flex items-center gap-3 text-xs text-bugle-muted dark:text-slate-400">
            {loading && <Loader2 className="h-4 w-4 animate-spin text-bugle-blue" />}
            <span>
              {data.total} {data.total === 1 ? 'record' : 'records'}
            </span>
          </div>
        </div>

        {data.notice && (
          <ProviderNotice
            message={data.notice}
            tone={data.coverageLevel === 'unavailable' ? 'warning' : 'info'}
          />
        )}

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-28 animate-pulse border border-bugle-border bg-white p-5 dark:border-slate-800 dark:bg-slate-900/50"
              />
            ))}
          </div>
        ) : data.articles.length > 0 ? (
          <div className="border border-bugle-border bg-white p-6 dark:border-slate-800 dark:bg-[#112031]">
            {data.articles.map((article) => (
              <ArticleCard key={article.id} article={article} variant="horizontal" />
            ))}
          </div>
        ) : (
          <div className="border border-bugle-border bg-white p-10 text-center dark:border-slate-800 dark:bg-[#112031]">
            <h3 className="font-serif text-xl font-bold text-bugle-navy dark:text-white">
              No archived dispatches for this selection
            </h3>
            <p className="mx-auto mt-2 max-w-lg text-sm text-bugle-muted dark:text-slate-400">
              The Daily Bugle never fabricates historical news. Try removing the category filter,
              choosing another date, or configuring a free Guardian or NYT API key in{' '}
              <code className="rounded bg-bugle-bg px-1.5 py-0.5 font-mono text-xs dark:bg-slate-800">
                .env.local
              </code>{' '}
              for full-text daily archives dating back to 2000.
            </p>
            {category !== 'all' && (
              <button
                type="button"
                onClick={() => handleCategoryChange('all')}
                className="mt-5 rounded-sm bg-bugle-navy px-4 py-2 text-xs font-semibold text-white hover:bg-bugle-blue dark:bg-blue-600"
              >
                Show All {CATEGORIES.length} Categories for {formatEditorialDate(selectedDate)}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
