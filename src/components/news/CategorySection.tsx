import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { Article } from '@/types/news';
import { ArticleCard } from './ArticleCard';

interface CategorySectionProps {
  title: string;
  viewAllSlug: string;
  articles: Article[];
}

export function CategorySection({ title, viewAllSlug, articles }: CategorySectionProps) {
  if (!articles || articles.length === 0) return null;

  return (
    <section className="py-8">
      <div className="mb-5 flex items-baseline justify-between border-t-2 border-bugle-navy pt-3 dark:border-slate-600">
        <h2 className="font-serif text-2xl font-bold tracking-tight text-bugle-navy dark:text-white">
          {title}
        </h2>
        <Link
          href={`/category/${viewAllSlug}`}
          className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.1em] text-bugle-blue transition-colors hover:text-bugle-navy dark:text-blue-400 dark:hover:text-white"
        >
          <span>View All</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {articles.slice(0, 4).map((article) => (
          <ArticleCard key={article.id} article={article} variant="standard" />
        ))}
      </div>
    </section>
  );
}
