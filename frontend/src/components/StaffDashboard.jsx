
import React, { useEffect, useState } from 'react';
import {
  BrainCircuit,
  Check,
  Hospital,
  Landmark,
  Megaphone,
  PhoneCall,
  Play,
  Plus,
  Power,
  RefreshCw,
  ShoppingBag,
  XCircle
} from 'lucide-react';
import { api, SECTORS, WS_URL } from '../api.js';

const SECTOR_ICONS = {
  HOSPITAL: Hospital,
  BANK: Landmark,
  MALL: ShoppingBag
};

export default function StaffDashboard({ sector, onSelectSector, onNotice }) {
  const activeSector = SECTORS.find(s => s.id === sector) || SECTORS[0];

  const [tickets, setTickets] = useState([]);
  const [counters, setCounters] = useState([]);
  const [counterId, setCounterId] = useState('');
  const [prediction, setPrediction] = useState(null);
  const [walkinName, setWalkinName] = useState('');
  const [walkinPhone, setWalkinPhone] = useState('');
  const [walkinService, setWalkinService] = useState(activeSector.services[0]);
  const [walkinPriority, setWalkinPriority] = useState('NORMAL');
  const [busy, setBusy] = useState(false);
  const [appointments, setAppointments] = useState([]);
  const [checkingIn, setCheckingIn] = useState('');

  useEffect(() => {
    setWalkinService(activeSector.services[0]);
    setCounterId('');
  }, [sector]);

  async function loadAll() {
    try {
      const [t, c, p, a] = await Promise.all([
        api.tickets(sector),
        api.counters(sector, true),
        api.waitEstimate(sector),
        api.sectorAppointments(sector)
      ]);

      setTickets(t || []);
      setCounters(c || []);
      setPrediction(p);
      setAppointments(a.appointments || []);

      if (!counterId) {
        const firstActive = (c || []).find(item => item.is_active) || (c || [])[0];
        if (firstActive) setCounterId(String(firstActive.id));
      }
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
      // Polling handles live synchronization
    }

    return () => {
      clearInterval(timer);
      ws?.close();
    };
  }, [sector]);

  async function handleCallNext() {
    onNotice(null);
    setBusy(true);

    try {
      const called = await api.callNext({
        sector,
        counterId: Number(counterId) || null
      });

      onNotice({
        type: 'success',
        text: `Called token ${called.token_code}.`
      });

      await loadAll();
    } catch (err) {
      onNotice({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  }

  async function handleAction(id, verb, body = {}) {
    onNotice(null);

    try {
      await api.ticketAction(id, verb, body);

      onNotice({
        type: 'success',
        text: `Token ${verb} completed.`
      });

      await loadAll();
    } catch (err) {
      onNotice({ type: 'error', text: err.message });
    }
  }

  async function handleToggleCounter() {
    if (!counterId) return;

    onNotice(null);

    try {
      const updated = await api.toggleCounter(counterId);

      onNotice({
        type: 'success',
        text: `${updated.name} is now ${updated.is_active ? 'OPEN' : 'CLOSED'}.`
      });

      await loadAll();
    } catch (err) {
      onNotice({ type: 'error', text: err.message });
    }
  }

  async function handleWalkin(e) {
    e.preventDefault();
    onNotice(null);
    setBusy(true);

    try {
      const created = await api.createTicket({
        customerName: walkinName,
        phone: walkinPhone,
        sector,
        serviceName: walkinService,
        priority: walkinPriority
      });

      onNotice({
        type: 'success',
        text: `Walk-in token ${created.token_code} created.`
      });

      setWalkinName('');
      setWalkinPhone('');
      setWalkinPriority('NORMAL');

      await loadAll();
    } catch (err) {
      onNotice({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  }

  async function handleAppointmentCheckIn(appointment) {
    onNotice(null);
    setCheckingIn(appointment.id);

    try {
      const result = await api.checkInAppointment(appointment.id);

      const tokenCode =
        result.token_code ||
        result.ticket?.token_code ||
        result.appointment?.token_code;

      onNotice({
        type: 'success',
        text: tokenCode
          ? `${appointment.customer_name} checked in successfully. Token: ${tokenCode}`
          : `${appointment.customer_name} checked in successfully.`
      });

      await loadAll();
    } catch (err) {
      onNotice({
        type: 'error',
        text: err.message
      });
    } finally {
      setCheckingIn('');
    }
  }

  const activeQueue = tickets.filter(t =>
    ['WAITING', 'CALLED', 'SERVING'].includes(t.status)
  );

  const waitingCount = tickets.filter(t => t.status === 'WAITING').length;

  const selectedCounter = counters.find(
    c => String(c.id) === String(counterId)
  );

  return (
    <div className="workspace-wrap">
      <div className="page-header">
        <div>
          <span className="eyebrow">STAFF COUNTER CONSOLE</span>
          <h1>{activeSector.label} Queue Operations</h1>
          <p>Call the next token, start/complete service, and register walk-in customers.</p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="btn btn-mint"
            onClick={handleCallNext}
            disabled={busy || waitingCount === 0}
          >
            <Megaphone size={16} /> Call Next Token ({waitingCount})
          </button>

          <button
            type="button"
            className="btn btn-ghost"
            onClick={loadAll}
          >
            <RefreshCw size={15} /> Refresh
          </button>
        </div>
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

      <div className="staff-grid">
        <section className="card">
          <div className="card-head">
            <div>
              <h3>Active {activeSector.label} Queue</h3>
              <p>{activeQueue.length} active token(s)</p>
            </div>

            <div className="counter-bar">
              <select
                value={counterId}
                onChange={e => setCounterId(e.target.value)}
              >
                {counters.map(c => (
                  <option key={c.id} value={c.id}>
                    {c.name} {c.is_active ? '(Open)' : '(Closed)'}
                  </option>
                ))}
              </select>

              {selectedCounter && (
                <button
                  type="button"
                  className={`btn btn-sm ${selectedCounter.is_active ? 'btn-ghost' : 'btn-primary'}`}
                  onClick={handleToggleCounter}
                  title="Open or close counter"
                >
                  <Power size={14} />
                  {selectedCounter.is_active ? 'Close' : 'Open'}
                </button>
              )}
            </div>
          </div>

          {activeQueue.length ? (
            <div className="staff-queue-list">
              {activeQueue.map(t => (
                <div key={t.id} className="staff-row-card">
                  <span className="token-chip">{t.token_code}</span>

                  <div className="queue-row-info">
                    <b>
                      {t.customer_name}{' '}
                      {t.priority === 'PRIORITY' && (
                        <span className="prio-tag">PRIORITY</span>
                      )}
                    </b>

                    <small>
                      {t.service_name} · {t.counter_name || 'Unassigned'}
                    </small>
                  </div>

                  <span className={`status-pill ${t.status.toLowerCase()}`}>
                    {t.status}
                  </span>

                  <div className="row-actions">
                    {t.status === 'WAITING' && (
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() =>
                          handleAction(t.id, 'call', {
                            counterId: Number(counterId) || null
                          })
                        }
                      >
                        <PhoneCall size={14} /> Call
                      </button>
                    )}

                    {t.status === 'CALLED' && (
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => handleAction(t.id, 'start')}
                      >
                        <Play size={14} /> Start
                      </button>
                    )}

                    {t.status === 'CALLED' && (
                      <button
                        type="button"
                        className="btn btn-sm btn-danger-soft"
                        onClick={() => handleAction(t.id, 'miss')}
                        title="Mark customer as missed"
                      >
                        <XCircle size={14} /> Missed
                      </button>
                    )}

                    {t.status === 'SERVING' && (
                      <button
                        type="button"
                        className="btn btn-sm btn-mint"
                        onClick={() => handleAction(t.id, 'complete')}
                      >
                        <Check size={14} /> Complete
                      </button>
                    )}

                    {['WAITING', 'CALLED'].includes(t.status) && (
                      <button
                        type="button"
                        className="btn btn-sm btn-danger-soft"
                        onClick={() => handleAction(t.id, 'cancel')}
                      >
                        <XCircle size={14} /> Cancel
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state compact">
              <p>No waiting or serving tokens in {activeSector.label}.</p>
            </div>
          )}
        </section>

        <aside className="stack-col">
          {prediction && (
            <div className="card">
              <div className="card-head">
                <div>
                  <h3>Waiting-Time Predictor</h3>
                  <p>{prediction.label}</p>
                </div>
                <BrainCircuit size={20} />
              </div>

              <div className="wait-kpi">
                <strong>~{prediction.wait_minutes} min</strong>
                <span>
                  Based on {prediction.sample_size} completed record(s) across{' '}
                  {prediction.active_counters} active counter(s).
                </span>
              </div>
            </div>
          )}

          <div className="card">
            <div className="card-head">
              <div>
                <h3>Walk-In Check-In</h3>
                <p>Issue a token for walk-in customers</p>
              </div>
              <Plus size={18} />
            </div>

            <form onSubmit={handleWalkin} className="stack-form">
              <label>
                Customer Name
                <input
                  type="text"
                  value={walkinName}
                  onChange={e => setWalkinName(e.target.value)}
                  placeholder="Full name"
                  required
                />
              </label>

              <label>
                Phone <small>(optional)</small>
                <input
                  type="tel"
                  value={walkinPhone}
                  onChange={e => setWalkinPhone(e.target.value)}
                  placeholder="Mobile number"
                />
              </label>

              <label>
                Service
                <select
                  value={walkinService}
                  onChange={e => setWalkinService(e.target.value)}
                >
                  {activeSector.services.map(s => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Priority (Staff Authorized)
                <select
                  value={walkinPriority}
                  onChange={e => setWalkinPriority(e.target.value)}
                >
                  <option value="NORMAL">Normal</option>
                  <option value="PRIORITY">Priority</option>
                </select>
              </label>

              <button
                type="submit"
                className="btn btn-primary btn-block"
                disabled={busy}
              >
                Issue Walk-In Token
              </button>
            </form>
          </div>

          <div className="card">
            <div className="card-head">
              <div>
                <h3>Upcoming Appointments</h3>
                <p>
                  {appointments.length} booking(s) for {activeSector.label}
                </p>
              </div>
            </div>

            {appointments.length ? (
              <div className="queue-mini-list">
                {appointments.slice(0, 8).map(a => (
                  <div className="queue-row" key={a.id}>
                    <span className="token-chip">
                      {new Date(a.scheduled_at).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>

                    <div className="queue-row-info">
                      <b>{a.customer_name}</b>
                      <small>
                        {a.service_name} ·{' '}
                        {new Date(a.scheduled_at).toLocaleDateString()}
                      </small>
                    </div>

                    {a.status === 'BOOKED' && (
                      <button
                        type="button"
                        className="btn btn-sm btn-primary"
                        onClick={() => handleAppointmentCheckIn(a)}
                        disabled={checkingIn !== ''}
                      >
                        {checkingIn === a.id ? 'Checking In...' : 'Check In'}
                      </button>
                    )}

                    {a.status !== 'BOOKED' && (
                      <span className="status-pill">
                        {a.status}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state compact">
                <p>No upcoming appointments.</p>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
