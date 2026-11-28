import { describe, it, expect, beforeEach } from 'vitest';
import { Storage } from '../repositories/storage';
import { FileStore } from '../demo/fileStore';

describe('Business Calculations & Ledger Integrity', () => {
  beforeEach(() => {
    FileStore.resetDemoData();
  });

  it('computes initial dashboard summary correctly from seeded records', async () => {
    const summary = await Storage.getDashboardSummary();
    // Seeded today: Sales: 800 + 950 + 700 = 2450
    expect(summary.todaySales).toBe(2450);
    // Seeded today: Expenses: 300 + 200 + 150 = 650
    expect(summary.todayExpenses).toBe(650);
    // Net: 2450 - 650 = 1800
    expect(summary.netRecorded).toBe(1800);
    // Outstanding credit: Ravi 200 + Suresh 350 + Lakshmi 500 + Anand 200 = 1250
    expect(summary.pendingCredit).toBe(1250);
  });

  it('records a new sale and updates dashboard totals immediately', async () => {
    await Storage.addTransaction({
      type: 'sale',
      amount: 500,
      description: 'Test sale',
      date: new Date().toISOString(),
      source: 'voice',
    });

    const summary = await Storage.getDashboardSummary();
    expect(summary.todaySales).toBe(2450 + 500); // 2950
    expect(summary.netRecorded).toBe(1800 + 500); // 2300
  });

  it('records an expense and lowers net recorded', async () => {
    await Storage.addTransaction({
      type: 'expense',
      amount: 100,
      category: 'milk_ingredients',
      description: 'Extra milk',
      date: new Date().toISOString(),
      source: 'voice',
    });

    const summary = await Storage.getDashboardSummary();
    expect(summary.todayExpenses).toBe(650 + 100); // 750
    expect(summary.netRecorded).toBe(2450 - 750); // 1700
  });

  it('records customer credit and updates customer outstanding balance', async () => {
    const custRavi = (await Storage.getCustomers()).find((c) => c.name.toLowerCase() === 'ravi');
    expect(custRavi?.balance).toBe(200);

    await Storage.addTransaction({
      type: 'credit',
      amount: 300,
      customerId: custRavi!.id,
      customerName: custRavi!.name,
      description: 'Extra credit',
      date: new Date().toISOString(),
      source: 'voice',
    });

    const updatedRavi = await Storage.getCustomerById(custRavi!.id);
    expect(updatedRavi?.balance).toBe(500);

    const summary = await Storage.getDashboardSummary();
    expect(summary.pendingCredit).toBe(1250 + 300); // 1550
  });

  it('records repayment correctly decreasing customer debt', async () => {
    const custRavi = (await Storage.getCustomers()).find((c) => c.name.toLowerCase() === 'ravi');
    expect(custRavi?.balance).toBe(200);

    await Storage.recordRepayment(custRavi!.id, 100, 'Ravi partial repayment');

    const updatedRavi = await Storage.getCustomerById(custRavi!.id);
    expect(updatedRavi?.balance).toBe(100);

    const summary = await Storage.getDashboardSummary();
    expect(summary.pendingCredit).toBe(1250 - 100); // 1150
  });

  it('updates inventory correctly on stock_in and stock_out', async () => {
    const milk = (await Storage.getInventory()).find((i) => i.name.toLowerCase() === 'milk');
    const initialQty = milk!.quantity; // 8

    // Increase stock
    await Storage.addTransaction({
      type: 'stock_in',
      amount: 0,
      itemId: milk!.id,
      itemName: milk!.name,
      quantity: 10,
      unit: 'litres',
      description: 'Added 10L milk',
      date: new Date().toISOString(),
      source: 'voice',
    });

    const afterAdd = await Storage.getInventoryById(milk!.id);
    expect(afterAdd?.quantity).toBe(initialQty + 10);

    // Decrease stock
    await Storage.addTransaction({
      type: 'stock_out',
      amount: 0,
      itemId: milk!.id,
      itemName: milk!.name,
      quantity: 4,
      unit: 'litres',
      description: 'Used 4L milk',
      date: new Date().toISOString(),
      source: 'voice',
    });

    const afterReduce = await Storage.getInventoryById(milk!.id);
    expect(afterReduce?.quantity).toBe(initialQty + 10 - 4);
  });

  it('recalculates customer balances when credit transaction is deleted', async () => {
    const custRavi = (await Storage.getCustomers()).find((c) => c.name.toLowerCase() === 'ravi');
    const raviTx = (await Storage.getTransactions({ customerId: custRavi!.id, type: 'credit' }))[0];

    // Delete Ravi's initial 200 credit
    await Storage.deleteTransaction(raviTx.id);

    const updatedRavi = await Storage.getCustomerById(custRavi!.id);
    expect(updatedRavi?.balance).toBe(0);
  });
});
