import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="editorial-container py-20 text-center">
      <p className="section-kicker">404 · Edition Not Found</p>
      <h1 className="mt-2 font-serif text-4xl font-bold text-bugle-navy dark:text-white">
        This page could not be located
      </h1>
      <p className="mx-auto mt-3 max-w-md text-sm text-bugle-muted dark:text-slate-400">
        The article or section you requested may have expired from the live wire or moved. You can
        return to the front page or browse the historical archive.
      </p>
      <div className="mt-7 flex items-center justify-center gap-3">
        <Link
          href="/"
          className="rounded-sm bg-bugle-navy px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-white hover:bg-bugle-blue dark:bg-blue-600"
        >
          Front Page
        </Link>
        <Link
          href="/archive"
          className="rounded-sm border border-bugle-border bg-white px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-bugle-navy hover:border-bugle-navy dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
        >
          Open Archive
        </Link>
      </div>
    </div>
  );
}
