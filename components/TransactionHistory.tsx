'use client';

import { Account } from '@/lib/types';
import { getBankingSystem } from '@/lib/banking-system';
import TransactionItem from './TransactionItem';
import { useState, useEffect } from 'react';

interface TransactionHistoryProps {
  account: Account;
  refresh: number;
}

export default function TransactionHistory({ account, refresh }: TransactionHistoryProps) {
  const [transactions, setTransactions] = useState<any[]>([]);

  useEffect(() => {
    const bank = getBankingSystem();
    const history = bank.getTransactionHistory(account.id);
    setTransactions(history);
  }, [account.id, refresh]);

  return (
    <div className="card">
      <h2 className="text-2xl font-bold text-dark-text mb-6">Transaction History</h2>
      
      {transactions.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4 opacity-20">📊</div>
          <p className="text-dark-muted">No transactions yet</p>
        </div>
      ) : (
        <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
          {transactions.map((transaction) => (
            <TransactionItem key={transaction.id} transaction={transaction} />
          ))}
        </div>
      )}
    </div>
  );
}

