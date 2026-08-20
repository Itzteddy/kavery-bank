import React, { useEffect, useState, useCallback } from 'react';
import { accountService } from '../../services/accountService';
import { Account } from '../../types';
import { DashboardCard } from '../../components/ui/DashboardCard';
import { DashboardCardSkeleton, CardSkeleton } from '../../components/ui/LoadingSkeleton';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { formatCurrency, formatDate } from '../../utils/formatters';
import {
  Wallet,
  CreditCard,
  Building2,
  Calendar,
  Hash,
  Globe,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

const AccountsPage: React.FC = () => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const fetchAccounts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await accountService.getAccounts(0, 50);
      setAccounts(Array.isArray(data) ? data : (data as any)?.content || []);
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to load accounts');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);
  const totalAvailable = accounts.reduce((sum, acc) => sum + acc.availableBalance, 0);

  const toggleExpand = (id: number) => {
    setExpandedId(expandedId === id ? null : id);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-48 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <DashboardCardSkeleton key={i} />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(4)].map((_, i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchAccounts} />;
  }

  if (accounts.length === 0) {
    return (
      <EmptyState
        title="No Accounts Found"
        description="You don't have any bank accounts yet. Please contact our support team to open one."
        icon={<Wallet className="w-8 h-8 text-gray-400" />}
      />
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Accounts</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardCard
          title="Total Balance"
          value={formatCurrency(totalBalance)}
          icon={<Wallet className="w-6 h-6" />}
          change={`${accounts.length} account(s)`}
          changeType="neutral"
        />
        <DashboardCard
          title="Available Balance"
          value={formatCurrency(totalAvailable)}
          icon={<CreditCard className="w-6 h-6" />}
          change="Liquid funds"
          changeType="positive"
        />
        <DashboardCard
          title="Active Accounts"
          value={accounts.filter((a) => a.status === 'ACTIVE').length}
          icon={<Wallet className="w-6 h-6" />}
          change="Ready to use"
          changeType="positive"
        />
        <DashboardCard
          title="Other Accounts"
          value={accounts.filter((a) => a.status !== 'ACTIVE').length}
          icon={<Building2 className="w-6 h-6" />}
          change="Pending/Blocked/Closed"
          changeType={accounts.some((a) => a.status !== 'ACTIVE') ? 'negative' : 'neutral'}
        />
      </div>

      <div className="space-y-4">
        {accounts.map((account) => (
          <div
            key={account.id}
            className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden transition-all hover:shadow-md"
          >
            <div
              className="flex items-center justify-between p-5 cursor-pointer select-none"
              onClick={() => toggleExpand(account.id)}
            >
              <div className="flex items-center gap-4">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    account.accountType === 'SAVINGS'
                      ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-500'
                      : 'bg-purple-50 dark:bg-purple-900/20 text-purple-500'
                  }`}
                >
                  <CreditCard className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-medium text-gray-900 dark:text-white">
                      {account.accountNumber}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2 py-0.5 rounded">
                      {account.accountType}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 mt-1">
                    <span className="text-sm font-semibold text-gray-900 dark:text-white">
                      {formatCurrency(account.balance)}
                    </span>
                    <StatusBadge status={account.status} />
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right hidden sm:block">
                  <p className="text-sm text-gray-500 dark:text-gray-400">Available</p>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">
                    {formatCurrency(account.availableBalance)}
                  </p>
                </div>
                {expandedId === account.id ? (
                  <ChevronUp className="w-5 h-5 text-gray-400" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-gray-400" />
                )}
              </div>
            </div>

            {expandedId === account.id && (
              <div className="px-5 pb-5 pt-0 border-t border-gray-100 dark:border-gray-700">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                      <Hash className="w-4 h-4 text-gray-500" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Account Number</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white font-mono">
                        {account.accountNumber}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                      <Globe className="w-4 h-4 text-gray-500" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">IFSC Code</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white font-mono">
                        {account.ifscCode}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                      <Building2 className="w-4 h-4 text-gray-500" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Branch</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {account.branchName}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                      <Calendar className="w-4 h-4 text-gray-500" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Opened Date</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {formatDate(account.openedDate)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                      <Wallet className="w-4 h-4 text-gray-500" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Total Balance</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {formatCurrency(account.balance)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                      <CreditCard className="w-4 h-4 text-gray-500" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Available Balance</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {formatCurrency(account.availableBalance)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                      <Calendar className="w-4 h-4 text-gray-500" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">Last Transaction</p>
                      <p className="text-sm font-medium text-gray-900 dark:text-white">
                        {account.lastTransactionDate
                          ? formatDate(account.lastTransactionDate)
                          : 'No transactions'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default AccountsPage;
