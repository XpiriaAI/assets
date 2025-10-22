import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { FaSignOutAlt, FaUserCircle } from 'react-icons/fa';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="container navbar-content">
        <Link to={isAdmin ? '/admin/dashboard' : '/client/dashboard'} className="navbar-brand">
          <img src="/logo-xpiria.png" alt="XpiriaAI" className="navbar-logo" />
          <span>WhatsApp Manager</span>
        </Link>

        <div className="navbar-menu">
          {isAdmin && (
            <>
              <Link to="/admin/dashboard" className="navbar-link">Dashboard</Link>
              <Link to="/admin/clients" className="navbar-link">Clientes</Link>
              <Link to="/admin/groups" className="navbar-link">Grupos</Link>
              <Link to="/admin/messages" className="navbar-link">Mensagens</Link>
            </>
          )}

          <div className="navbar-user">
            <FaUserCircle size={20} />
            <span>{user?.name}</span>
          </div>

          <button onClick={handleLogout} className="btn btn-outline btn-sm">
            <FaSignOutAlt />
            Sair
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
