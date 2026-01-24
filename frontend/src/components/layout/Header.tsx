import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { useNotifications } from '../../contexts/NotificationContext';

const Header = () => {
  const { user, logout } = useAuth();
  const { unreadMessageCount } = useNotifications();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-gradient-to-br from-campus-primary to-campus-secondary rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-xl">CC</span>
            </div>
            <span className="text-xl font-bold text-campus-primary hidden sm:block">Campussema</span>
          </Link>

          {/* Navigation */}
          <nav className="flex items-center space-x-4 md:space-x-6">
            <Link to="/" className="text-gray-700 hover:text-campus-primary font-medium transition-colors hidden md:block">
              Home
            </Link>
            {user && (
              <>
                <Link
                  to="/study-groups"
                  className="text-gray-700 hover:text-campus-primary font-medium transition-colors hidden md:block"
                >
                  Study Groups
                </Link>
                <Link
                  to="/messages"
                  className="relative text-gray-700 hover:text-campus-primary font-medium transition-colors"
                >
                  <span className="hidden md:inline">Messages</span>
                  <span className="md:hidden">
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                    </svg>
                  </span>
                  {unreadMessageCount > 0 && (
                    <span className="absolute -top-1 -right-2 flex items-center justify-center min-w-[1.25rem] h-5 px-1 bg-red-500 text-white text-xs font-bold rounded-full">
                      {unreadMessageCount > 99 ? '99+' : unreadMessageCount}
                    </span>
                  )}
                </Link>
              </>
            )}
          </nav>

          {/* User Menu */}
          {user && (
            <div className="flex items-center space-x-4">
              <Link
                to={`/profile/${user.username}`}
                className="flex items-center space-x-2 hover:opacity-80 transition-opacity"
              >
                <img
                  src={user.profileimg || `https://ui-avatars.com/api/?name=${user.fullname}&background=4F46E5&color=fff`}
                  alt={user.fullname}
                  className="w-10 h-10 rounded-full border-2 border-campus-primary/20"
                />
                <span className="hidden sm:block font-medium text-gray-700">{user.fullname}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="btn-secondary text-sm"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;