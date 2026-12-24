import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { api, authStorage } from './api.js';
import Navbar from './components/Navbar.jsx';
import LandingPage from './components/LandingPage.jsx';
import AuthPages from './components/AuthPages.jsx';
import CustomerDashboard from './components/CustomerDashboard.jsx';
import StaffDashboard from './components/StaffDashboard.jsx';
import AdminDashboard from './components/AdminDashboard.jsx';
import LiveDisplay from './components/LiveDisplay.jsx';

function readHashRoute() {
  const hash = window.location.hash.replace(/^#/, '');
  return hash.startsWith('/') ? hash : '/';
}

export default function App() {
  const [route, setRoute] = useState(readHashRoute);
  const [sector, setSector] = useState('HOSPITAL');
  const [user, setUser] = useState(() => authStorage.getUser());
  const [health, setHealth] = useState('Checking');
  const [notice, setNotice] = useState(null);

  const navigate = target => {
    const clean = target.startsWith('/') ? target : `/${target}`;
    window.location.hash = clean;
    setRoute(clean);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const onHash = () => setRoute(readHashRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  async function checkHealth() {
    try {
      const res = await api.health();
      setHealth(res.database || 'connected');
      setNotice(prev => (prev?.type === 'error' ? null : prev));
    } catch (err) {
      setHealth('disconnected');
      setNotice({ type: 'error', text: err.message });
    }
  }

  useEffect(() => {
    checkHealth();
    const timer = setInterval(checkHealth, 10000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!authStorage.getToken()) return;
    api.me()
      .then(res => {
        if (res.user) {
          authStorage.setSession(authStorage.getToken(), res.user);
          setUser(res.user);
        }
      })
      .catch(() => {
        authStorage.clear();
        setUser(null);
      });
  }, []);

  function handleAuthSuccess(token, loggedUser) {
    authStorage.setSession(token, loggedUser);
    setUser(loggedUser);
    if (loggedUser.role === 'ADMIN') navigate('/admin');
    else if (loggedUser.role === 'STAFF') navigate('/staff');
    else navigate('/customer');
  }

  function handleLogout() {
    authStorage.clear();
    setUser(null);
    setNotice({ type: 'success', text: 'You have been logged out.' });
    navigate('/');
  }

  function renderPage() {
    if (route === '/login') {
      return (
        <AuthPages
          mode="login"
          navigate={navigate}
          onAuthSuccess={handleAuthSuccess}
          onNotice={setNotice}
        />
      );
    }

    if (route === '/register') {
      return (
        <AuthPages
          mode="register"
          navigate={navigate}
          onAuthSuccess={handleAuthSuccess}
          onNotice={setNotice}
        />
      );
    }

    if (route === '/display') {
      return <LiveDisplay onNotice={setNotice} />;
    }

    if (route === '/customer') {
      if (!user) {
        return (
          <AuthPages
            mode="login"
            navigate={navigate}
            onAuthSuccess={handleAuthSuccess}
            onNotice={setNotice}
          />
        );
      }
      return (
        <CustomerDashboard
          user={user}
          sector={sector}
          onSelectSector={setSector}
          onNotice={setNotice}
        />
      );
    }

    if (route === '/staff') {
      if (!user) {
        return (
          <AuthPages
            mode="login"
            navigate={navigate}
            onAuthSuccess={handleAuthSuccess}
            onNotice={setNotice}
          />
        );
      }
      if (!['STAFF', 'ADMIN'].includes(user.role)) {
        return (
          <div className="workspace-wrap">
            <div className="card empty-state">
              <AlertCircle size={28} />
              <h3>Staff Access Required</h3>
              <p>Sign in with a Staff or Admin account to open the counter console.</p>
              <button type="button" className="btn btn-primary" onClick={() => navigate('/customer')}>
                Go to Customer Portal
              </button>
            </div>
          </div>
        );
      }
      return (
        <StaffDashboard
          sector={sector}
          onSelectSector={setSector}
          onNotice={setNotice}
        />
      );
    }

    if (route === '/admin') {
      if (!user) {
        return (
          <AuthPages
            mode="login"
            navigate={navigate}
            onAuthSuccess={handleAuthSuccess}
            onNotice={setNotice}
          />
        );
      }
      if (user.role !== 'ADMIN') {
        return (
          <div className="workspace-wrap">
            <div className="card empty-state">
              <AlertCircle size={28} />
              <h3>Administrator Access Required</h3>
              <p>Sign in with an Admin account to view system analytics.</p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => navigate(user.role === 'STAFF' ? '/staff' : '/customer')}
              >
                Return to My Workspace
              </button>
            </div>
          </div>
        );
      }
      return <AdminDashboard onNotice={setNotice} />;
    }

    return (
      <LandingPage
        navigate={navigate}
        onSelectSector={setSector}
        user={user}
        health={health}
      />
    );
  }

  return (
    <div className="app-shell">
      <Navbar
        route={route}
        navigate={navigate}
        user={user}
        health={health}
        onLogout={handleLogout}
      />

      {notice && (
        <div className="notice-container">
          <div className={`notice ${notice.type === 'error' ? 'error' : 'success'}`} role="alert">
            {notice.type === 'error' ? <AlertCircle size={18} /> : <CheckCircle2 size={18} />}
            <span>{notice.text}</span>
            <button type="button" aria-label="Dismiss notification" onClick={() => setNotice(null)}>
              ×
            </button>
          </div>
        </div>
      )}

      <main className="app-main">{renderPage()}</main>
    </div>
  );
}
