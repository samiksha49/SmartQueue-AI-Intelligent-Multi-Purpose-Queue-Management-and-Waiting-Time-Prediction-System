import React, { useState } from 'react';
import { ArrowRight, KeyRound, Lock, Mail, Phone, Shield, User, UserPlus } from 'lucide-react';
import { api } from '../api.js';

export default function AuthPages({ mode, navigate, onAuthSuccess, onNotice }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const isRegister = mode === 'register';

  async function handleSubmit(e) {
    e.preventDefault();
    onNotice(null);

    if (isRegister && password !== confirmPassword) {
      onNotice({ type: 'error', text: 'Passwords do not match.' });
      return;
    }

    setBusy(true);
    try {
      const result = isRegister
        ? await api.register({ fullName, email, phone, password, confirmPassword })
        : await api.login({ email, password });

      onAuthSuccess(result.token, result.user);
      onNotice({
        type: 'success',
        text: isRegister
          ? `Welcome, ${result.user.full_name}! Account created.`
          : `Signed in as ${result.user.full_name} (${result.user.role}).`
      });
    } catch (err) {
      onNotice({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  }

  const fillDemo = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    if (isRegister) navigate('/login');
  };

  return (
    <div className="auth-shell">
      <div className="auth-grid">
        <section className="card auth-card">
          <div className="auth-head">
            <div className="auth-icon">
              {isRegister ? <UserPlus size={22} /> : <KeyRound size={22} />}
            </div>
            <div>
              <h2>{isRegister ? 'Create Customer Account' : 'Sign In to SmartQueue AI'}</h2>
              <p>
                {isRegister
                  ? 'Register once to book digital tokens and track your queue history.'
                  : 'Access your customer queue, staff counter console, or admin analytics.'}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="stack-form">
            {isRegister && (
              <>
                <label>
                  Full Name
                  <div className="input-wrap">
                    <User size={16} />
                    <input
                      type="text"
                      value={fullName}
                      onChange={e => setFullName(e.target.value)}
                      placeholder="Enter your full name"
                      required
                    />
                  </div>
                </label>

                <label>
                  Mobile Number <small>(optional)</small>
                  <div className="input-wrap">
                    <Phone size={16} />
                    <input
                      type="tel"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      placeholder="Enter mobile number"
                    />
                  </div>
                </label>
              </>
            )}

            <label>
              Email Address
              <div className="input-wrap">
                <Mail size={16} />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              </div>
            </label>

            <label>
              Password
              <div className="input-wrap">
                <Lock size={16} />
                <input
                  type="password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder={isRegister ? 'Minimum 6 characters' : 'Enter your password'}
                  minLength={6}
                  required
                />
              </div>
            </label>

            {isRegister && (
              <label>
                Confirm Password
                <div className="input-wrap">
                  <Lock size={16} />
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    minLength={6}
                    required
                  />
                </div>
              </label>
            )}

            <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
              {busy
                ? 'Please wait...'
                : isRegister
                  ? 'Register & Continue'
                  : 'Login'}
              <ArrowRight size={17} />
            </button>
          </form>

          <div className="auth-switch">
            {isRegister ? (
              <span>
                Already have an account?{' '}
                <button type="button" className="link-btn" onClick={() => navigate('/login')}>
                  Sign in here
                </button>
              </span>
            ) : (
              <span>
                New customer?{' '}
                <button type="button" className="link-btn" onClick={() => navigate('/register')}>
                  Create an account
                </button>
              </span>
            )}
          </div>
        </section>

        <aside className="card demo-panel">
          <div className="demo-badge">
            <Shield size={16} /> Demonstration Accounts
          </div>
          <h3>Test Staff &amp; Admin Consoles</h3>
          <p>
            Customer accounts can be registered freely on the left. For demonstrating queue
            operations and analytics, use the seeded demo operator accounts:
          </p>

          <div className="demo-box">
            <div>
              <strong>Staff Operator</strong>
              <small>staff@smartqueue.demo / Staff@123</small>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => fillDemo('staff@smartqueue.demo', 'Staff@123')}
            >
              Fill Staff
            </button>
          </div>

          <div className="demo-box">
            <div>
              <strong>System Admin</strong>
              <small>admin@smartqueue.demo / Admin@123</small>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => fillDemo('admin@smartqueue.demo', 'Admin@123')}
            >
              Fill Admin
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
