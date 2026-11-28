import { BusinessProfile, Customer, DashboardSummary, InventoryItem, Transaction, WeeklyChartDataPoint } from '@/types';
import { connectToDatabase } from '../db/mongodb';
import { FileStore } from '../demo/fileStore';
import { BusinessModel, CustomerModel, InventoryModel, TransactionModel } from '../models';

export interface StorageRepository {
  isDemoMode(): Promise<boolean>;
  getBusiness(): Promise<BusinessProfile>;
  updateBusiness(partial: Partial<BusinessProfile>): Promise<BusinessProfile>;
  getTransactions(filter?: { type?: string; customerId?: string; startDate?: string; endDate?: string }): Promise<Transaction[]>;
  getTransactionById(id: string): Promise<Transaction | null>;
  addTransaction(tx: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>): Promise<Transaction>;
  updateTransaction(id: string, partial: Partial<Transaction>): Promise<Transaction | null>;
  deleteTransaction(id: string): Promise<boolean>;
  getCustomers(): Promise<Customer[]>;
  getCustomerById(id: string): Promise<Customer | null>;
  addCustomer(customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt' | 'balance'> & { balance?: number }): Promise<Customer>;
  updateCustomer(id: string, partial: Partial<Customer>): Promise<Customer | null>;
  deleteCustomer(id: string): Promise<boolean>;
  recordRepayment(customerId: string, amount: number, description?: string): Promise<{ transaction: Transaction; customer: Customer }>;
  getInventory(): Promise<InventoryItem[]>;
  getInventoryById(id: string): Promise<InventoryItem | null>;
  addInventoryItem(item: Omit<InventoryItem, 'id' | 'createdAt' | 'updatedAt'>): Promise<InventoryItem>;
  updateInventoryItem(id: string, partial: Partial<InventoryItem>): Promise<InventoryItem | null>;
  deleteInventoryItem(id: string): Promise<boolean>;
  resetDemoData(): Promise<void>;
  getDashboardSummary(): Promise<DashboardSummary>;
  getWeeklyChart(): Promise<WeeklyChartDataPoint[]>;
}

export const Storage: StorageRepository = {
  async isDemoMode(): Promise<boolean> {
    const { isConnected } = await connectToDatabase();
    return !isConnected;
  },

  async getBusiness(): Promise<BusinessProfile> {
    const isDemo = await this.isDemoMode();
    if (isDemo) {
      const db = FileStore.getDatabase();
      return { ...db.business, isDemoMode: true };
    }

    let doc = await BusinessModel.findOne();
    if (!doc) {
      const db = FileStore.getDatabase();
      doc = await BusinessModel.create(db.business);
    }
    return {
      id: doc._id.toString(),
      name: doc.name,
      ownerName: doc.ownerName,
      businessType: doc.businessType,
      language: doc.language,
      currency: doc.currency,
      voiceResponseEnabled: doc.voiceResponseEnabled,
      voiceSpeed: doc.voiceSpeed,
      theme: doc.theme,
      isDemoMode: false,
      updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : new Date().toISOString(),
    };
  },

  async updateBusiness(partial: Partial<BusinessProfile>): Promise<BusinessProfile> {
    const isDemo = await this.isDemoMode();
    if (isDemo) {
      return FileStore.updateBusiness(partial);
    }

    const doc = await BusinessModel.findOneAndUpdate({}, { $set: partial }, { new: true, upsert: true });
    return {
      id: doc._id.toString(),
      name: doc.name,
      ownerName: doc.ownerName,
      businessType: doc.businessType,
      language: doc.language,
      currency: doc.currency,
      voiceResponseEnabled: doc.voiceResponseEnabled,
      voiceSpeed: doc.voiceSpeed,
      theme: doc.theme,
      isDemoMode: false,
      updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : new Date().toISOString(),
    };
  },

  async getTransactions(filter?: { type?: string; customerId?: string; startDate?: string; endDate?: string }): Promise<Transaction[]> {
    const isDemo = await this.isDemoMode();
    if (isDemo) {
      let list = [...FileStore.getDatabase().transactions];
      if (filter?.type) {
        list = list.filter((t) => t.type === filter.type);
      }
      if (filter?.customerId) {
        list = list.filter((t) => t.customerId === filter.customerId);
      }
      if (filter?.startDate) {
        list = list.filter((t) => new Date(t.date) >= new Date(filter.startDate!));
      }
      if (filter?.endDate) {
        list = list.filter((t) => new Date(t.date) <= new Date(filter.endDate!));
      }
      return list;
    }

    const query: Record<string, unknown> = {};
    if (filter?.type) query.type = filter.type;
    if (filter?.customerId) query.customerId = filter.customerId;
    if (filter?.startDate || filter?.endDate) {
      query.date = {};
      if (filter.startDate) (query.date as Record<string, string>).$gte = filter.startDate;
      if (filter.endDate) (query.date as Record<string, string>).$lte = filter.endDate;
    }

    const docs = await TransactionModel.find(query).sort({ date: -1 });
    return docs.map((d) => ({
      id: d._id.toString(),
      type: d.type,
      amount: d.amount,
      description: d.description,
      customerId: d.customerId,
      customerName: d.customerName,
      itemId: d.itemId,
      itemName: d.itemName,
      quantity: d.quantity,
      unit: d.unit,
      category: d.category,
      date: d.date,
      source: d.source,
      createdAt: d.createdAt ? new Date(d.createdAt).toISOString() : d.date,
      updatedAt: d.updatedAt ? new Date(d.updatedAt).toISOString() : d.date,
    }));
  },

  async getTransactionById(id: string): Promise<Transaction | null> {
    const isDemo = await this.isDemoMode();
    if (isDemo) {
      const item = FileStore.getDatabase().transactions.find((t) => t.id === id);
      return item || null;
    }
    const d = await TransactionModel.findById(id);
    if (!d) return null;
    return {
      id: d._id.toString(),
      type: d.type,
      amount: d.amount,
      description: d.description,
      customerId: d.customerId,
      customerName: d.customerName,
      itemId: d.itemId,
      itemName: d.itemName,
      quantity: d.quantity,
      unit: d.unit,
      category: d.category,
      date: d.date,
      source: d.source,
      createdAt: d.createdAt ? new Date(d.createdAt).toISOString() : d.date,
      updatedAt: d.updatedAt ? new Date(d.updatedAt).toISOString() : d.date,
    };
  },

  async addTransaction(tx: Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>): Promise<Transaction> {
    const isDemo = await this.isDemoMode();
    if (isDemo) {
      return FileStore.addTransaction(tx);
    }

    const doc = await TransactionModel.create(tx);
    
    // Update Customer or Inventory in MongoDB
    if (tx.type === 'credit' && (tx.customerId || tx.customerName)) {
      if (tx.customerId) {
        await CustomerModel.findByIdAndUpdate(tx.customerId, { $inc: { balance: tx.amount } });
      } else if (tx.customerName) {
        await CustomerModel.findOneAndUpdate(
          { name: { $regex: new RegExp(`^${tx.customerName}$`, 'i') } },
          { $inc: { balance: tx.amount } },
          { upsert: true, new: true }
        );
      }
    } else if (tx.type === 'repayment' && (tx.customerId || tx.customerName)) {
      if (tx.customerId) {
        const cust = await CustomerModel.findById(tx.customerId);
        if (cust) {
          cust.balance = Math.max(0, (cust.balance || 0) - tx.amount);
          await cust.save();
        }
      }
    } else if (tx.type === 'stock_in' && tx.quantity && (tx.itemId || tx.itemName)) {
      if (tx.itemId) {
        await InventoryModel.findByIdAndUpdate(tx.itemId, { $inc: { quantity: tx.quantity } });
      }
    } else if (tx.type === 'stock_out' && tx.quantity && (tx.itemId || tx.itemName)) {
      if (tx.itemId) {
        const item = await InventoryModel.findById(tx.itemId);
        if (item) {
          item.quantity = Math.max(0, item.quantity - tx.quantity);
          await item.save();
        }
      }
    }

    return {
      id: doc._id.toString(),
      type: doc.type,
      amount: doc.amount,
      description: doc.description,
      customerId: doc.customerId,
      customerName: doc.customerName,
      itemId: doc.itemId,
      itemName: doc.itemName,
      quantity: doc.quantity,
      unit: doc.unit,
      category: doc.category,
      date: doc.date,
      source: doc.source,
      createdAt: new Date(doc.createdAt).toISOString(),
      updatedAt: new Date(doc.updatedAt).toISOString(),
    };
  },

  async updateTransaction(id: string, partial: Partial<Transaction>): Promise<Transaction | null> {
    const isDemo = await this.isDemoMode();
    if (isDemo) {
      return FileStore.updateTransaction(id, partial);
    }
    const doc = await TransactionModel.findByIdAndUpdate(id, { $set: partial }, { new: true });
    if (!doc) return null;
    return {
      id: doc._id.toString(),
      type: doc.type,
      amount: doc.amount,
      description: doc.description,
      customerId: doc.customerId,
      customerName: doc.customerName,
      itemId: doc.itemId,
      itemName: doc.itemName,
      quantity: doc.quantity,
      unit: doc.unit,
      category: doc.category,
      date: doc.date,
      source: doc.source,
      createdAt: new Date(doc.createdAt).toISOString(),
      updatedAt: new Date(doc.updatedAt).toISOString(),
    };
  },

  async deleteTransaction(id: string): Promise<boolean> {
    const isDemo = await this.isDemoMode();
    if (isDemo) {
      return FileStore.deleteTransaction(id);
    }
    const res = await TransactionModel.findByIdAndDelete(id);
    return !!res;
  },

  async getCustomers(): Promise<Customer[]> {
    const isDemo = await this.isDemoMode();
    if (isDemo) {
      return [...FileStore.getDatabase().customers];
    }
    const docs = await CustomerModel.find().sort({ balance: -1, name: 1 });
    return docs.map((d) => ({
      id: d._id.toString(),
      name: d.name,
      phone: d.phone,
      balance: d.balance,
      createdAt: new Date(d.createdAt).toISOString(),
      updatedAt: new Date(d.updatedAt).toISOString(),
    }));
  },

  async getCustomerById(id: string): Promise<Customer | null> {
    const isDemo = await this.isDemoMode();
    if (isDemo) {
      return FileStore.getDatabase().customers.find((c) => c.id === id) || null;
    }
    const d = await CustomerModel.findById(id);
    if (!d) return null;
    return {
      id: d._id.toString(),
      name: d.name,
      phone: d.phone,
      balance: d.balance,
      createdAt: new Date(d.createdAt).toISOString(),
      updatedAt: new Date(d.updatedAt).toISOString(),
    };
  },

  async addCustomer(customer: Omit<Customer, 'id' | 'createdAt' | 'updatedAt' | 'balance'> & { balance?: number }): Promise<Customer> {
    const isDemo = await this.isDemoMode();
    if (isDemo) {
      return FileStore.addCustomer(customer);
    }
    const doc = await CustomerModel.create(customer);
    return {
      id: doc._id.toString(),
      name: doc.name,
      phone: doc.phone,
      balance: doc.balance,
      createdAt: new Date(doc.createdAt).toISOString(),
      updatedAt: new Date(doc.updatedAt).toISOString(),
    };
  },

  async updateCustomer(id: string, partial: Partial<Customer>): Promise<Customer | null> {
    const isDemo = await this.isDemoMode();
    if (isDemo) {
      return FileStore.updateCustomer(id, partial);
    }
    const doc = await CustomerModel.findByIdAndUpdate(id, { $set: partial }, { new: true });
    if (!doc) return null;
    return {
      id: doc._id.toString(),
      name: doc.name,
      phone: doc.phone,
      balance: doc.balance,
      createdAt: new Date(doc.createdAt).toISOString(),
      updatedAt: new Date(doc.updatedAt).toISOString(),
    };
  },

  async deleteCustomer(id: string): Promise<boolean> {
    const isDemo = await this.isDemoMode();
    if (isDemo) {
      return FileStore.deleteCustomer(id);
    }
    const res = await CustomerModel.findByIdAndDelete(id);
    return !!res;
  },

  async recordRepayment(customerId: string, amount: number, description?: string): Promise<{ transaction: Transaction; customer: Customer }> {
    const cust = await this.getCustomerById(customerId);
    if (!cust) {
      throw new Error('Customer not found');
    }

    const tx = await this.addTransaction({
      type: 'repayment',
      amount,
      description: description || `Repayment from ${cust.name}`,
      customerId: cust.id,
      customerName: cust.name,
      date: new Date().toISOString(),
      source: 'manual',
    });

    const updatedCust = await this.getCustomerById(customerId);
    return { transaction: tx, customer: updatedCust! };
  },

  async getInventory(): Promise<InventoryItem[]> {
    const isDemo = await this.isDemoMode();
    if (isDemo) {
      return [...FileStore.getDatabase().inventory];
    }
    const docs = await InventoryModel.find().sort({ name: 1 });
    return docs.map((d) => ({
      id: d._id.toString(),
      name: d.name,
      quantity: d.quantity,
      unit: d.unit,
      costPrice: d.costPrice,
      sellingPrice: d.sellingPrice,
      lowStockThreshold: d.lowStockThreshold,
      createdAt: new Date(d.createdAt).toISOString(),
      updatedAt: new Date(d.updatedAt).toISOString(),
    }));
  },

  async getInventoryById(id: string): Promise<InventoryItem | null> {
    const isDemo = await this.isDemoMode();
    if (isDemo) {
      return FileStore.getDatabase().inventory.find((i) => i.id === id) || null;
    }
    const d = await InventoryModel.findById(id);
    if (!d) return null;
    return {
      id: d._id.toString(),
      name: d.name,
      quantity: d.quantity,
      unit: d.unit,
      costPrice: d.costPrice,
      sellingPrice: d.sellingPrice,
      lowStockThreshold: d.lowStockThreshold,
      createdAt: new Date(d.createdAt).toISOString(),
      updatedAt: new Date(d.updatedAt).toISOString(),
    };
  },

  async addInventoryItem(item: Omit<InventoryItem, 'id' | 'createdAt' | 'updatedAt'>): Promise<InventoryItem> {
    const isDemo = await this.isDemoMode();
    if (isDemo) {
      return FileStore.addInventoryItem(item);
    }
    const doc = await InventoryModel.create(item);
    return {
      id: doc._id.toString(),
      name: doc.name,
      quantity: doc.quantity,
      unit: doc.unit,
      costPrice: doc.costPrice,
      sellingPrice: doc.sellingPrice,
      lowStockThreshold: doc.lowStockThreshold,
      createdAt: new Date(doc.createdAt).toISOString(),
      updatedAt: new Date(doc.updatedAt).toISOString(),
    };
  },

  async updateInventoryItem(id: string, partial: Partial<InventoryItem>): Promise<InventoryItem | null> {
    const isDemo = await this.isDemoMode();
    if (isDemo) {
      return FileStore.updateInventoryItem(id, partial);
    }
    const doc = await InventoryModel.findByIdAndUpdate(id, { $set: partial }, { new: true });
    if (!doc) return null;
    return {
      id: doc._id.toString(),
      name: doc.name,
      quantity: doc.quantity,
      unit: doc.unit,
      costPrice: doc.costPrice,
      sellingPrice: doc.sellingPrice,
      lowStockThreshold: doc.lowStockThreshold,
      createdAt: new Date(doc.createdAt).toISOString(),
      updatedAt: new Date(doc.updatedAt).toISOString(),
    };
  },

  async deleteInventoryItem(id: string): Promise<boolean> {
    const isDemo = await this.isDemoMode();
    if (isDemo) {
      return FileStore.deleteInventoryItem(id);
    }
    const res = await InventoryModel.findByIdAndDelete(id);
    return !!res;
  },

  async resetDemoData(): Promise<void> {
    FileStore.resetDemoData();
    const { isConnected } = await connectToDatabase();
    if (isConnected) {
      await Promise.all([
        BusinessModel.deleteMany({}),
        CustomerModel.deleteMany({}),
        InventoryModel.deleteMany({}),
        TransactionModel.deleteMany({}),
      ]);
      const initial = FileStore.getDatabase();
      await BusinessModel.create(initial.business);
      await CustomerModel.insertMany(initial.customers);
      await InventoryModel.insertMany(initial.inventory);
      await TransactionModel.insertMany(initial.transactions);
    }
  },

  async getDashboardSummary(): Promise<DashboardSummary> {
    const isDemo = await this.isDemoMode();
    const now = new Date();
    const todayStr = now.toISOString().split('T')[0];

    const [transactions, customers, inventory] = await Promise.all([
      this.getTransactions(),
      this.getCustomers(),
      this.getInventory(),
    ]);

    const todayTxs = transactions.filter((t) => t.date.startsWith(todayStr));

    const todaySales = todayTxs
      .filter((t) => t.type === 'sale')
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    const todayExpenses = todayTxs
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + Number(t.amount || 0), 0);

    // Strictly: "Net from recorded sales and expenses", not "profit"
    const netRecorded = todaySales - todayExpenses;

    const pendingCredit = customers.reduce((sum, c) => sum + Number(c.balance || 0), 0);

    const lowStockCount = inventory.filter((item) => item.quantity <= item.lowStockThreshold).length;

    return {
      todaySales,
      todayExpenses,
      netRecorded,
      pendingCredit,
      lowStockCount,
      transactionCount: todayTxs.length,
      isDemoMode: isDemo,
    };
  },

  async getWeeklyChart(): Promise<WeeklyChartDataPoint[]> {
    const transactions = await this.getTransactions();
    const result: WeeklyChartDataPoint[] = [];

    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const now = new Date();

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayName = days[d.getDay()];

      const dayTxs = transactions.filter((t) => t.date.startsWith(dateStr));
      const sales = dayTxs
        .filter((t) => t.type === 'sale')
        .reduce((sum, t) => sum + Number(t.amount || 0), 0);
      const expenses = dayTxs
        .filter((t) => t.type === 'expense')
        .reduce((sum, t) => sum + Number(t.amount || 0), 0);

      result.push({
        day: i === 0 ? 'Today' : dayName,
        date: dateStr,
        sales,
        expenses,
      });
    }

    return result;
  },
};
