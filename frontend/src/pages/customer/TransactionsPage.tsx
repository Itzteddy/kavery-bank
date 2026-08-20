import React, { useEffect, useState, useCallback, useRef } from 'react';
import { accountService } from '../../services/accountService';
import { transactionService } from '../../services/transactionService';
import { Account, Transaction, TransactionFilterRequest } from '../../types';
import { SearchBar } from '../../components/ui/SearchBar';
import { Pagination } from '../../components/ui/Pagination';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { TransactionReceipt } from '../../components/ui/TransactionReceipt';
import { TableSkeleton } from '../../components/ui/LoadingSkeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { SelectInput, FormInput } from '../../components/ui/FormInput';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import {
  Filter,
  X,
  ChevronUp,
  ChevronDown,
  ArrowUpDown,
  Receipt,
} from 'lucide-react';
import toast from 'react-hot-toast';

type SortField = 'createdAt' | 'amount' | 'transactionType' | 'status';

const TransactionsPage: React.FC = () => {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalElements, setTotalElements] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [page, setPage] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);

  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterStartDate, setFilterStartDate] = useState('');
  const [filterEndDate, setFilterEndDate] = useState('');
  const [filterMinAmount, setFilterMinAmount] = useState('');
  const [filterMaxAmount, setFilterMaxAmount] = useState('');
  const [filterAccountId, setFilterAccountId] = useState('');
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchAccounts = useCallback(async () => {
    try {
      const data = await accountService.getAccounts(0, 50);
      setAccounts(Array.isArray(data) ? data : (data as any)?.content || []);
    } catch {
      // silently fail
    }
  }, []);

  const fetchTransactions = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const params: TransactionFilterRequest = {
        page,
        size: 10,
        sortBy: sortField,
        sortDirection: sortDirection,
      };
      if (filterType) params.transactionType = filterType;
      if (filterStatus) params.status = filterStatus;
      if (filterStartDate) params.startDate = filterStartDate;
      if (filterEndDate) params.endDate = filterEndDate;
      if (filterMinAmount) params.minAmount = parseFloat(filterMinAmount);
      if (filterMaxAmount) params.maxAmount = parseFloat(filterMaxAmount);
      if (filterAccountId) params.accountId = Number(filterAccountId);

      const data = await transactionService.getTransactions(params);
      setTransactions(data.content);
      setTotalElements(data.totalElements);
      setTotalPages(data.totalPages);
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to load transactions');
    } finally {
      setLoading(false);
    }
  }, [
    page,
    filterType,
    filterStatus,
    filterStartDate,
    filterEndDate,
    filterMinAmount,
    filterMaxAmount,
    filterAccountId,
    sortField,
    sortDirection,
  ]);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const handleSearch = (value: string) => {
    setSearchQuery(value);
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
    searchTimeoutRef.current = setTimeout(() => {
      setPage(0);
    }, 300);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
    setPage(0);
  };

  const clearFilters = () => {
    setFilterType('');
    setFilterStatus('');
    setFilterStartDate('');
    setFilterEndDate('');
    setFilterMinAmount('');
    setFilterMaxAmount('');
    setFilterAccountId('');
    setPage(0);
  };

  const hasActiveFilters =
    filterType || filterStatus || filterStartDate || filterEndDate || filterMinAmount || filterMaxAmount || filterAccountId;

  const filteredTransactions = searchQuery
    ? transactions.filter(
        (t) =>
          t.transactionReference.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.senderAccountNumber?.includes(searchQuery) ||
          t.receiverAccountNumber?.includes(searchQuery)
      )
    : transactions;

  const SortIcon: React.FC<{ field: SortField }> = ({ field }) => {
    if (sortField !== field)
      return <ArrowUpDown className="w-3 h-3 text-gray-400 inline ml-1" />;
    return sortDirection === 'asc' ? (
      <ChevronUp className="w-3 h-3 text-primary-500 inline ml-1" />
    ) : (
      <ChevronDown className="w-3 h-3 text-primary-500 inline ml-1" />
    );
  };

  if (loading && transactions.length === 0) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-48 animate-pulse" />
        <TableSkeleton rows={8} cols={6} />
      </div>
    );
  }

  if (error && transactions.length === 0) {
    return <ErrorState message={error} onRetry={fetchTransactions} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Transactions</h1>
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500 dark:text-gray-400">
            {totalElements} transaction(s)
          </span>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="flex-1">
          <SearchBar value={searchQuery} onChange={handleSearch} placeholder="Search by reference, account, or description..." />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
            showFilters || hasActiveFilters
              ? 'bg-primary-50 border-primary-300 text-primary-600 dark:bg-primary-900/20 dark:border-primary-700'
              : 'border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800'
          }`}
        >
          <Filter className="w-4 h-4" />
          <span className="text-sm font-medium">Filters</span>
          {hasActiveFilters && (
            <span className="w-5 h-5 bg-primary-500 text-white rounded-full text-xs flex items-center justify-center">
              {[filterType, filterStatus, filterStartDate, filterEndDate, filterMinAmount, filterMaxAmount, filterAccountId].filter(Boolean).length}
            </span>
          )}
        </button>
      </div>

      {showFilters && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-900 dark:text-white">Filter Transactions</h3>
            {hasActiveFilters && (
              <button
                onClick={clearFilters}
                className="text-sm text-red-500 hover:text-red-600 flex items-center gap-1"
              >
                <X className="w-3 h-3" /> Clear All
              </button>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <SelectInput
              label="Transaction Type"
              value={filterType}
              onChange={(e) => {
                setFilterType(e.target.value);
                setPage(0);
              }}
              options={[
                { value: '', label: 'All Types' },
                { value: 'TRANSFER', label: 'Transfer' },
                { value: 'DEPOSIT', label: 'Deposit' },
                { value: 'WITHDRAWAL', label: 'Withdrawal' },
                { value: 'CREDIT', label: 'Credit' },
                { value: 'DEBIT', label: 'Debit' },
                { value: 'BILL_PAYMENT', label: 'Bill Payment' },
                { value: 'REFUND', label: 'Refund' },
              ]}
            />
            <SelectInput
              label="Status"
              value={filterStatus}
              onChange={(e) => {
                setFilterStatus(e.target.value);
                setPage(0);
              }}
              options={[
                { value: '', label: 'All Statuses' },
                { value: 'SUCCESS', label: 'Success' },
                { value: 'PENDING', label: 'Pending' },
                { value: 'FAILED', label: 'Failed' },
                { value: 'REVERSED', label: 'Reversed' },
              ]}
            />
            <SelectInput
              label="Account"
              value={filterAccountId}
              onChange={(e) => {
                setFilterAccountId(e.target.value);
                setPage(0);
              }}
              options={[
                { value: '', label: 'All Accounts' },
                ...accounts.map((a) => ({
                  value: String(a.id),
                  label: a.accountNumber,
                })),
              ]}
            />
            <FormInput
              label="Min Amount (₹)"
              type="number"
              value={filterMinAmount}
              onChange={(e) => setFilterMinAmount(e.target.value)}
              placeholder="0"
              min="0"
            />
            <FormInput
              label="Max Amount (₹)"
              type="number"
              value={filterMaxAmount}
              onChange={(e) => setFilterMaxAmount(e.target.value)}
              placeholder="No limit"
              min="0"
            />
            <FormInput
              label="Start Date"
              type="date"
              value={filterStartDate}
              onChange={(e) => setFilterStartDate(e.target.value)}
            />
            <FormInput
              label="End Date"
              type="date"
              value={filterEndDate}
              onChange={(e) => setFilterEndDate(e.target.value)}
            />
          </div>
        </div>
      )}

      {loading ? (
        <TableSkeleton rows={8} cols={6} />
      ) : filteredTransactions.length === 0 ? (
        <EmptyState
          title="No Transactions Found"
          description={
            searchQuery || hasActiveFilters
              ? 'Try adjusting your search or filters.'
              : 'You have not made any transactions yet.'
          }
          icon={<Receipt className="w-8 h-8 text-gray-400" />}
        />
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
                  <th
                    className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400 cursor-pointer hover:text-gray-700 dark:hover:text-gray-300 select-none"
                    onClick={() => handleSort('createdAt')}
                  >
                    Date <SortIcon field="createdAt" />
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">
                    Reference
                  </th>
                  <th
                    className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400 cursor-pointer hover:text-gray-700 dark:hover:text-gray-300 select-none"
                    onClick={() => handleSort('transactionType')}
                  >
                    Type <SortIcon field="transactionType" />
                  </th>
                  <th
                    className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400 cursor-pointer hover:text-gray-700 dark:hover:text-gray-300 select-none"
                    onClick={() => handleSort('amount')}
                  >
                    Amount <SortIcon field="amount" />
                  </th>
                  <th
                    className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400 cursor-pointer hover:text-gray-700 dark:hover:text-gray-300 select-none"
                    onClick={() => handleSort('status')}
                  >
                    Status <SortIcon field="status" />
                  </th>
                  <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">
                    Description
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.map((t) => (
                  <tr
                    key={t.id}
                    className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer"
                    onClick={() => setSelectedTransaction(t)}
                  >
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-400 whitespace-nowrap">
                      {formatDateTime(t.createdAt)}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs">{t.transactionReference}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={t.transactionType} type="transaction" />
                    </td>
                    <td
                      className={`py-3 px-4 font-medium whitespace-nowrap ${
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
                    <td className="py-3 px-4">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="py-3 px-4 text-gray-600 dark:text-gray-400 max-w-[200px] truncate">
                      {t.description || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4">
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        </div>
      )}

      <Modal
        isOpen={!!selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
        title="Transaction Details"
        size="sm"
      >
        {selectedTransaction && (
          <TransactionReceipt
            transaction={selectedTransaction}
            onClose={() => setSelectedTransaction(null)}
          />
        )}
      </Modal>
    </div>
  );
};

export default TransactionsPage;
