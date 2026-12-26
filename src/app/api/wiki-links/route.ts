import { NextRequest, NextResponse } from 'next/server';
import { enrichArticleWithContextualLinks } from '@/lib/wiki-linker';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const paragraphs: string[] = Array.isArray(body?.paragraphs) ? body.paragraphs.slice(0, 20) : [];
    const result = await enrichArticleWithContextualLinks(paragraphs);
    return NextResponse.json(result);
  } catch {
    return NextResponse.json({ error: 'Invalid request payload' }, { status: 400 });
  }
}
