import { describe, it, expect } from 'vitest';
import { parseUtterance, extractAmount, extractQuantityAndUnit, splitUtterances } from './intentParser';

describe('Deterministic Intent Parser', () => {
  it('extracts amounts accurately', () => {
    expect(extractAmount('500')).toBe(500);
    expect(extractAmount('Today sales ₹ 1250')).toBe(1250);
    expect(extractAmount('₹500')).toBe(500);
    expect(extractAmount('100 rupees')).toBe(100);
    expect(extractAmount('200/-')).toBe(200);
    expect(extractAmount('రూపాయలు 350')).toBe(350);
    expect(extractAmount('आज ५०० रुपये')).toBe(500);
    expect(extractAmount('౨౦౦ రూపాయలు')).toBe(200);
  });

  it('splits multi-transaction utterances', () => {
    const parts = splitUtterances('Today 500 sales, 100 expenses, Ravi owes me 200.');
    expect(parts.length).toBe(3);
    expect(parts[0]).toBe('Today 500 sales');
    expect(parts[1]).toBe('100 expenses');
    expect(parts[2]).toBe('Ravi owes me 200.');
  });

  it('parses English single sales', () => {
    const res = parseUtterance('Today sales 500', 'en');
    expect(res.proposals.length).toBe(1);
    expect(res.proposals[0].intent).toBe('sale');
    expect(res.proposals[0].amount).toBe(500);
    expect(res.proposals[0].validationStatus).toBe('valid');
  });

  it('parses Telugu mixed-language sale: "Today 500 sales చేశాను."', () => {
    const res = parseUtterance('Today 500 sales చేశాను.', 'te');
    expect(res.proposals.length).toBe(1);
    expect(res.proposals[0].intent).toBe('sale');
    expect(res.proposals[0].amount).toBe(500);
  });

  it('parses pure Telugu sale: "ఈరోజు 500 అమ్మకాలు"', () => {
    const res = parseUtterance('ఈరోజు 500 అమ్మకాలు', 'te');
    expect(res.proposals.length).toBe(1);
    expect(res.proposals[0].intent).toBe('sale');
    expect(res.proposals[0].amount).toBe(500);
  });

  it('parses Hindi sale: "आज 500 बिक्री हुई"', () => {
    const res = parseUtterance('आज 500 बिक्री हुई', 'hi');
    expect(res.proposals.length).toBe(1);
    expect(res.proposals[0].intent).toBe('sale');
    expect(res.proposals[0].amount).toBe(500);
  });

  it('parses Expense: "Spent 100 on milk"', () => {
    const res = parseUtterance('Spent 100 on milk', 'en');
    expect(res.proposals.length).toBe(1);
    expect(res.proposals[0].intent).toBe('expense');
    expect(res.proposals[0].amount).toBe(100);
    expect(res.proposals[0].category).toBe('milk_ingredients');
  });

  it('parses Telugu mixed expense: "Milk కోసం 100 rupees ఖర్చు"', () => {
    const res = parseUtterance('Milk కోసం 100 rupees ఖర్చు', 'te');
    expect(res.proposals.length).toBe(1);
    expect(res.proposals[0].intent).toBe('expense');
    expect(res.proposals[0].amount).toBe(100);
    expect(res.proposals[0].category).toBe('milk_ingredients');
  });

  it('parses Customer Credit: "Ravi owes me 200"', () => {
    const res = parseUtterance('Ravi owes me 200', 'en');
    expect(res.proposals.length).toBe(1);
    expect(res.proposals[0].intent).toBe('credit');
    expect(res.proposals[0].amount).toBe(200);
    expect(res.proposals[0].customer).toBe('Ravi');
  });

  it('parses Telugu customer credit: "Ravi కి 200 credit ఇచ్చాను."', () => {
    const res = parseUtterance('Ravi కి 200 credit ఇచ్చాను.', 'te');
    expect(res.proposals.length).toBe(1);
    expect(res.proposals[0].intent).toBe('credit');
    expect(res.proposals[0].amount).toBe(200);
    expect(res.proposals[0].customer).toBe('Ravi');
  });

  it('parses Customer Repayment: "Ravi paid me 100"', () => {
    const res = parseUtterance('Ravi paid me 100', 'en');
    expect(res.proposals.length).toBe(1);
    expect(res.proposals[0].intent).toBe('repayment');
    expect(res.proposals[0].amount).toBe(100);
    expect(res.proposals[0].customer).toBe('Ravi');
  });

  it('parses Stock Increase: "Add 10 litres of milk"', () => {
    const res = parseUtterance('Add 10 litres of milk', 'en');
    expect(res.proposals.length).toBe(1);
    expect(res.proposals[0].intent).toBe('stock_in');
    expect(res.proposals[0].quantity).toBe(10);
    expect(res.proposals[0].unit).toBe('litres');
    expect(res.proposals[0].item).toBe('Milk');
  });

  it('parses Stock Decrease: "Reduce 2 packets of biscuits"', () => {
    const res = parseUtterance('Reduce 2 packets of biscuits', 'en');
    expect(res.proposals.length).toBe(1);
    expect(res.proposals[0].intent).toBe('stock_out');
    expect(res.proposals[0].quantity).toBe(2);
    expect(res.proposals[0].unit).toBe('packets');
    expect(res.proposals[0].item).toBe('Biscuits');
  });

  it('parses Multi-transaction utterance: "Today 500 sales, 100 expenses, Ravi owes me 200."', () => {
    const res = parseUtterance('Today 500 sales, 100 expenses, Ravi owes me 200.', 'en');
    expect(res.overallStatus).toBe('ready');
    expect(res.proposals.length).toBe(3);

    expect(res.proposals[0].intent).toBe('sale');
    expect(res.proposals[0].amount).toBe(500);

    expect(res.proposals[1].intent).toBe('expense');
    expect(res.proposals[1].amount).toBe(100);

    expect(res.proposals[2].intent).toBe('credit');
    expect(res.proposals[2].amount).toBe(200);
    expect(res.proposals[2].customer).toBe('Ravi');
  });

  it('detects business queries: "How did I do today?"', () => {
    const res = parseUtterance('How did I do today?', 'en');
    expect(res.query).toBeDefined();
    expect(res.query?.queryType).toBe('daily_performance');
  });

  it('detects low stock query: "What stock is low?"', () => {
    const res = parseUtterance('What stock is low?', 'en');
    expect(res.query?.queryType).toBe('low_stock');
  });

  it('detects customer balance query: "Show Ravi\'s balance"', () => {
    const res = parseUtterance("Show Ravi's balance", 'en');
    expect(res.query?.queryType).toBe('customer_balance');
    expect(res.query?.target?.toLowerCase()).toBe('ravi');
  });

  it('asks for clarification when amount is missing for sales', () => {
    const res = parseUtterance('Today sales', 'en');
    expect(res.overallStatus).toBe('needs_clarification');
    expect(res.clarificationMessage).toContain('sales amount');
  });
});
