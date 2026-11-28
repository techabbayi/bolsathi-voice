import { NextResponse } from 'next/server';
import { Storage } from '@/lib/repositories/storage';
import { TransactionCreateSchema } from '@/lib/validation/schemas';

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const type = url.searchParams.get('type') || undefined;
    const customerId = url.searchParams.get('customerId') || undefined;
    const startDate = url.searchParams.get('startDate') || undefined;
    const endDate = url.searchParams.get('endDate') || undefined;

    const transactions = await Storage.getTransactions({ type, customerId, startDate, endDate });
    return NextResponse.json(transactions);
  } catch (error: unknown) {
    console.error('Error in GET /api/transactions:', error);
    return NextResponse.json({ error: 'Failed to get transactions' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = TransactionCreateSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const tx = await Storage.addTransaction({
      ...parsed.data,
      date: parsed.data.date || new Date().toISOString(),
    });

    return NextResponse.json(tx, { status: 201 });
  } catch (error: unknown) {
    console.error('Error in POST /api/transactions:', error);
    return NextResponse.json({ error: 'Failed to create transaction' }, { status: 500 });
  }
}
