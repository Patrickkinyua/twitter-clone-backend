import { useState, useEffect, useRef } from 'react';
import { format } from 'date-fns';
import { useAuth } from '../../contexts/AuthContext';
import { useSocket } from '../../contexts/SocketContext';
import { messageService } from '../../services/messageService';
import type { Conversation, Message, User } from '../../types';

interface ChatWindowProps {
    conversation: Conversation;
    messages: Message[];
    loading: boolean;
    onSendMessage: (content: string, images?: string[], files?: any[]) => void;
    onAcceptRequest: () => void;
    onDeclineRequest: () => void;
}

const ChatWindow = ({
    conversation,
    messages,
    loading,
    onSendMessage,
    onAcceptRequest,
    onDeclineRequest
}: ChatWindowProps) => {
    const { user } = useAuth();
    const { socket } = useSocket();
    const [content, setContent] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const [otherUserTyping, setOtherUserTyping] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const typingTimeoutRef = useRef<any>(null);

    const otherUser = conversation.otherUser;
    const isPending = conversation.status === 'pending';
    const isRequester = conversation.isRequester;

    // Scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, otherUserTyping]);

    // Handle typing events
    useEffect(() => {
        if (!socket || !otherUser) return;

        socket.on('dm:typing', ({ conversationId, userId, isTyping }) => {
            if (conversationId === conversation._id && userId === otherUser._id) {
                setOtherUserTyping(isTyping);
            }
        });

        return () => {
            socket.off('dm:typing');
        };
    }, [socket, conversation._id, otherUser]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setContent(e.target.value);

        // Emit typing status
        if (socket && otherUser) {
            if (!isTyping) {
                setIsTyping(true);
                socket.emit('dm:typing:start', {
                    conversationId: conversation._id,
                    recipientId: otherUser._id
                });
            }

            if (typingTimeoutRef.current) {
                clearTimeout(typingTimeoutRef.current);
            }

            typingTimeoutRef.current = setTimeout(() => {
                setIsTyping(false);
                socket.emit('dm:typing:stop', {
                    conversationId: conversation._id,
                    recipientId: otherUser._id
                });
            }, 1000);
        }
    };

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (!content.trim()) return;

        onSendMessage(content, [], []);
        setContent('');
        setIsTyping(false);
    };

    if (!otherUser) return null;

    return (
        <div className="flex flex-col h-full bg-white">
            {/* Header */}
            <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                    <img
                        src={otherUser.profileimg || `https://ui-avatars.com/api/?name=${otherUser.fullname}&background=4F46E5&color=fff`}
                        alt={otherUser.fullname}
                        className="w-10 h-10 rounded-full border border-gray-200"
                    />
                    <div>
                        <h3 className="font-bold text-gray-900">{otherUser.fullname}</h3>
                        <p className="text-xs text-gray-500">@{otherUser.username}</p>
                    </div>
                </div>
                {/* Actions (info, block, report) could go here */}
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
                {loading ? (
                    <div className="flex justify-center py-8">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-campus-primary"></div>
                    </div>
                ) : (
                    <>
                        {/* Request Status Banner */}
                        {isPending && (
                            <div className="bg-campus-light border border-campus-primary/20 rounded-lg p-4 mb-4 text-center">
                                {isRequester ? (
                                    <p className="text-gray-700">
                                        You sent a message request to <strong>{otherUser.fullname}</strong>.
                                        They need to accept it before they can reply.
                                    </p>
                                ) : (
                                    <div>
                                        <p className="text-gray-800 font-medium mb-3">
                                            <strong>{otherUser.fullname}</strong> wants to send you a message.
                                        </p>
                                        <div className="flex justify-center space-x-4">
                                            <button
                                                onClick={onAcceptRequest}
                                                className="btn-primary py-1 px-6"
                                            >
                                                Accept
                                            </button>
                                            <button
                                                onClick={onDeclineRequest}
                                                className="btn-outline text-red-600 border-red-200 hover:bg-red-50 py-1 px-6"
                                            >
                                                Decline
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Messages List */}
                        {messages.map((msg, idx) => {
                            const isMe = msg.sender._id === user?._id;
                            const showAvatar = !isMe && (idx === 0 || messages[idx - 1].sender._id !== msg.sender._id);

                            return (
                                <div key={msg._id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                                    {!isMe && (
                                        <div className="w-8 mr-2 flex-shrink-0">
                                            {showAvatar && (
                                                <img
                                                    src={msg.sender.profileimg || `https://ui-avatars.com/api/?name=${msg.sender.fullname}&background=4F46E5&color=fff`}
                                                    alt={msg.sender.fullname}
                                                    className="w-8 h-8 rounded-full"
                                                />
                                            )}
                                        </div>
                                    )}

                                    <div className={`max-w-[70%] group rounded-2xl px-4 py-2 shadow-sm ${isMe
                                        ? 'bg-campus-primary text-white rounded-br-none'
                                        : 'bg-white border border-gray-100 text-gray-800 rounded-bl-none'
                                        }`}>
                                        {/* Images */}
                                        {msg.images && msg.images.length > 0 && (
                                            <div className="mb-2 space-y-2">
                                                {msg.images.map((img, i) => (
                                                    <img key={i} src={img} alt="Attachment" className="rounded-lg max-w-full" />
                                                ))}
                                            </div>
                                        )}

                                        {/* Files */}
                                        {msg.files && msg.files.length > 0 && (
                                            <div className="mb-2 space-y-2">
                                                {msg.files.map((file, i) => (
                                                    <div key={i} className={`flex items-center p-2 rounded-lg ${isMe ? 'bg-white/20' : 'bg-gray-100'
                                                        }`}>
                                                        <span className="text-xl mr-2">📎</span>
                                                        <a
                                                            href={file.url}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className={`text-sm hover:underline ${isMe ? 'text-white' : 'text-campus-primary'}`}
                                                        >
                                                            {file.name}
                                                        </a>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {/* Content */}
                                        {msg.content && <p className="whitespace-pre-wrap">{msg.content}</p>}

                                        {/* Time */}
                                        <p className={`text-[10px] mt-1 text-right opacity-70 ${isMe ? 'text-white' : 'text-gray-400'}`}>
                                            {format(new Date(msg.createdAt), 'h:mm a')}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}

                        {otherUserTyping && (
                            <div className="flex justify-start ml-10">
                                <div className="bg-gray-100 rounded-full px-4 py-2">
                                    <div className="flex space-x-1">
                                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                                        <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                                    </div>
                                </div>
                            </div>
                        )}

                        <div ref={messagesEndRef} />
                    </>
                )}
            </div>

            {/* Input */}
            {(!isPending || isRequester) && (
                <form onSubmit={handleSend} className="p-4 border-t border-gray-100 bg-white">
                    <div className="flex items-center space-x-2">
                        {/* File Upload Button (mock) */}
                        <button
                            type="button"
                            className="p-2 text-gray-500 hover:text-campus-primary hover:bg-gray-50 rounded-full transition-colors"
                            title="Attach functionality coming soon"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                            </svg>
                        </button>

                        <input
                            type="text"
                            value={content}
                            onChange={handleInputChange}
                            placeholder="Type a message..."
                            className="flex-1 bg-gray-100 border-transparent focus:bg-white focus:border-campus-primary rounded-full px-4 py-2 transition-all"
                        />

                        <button
                            type="submit"
                            disabled={!content.trim()}
                            className="p-2 bg-campus-primary text-white rounded-full hover:bg-campus-secondary disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-md"
                        >
                            <svg className="w-5 h-5 transform rotate-90" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
                            </svg>
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
};

export default ChatWindow;
