import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { accountService } from '../../services/accountService';
import { transactionService } from '../../services/transactionService';
import { customerService } from '../../services/customerService';
import { useAuth } from '../../context/AuthContext';
import { Account, Transaction, Customer } from '../../types';
import { DashboardCard } from '../../components/ui/DashboardCard';
import { DashboardCardSkeleton, TableSkeleton } from '../../components/ui/LoadingSkeleton';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ErrorState } from '../../components/ui/ErrorState';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import {
  Wallet,
  CreditCard,
  ArrowRight,
  ArrowDownCircle,
  ArrowUpCircle,
  Receipt,
  TrendingUp,
  FileText,
  Copy,
  Check,
  ShieldCheck,
  Zap,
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
import toast from 'react-hot-toast';

const PIE_COLORS = ['#10b981', '#ef4444', '#f59e0b', '#3b82f6', '#8b5cf6'];

const CustomerDashboard: React.FC = () => {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedAccount, setCopiedAccount] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [accountsData, transactionsData, customerData] = await Promise.allSettled([
        accountService.getAccounts(0, 50),
        transactionService.getTransactions({ page: 0, size: 50 }),
        customerService.getProfile(),
      ]);

      if (accountsData.status === 'fulfilled') {
        const raw = accountsData.value;
        setAccounts(Array.isArray(raw) ? raw : (raw as any)?.content || []);
      }
      if (transactionsData.status === 'fulfilled') {
        const raw = transactionsData.value;
        setTransactions(Array.isArray(raw) ? raw : (raw as any)?.content || []);
      }
      if (customerData.status === 'fulfilled' && customerData.value) {
        setCustomer(customerData.value);
      }

      const allFailed = [accountsData, transactionsData, customerData].every(
        (r: PromiseSettledResult<any>) => r.status === 'rejected'
      );
      if (allFailed) {
        throw new Error('Unable to load your account information. Please try again.');
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Unable to load your account information. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedAccount(text);
    toast.success('Account number copied!');
    setTimeout(() => setCopiedAccount(null), 2000);
  };

  const totalBalance = accounts.reduce((sum, acc) => sum + (acc.balance || 0), 0);
  const availableBalance = accounts.reduce((sum, acc) => sum + (acc.availableBalance || 0), 0);
  const activeAccounts = accounts.filter((a) => a.status === 'ACTIVE').length;
  const recentTransactions = transactions.slice(0, 5);

  const getTransactionTypeData = () => {
    const counts: Record<string, number> = {};
    transactions.forEach((t) => {
      counts[t.transactionType] = (counts[t.transactionType] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  };

  const getMonthlyData = () => {
    const monthly: Record<string, { income: number; expense: number }> = {};
    transactions.forEach((t) => {
      const date = new Date(t.createdAt);
      const key = `${date.toLocaleString('default', { month: 'short' })}`;
      if (!monthly[key]) monthly[key] = { income: 0, expense: 0 };
      const isIncome =
        t.transactionType === 'DEPOSIT' ||
        t.transactionType === 'CREDIT' ||
        t.transactionType === 'REFUND';
      if (isIncome) {
        monthly[key].income += t.amount;
      } else {
        monthly[key].expense += t.amount;
      }
    });
    return Object.entries(monthly)
      .map(([month, data]) => ({ month, ...data }))
      .slice(-6);
  };

  const pieData = getTransactionTypeData();
  const barData = getMonthlyData();

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-64 animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <DashboardCardSkeleton key={i} />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TableSkeleton rows={5} cols={5} />
          <TableSkeleton rows={3} cols={4} />
        </div>
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchData} />;
  }

  const displayName = customer?.fullName || user?.email?.split('@')[0] || 'User';

  return (
    <div className="space-y-6">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden bg-gradient-to-r from-primary-600 via-primary-700 to-indigo-800 rounded-3xl p-6 md:p-8 text-white shadow-xl">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-white/5 backdrop-blur-3xl rounded-l-full pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3.5 py-1.5 rounded-full text-xs font-medium text-green-300 mb-3">
              <ShieldCheck className="w-4 h-4" />
              <span>Verified Customer Portal</span>
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Welcome back, {displayName}! 👋
            </h1>
            <p className="text-primary-100 text-sm mt-1 max-w-xl">
              Manage your accounts, transfer funds securely, and track your financial transactions in real-time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/transfer"
              className="inline-flex items-center gap-2 bg-white text-primary-700 hover:bg-primary-50 font-bold px-5 py-3 rounded-xl transition-all shadow-md text-sm"
            >
              <Zap className="w-4 h-4 text-primary-600" />
              Quick Transfer
            </Link>
            <Link
              to="/accounts"
              className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold px-5 py-3 rounded-xl transition-all text-sm"
            >
              <CreditCard className="w-4 h-4" />
              View Accounts
            </Link>
          </div>
        </div>
      </div>

      {/* Primary Financial Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardCard
          title="Total Net Worth"
          value={formatCurrency(totalBalance)}
          icon={<Wallet className="w-6 h-6" />}
          change={`${accounts.length} linked account(s)`}
          changeType="positive"
        />
        <DashboardCard
          title="Available Balance"
          value={formatCurrency(availableBalance)}
          icon={<CreditCard className="w-6 h-6" />}
          change="Instant liquid balance"
          changeType="positive"
        />
        <DashboardCard
          title="Account Status"
          value={`${activeAccounts} Active`}
          icon={<Receipt className="w-6 h-6" />}
          change={activeAccounts > 0 ? 'All systems normal' : 'No active account'}
          changeType={activeAccounts > 0 ? 'positive' : 'neutral'}
        />
        <DashboardCard
          title="Transaction History"
          value={`${transactions.length} Activity Log(s)`}
          icon={<TrendingUp className="w-6 h-6" />}
          change="Updated live"
          changeType="neutral"
        />
      </div>

      {/* Action Shortcut Buttons */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Link
          to="/transfer"
          className="flex items-center gap-3.5 p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/80 hover:border-primary-400 hover:shadow-lg transition-all group"
        >
          <div className="w-11 h-11 bg-primary-50 dark:bg-primary-900/30 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
            <ArrowRight className="w-5 h-5 text-primary-600 dark:text-primary-400" />
          </div>
          <div>
            <p className="font-bold text-sm text-gray-900 dark:text-white">Send Money</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Instant transfer</p>
          </div>
        </Link>

        <button
          onClick={() => toast('Deposit cash at nearest branch or ATM.', { icon: '💰' })}
          className="flex items-center gap-3.5 p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/80 hover:border-green-400 hover:shadow-lg transition-all group text-left"
        >
          <div className="w-11 h-11 bg-green-50 dark:bg-green-900/30 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
            <ArrowDownCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
          </div>
          <div>
            <p className="font-bold text-sm text-gray-900 dark:text-white">Deposit</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Add funds</p>
          </div>
        </button>

        <button
          onClick={() => toast('Use card at nearest ATM to withdraw cash.', { icon: '🏧' })}
          className="flex items-center gap-3.5 p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/80 hover:border-amber-400 hover:shadow-lg transition-all group text-left"
        >
          <div className="w-11 h-11 bg-amber-50 dark:bg-amber-900/30 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
            <ArrowUpCircle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
          </div>
          <div>
            <p className="font-bold text-sm text-gray-900 dark:text-white">Withdraw</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Cardless cash</p>
          </div>
        </button>

        <Link
          to="/bills"
          className="flex items-center gap-3.5 p-4 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700/80 hover:border-indigo-400 hover:shadow-lg transition-all group"
        >
          <div className="w-11 h-11 bg-indigo-50 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
            <FileText className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
          </div>
          <div>
            <p className="font-bold text-sm text-gray-900 dark:text-white">Pay Bills</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">Utilities & cards</p>
          </div>
        </Link>
      </div>

      {/* Account Overview Cards Grid */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Active Accounts</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">Click account number to copy</p>
          </div>
          <Link
            to="/accounts"
            className="text-sm font-semibold text-primary-600 hover:text-primary-700 flex items-center gap-1"
          >
            Manage Accounts <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {accounts.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-gray-200 dark:border-gray-700 rounded-2xl">
            <CreditCard className="w-10 h-10 mx-auto text-gray-400 mb-2" />
            <p className="text-sm font-medium text-gray-700 dark:text-gray-300">No linked bank accounts found</p>
            <Link to="/accounts" className="btn-primary inline-flex items-center gap-2 text-xs mt-3">
              Open An Account
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {accounts.map((account) => (
              <div
                key={account.id}
                className="relative p-5 bg-gradient-to-br from-gray-50 to-gray-100/80 dark:from-gray-800/80 dark:to-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 hover:shadow-md transition-all"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-bold tracking-wider uppercase px-2.5 py-1 bg-primary-100 dark:bg-primary-900/40 text-primary-700 dark:text-primary-300 rounded-lg">
                    {account.accountType}
                  </span>
                  <StatusBadge status={account.status} />
                </div>

                <div className="flex items-center justify-between my-2">
                  <span className="font-mono text-base font-bold text-gray-900 dark:text-white tracking-wider">
                    {account.accountNumber}
                  </span>
                  <button
                    onClick={() => copyToClipboard(account.accountNumber)}
                    className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg text-gray-500 transition-colors"
                    title="Copy Account Number"
                  >
                    {copiedAccount === account.accountNumber ? (
                      <Check className="w-4 h-4 text-green-500" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>

                <div className="mt-4 pt-3 border-t border-gray-200/60 dark:border-gray-700/60 flex items-end justify-between">
                  <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Total Balance</p>
                    <p className="text-xl font-extrabold text-gray-900 dark:text-white mt-0.5">
                      {formatCurrency(account.balance)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-500 dark:text-gray-400">IFSC Code</p>
                    <p className="text-xs font-mono font-semibold text-gray-700 dark:text-gray-300">
                      {account.ifscCode}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Analytics & Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Monthly Cashflow</h2>
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2.5 py-1 rounded-lg">
              Income vs Expenses
            </span>
          </div>
          {barData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e5e7eb' }}
                />
                <Legend />
                <Bar dataKey="income" name="Income" fill="#10b981" radius={[6, 6, 0, 0]} />
                <Bar dataKey="expense" name="Expenses" fill="#ef4444" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-[280px] text-gray-400">
              <TrendingUp className="w-10 h-10 mb-2 opacity-50" />
              <p className="text-sm font-medium">No activity data available</p>
            </div>
          )}
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Transaction Types</h2>
            <span className="text-xs font-medium text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 px-2.5 py-1 rounded-lg">
              Category breakdown
            </span>
          </div>
          {pieData.length > 0 ? (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={95}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {pieData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex flex-col items-center justify-center h-[280px] text-gray-400">
              <Receipt className="w-10 h-10 mb-2 opacity-50" />
              <p className="text-sm font-medium">No category breakdown available</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Transactions List */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Recent Transactions</h2>
          <Link
            to="/transactions"
            className="text-sm font-semibold text-primary-600 hover:text-primary-700 flex items-center gap-1"
          >
            View All Transactions <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {recentTransactions.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-center py-8">No recent transactions</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-500 uppercase tracking-wider">
                  <th className="text-left py-3 px-3">Reference</th>
                  <th className="text-left py-3 px-3">Date</th>
                  <th className="text-left py-3 px-3">Type</th>
                  <th className="text-left py-3 px-3">Amount</th>
                  <th className="text-left py-3 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {recentTransactions.map((t) => (
                  <tr
                    key={t.id}
                    className="hover:bg-gray-50/80 dark:hover:bg-gray-700/50 transition-colors"
                  >
                    <td className="py-3.5 px-3 font-mono text-xs font-medium text-gray-900 dark:text-white">
                      {t.transactionReference}
                    </td>
                    <td className="py-3.5 px-3 text-gray-600 dark:text-gray-400 text-xs whitespace-nowrap">
                      {formatDateTime(t.createdAt)}
                    </td>
                    <td className="py-3.5 px-3">
                      <StatusBadge status={t.transactionType} type="transaction" />
                    </td>
                    <td
                      className={`py-3.5 px-3 font-bold text-sm ${
                        t.transactionType === 'DEPOSIT' ||
                        t.transactionType === 'CREDIT' ||
                        t.transactionType === 'REFUND'
                          ? 'text-green-600 dark:text-green-400'
                          : 'text-red-600 dark:text-red-400'
                      }`}
                    >
                      {t.transactionType === 'DEPOSIT' ||
                      t.transactionType === 'CREDIT' ||
                      t.transactionType === 'REFUND'
                        ? '+'
                        : '-'}
                      {formatCurrency(t.amount)}
                    </td>
                    <td className="py-3.5 px-3">
                      <StatusBadge status={t.status} />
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

export default CustomerDashboard;
