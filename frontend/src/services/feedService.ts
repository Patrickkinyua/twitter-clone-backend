import api from './api';
import type { Post } from '../types';

export const feedService = {
  async getHomeFeed() {
    const response = await api.get<{ results: Post[]; pagination: any }>('/feed/home');
    return response.data.results || [];
  },

  async getUserTimeline(username: string) {
    const response = await api.get<{ results: Post[]; pagination: any; user?: any }>(`/feed/user/${username}`);
    return response.data.results || [];
  },
};