import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { ArticleCard } from '@/components/news/ArticleCard';
import { LeadStoryCard } from '@/components/news/LeadStoryCard';
import { ProviderNotice } from '@/components/news/ProviderNotice';
import { getCategoriesByGroup, getCategoryBySlug } from '@/config/categories';
import { getCategoryFeed } from '@/lib/providers';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const category = getCategoryBySlug(params.slug);
  if (!category) return { title: 'Section Not Found' };
  return {
    title: category.name,
    description: category.description
  };
}

export default async function CategoryPage({ params }: { params: { slug: string } }) {
  const category = getCategoryBySlug(params.slug);
  if (!category) {
    notFound();
  }

  const feed = await getCategoryFeed(category.slug, 24);
  const siblingCategories = getCategoriesByGroup(category.group);
  const lead = feed.articles[0] || null;
  const secondary = feed.articles.slice(1, 5);
  const rest = feed.articles.slice(5);

  return (
    <div className="editorial-container py-8">
      <Breadcrumbs
        items={[
          { label: 'Home', href: '/' },
          { label: 'Categories' },
          { label: category.name }
        ]}
      />

      <header className="mb-8 border-b-2 border-bugle-navy pb-5 dark:border-slate-700">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="section-kicker">Section Edition</p>
            <h1 className="mt-1 font-serif text-3xl font-bold text-bugle-navy sm:text-4xl dark:text-white">
              {category.name}
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-bugle-muted dark:text-slate-400">
              {category.description}
            </p>
          </div>
          <Link
            href={`/archive?category=${category.slug}`}
            className="shrink-0 text-xs font-semibold uppercase tracking-[0.1em] text-bugle-blue hover:underline dark:text-blue-400"
          >
            Browse {category.shortName} Archive →
          </Link>
        </div>

        {/* Sibling Sections in Same Editorial Group */}
        <div className="mt-4 flex flex-wrap gap-2">
          {siblingCategories.map((sib) => {
            const active = sib.slug === category.slug;
            return (
              <Link
                key={sib.slug}
                href={`/category/${sib.slug}`}
                className={`rounded-sm border px-2.5 py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'border-bugle-navy bg-bugle-navy text-white dark:border-blue-500 dark:bg-blue-600'
                    : 'border-bugle-border bg-white text-bugle-ink hover:border-bugle-blue hover:text-bugle-blue dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {sib.name}
              </Link>
            );
          })}
        </div>
      </header>

      {feed.notice && <ProviderNotice message={feed.notice} tone="warning" />}

      {lead ? (
        <>
          <section className="mb-10 grid grid-cols-1 gap-8 border-b border-bugle-border pb-10 lg:grid-cols-12 dark:border-slate-800">
            <div className="lg:col-span-7 lg:border-r lg:border-bugle-border lg:pr-8 dark:lg:border-slate-800">
              <LeadStoryCard article={lead} />
            </div>
            <div className="lg:col-span-5">
              <h2 className="mb-3 border-b border-bugle-navy pb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-bugle-navy dark:border-slate-600 dark:text-slate-200">
                Key Reports in {category.shortName}
              </h2>
              {secondary.map((article) => (
                <ArticleCard key={article.id} article={article} variant="compact" showImage={false} />
              ))}
            </div>
          </section>

          {rest.length > 0 && (
            <section>
              <h2 className="mb-5 font-serif text-2xl font-bold text-bugle-navy dark:text-white">
                More from {category.name}
              </h2>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {rest.map((article) => (
                  <ArticleCard key={article.id} article={article} variant="standard" />
                ))}
              </div>
            </section>
          )}
        </>
      ) : (
        <div className="border border-bugle-border bg-white p-10 text-center text-sm text-bugle-muted dark:border-slate-800 dark:bg-[#112031]">
          No live articles were returned for {category.name} at this moment. Try checking the{' '}
          <Link href={`/archive?category=${category.slug}`} className="text-bugle-blue underline">
            Historical Archive
          </Link>
          .
        </div>
      )}
    </div>
  );
}
