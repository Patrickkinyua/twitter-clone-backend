import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';

const Sidebar = () => {
  const { user } = useAuth();
  const { unreadMessageCount } = useNotifications();

  return (
    <aside className="hidden lg:block w-64 h-screen sticky top-16">
      <div className="p-4 space-y-4">
        {/* Navigation Links */}
        <nav className="space-y-2">
          <Link
            to="/"
            className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-100 text-gray-700 hover:text-campus-primary transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            <span className="font-medium">Home</span>
          </Link>

          {user && (
            <>
              <Link
                to={`/profile/${user.username}`}
                className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-100 text-gray-700 hover:text-campus-primary transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span className="font-medium">Profile</span>
              </Link>

              <Link
                to="/study-groups"
                className="flex items-center space-x-3 p-3 rounded-lg hover:bg-gray-100 text-gray-700 hover:text-campus-primary transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
                <span className="font-medium">Study Groups</span>
              </Link>

              <Link
                to="/messages"
                className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-100 text-gray-700 hover:text-campus-primary transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  <span className="font-medium">Messages</span>
                </div>
                {unreadMessageCount > 0 && (
                  <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                    {unreadMessageCount > 99 ? '99+' : unreadMessageCount}
                  </span>
                )}
              </Link>
            </>
          )}
        </nav>

        {/* Suggested Users Section */}
        {user && (
          <div className="mt-8">
            <h3 className="text-sm font-semibold text-gray-500 uppercase mb-3">Quick Links</h3>
            <div className="space-y-2">
              <Link to="/study-groups" className="block p-3 bg-campus-light rounded-lg hover:bg-campus-light/80 transition-colors">
                <p className="text-sm text-gray-600 mb-1">📚 Study Groups</p>
                <p className="text-xs text-gray-500">Find study partners</p>
              </Link>
              <div className="p-3 bg-campus-light rounded-lg">
                <p className="text-sm text-gray-600 mb-1">🎓 Events</p>
                <p className="text-xs text-gray-500">Campus happenings</p>
              </div>
              <Link to="/messages" className="block p-3 bg-campus-light rounded-lg hover:bg-campus-light/80 transition-colors">
                <p className="text-sm text-gray-600 mb-1">💬 Messages</p>
                <p className="text-xs text-gray-500">Connect with peers</p>
              </Link>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;