import Conversation from '../models/conversation.model.js';
import Message from '../models/message.model.js';
import User from '../models/user.model.js';

// Get all conversations for current user
export const getConversations = async (req, res) => {
    try {
        const userId = req.userId;
        const { status = 'all' } = req.query; // 'all', 'active', 'pending'

        let query = { participants: userId };

        if (status === 'active') {
            // Show active chats AND pending chats I started
            query.$or = [
                { status: 'active' },
                { status: 'pending', requestedBy: userId }
            ];
        } else if (status === 'pending') {
            query.status = 'pending';
            query.requestedBy = { $ne: userId }; // Only show requests FROM others
        }

        const conversations = await Conversation.find(query)
            .populate('participants', 'username fullname profileimg')
            .populate('lastMessage.sender', 'username fullname')
            .sort({ updatedAt: -1 });

        // Format response to include "other user" info
        const formatted = conversations.map(conv => {
            const otherUser = conv.participants.find(
                p => p._id.toString() !== userId
            );
            const unreadCount = conv.unreadCounts?.get(userId) || 0;

            return {
                _id: conv._id,
                otherUser,
                status: conv.status,
                lastMessage: conv.lastMessage,
                unreadCount,
                updatedAt: conv.updatedAt,
                isRequester: conv.requestedBy?.toString() === userId
            };
        });

        res.status(200).json({ conversations: formatted });
    } catch (error) {
        console.error('Error fetching conversations:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get messages in a conversation
export const getMessages = async (req, res) => {
    try {
        const userId = req.userId;
        const { conversationId } = req.params;
        const { page = 1, limit = 50 } = req.query;
        const skip = (page - 1) * limit;

        const conversation = await Conversation.findById(conversationId);
        if (!conversation) {
            return res.status(404).json({ message: 'Conversation not found' });
        }

        // Check if user is participant
        if (!conversation.participants.some(p => p.toString() === userId)) {
            return res.status(403).json({ message: 'Access denied' });
        }

        const messages = await Message.find({
            conversation: conversationId,
            deletedFor: { $ne: userId }
        })
            .populate('sender', 'username fullname profileimg')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        // Mark messages as read
        await Message.updateMany(
            {
                conversation: conversationId,
                sender: { $ne: userId },
                readAt: null
            },
            { readAt: new Date() }
        );

        // Reset unread count
        conversation.unreadCounts.set(userId, 0);
        await conversation.save();

        res.status(200).json({
            messages: messages.reverse(),
            conversationStatus: conversation.status
        });
    } catch (error) {
        console.error('Error fetching messages:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Send a message
export const sendMessage = async (req, res) => {
    try {
        const userId = req.userId;
        const { recipientId, conversationId, content, images, files } = req.body;

        if (!content && (!images || images.length === 0) && (!files || files.length === 0)) {
            return res.status(400).json({ message: 'Message content or attachments required' });
        }

        let conversation;

        if (conversationId) {
            // Existing conversation
            conversation = await Conversation.findById(conversationId);
            if (!conversation) {
                return res.status(404).json({ message: 'Conversation not found' });
            }
            if (!conversation.participants.some(p => p.toString() === userId)) {
                return res.status(403).json({ message: 'Access denied' });
            }
        } else if (recipientId) {
            // New conversation or find existing
            if (recipientId === userId) {
                return res.status(400).json({ message: 'Cannot message yourself' });
            }

            const recipient = await User.findById(recipientId);
            if (!recipient) {
                return res.status(404).json({ message: 'User not found' });
            }

            // Check for existing conversation
            conversation = await Conversation.findBetweenUsers(userId, recipientId);

            if (!conversation) {
                // Create new conversation
                const areMutual = await Conversation.areMutualFollowers(userId, recipientId);

                conversation = new Conversation({
                    participants: [userId, recipientId],
                    status: areMutual ? 'active' : 'pending',
                    requestedBy: userId,
                    unreadCounts: new Map([[recipientId, 1]])
                });
                await conversation.save();
            }
        } else {
            return res.status(400).json({ message: 'Recipient or conversation ID required' });
        }

        // Determine message type
        let messageType = 'text';
        if (images && images.length > 0) messageType = 'image';
        else if (files && files.length > 0) messageType = 'file';

        // Create message
        const message = new Message({
            conversation: conversation._id,
            sender: userId,
            content: content || '',
            images: images || [],
            files: files || [],
            messageType
        });
        await message.save();

        // Update conversation
        conversation.lastMessage = {
            content: content || (images?.length > 0 ? '📷 Image' : '📎 File'),
            sender: userId,
            createdAt: new Date()
        };

        // Increment unread count for recipient
        const recipientUserId = conversation.participants.find(
            p => p.toString() !== userId
        );
        const currentUnread = conversation.unreadCounts.get(recipientUserId.toString()) || 0;
        conversation.unreadCounts.set(recipientUserId.toString(), currentUnread + 1);

        await conversation.save();

        // Populate sender for response
        await message.populate('sender', 'username fullname profileimg');

        // Emit socket event for real-time delivery to all participants
        const io = req.app.get('io');
        if (io) {
            conversation.participants.forEach(participantId => {
                const room = `user:${participantId.toString()}`;
                console.log(`Emitting message:new to ${room}`);
                io.to(room).emit('message:new', {
                    conversationId: conversation._id,
                    message
                });
            });
        }

        res.status(201).json({
            message,
            conversationId: conversation._id,
            conversationStatus: conversation.status
        });
    } catch (error) {
        console.error('Error sending message:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Accept message request
export const acceptRequest = async (req, res) => {
    try {
        const userId = req.userId;
        const { conversationId } = req.params;

        const conversation = await Conversation.findById(conversationId);
        if (!conversation) {
            return res.status(404).json({ message: 'Conversation not found' });
        }

        // Must be a participant and not the requester
        if (!conversation.participants.some(p => p.toString() === userId)) {
            return res.status(403).json({ message: 'Access denied' });
        }

        if (conversation.requestedBy?.toString() === userId) {
            return res.status(400).json({ message: 'Cannot accept your own request' });
        }

        if (conversation.status !== 'pending') {
            return res.status(400).json({ message: 'Request already processed' });
        }

        conversation.status = 'active';
        await conversation.save();

        // Notify requester
        const io = req.app.get('io');
        if (io) {
            io.to(`user:${conversation.requestedBy}`).emit('request:accepted', {
                conversationId: conversation._id
            });
        }

        res.status(200).json({ message: 'Request accepted', conversation });
    } catch (error) {
        console.error('Error accepting request:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Decline message request
export const declineRequest = async (req, res) => {
    try {
        const userId = req.userId;
        const { conversationId } = req.params;

        const conversation = await Conversation.findById(conversationId);
        if (!conversation) {
            return res.status(404).json({ message: 'Conversation not found' });
        }

        if (!conversation.participants.some(p => p.toString() === userId)) {
            return res.status(403).json({ message: 'Access denied' });
        }

        if (conversation.requestedBy?.toString() === userId) {
            return res.status(400).json({ message: 'Cannot decline your own request' });
        }

        // Delete conversation and messages
        await Message.deleteMany({ conversation: conversationId });
        await Conversation.findByIdAndDelete(conversationId);

        res.status(200).json({ message: 'Request declined' });
    } catch (error) {
        console.error('Error declining request:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Mark messages as read
export const markAsRead = async (req, res) => {
    try {
        const userId = req.userId;
        const { conversationId } = req.params;

        const conversation = await Conversation.findById(conversationId);
        if (!conversation) {
            return res.status(404).json({ message: 'Conversation not found' });
        }

        if (!conversation.participants.some(p => p.toString() === userId)) {
            return res.status(403).json({ message: 'Access denied' });
        }

        // Mark unread messages as read
        await Message.updateMany(
            {
                conversation: conversationId,
                sender: { $ne: userId },
                readAt: null
            },
            { readAt: new Date() }
        );

        // Reset unread count
        conversation.unreadCounts.set(userId, 0);
        await conversation.save();

        // Notify sender about read status
        const otherUserId = conversation.participants.find(
            p => p.toString() !== userId
        );
        const io = req.app.get('io');
        if (io) {
            io.to(`user:${otherUserId}`).emit('message:read', {
                conversationId: conversation._id,
                readBy: userId
            });
        }

        res.status(200).json({ message: 'Messages marked as read' });
    } catch (error) {
        console.error('Error marking as read:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Get or create conversation with user
export const getOrCreateConversation = async (req, res) => {
    try {
        const userId = req.userId;
        const { recipientId } = req.params;

        if (recipientId === userId) {
            return res.status(400).json({ message: 'Cannot message yourself' });
        }

        const recipient = await User.findById(recipientId)
            .select('username fullname profileimg');
        if (!recipient) {
            return res.status(404).json({ message: 'User not found' });
        }

        let conversation = await Conversation.findBetweenUsers(userId, recipientId);

        if (!conversation) {
            // Check if mutual followers
            const areMutual = await Conversation.areMutualFollowers(userId, recipientId);

            conversation = new Conversation({
                participants: [userId, recipientId],
                status: areMutual ? 'active' : 'pending',
                requestedBy: userId
            });
            await conversation.save();
        }

        await conversation.populate('participants', 'username fullname profileimg');

        res.status(200).json({
            conversation,
            otherUser: recipient
        });
    } catch (error) {
        console.error('Error getting conversation:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

// Delete conversation
export const deleteConversation = async (req, res) => {
    try {
        const userId = req.userId;
        const { conversationId } = req.params;

        const conversation = await Conversation.findById(conversationId);
        if (!conversation) {
            return res.status(404).json({ message: 'Conversation not found' });
        }

        if (!conversation.participants.some(p => p.toString() === userId)) {
            return res.status(403).json({ message: 'Access denied' });
        }

        // Hard delete for now, could be soft delete later
        await Message.deleteMany({ conversation: conversationId });
        await Conversation.findByIdAndDelete(conversationId);

        res.status(200).json({ message: 'Conversation deleted' });
    } catch (error) {
        console.error('Error deleting conversation:', error);
        res.status(500).json({ message: 'Server error' });
    }
};
