'use client';

import { useEffect, useState } from 'react';
import { getBankingSystem } from '@/lib/banking-system';

interface StatsProps {
  refresh: number;
}

export default function Statistics({ refresh }: StatsProps) {
  const [stats, setStats] = useState({
    totalAccounts: 0,
    totalBalance: 0,
    totalTransactions: 0,
    cacheSize: 0,
  });

  useEffect(() => {
    const bank = getBankingSystem();
    setStats(bank.getStatistics());
  }, [refresh]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
      <div className="card">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-dark-muted mb-1">Total Accounts</p>
            <p className="text-3xl font-bold text-primary">{stats.totalAccounts}</p>
          </div>
          <div className="text-4xl opacity-20">👥</div>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-dark-muted mb-1">Total Balance</p>
            <p className="text-3xl font-bold text-success">
              ${stats.totalBalance.toFixed(2)}
            </p>
          </div>
          <div className="text-4xl opacity-20">💰</div>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-dark-muted mb-1">Transactions</p>
            <p className="text-3xl font-bold text-warning">{stats.totalTransactions}</p>
          </div>
          <div className="text-4xl opacity-20">📊</div>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-dark-muted mb-1">Cache Size</p>
            <p className="text-3xl font-bold text-primary">{stats.cacheSize}</p>
          </div>
          <div className="text-4xl opacity-20">⚡</div>
        </div>
      </div>
    </div>
  );
}

