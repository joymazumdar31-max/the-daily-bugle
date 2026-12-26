import Link from 'next/link';
import { CATEGORY_GROUPS, getCategoriesByGroup } from '@/config/categories';
import { FOOTER_LEGAL_LINKS, SITE_CONFIG } from '@/config/site';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t-2 border-bugle-navy bg-white text-bugle-ink dark:border-slate-700 dark:bg-[#08121C] dark:text-slate-300">
      <div className="editorial-container py-12">
        {/* Masthead Summary Row */}
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-bugle-border pb-8 md:flex-row md:items-end dark:border-slate-800">
          <div>
            <Link
              href="/"
              className="font-serif text-2xl font-bold tracking-tight text-bugle-navy dark:text-white"
            >
              {SITE_CONFIG.name}
            </Link>
            <p className="mt-1 text-sm text-bugle-muted dark:text-slate-400">
              {SITE_CONFIG.tagline} — Independent global news aggregation, historical archives
              (2000–present), and contextual reference reading.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-xs font-medium">
            <Link href="/latest" className="text-bugle-navy hover:text-bugle-blue dark:text-slate-200">
              Latest News
            </Link>
            <Link href="/archive" className="text-bugle-navy hover:text-bugle-blue dark:text-slate-200">
              Historical Archive
            </Link>
            <Link href="/search" className="text-bugle-navy hover:text-bugle-blue dark:text-slate-200">
              Search Index
            </Link>
          </div>
        </div>

        {/* All 25 Categories Organized by Editorial Group */}
        <div className="mb-10 grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5">
          {CATEGORY_GROUPS.map((group) => (
            <div key={group.id}>
              <h3 className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-bugle-navy dark:text-slate-200">
                {group.label}
              </h3>
              <ul className="space-y-1.5 text-xs">
                {getCategoriesByGroup(group.id).map((cat) => (
                  <li key={cat.slug}>
                    <Link
                      href={`/category/${cat.slug}`}
                      className="text-bugle-muted transition-colors hover:text-bugle-blue dark:text-slate-400 dark:hover:text-blue-400"
                    >
                      {cat.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Legal, Attribution & Policies */}
        <div className="flex flex-col justify-between gap-4 border-t border-bugle-border pt-6 text-xs text-bugle-muted md:flex-row md:items-center dark:border-slate-800 dark:text-slate-400">
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {FOOTER_LEGAL_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="transition-colors hover:text-bugle-navy dark:hover:text-white"
              >
                {link.label}
              </Link>
            ))}
          </div>
          <p className="text-[11px]">
            © {currentYear} {SITE_CONFIG.shortName}. Reporting attributed to original publishers;
            contextual references powered by Wikimedia.
          </p>
        </div>
      </div>
    </footer>
  );
}
