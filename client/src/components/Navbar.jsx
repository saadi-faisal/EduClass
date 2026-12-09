import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Menu, X } from 'lucide-react';
import { useApp } from '../services/AppContext.jsx';

// Navbar for the public landing page
export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user } = useApp();
  const close = () => setOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <a href="#home" className="logo">
          <GraduationCap size={28} /> EduClass
        </a>
        <button className="nav-toggle" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
        <nav className={'nav-links' + (open ? ' open' : '')}>
          <a href="#home" onClick={close}>Home</a>
          <a href="#features" onClick={close}>Features</a>
          <a href="#about" onClick={close}>About</a>
          {user ? (
            <Link to="/dashboard" className="btn btn-primary btn-sm">Go to Dashboard</Link>
          ) : (
            <>
              <Link to="/login" onClick={close}>Login</Link>
              <Link to="/register" onClick={close}>Register</Link>
              <Link to="/register" className="btn btn-accent btn-sm">Get Started</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
