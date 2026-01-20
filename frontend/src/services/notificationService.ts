import api from './api';
import type { Notification } from '../types';

export const notificationService = {
  async getNotifications() {
    const response = await api.get<Notification[]>('/notifications');
    return response.data;
  },

  async markAsRead(id: string) {
    const response = await api.post(`/notifications/read/${id}`);
    return response.data;
  },

  async markAllAsRead() {
    const response = await api.post('/notifications/read-all');
    return response.data;
  },

  async deleteNotification(id: string) {
    const response = await api.delete(`/notifications/${id}`);
    return response.data;
  },
};