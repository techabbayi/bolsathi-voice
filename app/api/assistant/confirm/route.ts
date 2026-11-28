import { NextResponse } from 'next/server';
import { ConfirmPayloadSchema } from '@/lib/validation/schemas';
import { Storage } from '@/lib/repositories/storage';
import { Transaction } from '@/types';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = ConfirmPayloadSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const { proposals } = parsed.data;
    const savedTransactions: Transaction[] = [];
    const now = new Date().toISOString();

    for (const prop of proposals) {
      if (prop.intent === 'sale') {
        const tx = await Storage.addTransaction({
          type: 'sale',
          amount: prop.amount || 0,
          description: prop.description || 'Daily sales',
          date: now,
          source: 'voice',
        });
        savedTransactions.push(tx);
      } else if (prop.intent === 'expense') {
        const tx = await Storage.addTransaction({
          type: 'expense',
          amount: prop.amount || 0,
          category: prop.category || 'miscellaneous',
          description: prop.description || 'Expense recorded',
          date: now,
          source: 'voice',
        });
        savedTransactions.push(tx);
      } else if (prop.intent === 'credit') {
        const tx = await Storage.addTransaction({
          type: 'credit',
          amount: prop.amount || 0,
          customerName: prop.customer || 'Customer',
          description: prop.description || `Credit to ${prop.customer || 'Customer'}`,
          date: now,
          source: 'voice',
        });
        savedTransactions.push(tx);
      } else if (prop.intent === 'repayment') {
        const tx = await Storage.addTransaction({
          type: 'repayment',
          amount: prop.amount || 0,
          customerName: prop.customer || 'Customer',
          description: prop.description || `Repayment from ${prop.customer || 'Customer'}`,
          date: now,
          source: 'voice',
        });
        savedTransactions.push(tx);
      } else if (prop.intent === 'stock_in') {
        const tx = await Storage.addTransaction({
          type: 'stock_in',
          amount: 0,
          itemName: prop.item || 'Inventory Item',
          quantity: prop.quantity || 1,
          unit: prop.unit || 'units',
          description: prop.description || `Stock added: ${prop.quantity} ${prop.unit || 'units'} ${prop.item || ''}`.trim(),
          date: now,
          source: 'voice',
        });
        savedTransactions.push(tx);
      } else if (prop.intent === 'stock_out') {
        const tx = await Storage.addTransaction({
          type: 'stock_out',
          amount: 0,
          itemName: prop.item || 'Inventory Item',
          quantity: prop.quantity || 1,
          unit: prop.unit || 'units',
          description: prop.description || `Stock reduced: ${prop.quantity} ${prop.unit || 'units'} ${prop.item || ''}`.trim(),
          date: now,
          source: 'voice',
        });
        savedTransactions.push(tx);
      }
    }

    const summary = await Storage.getDashboardSummary();

    return NextResponse.json({
      success: true,
      savedTransactions,
      updatedSummary: summary,
    });
  } catch (error: unknown) {
    console.error('Error in /api/assistant/confirm:', error);
    return NextResponse.json({ error: 'Failed to confirm transactions' }, { status: 500 });
  }
}
