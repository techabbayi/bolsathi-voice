import fs from 'fs';
import path from 'path';
import { BusinessProfile, Customer, InventoryItem, Transaction } from '@/types';
import { getInitialSeedData } from './seedData';

interface DemoDatabase {
  business: BusinessProfile;
  customers: Customer[];
  inventory: InventoryItem[];
  transactions: Transaction[];
}

declare global {
  // eslint-disable-next-line no-var
  var demoDbCache: DemoDatabase | undefined;
}

const isVercel = process.env.VERCEL === '1' || process.env.AWS_LAMBDA_FUNCTION_NAME !== undefined;

const DATA_DIR = process.env.DATA_DIR 
  ? path.resolve(process.env.DATA_DIR) 
  : isVercel 
  ? path.join('/tmp', 'bolsaati-data')
  : path.resolve(process.cwd(), 'data');

const DATA_FILE = path.join(DATA_DIR, 'demo_db.json');

// In-memory cache to guarantee fast access and atomic operations across serverless invocations
let inMemoryDb: DemoDatabase | null = global.demoDbCache || null;
let writeQueue: Promise<void> = Promise.resolve();

function ensureDataDirectory() {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
  } catch (e) {
    console.warn('Could not create data directory, relying on in-memory storage:', e);
  }
}

function loadDatabase(): DemoDatabase {
  if (inMemoryDb) {
    global.demoDbCache = inMemoryDb;
    return inMemoryDb;
  }

  ensureDataDirectory();

  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf-8');
      inMemoryDb = JSON.parse(raw);
      global.demoDbCache = inMemoryDb!;
      return inMemoryDb!;
    }
  } catch (e) {
    console.warn('Failed to parse existing demo_db.json, re-seeding:', e);
  }

  const initial = getInitialSeedData();
  inMemoryDb = initial;
  global.demoDbCache = initial;
  saveDatabaseSync(initial);
  return inMemoryDb;
}

function saveDatabaseSync(db: DemoDatabase) {
  try {
    ensureDataDirectory();
    const tempFile = `${DATA_FILE}.tmp.${Date.now()}`;
    fs.writeFileSync(tempFile, JSON.stringify(db, null, 2), 'utf-8');
    fs.renameSync(tempFile, DATA_FILE);
  } catch (err) {
    // In serverless / read-only environment, in-memory state remains valid
    console.warn('Notice: Disk save skipped in read-only environment, using in-memory state:', err);
  }
}

function persistAsync(): Promise<void> {
  if (!inMemoryDb) return Promise.resolve();
  global.demoDbCache = inMemoryDb;
  const snapshot = JSON.parse(JSON.stringify(inMemoryDb));
  writeQueue = writeQueue.then(async () => {
    try {
      ensureDataDirectory();
      const tempFile = `${DATA_FILE}.tmp.${Date.now()}`;
      await fs.promises.writeFile(tempFile, JSON.stringify(snapshot, null, 2), 'utf-8');
      await fs.promises.rename(tempFile, DATA_FILE);
    } catch (err) {
      console.warn('Notice: Async disk save skipped in read-only environment, using in-memory state:', err);
    }
  });
  return writeQueue;
}

