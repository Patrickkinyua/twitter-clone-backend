import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { messageService } from '../services/messageService';
import { useSocket } from './SocketContext';
import { useAuth } from './AuthContext';

interface NotificationContextType {
    unreadMessageCount: number;
    incrementUnreadCount: () => void;
    resetUnreadCount: (count?: number) => void;
    decrementUnreadCount: (amount?: number) => void;
}

const NotificationContext = createContext<NotificationContextType>({
    unreadMessageCount: 0,
    incrementUnreadCount: () => { },
    resetUnreadCount: () => { },
    decrementUnreadCount: () => { },
});

export const useNotifications = () => useContext(NotificationContext);

export const NotificationProvider = ({ children }: { children: ReactNode }) => {
    const [unreadMessageCount, setUnreadMessageCount] = useState(0);
    const { socket } = useSocket();
    const { user } = useAuth();

    // Load initial unread count
    useEffect(() => {
        if (!user) return;

        const loadUnreadCount = async () => {
            try {
                const conversations = await messageService.getConversations('all');
                const totalUnread = conversations.reduce((acc, conv) => acc + (conv.unreadCount || 0), 0);
                setUnreadMessageCount(totalUnread);
            } catch (error) {
                console.error('Error loading unread count:', error);
            }
        };

        loadUnreadCount();
    }, [user]);

    // Listen for real-time messages
    useEffect(() => {
        if (!socket) return;

        const handleNewMessage = (data: { conversationId: string; message: any }) => {
            // Don't increment if valid message from self (though usually socket only receives from others if we filtered, but backend broadcasting to all)
            // Actually backend broadcasts to all. We should only increment if sender is NOT us.
            if (data.message.sender._id !== user?._id && !document.hasFocus()) {
                // If document is focused and we are on messages page, it might be auto-read, 
                // but managing that logic globally is complex. 
                // For simplicity, we increment here, and the Messages page will reset the count for THAT specific conversation which triggers a reload or logic to subtract.
                // Better approach: Messages page manages its own specific read state, but global count just increments.
                setUnreadMessageCount(prev => prev + 1);
            } else if (data.message.sender._id !== user?._id) {
                // Even if focused, we increment. The detailed view will decrement it immediately if open.
                setUnreadMessageCount(prev => prev + 1);
            }
        };

        socket.on('message:new', handleNewMessage);

        return () => {
            socket.off('message:new', handleNewMessage);
        };
    }, [socket, user]);

    const incrementUnreadCount = () => {
        setUnreadMessageCount(prev => prev + 1);
    };

    const resetUnreadCount = (count = 0) => {
        setUnreadMessageCount(count);
    };

    const decrementUnreadCount = (amount = 1) => {
        setUnreadMessageCount(prev => Math.max(0, prev - amount));
    };

    return (
        <NotificationContext.Provider value={{
            unreadMessageCount,
            incrementUnreadCount,
            resetUnreadCount: (c) => setUnreadMessageCount(c || 0),
            decrementUnreadCount
        }}>
            {children}
        </NotificationContext.Provider>
    );
};
