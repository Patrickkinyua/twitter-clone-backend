import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const Header = () => {
  const { user, logout } = useAuth();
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
          <nav className="hidden md:flex items-center space-x-6">
            <Link to="/" className="text-gray-700 hover:text-campus-primary font-medium transition-colors">
              Home
            </Link>
            {user && (
              <>
                <Link 
                  to="/study-groups" 
                  className="text-gray-700 hover:text-campus-primary font-medium transition-colors"
                >
                  Study Groups
                </Link>
                <Link 
                  to={`/profile/${user.username}`} 
                  className="text-gray-700 hover:text-campus-primary font-medium transition-colors"
                >
                  Profile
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