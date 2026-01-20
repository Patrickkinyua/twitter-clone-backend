import { useState, useEffect } from 'react';
import Header from '../components/layout/Header';
import Sidebar from '../components/layout/Sidebar';
import CreatePost from '../components/posts/CreatePost';
import PostCard from '../components/posts/PostCard';
import { postService } from '../services/postService';
import { feedService } from '../services/feedService';
import type { Post } from '../types';

const Home = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadPosts = async () => {
    try {
      setLoading(true);
      const feedPosts = await feedService.getHomeFeed();
      // Ensure it's always an array
      setPosts(Array.isArray(feedPosts) ? feedPosts : []);
      setError('');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load posts');
      console.error('Error loading posts:', err);
      setPosts([]); // Reset to empty array on error
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, []);

  const handlePostCreated = () => {
    loadPosts();
  };

  const handlePostUpdate = () => {
    loadPosts();
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Sidebar */}
          <aside className="lg:col-span-3">
            <Sidebar />
          </aside>

          {/* Main Feed */}
          <main className="lg:col-span-6 space-y-6">
            <CreatePost onPostCreated={handlePostCreated} />

            {error && (
              <div className="card p-4 bg-red-50 border-red-200 text-red-700">
                {error}
              </div>
            )}

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-campus-primary"></div>
              </div>
            ) : posts.length === 0 ? (
              <div className="card p-8 text-center">
                <p className="text-gray-500 mb-4">No posts yet. Be the first to share something! 🎓</p>
                <p className="text-sm text-gray-400">Follow users to see their posts in your feed.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {posts.map((post) => (
                  <PostCard key={post._id} post={post} onUpdate={handlePostUpdate} />
                ))}
              </div>
            )}
          </main>

          {/* Right Sidebar - Suggested Users */}
          <aside className="lg:col-span-3">
            <div className="card sticky top-24">
              <h3 className="font-bold text-gray-900 mb-4">🎓 Discover Campus</h3>
              <div className="space-y-3">
                <div className="p-3 bg-campus-light rounded-lg cursor-pointer hover:bg-campus-light/80 transition-colors">
                  <p className="font-semibold text-sm text-gray-800">Find Study Partners</p>
                  <p className="text-xs text-gray-600 mt-1">Connect with classmates</p>
                </div>
                <div className="p-3 bg-campus-light rounded-lg cursor-pointer hover:bg-campus-light/80 transition-colors">
                  <p className="font-semibold text-sm text-gray-800">Campus Events</p>
                  <p className="text-xs text-gray-600 mt-1">See what's happening</p>
                </div>
                <div className="p-3 bg-campus-light rounded-lg cursor-pointer hover:bg-campus-light/80 transition-colors">
                  <p className="font-semibold text-sm text-gray-800">Student Groups</p>
                  <p className="text-xs text-gray-600 mt-1">Join communities</p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default Home;