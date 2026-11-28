import { NextResponse } from 'next/server';
import { Storage } from '@/lib/repositories/storage';

export async function POST() {
  try {
    await Storage.resetDemoData();
    const summary = await Storage.getDashboardSummary();
    const business = await Storage.getBusiness();
    return NextResponse.json({
      success: true,
      message: 'Demo data has been reset to default Raju Tea Corner seed',
      summary,
      business,
    });
  } catch (error: unknown) {
    console.error('Error in POST /api/demo/reset:', error);
    return NextResponse.json({ error: 'Failed to reset demo data' }, { status: 500 });
  }
}
