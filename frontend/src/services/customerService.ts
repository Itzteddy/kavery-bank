import api from './api';
import { Customer, CustomerUpdateRequest, ApiResponse } from '../types';

export const customerService = {
  getProfile: async (): Promise<Customer> => {
    const response = await api.get<ApiResponse<Customer>>('/customer/profile');
    return response.data.data;
  },

  updateProfile: async (data: CustomerUpdateRequest): Promise<Customer> => {
    const response = await api.put<ApiResponse<Customer>>('/customer/profile', data);
    return response.data.data;
  },
};
