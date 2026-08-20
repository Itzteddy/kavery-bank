import React, { useEffect, useState, useCallback } from 'react';
import { adminService } from '../../services/adminService';
import { Transaction, TransactionFilterRequest, PagedResponse } from '../../types';
import { SearchBar } from '../../components/ui/SearchBar';
import { Pagination } from '../../components/ui/Pagination';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { TransactionReceipt } from '../../components/ui/TransactionReceipt';
import { TableSkeleton } from '../../components/ui/LoadingSkeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { useDebounce } from '../../hooks/useDebounce';
import { Search, Filter, History, ChevronDown, ChevronUp } from 'lucide-react';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import toast from 'react-hot-toast';

type SortField = 'createdAt' | 'amount' | 'status' | 'transactionType';

const TransactionListHeader = 'KAVERY BANK Transaction Management';

export const AdminTransactions: React.FC = () => {
  const [transactions, setTransactions] = useState<PagedResponse<Transaction>>({
    content: [],
    totalElements: 0,
    totalPages: 0,
    currentPage: 0,
    size: 20,
  });
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 500);

  const [showFilters, setShowFilters] = useState(false);
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);

  const fetchTransactions = useCallback(async (page: number) => {
    setLoading(true);
    try {
      const params: TransactionFilterRequest = {
        page,
        size: 20,
        sortBy: sortField,
        sortDirection: sortDirection.toUpperCase(),
      };
      if (typeFilter) params.transactionType = typeFilter;
      if (statusFilter) params.status = statusFilter;
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      const data = await adminService.getTransactions(params);
      setTransactions(data);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to load transactions');
    } finally {
      setLoading(false);
    }
  }, [sortField, sortDirection, typeFilter, statusFilter, startDate, endDate]);

  useEffect(() => {
    fetchTransactions(currentPage);
  }, [currentPage, fetchTransactions, debouncedSearch]);

  const handlePageChange = (page: number) => setCurrentPage(page);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const currentItems = transactions.content.filter((t) => {
    if (!debouncedSearch) return true;
    const q = debouncedSearch.toLowerCase();
    return (
      t.transactionReference.toLowerCase().includes(q) ||
      (t.senderAccountNumber || '').toLowerCase().includes(q) ||
      (t.receiverAccountNumber || '').toLowerCase().includes(q) ||
      (t.description || '').toLowerCase().includes(q)
    );
  });

  const hasActiveFilters = typeFilter || statusFilter || startDate || endDate;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-primary-50 dark:bg-primary-900/20 rounded-lg flex items-center justify-center">
            <History className="w-5 h-5 text-primary-500" />
          </div>
          <div>
            <h1 className="page-title">{TransactionListHeader.replace('Transaction Management', 'Transactions')}</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">Monitor all banking transactions in the system</p>
          </div>
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="btn-secondary flex items-center gap-2"
        >
          <Filter className="w-4 h-4" />
          Filters
          {hasActiveFilters && (
            <span className="w-5 h-5 bg-primary-500 text-white rounded-full text-xs flex items-center justify-center">
              {[typeFilter, statusFilter, startDate, endDate].filter(Boolean).length}
            </span>
          )}
        </button>
      </div>

      <div className="card mb-6">
        <SearchBar value={search} onChange={setSearch} placeholder="Search by reference, account, or description..." />
      </div>

      {showFilters && (
        <div className="card mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="label">Transaction Type</label>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="input-field"
              >
                <option value="">All Types</option>
                <option value="DEPOSIT">Deposit</option>
                <option value="WITHDRAWAL">Withdrawal</option>
                <option value="TRANSFER">Transfer</option>
                <option value="BILL_PAYMENT">Bill Payment</option>
                <option value="CREDIT">Credit</option>
                <option value="DEBIT">Debit</option>
                <option value="REFUND">Refund</option>
                <option value="REVERSAL">Reversal</option>
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="input-field"
              >
                <option value="">All Statuses</option>
                <option value="PENDING">Pending</option>
                <option value="SUCCESS">Success</option>
                <option value="FAILED">Failed</option>
                <option value="REVERSED">Reversed</option>
              </select>
            </div>
            <div>
              <label className="label">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="input-field"
              />
            </div>
            <div>
              <label className="label">End Date</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="input-field"
              />
            </div>
          </div>
        </div>
      )}

      {loading ? (
        <TableSkeleton rows={8} cols={7} />
      ) : currentItems.length === 0 ? (
        <div className="card">
          <EmptyState
            title="No transactions found"
            description="There are no transactions matching your filters."
            icon={<Search className="w-8 h-8 text-gray-400" />}
          />
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700 text-left text-gray-500 dark:text-gray-400">
                  <th
                    className="px-4 py-3 font-medium cursor-pointer hover:text-primary-500 transition-colors"
                    onClick={() => handleSort('createdAt')}
                  >
                    <span className="flex items-center gap-1">
                      Date
                      {sortField === 'createdAt' && (sortDirection === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />)}
                    </span>
                  </th>
                  <th className="px-4 py-3 font-medium">Reference</th>
                  <th className="px-4 py-3 font-medium">From</th>
                  <th className="px-4 py-3 font-medium">To</th>
                  <th
                    className="px-4 py-3 font-medium cursor-pointer hover:text-primary-500 transition-colors"
                    onClick={() => handleSort('amount')}
                  >
                    <span className="flex items-center gap-1">
                      Amount
                      {sortField === 'amount' && (sortDirection === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />)}
                    </span>
                  </th>
                  <th className="px-4 py-3 font-medium">Type</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody>
                {currentItems.map((t) => (
                  <tr
                    key={t.id}
                    onClick={() => setSelectedTransaction(t)}
                    className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-3 whitespace-nowrap text-gray-600 dark:text-gray-300">{formatDateTime(t.createdAt)}</td>
                    <td className="px-4 py-3 font-mono text-xs text-primary-500">{t.transactionReference}</td>
                    <td className="px-4 py-3 font-mono text-xs">{t.senderAccountNumber || '—'}</td>
                    <td className="px-4 py-3 font-mono text-xs">{t.receiverAccountNumber || '—'}</td>
                    <td className="px-4 py-3 font-medium">{formatCurrency(t.amount)}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={t.transactionType} type="transaction" />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={t.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            currentPage={transactions.currentPage}
            totalPages={Math.max(transactions.totalPages, 1)}
            onPageChange={handlePageChange}
          />
        </div>
      )}

      <Modal
        isOpen={!!selectedTransaction}
        onClose={() => setSelectedTransaction(null)}
        title="Transaction Details"
        size="lg"
      >
        {selectedTransaction && (
          <TransactionReceipt transaction={selectedTransaction} onClose={() => setSelectedTransaction(null)} />
        )}
      </Modal>
    </div>
  );
};