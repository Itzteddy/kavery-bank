import api from './api';
import { Notification, ApiResponse } from '../types';

export const notificationService = {
  getNotifications: async (page = 0, size = 50): Promise<Notification[]> => {
    const response = await api.get<ApiResponse<Notification[] | { content: Notification[] }>>('/notifications', { params: { page, size } });
    const data = response.data.data;
    if (Array.isArray(data)) return data;
    if (data && Array.isArray((data as any).content)) return (data as any).content;
    return [];
  },

  getUnreadCount: async (): Promise<number> => {
    const response = await api.get<ApiResponse<{ count: number } | number>>('/notifications/unread-count');
    const data = response.data.data;
    if (typeof data === 'number') return data;
    if (data && typeof data.count === 'number') return data.count;
    return 0;
  },

  markAsRead: async (id: number): Promise<void> => {
    await api.put(`/notifications/${id}/read`);
  },

  markAllAsRead: async (): Promise<void> => {
    await api.put('/notifications/read-all');
  },

  deleteNotification: async (id: number): Promise<void> => {
    await api.delete(`/notifications/${id}`);
  },
};
