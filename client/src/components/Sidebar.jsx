import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, BookOpen, PlusCircle, ClipboardList, FileCheck, Award, User, LogOut, GraduationCap } from 'lucide-react';
import { useApp } from '../services/AppContext.jsx';

const teacherLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/classes', label: 'My Classes', icon: BookOpen },
  { to: '/create-class', label: 'Create Class', icon: PlusCircle },
  { to: '/assignments', label: 'Assignments', icon: ClipboardList },
  { to: '/submissions', label: 'Submissions', icon: FileCheck },
  { to: '/profile', label: 'Profile', icon: User },
];

const studentLinks = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/classes', label: 'My Classes', icon: BookOpen },
  { to: '/assignments', label: 'Assignments', icon: ClipboardList },
  { to: '/submissions', label: 'My Submissions', icon: FileCheck },
  { to: '/grades', label: 'Grades', icon: Award },
  { to: '/profile', label: 'Profile', icon: User },
];

export default function Sidebar({ open, onClose }) {
  const { user, logout } = useApp();
  const navigate = useNavigate();
  const links = user.role === 'teacher' ? teacherLinks : studentLinks;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {open && <div className="sidebar-overlay" onClick={onClose}></div>}
      <aside className={'sidebar' + (open ? ' open' : '')}>
        <div className="sidebar-logo">
          <GraduationCap size={28} /> EduClass
        </div>
        <nav className="sidebar-nav">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink key={link.to} to={link.to} onClick={onClose} className={({ isActive }) => 'side-link' + (isActive ? ' active' : '')}>
                <Icon size={19} /> {link.label}
              </NavLink>
            );
          })}
        </nav>
        <button className="side-link logout-btn" onClick={handleLogout}>
          <LogOut size={19} /> Logout
        </button>
      </aside>
    </>
  );
}
