import React, { useEffect, useState, useCallback } from 'react';
import { adminService } from '../../services/adminService';
import { Account } from '../../types';
import { SearchBar } from '../../components/ui/SearchBar';
import { Pagination } from '../../components/ui/Pagination';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { TableSkeleton } from '../../components/ui/LoadingSkeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { AdminCreditModal } from '../../components/admin/AdminCreditModal';
import { Eye, Ban, CheckCircle, CreditCard, Send } from 'lucide-react';
import { useDebounce } from '../../hooks/useDebounce';
import { formatCurrency, formatDateTime, formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

const AdminAccountsPage: React.FC = () => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedAccount, setSelectedAccount] = useState<Account | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const [blockTarget, setBlockTarget] = useState<Account | null>(null);
  const [showBlockDialog, setShowBlockDialog] = useState(false);
  const [blockLoading, setBlockLoading] = useState(false);

  const [creditAccountTarget, setCreditAccountTarget] = useState<string>('');
  const [showCreditModal, setShowCreditModal] = useState(false);

  const debouncedSearch = useDebounce(search, 300);

  const fetchAccounts = useCallback(async (page: number, searchTerm: string) => {
    try {
      setLoading(true);
      setError(null);
      const data = await adminService.getAccounts(page, 10, searchTerm);
      setAccounts(data.content);
      setTotalPages(data.totalPages);
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to load accounts');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setCurrentPage(0);
  }, [debouncedSearch]);

  useEffect(() => {
    fetchAccounts(currentPage, debouncedSearch);
  }, [currentPage, debouncedSearch, fetchAccounts]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleViewDetails = (account: Account) => {
    setSelectedAccount(account);
    setShowDetailModal(true);
  };

  const handleCreditMoney = (accountNumber: string = '') => {
    setCreditAccountTarget(accountNumber);
    setShowCreditModal(true);
  };

  const handleBlockToggle = (account: Account) => {
    setBlockTarget(account);
    setShowBlockDialog(true);
  };

  const handleConfirmBlock = async () => {
    if (!blockTarget) return;
    try {
      setBlockLoading(true);
      const isBlocked = blockTarget.status === 'BLOCKED';
      if (isBlocked) {
        await adminService.unblockAccount(blockTarget.id);
        toast.success(`Account ${blockTarget.accountNumber} has been unblocked`);
      } else {
        await adminService.blockAccount(blockTarget.id);
        toast.success(`Account ${blockTarget.accountNumber} has been blocked`);
      }
      setShowBlockDialog(false);
      setBlockTarget(null);
      fetchAccounts(currentPage, debouncedSearch);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Action failed');
    } finally {
      setBlockLoading(false);
    }
  };

  if (error && accounts.length === 0) {
    return <ErrorState message={error} onRetry={() => fetchAccounts(currentPage, debouncedSearch)} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Account Management</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">View and manage all customer accounts</p>
        </div>

        <button
          onClick={() => handleCreditMoney()}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl shadow-md transition-all text-sm"
        >
          <Send className="w-4 h-4" />
          Credit Customer Account
        </button>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex-1 max-w-md">
          <SearchBar value={search} onChange={setSearch} placeholder="Search by account number, customer name, or IFSC..." />
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={5} cols={7} />
      ) : accounts.length === 0 ? (
        <EmptyState
          title="No accounts found"
          description={search ? 'Try adjusting your search criteria.' : 'No accounts exist yet.'}
          icon={<CreditCard className="w-8 h-8 text-gray-400" />}
        />
      ) : (
        <>
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50">
                    <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Account Number</th>
                    <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Customer</th>
                    <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Type</th>
                    <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Balance</th>
                    <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Status</th>
                    <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">IFSC</th>
                    <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {accounts.map((account) => (
                    <tr
                      key={account.id}
                      className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                    >
                      <td className="py-3 px-4 font-mono text-xs font-medium text-gray-900 dark:text-white">
                        {account.accountNumber}
                      </td>
                      <td className="py-3 px-4 text-gray-600 dark:text-gray-400">{account.customerName}</td>
                      <td className="py-3 px-4">
                        <StatusBadge status={account.accountType} type="transaction" />
                      </td>
                      <td className="py-3 px-4 font-medium text-gray-900 dark:text-white">
                        {formatCurrency(account.balance)}
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={account.status} />
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-gray-600 dark:text-gray-400">
                        {account.ifscCode}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleCreditMoney(account.accountNumber)}
                            className="p-1.5 hover:bg-green-50 dark:hover:bg-green-900/20 text-green-600 rounded-lg transition-colors"
                            title="Send Money / Credit Account"
                          >
                            <Send className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleViewDetails(account)}
                            className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-blue-500"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {account.status !== 'CLOSED' && (
                            <button
                              onClick={() => handleBlockToggle(account)}
                              className={`p-1.5 rounded-lg transition-colors ${
                                account.status === 'BLOCKED'
                                  ? 'hover:bg-green-50 dark:hover:bg-green-900/20 text-green-500'
                                  : 'hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500'
                              }`}
                              title={account.status === 'BLOCKED' ? 'Unblock' : 'Block'}
                            >
                              {account.status === 'BLOCKED' ? (
                                <CheckCircle className="w-4 h-4" />
                              ) : (
                                <Ban className="w-4 h-4" />
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={handlePageChange} />
        </>
      )}

      <Modal
        isOpen={showDetailModal}
        onClose={() => {
          setShowDetailModal(false);
          setSelectedAccount(null);
        }}
        title="Account Details"
        size="lg"
      >
        {selectedAccount && (
          <div className="space-y-6">
            <div className="bg-gray-50 dark:bg-gray-900/50 rounded-xl p-4 text-center">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Account Number</p>
              <p className="font-mono text-xl font-bold text-gray-900 dark:text-white">{selectedAccount.accountNumber}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Account Holder</p>
                <p className="font-medium text-gray-900 dark:text-white">{selectedAccount.customerName}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Account Type</p>
                <StatusBadge status={selectedAccount.accountType} type="transaction" />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Balance</p>
                <p className="text-xl font-bold text-gray-900 dark:text-white">{formatCurrency(selectedAccount.balance)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Available Balance</p>
                <p className="text-xl font-bold text-green-600">{formatCurrency(selectedAccount.availableBalance)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Status</p>
                <StatusBadge status={selectedAccount.status} />
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">IFSC Code</p>
                <p className="font-mono text-sm font-medium text-gray-900 dark:text-white">{selectedAccount.ifscCode}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Branch</p>
                <p className="font-medium text-gray-900 dark:text-white">{selectedAccount.branchName}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Opened Date</p>
                <p className="font-medium text-gray-900 dark:text-white">{formatDate(selectedAccount.openedDate)}</p>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100 dark:border-gray-800 flex justify-end">
              <button
                onClick={() => {
                  setShowDetailModal(false);
                  handleCreditMoney(selectedAccount.accountNumber);
                }}
                className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl text-xs flex items-center gap-2"
              >
                <Send className="w-4 h-4" />
                Credit Funds to This Account
              </button>
            </div>
          </div>
        )}
      </Modal>

      <AdminCreditModal
        isOpen={showCreditModal}
        onClose={() => {
          setShowCreditModal(false);
          setCreditAccountTarget('');
        }}
        defaultAccountNumber={creditAccountTarget}
        onSuccess={() => fetchAccounts(currentPage, debouncedSearch)}
      />

      <ConfirmDialog
        isOpen={showBlockDialog}
        onClose={() => {
          setShowBlockDialog(false);
          setBlockTarget(null);
        }}
        onConfirm={handleConfirmBlock}
        title={blockTarget?.status === 'BLOCKED' ? 'Unblock Account' : 'Block Account'}
        message={
          blockTarget?.status === 'BLOCKED'
            ? `Are you sure you want to unblock account ${blockTarget?.accountNumber}? The customer will regain access.`
            : `Are you sure you want to block account ${blockTarget?.accountNumber}? All transactions will be frozen.`
        }
        confirmText={blockTarget?.status === 'BLOCKED' ? 'Unblock' : 'Block'}
        loading={blockLoading}
      />
    </div>
  );
};

export const AdminAccounts = AdminAccountsPage;
