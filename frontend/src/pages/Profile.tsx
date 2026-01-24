import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import Header from '../components/layout/Header';
import Sidebar from '../components/layout/Sidebar';
import PostCard from '../components/posts/PostCard';
import CreatePost from '../components/posts/CreatePost';
import EditProfileModal from '../components/profile/EditProfileModal';
import { userService } from '../services/userService';
import { feedService } from '../services/feedService';
import { useAuth } from '../contexts/AuthContext';
import type { User, Post } from '../types';

const Profile = () => {
  const { username } = useParams<{ username: string }>();
  const { user: currentUser } = useAuth();
  const [profileUser, setProfileUser] = useState<User | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [following, setFollowing] = useState(false);
  const [loadingFollow, setLoadingFollow] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  const isOwnProfile = currentUser?.username === username;

  const loadProfile = async () => {
    if (!username) return;

    try {
      setLoading(true);
      const user = await userService.getUserProfile(username);
      setProfileUser(user);
      setFollowing(currentUser?.following?.includes(user._id) || false);

      // Load user's posts
      const userPosts = await feedService.getUserTimeline(username);
      setPosts(Array.isArray(userPosts) ? userPosts : []);
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, [username, currentUser]);

  const handleFollow = async () => {
    if (!profileUser || loadingFollow) return;

    setLoadingFollow(true);
    try {
      await userService.followUser(profileUser._id);
      setFollowing(!following);
      if (profileUser) {
        setProfileUser({
          ...profileUser,
          followers: following
            ? profileUser.followers.filter(id => id !== currentUser?._id)
            : [...profileUser.followers, currentUser?._id || ''],
        });
      }
    } catch (error) {
      console.error('Error following user:', error);
    } finally {
      setLoadingFollow(false);
    }
  };

  const handlePostCreated = () => {
    // Reload posts
    if (username) {
      feedService.getUserTimeline(username).then((posts) => {
        setPosts(Array.isArray(posts) ? posts : []);
      }).catch((error) => {
        console.error('Error reloading posts:', error);
        setPosts([]);
      });
    }
  };

  const handleProfileUpdate = () => {
    loadProfile();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-campus-primary"></div>
        </div>
      </div>
    );
  }

  if (!profileUser) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <p className="text-gray-500 text-lg">User not found</p>
            <Link to="/" className="text-campus-primary hover:underline mt-2 inline-block">
              Go back home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Sidebar */}
          <aside className="lg:col-span-3">
            <Sidebar />
          </aside>

          {/* Main Content */}
          <main className="lg:col-span-6 space-y-6">
            {/* Profile Header */}
            <div className="card">
              {/* Cover Image */}
              <div
                className="h-48 rounded-t-xl bg-gradient-to-r from-campus-primary to-campus-secondary mb-4"
                style={
                  profileUser.coverimg
                    ? { backgroundImage: `url(${profileUser.coverimg})`, backgroundSize: 'cover' }
                    : {}
                }
              />

              {/* Profile Info */}
              <div className="px-4 pb-4">
                <div className="flex items-start justify-between -mt-16 mb-4">
                  <img
                    src={
                      profileUser.profileimg ||
                      `https://ui-avatars.com/api/?name=${profileUser.fullname}&background=4F46E5&color=fff&size=128`
                    }
                    alt={profileUser.fullname}
                    className="w-32 h-32 rounded-full border-4 border-white shadow-lg"
                  />

                  <div className="mt-24 space-x-2">
                    {isOwnProfile ? (
                      <button
                        onClick={() => setIsEditModalOpen(true)}
                        className="btn-outline"
                      >
                        Edit Profile
                      </button>
                    ) : (
                      <>
                        <button
                          onClick={handleFollow}
                          disabled={loadingFollow}
                          className={`btn-primary ${following ? 'bg-gray-600 hover:bg-gray-700' : ''}`}
                        >
                          {loadingFollow ? '...' : following ? 'Following' : 'Follow'}
                        </button>
                        <Link
                          to="/messages"
                          state={{ recipientId: profileUser._id }}
                          className="btn-outline"
                        >
                          Message
                        </Link>
                      </>
                    )}
                  </div>
                </div>

                <div>
                  <h1 className="text-2xl font-bold text-gray-900">{profileUser.fullname}</h1>
                  <p className="text-gray-500">@{profileUser.username}</p>
                  {profileUser.bio && (
                    <p className="mt-3 text-gray-700">{profileUser.bio}</p>
                  )}
                  {profileUser.link && (
                    <a
                      href={profileUser.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-campus-primary hover:underline text-sm mt-2 inline-block"
                    >
                      {profileUser.link}
                    </a>
                  )}

                  <div className="flex space-x-6 mt-4 text-sm">
                    <div>
                      <span className="font-semibold text-gray-900">{profileUser.following?.length || 0}</span>
                      <span className="text-gray-500 ml-1">Following</span>
                    </div>
                    <div>
                      <span className="font-semibold text-gray-900">{profileUser.followers?.length || 0}</span>
                      <span className="text-gray-500 ml-1">Followers</span>
                    </div>
                    <div>
                      <span className="font-semibold text-gray-900">{posts.length}</span>
                      <span className="text-gray-500 ml-1">Posts</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Create Post (only if own profile) */}
            {isOwnProfile && <CreatePost onPostCreated={handlePostCreated} />}

            {/* Posts */}
            {posts.length === 0 ? (
              <div className="card p-8 text-center">
                <p className="text-gray-500">No posts yet. 📝</p>
                {isOwnProfile && <p className="text-sm text-gray-400 mt-2">Start sharing your campus life!</p>}
              </div>
            ) : (
              <div className="space-y-4">
                {posts.map((post) => (
                  <PostCard key={post._id} post={post} onUpdate={handlePostCreated} />
                ))}
              </div>
            )}
          </main>

          {/* Right Sidebar */}
          <aside className="lg:col-span-3">
            <div className="card sticky top-24">
              <h3 className="font-bold text-gray-900 mb-4">📚 Quick Stats</h3>
              <div className="space-y-3">
                <div className="p-3 bg-campus-light rounded-lg">
                  <p className="text-xs text-gray-600">Active Connections</p>
                  <p className="text-2xl font-bold text-campus-primary mt-1">
                    {profileUser.followers?.length || 0}
                  </p>
                </div>
                <div className="p-3 bg-campus-light rounded-lg">
                  <p className="text-xs text-gray-600">Total Posts</p>
                  <p className="text-2xl font-bold text-campus-secondary mt-1">{posts.length}</p>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {isOwnProfile && (
        <EditProfileModal
          user={profileUser}
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          onUpdate={handleProfileUpdate}
        />
      )}
    </div>
  );
};

export default Profile;