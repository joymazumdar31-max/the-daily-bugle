import { NextRequest, NextResponse } from 'next/server';
import { getArticleWithRelated } from '@/lib/providers';
import { enrichArticleWithContextualLinks } from '@/lib/wiki-linker';

export async function GET(
  _request: NextRequest,
  context: { params: { id: string } }
) {
  const { id } = context.params;
  const { article, related } = await getArticleWithRelated(id);

  if (!article) {
    return NextResponse.json({ error: 'Article not found' }, { status: 404 });
  }

  const contextual = await enrichArticleWithContextualLinks(article.paragraphs, related);
  return NextResponse.json({ article, related, contextual });
}
