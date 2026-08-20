export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(amount);
};

export const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

export const formatDateTime = (dateString: string): string => {
  return new Date(dateString).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
};

export const getStatusColor = (status: string): string => {
  switch (status) {
    case 'ACTIVE':
    case 'SUCCESS':
      return 'text-green-600 bg-green-50';
    case 'BLOCKED':
    case 'FAILED':
      return 'text-red-600 bg-red-50';
    case 'PENDING':
      return 'text-yellow-600 bg-yellow-50';
    case 'CLOSED':
    case 'REVERSED':
      return 'text-gray-600 bg-gray-50';
    default:
      return 'text-gray-600 bg-gray-50';
  }
};

export const getTransactionTypeColor = (type: string): string => {
  switch (type) {
    case 'DEPOSIT':
    case 'CREDIT':
    case 'REFUND':
      return 'text-green-600 bg-green-50';
    case 'WITHDRAWAL':
    case 'DEBIT':
    case 'TRANSFER':
      return 'text-red-600 bg-red-50';
    case 'BILL_PAYMENT':
      return 'text-orange-600 bg-orange-50';
    default:
      return 'text-gray-600 bg-gray-50';
  }
};
