import api from './api';
import type { Conversation, Message } from '../types';

export const messageService = {
    // Get all conversations (status: 'all' | 'active' | 'pending')
    async getConversations(status: 'all' | 'active' | 'pending' = 'all') {
        const response = await api.get<{ conversations: Conversation[] }>(`/messages/conversations?status=${status}`);
        return response.data.conversations;
    },

    // Get messages for a conversation
    async getMessages(conversationId: string, page = 1) {
        const response = await api.get<{ messages: Message[]; conversationStatus: string }>(
            `/messages/${conversationId}?page=${page}`
        );
        return response.data;
    },

    // Get or create conversation with a user
    async getOrCreateConversation(recipientId: string) {
        const response = await api.get<{ conversation: Conversation; otherUser: any }>(
            `/messages/conversation/${recipientId}`
        );
        return response.data;
    },

    // Send a message
    async sendMessage(data: {
        recipientId?: string;
        conversationId?: string;
        content?: string;
        images?: string[];
        files?: any[];
    }) {
        const response = await api.post<{
            message: Message;
            conversationId: string;
            conversationStatus: string;
        }>('/messages/send', data);
        return response.data;
    },

    // Accept message request
    async acceptRequest(conversationId: string) {
        const response = await api.post<{ message: string; conversation: Conversation }>(
            `/messages/accept/${conversationId}`
        );
        return response.data;
    },

    // Decline message request
    async declineRequest(conversationId: string) {
        const response = await api.post<{ message: string }>(
            `/messages/decline/${conversationId}`
        );
        return response.data;
    },

    // Mark conversation as read
    async markAsRead(conversationId: string) {
        const response = await api.post<{ message: string }>(
            `/messages/read/${conversationId}`
        );
        return response.data;
    },

    // Delete conversation
    async deleteConversation(conversationId: string) {
        const response = await api.delete<{ message: string }>(
            `/messages/${conversationId}`
        );
        return response.data;
    },
};
