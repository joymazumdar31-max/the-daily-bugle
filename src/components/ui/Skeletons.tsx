export function ArticleCardSkeleton() {
  return (
    <div className="animate-pulse border border-bugle-border bg-white p-4 dark:border-slate-800 dark:bg-slate-900/60">
      <div className="mb-3 aspect-[16/10] w-full bg-slate-200 dark:bg-slate-800" />
      <div className="mb-2 h-3 w-20 bg-slate-200 dark:bg-slate-800" />
      <div className="mb-2 h-5 w-full bg-slate-200 dark:bg-slate-800" />
      <div className="mb-3 h-5 w-4/5 bg-slate-200 dark:bg-slate-800" />
      <div className="h-3 w-1/2 bg-slate-200 dark:bg-slate-800" />
    </div>
  );
}

export function HomepageSkeleton() {
  return (
    <div className="editorial-container py-8">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <div className="animate-pulse lg:col-span-7">
          <div className="mb-4 aspect-[16/10] w-full bg-slate-200 dark:bg-slate-800" />
          <div className="mb-3 h-3 w-24 bg-slate-200 dark:bg-slate-800" />
          <div className="mb-3 h-8 w-full bg-slate-200 dark:bg-slate-800" />
          <div className="mb-3 h-8 w-3/4 bg-slate-200 dark:bg-slate-800" />
          <div className="h-4 w-full bg-slate-200 dark:bg-slate-800" />
        </div>
        <div className="space-y-4 lg:col-span-5">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="animate-pulse border-b border-bugle-border pb-4 dark:border-slate-800">
              <div className="mb-2 h-3 w-20 bg-slate-200 dark:bg-slate-800" />
              <div className="mb-2 h-5 w-full bg-slate-200 dark:bg-slate-800" />
              <div className="h-3 w-2/3 bg-slate-200 dark:bg-slate-800" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
