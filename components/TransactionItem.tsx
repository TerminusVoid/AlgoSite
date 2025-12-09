'use client';

import { Transaction } from '@/lib/types';
import { formatCurrency } from '@/lib/algorithms';

interface TransactionItemProps {
  transaction: Transaction;
}

export default function TransactionItem({ transaction }: TransactionItemProps) {
  const getTypeColor = () => {
    switch (transaction.type) {
      case 'deposit':
      case 'transfer_in':
        return 'text-success';
      case 'withdrawal':
      case 'transfer_out':
        return 'text-error';
      default:
        return 'text-dark-text';
    }
  };

  const getTypeIcon = () => {
    switch (transaction.type) {
      case 'deposit':
      case 'transfer_in':
        return '+';
      case 'withdrawal':
      case 'transfer_out':
        return '-';
      default:
        return '';
    }
  };

  const getBadgeClass = () => {
    switch (transaction.type) {
      case 'deposit':
      case 'transfer_in':
        return 'badge-success';
      case 'withdrawal':
      case 'transfer_out':
        return 'badge-error';
      default:
        return 'badge-primary';
    }
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const hours = Math.floor(diff / (1000 * 60 * 60));
    
    if (hours < 1) {
      const minutes = Math.floor(diff / (1000 * 60));
      return `${minutes}m ago`;
    } else if (hours < 24) {
      return `${hours}h ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  return (
    <div className="flex items-center justify-between p-4 bg-dark-surface border border-dark-border rounded-lg hover:border-primary/30 transition-all duration-200 animate-slide-in">
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-1">
          <span className={`${getBadgeClass()} capitalize`}>
            {transaction.type.replace('_', ' ')}
          </span>
          <span className="text-xs text-dark-muted">
            {formatDate(transaction.timestamp)}
          </span>
        </div>
        <p className="text-sm text-dark-text">{transaction.description}</p>
        <p className="text-xs text-dark-muted mt-1">
          Balance: {formatCurrency(transaction.balanceAfter)}
        </p>
      </div>
      
      <div className={`text-xl font-bold ${getTypeColor()} ml-4`}>
        {getTypeIcon()}{formatCurrency(transaction.amount)}
      </div>
    </div>
  );
}

