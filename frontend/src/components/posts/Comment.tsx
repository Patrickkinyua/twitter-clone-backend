import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { postService } from '../../services/postService';
import { formatDistanceToNow } from 'date-fns';
import { Link } from 'react-router-dom';

type CommentProps = {
  comment: {
    _id: string;
    author: {
      _id: string;
      username: string;
      profileimg?: string;
      fullname?: string;
    };
    content: string;
    createdAt: string;
    likes: string[];
  };
  onDelete: (commentId: string) => void;
};

export const Comment = ({ comment, onDelete }: CommentProps) => {
  const { user } = useAuth();
  const [isLiked, setIsLiked] = useState(comment.likes?.includes(user?._id || ''));
  const [likeCount, setLikeCount] = useState(comment.likes?.length || 0);

  const handleLike = async () => {
    try {
      // Optimistic update
      const newLikeStatus = !isLiked;
      setIsLiked(newLikeStatus);
      setLikeCount(prev => newLikeStatus ? prev + 1 : prev - 1);
      
      // API call
      await postService.likeComment(comment._id);
    } catch (error) {
      console.error('Error liking comment:', error);
      // Revert on error
      setIsLiked(!isLiked);
      setLikeCount(prev => isLiked ? prev - 1 : prev + 1);
    }
  };

  return (
    <div className="p-4 border-b border-gray-100">
      <div className="flex items-start space-x-3">
        <Link to={`/profile/${comment.author.username}`} className="flex-shrink-0">
          <img 
            src={comment.author.profileimg || '/default-avatar.png'} 
            alt={comment.author.username}
            className="w-10 h-10 rounded-full object-cover"
          />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-1">
            <Link to={`/profile/${comment.author.username}`} className="font-semibold hover:underline">
              {comment.author.fullname || comment.author.username}
            </Link>
            <span className="text-gray-500 text-sm">
              @{comment.author.username}
            </span>
            <span className="text-gray-400 text-sm">
              · {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
            </span>
          </div>
          <p className="mt-1 text-gray-800">{comment.content}</p>
          
          <div className="flex items-center mt-2 space-x-4 text-gray-500 text-sm">
            <button 
              onClick={handleLike}
              className={`flex items-center space-x-1 hover:text-red-500 ${isLiked ? 'text-red-500' : ''}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              <span>{likeCount}</span>
            </button>
            
            {user?._id === comment.author._id && (
              <button 
                onClick={() => onDelete(comment._id)}
                className="text-red-500 hover:text-red-700"
              >
                Delete
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

type CommentSectionProps = {
  postId: string;
  comments: Array<{
    _id: string;
    author: {
      _id: string;
      username: string;
      profileimg?: string;
      fullname?: string;
    };
    content: string;
    createdAt: string;
    likes: string[];
  }>;
  onCommentAdded: (comment: any) => void;
  onCommentDeleted: (commentId: string) => void;
};

export const CommentSection = ({ 
  postId, 
  comments = [], 
  onCommentAdded, 
  onCommentDeleted 
}: CommentSectionProps) => {
  const [commentText, setCommentText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { user } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !user) return;

    try {
      setIsSubmitting(true);
      const newComment = await postService.commentPost(postId, commentText);
      onCommentAdded(newComment);
      setCommentText('');
    } catch (error) {
      console.error('Error adding comment:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (window.confirm('Are you sure you want to delete this comment?')) {
      try {
        await postService.deleteComment(commentId);
        onCommentDeleted(commentId);
      } catch (error) {
        console.error('Error deleting comment:', error);
      }
    }
  };

  return (
    <div className="border-t border-gray-100">
      {/* Comment form */}
      {user && (
        <form onSubmit={handleSubmit} className="p-4 border-b border-gray-100">
          <div className="flex space-x-3">
            <img 
              src={user.profileimg || '/default-avatar.png'} 
              alt={user.username}
              className="w-10 h-10 rounded-full object-cover flex-shrink-0"
            />
            <div className="flex-1">
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment..."
                className="w-full border border-gray-200 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                rows={2}
                disabled={isSubmitting}
              />
              <div className="flex justify-end mt-2">
                <button
                  type="submit"
                  disabled={!commentText.trim() || isSubmitting}
                  className="px-4 py-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Posting...' : 'Comment'}
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* Comments list */}
      <div className="divide-y divide-gray-100">
        {comments.length === 0 ? (
          <div className="p-4 text-center text-gray-500">
            No comments yet. Be the first to comment!
          </div>
        ) : (
          comments.map((comment) => (
            <Comment 
              key={comment._id} 
              comment={comment} 
              onDelete={handleDeleteComment} 
            />
          ))
        )}
      </div>
    </div>
  );
};
