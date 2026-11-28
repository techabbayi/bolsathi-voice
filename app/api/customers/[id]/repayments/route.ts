import { NextResponse } from 'next/server';
import { Storage } from '@/lib/repositories/storage';
import { RepaymentSchema } from '@/lib/validation/schemas';

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const parsed = RepaymentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const res = await Storage.recordRepayment(id, parsed.data.amount, parsed.data.description);
    return NextResponse.json(res, { status: 201 });
  } catch (error: unknown) {
    console.error('Error in POST /api/customers/[id]/repayments:', error);
    return NextResponse.json({ error: 'Failed to record repayment' }, { status: 500 });
  }
}
