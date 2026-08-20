import React from 'react';
import { Transaction } from '../../types';
import { formatCurrency, formatDateTime, getStatusColor, getTransactionTypeColor } from '../../utils/formatters';
import { Printer } from 'lucide-react';

interface TransactionReceiptProps {
  transaction: Transaction;
  onClose?: () => void;
}

export const TransactionReceipt: React.FC<TransactionReceiptProps> = ({ transaction, onClose }) => {
  const handlePrint = () => window.print();

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-md mx-auto">
      <div className="text-center mb-6 border-b border-gray-200 dark:border-gray-700 pb-4">
        <h2 className="text-2xl font-bold text-primary-500">KAVERY BANK</h2>
        <p className="text-sm text-gray-500">Transaction Receipt</p>
      </div>
      
      <div className="space-y-3 mb-6">
        <div className="flex justify-between">
          <span className="text-gray-500 text-sm">Reference</span>
          <span className="font-medium text-sm">{transaction.transactionReference}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500 text-sm">Date & Time</span>
          <span className="font-medium text-sm">{formatDateTime(transaction.createdAt)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500 text-sm">From Account</span>
          <span className="font-medium text-sm">{transaction.senderAccountNumber || 'N/A'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500 text-sm">To Account</span>
          <span className="font-medium text-sm">{transaction.receiverAccountNumber || 'N/A'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500 text-sm">Amount</span>
          <span className="font-bold text-lg">{formatCurrency(transaction.amount)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500 text-sm">Type</span>
          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getTransactionTypeColor(transaction.transactionType)}`}>
            {transaction.transactionType}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="text-gray-500 text-sm">Status</span>
          <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(transaction.status)}`}>
            {transaction.status}
          </span>
        </div>
        {transaction.description && (
          <div className="flex justify-between">
            <span className="text-gray-500 text-sm">Description</span>
            <span className="font-medium text-sm">{transaction.description}</span>
          </div>
        )}
      </div>

      <div className="text-center text-xs text-gray-400 border-t border-gray-200 dark:border-gray-700 pt-4">
        KAVERY BANK - Secure Banking. Smarter Future.
      </div>

      <div className="flex gap-3 mt-6 print:hidden">
        <button onClick={handlePrint} className="btn-primary flex-1 flex items-center justify-center gap-2">
          <Printer className="w-4 h-4" /> Print Receipt
        </button>
        {onClose && <button onClick={onClose} className="btn-secondary flex-1">Close</button>}
      </div>
    </div>
  );
};
