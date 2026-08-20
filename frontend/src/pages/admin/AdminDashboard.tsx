import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../../services/adminService';
import { AdminDashboard as AdminDashboardType } from '../../types';
import { DashboardCard } from '../../components/ui/DashboardCard';
import { DashboardCardSkeleton, TableSkeleton } from '../../components/ui/LoadingSkeleton';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ErrorState } from '../../components/ui/ErrorState';
import { AdminCreditModal } from '../../components/admin/AdminCreditModal';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import {
  Users,
  UserCheck,
  CreditCard,
  Wallet,
  TrendingUp,
  AlertTriangle,
  Clock,
  Activity,
  ArrowRight,
  Send,
  PlusCircle,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

const PIE_COLORS = ['#10b981', '#ef4444', '#f59e0b', '#3b82f6', '#8b5cf6', '#ec4899'];

const emptyAdminDashboard: AdminDashboardType = {
  totalCustomers: 0,
  activeCustomers: 0,
  blockedCustomers: 0,
  totalAccounts: 0,
  activeAccounts: 0,
  totalBalance: 0,
  totalTransactions: 0,
  todayTransactions: 0,
  failedTransactions: 0,
  pendingTransactions: 0,
  recentTransactions: [],
};

export const AdminDashboard: React.FC = () => {
  const [dashboard, setDashboard] = useState<AdminDashboardType>(emptyAdminDashboard);
  const [monthlyData, setMonthlyData] = useState<any[]>([]);
  const [transactionStats, setTransactionStats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCreditModalOpen, setIsCreditModalOpen] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [dashData, monthlyRes, statsRes] = await Promise.allSettled([
        adminService.getDashboard(),
        adminService.getMonthlyActivity(),
        adminService.getTransactionStats(),
      ]);

      if (dashData.status === 'fulfilled' && dashData.value) {
        setDashboard(dashData.value);
      }
      if (monthlyRes.status === 'fulfilled' && Array.isArray(monthlyRes.value)) {
        setMonthlyData(monthlyRes.value);
      }
      if (statsRes.status === 'fulfilled' && Array.isArray(statsRes.value)) {
        setTransactionStats(statsRes.value);
      }

      if (dashData.status === 'rejected') {
        throw dashData.reason;
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Unable to load administrative dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-48 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          {[...Array(6)].map((_, i) => (
            <DashboardCardSkeleton key={i} />
          ))}
        </div>
        <TableSkeleton rows={5} cols={7} />
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchData} />;
  }

  const depositWithdrawalData = [
    { name: 'Deposits', value: (dashboard.totalBalance || 0) * 0.6 },
    { name: 'Withdrawals', value: (dashboard.totalBalance || 0) * 0.4 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            System overview and core banking analytics
          </p>
        </div>

        <button
          onClick={() => setIsCreditModalOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl shadow-md transition-all text-sm"
        >
          <Send className="w-4 h-4" />
          Send Money to Customer
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        <DashboardCard
          title="Total Customers"
          value={dashboard.totalCustomers}
          icon={<Users className="w-6 h-6" />}
          change={`${dashboard.activeCustomers} active`}
          changeType="positive"
        />
        <DashboardCard
          title="Active Customers"
          value={dashboard.activeCustomers}
          icon={<UserCheck className="w-6 h-6" />}
          change={`${dashboard.blockedCustomers} blocked`}
          changeType={dashboard.blockedCustomers > 0 ? 'negative' : 'positive'}
        />
        <DashboardCard
          title="Total Accounts"
          value={dashboard.totalAccounts}
          icon={<CreditCard className="w-6 h-6" />}
          change={`${dashboard.activeAccounts} active`}
          changeType="positive"
        />
        <DashboardCard
          title="Active Accounts"
          value={dashboard.activeAccounts}
          icon={<Activity className="w-6 h-6" />}
          change={`${dashboard.totalAccounts - dashboard.activeAccounts} inactive`}
          changeType="neutral"
        />
        <DashboardCard
          title="Total Balance"
          value={formatCurrency(dashboard.totalBalance)}
          icon={<Wallet className="w-6 h-6" />}
          change="Across all accounts"
          changeType="neutral"
        />
        <DashboardCard
          title="Today's Activity"
          value={dashboard.todayTransactions}
          icon={<TrendingUp className="w-6 h-6" />}
          change={`${dashboard.totalTransactions} total`}
          changeType="neutral"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <DashboardCard
          title="Failed Transactions"
          value={dashboard.failedTransactions}
          icon={<AlertTriangle className="w-6 h-6" />}
          change={dashboard.failedTransactions > 0 ? 'Requires attention' : 'All clear'}
          changeType={dashboard.failedTransactions > 0 ? 'negative' : 'positive'}
          className={dashboard.failedTransactions > 0 ? 'border-l-4 border-red-400' : ''}
        />
        <DashboardCard
          title="Pending Transactions"
          value={dashboard.pendingTransactions}
          icon={<Clock className="w-6 h-6" />}
          change={dashboard.pendingTransactions > 0 ? 'Awaiting processing' : 'None pending'}
          changeType={dashboard.pendingTransactions > 0 ? 'negative' : 'positive'}
          className={dashboard.pendingTransactions > 0 ? 'border-l-4 border-yellow-400' : ''}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="card">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
            Monthly Activity
          </h2>
          {monthlyData.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(val: number) => val.toLocaleString()} />
                <Bar dataKey="count" name="Transactions" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[260px] text-gray-400 text-sm">
              No monthly activity recorded
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
            Status Breakdown
          </h2>
          {transactionStats.length > 0 ? (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={transactionStats}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {transactionStats.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[260px] text-gray-400 text-sm">
              No status breakdown available
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
            Deposits vs Withdrawals
          </h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={depositWithdrawalData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis tick={{ fontSize: 12 }} />
              <Tooltip formatter={(value: number) => formatCurrency(value)} />
              <Bar dataKey="value" name="Amount" radius={[4, 4, 0, 0]}>
                {depositWithdrawalData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={index === 0 ? '#10b981' : '#ef4444'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Recent Transactions</h2>
          <Link
            to="/admin/transactions"
            className="text-sm font-semibold text-primary-600 hover:text-primary-700 flex items-center gap-1"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {dashboard.recentTransactions.length === 0 ? (
          <p className="text-gray-500 text-center py-6 text-sm">No transactions logged yet</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-500 uppercase tracking-wider">
                  <th className="text-left py-3 px-3">Reference</th>
                  <th className="text-left py-3 px-3">Date</th>
                  <th className="text-left py-3 px-3">From</th>
                  <th className="text-left py-3 px-3">To</th>
                  <th className="text-left py-3 px-3">Type</th>
                  <th className="text-left py-3 px-3">Amount</th>
                  <th className="text-left py-3 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {dashboard.recentTransactions.map((t) => (
                  <tr key={t.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="py-3 px-3 font-mono text-xs font-medium text-gray-900 dark:text-white">
                      {t.transactionReference}
                    </td>
                    <td className="py-3 px-3 text-gray-600 dark:text-gray-400 text-xs">
                      {formatDateTime(t.createdAt)}
                    </td>
                    <td className="py-3 px-3 font-mono text-xs">{t.senderAccountNumber || 'ADMIN'}</td>
                    <td className="py-3 px-3 font-mono text-xs">{t.receiverAccountNumber || 'SYSTEM'}</td>
                    <td className="py-3 px-3">
                      <StatusBadge status={t.transactionType} type="transaction" />
                    </td>
                    <td className="py-3 px-3 font-bold text-gray-900 dark:text-white">
                      {formatCurrency(t.amount)}
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge status={t.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <AdminCreditModal
        isOpen={isCreditModalOpen}
        onClose={() => setIsCreditModalOpen(false)}
        onSuccess={fetchData}
      />
    </div>
  );
};
