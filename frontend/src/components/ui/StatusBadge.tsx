import React from 'react';
import { getStatusColor, getTransactionTypeColor } from '../../utils/formatters';

interface StatusBadgeProps {
  status: string;
  type?: 'status' | 'transaction';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, type = 'status' }) => {
  const colorClass = type === 'transaction' ? getTransactionTypeColor(status) : getStatusColor(status);
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colorClass}`}>
      {status}
    </span>
  );
};
