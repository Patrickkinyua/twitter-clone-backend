import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import type { Conversation } from '../../types';

interface ConversationListProps {
    conversations: Conversation[];
    activeConversationId?: string;
    onSelect: (conversation: Conversation) => void;
    status: 'active' | 'pending';
    onStatusChange: (status: 'active' | 'pending') => void;
    loading: boolean;
    onNewChat: () => void;
}

const ConversationList = ({
    conversations,
    activeConversationId,
    onSelect,
    status,
    onStatusChange,
    loading,
    onNewChat
}: ConversationListProps) => {

    return (
        <div className="flex flex-col h-full bg-white border-r border-gray-200">
            {/* Search and Filter */}
            <div className="p-4 border-b border-gray-100">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-gray-900">Messages</h2>
                    <button
                        onClick={onNewChat}
                        className="p-2 text-campus-primary hover:bg-campus-light rounded-full transition-colors"
                        title="New Message"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                    </button>
                </div>
                <div className="flex space-x-2">
                    <button
                        onClick={() => onStatusChange('active')}
                        className={`flex-1 pb-2 text-sm font-medium border-b-2 transition-colors ${status === 'active'
                            ? 'border-campus-primary text-campus-primary'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        Chats
                    </button>
                    <button
                        onClick={() => onStatusChange('pending')}
                        className={`flex-1 pb-2 text-sm font-medium border-b-2 transition-colors ${status === 'pending'
                            ? 'border-campus-primary text-campus-primary'
                            : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        Requests
                    </button>
                </div>
            </div>

            {/* List */}
            <div className="flex-1 overflow-y-auto">
                {loading ? (
                    <div className="flex justify-center pt-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-campus-primary"></div>
                    </div>
                ) : conversations.length === 0 ? (
                    <div className="p-8 text-center text-gray-500">
                        {status === 'active' ? (
                            <p>No active conversations. Start a chat with someone!</p>
                        ) : (
                            <p>No message requests.</p>
                        )}
                    </div>
                ) : (
                    <div className="divide-y divide-gray-50">
                        {conversations.map((conv) => {
                            const otherUser = conv.otherUser;
                            const isSelected = conv._id === activeConversationId;
                            const hasUnread = (conv.unreadCount || 0) > 0;

                            if (!otherUser) return null;

                            return (
                                <div
                                    key={conv._id}
                                    onClick={() => onSelect(conv)}
                                    className={`p-4 hover:bg-gray-50 cursor-pointer transition-colors ${isSelected ? 'bg-campus-light/50' : ''
                                        }`}
                                >
                                    <div className="flex items-center space-x-3">
                                        <div className="relative">
                                            <img
                                                src={otherUser.profileimg || `https://ui-avatars.com/api/?name=${otherUser.fullname}&background=4F46E5&color=fff`}
                                                alt={otherUser.fullname}
                                                className="w-12 h-12 rounded-full border border-gray-200"
                                            />
                                            {/* Online indicator could go here */}
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-baseline mb-1">
                                                <h3 className={`text-sm font-semibold truncate ${hasUnread ? 'text-gray-900' : 'text-gray-700'
                                                    }`}>
                                                    {otherUser.fullname}
                                                </h3>
                                                {conv.lastMessage && (
                                                    <span className={`text-xs ${hasUnread ? 'text-campus-primary font-medium' : 'text-gray-400'
                                                        }`}>
                                                        {formatDistanceToNow(new Date(conv.lastMessage.createdAt), { addSuffix: false })}
                                                    </span>
                                                )}
                                            </div>

                                            <div className="flex justify-between items-center">
                                                <p className={`text-sm truncate pr-2 ${hasUnread ? 'font-medium text-gray-900' : 'text-gray-500'
                                                    }`}>
                                                    {conv.status === 'pending' && !conv.isRequester
                                                        ? 'Sent you a message request'
                                                        : conv.lastMessage?.content || 'No messages yet'}
                                                </p>
                                                {hasUnread && (
                                                    <span className="flex items-center justify-center w-5 h-5 bg-campus-primary text-white text-xs font-bold rounded-full">
                                                        {conv.unreadCount}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default ConversationList;
