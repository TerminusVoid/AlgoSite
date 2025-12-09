'use client';

import { useState } from 'react';
import { Account } from '@/lib/types';
import { getBankingSystem, saveBankingSystem } from '@/lib/banking-system';

interface TransactionFormProps {
  account: Account;
  onTransactionComplete: () => void;
}

export default function TransactionForm({ account, onTransactionComplete }: TransactionFormProps) {
  const [activeTab, setActiveTab] = useState<'deposit' | 'withdraw' | 'transfer'>('deposit');
  const [amount, setAmount] = useState('');
  const [toAccountId, setToAccountId] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleTransaction = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    try {
      const bank = getBankingSystem();
      const amountNum = parseFloat(amount);

      if (isNaN(amountNum) || amountNum <= 0) {
        setError('Please enter a valid amount');
        setIsLoading(false);
        return;
      }

      let result;

      switch (activeTab) {
        case 'deposit':
          result = bank.deposit(account.id, amountNum);
          if (result instanceof Error) {
            setError(result.message);
          } else {
            setSuccess(`Successfully deposited $${amountNum.toFixed(2)}`);
          }
          break;

        case 'withdraw':
          result = bank.withdraw(account.id, amountNum);
          if (result instanceof Error) {
            setError(result.message);
          } else {
            setSuccess(`Successfully withdrew $${amountNum.toFixed(2)}`);
          }
          break;

        case 'transfer':
          if (!toAccountId) {
            setError('Please enter destination account ID');
            setIsLoading(false);
            return;
          }
          result = bank.transfer(account.id, toAccountId, amountNum);
          if (result instanceof Error) {
            setError(result.message);
          } else {
            setSuccess(`Successfully transferred $${amountNum.toFixed(2)}`);
          }
          break;
      }

      if (!(result instanceof Error)) {
        setAmount('');
        setToAccountId('');
        saveBankingSystem();
        onTransactionComplete();
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err) {
      setError('An unexpected error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="card">
      <h2 className="text-2xl font-bold text-dark-text mb-6">Make Transaction</h2>

      {/* Tab Navigation */}
      <div className="flex gap-2 mb-6 p-1 bg-dark-bg rounded-lg">
        <button
          type="button"
          onClick={() => setActiveTab('deposit')}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
            activeTab === 'deposit'
              ? 'bg-success text-white'
              : 'text-dark-muted hover:text-dark-text'
          }`}
        >
          Deposit
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('withdraw')}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
            activeTab === 'withdraw'
              ? 'bg-error text-white'
              : 'text-dark-muted hover:text-dark-text'
          }`}
        >
          Withdraw
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('transfer')}
          className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all ${
            activeTab === 'transfer'
              ? 'bg-primary text-white'
              : 'text-dark-muted hover:text-dark-text'
          }`}
        >
          Transfer
        </button>
      </div>

      <form onSubmit={handleTransaction} className="space-y-4">
        <div className="input-group">
          <label htmlFor="amount" className="input-label">
            Amount ($)
          </label>
          <input
            id="amount"
            type="number"
            step="0.01"
            min="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            required
            disabled={isLoading}
          />
        </div>

        {activeTab === 'transfer' && (
          <div className="input-group">
            <label htmlFor="toAccount" className="input-label">
              Destination Account ID
            </label>
            <input
              id="toAccount"
              type="text"
              value={toAccountId}
              onChange={(e) => setToAccountId(e.target.value)}
              placeholder="Enter account ID"
              required
              disabled={isLoading}
            />
          </div>
        )}

        {error && (
          <div className="bg-error/10 border border-error text-error px-4 py-3 rounded-lg animate-slide-in">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-success/10 border border-success text-success px-4 py-3 rounded-lg animate-slide-in">
            {success}
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className={`w-full ${
            activeTab === 'deposit'
              ? 'btn-success'
              : activeTab === 'withdraw'
              ? 'btn-error'
              : 'btn-primary'
          }`}
        >
          {isLoading ? 'Processing...' : `${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)}`}
        </button>
      </form>
    </div>
  );
}

