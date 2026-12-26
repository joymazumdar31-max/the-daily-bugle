import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArticleReader } from '@/components/article/ArticleReader';
import { getArticleWithRelated } from '@/lib/providers';
import { enrichArticleWithContextualLinks } from '@/lib/wiki-linker';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params
}: {
  params: { id: string };
}): Promise<Metadata> {
  const { article } = await getArticleWithRelated(params.id);
  if (!article) return { title: 'Article Not Found' };
  return {
    title: article.title,
    description: article.summary
  };
}

export default async function ArticlePage({ params }: { params: { id: string } }) {
  const { article, related } = await getArticleWithRelated(params.id);

  if (!article) {
    notFound();
  }

  const contextual = await enrichArticleWithContextualLinks(article.paragraphs, related);

  return <ArticleReader article={article} contextual={contextual} related={related} />;
}
