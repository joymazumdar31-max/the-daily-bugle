import { NextRequest, NextResponse } from 'next/server';
import { getTodayISO } from '@/lib/date';
import { getArchiveNews } from '@/lib/providers';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const date = searchParams.get('date') || getTodayISO();
  const endDate = searchParams.get('endDate') || undefined;
  const category = searchParams.get('category') || undefined;

  try {
    const data = await getArchiveNews(date, category, endDate);
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: 'Unable to retrieve historical archive for the selected date.' },
      { status: 502 }
    );
  }
}
