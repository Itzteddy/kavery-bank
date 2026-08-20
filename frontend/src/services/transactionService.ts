import api from './api';
import { Transaction, TransferRequest, TransferResponse, TransactionFilterRequest, ApiResponse, PagedResponse, DepositRequest, WithdrawalRequest } from '../types';

export const transactionService = {
  transfer: async (data: TransferRequest): Promise<TransferResponse> => {
    const response = await api.post<ApiResponse<TransferResponse>>('/transfers', data);
    return response.data.data;
  },

  getTransactions: async (params: TransactionFilterRequest): Promise<PagedResponse<Transaction>> => {
    const response = await api.get<ApiResponse<PagedResponse<Transaction>>>('/transactions', { params });
    return response.data.data;
  },

  getTransactionById: async (id: number): Promise<Transaction> => {
    const response = await api.get<ApiResponse<Transaction>>(`/transactions/${id}`);
    return response.data.data;
  },

  deposit: async (data: DepositRequest): Promise<Transaction> => {
    const response = await api.post<ApiResponse<Transaction>>('/deposits', data);
    return response.data.data;
  },

  withdraw: async (data: WithdrawalRequest): Promise<Transaction> => {
    const response = await api.post<ApiResponse<Transaction>>('/withdrawals', data);
    return response.data.data;
  },
};
