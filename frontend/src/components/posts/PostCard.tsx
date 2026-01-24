import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { postService } from '../../services/postService';
import type { Post, Comment } from '../../types';
import { formatDistanceToNow } from 'date-fns';
import CommentSection from './CommentSection';

interface PostCardProps {
  post: Post;
  onUpdate?: () => void;
}

const PostCard = ({ post, onUpdate }: PostCardProps) => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [liked, setLiked] = useState(post.likes?.includes(user?._id || '') || false);
  const [likesCount, setLikesCount] = useState(post.likes?.length || 0);
  const [loading, setLoading] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [comments, setComments] = useState<Comment[]>(post.comments || []);
  const [commentCount, setCommentCount] = useState(post.comments?.length || 0);

  useEffect(() => {
    // Update local state when post prop changes
    setLiked(post.likes?.includes(user?._id || '') || false);
    setLikesCount(post.likes?.length || 0);
    setCommentCount(post.comments?.length || 0);
  }, [post, user?._id]);

  const handleLike = async () => {
    if (loading || !user) return;

    setLoading(true);
    const wasLiked = liked;

    // Optimistic update
    setLiked(!wasLiked);
    setLikesCount(prev => wasLiked ? Math.max(0, prev - 1) : prev + 1);

    try {
      await postService.likePost(post._id);
      onUpdate?.();
    } catch (error) {
      // Revert on error
      setLiked(wasLiked);
      setLikesCount(prev => wasLiked ? prev + 1 : Math.max(0, prev - 1));
      console.error('Error liking post:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCommentAdded = (newComment: Comment) => {
    setComments(prev => [newComment, ...prev]);
    setCommentCount(prev => prev + 1);
    onUpdate?.();
  };

  const handleCommentDeleted = (commentId: string) => {
    setComments(prev => prev.filter(c => c._id !== commentId));
    setCommentCount(prev => Math.max(0, prev - 1));
    onUpdate?.();
  };

  const navigateToProfile = (e: React.MouseEvent, username: string) => {
    e.stopPropagation();
    navigate(`/profile/${username}`);
  };

  const toggleComments = () => {
    setShowComments(!showComments);
  };

  const timeAgo = (date: string) => {
    return formatDistanceToNow(new Date(date), { addSuffix: true });
  };

  return (
    <div className="card hover:shadow-lg transition-shadow">
      {/* Post Header */}
      <div className="flex items-start justify-between mb-3">
        <div
          onClick={(e) => navigateToProfile(e, post.author?.username || '')}
          className="flex items-center space-x-3 flex-1 cursor-pointer"
        >
          <img
            src={post.author?.profileimg || `https://ui-avatars.com/api/?name=${post.author?.fullname || 'Unknown'}&background=4F46E5&color=fff`}
            alt={post.author?.fullname || 'Unknown User'}
            className="w-12 h-12 rounded-full border-2 border-campus-primary/20"
          />
          <div>
            <h3 className="font-semibold text-gray-900 hover:text-campus-primary transition-colors">
              {post.author?.fullname || 'Unknown User'}
            </h3>
            <p className="text-sm text-gray-500">@{post.author?.username || 'unknown'} · {timeAgo(post.createdAt)}</p>
          </div>
        </div>
      </div>

      {/* Post Content */}
      <div className="mb-4">
        <p className="text-gray-800 whitespace-pre-wrap">{post.content}</p>
        {post.images && post.images.length > 0 && (
          <div className="mt-3 grid grid-cols-2 gap-2 rounded-lg overflow-hidden">
            {post.images.map((img, idx) => (
              <img
                key={idx}
                src={img}
                alt={`Post image ${idx + 1}`}
                className="w-full h-48 object-cover"
              />
            ))}
          </div>
        )}
      </div>

      {/* Post Actions */}
      <div className="flex items-center space-x-6 pt-3 border-t border-gray-100">
        <button
          onClick={handleLike}
          disabled={loading}
          className={`flex items-center space-x-2 transition-colors ${liked ? 'text-campus-secondary' : 'text-gray-500 hover:text-campus-secondary'
            }`}
        >
          <svg className="w-5 h-5" fill={liked ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
          <span className="text-sm font-medium">{likesCount}</span>
        </button>

        <button
          onClick={() => setShowComments(!showComments)}
          className="flex items-center space-x-2 text-gray-500 hover:text-campus-primary transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
          </svg>
          <span className="text-sm font-medium">{post.comments?.length || 0}</span>
        </button>
      </div>

      {/* Comments Section */}
      {showComments && (
        <CommentSection
          postId={post._id}
          comments={post.comments || []}
          onCommentAdded={onUpdate}
        />
      )}
    </div>
  );
};

export default PostCard;