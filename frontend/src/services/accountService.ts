import api from './api';
import { Account, ApiResponse, PagedResponse } from '../types';

export const accountService = {
  getAccounts: async (page = 0, size = 50): Promise<Account[]> => {
    const response = await api.get<ApiResponse<Account[] | { content: Account[] }>>('/accounts', { params: { page, size } });
    const data = response.data.data;
    if (Array.isArray(data)) {
      return data;
    }
    if (data && Array.isArray((data as any).content)) {
      return (data as any).content;
    }
    return [];
  },

  getAccountById: async (id: number): Promise<Account> => {
    const response = await api.get<ApiResponse<Account>>(`/accounts/${id}`);
    return response.data.data;
  },
};
