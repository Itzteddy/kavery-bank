import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { FormInput } from '../ui/FormInput';
import { adminService } from '../../services/adminService';
import { CreditCard, DollarSign, Send, FileText } from 'lucide-react';
import toast from 'react-hot-toast';

interface AdminCreditModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultAccountNumber?: string;
  onSuccess?: () => void;
}

export const AdminCreditModal: React.FC<AdminCreditModalProps> = ({
  isOpen,
  onClose,
  defaultAccountNumber = '',
  onSuccess,
}) => {
  const [accountNumber, setAccountNumber] = useState(defaultAccountNumber);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('Admin Direct Credit');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (defaultAccountNumber) {
      setAccountNumber(defaultAccountNumber);
    }
  }, [defaultAccountNumber]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (!accountNumber.trim()) {
      toast.error('Please enter a target account number');
      return;
    }
    if (isNaN(numAmount) || numAmount <= 0) {
      toast.error('Please enter a valid deposit amount greater than 0');
      return;
    }

    try {
      setLoading(true);
      await adminService.depositToAccount({
        accountNumber: accountNumber.trim(),
        amount: numAmount,
        description: description.trim() || 'Admin Direct Credit',
      });
      toast.success(`Successfully credited ₹${numAmount.toLocaleString()} to account ${accountNumber.trim()}`);
      setAccountNumber('');
      setAmount('');
      setDescription('Admin Direct Credit');
      onClose();
      if (onSuccess) onSuccess();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to credit customer account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Credit Funds to Customer Account" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormInput
          label="Customer Account Number"
          type="text"
          icon={<CreditCard className="w-4 h-4 text-gray-400" />}
          value={accountNumber}
          onChange={(e) => setAccountNumber(e.target.value)}
          placeholder="e.g. 1000000001"
          required
        />

        <FormInput
          label="Deposit Amount (₹)"
          type="number"
          step="0.01"
          min="1"
          icon={<DollarSign className="w-4 h-4 text-gray-400" />}
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          placeholder="e.g. 5000"
          required
        />

        <FormInput
          label="Description / Remark"
          type="text"
          icon={<FileText className="w-4 h-4 text-gray-400" />}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="e.g. Branch Cash Deposit / Reward Credit"
        />

        <div className="pt-4 flex justify-end gap-3 border-t border-gray-100 dark:border-gray-700">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2.5 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 text-gray-700 dark:text-gray-300 rounded-xl text-sm font-semibold transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl text-sm transition-all shadow-md inline-flex items-center gap-2"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
            ) : (
              <>
                <Send className="w-4 h-4" />
                Credit Funds
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
};