export const FileStore = {
  getDatabase(): DemoDatabase {
    return loadDatabase();
  },

  resetDemoData(): DemoDatabase {
    const initial = getInitialSeedData();
    inMemoryDb = initial;
    saveDatabaseSync(initial);
    return inMemoryDb;
  },

  async updateBusiness(partial: Partial<BusinessProfile>): Promise<BusinessProfile> {
    const db = loadDatabase();
    db.business = {
      ...db.business,
      ...partial,
      updatedAt: new Date().toISOString(),
    };
    await persistAsync();
    return db.business;
  },

  async addTransaction(tx: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>): Promise<Transaction> {
    const db = loadDatabase();
    const now = new Date().toISOString();
    const newTx: Transaction = {
      ...tx,
      id: 'tx_' + Math.random().toString(36).substring(2, 9) + Date.now().toString(36),
      createdAt: now,
      updatedAt: now,
    };

    db.transactions.unshift(newTx);

    // Update customer balance if credit or repayment
    if (newTx.type === 'credit' && newTx.customerName) {
      let cust = db.customers.find(
        (c) => c.name.toLowerCase() === newTx.customerName?.toLowerCase() || (newTx.customerId && c.id === newTx.customerId)
      );
      if (!cust) {
        cust = {
          id: 'cust_' + Math.random().toString(36).substring(2, 9),
          name: newTx.customerName,
          balance: 0,
          createdAt: now,
          updatedAt: now,
        };
        db.customers.push(cust);
      }
      newTx.customerId = cust.id;
      cust.balance = Math.max(0, (cust.balance || 0) + Number(newTx.amount));
      cust.updatedAt = now;
    } else if (newTx.type === 'repayment' && (newTx.customerId || newTx.customerName)) {
      const cust = db.customers.find(
        (c) => (newTx.customerId && c.id === newTx.customerId) || (newTx.customerName && c.name.toLowerCase() === newTx.customerName.toLowerCase())
      );
      if (cust) {
        newTx.customerId = cust.id;
        newTx.customerName = cust.name;
        // Repayment decreases outstanding balance
        cust.balance = Math.max(0, (cust.balance || 0) - Number(newTx.amount));
        cust.updatedAt = now;
      }
    }

    // Update inventory quantity if stock_in or stock_out
    if (newTx.type === 'stock_in' && (newTx.itemName || newTx.itemId) && newTx.quantity) {
      let item = db.inventory.find(
        (i) => (newTx.itemId && i.id === newTx.itemId) || (newTx.itemName && i.name.toLowerCase() === newTx.itemName.toLowerCase())
      );
      if (!item && newTx.itemName) {
        item = {
          id: 'inv_' + Math.random().toString(36).substring(2, 9),
          name: newTx.itemName,
          quantity: 0,
          unit: newTx.unit || 'units',
          lowStockThreshold: 5,
          createdAt: now,
          updatedAt: now,
        };
        db.inventory.push(item);
      }
      if (item) {
        item.quantity += Number(newTx.quantity);
        item.updatedAt = now;
        newTx.itemId = item.id;
      }
    } else if (newTx.type === 'stock_out' && (newTx.itemName || newTx.itemId) && newTx.quantity) {
      const item = db.inventory.find(
        (i) => (newTx.itemId && i.id === newTx.itemId) || (newTx.itemName && i.name.toLowerCase() === newTx.itemName.toLowerCase())
      );
      if (item) {
        item.quantity = Math.max(0, item.quantity - Number(newTx.quantity));
        item.updatedAt = now;
        newTx.itemId = item.id;
      }
    }

    await persistAsync();
    return newTx;
  },

  async updateTransaction(id: string, partial: Partial<Transaction>): Promise<Transaction | null> {
    const db = loadDatabase();
    const index = db.transactions.findIndex((t) => t.id === id);
    if (index === -1) return null;

    const oldTx = db.transactions[index];
    const updatedTx: Transaction = {
      ...oldTx,
      ...partial,
      id,
      updatedAt: new Date().toISOString(),
    };
    db.transactions[index] = updatedTx;

    // Recalculate customer balances from ledger
    this.recalculateCustomerBalances(db);
    await persistAsync();
    return updatedTx;
  },

  async deleteTransaction(id: string): Promise<boolean> {
    const db = loadDatabase();
    const index = db.transactions.findIndex((t) => t.id === id);
    if (index === -1) return false;

    db.transactions.splice(index, 1);
    this.recalculateCustomerBalances(db);
    await persistAsync();
    return true;
  },

  recalculateCustomerBalances(db: DemoDatabase) {
    // Reset all customer balances to 0, then replay all credit and repayment transactions
    const balances: Record<string, number> = {};
    for (const cust of db.customers) {
      balances[cust.id] = 0;
    }

    // Sort by date ascending to replay
    const sorted = [...db.transactions].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    for (const tx of sorted) {
      let custId = tx.customerId;
      if (!custId && tx.customerName) {
        const match = db.customers.find((c) => c.name.toLowerCase() === tx.customerName?.toLowerCase());
        if (match) custId = match.id;
      }
      if (custId && balances[custId] !== undefined) {
        if (tx.type === 'credit') {
          balances[custId] += Number(tx.amount || 0);
        } else if (tx.type === 'repayment') {
          balances[custId] = Math.max(0, balances[custId] - Number(tx.amount || 0));
        }
      }
    }

    for (const cust of db.customers) {
      cust.balance = balances[cust.id] ?? cust.balance;
      cust.updatedAt = new Date().toISOString();
    }
  },

  async addCustomer(customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt' | 'balance'> & { balance?: number }): Promise<Customer> {
    const db = loadDatabase();
    const now = new Date().toISOString();
    const newCust: Customer = {
      id: 'cust_' + Math.random().toString(36).substring(2, 9),
      name: customer.name,
      phone: customer.phone,
      balance: customer.balance || 0,
      createdAt: now,
      updatedAt: now,
    };
    db.customers.push(newCust);
    await persistAsync();
    return newCust;
  },

  async updateCustomer(id: string, partial: Partial<Customer>): Promise<Customer | null> {
    const db = loadDatabase();
    const index = db.customers.findIndex((c) => c.id === id);
    if (index === -1) return null;

    const updatedCust: Customer = {
      ...db.customers[index],
      ...partial,
      id,
      updatedAt: new Date().toISOString(),
    };
    db.customers[index] = updatedCust;
    await persistAsync();
    return updatedCust;
  },

  async deleteCustomer(id: string): Promise<boolean> {
    const db = loadDatabase();
    const index = db.customers.findIndex((c) => c.id === id);
    if (index === -1) return false;

    db.customers.splice(index, 1);
    await persistAsync();
    return true;
  },

  async addInventoryItem(item: Omit<InventoryItem, 'id' | 'createdAt' | 'updatedAt'>): Promise<InventoryItem> {
    const db = loadDatabase();
    const now = new Date().toISOString();
    const newItem: InventoryItem = {
      ...item,
      id: 'inv_' + Math.random().toString(36).substring(2, 9),
      createdAt: now,
      updatedAt: now,
    };
    db.inventory.push(newItem);
    await persistAsync();
    return newItem;
  },

  async updateInventoryItem(id: string, partial: Partial<InventoryItem>): Promise<InventoryItem | null> {
    const db = loadDatabase();
    const index = db.inventory.findIndex((i) => i.id === id);
    if (index === -1) return null;

    const updatedItem: InventoryItem = {
      ...db.inventory[index],
      ...partial,
      id,
      updatedAt: new Date().toISOString(),
    };
    db.inventory[index] = updatedItem;
    await persistAsync();
    return updatedItem;
  },

  async deleteInventoryItem(id: string): Promise<boolean> {
    const db = loadDatabase();
    const index = db.inventory.findIndex((i) => i.id === id);
    if (index === -1) return false;

    db.inventory.splice(index, 1);
    await persistAsync();
    return true;
  },
};
