import { describe, it, expect, beforeEach } from 'vitest';
import { POST as processRoute } from '../app/api/assistant/process/route';
import { POST as confirmRoute } from '../app/api/assistant/confirm/route';
import { GET as dashboardRoute } from '../app/api/dashboard/route';
import { POST as resetRoute } from '../app/api/demo/reset/route';

describe('API Routes Integration', () => {
  beforeEach(async () => {
    await resetRoute();
  });

  it('handles /api/assistant/process for multi-transaction utterance', async () => {
    const req = new Request('http://localhost:3000/api/assistant/process', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        transcript: 'Today 500 sales, 100 expenses, Ravi owes me 200.',
        language: 'en',
      }),
    });

    const res = await processRoute(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.type).toBe('transaction_proposals');
    expect(data.status).toBe('ready');
    expect(data.proposals.length).toBe(3);
    expect(data.proposals[0].intent).toBe('sale');
    expect(data.proposals[0].amount).toBe(500);
    expect(data.proposals[1].intent).toBe('expense');
    expect(data.proposals[1].amount).toBe(100);
    expect(data.proposals[2].intent).toBe('credit');
    expect(data.proposals[2].amount).toBe(200);
    expect(data.proposals[2].customer).toBe('Ravi');
  });

  it('confirms proposals and commits to database via /api/assistant/confirm', async () => {
    const confirmReq = new Request('http://localhost:3000/api/assistant/confirm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        proposals: [
          { intent: 'sale', amount: 500, description: 'Sales 500' },
          { intent: 'expense', amount: 100, category: 'milk_ingredients', description: 'Milk expense' },
          { intent: 'credit', amount: 200, customer: 'Ravi', description: 'Credit to Ravi' },
        ],
      }),
    });

    const confirmRes = await confirmRoute(confirmReq);
    expect(confirmRes.status).toBe(200);
    const confirmData = await confirmRes.json();
    expect(confirmData.success).toBe(true);
    expect(confirmData.savedTransactions.length).toBe(3);

    // Verify updated dashboard numbers
    const dashRes = await dashboardRoute();
    const dashData = await dashRes.json();
    // 2450 + 500 = 2950
    expect(dashData.summary.todaySales).toBe(2950);
    // 650 + 100 = 750
    expect(dashData.summary.todayExpenses).toBe(750);
    // 1800 + 400 = 2200
    expect(dashData.summary.netRecorded).toBe(2200);
    // 1250 + 200 = 1450
    expect(dashData.summary.pendingCredit).toBe(1450);
  });

  it('processes business query directly in /api/assistant/process', async () => {
    const req = new Request('http://localhost:3000/api/assistant/process', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        transcript: 'How did I do today?',
        language: 'en',
      }),
    });

    const res = await processRoute(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.type).toBe('query');
    expect(data.queryResponse.spokenText).toContain('Today you made');
  });
});
