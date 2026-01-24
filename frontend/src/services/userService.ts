import api from './api';
import type { User } from '../types';

export const userService = {
  async getUserProfile(username: string) {
    const response = await api.get<User>(`/users/profile/${username}`);
    return response.data;
  },

  async updateProfile(data: Partial<User>) {
    const response = await api.post<User>('/users/update', data);
    return response.data;
  },

  async followUser(userId: string) {
    const response = await api.post(`/users/follow/${userId}`);
    return response.data;
  },

  async getSuggestedUsers() {
    const response = await api.get<User[]>('/users/suggested');
    return response.data;
  },

  async searchUsers(query: string) {
    const response = await api.get<{ results: User[] }>(`/search/users?q=${query}`);
    return response.data.results;
  },
};