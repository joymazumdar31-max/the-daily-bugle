import Link from 'next/link';
import { ArrowRight, Calendar } from 'lucide-react';
import { ArticleCard } from '@/components/news/ArticleCard';
import { BreakingNewsBar } from '@/components/news/BreakingNewsBar';
import { CategorySection } from '@/components/news/CategorySection';
import { LeadStoryCard } from '@/components/news/LeadStoryCard';
import { ProviderNotice } from '@/components/news/ProviderNotice';
import { TrendingTopics } from '@/components/news/TrendingTopics';
import { formatPublishedTime } from '@/lib/date';
import { getHomepageData } from '@/lib/providers';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const data = await getHomepageData();

  return (
    <div>
      {/* Subtle Breaking News Bar */}
      <BreakingNewsBar articles={data.breaking} />

      {/* Data-Driven Trending Topics */}
      <TrendingTopics topics={data.trendingTopics} />

      <div className="editorial-container py-8">
        {data.notice && <ProviderNotice message={data.notice} tone="warning" />}

        {/* Top Stories & Latest Wire Hero Grid */}
        <section aria-label="Top stories" className="pb-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Lead Story (Left 6 columns) */}
            <div className="lg:col-span-6 lg:border-r lg:border-bugle-border lg:pr-8 dark:lg:border-slate-800">
              {data.leadStory ? (
                <LeadStoryCard article={data.leadStory} />
              ) : (
                <div className="border border-bugle-border bg-white p-8 text-sm text-bugle-muted dark:border-slate-800 dark:bg-[#112031]">
                  Live lead story unavailable. Please check your network connection.
                </div>
              )}
            </div>

            {/* Supporting Top Stories (Middle 3 columns) */}
            <div className="lg:col-span-3 lg:border-r lg:border-bugle-border lg:pr-6 dark:lg:border-slate-800">
              <h2 className="mb-3 border-b border-bugle-navy pb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-bugle-navy dark:border-slate-600 dark:text-slate-200">
                Top Stories
              </h2>
              <div>
                {data.supportingStories.map((story) => (
                  <ArticleCard key={story.id} article={story} variant="compact" showImage={false} />
                ))}
              </div>
            </div>

            {/* Latest News Chronological Wire (Right 3 columns) */}
            <aside aria-label="Latest news feed" className="lg:col-span-3">
              <div className="mb-3 flex items-center justify-between border-b border-bugle-navy pb-2 dark:border-slate-600">
                <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-bugle-navy dark:text-slate-200">
                  Latest Wire
                </h2>
                <Link
                  href="/latest"
                  className="text-[11px] font-semibold text-bugle-blue hover:underline dark:text-blue-400"
                >
                  All →
                </Link>
              </div>

              <ol className="divide-y divide-bugle-border dark:divide-slate-800">
                {data.latestFeed.slice(0, 8).map((item) => (
                  <li key={item.id} className="py-3 first:pt-0">
                    <div className="mb-1 flex items-center gap-2 text-[10px]">
                      <span className="font-mono text-bugle-muted dark:text-slate-400">
                        {formatPublishedTime(item.publishedAt)}
                      </span>
                      <span className="text-bugle-border-strong dark:text-slate-700">·</span>
                      <span className="font-semibold uppercase tracking-wider text-bugle-blue dark:text-blue-400">
                        {item.categoryName}
                      </span>
                    </div>
                    <Link
                      href={`/article/${item.id}`}
                      className="block font-serif text-[15px] font-medium leading-snug text-bugle-navy transition-colors hover:text-bugle-blue dark:text-slate-100 dark:hover:text-blue-400"
                    >
                      {item.title}
                    </Link>
                    <p className="mt-1 text-[11px] text-bugle-muted dark:text-slate-500">
                      {item.source.name}
                    </p>
                  </li>
                ))}
              </ol>

              {/* Archive Desk Callout */}
              <div className="mt-5 border border-bugle-border bg-white p-4 dark:border-slate-800 dark:bg-[#112031]">
                <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-bugle-navy dark:text-slate-200">
                  <Calendar className="h-3.5 w-3.5 text-bugle-blue dark:text-blue-400" aria-hidden="true" />
                  <span>Historical Archive</span>
                </p>
                <p className="mt-1.5 text-xs leading-relaxed text-bugle-muted dark:text-slate-400">
                  Browse verified news dispatches by exact date from January 1, 2000 to today.
                </p>
                <Link
                  href="/archive"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-bugle-blue hover:underline dark:text-blue-400"
                >
                  <span>Open Date Archive</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              </div>
            </aside>
          </div>
        </section>

        {/* Dedicated Category Sections: World, India, Business & Finance, Tech & AI, Sports, Entertainment, Science */}
        {data.categorySections.map((section) => (
          <CategorySection
            key={section.slug}
            title={section.title}
            viewAllSlug={section.viewAllSlug}
            articles={section.articles}
          />
        ))}
      </div>
    </div>
  );
}
