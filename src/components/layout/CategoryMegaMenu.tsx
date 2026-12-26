'use client';

import Link from 'next/link';
import { CATEGORY_GROUPS, getCategoriesByGroup } from '@/config/categories';

interface CategoryMegaMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CategoryMegaMenu({ isOpen, onClose }: CategoryMegaMenuProps) {
  if (!isOpen) return null;

  return (
    <div
      role="region"
      aria-label="News categories directory"
      className="absolute left-0 right-0 top-full z-50 border-b border-t border-bugle-border bg-white shadow-lg dark:border-slate-800 dark:bg-[#0F1E2E]"
    >
      <div className="editorial-container py-6">
        <div className="mb-4 flex items-center justify-between border-b border-bugle-border pb-3 dark:border-slate-800">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-bugle-muted dark:text-slate-400">
            All 25 Editorial Sections
          </p>
          <Link
            href="/archive"
            onClick={onClose}
            className="text-xs font-medium text-bugle-blue hover:underline dark:text-blue-400"
          >
            Browse by Date Archive (2000–Present) →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5">
          {CATEGORY_GROUPS.map((group) => {
            const items = getCategoriesByGroup(group.id);
            return (
              <div key={group.id}>
                <h3 className="mb-2.5 border-b border-bugle-border pb-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-bugle-navy dark:border-slate-800 dark:text-slate-200">
                  {group.label}
                </h3>
                <ul className="space-y-1.5">
                  {items.map((cat) => (
                    <li key={cat.slug}>
                      <Link
                        href={`/category/${cat.slug}`}
                        onClick={onClose}
                        className="block rounded-sm py-0.5 text-sm text-bugle-ink transition-colors duration-editorial hover:text-bugle-blue dark:text-slate-300 dark:hover:text-blue-400"
                      >
                        {cat.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
