import api from './api';
import type { AuthResponse, User } from '../types';

export const authService = {
  async signup(data: { fullname: string; username: string; email: string; password: string }) {
    const response = await api.post<AuthResponse>('/auth/signup', data);
    if (response.data._id) {
      // Token is set via cookie, but we can also store user data
      localStorage.setItem('user', JSON.stringify(response.data));
    }
    return response.data;
  },

  async login(data: { username?: string; email?: string; password: string }) {
    const response = await api.post<AuthResponse>('/auth/login', data);
    if (response.data._id) {
      localStorage.setItem('user', JSON.stringify(response.data));
    }
    return response.data;
  },

  async logout() {
    await api.post('/auth/logout');
    localStorage.removeItem('user');
  },
};