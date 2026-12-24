import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  BrainCircuit,
  Clock3,
  Hospital,
  Landmark,
  Plus,
  RefreshCw,
  ShoppingBag,
  Ticket
} from 'lucide-react';
import { api, SECTORS, WS_URL } from '../api.js';
import TokenCard from './TokenCard.jsx';

const SECTOR_ICONS = {
  HOSPITAL: Hospital,
  BANK: Landmark,
  MALL: ShoppingBag
};

export default function CustomerDashboard({ user, sector, onSelectSector, onNotice }) {
  const activeSector = SECTORS.find(s => s.id === sector) || SECTORS[0];

  const [serviceName, setServiceName] = useState(activeSector.services[0]);
  const [customerName, setCustomerName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [myTokens, setMyTokens] = useState([]);
  const [sectorQueue, setSectorQueue] = useState([]);
  const [prediction, setPrediction] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [appointmentDate, setAppointmentDate] = useState(() => {
    const d = new Date(Date.now() + 86400000); return d.toISOString().slice(0, 10);
  });
  const [appointmentTime, setAppointmentTime] = useState('10:00');
  const [appointmentBusy, setAppointmentBusy] = useState(false);
  const [feedbackTicket, setFeedbackTicket] = useState('');
  const [feedbackRating, setFeedbackRating] = useState('5');
  const [feedbackComment, setFeedbackComment] = useState('');
  const [feedbackBusy, setFeedbackBusy] = useState(false);

  useEffect(() => {
    setServiceName(activeSector.services[0]);
  }, [sector]);

  useEffect(() => {
    if (user?.full_name && !customerName) setCustomerName(user.full_name);
    if (user?.phone && !phone) setPhone(user.phone);
  }, [user]);

  async function loadAll() {
    try {
      const [mine, queue, pred, noticeData, appointmentData] = await Promise.all([
        api.myTickets(), api.tickets(sector), api.waitEstimate(sector),
        api.myNotifications(), api.myAppointments()
      ]);
      setMyTokens(mine.tickets || []);
      setSectorQueue(queue || []);
      setPrediction(pred);
      setNotifications(noticeData.notifications || []);
      setAppointments(appointmentData.appointments || []);
    } catch (err) {
      onNotice({ type: 'error', text: err.message });
    }
  }

  useEffect(() => {
    loadAll();
    const timer = setInterval(loadAll, 4000);
    let ws;
    try {
      ws = new WebSocket(WS_URL);
      ws.onmessage = () => loadAll();
    } catch {
      // Polling handles updates when WebSocket is unavailable
    }
    return () => {
      clearInterval(timer);
      ws?.close();
    };
  }, [sector]);

  async function handleGenerate(e) {
    e.preventDefault();
    setBusy(true);
    onNotice(null);
    try {
      const created = await api.createTicket({
        customerName: customerName.trim(),
        phone: phone.trim(),
        sector,
        serviceName
      });
      onNotice({
        type: 'success',
        text: `Token ${created.token_code} generated. Predicted wait: ${created.wait_minutes} min.`
      });
      await loadAll();
    } catch (err) {
      onNotice({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  }

  async function handleCancel(id) {
    onNotice(null);
    try {
      await api.ticketAction(id, 'cancel');
      onNotice({ type: 'success', text: 'Token cancelled.' });
      await loadAll();
    } catch (err) {
      onNotice({ type: 'error', text: err.message });
    }
  }


  async function handleBookAppointment(e) {
    e.preventDefault(); setAppointmentBusy(true);
    try {
      const scheduledAt = new Date(`${appointmentDate}T${appointmentTime}`).toISOString();
      await api.createAppointment({ sector, serviceName, scheduledAt, phone: phone.trim() });
      onNotice({ type: 'success', text: 'Appointment booked successfully.' });
      const result = await api.myAppointments(); setAppointments(result.appointments || []);
      const notices = await api.myNotifications(); setNotifications(notices.notifications || []);
    } catch (err) { onNotice({ type: 'error', text: err.message }); }
    finally { setAppointmentBusy(false); }
  }

  async function handleFeedback(e) {
    e.preventDefault(); if (!feedbackTicket) return;
    setFeedbackBusy(true);
    try {
      await api.submitFeedback(feedbackTicket, { rating: Number(feedbackRating), comment: feedbackComment });
      onNotice({ type: 'success', text: 'Thank you! Your feedback has been submitted.' });
      setFeedbackTicket(''); setFeedbackComment('');
      await loadAll();
    } catch (err) { onNotice({ type: 'error', text: err.message }); }
    finally { setFeedbackBusy(false); }
  }

  async function handleReadNotification(id) {
    try {
      await api.markNotificationRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
    } catch (err) { onNotice({ type: 'error', text: err.message }); }
  }

  const activeToken = myTokens.find(t => ['WAITING', 'CALLED', 'SERVING'].includes(t.status)) || myTokens[0];
  const liveQueue = sectorQueue.filter(t => ['WAITING', 'CALLED', 'SERVING'].includes(t.status));

  return (
    <div className="workspace-wrap">
      <div className="page-header">
        <div>
          <span className="eyebrow">CUSTOMER PORTAL</span>
          <h1>Welcome, {user?.full_name}</h1>
          <p>Select Hospital, Bank, or Shopping Mall to generate a digital token and track live updates.</p>
        </div>
        <button type="button" className="btn btn-ghost" onClick={loadAll}>
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      <div className="sector-switcher">
        {SECTORS.map(sec => {
          const Icon = SECTOR_ICONS[sec.id];
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => onSelectSector(sec.id)}
              className={`sector-pill ${sec.themeClass} ${sector === sec.id ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{sec.label}</span>
            </button>
          );
        })}
      </div>

      <div className="customer-grid">
        <section className="card">
          <div className="card-head">
            <div>
              <h3>Book a {activeSector.label} Token</h3>
              <p>Instant token generation backed by PostgreSQL</p>
            </div>
            <span className="live-badge">
              <i /> AUTO-SYNC 4s
            </span>
          </div>

          <form onSubmit={handleGenerate} className="stack-form">
            <label>
              Customer Name
              <input
                type="text"
                value={customerName}
                onChange={e => setCustomerName(e.target.value)}
                placeholder="Enter customer name"
                required
              />
            </label>

            <label>
              Mobile Number <small>(optional)</small>
              <input
                type="tel"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="Enter mobile number"
              />
            </label>

            <label>
              Service Category
              <select value={serviceName} onChange={e => setServiceName(e.target.value)}>
                {activeSector.services.map(svc => (
                  <option key={svc} value={svc}>
                    {svc}
                  </option>
                ))}
              </select>
            </label>

            {prediction && (
              <div className="prediction-banner">
                <BrainCircuit size={18} />
                <div>
                  <strong>
                    Current {activeSector.label} Estimate: ~{prediction.wait_minutes} min
                  </strong>
                  <small>
                    {prediction.label} · {prediction.active_counters} active counter(s)
                  </small>
                </div>
              </div>
            )}

            <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
              <Plus size={17} /> {busy ? 'Generating Token...' : 'Generate Digital Token'}
              <ArrowRight size={17} />
            </button>
          </form>
        </section>

        <section className="stack-col">
          <div className="card">
            <div className="card-head">
              <div>
                <h3>Your Digital Token</h3>
                <p>{activeToken ? 'Latest active or recent token' : 'No tokens booked yet'}</p>
              </div>
              <Ticket size={19} />
            </div>

            {activeToken ? (
              <TokenCard token={activeToken} onCancel={handleCancel} />
            ) : (
              <div className="empty-state">
                <Ticket size={28} />
                <p>Generate a token on the left to view your digital token card and QR badge.</p>
              </div>
            )}
          </div>

          <div className="card">
            <div className="card-head">
              <div>
                <h3>Live {activeSector.label} Queue</h3>
                <p>{liveQueue.length} active token(s) in queue</p>
              </div>
              <Clock3 size={18} />
            </div>

            {liveQueue.length ? (
              <div className="queue-mini-list">
                {liveQueue.slice(0, 8).map(t => (
                  <div key={t.id} className="queue-row">
                    <span className="token-chip">{t.token_code}</span>
                    <div className="queue-row-info">
                      <b>{t.service_name}</b>
                      <small>{t.counter_name || 'Waiting for counter'}</small>
                    </div>
                    <span className={`status-pill ${t.status.toLowerCase()}`}>{t.status}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state compact">
                <p>No active tokens in {activeSector.label} right now.</p>
              </div>
            )}
          </div>

          <div className="card">
            <div className="card-head"><div><h3>Book an Appointment</h3><p>Reserve a preferred date and time</p></div><Clock3 size={18} /></div>
            <form onSubmit={handleBookAppointment} className="stack-form">
              <label>Appointment Date<input type="date" min={new Date().toISOString().slice(0, 10)} value={appointmentDate} onChange={e => setAppointmentDate(e.target.value)} required /></label>
              <label>Preferred Time<input type="time" value={appointmentTime} onChange={e => setAppointmentTime(e.target.value)} required /></label>
              <button type="submit" className="btn btn-primary btn-block" disabled={appointmentBusy}>{appointmentBusy ? 'Booking...' : 'Book Appointment'}</button>
            </form>
            {appointments.length > 0 && <div className="queue-mini-list">{appointments.slice(0, 3).map(a => <div className="queue-row" key={a.id}><span className="token-chip">{a.sector}</span><div className="queue-row-info"><b>{a.service_name}</b><small>{new Date(a.scheduled_at).toLocaleString()}</small></div><span className={`status-pill ${a.status.toLowerCase()}`}>{a.status}</span></div>)}</div>}
          </div>

          <div className="card">
            <div className="card-head"><div><h3>Notifications</h3><p>Updates about your tokens and appointments</p></div><Ticket size={18} /></div>
            {notifications.length ? <div className="queue-mini-list">{notifications.slice(0, 5).map(n => <div className="queue-row" key={n.id}><div className="queue-row-info"><b>{n.title}</b><small>{n.message}</small><small>{new Date(n.created_at).toLocaleString()}</small></div>{!n.is_read && <button className="btn btn-ghost btn-sm" type="button" onClick={() => handleReadNotification(n.id)}>Mark read</button>}</div>)}</div> : <div className="empty-state compact"><p>No notifications yet.</p></div>}
          </div>
        </section>
      </div>

      <section className="card history-section">
        <div className="card-head">
          <div>
            <h3>My Token History</h3>
            <p>Private to your account ({myTokens.length} record(s))</p>
          </div>
        </div>

        {myTokens.length ? (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Token</th>
                  <th>Environment</th>
                  <th>Service</th>
                  <th>Counter</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th>Service Time</th>
                </tr>
              </thead>
              <tbody>
                {myTokens.map(t => (
                  <tr key={t.id}>
                    <td>
                      <strong>{t.token_code}</strong>
                    </td>
                    <td>{t.sector}</td>
                    <td>{t.service_name}</td>
                    <td>{t.counter_name || '—'}</td>
                    <td>
                      <span className={`status-pill ${t.status.toLowerCase()}`}>{t.status}</span>
                    </td>
                    <td>{new Date(t.created_at).toLocaleString()}</td>
                    <td>{t.service_minutes ? `${t.service_minutes} min` : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="empty-state compact">
            <p>Your generated tokens will appear here automatically.</p>
          </div>
        )}
      </section>

      <section className="card history-section">
        <div className="card-head"><div><h3>Service Feedback</h3><p>Rate a completed service from 1 to 5 stars</p></div></div>
        {myTokens.some(t => t.status === 'COMPLETED' && !t.feedback_rating) ? (
          <form onSubmit={handleFeedback} className="stack-form">
            <label>Completed Token<select value={feedbackTicket} onChange={e => setFeedbackTicket(e.target.value)} required><option value="">Select completed token</option>{myTokens.filter(t => t.status === 'COMPLETED' && !t.feedback_rating).map(t => <option key={t.id} value={t.id}>{t.token_code} · {t.sector} · {t.service_name}</option>)}</select></label>
            <label>Rating<select value={feedbackRating} onChange={e => setFeedbackRating(e.target.value)}><option value="5">5 - Excellent</option><option value="4">4 - Very Good</option><option value="3">3 - Good</option><option value="2">2 - Fair</option><option value="1">1 - Poor</option></select></label>
            <label>Comments <small>(optional)</small><input value={feedbackComment} onChange={e => setFeedbackComment(e.target.value)} maxLength={1000} placeholder="Share your experience" /></label>
            <button type="submit" className="btn btn-primary" disabled={feedbackBusy || !feedbackTicket}>{feedbackBusy ? 'Submitting...' : 'Submit Feedback'}</button>
          </form>
        ) : <div className="empty-state compact"><p>No completed services are waiting for feedback.</p></div>}
      </section>
    </div>
  );
}
