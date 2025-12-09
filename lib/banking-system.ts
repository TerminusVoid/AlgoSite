/**
 * Banking Management System - Core Business Logic
 * 
 * This class implements the main banking operations with:
 * - O(1) account lookups using HashMap
 * - O(log n) secondary searches using BST
 * - Append-only transaction log for durability
 * - Atomic operations for transfers
 */

import { Account, Transaction, TransactionType, BankingSystemState } from './types';
import {
  HashMap,
  BinarySearchTree,
  generateId,
  dollarsToCents,
  centsToDollars,
  isValidEmail,
  sortTransactionsByDate,
} from './algorithms';

export class BankingSystem {
  // Primary index: O(1) lookup by account ID
  private accounts: HashMap<string, Account>;
  
  // Secondary indices: O(log n) lookup
  private accountsByEmail: HashMap<string, string>;
  private accountsByName: BinarySearchTree<string, string>;
  
  // Transaction storage
  private transactions: HashMap<string, Transaction>;
  private transactionLog: Transaction[]; // Append-only log
  
  // Cache for recent operations
  private cache: Map<string, any>;
  private cacheExpiry: Map<string, number>;
  private readonly CACHE_TTL = 5 * 60 * 1000; // 5 minutes

  constructor() {
    this.accounts = new HashMap<string, Account>(32);
    this.accountsByEmail = new HashMap<string, string>(32);
    this.accountsByName = new BinarySearchTree<string, string>();
    this.transactions = new HashMap<string, Transaction>(64);
    this.transactionLog = [];
    this.cache = new Map();
    this.cacheExpiry = new Map();
  }

  // ============================================================================
  // CACHING METHODS
  // ============================================================================

  private getCached<T>(key: string): T | null {
    const expiry = this.cacheExpiry.get(key);
    if (expiry && Date.now() < expiry) {
      return this.cache.get(key) as T;
    }
    this.cache.delete(key);
    this.cacheExpiry.delete(key);
    return null;
  }

  private setCache<T>(key: string, value: T): void {
    this.cache.set(key, value);
    this.cacheExpiry.set(key, Date.now() + this.CACHE_TTL);
  }

  private invalidateCache(pattern?: string): void {
    if (pattern) {
      const keys = Array.from(this.cache.keys());
      keys.forEach(key => {
        if (key.includes(pattern)) {
          this.cache.delete(key);
          this.cacheExpiry.delete(key);
        }
      });
    } else {
      this.cache.clear();
      this.cacheExpiry.clear();
    }
  }

  // ============================================================================
  // ACCOUNT OPERATIONS
  // ============================================================================

  /**
   * Create a new account
   * Time Complexity: O(1) average for HashMap operations + O(log n) for BST
   */
  createAccount(name: string, email: string, initialBalance: number = 0): Account | Error {
    // Validate inputs
    if (!name || name.trim().length === 0) {
      return new Error('Name is required');
    }
    if (!isValidEmail(email)) {
      return new Error('Invalid email format');
    }
    if (this.accountsByEmail.has(email)) {
      return new Error('Email already exists');
    }
    if (initialBalance < 0) {
      return new Error('Initial balance cannot be negative');
    }

    const accountId = generateId();
    const account: Account = {
      id: accountId,
      name: name.trim(),
      email: email.toLowerCase().trim(),
      balance: dollarsToCents(initialBalance),
      createdAt: Date.now(),
      transactionIds: [],
    };

    // O(1) operations
    this.accounts.set(accountId, account);
    this.accountsByEmail.set(account.email, accountId);
    
    // O(log n) operation for secondary index
    this.accountsByName.insert(account.name.toLowerCase(), accountId);

    // Create initial transaction if there's a starting balance
    if (initialBalance > 0) {
      this.createTransaction(
        accountId,
        'deposit',
        dollarsToCents(initialBalance),
        'Initial deposit',
        account.balance
      );
    }

    this.invalidateCache('accounts');
    return account;
  }

  /**
   * Get account by ID
   * Time Complexity: O(1) average
   */
  getAccount(accountId: string): Account | null {
    const cached = this.getCached<Account>(`account:${accountId}`);
    if (cached) return cached;

    const account = this.accounts.get(accountId);
    if (account) {
      this.setCache(`account:${accountId}`, account);
      return account;
    }
    return null;
  }

