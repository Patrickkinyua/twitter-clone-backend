import { useState } from 'react';
import { postService } from '../../services/postService';
import type { Comment } from '../../types';
import { useAuth } from '../../contexts/AuthContext';

interface CommentSectionProps {
  postId: string;
  comments: Comment[];
  onCommentAdded?: () => void;
}

const CommentSection = ({ postId, comments: initialComments, onCommentAdded }: CommentSectionProps) => {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim() || loading) return;

    setLoading(true);
    try {
      const response = await postService.commentPost(postId, content);
      if (response.comment) {
        setComments([...comments, response.comment as Comment]);
        setContent('');
        if (onCommentAdded) {
          onCommentAdded();
        }
      }
    } catch (error) {
      console.error('Error adding comment:', error);
    } finally {
      setLoading(false);
    }
  };

  const timeAgo = (date: string) => {
    const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
    if (seconds < 60) return 'just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  return (
    <div className="mt-4 pt-4 border-t border-gray-100">
      {/* Comment Form */}
      <form onSubmit={handleSubmit} className="mb-4 flex space-x-2">
        <input
          type="text"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Write a comment..."
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-campus-primary focus:border-transparent text-sm"
          maxLength={300}
        />
        <button
          type="submit"
          disabled={loading || !content.trim()}
          className="btn-primary text-sm px-4 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? '...' : 'Post'}
        </button>
      </form>

      {/* Comments List */}
      <div className="space-y-3 max-h-64 overflow-y-auto">
        {comments.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-4">No comments yet. Be the first!</p>
        ) : (
          comments.map((comment) => (
            <div key={comment._id} className="flex space-x-2">
              <img
                src={comment.user.profileimg || `https://ui-avatars.com/api/?name=${comment.user.fullname}&background=4F46E5&color=fff`}
                alt={comment.user.fullname}
                className="w-8 h-8 rounded-full flex-shrink-0"
              />
              <div className="flex-1 bg-gray-50 rounded-lg p-2">
                <div className="flex items-center space-x-2 mb-1">
                  <span className="font-semibold text-sm text-gray-900">{comment.user.fullname}</span>
                  <span className="text-xs text-gray-500">@{comment.user.username}</span>
                  <span className="text-xs text-gray-400">·</span>
                  <span className="text-xs text-gray-500">{timeAgo(comment.createdAt)}</span>
                </div>
                <p className="text-sm text-gray-700">{comment.content}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default CommentSection;