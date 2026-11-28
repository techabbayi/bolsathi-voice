import { NextResponse } from 'next/server';
import { Storage } from '@/lib/repositories/storage';

export async function GET() {
  try {
    const [summary, weekly, business] = await Promise.all([
      Storage.getDashboardSummary(),
      Storage.getWeeklyChart(),
      Storage.getBusiness(),
    ]);

    return NextResponse.json({
      summary,
      weekly,
      business,
    });
  } catch (error: unknown) {
    console.error('Error in /api/dashboard:', error);
    return NextResponse.json({ error: 'Failed to load dashboard data' }, { status: 500 });
  }
}
