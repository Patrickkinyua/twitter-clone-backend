import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { postService } from '../../services/postService';
import { uploadService } from '../../services/uploadService';
import type { Comment } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { formatDistanceToNow } from 'date-fns';

interface CommentSectionProps {
  postId: string;
  comments: Comment[];
  onCommentAdded?: (comment: Comment) => void;
  onCommentDeleted?: (commentId: string) => void;
}

const CommentSection = ({
  postId,
  comments: initialComments = [],
  onCommentAdded,
  onCommentDeleted
}: CommentSectionProps) => {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [content, setContent] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Update comments if initialComments changes
  useEffect(() => {
    setComments(initialComments);
  }, [initialComments]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!content.trim() && images.length === 0) || loading || !user) return;

    setLoading(true);
    try {
      const newComment = await postService.commentPost(postId, content, images);
      const commentWithAuthor = {
        ...newComment,
        author: {
          _id: user._id,
          username: user.username,
          fullname: user.fullname,
          profileimg: user.profileimg
        }
      } as Comment;

      setComments([commentWithAuthor, ...comments]);
      setContent('');
      setImages([]);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      onCommentAdded?.(commentWithAuthor);
    } catch (error) {
      console.error('Error adding comment:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleImageSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    try {
      const fileArray = Array.from(files);
      const uploadPromises = fileArray.map(file => uploadService.uploadFile(file));
      const results = await Promise.all(uploadPromises);
      const uploadedUrls = results.map(result => result.url);
      setImages([...images, ...uploadedUrls]);
    } catch (error) {
      console.error('Error uploading images:', error);
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (index: number) => {
    setImages(images.filter((_, i) => i !== index));
  };

  const handleDeleteComment = async (commentId: string) => {
    if (window.confirm('Are you sure you want to delete this comment?')) {
      try {
        await postService.deleteComment(commentId);
        setComments(comments.filter(comment => comment._id !== commentId));
        onCommentDeleted?.(commentId);
      } catch (error) {
        console.error('Error deleting comment:', error);
      }
    }
  };

  const toggleComments = () => {
    setShowComments(!showComments);
  };

  const timeAgo = (date: string) => {
    return formatDistanceToNow(new Date(date), { addSuffix: true });
  };

  return (
    <div className="mt-4 pt-4 border-t border-gray-100">
      {/* Comment Form */}
      <div className="mb-4">
        <form onSubmit={handleSubmit} className="flex flex-col space-y-2">
          <div className="flex space-x-2">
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
              disabled={loading || (!content.trim() && images.length === 0) || uploading}
              className="btn-primary text-sm px-4 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? '...' : 'Post'}
            </button>
          </div>

          {/* Image Upload UI */}
          <div className="flex items-center space-x-2">
            <label className="cursor-pointer inline-flex items-center space-x-1 text-campus-primary hover:text-campus-primary/80">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageSelect}
                className="hidden"
                disabled={uploading || loading}
              />
              <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span className="text-xs font-medium">{uploading ? 'Uploading...' : 'Add Photo'}</span>
            </label>
          </div>

          {/* Image Preview */}
          {images.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-2">
              {images.map((img, index) => (
                <div key={index} className="relative group">
                  <img
                    src={img}
                    alt={`Preview ${index + 1}`}
                    className="w-20 h-20 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity text-xs"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </form>
      </div>

      {/* Comments List */}
      <div className="space-y-4 max-h-96 overflow-y-auto custom-scrollbar">
        {comments.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-4">No comments yet. Be the first!</p>
        ) : (
          comments.map((comment) => (
            <div key={comment._id} className="flex space-x-2 group">
              <img
                src={comment.author?.profileimg || `https://ui-avatars.com/api/?name=${comment.author?.fullname || 'Unknown'}&background=4F46E5&color=fff`}
                alt={comment.author?.fullname || 'Unknown'}
                className="w-8 h-8 rounded-full flex-shrink-0"
              />
              <div className="flex-1">
                <div className="bg-gray-50 rounded-2xl px-4 py-2">
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="font-semibold text-sm text-gray-900">{comment.author?.fullname || 'Unknown'}</span>
                    <span className="text-xs text-gray-500">@{comment.author?.username || 'unknown'}</span>
                    <span className="text-xs text-gray-400">·</span>
                    <span className="text-xs text-gray-500">{timeAgo(comment.createdAt)}</span>
                  </div>
                  {comment.content && <p className="text-sm text-gray-800 break-words">{comment.content}</p>}

                  {/* Display Comment Images */}
                  {comment.images && comment.images.length > 0 && (
                    <div className="mt-2 grid grid-cols-2 gap-2 max-w-xs">
                      {comment.images.map((img, idx) => (
                        <img
                          key={idx}
                          src={img}
                          alt={`Comment attachment ${idx + 1}`}
                          className="rounded-lg object-cover w-full h-auto max-h-40 cursor-pointer hover:opacity-95 transition-opacity"
                          onClick={() => window.open(img, '_blank')}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Comment Actions (Like/Delete) */}
                <div className="flex items-center space-x-4 mt-1 ml-2">
                  {/* Add like button here if needed in future */}
                  {user && user._id === comment.author?._id && (
                    <button
                      onClick={() => handleDeleteComment(comment._id)}
                      className="text-xs text-gray-400 hover:text-red-500 font-medium opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default CommentSection;