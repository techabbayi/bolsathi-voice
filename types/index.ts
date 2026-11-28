export type TransactionType = 'sale' | 'expense' | 'credit' | 'repayment' | 'stock_in' | 'stock_out';

export type ExpenseCategory = 
  | 'stock_purchase'
  | 'milk_ingredients'
  | 'transport'
  | 'electricity'
  | 'rent'
  | 'salary'
  | 'miscellaneous';

export type LanguageCode = 'te' | 'hi' | 'en';

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  description: string;
  customerId?: string;
  customerName?: string;
  itemId?: string;
  itemName?: string;
  quantity?: number;
  unit?: string;
  category?: ExpenseCategory;
  date: string; // ISO string
  source: 'voice' | 'manual';
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone?: string;
  balance: number; // outstanding amount customer owes
  createdAt: string;
  updatedAt: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  quantity: number;
  unit: string;
  costPrice?: number;
  sellingPrice?: number;
  lowStockThreshold: number;
  createdAt: string;
  updatedAt: string;
}

export interface BusinessProfile {
  id: string;
  name: string;
  ownerName: string;
  businessType: string;
  language: LanguageCode;
  currency: string;
  voiceResponseEnabled: boolean;
  voiceSpeed: number;
  theme: 'light' | 'dark' | 'system';
  isDemoMode: boolean;
  updatedAt: string;
}

export interface DashboardSummary {
  todaySales: number;
  todayExpenses: number;
  netRecorded: number; // strictly "Net from recorded sales and expenses", not "profit"
  pendingCredit: number;
  lowStockCount: number;
  transactionCount: number;
  isDemoMode: boolean;
}

export interface WeeklyChartDataPoint {
  day: string;
  date: string;
  sales: number;
  expenses: number;
}

export type ParsedIntentType = 
  | 'sale'
  | 'expense'
  | 'credit'
  | 'repayment'
  | 'stock_in'
  | 'stock_out'
  | 'query'
  | 'unknown';

export interface ProposedTransaction {
  id: string;
  intent: ParsedIntentType;
  amount?: number;
  customer?: string;
  item?: string;
  quantity?: number;
  unit?: string;
  category?: ExpenseCategory;
  description: string;
  confidence: number;
  validationStatus: 'valid' | 'needs_clarification' | 'invalid';
  clarificationPrompt?: string;
}

export interface ParseResult {
  originalTranscript: string;
  language: LanguageCode;
  proposals: ProposedTransaction[];
  queryResponse?: {
    spokenText: string;
    displayText: string;
    queryType: string;
    data?: Record<string, unknown>;
  };
  overallStatus: 'ready' | 'needs_clarification' | 'unrecognized';
  clarificationMessage?: string;
}

export interface VoiceState {
  status: 'idle' | 'listening' | 'processing' | 'awaiting_confirmation' | 'saving' | 'success' | 'error';
  errorMessage?: string;
}
