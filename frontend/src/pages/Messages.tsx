import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Header from '../components/layout/Header';
import Sidebar from '../components/layout/Sidebar';
import ConversationList from '../components/messages/ConversationList';
import ChatWindow from '../components/messages/ChatWindow';
import { messageService } from '../services/messageService';
import { useSocket } from '../contexts/SocketContext';
import { useAuth } from '../contexts/AuthContext';

import NewChatModal from '../components/messages/NewChatModal';
import type { Conversation, Message, User } from '../types';

const Messages = () => {
    const location = useLocation();
    const { socket } = useSocket();
    const { user } = useAuth();
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [activeConversation, setActiveConversation] = useState<Conversation | null>(null);
    const [isNewChatOpen, setIsNewChatOpen] = useState(false);

    // Refs for socket handlers to avoid stale closures
    const activeConversationRef = useRef<Conversation | null>(null);

    // Sync ref with state
    useEffect(() => {
        activeConversationRef.current = activeConversation;
    }, [activeConversation]);

    const [messages, setMessages] = useState<Message[]>([]);
    const [status, setStatus] = useState<'active' | 'pending'>('active');
    const [loadingList, setLoadingList] = useState(true);
    const [loadingChat, setLoadingChat] = useState(false);

    const handleNewChatUserSelect = async (selectedUser: User) => {
        setIsNewChatOpen(false);
        try {
            // Check if conversation already exists in our list
            const existing = conversations.find(c =>
                c.participants?.some(p => p._id === selectedUser._id) ||
                c.otherUser?._id === selectedUser._id
            );

            if (existing) {
                setActiveConversation(existing);
                return;
            }

            // If not found locally, fetch or create via API
            const { conversation, otherUser } = await messageService.getOrCreateConversation(selectedUser._id);

            // Format conversation object to include otherUser helper for frontend components
            const formattedConversation = {
                ...conversation,
                otherUser: otherUser,
                isRequester: conversation.requestedBy === user?._id
            };

            setConversations(prev => {
                if (!prev.find(c => c._id === formattedConversation._id)) {
                    return [formattedConversation, ...prev];
                }
                return prev;
            });
            setActiveConversation(formattedConversation);
        } catch (error) {
            console.error('Error starting chat:', error);
        }
    };

    // Load conversations
    const loadConversations = async () => {
        try {
            const data = await messageService.getConversations(status);
            setConversations(data);
            setLoadingList(false);
        } catch (error) {
            console.error('Error loading conversations:', error);
            setLoadingList(false);
        }
    };

    useEffect(() => {
        loadConversations();
    }, [status]);

    // Handle opening specific conversation (e.g. from Profile)
    useEffect(() => {
        const handleNavigationState = async () => {
            if (location.state?.conversationId) {
                const conv = conversations.find(c => c._id === location.state.conversationId);
                if (conv) {
                    setActiveConversation(conv);
                }
            } else if (location.state?.recipientId) {
                try {
                    const { conversation } = await messageService.getOrCreateConversation(location.state.recipientId);
                    // Check if already in list
                    const existingConv = conversations.find(c => c._id === conversation._id);
                    if (existingConv) {
                        setActiveConversation(existingConv);
                    } else {
                        // Add new conversation to list and select it
                        setConversations(prev => [conversation, ...prev]);
                        setActiveConversation(conversation);
                    }
                    // Clear state after handling
                    window.history.replaceState({}, document.title);
                } catch (error) {
                    console.error('Error handling recipientId:', error);
                }
            }
        };

        handleNavigationState();
    }, [location.state, conversations]);

    // Load messages when conversation selected
    useEffect(() => {
        if (!activeConversation) return;

        const loadMessages = async () => {
            setLoadingChat(true);
            try {
                const data = await messageService.getMessages(activeConversation._id);
                setMessages(data.messages);

                // Update local conversation status if changed (e.g. from pending to active)
                if (data.conversationStatus !== activeConversation.status) {
                    setActiveConversation(prev => prev ? { ...prev, status: data.conversationStatus as any } : null);
                    loadConversations();
                }

                // Mark local as read
                setConversations(prev => prev.map(c =>
                    c._id === activeConversation._id ? { ...c, unreadCount: 0 } : c
                ));
            } catch (error) {
                console.error('Error loading messages:', error);
            } finally {
                setLoadingChat(false);
            }
        };

        loadMessages();
    }, [activeConversation?._id]);

    // Socket event listeners
    useEffect(() => {
        if (!socket) return;

        console.log('Setting up socket listeners in Messages.tsx');

        // New message handler
        const handleNewMessage = (data: { conversationId: string; message: Message }) => {
            console.log('Received message:new', data);

            const currentActive = activeConversationRef.current;

            // If message is for active conversation, append it
            if (currentActive?._id === data.conversationId) {
                setMessages(prev => {
                    // Check if message already exists to avoid duplicates
                    if (prev.some(m => m._id === data.message._id)) return prev;
                    return [...prev, data.message];
                });

                // Mark read immediately if window focused
                if (document.hasFocus()) {
                    messageService.markAsRead(data.conversationId);
                    socket.emit('dm:read', {
                        conversationId: data.conversationId,
                        recipientId: data.message.sender._id
                    });
                }
            }

            // Update list
            setConversations(prev => {
                const existing = prev.find(c => c._id === data.conversationId);
                if (existing) {
                    return prev.map(c => {
                        if (c._id === data.conversationId) {
                            return {
                                ...c,
                                lastMessage: {
                                    content: data.message.content,
                                    sender: data.message.sender._id,
                                    createdAt: data.message.createdAt
                                },
                                unreadCount: (c._id === currentActive?._id && document.hasFocus())
                                    ? 0
                                    : (c.unreadCount || 0) + 1,
                                updatedAt: data.message.createdAt
                            };
                        }
                        return c;
                    }).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
                } else {
                    // Refresh entire list if it's a new conversation
                    loadConversations();
                    return prev;
                }
            });
        };

        // Message read handler
        const handleMessageRead = (data: { conversationId: string; readBy: string }) => {
            const currentActive = activeConversationRef.current;
            if (currentActive?._id === data.conversationId) {
                setMessages(prev => prev.map(m =>
                    m.sender._id !== data.readBy ? { ...m, readAt: new Date().toISOString() } : m
                ));
            }
        };

        // Request accepted handler
        const handleRequestAccepted = (data: { conversationId: string }) => {
            loadConversations();
            const currentActive = activeConversationRef.current;
            if (currentActive?._id === data.conversationId) {
                setActiveConversation(prev => prev ? { ...prev, status: 'active' } : null);
            }
        };

        socket.on('message:new', handleNewMessage);
        socket.on('message:read', handleMessageRead);
        socket.on('request:accepted', handleRequestAccepted);

        return () => {
            console.log('Cleaning up socket listeners in Messages.tsx');
            socket.off('message:new', handleNewMessage);
            socket.off('message:read', handleMessageRead);
            socket.off('request:accepted', handleRequestAccepted);
        };
    }, [socket]); // Only depend on socket instance

    const handleSendMessage = async (content: string, images: string[] = [], files: any[] = []) => {
        if (!activeConversation) return;

        try {
            // Optimistic update
            const tempMessage: Message = {
                _id: Date.now().toString(), // Temp ID
                conversation: activeConversation._id,
                sender: user as any,
                content,
                images,
                files,
                messageType: 'text',
                createdAt: new Date().toISOString()
            };

            // Show temp message immediately
            setMessages(prev => [...prev, tempMessage]);

            const { message } = await messageService.sendMessage({
                conversationId: activeConversation._id,
                content,
                images,
                files
            });

            // Replace temp message with actual message
            setMessages(prev => prev.map(m => m._id === tempMessage._id ? message : m));

            // Update list
            setConversations(prev => prev.map(c =>
                c._id === activeConversation._id
                    ? {
                        ...c,
                        lastMessage: { content, sender: user?._id || '', createdAt: new Date().toISOString() },
                        updatedAt: new Date().toISOString()
                    }
                    : c
            ).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()));

        } catch (error) {
            console.error('Error sending message:', error);
            alert('Failed to send message');
            // Remove temp message on error
            setMessages(prev => prev.filter(m => m.content !== content));
        }
    };

    const handleAcceptRequest = async () => {
        if (!activeConversation) return;
        try {
            await messageService.acceptRequest(activeConversation._id);
            setActiveConversation(prev => prev ? { ...prev, status: 'active' } : null);
            // Move to active view
            setStatus('active');
        } catch (error) {
            console.error('Error accepting request:', error);
        }
    };

    const handleDeclineRequest = async () => {
        if (!activeConversation) return;
        try {
            await messageService.declineRequest(activeConversation._id);
            setActiveConversation(null);
            setConversations(prev => prev.filter(c => c._id !== activeConversation._id));
        } catch (error) {
            console.error('Error declining request:', error);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <Header />

            <div className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 h-[calc(100vh-64px)]">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
                    {/* Sidebar Navigation */}
                    <aside className="hidden lg:block lg:col-span-3">
                        <Sidebar />
                    </aside>

                    {/* Messages Layout */}
                    <div className="lg:col-span-9 bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex h-full">
                        {/* Conversation List */}
                        <div className={`${activeConversation ? 'hidden md:flex' : 'flex'} w-full md:w-80 lg:w-[400px] flex-col overflow-hidden`}>
                            <ConversationList
                                conversations={conversations}
                                activeConversationId={activeConversation?._id}
                                onSelect={setActiveConversation}
                                status={status}
                                onStatusChange={setStatus}
                                loading={loadingList}
                                onNewChat={() => setIsNewChatOpen(true)}
                            />
                        </div>

                        {/* Chat Window */}
                        <div className={`${!activeConversation ? 'hidden md:flex' : 'flex'} flex-1 flex-col`}>
                            {activeConversation ? (
                                <ChatWindow
                                    conversation={activeConversation}
                                    messages={messages}
                                    loading={loadingChat}
                                    onSendMessage={handleSendMessage}
                                    onAcceptRequest={handleAcceptRequest}
                                    onDeclineRequest={handleDeclineRequest}
                                />
                            ) : (
                                <div className="flex-1 flex flex-col items-center justify-center text-gray-400 bg-gray-50/50">
                                    <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                        <span className="text-4xl">💬</span>
                                    </div>
                                    <p className="text-lg font-medium text-gray-600">Select a conversation</p>
                                    <p className="text-sm">Choose from your existing chats or start a new one.</p>
                                    <button
                                        onClick={() => setIsNewChatOpen(true)}
                                        className="mt-4 px-6 py-2 bg-campus-primary text-white rounded-full hover:bg-campus-secondary transition-colors font-medium shadow-sm"
                                    >
                                        Start New Chat
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <NewChatModal
                isOpen={isNewChatOpen}
                onClose={() => setIsNewChatOpen(false)}
                onSelectUser={handleNewChatUserSelect}
            />
        </div>
    );
};

export default Messages;
