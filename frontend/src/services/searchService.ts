import api from './api';
import type { User, Post } from '../types';

export const searchService = {
  async searchUsers(query: string) {
    const response = await api.get<User[]>('/search/users', {
      params: { q: query },
    });
    return response.data;
  },

  async searchPosts(query: string) {
    const response = await api.get<Post[]>('/search/posts', {
      params: { q: query },
    });
    return response.data;
  },
};