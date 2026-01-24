import { useEffect, useCallback } from 'react';
import { useSocket } from '../contexts/SocketContext';
import type { Post, Comment } from '../types';

interface UsePostSocketProps {
  postId?: string;
  onNewPost?: (post: Post) => void;
  onNewComment?: (comment: Comment) => void;
  onPostLike?: (data: { postId: string; userId: string }) => void;
  onCommentLike?: (data: { commentId: string; userId: string }) => void;
  onTypingStatus?: (data: { userId: string; isTyping: boolean }) => void;
  onUserOnline?: (userId: string) => void;
  onUserOffline?: (userId: string) => void;
}

export const usePostSocket = ({
  postId,
  onNewPost,
  onNewComment,
  onPostLike,
  onCommentLike,
  onTypingStatus,
  onUserOnline,
  onUserOffline,
}: UsePostSocketProps = {}) => {
  const { socket, isConnected } = useSocket();

  // Emit typing status
  const emitTyping = useCallback((isTyping: boolean) => {
    if (!socket || !postId) return;
    
    const event = isTyping ? 'typing:start' : 'typing:stop';
    socket.emit(event, { postId });
  }, [socket, postId]);

  // Set up all socket event listeners
  useEffect(() => {
    if (!socket || !isConnected) return;

    // New post created
    if (onNewPost) {
      socket.on('post:new', onNewPost);
    }

    // New comment on current post
    if (onNewComment && postId) {
      const commentEvent = `post:${postId}:comment`;
      socket.on(commentEvent, onNewComment);
    }

    // Post like
    if (onPostLike && postId) {
      const likeEvent = `post:${postId}:like`;
      socket.on(likeEvent, onPostLike);
    }

    // Comment like
    if (onCommentLike) {
      socket.on('comment:like', onCommentLike);
    }

    // Typing status
    if (onTypingStatus) {
      socket.on('typing:status', onTypingStatus);
    }

    // User online/offline
    if (onUserOnline) {
      socket.on('user:online', ({ userId }) => onUserOnline(userId));
    }
    if (onUserOffline) {
      socket.on('user:offline', ({ userId }) => onUserOffline(userId));
    }

    // Clean up event listeners
    return () => {
      if (onNewPost) socket.off('post:new', onNewPost);
      if (onNewComment && postId) {
        socket.off(`post:${postId}:comment`, onNewComment);
      }
      if (onPostLike && postId) {
        socket.off(`post:${postId}:like`, onPostLike);
      }
      if (onCommentLike) socket.off('comment:like', onCommentLike);
      if (onTypingStatus) socket.off('typing:status', onTypingStatus);
      if (onUserOnline) socket.off('user:online');
      if (onUserOffline) socket.off('user:offline');
    };
  }, [
    socket,
    isConnected,
    postId,
    onNewPost,
    onNewComment,
    onPostLike,
    onCommentLike,
    onTypingStatus,
    onUserOnline,
    onUserOffline,
  ]);

  return {
    emitTyping,
    isConnected,
  };
};

export default usePostSocket;
