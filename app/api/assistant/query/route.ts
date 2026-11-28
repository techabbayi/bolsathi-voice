import { NextResponse } from 'next/server';
import { QueryPayloadSchema } from '@/lib/validation/schemas';
import { executeBusinessQuery } from '@/lib/parser/queryEngine';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = QueryPayloadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const { queryType, target, language } = parsed.data;
    const res = await executeBusinessQuery(queryType, target, language);
    return NextResponse.json(res);
  } catch (error: unknown) {
    console.error('Error in /api/assistant/query:', error);
    return NextResponse.json({ error: 'Failed to execute query' }, { status: 500 });
  }
}
