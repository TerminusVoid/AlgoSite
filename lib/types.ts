// Banking System Types

export type TransactionType = 'deposit' | 'withdrawal' | 'transfer_in' | 'transfer_out';

export interface Transaction {
  id: string;
  accountId: string;
  type: TransactionType;
  amount: number; // stored in cents
  balanceAfter: number; // stored in cents
  timestamp: number;
  description: string;
  relatedAccountId?: string; // for transfers
}

export interface Account {
  id: string;
  name: string;
  email: string;
  balance: number; // stored in cents
  createdAt: number;
  transactionIds: string[]; // references to transaction IDs
}

export interface BankingSystemState {
  accounts: Map<string, Account>;
  transactions: Map<string, Transaction>;
  accountsByEmail: Map<string, string>; // email -> accountId
  accountsByName: Map<string, string[]>; // name -> accountIds[]
  transactionLog: Transaction[]; // append-only log
}

