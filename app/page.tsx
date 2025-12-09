'use client';

import { useState, useEffect } from 'react';
import { Account } from '@/lib/types';
import { getBankingSystem } from '@/lib/banking-system';
import AccountCard from '@/components/AccountCard';
import CreateAccountForm from '@/components/CreateAccountForm';
import TransactionForm from '@/components/TransactionForm';
import TransactionHistory from '@/components/TransactionHistory';
import Statistics from '@/components/Statistics';

export default function Home() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [refresh, setRefresh] = useState(0);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadAccounts();
  }, [refresh]);

  const loadAccounts = () => {
    const bank = getBankingSystem();
    const allAccounts = bank.getAllAccounts();
    setAccounts(allAccounts);
    
    // Update selected account if it exists
    if (selectedAccount) {
      const updated = bank.getAccount(selectedAccount.id);
      setSelectedAccount(updated);
    }
  };

  const handleRefresh = () => {
    setRefresh(prev => prev + 1);
  };

  const filteredAccounts = accounts.filter(account => 
    account.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    account.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    account.id.includes(searchTerm)
  );

  return (
    <div className="min-h-screen bg-dark-bg">
      {/* Header */}
      <header className="bg-dark-surface border-b border-dark-border sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold text-dark-text">
                🏦 Banking System
              </h1>
              <p className="text-sm text-dark-muted mt-1">
                Powered by efficient algorithms
              </p>
            </div>
            <button
              onClick={() => setShowCreateForm(!showCreateForm)}
              className="btn-primary text-sm sm:text-base"
            >
              {showCreateForm ? 'View Accounts' : '+ New Account'}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* Statistics */}
        <Statistics refresh={refresh} />

        {showCreateForm ? (
          /* Create Account Form */
          <div className="max-w-2xl mx-auto">
            <CreateAccountForm
              onAccountCreated={() => {
                handleRefresh();
                setShowCreateForm(false);
              }}
            />
          </div>
        ) : (
          <div className="space-y-8">
            {/* Search Bar */}
            {accounts.length > 0 && (
              <div className="card">
                <input
                  type="text"
                  placeholder="🔍 Search by name, email, or account ID..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full"
                />
              </div>
            )}

            {accounts.length === 0 ? (
              /* Empty State */
              <div className="card text-center py-16">
                <div className="text-8xl mb-6 opacity-20">🏦</div>
                <h2 className="text-2xl font-bold text-dark-text mb-2">
                  No Accounts Yet
                </h2>
                <p className="text-dark-muted mb-6">
                  Create your first account to get started
                </p>
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="btn-primary"
                >
                  Create Account
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Accounts List */}
                <div className="lg:col-span-1 space-y-4">
                  <h2 className="text-xl font-bold text-dark-text mb-4">
                    Accounts ({filteredAccounts.length})
                  </h2>
                  <div className="space-y-4 max-h-[calc(100vh-400px)] overflow-y-auto pr-2">
                    {filteredAccounts.map((account) => (
                      <AccountCard
                        key={account.id}
                        account={account}
                        onSelect={setSelectedAccount}
                        isSelected={selectedAccount?.id === account.id}
                      />
                    ))}
                  </div>
                </div>

                {/* Selected Account Details */}
                <div className="lg:col-span-2">
                  {selectedAccount ? (
                    <div className="space-y-6">
                      {/* Account Header */}
                      <div className="card">
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h2 className="text-2xl font-bold text-dark-text mb-2">
                              {selectedAccount.name}
                            </h2>
                            <p className="text-dark-muted">{selectedAccount.email}</p>
                            <p className="text-xs text-dark-muted mt-2">
                              ID: {selectedAccount.id}
                            </p>
                          </div>
                          <button
                            onClick={() => setSelectedAccount(null)}
                            className="text-dark-muted hover:text-dark-text text-2xl"
                          >
                            ×
                          </button>
                        </div>
                        <div className="pt-4 border-t border-dark-border">
                          <p className="text-sm text-dark-muted mb-1">Current Balance</p>
                          <p className="text-4xl font-bold text-primary">
                            ${(selectedAccount.balance / 100).toFixed(2)}
                          </p>
                        </div>
                      </div>

                      {/* Transaction Form */}
                      <TransactionForm
                        account={selectedAccount}
                        onTransactionComplete={handleRefresh}
                      />

                      {/* Transaction History */}
                      <TransactionHistory
                        account={selectedAccount}
                        refresh={refresh}
                      />
                    </div>
                  ) : (
                    <div className="card text-center py-24">
                      <div className="text-8xl mb-6 opacity-20">👈</div>
                      <h3 className="text-xl font-bold text-dark-text mb-2">
                        Select an Account
                      </h3>
                      <p className="text-dark-muted">
                        Choose an account from the list to view details and make transactions
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-dark-surface border-t border-dark-border mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-dark-muted text-sm">
            <p className="mb-2">
              Banking Management System • Built with Next.js & TypeScript
            </p>
            <p className="text-xs">
              Team: Farrukh Raja, Mohamed Dao, Basat Sowab
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

