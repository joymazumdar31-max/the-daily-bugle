'use client';

import { FormEvent, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Clock, Loader2, Search, X } from 'lucide-react';
import { CATEGORY_GROUPS, getCategoriesByGroup } from '@/config/categories';
import { useRecentSearches } from '@/hooks/useRecentSearches';
import { ArticleCard } from '@/components/news/ArticleCard';
import { ProviderNotice } from '@/components/news/ProviderNotice';
import type { SearchResponse } from '@/types/news';

interface SearchInterfaceProps {
  initialData: SearchResponse;
}

export function SearchInterface({ initialData }: SearchInterfaceProps) {
  const router = useRouter();
  const [queryInput, setQueryInput] = useState(initialData.query);
  const [sort, setSort] = useState<'relevance' | 'newest' | 'oldest'>(initialData.sort);
  const [category, setCategory] = useState(initialData.category || 'all');
  const [results, setResults] = useState<SearchResponse>(initialData);
  const [loading, setLoading] = useState(false);

  const { recentSearches, addSearch, removeSearch, clearSearches } = useRecentSearches();

  useEffect(() => {
    setResults(initialData);
    setQueryInput(initialData.query);
    setSort(initialData.sort);
    setCategory(initialData.category || 'all');
    if (initialData.query) addSearch(initialData.query);
  }, [initialData, addSearch]);

  async function executeSearch(
    nextQuery: string,
    nextSort: 'relevance' | 'newest' | 'oldest',
    nextCategory: string
  ) {
    const trimmed = nextQuery.trim();
    const params = new URLSearchParams();
    if (trimmed) params.set('q', trimmed);
    if (nextSort !== 'relevance') params.set('sort', nextSort);
    if (nextCategory !== 'all') params.set('category', nextCategory);

    router.replace(params.toString() ? `/search?${params.toString()}` : '/search', {
      scroll: false
    });

    if (!trimmed) {
      setResults({
        ...results,
        query: '',
        articles: [],
        total: 0,
        notice: undefined
      });
      return;
    }

    addSearch(trimmed);
    setLoading(true);
    try {
      const res = await fetch(`/api/search?${params.toString()}`);
      if (res.ok) {
        const json: SearchResponse = await res.json();
        setResults(json);
      }
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    executeSearch(queryInput, sort, category);
  }

  function handleClear() {
    setQueryInput('');
    executeSearch('', sort, category);
  }

  return (
    <div>
      {/* Search Bar & Filters */}
      <form
        onSubmit={handleSubmit}
        className="mb-8 border border-bugle-border bg-white p-5 dark:border-slate-800 dark:bg-[#112031]"
      >
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-bugle-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Search headlines, people, companies, countries, events, or topics..."
              aria-label="Search The Daily Bugle"
              className="w-full rounded-sm border border-bugle-border bg-bugle-bg py-2.5 pl-10 pr-9 text-sm text-bugle-navy placeholder:text-bugle-muted focus:border-bugle-blue focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white dark:focus:bg-slate-900"
            />
            {queryInput && (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-bugle-muted hover:text-bugle-navy dark:hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-sm bg-bugle-navy px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-bugle-blue disabled:opacity-60 dark:bg-blue-600 dark:hover:bg-blue-500"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Search'}
          </button>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-bugle-border pt-4 text-xs dark:border-slate-800">
          <div className="flex items-center gap-2">
            <label htmlFor="search-sort" className="font-semibold text-bugle-muted dark:text-slate-400">
              Sort:
            </label>
            <select
              id="search-sort"
              value={sort}
              onChange={(e) => {
                const next = e.target.value as 'relevance' | 'newest' | 'oldest';
                setSort(next);
                if (queryInput.trim()) executeSearch(queryInput, next, category);
              }}
              className="rounded-sm border border-bugle-border bg-bugle-bg px-2.5 py-1 text-xs font-medium text-bugle-navy dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="relevance">Relevance</option>
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="search-category" className="font-semibold text-bugle-muted dark:text-slate-400">
              Section:
            </label>
            <select
              id="search-category"
              value={category}
              onChange={(e) => {
                const next = e.target.value;
                setCategory(next);
                if (queryInput.trim()) executeSearch(queryInput, sort, next);
              }}
              className="rounded-sm border border-bugle-border bg-bugle-bg px-2.5 py-1 text-xs font-medium text-bugle-navy dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="all">All Sections</option>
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
          </div>
        </div>

        {/* Suggestions & Recent Searches */}
        <div className="mt-4 flex flex-col gap-3 border-t border-bugle-border pt-3.5 text-xs dark:border-slate-800">
          {recentSearches.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 font-semibold text-bugle-muted dark:text-slate-400">
                <Clock className="h-3 w-3" aria-hidden="true" />
                Recent:
              </span>
              {recentSearches.map((term) => (
                <span
                  key={term}
                  className="inline-flex items-center gap-1 rounded-sm border border-bugle-border bg-bugle-bg px-2 py-0.5 text-bugle-ink dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setQueryInput(term);
                      executeSearch(term, sort, category);
                    }}
                    className="hover:text-bugle-blue dark:hover:text-blue-400"
                  >
                    {term}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeSearch(term)}
                    aria-label={`Remove ${term} from recent searches`}
                    className="text-bugle-muted hover:text-bugle-navy dark:hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
              <button
                type="button"
                onClick={clearSearches}
                className="ml-auto text-[11px] text-bugle-muted underline hover:text-bugle-navy dark:text-slate-400"
              >
                Clear history
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <span className="font-semibold text-bugle-muted dark:text-slate-400">Suggested:</span>
            {results.suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => {
                  setQueryInput(suggestion);
                  executeSearch(suggestion, sort, category);
                }}
                className="rounded-sm border border-bugle-border px-2.5 py-0.5 text-bugle-ink transition-colors hover:border-bugle-blue hover:text-bugle-blue dark:border-slate-700 dark:text-slate-300 dark:hover:border-blue-400"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>
      </form>

      {/* Search Results */}
      {results.notice && <ProviderNotice message={results.notice} />}

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="h-28 animate-pulse border border-bugle-border bg-white p-5 dark:border-slate-800 dark:bg-slate-900/50"
            />
          ))}
        </div>
      ) : results.query ? (
        results.articles.length > 0 ? (
          <div>
            <p className="mb-4 text-xs font-medium text-bugle-muted dark:text-slate-400">
              Showing {results.total} {results.total === 1 ? 'result' : 'results'} for{' '}
              <span className="font-semibold text-bugle-navy dark:text-white">
                &ldquo;{results.query}&rdquo;
              </span>
            </p>
            <div className="border border-bugle-border bg-white p-6 dark:border-slate-800 dark:bg-[#112031]">
              {results.articles.map((article) => (
                <ArticleCard key={article.id} article={article} variant="horizontal" />
              ))}
            </div>
          </div>
        ) : (
          <div className="border border-bugle-border bg-white p-10 text-center dark:border-slate-800 dark:bg-[#112031]">
            <h2 className="font-serif text-xl font-bold text-bugle-navy dark:text-white">
              No matching articles found
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-bugle-muted dark:text-slate-400">
              No live dispatches matched &ldquo;{results.query}&rdquo;. Try broader keywords,
              switch to All Sections, or browse the Historical Archive for older reporting.
            </p>
          </div>
        )
      ) : (
        <div className="border border-bugle-border bg-white p-8 text-center dark:border-slate-800 dark:bg-[#112031]">
          <p className="text-sm text-bugle-muted dark:text-slate-400">
            Enter a person, company, country, event, or topic above to search across The Daily
            Bugle&apos;s live news wire and connected archives.
          </p>
        </div>
      )}
    </div>
  );
}
