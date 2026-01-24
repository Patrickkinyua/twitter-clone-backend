import api from './api';
import type { Post, Comment } from '../types';

export const postService = {
  // Post methods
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

  // Comment methods
  async getComments(postId: string) {
    const response = await api.get<Comment[]>(`/posts/${postId}/comments`);
    return response.data;
  },

  async commentPost(postId: string, content: string, images?: string[]) {
    const response = await api.post<Comment>(`/posts/comment/${postId}`, { content, images });
    return response.data;
  },

  async deleteComment(postId: string, commentId: string) {
    const response = await api.delete(`/posts/${postId}/comment/${commentId}`);
    return response.data;
  },

  async likeComment(commentId: string) {
    const response = await api.post(`/comments/${commentId}/like`);
    return response.data;
  },

  // Utility methods
  formatDate(dateString: string) {
    return new Date(dateString).toLocaleString();
  }
};