'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Calendar, ChevronDown, Menu, Search, X } from 'lucide-react';
import { CATEGORY_GROUPS, getCategoriesByGroup } from '@/config/categories';
import { SITE_CONFIG } from '@/config/site';
import { formatMastheadDate } from '@/lib/date';
import { HeaderSearchModal } from '@/components/search/HeaderSearchModal';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { CategoryMegaMenu } from './CategoryMegaMenu';

export function Header() {
  const pathname = usePathname();
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [todayLabel, setTodayLabel] = useState<string>('');
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    setTodayLabel(formatMastheadDate(new Date()));
  }, []);

  useEffect(() => {
    setMegaOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setMegaOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMegaOpen(false);
        setMobileOpen(false);
        setSearchOpen(false);
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const navLinkClass = (href: string) => {
    const active = pathname === href || (href !== '/' && pathname.startsWith(href));
    return `inline-flex items-center gap-1 border-b-2 px-1 py-3 text-sm font-medium transition-colors duration-editorial ${
      active
        ? 'border-bugle-blue text-bugle-navy dark:border-blue-400 dark:text-white'
        : 'border-transparent text-bugle-ink/80 hover:border-bugle-border-strong hover:text-bugle-navy dark:text-slate-300 dark:hover:text-white'
    }`;
  };

  return (
    <>
      <header
        ref={headerRef}
        className="sticky top-0 z-40 border-b border-bugle-border bg-white/95 backdrop-blur-sm dark:border-slate-800 dark:bg-[#0B1622]/95"
      >
        {/* Top Utility Dateline Bar */}
        <div className="border-b border-bugle-border bg-bugle-navy text-white dark:border-slate-800 dark:bg-[#071019]">
          <div className="editorial-container flex h-9 items-center justify-between text-xs">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[11px] tracking-wide text-slate-200">
                {todayLabel || 'Global Edition'}
              </span>
              <span className="hidden text-slate-400 sm:inline">|</span>
              <span className="hidden text-slate-300 sm:inline">{SITE_CONFIG.tagline}</span>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/archive"
                className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-200 transition-colors hover:text-white"
              >
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Archive: 2000–Present</span>
              </Link>
              <Link
                href="/about"
                className="hidden text-[11px] font-medium text-slate-300 transition-colors hover:text-white md:inline"
              >
                Editorial Standards
              </Link>
            </div>
          </div>
        </div>

        {/* Masthead & Primary Navigation */}
        <div className="editorial-container">
          <div className="flex items-center justify-between py-3.5 lg:py-4">
            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-sm border border-bugle-border text-bugle-navy lg:hidden dark:border-slate-700 dark:text-slate-200"
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>

            {/* Newspaper Masthead */}
            <Link href="/" className="group flex flex-col items-center lg:items-start">
              <span className="font-serif text-2xl font-bold tracking-tight text-bugle-navy transition-colors group-hover:text-bugle-blue sm:text-3xl dark:text-white dark:group-hover:text-blue-400">
                {SITE_CONFIG.name}
              </span>
            </Link>

            {/* Right Controls: Search + Theme */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                aria-label="Search news (Ctrl+K)"
                className="inline-flex h-8 items-center gap-2 rounded-sm border border-bugle-border bg-bugle-bg px-2.5 text-xs font-medium text-bugle-muted transition-colors duration-editorial hover:border-bugle-navy hover:text-bugle-navy dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-500 dark:hover:text-white"
              >
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Search</span>
                <kbd className="hidden rounded border border-bugle-border bg-white px-1 font-mono text-[10px] text-bugle-muted md:inline dark:border-slate-700 dark:bg-slate-800">
                  ⌘K
                </kbd>
              </button>
              <ThemeToggle />
            </div>
          </div>

          {/* Desktop Navigation Bar */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center justify-between border-t border-bugle-border lg:flex dark:border-slate-800"
          >
            <div className="flex items-center gap-6">
              <Link href="/" className={navLinkClass('/')}>
                Home
              </Link>
              <Link href="/latest" className={navLinkClass('/latest')}>
                Latest News
              </Link>
              <button
                type="button"
                onClick={() => setMegaOpen((prev) => !prev)}
                aria-expanded={megaOpen}
                className={`inline-flex items-center gap-1 border-b-2 px-1 py-3 text-sm font-medium transition-colors duration-editorial ${
                  megaOpen || pathname.startsWith('/category')
                    ? 'border-bugle-blue text-bugle-navy dark:border-blue-400 dark:text-white'
                    : 'border-transparent text-bugle-ink/80 hover:border-bugle-border-strong hover:text-bugle-navy dark:text-slate-300 dark:hover:text-white'
                }`}
              >
                <span>Categories</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-editorial ${megaOpen ? 'rotate-180' : ''}`}
                  aria-hidden="true"
                />
              </button>
              <Link href="/archive" className={navLinkClass('/archive')}>
                Archive
              </Link>
              <Link href="/search" className={navLinkClass('/search')}>
                Search
              </Link>
              <Link href="/about" className={navLinkClass('/about')}>
                About
              </Link>
            </div>

            {/* Quick Section Shortcuts */}
            <div className="flex items-center gap-4 text-xs font-medium text-bugle-muted dark:text-slate-400">
              {['world', 'india', 'business', 'technology', 'science', 'sports'].map((slug) => (
                <Link
                  key={slug}
                  href={`/category/${slug}`}
                  className="capitalize transition-colors hover:text-bugle-blue dark:hover:text-blue-400"
                >
                  {slug}
                </Link>
              ))}
            </div>
          </nav>
        </div>

        {/* Desktop Mega Menu */}
        <CategoryMegaMenu isOpen={megaOpen} onClose={() => setMegaOpen(false)} />

        {/* Mobile Drawer Navigation */}
        {mobileOpen && (
          <div className="max-h-[80vh] overflow-y-auto border-t border-bugle-border bg-white px-4 py-5 lg:hidden dark:border-slate-800 dark:bg-[#0F1E2E]">
            <div className="mb-4 flex flex-col space-y-1 border-b border-bugle-border pb-4 dark:border-slate-800">
              {[
                { label: 'Home', href: '/' },
                { label: 'Latest News', href: '/latest' },
                { label: 'Archive / Browse by Date', href: '/archive' },
                { label: 'Search', href: '/search' },
                { label: 'About', href: '/about' }
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-sm px-2 py-2 text-sm font-medium text-bugle-navy hover:bg-bugle-bg dark:text-slate-100 dark:hover:bg-slate-800"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="space-y-4">
              {CATEGORY_GROUPS.map((group) => (
                <div key={group.id}>
                  <p className="mb-1.5 px-2 text-[11px] font-bold uppercase tracking-[0.12em] text-bugle-muted dark:text-slate-400">
                    {group.label}
                  </p>
                  <div className="grid grid-cols-2 gap-1">
                    {getCategoriesByGroup(group.id).map((cat) => (
                      <Link
                        key={cat.slug}
                        href={`/category/${cat.slug}`}
                        onClick={() => setMobileOpen(false)}
                        className="rounded-sm px-2 py-1.5 text-sm text-bugle-ink hover:bg-bugle-bg hover:text-bugle-blue dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </header>

      <HeaderSearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
