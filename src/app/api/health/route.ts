import { NextResponse } from 'next/server';
import { getTodayISO } from '@/lib/date';
import { getProviderStatuses } from '@/lib/providers';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'The Daily Bugle',
    today: getTodayISO(),
    providers: getProviderStatuses()
  });
}