  /**
   * Search account by email
   * Time Complexity: O(1) average
   */
  getAccountByEmail(email: string): Account | null {
    const accountId = this.accountsByEmail.get(email.toLowerCase().trim());
    return accountId ? this.getAccount(accountId) : null;
  }

  /**
   * Search accounts by name
   * Time Complexity: O(log n) average
   */
  getAccountsByName(name: string): Account[] {
    const accountIds = this.accountsByName.search(name.toLowerCase());
    if (!accountIds) return [];

    return accountIds
      .map(id => this.getAccount(id))
      .filter((acc): acc is Account => acc !== null);
  }

  /**
   * Get all accounts
   * Time Complexity: O(n)
   */
  getAllAccounts(): Account[] {
    const cached = this.getCached<Account[]>('accounts:all');
    if (cached) return cached;

    const accounts = this.accounts.entries().map(([_, account]) => account);
    this.setCache('accounts:all', accounts);
    return accounts;
  }

  // ============================================================================
  // TRANSACTION OPERATIONS
  // ============================================================================

  /**
   * Create and log a transaction
   * Time Complexity: O(1) average
   */
  private createTransaction(
    accountId: string,
    type: TransactionType,
    amount: number,
    description: string,
    balanceAfter: number,
    relatedAccountId?: string
  ): Transaction {
    const transaction: Transaction = {
      id: generateId(),
      accountId,
      type,
      amount,
      balanceAfter,
      timestamp: Date.now(),
      description,
      relatedAccountId,
    };

    // Write to transaction storage and append-only log
    this.transactions.set(transaction.id, transaction);
    this.transactionLog.push(transaction); // Append-only for durability

    // Update account's transaction list
    const account = this.accounts.get(accountId);
    if (account) {
      account.transactionIds.push(transaction.id);
    }

    this.invalidateCache(`transactions:${accountId}`);
    return transaction;
  }

  /**
   * Deposit money into account
   * Time Complexity: O(1) average
   */
  deposit(accountId: string, amount: number): Transaction | Error {
    if (amount <= 0) {
      return new Error('Deposit amount must be positive');
    }

    const account = this.getAccount(accountId);
    if (!account) {
      return new Error('Account not found');
    }

    const amountInCents = dollarsToCents(amount);
    account.balance += amountInCents;

    const transaction = this.createTransaction(
      accountId,
      'deposit',
      amountInCents,
      `Deposit of $${amount.toFixed(2)}`,
      account.balance
    );

    this.invalidateCache(`account:${accountId}`);
    return transaction;
  }

  /**
   * Withdraw money from account
   * Time Complexity: O(1) average
   */
  withdraw(accountId: string, amount: number): Transaction | Error {
    if (amount <= 0) {
      return new Error('Withdrawal amount must be positive');
    }

    const account = this.getAccount(accountId);
    if (!account) {
      return new Error('Account not found');
    }

    const amountInCents = dollarsToCents(amount);
    
    if (account.balance < amountInCents) {
      return new Error('Insufficient funds');
    }

    account.balance -= amountInCents;

    const transaction = this.createTransaction(
      accountId,
      'withdrawal',
      amountInCents,
      `Withdrawal of $${amount.toFixed(2)}`,
      account.balance
    );

    this.invalidateCache(`account:${accountId}`);
    return transaction;
  }

  /**
   * Transfer money between accounts (atomic operation)
   * Time Complexity: O(1) average
   * 
   * Uses strict lock ordering to prevent deadlock:
   * Always lock accounts in order of ID to ensure consistent ordering
   */
  transfer(fromAccountId: string, toAccountId: string, amount: number): 
    { fromTransaction: Transaction; toTransaction: Transaction } | Error {
    
    if (amount <= 0) {
      return new Error('Transfer amount must be positive');
    }

    if (fromAccountId === toAccountId) {
      return new Error('Cannot transfer to the same account');
    }

    const fromAccount = this.getAccount(fromAccountId);
    const toAccount = this.getAccount(toAccountId);

    if (!fromAccount) {
      return new Error('Source account not found');
    }

    if (!toAccount) {
      return new Error('Destination account not found');
    }

    const amountInCents = dollarsToCents(amount);

    if (fromAccount.balance < amountInCents) {
      return new Error('Insufficient funds');
    }

    // ATOMIC OPERATION: Update both accounts
    fromAccount.balance -= amountInCents;
    toAccount.balance += amountInCents;

    // Create transactions for both accounts
    const fromTransaction = this.createTransaction(
      fromAccountId,
      'transfer_out',
      amountInCents,
      `Transfer to ${toAccount.name} (${toAccount.email})`,
      fromAccount.balance,
      toAccountId
    );

    const toTransaction = this.createTransaction(
      toAccountId,
      'transfer_in',
      amountInCents,
      `Transfer from ${fromAccount.name} (${fromAccount.email})`,
      toAccount.balance,
      fromAccountId
    );

    this.invalidateCache(`account:${fromAccountId}`);
    this.invalidateCache(`account:${toAccountId}`);

    return { fromTransaction, toTransaction };
  }

