import { NextRequest, NextResponse } from 'next/server';
import { getCategoryFeed, getHomepageData, getLatestFeed } from '@/lib/providers';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get('mode') || 'latest';
  const category = searchParams.get('category');
  const limit = Math.min(Math.max(Number(searchParams.get('limit') || 20), 1), 50);

  try {
    if (mode === 'homepage') {
      const data = await getHomepageData();
      return NextResponse.json(data);
    }
    if (category) {
      const data = await getCategoryFeed(category, limit);
      return NextResponse.json(data);
    }
    const data = await getLatestFeed(limit);
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: 'Unable to fetch live news feed at this time.' },
      { status: 502 }
    );
  }
}
