import React, { useEffect, useState } from 'react';
import { adminService } from '../../services/adminService';
import { Transaction, TransactionFilterRequest, PagedResponse } from '../../types';
import { DashboardCardSkeleton } from '../../components/ui/LoadingSkeleton';
import { ErrorState } from '../../components/ui/ErrorState';
import { formatCurrency } from '../../utils/formatters';
import { BarChart3, PieChart as PieChartIcon, TrendingUp, FileDown, CreditCard, RefreshCw } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend,
} from 'recharts';
import toast from 'react-hot-toast';

const STATUS_COLORS: Record<string, string> = {
  SUCCESS: '#16a34a',
  FAILED: '#dc2626',
  PENDING: '#eab308',
  REVERSED: '#6b7280',
};

const TYPE_COLORS = ['#1e40af', '#16a34a', '#ea580c', '#7c3aed', '#dc2626', '#0891b2', '#ca8a04'];

export const AdminReports: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [transactionStats, setTransactionStats] = useState<Record<string, any>>({});
  const [monthlyActivity, setMonthlyActivity] = useState<any[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);

  const fetchAll = async () => {
    setLoading(true);
    setError('');
    try {
      const stats = await adminService.getTransactionStats();
      setTransactionStats(stats);

      const monthly = await adminService.getMonthlyActivity();
      const monthlyArr = Array.isArray(monthly)
        ? monthly
        : Object.keys(monthly || {}).map((key) => ({ month: key, ...monthly[key] }));
      setMonthlyActivity(monthlyArr);

      const txnParams: TransactionFilterRequest = { page: 0, size: 5, sortBy: 'createdAt', sortDirection: 'DESC' };
      const page = await adminService.getTransactions(txnParams);
      setRecentTransactions(page.content);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Failed to load reports');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const statusData = [
    { name: 'Success', value: Number(transactionStats.successCount || transactionStats.SUCCESS || 0) },
    { name: 'Failed', value: Number(transactionStats.failedCount || transactionStats.FAILED || 0) },
    { name: 'Pending', value: Number(transactionStats.pendingCount || transactionStats.PENDING || 0) },
    { name: 'Reversed', value: Number(transactionStats.reversedCount || transactionStats.REVERSED || 0) },
  ].filter((d) => d.value > 0);

  const typeData = [
    { name: 'Deposits', value: Number(transactionStats.depositCount || 0) },
    { name: 'Withdrawals', value: Number(transactionStats.withdrawalCount || 0) },
    { name: 'Transfers', value: Number(transactionStats.transferCount || 0) },
    { name: 'Bill Payments', value: Number(transactionStats.billPaymentCount || 0) },
  ].filter((d) => d.value > 0);

  const monthlyChartData = monthlyActivity.map((m) => {
    return {
      month: m.month || m.label || 'N/A',
      count: Number(m.count || m.totalTransactions || 0),
      deposits: Number(m.deposits || m.depositAmount || 0),
      withdrawals: Number(m.withdrawals || m.withdrawalAmount || 0),
    };
  });

  if (loading) {
    return (
      <div>
        <div className="mb-6">
          <h1 className="page-title">Reports</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Bank-wide analytics and reporting</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
          <DashboardCardSkeleton />
          <DashboardCardSkeleton />
          <DashboardCardSkeleton />
        </div>
        <DashboardCardSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <div className="mb-6">
          <h1 className="page-title">Reports</h1>
        </div>
        <ErrorState message={error} onRetry={fetchAll} />
      </div>
    );
  }

  const totalTxns =
    (Number(transactionStats.successCount || 0) +
      Number(transactionStats.failedCount || 0) +
      Number(transactionStats.pendingCount || 0)) ||
    Number(transactionStats.totalCount || 0);

  const totalDeposits = Number(transactionStats.totalDepositAmount || transactionStats.depositSum || 0);
  const totalWithdrawals = Number(transactionStats.totalWithdrawalAmount || transactionStats.withdrawalSum || 0);

  return (
    <div>
      <div className="mb-6">
        <h1 className="page-title">Reports</h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">Bank-wide analytics and reporting</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 rounded-full flex items-center justify-center">
            <BarChart3 className="w-6 h-6 text-blue-500" />
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Total Transactions</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{totalTxns.toLocaleString()}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 bg-green-50 dark:bg-green-900/20 rounded-full flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-green-500" />
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Total Deposits</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{formatCurrency(totalDeposits)}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 bg-orange-50 dark:bg-orange-900/20 rounded-full flex items-center justify-center">
            <CreditCard className="w-6 h-6 text-orange-500" />
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Total Withdrawals</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{formatCurrency(totalWithdrawals)}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 bg-purple-50 dark:bg-purple-900/20 rounded-full flex items-center justify-center">
            <FileDown className="w-6 h-6 text-purple-500" />
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Report Export</p>
            <button
              onClick={() => {
                const rows = recentTransactions.map((t) =>
                  [t.transactionReference, t.createdAt, t.transactionType, t.status, t.amount].join(',')
                );
                const csv = ['Reference,Date,Type,Status,Amount', ...rows].join('\n');
                const blob = new Blob([csv], { type: 'text/csv' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `kavery-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
                a.click();
                URL.revokeObjectURL(url);
                toast.success('CSV export downloaded');
              }}
              className="text-xs font-medium text-purple-500 hover:text-purple-600"
            >
              Download CSV
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900 dark:text-white">Transaction Status</h2>
            <PieChartIcon className="w-5 h-5 text-gray-400" />
          </div>
          {statusData.length === 0 ? (
            <p className="text-sm text-gray-500 dark:text-gray-400 py-8 text-center">No transaction status data available.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                  {statusData.map((entry) => (
                    <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || '#6b7280'} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900 dark:text-white">Transaction Types</h2>
            <PieChartIcon className="w-5 h-5 text-gray-400" />
          </div>
          {typeData.length === 0 ? (
            <p className="text-sm text-gray-500 dark:text-gray-400 py-8 text-center">No transaction type data available.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={typeData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                  {typeData.map((entry, i) => (
                    <Cell key={entry.name} fill={TYPE_COLORS[i % TYPE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="card mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-gray-900 dark:text-white">Monthly Activity</h2>
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <button onClick={fetchAll} className="flex items-center gap-1 hover:text-primary-500 transition-colors">
              <RefreshCw className="w-3 h-3" /> Refresh
            </button>
          </div>
        </div>
        {monthlyChartData.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400 py-8 text-center">No monthly activity data available.</p>
        ) : (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="deposits" name="Deposits" fill="#16a34a" />
              <Bar dataKey="withdrawals" name="Withdrawals" fill="#dc2626" />
              <Bar dataKey="count" name="Transactions" fill="#1e40af" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="card">
        <h2 className="font-semibold text-gray-900 dark:text-white mb-4">Recent Transactions</h2>
        {recentTransactions.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400 py-4 text-center">No recent transactions.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700 text-left text-gray-500 dark:text-gray-400">
                  <th className="px-4 py-3 font-medium">Reference</th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentTransactions.map((t) => (
                  <tr key={t.id} className="border-b border-gray-100 dark:border-gray-700">
                    <td className="px-4 py-3 font-mono text-xs text-primary-500">{t.transactionReference}</td>
                    <td className="px-4 py-3">{t.transactionType}</td>
                    <td className="px-4 py-3 font-medium">{formatCurrency(t.amount)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${
                          t.status === 'SUCCESS'
                            ? 'bg-green-50 text-green-600'
                            : t.status === 'FAILED'
                              ? 'bg-red-50 text-red-600'
                              : t.status === 'PENDING'
                                ? 'bg-yellow-50 text-yellow-600'
                                : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {t.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};