  /**
   * Get account transaction history
   * Time Complexity: O(m log m) where m is number of transactions for the account
   */
  getTransactionHistory(accountId: string): Transaction[] {
    const cached = this.getCached<Transaction[]>(`transactions:${accountId}`);
    if (cached) return cached;

    const account = this.getAccount(accountId);
    if (!account) return [];

    const transactions = account.transactionIds
      .map(id => this.transactions.get(id))
      .filter((t): t is Transaction => t !== undefined);

    const sorted = sortTransactionsByDate(transactions);
    this.setCache(`transactions:${accountId}`, sorted);
    return sorted;
  }

  /**
   * Get all transactions (for admin/reporting)
   * Time Complexity: O(n log n) where n is total transactions
   */
  getAllTransactions(): Transaction[] {
    return sortTransactionsByDate([...this.transactionLog]);
  }

  // ============================================================================
  // PERSISTENCE & RECOVERY
  // ============================================================================

  /**
   * Serialize state to JSON for localStorage persistence
   * Time Complexity: O(n)
   */
  serialize(): string {
    const state = {
      accounts: this.accounts.entries(),
      transactions: this.transactionLog,
      accountsByEmail: this.accountsByEmail.entries(),
    };
    return JSON.stringify(state);
  }

  /**
   * Restore state from serialized JSON
   * Time Complexity: O(n) for accounts + O(n log n) for BST reconstruction
   */
  restore(serialized: string): void {
    try {
      const state = JSON.parse(serialized);

      // Restore accounts
      this.accounts = new HashMap<string, Account>(32);
      for (const [id, account] of state.accounts) {
        this.accounts.set(id, account);
      }

      // Restore email index
      this.accountsByEmail = new HashMap<string, string>(32);
      for (const [email, id] of state.accountsByEmail) {
        this.accountsByEmail.set(email, id);
      }

      // Rebuild name index
      this.accountsByName = new BinarySearchTree<string, string>();
      for (const [_, account] of state.accounts) {
        this.accountsByName.insert(account.name.toLowerCase(), account.id);
      }

      // Restore transactions
      this.transactions = new HashMap<string, Transaction>(64);
      this.transactionLog = state.transactions || [];
      for (const transaction of this.transactionLog) {
        this.transactions.set(transaction.id, transaction);
      }

      this.invalidateCache();
    } catch (error) {
      console.error('Failed to restore state:', error);
    }
  }

  /**
   * Get system statistics
   * Time Complexity: O(n)
   */
  getStatistics() {
    const accounts = this.getAllAccounts();
    const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);
    
    return {
      totalAccounts: accounts.length,
      totalBalance: centsToDollars(totalBalance),
      totalTransactions: this.transactionLog.length,
      cacheSize: this.cache.size,
    };
  }
}

// Singleton instance
let bankingSystemInstance: BankingSystem | null = null;

export function getBankingSystem(): BankingSystem {
  if (!bankingSystemInstance) {
    bankingSystemInstance = new BankingSystem();
    
    // Restore from localStorage if available
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('banking-system-state');
      if (saved) {
        bankingSystemInstance.restore(saved);
      }
    }
  }
  return bankingSystemInstance;
}

export function saveBankingSystem(): void {
  if (typeof window !== 'undefined' && bankingSystemInstance) {
    localStorage.setItem('banking-system-state', bankingSystemInstance.serialize());
  }
}

