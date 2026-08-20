import React, { useEffect, useState, useCallback } from 'react';
import { accountService } from '../../services/accountService';
import { transactionService } from '../../services/transactionService';
import { Account, TransferResponse } from '../../types';
import { FormInput, TextAreaInput, SelectInput } from '../../components/ui/FormInput';
import { ConfirmDialog } from '../../components/ui/ConfirmDialog';
import { TransactionReceipt } from '../../components/ui/TransactionReceipt';
import { DashboardCardSkeleton } from '../../components/ui/LoadingSkeleton';
import { EmptyState } from '../../components/ui/EmptyState';
import { ErrorState } from '../../components/ui/ErrorState';
import { formatCurrency } from '../../utils/formatters';
import { Send, ArrowRight, Wallet } from 'lucide-react';
import toast from 'react-hot-toast';

const TransferPage: React.FC = () => {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [senderAccountId, setSenderAccountId] = useState('');
  const [receiverAccountNumber, setReceiverAccountNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<TransferResponse | null>(null);

  const fetchAccounts = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await accountService.getAccounts(0, 50);
      const list = Array.isArray(data) ? data : (data as any)?.content || [];
      const activeAccounts = list.filter((a: Account) => a.status === 'ACTIVE');
      setAccounts(activeAccounts);
      if (activeAccounts.length === 1) {
        setSenderAccountId(String(activeAccounts[0].id));
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || err?.message || 'Failed to load accounts');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  const selectedAccount = accounts.find((a) => a.id === Number(senderAccountId));
  const parsedAmount = parseFloat(amount) || 0;

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!senderAccountId) {
      newErrors.senderAccountId = 'Please select a sender account';
    }
    if (!receiverAccountNumber.trim()) {
      newErrors.receiverAccountNumber = 'Receiver account number is required';
    } else if (receiverAccountNumber.trim().length < 8) {
      newErrors.receiverAccountNumber = 'Invalid account number';
    }
    if (!amount || parsedAmount <= 0) {
      newErrors.amount = 'Please enter a valid amount';
    } else if (selectedAccount && parsedAmount > selectedAccount.availableBalance) {
      newErrors.amount = 'Insufficient balance';
    } else if (selectedAccount && parsedAmount > 1000000) {
      newErrors.amount = 'Maximum transfer limit is ₹10,00,000';
    }
    if (senderAccountId && receiverAccountNumber.trim() && senderAccountId === receiverAccountNumber.trim()) {
      newErrors.receiverAccountNumber = 'Cannot transfer to the same account';
    }
    if (description.length > 200) {
      newErrors.description = 'Description must be under 200 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      setShowConfirm(true);
    }
  };

  const handleConfirmTransfer = async () => {
    setSubmitting(true);
    try {
      const response = await transactionService.transfer({
        senderAccountId: Number(senderAccountId),
        receiverAccountNumber: receiverAccountNumber.trim(),
        amount: parsedAmount,
        description: description.trim() || 'Fund transfer',
      });
      setReceipt(response);
      setShowConfirm(false);
      toast.success('Transfer completed successfully!');
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        'Transfer failed. Please try again.';
      toast.error(msg);
      setShowConfirm(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setReceipt(null);
    setSenderAccountId('');
    setReceiverAccountNumber('');
    setAmount('');
    setDescription('');
    setErrors({});
    fetchAccounts();
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-48 animate-pulse" />
        {[...Array(3)].map((_, i) => (
          <DashboardCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  if (error) {
    return <ErrorState message={error} onRetry={fetchAccounts} />;
  }

  if (accounts.length === 0 && !loading) {
    return (
      <EmptyState
        title="No Active Accounts"
        description="You need an active account to make transfers. Please contact support."
        icon={<Wallet className="w-8 h-8 text-gray-400" />}
      />
    );
  }

  if (receipt) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Transfer Successful</h1>
        <TransactionReceipt transaction={receipt as any} onClose={handleReset} />
        <div className="flex justify-center">
          <button onClick={handleReset} className="btn-primary flex items-center gap-2">
            <Send className="w-4 h-4" /> Make Another Transfer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Transfer Money</h1>

      <form onSubmit={handleSubmit} className="card space-y-4">
        <SelectInput
          label="From Account"
          value={senderAccountId}
          onChange={(e) => {
            setSenderAccountId(e.target.value);
            setErrors((prev) => ({ ...prev, senderAccountId: '' }));
          }}
          error={errors.senderAccountId}
          options={[
            { value: '', label: 'Select sender account' },
            ...accounts.map((a) => ({
              value: String(a.id),
              label: `${a.accountNumber} (${a.accountType}) - ${formatCurrency(a.availableBalance)}`,
            })),
          ]}
        />

        {selectedAccount && (
          <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-500 dark:text-gray-400">Available Balance</span>
              <span className="font-medium text-gray-900 dark:text-white">
                {formatCurrency(selectedAccount.availableBalance)}
              </span>
            </div>
          </div>
        )}

        <FormInput
          label="Receiver Account Number"
          value={receiverAccountNumber}
          onChange={(e) => {
            setReceiverAccountNumber(e.target.value);
            setErrors((prev) => ({ ...prev, receiverAccountNumber: '' }));
          }}
          error={errors.receiverAccountNumber}
          placeholder="Enter receiver's account number"
        />

        <FormInput
          label="Amount (₹)"
          type="number"
          value={amount}
          onChange={(e) => {
            setAmount(e.target.value);
            setErrors((prev) => ({ ...prev, amount: '' }));
          }}
          error={errors.amount}
          placeholder="0.00"
          min="1"
          step="0.01"
        />

        <TextAreaInput
          label="Description (Optional)"
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            setErrors((prev) => ({ ...prev, description: '' }));
          }}
          error={errors.description}
          placeholder="Add a note for this transfer..."
          maxLength={200}
        />

        {senderAccountId && receiverAccountNumber.trim() && parsedAmount > 0 && (
          <div className="bg-primary-50 dark:bg-primary-900/10 border border-primary-200 dark:border-primary-800 rounded-lg p-4">
            <h3 className="text-sm font-semibold text-primary-700 dark:text-primary-300 mb-3">
              Transfer Summary
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">From</span>
                <span className="font-medium text-gray-900 dark:text-white font-mono">
                  {selectedAccount?.accountNumber}
                </span>
              </div>
              <div className="flex justify-center">
                <ArrowRight className="w-4 h-4 text-primary-400" />
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">To</span>
                <span className="font-medium text-gray-900 dark:text-white font-mono">
                  {receiverAccountNumber.trim()}
                </span>
              </div>
              <div className="flex justify-between border-t border-primary-200 dark:border-primary-800 pt-2 mt-2">
                <span className="text-gray-600 dark:text-gray-400">Amount</span>
                <span className="font-bold text-gray-900 dark:text-white">
                  {formatCurrency(parsedAmount)}
                </span>
              </div>
              {description.trim() && (
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">Note</span>
                  <span className="text-gray-700 dark:text-gray-300">{description.trim()}</span>
                </div>
              )}
            </div>
          </div>
        )}

        <button
          type="submit"
          className="btn-primary w-full flex items-center justify-center gap-2"
        >
          <Send className="w-4 h-4" /> Proceed to Transfer
        </button>
      </form>

      <ConfirmDialog
        isOpen={showConfirm}
        onClose={() => setShowConfirm(false)}
        onConfirm={handleConfirmTransfer}
        title="Confirm Transfer"
        message={`You are about to transfer ${formatCurrency(parsedAmount)} from ${selectedAccount?.accountNumber || ''} to ${receiverAccountNumber.trim()}. This action cannot be undone.`}
        confirmText="Transfer Now"
        loading={submitting}
      />
    </div>
  );
};

export default TransferPage;
