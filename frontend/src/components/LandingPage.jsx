import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BrainCircuit,
  CheckCircle2,
  Clock3,
  Database,
  Hospital,
  Landmark,
  Monitor,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Ticket,
  Users
} from 'lucide-react';
import { api, SECTORS } from '../api.js';

const SECTOR_ICONS = {
  HOSPITAL: Hospital,
  BANK: Landmark,
  MALL: ShoppingBag
};

export default function LandingPage({ navigate, onSelectSector, user, health }) {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    api.dashboard().then(setSummary).catch(() => {});
  }, []);

  const totals = summary?.totals || { total: 0, waiting: 0, serving: 0, completed: 0 };

  const handleSectorStart = sectorId => {
    onSelectSector(sectorId);
    if (user?.role === 'STAFF') navigate('/staff');
    else if (user?.role === 'ADMIN') navigate('/admin');
    else if (user) navigate('/customer');
    else navigate('/register');
  };

  return (
    <div className="landing">
      <section id="hero" className="hero-section">
        <div className="hero-grid">
          <div className="hero-copy">
            <span className="hero-badge">
              <Sparkles size={14} /> AI &amp; PostgreSQL Smart Queue Platform
            </span>
            <h1>Your time is too valuable to wait.</h1>
            <p className="hero-sub">
              One unified queue management and waiting-time prediction platform built for
              Hospitals, Banks, and Shopping Malls — backed by PostgreSQL and live queue tracking.
            </p>
            <div className="hero-cta">
              <button
                type="button"
                className="btn btn-mint btn-lg"
                onClick={() => navigate(user ? '/customer' : '/register')}
              >
                {user ? 'Open My Dashboard' : 'Register & Get Token'} <ArrowRight size={18} />
              </button>
              <button
                type="button"
                className="btn btn-glass btn-lg"
                onClick={() => navigate('/login')}
              >
                {user ? 'Switch Account' : 'Login'}
              </button>
              <button
                type="button"
                className="btn btn-glass btn-lg"
                onClick={() => navigate('/display')}
              >
                <Monitor size={17} /> Live Token Board
              </button>
            </div>

            <div className="hero-metrics">
              <div className="hero-metric">
                <strong>{totals.total}</strong>
                <span>Tokens Today</span>
              </div>
              <div className="hero-metric">
                <strong>{totals.waiting}</strong>
                <span>Currently Waiting</span>
              </div>
              <div className="hero-metric">
                <strong>{totals.serving}</strong>
                <span>Now Serving</span>
              </div>
              <div className="hero-metric">
                <strong>{totals.completed}</strong>
                <span>Completed Today</span>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="glass-preview">
              <div className="preview-top">
                <span className="preview-chip">DIGITAL TOKEN PREVIEW</span>
                <span className="preview-live">
                  <i /> LIVE SYNC
                </span>
              </div>
              <div className="preview-token-card">
                <div>
                  <small>HOSPITAL · GENERAL CONSULTATION</small>
                  <div className="preview-code">HH-001</div>
                </div>
                <span className="status-pill waiting">WAITING</span>
              </div>
              <div className="preview-stats-row">
                <div>
                  <small>Queue Position</small>
                  <b>#1</b>
                </div>
                <div>
                  <small>Counter</small>
                  <b>Counter 1</b>
                </div>
                <div>
                  <small>Predicted Wait</small>
                  <b>~8 min</b>
                </div>
              </div>
              <div className="preview-ml-note">
                <BrainCircuit size={16} />
                <span>Adaptive ML / formula prediction updated automatically as services complete</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="solutions" className="section-block">
        <div className="section-head">
          <span className="eyebrow">MULTI-ENVIRONMENT PLATFORM</span>
          <h2>One unified system for three service environments</h2>
          <p>Choose your environment to generate a token, track queue progress, or manage counters.</p>
        </div>

        <div className="sector-cards">
          {SECTORS.map(sec => {
            const Icon = SECTOR_ICONS[sec.id];
            return (
              <article key={sec.id} className={`sector-card ${sec.themeClass}`}>
                <div className="sector-card-head">
                  <div className="sector-icon">
                    <Icon size={24} />
                  </div>
                  <span className="sector-tag">{sec.short}</span>
                </div>
                <h3>{sec.label}</h3>
                <p>{sec.description}</p>
                <ul className="service-pills">
                  {sec.services.map(svc => (
                    <li key={svc}>{svc}</li>
                  ))}
                </ul>
                <button
                  type="button"
                  className="sector-cta"
                  onClick={() => handleSectorStart(sec.id)}
                >
                  Select {sec.label} <ArrowRight size={16} />
                </button>
              </article>
            );
          })}
        </div>
      </section>

      <section id="how-it-works" className="section-block alt-surface">
        <div className="section-head">
          <span className="eyebrow">CUSTOMER JOURNEY</span>
          <h2>How SmartQueue AI works</h2>
          <p>Simple 4-step workflow from registration to service completion.</p>
        </div>

        <div className="steps-grid">
          {[
            ['01', 'Register & Choose Service', 'Sign in, pick Hospital, Bank, or Mall, and select the service you need.', Users],
            ['02', 'Automatic Digital Token', 'PostgreSQL generates a unique sequential token and calculates queue position.', Ticket],
            ['03', 'ML Wait Prediction & Polling', 'View live queue position and predicted wait time updated automatically every few seconds.', Clock3],
            ['04', 'Counter Service & Completion', 'Staff calls the next token, completes service, and records duration for future predictions.', CheckCircle2]
          ].map(([num, title, desc, Icon]) => (
            <div key={num} className="journey-card">
              <div className="journey-top">
                <span className="journey-num">{num}</span>
                <Icon size={20} />
              </div>
              <h4>{title}</h4>
              <p>{desc}</p>
            </div>
          ))}
        </div>

        <div className="highlights-grid">
          <div className="highlight-item">
            <Database size={20} />
            <div>
              <b>PostgreSQL Persistence</b>
              <p>Transactional token generation prevents duplicate numbers and concurrent double-calls.</p>
            </div>
          </div>
          <div className="highlight-item">
            <BrainCircuit size={20} />
            <div>
              <b>Transparent ML Estimation</b>
              <p>Uses Linear Regression on completed service records, or clearly labels baseline estimates.</p>
            </div>
          </div>
          <div className="highlight-item">
            <ShieldCheck size={20} />
            <div>
              <b>Role-Based Workspaces</b>
              <p>Separate Customer Portal, Staff Counter Console, Admin Analytics, and Public Display.</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div>
          <b>SmartQueue AI</b> — Intelligent Multi-Purpose Queue Management &amp; Waiting-Time Prediction
        </div>
        <div className="footer-right">
          <span>PostgreSQL: {health}</span>
          <button type="button" className="link-btn" onClick={() => navigate('/login')}>
            Staff / Admin Login
          </button>
        </div>
      </footer>
    </div>
  );
}
