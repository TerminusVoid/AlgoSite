'use client';

import { Account } from '@/lib/types';
import { formatCurrency } from '@/lib/algorithms';

interface AccountCardProps {
  account: Account;
  onSelect: (account: Account) => void;
  isSelected?: boolean;
}

export default function AccountCard({ account, onSelect, isSelected }: AccountCardProps) {
  return (
    <div
      onClick={() => onSelect(account)}
      className={`card cursor-pointer transition-all duration-200 animate-slide-in ${
        isSelected 
          ? 'ring-2 ring-primary border-primary' 
          : 'hover:border-primary/50'
      }`}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-dark-text mb-1">
            {account.name}
          </h3>
          <p className="text-sm text-dark-muted">{account.email}</p>
        </div>
        {isSelected && (
          <div className="badge-primary">Selected</div>
        )}
      </div>
      
      <div className="mt-4 pt-4 border-t border-dark-border">
        <p className="text-sm text-dark-muted mb-1">Current Balance</p>
        <p className="text-2xl font-bold text-primary">
          {formatCurrency(account.balance)}
        </p>
      </div>
      
      <div className="mt-3 text-xs text-dark-muted">
        Account ID: {account.id.slice(0, 12)}...
      </div>
    </div>
  );
}

