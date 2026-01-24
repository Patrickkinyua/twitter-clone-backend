import express from 'express';
import { protectedRoute } from './ProtectedRoute.js';
import {
    getConversations,
    getMessages,
    sendMessage,
    acceptRequest,
    declineRequest,
    markAsRead,
    getOrCreateConversation,
    deleteConversation
} from '../controllers/message.controller.js';

const router = express.Router();

// Get all conversations
router.get('/conversations', protectedRoute, getConversations);

// Get or create conversation with user
router.get('/conversation/:recipientId', protectedRoute, getOrCreateConversation);

// Get messages in a conversation
router.get('/:conversationId', protectedRoute, getMessages);

// Send a message
router.post('/send', protectedRoute, sendMessage);

// Accept message request
router.post('/accept/:conversationId', protectedRoute, acceptRequest);

// Decline message request
router.post('/decline/:conversationId', protectedRoute, declineRequest);

// Delete conversation
router.delete('/:conversationId', protectedRoute, deleteConversation);

// Mark messages as read
router.post('/read/:conversationId', protectedRoute, markAsRead);

export default router;
