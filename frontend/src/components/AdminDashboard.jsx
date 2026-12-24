import React, { useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  CheckCircle2,
  Clock3,
  Plus,
  RefreshCw,
  Ticket,
  Users,
  XCircle
} from 'lucide-react';
import { api, SECTORS } from '../api.js';

export default function AdminDashboard({ onNotice }) {
  const [data, setData] = useState(null);
  const [newSector, setNewSector] = useState('HOSPITAL');
  const [counterName, setCounterName] = useState('');
  const [busy, setBusy] = useState(false);

  async function loadAnalytics() {
    try {
      const res = await api.adminAnalytics();
      setData(res);
    } catch (err) {
      onNotice({ type: 'error', text: err.message });
    }
  }

  useEffect(() => {
    loadAnalytics();
    const timer = setInterval(loadAnalytics, 6000);
    return () => clearInterval(timer);
  }, []);

  async function handleAddCounter(e) {
    e.preventDefault();
    if (!counterName.trim()) return;
    setBusy(true);
    onNotice(null);
    try {
      const created = await api.createCounter({ sector: newSector, name: counterName.trim() });
      onNotice({ type: 'success', text: `Counter "${created.name}" added to ${created.sector}.` });
      setCounterName('');
      await loadAnalytics();
    } catch (err) {
      onNotice({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  }

  const s = data?.summary || {};
  const bySector = data?.bySector || [];
  const hourly = data?.hourly || [];
  const recent = data?.recent || [];
  const feedback = data?.feedback || {};
  const peakBySector = data?.peakBySector || [];

  const maxSector = Math.max(1, ...bySector.map(r => r.total));
  const maxHourly = Math.max(1, ...hourly.map(r => r.count));

  return (
    <div className="workspace-wrap">
      <div className="page-header">
        <div>
          <span className="eyebrow">ADMINISTRATION &amp; ANALYTICS</span>
          <h1>System Operations Dashboard</h1>
          <p>Live metrics and charts computed directly from PostgreSQL records.</p>
        </div>
        <button type="button" className="btn btn-ghost" onClick={loadAnalytics}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      <div className="kpi-grid">
        <div className="kpi-card kpi-blue">
          <Ticket size={20} />
          <div>
            <small>Tokens Today</small>
            <strong>{s.total_today ?? 0}</strong>
          </div>
        </div>
        <div className="kpi-card kpi-amber">
          <Clock3 size={20} />
          <div>
            <small>Waiting</small>
            <strong>{s.waiting ?? 0}</strong>
          </div>
        </div>
        <div className="kpi-card kpi-violet">
          <Activity size={20} />
          <div>
            <small>Serving</small>
            <strong>{s.serving ?? 0}</strong>
          </div>
        </div>
        <div className="kpi-card kpi-mint">
          <CheckCircle2 size={20} />
          <div>
            <small>Completed (All)</small>
            <strong>{s.completed ?? 0}</strong>
          </div>
        </div>
        <div className="kpi-card kpi-rose">
          <XCircle size={20} />
          <div>
            <small>Cancelled</small>
            <strong>{s.cancelled ?? 0}</strong>
          </div>
        </div>
        <div className="kpi-card kpi-cyan">
          <Users size={20} />
          <div>
            <small>Registered Customers</small>
            <strong>{s.registered_customers ?? 0}</strong>
          </div>
        </div>
        <div className="kpi-card kpi-indigo">
          <Clock3 size={20} />
          <div>
            <small>Avg Wait / Service</small>
            <strong>
              {s.avg_wait_minutes ?? '—'}m / {s.avg_service_minutes ?? '—'}m
            </strong>
          </div>
        </div>
        <div className="kpi-card kpi-teal">
          <BarChart3 size={20} />
          <div>
            <small>Active Counters</small>
            <strong>
              {s.active_counters ?? 0} / {s.total_counters ?? 0}
            </strong>
          </div>
        </div>
      </div>

      <div className="analytics-grid">
        <section className="card">
          <div className="card-head">
            <div>
              <h3>Tokens by Environment</h3>
              <p>Total and completed tickets per sector</p>
            </div>
            <BarChart3 size={18} />
          </div>

          {bySector.length ? (
            <div className="bar-chart-list">
              {bySector.map(row => (
                <div key={row.sector} className="bar-item">
                  <div className="bar-item-top">
                    <b>{row.sector}</b>
                    <span>
                      {row.total} total ({row.active} active, {row.completed} completed)
                    </span>
                  </div>
                  <div className="bar-track">
                    <div
                      className={`bar-fill sector-${row.sector.toLowerCase()}`}
                      style={{ width: `${Math.round((row.total / maxSector) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state compact">
              <p>No token records yet. Generate tokens to view environment distribution.</p>
            </div>
          )}
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h3>Hourly Token Activity (Today)</h3>
              <p>Tokens created per hour</p>
            </div>
            <Activity size={18} />
          </div>

          {hourly.length ? (
            <div className="hourly-chart">
              {hourly.map(h => (
                <div key={h.hour} className="hour-col">
                  <span className="hour-val">{h.count}</span>
                  <div className="hour-bar-wrap">
                    <div
                      className="hour-bar"
                      style={{ height: `${Math.max(12, Math.round((h.count / maxHourly) * 100))}%` }}
                    />
                  </div>
                  <small>{String(h.hour).padStart(2, '0')}:00</small>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state compact">
              <p>No tokens created today yet.</p>
            </div>
          )}
        </section>
      </div>

      <div className="analytics-grid">
        <section className="card">
          <div className="card-head">
            <div>
              <h3>Recent Queue Records</h3>
              <p>Latest 12 tokens stored in PostgreSQL</p>
            </div>
          </div>

          {recent.length ? (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Token</th>
                    <th>Customer</th>
                    <th>Sector</th>
                    <th>Service</th>
                    <th>Counter</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map(r => (
                    <tr key={r.id}>
                      <td>
                        <strong>{r.token_code}</strong>
                      </td>
                      <td>{r.customer_name}</td>
                      <td>{r.sector}</td>
                      <td>{r.service_name}</td>
                      <td>{r.counter_name || '—'}</td>
                      <td>
                        <span className={`status-pill ${r.status.toLowerCase()}`}>{r.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state compact">
              <p>No ticket records found in database.</p>
            </div>
          )}
        </section>

        <section className="card">
          <div className="card-head">
            <div>
              <h3>Add Service Counter</h3>
              <p>Create or reactivate a counter</p>
            </div>
            <Plus size={18} />
          </div>
          <form onSubmit={handleAddCounter} className="stack-form">
            <label>
              Environment
              <select value={newSector} onChange={e => setNewSector(e.target.value)}>
                {SECTORS.map(sec => (
                  <option key={sec.id} value={sec.id}>
                    {sec.label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Counter Name
              <input
                type="text"
                value={counterName}
                onChange={e => setCounterName(e.target.value)}
                placeholder="e.g. Counter 3"
                required
              />
            </label>
            <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
              <Plus size={16} /> Add Counter
            </button>
          </form>
        </section>
      </div>

      <div className="analytics-grid">
        <section className="card">
          <div className="card-head"><div><h3>Customer Feedback</h3><p>Ratings submitted after completed services</p></div><Activity size={18} /></div>
          <div className="wait-kpi"><strong>{feedback.average_rating ?? '—'} / 5</strong><span>Average rating · {feedback.feedback_count ?? 0} review(s) · {feedback.five_star ?? 0} five-star rating(s)</span></div>
        </section>
        <section className="card">
          <div className="card-head"><div><h3>Peak-Hour Analytics</h3><p>Busiest hour by environment · last 30 days</p></div><BarChart3 size={18} /></div>
          <div className="bar-chart-list">{peakBySector.map(row => <div className="bar-item" key={row.sector}><div className="bar-item-top"><b>{row.sector}</b><span>{row.hour === null ? 'No data yet' : `${String(row.hour).padStart(2, '0')}:00 · ${row.count} token(s)`}</span></div></div>)}</div>
        </section>
      </div>
    </div>
  );
}
