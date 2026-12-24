import React, { useState } from 'react';
import { Activity, LogOut, Menu, Monitor, UserCheck, X } from 'lucide-react';

export default function Navbar({ route, navigate, user, health, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const go = (target, sectionId = null) => {
    setMenuOpen(false);
    navigate(target);
    if (sectionId) {
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  };

  const dashboardRoute =
    user?.role === 'ADMIN'
      ? '/admin'
      : user?.role === 'STAFF'
        ? '/staff'
        : '/customer';

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <button className="brand-btn" onClick={() => go('/')} type="button">
          <span className="brandmark">
            <Activity size={20} />
          </span>
          <span className="brand-text">
            <b>
              SmartQueue <span>AI</span>
            </b>
            <small>INTELLIGENT QUEUE PLATFORM</small>
          </span>
        </button>

        <nav className={`nav-links ${menuOpen ? 'open' : ''}`} aria-label="Primary navigation">
          <button
            type="button"
            className={route === '/' ? 'nav-link active' : 'nav-link'}
            onClick={() => go('/', 'hero')}
          >
            Home
          </button>
          <button
            type="button"
            className="nav-link"
            onClick={() => go('/', 'solutions')}
          >
            Solutions
          </button>
          <button
            type="button"
            className="nav-link"
            onClick={() => go('/', 'how-it-works')}
          >
            How It Works
          </button>
          <button
            type="button"
            className={route === '/display' ? 'nav-link active' : 'nav-link'}
            onClick={() => go('/display')}
          >
            <Monitor size={15} /> Live Display
          </button>

          <span className={`db-pill ${health === 'connected' ? 'ok' : 'off'}`} title="PostgreSQL status">
            <i />
            DB: {health === 'connected' ? 'Connected' : health === 'Checking' ? 'Checking' : 'Offline'}
          </span>

          {user ? (
            <div className="nav-actions">
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => go(dashboardRoute)}
              >
                <UserCheck size={15} />
                {user.role === 'ADMIN'
                  ? 'Admin Dashboard'
                  : user.role === 'STAFF'
                    ? 'Staff Console'
                    : 'My Queue'}
              </button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={onLogout}>
                <LogOut size={15} /> Logout
              </button>
            </div>
          ) : (
            <div className="nav-actions">
              <button
                type="button"
                className={route === '/login' ? 'btn btn-ghost btn-sm active' : 'btn btn-ghost btn-sm'}
                onClick={() => go('/login')}
              >
                Login
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => go('/register')}
              >
                Get Token / Register
              </button>
            </div>
          )}
        </nav>

        <button
          type="button"
          className="menu-toggle"
          aria-label="Toggle navigation menu"
          onClick={() => setMenuOpen(v => !v)}
        >
          {menuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </header>
  );
}
