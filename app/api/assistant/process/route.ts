import { NextResponse } from 'next/server';
import { ProcessUtteranceSchema } from '@/lib/validation/schemas';
import { parseUtterance } from '@/lib/parser/intentParser';
import { executeBusinessQuery } from '@/lib/parser/queryEngine';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = ProcessUtteranceSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const { transcript, language } = parsed.data;
    const result = parseUtterance(transcript, language);

    if (result.query) {
      const queryRes = await executeBusinessQuery(result.query.queryType, result.query.target, language);
      return NextResponse.json({
        type: 'query',
        queryResponse: queryRes,
        status: 'ready',
      });
    }

    return NextResponse.json({
      type: 'transaction_proposals',
      status: result.overallStatus,
      proposals: result.proposals,
      clarificationMessage: result.clarificationMessage,
      originalTranscript: transcript,
    });
  } catch (error: unknown) {
    console.error('Error in /api/assistant/process:', error);
    return NextResponse.json({ error: 'Failed to process utterance' }, { status: 500 });
  }
}
