import React, { useEffect, useState, useCallback } from 'react';
import { accountService } from '../../services/accountService';
import { billService } from '../../services/billService';
import { Account, Transaction } from '../../types';
import { FormInput, SelectInput } from '../../components/ui/FormInput';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { TableSkeleton } from '../../components/ui/LoadingSkeleton';
import { formatCurrency, formatDateTime } from '../../utils/formatters';
import { Receipt, Zap, Droplets, Wifi, Smartphone, Tv, Shield, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';

const BILL_CATEGORIES = [
  { value: 'ELECTRICITY', label: 'Electricity', icon: Zap },
  { value: 'WATER', label: 'Water', icon: Droplets },
  { value: 'INTERNET', label: 'Internet', icon: Wifi },
  { value: 'MOBILE_RECHARGE', label: 'Mobile Recharge', icon: Smartphone },
  { value: 'DTH', label: 'DTH', icon: Tv },
  { value: 'INSURANCE', label: 'Insurance', icon: Shield },
  { value: 'CREDIT_CARD', label: 'Credit Card', icon: CreditCard },
];

interface BillForm {
  accountNumber: string;
  category: string;
  provider: string;
  consumerNumber: string;
  amount: string;
  description: string;
}

const emptyForm: BillForm = {
  accountNumber: '',
  category: '',
  provider: '',
  consumerNumber: '',
  amount: '',
  description: '',
};

const BillPaymentsPage: React.FC = () => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState<BillForm>(emptyForm);
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [showConfirm, setShowConfirm] = useState(false);

  const fetchAccounts = useCallback(async () => {
    try {
      const data = await accountService.getAccounts(0, 50);
      const list = Array.isArray(data) ? data : (data as any)?.content || [];
      setAccounts(list.filter((a: Account) => a.status === 'ACTIVE'));
    } catch {
      // silently fail
    }
  }, []);

  const fetchPayments = useCallback(async () => {
    try {
      const data = await billService.getBillPayments();
      const list = Array.isArray(data) ? data : (data as any)?.content || [];
      setTransactions(list);
    } catch {
      setTransactions([]);
    }
  }, []);

  useEffect(() => {
    const init = async () => {
      try {
        setLoading(true);
        await fetchAccounts();
      } catch (err: any) {
        setError(err?.response?.data?.message || err?.message || 'Failed to load data');
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [fetchAccounts]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const handleFormChange = (field: keyof BillForm, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (formErrors[field]) {
      setFormErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const validate = (): boolean => {
    const errors: Record<string, string> = {};
    if (!form.accountNumber) errors.accountNumber = 'Please select an account';
    if (!form.category) errors.category = 'Please select a category';
    if (!form.provider.trim()) errors.provider = 'Provider name is required';
    if (!form.consumerNumber.trim()) errors.consumerNumber = 'Consumer number is required';
    if (!form.amount) errors.amount = 'Amount is required';
    else if (parseFloat(form.amount) <= 0) errors.amount = 'Amount must be greater than 0';
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handlePayClick = () => {
    if (!validate()) return;
    setShowConfirm(true);
  };

  const handleConfirmPayment = async () => {
    try {
      setSubmitting(true);
      const selectedAccount = accounts.find((a) => a.accountNumber === form.accountNumber);
      const categoryLabel = BILL_CATEGORIES.find((c) => c.value === form.category)?.label || form.category;

      await billService.processBillPayment({
        accountNumber: form.accountNumber,
        category: form.category,
        provider: form.provider,
        consumerNumber: form.consumerNumber,
        amount: parseFloat(form.amount),
        description: `${categoryLabel} payment to ${form.provider} - ${form.consumerNumber}`,
      });

      toast.success(`₹${parseFloat(form.amount).toLocaleString('en-IN')} paid to ${form.provider}`);
      setShowConfirm(false);
      setForm(emptyForm);
      setFormErrors({});
      fetchPayments();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || err?.message || 'Payment failed');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedCategory = BILL_CATEGORIES.find((c) => c.value === form.category);
  const CategoryIcon = selectedCategory?.icon || Receipt;

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-48 animate-pulse" />
        <div className="card h-64 animate-pulse" />
        <TableSkeleton rows={5} cols={6} />
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchAccounts} />;
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Bill Payments</h1>

      <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 bg-primary-50 dark:bg-primary-900/20 rounded-lg flex items-center justify-center text-primary-600">
            <CategoryIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Pay a Bill</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">Select category and enter payment details</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <SelectInput
            label="Bill Category"
            value={form.category}
            onChange={(e) => handleFormChange('category', e.target.value)}
            options={[
              { value: '', label: 'Select Category' },
              ...BILL_CATEGORIES.map((c) => ({ value: c.value, label: c.label })),
            ]}
            error={formErrors.category}
          />
          <FormInput
            label="Provider"
            value={form.provider}
            onChange={(e) => handleFormChange('provider', e.target.value)}
            placeholder="e.g. BSES, Airtel, Jio"
            error={formErrors.provider}
          />
          <FormInput
            label="Consumer Number"
            value={form.consumerNumber}
            onChange={(e) => handleFormChange('consumerNumber', e.target.value)}
            placeholder="Account/Consumer ID"
            error={formErrors.consumerNumber}
          />
          <FormInput
            label="Amount (₹)"
            type="number"
            value={form.amount}
            onChange={(e) => handleFormChange('amount', e.target.value)}
            placeholder="0.00"
            min="1"
            error={formErrors.amount}
          />
          <SelectInput
            label="Pay From Account"
            value={form.accountNumber}
            onChange={(e) => handleFormChange('accountNumber', e.target.value)}
            options={[
              { value: '', label: 'Select Account' },
              ...accounts.map((a) => ({
                value: a.accountNumber,
                label: `${a.accountNumber} (${a.accountType}) - ${formatCurrency(a.availableBalance)}`,
              })),
            ]}
            error={formErrors.accountNumber}
          />
          <FormInput
            label="Description (Optional)"
            value={form.description}
            onChange={(e) => handleFormChange('description', e.target.value)}
            placeholder="Payment note"
          />
        </div>

        <div className="flex justify-end mt-4">
          <button onClick={handlePayClick} className="btn-primary flex items-center gap-2">
            <Receipt className="w-4 h-4" />
            Pay Now
          </button>
        </div>
      </div>

      <div>
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Recent Payments</h2>
        {transactions.length === 0 ? (
          <EmptyState
            title="No Payments Found"
            description="No bill payments have been made yet."
            icon={<Receipt className="w-8 h-8 text-gray-400" />}
          />
        ) : (
          <div className="card overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
                    <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Date</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Reference</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Type</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Amount</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Status</th>
                    <th className="text-left py-3 px-4 font-medium text-gray-500 dark:text-gray-400">Description</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((t) => (
                    <tr
                      key={t.id}
                      className="border-b border-gray-100 dark:border-gray-800 last:border-0 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                    >
                      <td className="py-3 px-4 text-gray-600 dark:text-gray-400 whitespace-nowrap">
                        {formatDateTime(t.createdAt)}
                      </td>
                      <td className="py-3 px-4 font-mono text-xs">{t.transactionReference}</td>
                      <td className="py-3 px-4">
                        <StatusBadge status={t.transactionType} type="transaction" />
                      </td>
                      <td className="py-3 px-4 font-medium text-red-600 dark:text-red-400 whitespace-nowrap">
                        -{formatCurrency(t.amount)}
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
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleConfirmPayment}
        title="Confirm Bill Payment"
        message={`Pay ${formatCurrency(parseFloat(form.amount || '0'))} from ${form.accountNumber} to ${form.provider}? Consumer: ${form.consumerNumber}`}
        confirmText="Confirm Payment"
        loading={submitting}
      />
    </div>
  );
};

export default BillPaymentsPage;
