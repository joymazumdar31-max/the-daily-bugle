'use client';

import { FormEvent, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Clock, Search, X } from 'lucide-react';
import { CATEGORIES } from '@/config/categories';
import { useRecentSearches } from '@/hooks/useRecentSearches';

interface HeaderSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function HeaderSearchModal({ isOpen, onClose }: HeaderSearchModalProps) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const { recentSearches, addSearch } = useRecentSearches();

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const matchingCategories = query.trim()
    ? CATEGORIES.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase())).slice(0, 5)
    : [];

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    addSearch(trimmed);
    onClose();
    router.push(`/search?q=${encodeURIComponent(trimmed)}`);
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search The Daily Bugle"
      className="fixed inset-0 z-50 flex items-start justify-center bg-bugle-navy/50 px-4 pt-20 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl border border-bugle-border bg-white shadow-2xl dark:border-slate-700 dark:bg-[#0F1E2E]"
        onClick={(e) => e.stopPropagation()}
      >
        <form onSubmit={handleSubmit} className="flex items-center border-b border-bugle-border px-4 dark:border-slate-800">
          <Search className="h-4 w-4 text-bugle-muted" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search news, people, companies, or sections..."
            className="w-full bg-transparent px-3 py-4 text-sm text-bugle-navy placeholder:text-bugle-muted focus:outline-none dark:text-white"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="rounded p-1 text-bugle-muted hover:text-bugle-navy dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </form>

        <div className="space-y-4 p-4 text-xs">
          {matchingCategories.length > 0 && (
            <div>
              <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-bugle-muted dark:text-slate-400">
                Matching Sections
              </p>
              <div className="flex flex-wrap gap-1.5">
                {matchingCategories.map((cat) => (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => {
                      onClose();
                      router.push(`/category/${cat.slug}`);
                    }}
                    className="rounded-sm border border-bugle-border bg-bugle-bg px-2.5 py-1 font-medium text-bugle-navy hover:border-bugle-blue hover:text-bugle-blue dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>
          )}

          {recentSearches.length > 0 && (
            <div>
              <p className="mb-2 flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.14em] text-bugle-muted dark:text-slate-400">
                <Clock className="h-3 w-3" aria-hidden="true" />
                Recent Searches
              </p>
              <div className="flex flex-wrap gap-1.5">
                {recentSearches.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => {
                      onClose();
                      router.push(`/search?q=${encodeURIComponent(item)}`);
                    }}
                    className="rounded-sm border border-bugle-border px-2.5 py-1 text-bugle-ink hover:border-bugle-blue hover:text-bugle-blue dark:border-slate-700 dark:text-slate-300"
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-bugle-muted dark:text-slate-400">
              Quick Topics
            </p>
            <div className="flex flex-wrap gap-1.5">
              {['Artificial Intelligence', 'India', 'Global Markets', 'Climate', 'Space', 'Cricket'].map(
                (topic) => (
                  <button
                    key={topic}
                    type="button"
                    onClick={() => {
                      addSearch(topic);
                      onClose();
                      router.push(`/search?q=${encodeURIComponent(topic)}`);
                    }}
                    className="rounded-sm border border-bugle-border bg-bugle-bg px-2.5 py-1 text-bugle-ink hover:border-bugle-blue hover:text-bugle-blue dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                  >
                    {topic}
                  </button>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
