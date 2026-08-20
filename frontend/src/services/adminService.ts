import api from './api';
import { AdminDashboard, ApiResponse, PagedResponse, Customer, Account, Transaction, AuditLog, TransactionFilterRequest } from '../types';

export const adminService = {
  getDashboard: async (): Promise<AdminDashboard> => {
    const response = await api.get<ApiResponse<AdminDashboard>>('/admin/dashboard');
    return response.data.data;
  },

  getCustomers: async (page = 0, size = 20, search = ''): Promise<PagedResponse<Customer>> => {
    const response = await api.get<ApiResponse<PagedResponse<Customer>>>('/admin/customers', { params: { page, size, search } });
    return response.data.data;
  },

  getCustomerById: async (id: number): Promise<Customer> => {
    const response = await api.get<ApiResponse<Customer>>(`/admin/customers/${id}`);
    return response.data.data;
  },

  getAccounts: async (page = 0, size = 20, search = ''): Promise<PagedResponse<Account>> => {
    const response = await api.get<ApiResponse<PagedResponse<Account>>>('/admin/accounts', { params: { page, size, search } });
    return response.data.data;
  },

  blockCustomer: async (id: number): Promise<void> => {
    await api.put(`/admin/customers/${id}/block`);
  },

  unblockCustomer: async (id: number): Promise<void> => {
    await api.put(`/admin/customers/${id}/unblock`);
  },

  blockAccount: async (id: number): Promise<void> => {
    await api.put(`/admin/accounts/${id}/block`);
  },

  unblockAccount: async (id: number): Promise<void> => {
    await api.put(`/admin/accounts/${id}/unblock`);
  },

  depositToAccount: async (data: { accountNumber: string; amount: number; description?: string }): Promise<Transaction> => {
    const response = await api.post<ApiResponse<Transaction>>('/admin/deposit', data);
    return response.data.data;
  },

  getTransactions: async (params: TransactionFilterRequest): Promise<PagedResponse<Transaction>> => {
    const response = await api.get<ApiResponse<PagedResponse<Transaction>>>('/admin/transactions', { params });
    return response.data.data;
  },

  getAuditLogs: async (page = 0, size = 20, action = ''): Promise<PagedResponse<AuditLog>> => {
    const response = await api.get<ApiResponse<PagedResponse<AuditLog>>>('/admin/audit-logs', { params: { page, size, action } });
    return response.data.data;
  },

  getTransactionStats: async (): Promise<Record<string, any>> => {
    const response = await api.get<ApiResponse<Record<string, any>>>('/admin/reports/transactions');
    return response.data.data;
  },

  getMonthlyActivity: async (): Promise<Record<string, any>> => {
    const response = await api.get<ApiResponse<Record<string, any>>>('/admin/reports/monthly');
    return response.data.data;
  },
};
