import { NextRequest, NextResponse } from 'next/server';
import { searchNews } from '@/lib/providers';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get('q') || '';
  const sortParam = searchParams.get('sort');
  const sort =
    sortParam === 'newest' || sortParam === 'oldest' ? sortParam : 'relevance';
  const category = searchParams.get('category') || undefined;

  try {
    const data = await searchNews(q, sort, category);
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: 'Search service is temporarily unavailable.' },
      { status: 502 }
    );
  }
}
