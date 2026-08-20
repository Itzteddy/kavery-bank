import React, { useEffect, useState, useCallback } from 'react';
import { adminService } from '../../services/adminService';
import { Customer, Account } from '../../types';
import { SearchBar } from '../../components/ui/SearchBar';
import { Pagination } from '../../components/ui/Pagination';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal } from '../../components/ui/Modal';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { TableSkeleton } from '../../components/ui/LoadingSkeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { Eye, UserX, UserCheck, Users } from 'lucide-react';
import { useDebounce } from '../../hooks/useDebounce';
import { formatCurrency, formatDateTime, formatDate } from '../../utils/formatters';
import toast from 'react-hot-toast';

export const AdminCustomers: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  const [confirmAction, setConfirmAction] = useState<{
    customer: Customer;
    action: 'block' | 'unblock';
  } | null>(null);
  const [actionLoading, setActionLoading] = useState(false);

  const debouncedSearch = useDebounce(search, 300);

  const fetchCustomers = useCallback(async (page: number, searchTerm: string) => {
    try {
      setLoading(true);
      setError(null);
      const data = await adminService.getCustomers(page, 10, searchTerm);
      setCustomers(data.content);
      setTotalPages(data.totalPages);
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to load customers');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setCurrentPage(0);
  }, [debouncedSearch]);

  useEffect(() => {
    fetchCustomers(currentPage, debouncedSearch);
  }, [currentPage, debouncedSearch, fetchCustomers]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handleViewDetails = async (customer: Customer) => {
    try {
      const fullCustomer = await adminService.getCustomerById(customer.id);
      setSelectedCustomer(fullCustomer);
      setShowDetailModal(true);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to load customer details');
    }
  };

  const handleBlockToggle = (customer: Customer) => {
    const isBlocked = customer.blocked;
    setConfirmAction({
      customer,
      action: isBlocked ? 'unblock' : 'block',
    });
  };

  const executeAction = async () => {
    if (!confirmAction) return;
    try {
      setActionLoading(true);
      if (confirmAction.action === 'block') {
        await adminService.blockCustomer(confirmAction.customer.id);
        toast.success(`Customer ${confirmAction.customer.fullName} has been blocked`);
      } else {
        await adminService.unblockCustomer(confirmAction.customer.id);
        toast.success(`Customer ${confirmAction.customer.fullName} has been unblocked`);
      }
      setConfirmAction(null);
      fetchCustomers(currentPage, debouncedSearch);
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Action failed');
    } finally {
      setActionLoading(false);
    }
  };

  if (error && customers.length === 0) {
    return <ErrorState message={error} onRetry={() => fetchCustomers(currentPage, debouncedSearch)} />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Customer Management</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">View and manage all bank customers</p>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex-1 max-w-md">
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search by name, email, or customer ID..."
          />
        </div>
      </div>

      {loading ? (
        <TableSkeleton rows={5} cols={6} />
      ) : customers.length === 0 ? (
        <EmptyState
          title="No customers found"
          description={search ? 'Try adjusting your search terms.' : 'There are no customers registered yet.'}
          icon={<Users className="w-8 h-8 text-gray-400" />}
        />
      ) : (
        <>
          <div className="card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Name</th>
                    <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Email</th>
                    <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Customer ID</th>
                    <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Mobile</th>
                    <th className="text-left py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Status</th>
                    <th className="text-right py-3 px-4 text-gray-500 dark:text-gray-400 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((customer) => (
                    <tr
                      key={customer.id}
                      className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <p className="font-medium text-gray-900 dark:text-white">{customer.fullName}</p>
                      </td>
                      <td className="py-3 px-4 text-gray-600 dark:text-gray-400">{customer.email}</td>
                      <td className="py-3 px-4 font-mono text-xs">{customer.customerId}</td>
                      <td className="py-3 px-4 text-gray-600 dark:text-gray-400">{customer.mobileNumber}</td>
                      <td className="py-3 px-4">
                        <StatusBadge status={(customer as any).blocked ? 'BLOCKED' : 'ACTIVE'} />
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleViewDetails(customer)}
                            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-blue-500"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleBlockToggle(customer)}
                            className={`p-2 rounded-lg transition-colors ${
                              (customer as any).blocked
                                ? 'hover:bg-green-50 dark:hover:bg-green-900/20 text-green-500'
                                : 'hover:bg-red-50 dark:hover:bg-red-900/20 text-red-500'
                            }`}
                            title={(customer as any).blocked ? 'Unblock' : 'Block'}
                          >
                            {(customer as any).blocked ? (
                              <UserCheck className="w-4 h-4" />
                            ) : (
                              <UserX className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </>
      )}

      <Modal
        isOpen={showDetailModal}
        onClose={() => {
          setShowDetailModal(false);
          setSelectedCustomer(null);
        }}
        title="Customer Details"
        size="lg"
      >
        {selectedCustomer && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Full Name</p>
                <p className="font-medium text-gray-900 dark:text-white">{selectedCustomer.fullName}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Email</p>
                <p className="font-medium text-gray-900 dark:text-white">{selectedCustomer.email}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Customer ID</p>
                <p className="font-mono text-sm text-gray-900 dark:text-white">{selectedCustomer.customerId}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Mobile</p>
                <p className="font-medium text-gray-900 dark:text-white">{selectedCustomer.mobileNumber}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Date of Birth</p>
                <p className="font-medium text-gray-900 dark:text-white">{formatDate(selectedCustomer.dateOfBirth)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Gender</p>
                <p className="font-medium text-gray-900 dark:text-white">{selectedCustomer.gender}</p>
              </div>
              <div className="sm:col-span-2">
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Address</p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {selectedCustomer.address}, {selectedCustomer.city}, {selectedCustomer.state} - {selectedCustomer.pincode}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">PAN Number</p>
                <p className="font-mono text-sm text-gray-900 dark:text-white">{selectedCustomer.panNumber}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Aadhaar Number</p>
                <p className="font-mono text-sm text-gray-900 dark:text-white">{selectedCustomer.aadhaarNumber}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Occupation</p>
                <p className="font-medium text-gray-900 dark:text-white">{selectedCustomer.occupation || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">Registered On</p>
                <p className="font-medium text-gray-900 dark:text-white">
                  {formatDateTime(selectedCustomer.createdAt)}
                </p>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={!!confirmAction}
        onClose={() => setConfirmAction(null)}
        onConfirm={executeAction}
        title={confirmAction?.action === 'block' ? 'Block Customer' : 'Unblock Customer'}
        message={
          confirmAction
            ? confirmAction.action === 'block'
              ? `Are you sure you want to block ${confirmAction.customer.fullName}? They will lose access to their accounts.`
              : `Are you sure you want to unblock ${confirmAction.customer.fullName}? They will regain access to their accounts.`
            : ''
        }
        confirmText={confirmAction?.action === 'block' ? 'Block' : 'Unblock'}
        loading={actionLoading}
      />
    </div>
  );
};
