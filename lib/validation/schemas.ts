import { z } from 'zod';

export const ProcessUtteranceSchema = z.object({
  transcript: z.string().min(1, 'Transcript cannot be empty'),
  language: z.enum(['te', 'hi', 'en']).default('te'),
});

export const ProposedTransactionSchema = z.object({
  id: z.string().optional(),
  intent: z.enum(['sale', 'expense', 'credit', 'repayment', 'stock_in', 'stock_out', 'query', 'unknown']),
  amount: z.number().positive().optional(),
  customer: z.string().optional(),
  item: z.string().optional(),
  quantity: z.number().positive().optional(),
  unit: z.string().optional(),
  category: z.enum(['stock_purchase', 'milk_ingredients', 'transport', 'electricity', 'rent', 'salary', 'miscellaneous']).optional(),
  description: z.string().optional(),
  confidence: z.number().optional(),
  validationStatus: z.enum(['valid', 'needs_clarification', 'invalid']).optional(),
  clarificationPrompt: z.string().optional(),
});

export const ConfirmPayloadSchema = z.object({
  proposals: z.array(ProposedTransactionSchema).min(1, 'At least one transaction is required'),
});

export const QueryPayloadSchema = z.object({
  queryType: z.string(),
  target: z.string().optional(),
  language: z.enum(['te', 'hi', 'en']).default('te'),
});

export const TransactionCreateSchema = z.object({
  type: z.enum(['sale', 'expense', 'credit', 'repayment', 'stock_in', 'stock_out']),
  amount: z.number().min(0),
  description: z.string().default(''),
  customerId: z.string().optional(),
  customerName: z.string().optional(),
  itemId: z.string().optional(),
  itemName: z.string().optional(),
  quantity: z.number().optional(),
  unit: z.string().optional(),
  category: z.enum(['stock_purchase', 'milk_ingredients', 'transport', 'electricity', 'rent', 'salary', 'miscellaneous']).optional(),
  date: z.string().optional(),
  source: z.enum(['voice', 'manual']).default('manual'),
});

export const CustomerCreateSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  phone: z.string().optional(),
  balance: z.number().default(0),
});

export const RepaymentSchema = z.object({
  amount: z.number().positive('Amount must be positive'),
  description: z.string().optional(),
});

export const InventoryItemCreateSchema = z.object({
  name: z.string().min(1, 'Item name is required'),
  quantity: z.number().min(0, 'Quantity cannot be negative'),
  unit: z.string().default('units'),
  costPrice: z.number().min(0).optional(),
  sellingPrice: z.number().min(0).optional(),
  lowStockThreshold: z.number().min(0).default(5),
});

export const SettingsUpdateSchema = z.object({
  name: z.string().optional(),
  ownerName: z.string().optional(),
  businessType: z.string().optional(),
  language: z.enum(['te', 'hi', 'en']).optional(),
  currency: z.string().optional(),
  voiceResponseEnabled: z.boolean().optional(),
  voiceSpeed: z.number().min(0.5).max(2.0).optional(),
  theme: z.enum(['light', 'dark', 'system']).optional(),
});
