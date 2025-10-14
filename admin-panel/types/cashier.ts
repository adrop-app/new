// ===============================================
// 💰 انواع TypeScript برای سیستم صندوق
// ===============================================

// تراکنش صندوق
export interface CashierTransaction {
  id: string;
  orderId?: string;
  type: 'sale' | 'refund' | 'adjustment' | 'opening_balance' | 'closing_balance';
  amount: number;
  paymentMethod: 'cash' | 'card' | 'digital_wallet' | 'bank_transfer';
  description?: string;
  createdAt: Date;
  createdBy: string;
  receiptNumber?: string;
}

// ماشین حساب / صندوق
export interface CashRegister {
  id: string;
  name: string;
  location: string;
  isActive: boolean;
  currentBalance: number;
  openingBalance: number;
  openedAt: Date;
  openedBy: string;
  closedAt?: Date;
  closedBy?: string;
  transactions: CashierTransaction[];
}

// گزارش روزانه صندوق
export interface DailyReport {
  id: string;
  date: Date;
  registerId: string;
  openingBalance: number;
  closingBalance: number;
  totalSales: number;
  totalRefunds: number;
  cashSales: number;
  cardSales: number;
  digitalWalletSales: number;
  bankTransferSales: number;
  transactionCount: number;
  discrepancy: number;
  notes?: string;
  generatedBy: string;
  generatedAt: Date;
}

// فرم تراکنش
export interface TransactionForm {
  type: CashierTransaction['type'];
  amount: number;
  paymentMethod: CashierTransaction['paymentMethod'];
  description?: string;
  orderId?: string;
}

// فرم ثبت صندوق
export interface RegisterForm {
  name: string;
  location: string;
  openingBalance: number;
}

// آمار صندوق
export interface CashierStats {
  todaySales: number;
  weekSales: number;
  monthSales: number;
  activeRegisters: number;
  pendingTransactions: number;
  averageTransactionValue: number;
}
