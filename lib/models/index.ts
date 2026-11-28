import mongoose, { Schema, Document } from 'mongoose';
import { BusinessProfile, Customer, InventoryItem, Transaction } from '@/types';

// Business Schema
export interface BusinessDoc extends Document, Omit<BusinessProfile, 'id'> {}
const BusinessSchema = new Schema<BusinessDoc>({
  name: { type: String, required: true },
  ownerName: { type: String, required: true },
  businessType: { type: String, default: 'General' },
  language: { type: String, enum: ['te', 'hi', 'en'], default: 'te' },
  currency: { type: String, default: 'INR' },
  voiceResponseEnabled: { type: Boolean, default: true },
  voiceSpeed: { type: Number, default: 1.0 },
  theme: { type: String, enum: ['light', 'dark', 'system'], default: 'light' },
  isDemoMode: { type: Boolean, default: false },
}, { timestamps: true });

// Customer Schema
export interface CustomerDoc extends Document, Omit<Customer, 'id'> {}
const CustomerSchema = new Schema<CustomerDoc>({
  name: { type: String, required: true },
  phone: { type: String },
  balance: { type: Number, default: 0 },
}, { timestamps: true });

// Inventory Item Schema
export interface InventoryDoc extends Document, Omit<InventoryItem, 'id'> {}
const InventorySchema = new Schema<InventoryDoc>({
  name: { type: String, required: true },
  quantity: { type: Number, required: true, default: 0 },
  unit: { type: String, required: true, default: 'units' },
  costPrice: { type: Number },
  sellingPrice: { type: Number },
  lowStockThreshold: { type: Number, default: 5 },
}, { timestamps: true });

// Transaction Schema
export interface TransactionDoc extends Document, Omit<Transaction, 'id'> {}
const TransactionSchema = new Schema<TransactionDoc>({
  type: { 
    type: String, 
    enum: ['sale', 'expense', 'credit', 'repayment', 'stock_in', 'stock_out'], 
    required: true 
  },
  amount: { type: Number, required: true },
  description: { type: String, default: '' },
  customerId: { type: String },
  customerName: { type: String },
  itemId: { type: String },
  itemName: { type: String },
  quantity: { type: Number },
  unit: { type: String },
  category: { 
    type: String, 
    enum: ['stock_purchase', 'milk_ingredients', 'transport', 'electricity', 'rent', 'salary', 'miscellaneous'] 
  },
  date: { type: String, required: true },
  source: { type: String, enum: ['voice', 'manual'], default: 'voice' },
}, { timestamps: true });

export const BusinessModel = mongoose.models.Business || mongoose.model<BusinessDoc>('Business', BusinessSchema);
export const CustomerModel = mongoose.models.Customer || mongoose.model<CustomerDoc>('Customer', CustomerSchema);
export const InventoryModel = mongoose.models.Inventory || mongoose.model<InventoryDoc>('Inventory', InventorySchema);
export const TransactionModel = mongoose.models.Transaction || mongoose.model<TransactionDoc>('Transaction', TransactionSchema);
