'use client';

import { useState } from 'react';
import { getBankingSystem, saveBankingSystem } from '@/lib/banking-system';

interface CreateAccountFormProps {
  onAccountCreated: () => void;
}

export default function CreateAccountForm({ onAccountCreated }: CreateAccountFormProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [initialBalance, setInitialBalance] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setIsLoading(true);

    try {
      const bank = getBankingSystem();
      const balance = parseFloat(initialBalance) || 0;
      const result = bank.createAccount(name, email, balance);

      if (result instanceof Error) {
        setError(result.message);
      } else {
        setSuccess(`Account created successfully for ${result.name}!`);
        setName('');
        setEmail('');
        setInitialBalance('');
        saveBankingSystem();
        onAccountCreated();
        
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
      <h2 className="text-2xl font-bold text-dark-text mb-6">Create New Account</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="input-group">
          <label htmlFor="name" className="input-label">
            Full Name *
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="John Doe"
            required
            disabled={isLoading}
          />
        </div>

        <div className="input-group">
          <label htmlFor="email" className="input-label">
            Email Address *
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="john@example.com"
            required
            disabled={isLoading}
          />
        </div>

        <div className="input-group">
          <label htmlFor="balance" className="input-label">
            Initial Balance (Optional)
          </label>
          <input
            id="balance"
            type="number"
            step="0.01"
            min="0"
            value={initialBalance}
            onChange={(e) => setInitialBalance(e.target.value)}
            placeholder="0.00"
            disabled={isLoading}
          />
        </div>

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
          className="btn-primary w-full"
        >
          {isLoading ? 'Creating Account...' : 'Create Account'}
        </button>
      </form>
    </div>
  );
}

