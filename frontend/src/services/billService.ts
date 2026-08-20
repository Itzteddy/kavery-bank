import api from './api';
import { BillPaymentRequest, ApiResponse, Transaction } from '../types';

export const billService = {
  processBillPayment: async (data: BillPaymentRequest): Promise<Transaction> => {
    const response = await api.post<ApiResponse<Transaction>>('/bills/pay', data);
    return response.data.data;
  },

  getBillPayments: async (): Promise<Transaction[]> => {
    const response = await api.get<ApiResponse<Transaction[] | { content: Transaction[] }>>('/bills');
    const data = response.data.data;
    if (Array.isArray(data)) return data;
    if (data && Array.isArray((data as any).content)) return (data as any).content;
    return [];
  },
};
