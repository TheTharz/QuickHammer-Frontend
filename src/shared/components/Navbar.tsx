import { useNavigate, useLocation } from 'react-router-dom';
import { authService } from '../../features/auth/services/authService';
import './Navbar.css';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const user = authService.getCurrentUser();

  const handleLogout = () => {
    authService.logout();
    navigate('/login', { replace: true });
  };

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <header className="navbar">
      <h1 className="navbar-logo" onClick={() => navigate('/home')}>
        QuickHammer
      </h1>
      
      <nav className="navbar-nav">
        <button
          onClick={() => navigate('/home')}
          className={`nav-link ${isActive('/home') ? 'active' : ''}`}
        >
          Browse Jobs
        </button>
        <button
          onClick={() => navigate('/create-job')}
          className={`nav-link ${isActive('/create-job') ? 'active' : ''}`}
        >
          Create Job
        </button>
        <button
          onClick={() => navigate('/my-bids')}
          className={`nav-link ${isActive('/my-bids') ? 'active' : ''}`}
        >
          My Jobs & Bids
        </button>
        <button
          onClick={() => navigate('/my-bids-placed')}
          className={`nav-link ${isActive('/my-bids-placed') ? 'active' : ''}`}
        >
          My Placed Bids
        </button>
      </nav>

      <div className="navbar-actions">
        <span className="navbar-user">Welcome, {user?.firstName || 'User'}</span>
        <button onClick={handleLogout} className="navbar-logout">
          Logout
        </button>
      </div>
    </header>
  );
};

export default Navbar;
