import api from './api';
import type { Post } from '../types';

export const postService = {
  async createPost(data: { content: string; images?: string[] }) {
    const response = await api.post<Post>('/posts/create', data);
    return response.data;
  },

  async getAllPosts(page = 1, limit = 10) {
    const response = await api.get<{ posts: Post[]; pagination: any }>('/posts/all', {
      params: { page, limit },
    });
    return response.data;
  },

  async getPostById(id: string) {
    const response = await api.get<Post>(`/posts/${id}`);
    return response.data;
  },

  async updatePost(id: string, data: { content?: string; images?: string[] }) {
    const response = await api.put(`/posts/update/${id}`, data);
    return response.data;
  },

  async deletePost(id: string) {
    const response = await api.delete(`/posts/delete/${id}`);
    return response.data;
  },

  async likePost(id: string) {
    const response = await api.post(`/posts/like/${id}`);
    return response.data;
  },

  async commentPost(id: string, content: string) {
    const response = await api.post(`/posts/comment/${id}`, { content });
    return response.data;
  },
};