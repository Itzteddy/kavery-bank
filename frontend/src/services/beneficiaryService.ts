import api from './api';
import { Beneficiary, BeneficiaryRequest, ApiResponse } from '../types';

export const beneficiaryService = {
  getBeneficiaries: async (page = 0, size = 50): Promise<Beneficiary[]> => {
    const response = await api.get<ApiResponse<Beneficiary[] | { content: Beneficiary[] }>>('/beneficiaries', { params: { page, size } });
    const data = response.data.data;
    if (Array.isArray(data)) return data;
    if (data && Array.isArray((data as any).content)) return (data as any).content;
    return [];
  },

  getBeneficiaryById: async (id: number): Promise<Beneficiary> => {
    const response = await api.get<ApiResponse<Beneficiary>>(`/beneficiaries/${id}`);
    return response.data.data;
  },

  addBeneficiary: async (data: BeneficiaryRequest): Promise<Beneficiary> => {
    const response = await api.post<ApiResponse<Beneficiary>>('/beneficiaries', data);
    return response.data.data;
  },

  updateBeneficiary: async (id: number, data: BeneficiaryRequest): Promise<Beneficiary> => {
    const response = await api.put<ApiResponse<Beneficiary>>(`/beneficiaries/${id}`, data);
    return response.data.data;
  },

  deleteBeneficiary: async (id: number): Promise<void> => {
    await api.delete(`/beneficiaries/${id}`);
  },

  toggleStatus: async (id: number): Promise<Beneficiary> => {
    const response = await api.put<ApiResponse<Beneficiary>>(`/beneficiaries/${id}/toggle`);
    return response.data.data;
  },
};
