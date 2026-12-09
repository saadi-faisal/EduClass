import { useState } from 'react';
import { Outlet, Link } from 'react-router-dom';
import { Menu } from 'lucide-react';
import Sidebar from './Sidebar.jsx';
import Notification from './Notification.jsx';
import Avatar from './Avatar.jsx';
import { useApp } from '../services/AppContext.jsx';

// Sidebar + top bar. The page content is shown where <Outlet /> is.
export default function DashboardLayout() {
  const { user } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="app-layout">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="main-area">
        <header className="topbar">
          <button className="menu-btn" onClick={() => setMenuOpen(true)} aria-label="Open menu">
            <Menu size={24} />
          </button>
          <div className="topbar-title">{user.role === 'teacher' ? 'Teacher' : 'Student'} Portal</div>
          <div className="topbar-right">
            <Notification />
            <Link to="/profile" className="topbar-user">
              <Avatar name={user.name} size={36} />
              <span>{user.name}</span>
            </Link>
          </div>
        </header>
        <main className="page">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
