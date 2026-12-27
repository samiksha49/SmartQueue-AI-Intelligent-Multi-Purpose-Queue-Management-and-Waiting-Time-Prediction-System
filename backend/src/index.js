
import './env.js';
import express from 'express';
import cors from 'cors';
import { WebSocketServer } from 'ws';
import { createServer } from 'http';
import { randomUUID } from 'crypto';
import { ensureSchema, getPool, query } from './db.js';
import { hashPassword, optionalAuth, requireAuth, signToken, verifyPassword } from './auth.js';
import { estimateWait } from './predictor.js';

const app = express();
app.use(cors());
app.use(express.json());

const server = createServer(app);
const wss = new WebSocketServer({ server });

function broadcast(event, data = {}) {
  const message = JSON.stringify({ event, data });
  wss.clients.forEach(client => {
    if (client.readyState === 1) client.send(message);
  });
}

const SECTORS = ['HOSPITAL', 'BANK', 'MALL'];
const SECTOR_PREFIX = { HOSPITAL: 'HH', BANK: 'BB', MALL: 'MM' };
const asyncRoute = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

async function notifyUser(userId, ticketId, title, message) {
  if (!userId) return;
  try {
    await query(
      `INSERT INTO notifications(id, user_id, ticket_id, title, message) VALUES($1,$2,$3,$4,$5)`,
      [randomUUID(), userId, ticketId || null, title, message]
    );
  } catch (err) {
    console.error('Notification could not be stored:', err.message);
  }
}

async function computeQueuePosition(ticket) {
  if (!['WAITING', 'CALLED', 'SERVING'].includes(ticket.status)) {
    return { queue_position: 0, people_ahead: 0 };
  }
  if (ticket.status !== 'WAITING') {
    return { queue_position: 1, people_ahead: 0 };
  }
  const aheadRes = await query(
    `SELECT COUNT(*)::int AS ahead FROM tickets
     WHERE sector = $1
       AND status IN ('WAITING', 'CALLED', 'SERVING')
       AND id != $2
       AND (
         status IN ('SERVING', 'CALLED')
         OR (
           status = 'WAITING' AND (
             (CASE WHEN priority = 'PRIORITY' THEN 0 ELSE 1 END) < (CASE WHEN $3 = 'PRIORITY' THEN 0 ELSE 1 END)
             OR (
               (CASE WHEN priority = 'PRIORITY' THEN 0 ELSE 1 END) = (CASE WHEN $3 = 'PRIORITY' THEN 0 ELSE 1 END)
               AND created_at < $4
             )
           )
         )
       )`,
    [ticket.sector, ticket.id, ticket.priority, ticket.created_at]
  );
  const peopleAhead = Number(aheadRes.rows[0]?.ahead || 0);
  return { queue_position: peopleAhead + 1, people_ahead: peopleAhead };
}

// Health check
app.get('/api/health', async (_req, res) => {
  try {
    await query('SELECT 1');
    res.json({ ok: true, database: 'connected' });
  } catch (err) {
    res.status(503).json({
      ok: false,
      database: 'disconnected',
      error: err.message || 'Database connection failed'
    });
  }
});

// Authentication routes
app.post('/api/auth/register', asyncRoute(async (req, res) => {
  const { fullName, email, phone, password, confirmPassword } = req.body;
  const cleanName = fullName?.trim();
  const cleanEmail = email?.trim().toLowerCase();

  if (!cleanName || cleanName.length < 2) {
    return res.status(400).json({ error: 'Full name is required (at least 2 characters).' });
  }
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    return res.status(400).json({ error: 'A valid email address is required.' });
  }
  if (!password || password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters.' });
  }
  if (confirmPassword !== undefined && password !== confirmPassword) {
    return res.status(400).json({ error: 'Passwords do not match.' });
  }

  const existing = await query('SELECT id FROM users WHERE email = $1', [cleanEmail]);
  if (existing.rowCount > 0) {
    return res.status(409).json({ error: 'An account with this email already exists.' });
  }

  const id = randomUUID();
  const passwordHash = hashPassword(password);
  const { rows } = await query(
    `INSERT INTO users(id, full_name, email, phone, password_hash, role)
     VALUES($1, $2, $3, $4, $5, 'CUSTOMER')
     RETURNING id, full_name, email, phone, role, created_at`,
    [id, cleanName, cleanEmail, phone?.trim() || null, passwordHash]
  );

  const user = rows[0];
  const token = signToken(user);
  res.status(201).json({ token, user });
}));

app.post('/api/auth/login', asyncRoute(async (req, res) => {
  const { email, password } = req.body;
  const cleanEmail = email?.trim().toLowerCase();
  if (!cleanEmail || !password) {
    return res.status(400).json({ error: 'Email and password are required.' });
  }

  const { rows } = await query(
    'SELECT id, full_name, email, phone, password_hash, role, created_at FROM users WHERE email = $1',
    [cleanEmail]
  );
  const user = rows[0];
  if (!user || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid email or password.' });
  }

  const token = signToken(user);
  const { password_hash: _ignored, ...safeUser } = user;
  res.json({ token, user: safeUser });
}));

app.get('/api/auth/me', requireAuth(), asyncRoute(async (req, res) => {
  const { rows } = await query(
    'SELECT id, full_name, email, phone, role, created_at FROM users WHERE id = $1',
    [req.user.sub]
  );
  if (!rows[0]) return res.status(404).json({ error: 'User not found.' });
  res.json({ user: rows[0] });
}));

// Dashboard & public live display
app.get('/api/dashboard', asyncRoute(async (_req, res) => {
  const [totals, bySector, recent] = await Promise.all([
    query(`SELECT COUNT(*)::int AS total,
      COUNT(*) FILTER (WHERE status='WAITING')::int AS waiting,
      COUNT(*) FILTER (WHERE status='SERVING')::int AS serving,
      COUNT(*) FILTER (WHERE status='COMPLETED')::int AS completed
      FROM tickets WHERE created_at::date=CURRENT_DATE`),
    query(`SELECT sector, COUNT(*) FILTER (WHERE status='WAITING')::int AS waiting,
      COUNT(*) FILTER (WHERE status='SERVING')::int AS serving,
      COUNT(*) FILTER (WHERE status='COMPLETED')::int AS completed
      FROM tickets WHERE created_at::date=CURRENT_DATE GROUP BY sector`),
    query(`SELECT t.id, t.token_code, t.sector, t.service_name, t.status, t.priority, t.created_at, c.name AS counter_name
      FROM tickets t LEFT JOIN counters c ON c.id=t.counter_id
      ORDER BY t.created_at DESC LIMIT 8`)
  ]);
  res.json({ totals: totals.rows[0], sectors: bySector.rows, recent: recent.rows });
}));

app.get('/api/display', asyncRoute(async (_req, res) => {
  const { rows } = await query(
    `SELECT t.id, t.token_code, t.sector, t.service_name, t.status, t.priority, t.called_at, t.started_at, t.created_at,
            c.name AS counter_name
     FROM tickets t
     LEFT JOIN counters c ON c.id = t.counter_id
     WHERE t.status IN ('SERVING', 'CALLED', 'WAITING')
     ORDER BY
       CASE t.status WHEN 'SERVING' THEN 1 WHEN 'CALLED' THEN 2 ELSE 3 END,
       CASE t.priority WHEN 'PRIORITY' THEN 0 ELSE 1 END,
       t.created_at ASC`
  );
  const nextBySector = await Promise.all(SECTORS.map(async sector => {
    const next = rows.find(t => t.sector === sector && t.status === 'WAITING');
    if (!next) return { sector, token: null, estimated_wait_minutes: 0 };
    const ahead = rows.filter(t => t.sector === sector && t.status === 'WAITING' &&
      (t.priority === 'PRIORITY' && next.priority !== 'PRIORITY' ||
       t.priority === next.priority && new Date(t.created_at) < new Date(next.created_at))).length;
    const prediction = await estimateWait(sector, next.priority, ahead);
    return { sector, token: next, estimated_wait_minutes: prediction.wait_minutes };
  }));
  res.json({ tokens: rows, nextBySector });
}));

// Counters
app.get('/api/counters', asyncRoute(async (req, res) => {
  const includeInactive = req.query.includeInactive === 'true';
  const { rows } = await query(
    `SELECT * FROM counters
     WHERE ($2::boolean = true OR is_active = true)
       AND ($1::text IS NULL OR sector = $1)
     ORDER BY sector, id`,
    [req.query.sector || null, includeInactive]
  );
  res.json(rows);
}));

app.post('/api/counters', requireAuth(['STAFF', 'ADMIN']), asyncRoute(async (req, res) => {
  const { sector, name } = req.body;
  if (!SECTORS.includes(sector) || !name?.trim()) {
    return res.status(400).json({ error: 'Valid sector and counter name are required.' });
  }
  const { rows } = await query(
    `INSERT INTO counters(sector, name) VALUES($1, $2)
     ON CONFLICT(sector, name) DO UPDATE SET is_active = true RETURNING *`,
    [sector, name.trim()]
  );
  broadcast('refresh');
  res.status(201).json(rows[0]);
}));

app.post('/api/counters/:id/toggle', requireAuth(['STAFF', 'ADMIN']), asyncRoute(async (req, res) => {
  const { rows } = await query(
    'UPDATE counters SET is_active = NOT is_active WHERE id = $1 RETURNING *',
    [req.params.id]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Counter not found.' });
  broadcast('refresh');
  res.json(rows[0]);
}));

// Queue & Tickets
app.get('/api/tickets', asyncRoute(async (req, res) => {
  const sector = req.query.sector || 'HOSPITAL';
  if (!SECTORS.includes(sector)) return res.status(400).json({ error: 'Invalid sector.' });
  const { rows } = await query(
    `SELECT t.*, c.name AS counter_name FROM tickets t
     LEFT JOIN counters c ON c.id = t.counter_id
     WHERE t.sector = $1 AND t.status NOT IN ('CANCELLED')
     ORDER BY
       CASE t.status WHEN 'SERVING' THEN 1 WHEN 'CALLED' THEN 2 WHEN 'WAITING' THEN 3 ELSE 4 END,
       CASE t.priority WHEN 'PRIORITY' THEN 0 ELSE 1 END,
       t.created_at`,
    [sector]
  );
  res.json(rows);
}));

app.get('/api/tickets/my', requireAuth(), asyncRoute(async (req, res) => {
  const { rows } = await query(
    `SELECT t.*, c.name AS counter_name, f.rating AS feedback_rating, f.comment AS feedback_comment
     FROM tickets t
     LEFT JOIN counters c ON c.id = t.counter_id
     LEFT JOIN ticket_feedback f ON f.ticket_id = t.id
     WHERE t.user_id = $1
     ORDER BY t.created_at DESC
     LIMIT 30`,
    [req.user.sub]
  );

  const enriched = await Promise.all(
    rows.map(async t => {
      if (!['WAITING', 'CALLED', 'SERVING'].includes(t.status)) return t;
      const pos = await computeQueuePosition(t);
      const prediction = await estimateWait(t.sector, t.priority, pos.people_ahead);
      return { ...t, ...pos, prediction };
    })
  );

  res.json({ tickets: enriched });
}));

// Customer in-app notifications
app.get('/api/notifications/my', requireAuth(), asyncRoute(async (req, res) => {
  const { rows } = await query(
    `SELECT id, ticket_id, title, message, is_read, created_at
     FROM notifications WHERE user_id=$1 ORDER BY created_at DESC LIMIT 30`,
    [req.user.sub]
  );
  res.json({ notifications: rows });
}));

app.patch('/api/notifications/:id/read', requireAuth(), asyncRoute(async (req, res) => {
  const { rows } = await query(
    `UPDATE notifications SET is_read=TRUE WHERE id=$1 AND user_id=$2 RETURNING id, is_read`,
    [req.params.id, req.user.sub]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Notification not found.' });
  res.json(rows[0]);
}));

// Customer feedback
app.post('/api/tickets/:id/feedback', requireAuth(), asyncRoute(async (req, res) => {
  const rating = Number(req.body.rating);
  const comment = String(req.body.comment || '').trim();
  const ticket = await getTicket(req.params.id);
  if (!ticket) return res.status(404).json({ error: 'Ticket not found.' });
  if (ticket.user_id !== req.user.sub) return res.status(403).json({ error: 'You can rate only your own service.' });
  if (ticket.status !== 'COMPLETED') return res.status(400).json({ error: 'Feedback is available after service completion.' });
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return res.status(400).json({ error: 'Rating must be between 1 and 5.' });
  if (comment.length > 1000) return res.status(400).json({ error: 'Feedback comments must be 1000 characters or fewer.' });
  const { rows } = await query(
    `INSERT INTO ticket_feedback(id,ticket_id,user_id,rating,comment) VALUES($1,$2,$3,$4,$5)
     ON CONFLICT(ticket_id) DO NOTHING RETURNING *`,
    [randomUUID(), ticket.id, req.user.sub, rating, comment || null]
  );
  if (!rows[0]) return res.status(409).json({ error: 'Feedback has already been submitted for this token.' });
  res.status(201).json(rows[0]);
}));

// Customer appointments
app.get('/api/appointments/my', requireAuth(), asyncRoute(async (req, res) => {
  const { rows } = await query(
    `SELECT a.id, a.customer_name, a.phone, a.sector,
            a.service_name, a.scheduled_at, a.status,
            a.ticket_id, t.token_code, a.created_at
     FROM appointments a
     LEFT JOIN tickets t ON t.id = a.ticket_id
     WHERE a.user_id = $1
     ORDER BY a.scheduled_at DESC
     LIMIT 30`,
    [req.user.sub]
  );
  res.json({ appointments: rows });
}));

app.post('/api/appointments', requireAuth(), asyncRoute(async (req, res) => {
  const { sector, serviceName, scheduledAt, phone } = req.body;
  const when = new Date(scheduledAt);
  if (!SECTORS.includes(sector) || !serviceName?.trim() || !Number.isFinite(when.getTime())) {
    return res.status(400).json({ error: 'A valid environment, service and appointment date/time are required.' });
  }
  if (when.getTime() < Date.now() + 5 * 60 * 1000) {
    return res.status(400).json({ error: 'Please choose an appointment at least 5 minutes in the future.' });
  }
  const { rows } = await query(
    `INSERT INTO appointments(id,user_id,customer_name,phone,sector,service_name,scheduled_at)
     VALUES($1,$2,$3,$4,$5,$6,$7)
     RETURNING id,customer_name,phone,sector,service_name,scheduled_at,status,created_at`,
    [randomUUID(), req.user.sub, req.user.fullName, phone?.trim() || null, sector, serviceName.trim(), when.toISOString()]
  );
  await notifyUser(req.user.sub, null, 'Appointment booked', `Your ${sector} appointment for ${serviceName.trim()} is booked for ${when.toLocaleString()}.`);
  res.status(201).json(rows[0]);
}));

// Staff checks in an appointment and generates a token for the customer.
app.post('/api/appointments/:id/check-in', requireAuth(['STAFF', 'ADMIN']), asyncRoute(async (req, res) => {
  const client = await getPool().connect();
  let created;
  let appointment;

  try {
    await client.query('BEGIN');

    const appointmentResult = await client.query(
      `SELECT * FROM appointments
       WHERE id = $1
       FOR UPDATE`,
      [req.params.id]
    );

    appointment = appointmentResult.rows[0];

    if (!appointment) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'Appointment not found.' });
    }

    if (appointment.status !== 'BOOKED') {
      await client.query('ROLLBACK');
      return res.status(400).json({
        error: 'This appointment has already been checked in or is no longer available.'
      });
    }

    await client.query(
      'SELECT pg_advisory_xact_lock(hashtext($1))',
      [appointment.sector]
    );

    const numberResult = await client.query(
      `SELECT COALESCE(MAX(token_number), 0) + 1 AS next
       FROM tickets WHERE sector = $1`,
      [appointment.sector]
    );

    const tokenNumber = Number(numberResult.rows[0].next);
    const tokenCode = `${SECTOR_PREFIX[appointment.sector]}-${String(tokenNumber).padStart(3, '0')}`;
    const ticketId = randomUUID();

    const ticketResult = await client.query(
      `INSERT INTO tickets(
        id, token_number, token_code, customer_name, phone,
        sector, service_name, priority, user_id
      )
      VALUES($1,$2,$3,$4,$5,$6,$7,'NORMAL',$8)
      RETURNING *`,
      [
        ticketId,
        tokenNumber,
        tokenCode,
        appointment.customer_name,
        appointment.phone,
        appointment.sector,
        appointment.service_name,
        appointment.user_id
      ]
    );

    const appointmentUpdate = await client.query(
      `UPDATE appointments
       SET status = 'CHECKED_IN', ticket_id = $1
       WHERE id = $2 AND status = 'BOOKED'
       RETURNING *`,
      [ticketId, appointment.id]
    );

    if (!appointmentUpdate.rows[0]) {
      throw new Error('Appointment check-in could not be completed.');
    }

    created = ticketResult.rows[0];
    appointment = appointmentUpdate.rows[0];

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }

  await notifyUser(
    appointment.user_id,
    created.id,
    'Appointment checked in',
    `Your appointment has been checked in. Your token is ${created.token_code}.`
  );

  const pos = await computeQueuePosition(created);
  const prediction = await estimateWait(created.sector, created.priority, pos.people_ahead);

  broadcast('refresh');

  res.status(201).json({
    appointment,
    ticket: {
      ...created,
      ...pos,
      wait_minutes: prediction.wait_minutes,
      prediction
    }
  });
}));

// Show all outstanding booked appointments to staff, including older bookings.
app.get('/api/appointments/sector/:sector', requireAuth(['STAFF','ADMIN']), asyncRoute(async (req, res) => {
  if (!SECTORS.includes(req.params.sector)) return res.status(400).json({ error: 'Invalid sector.' });
  const { rows } = await query(
    `SELECT id,customer_name,phone,sector,service_name,scheduled_at,status,ticket_id
     FROM appointments
     WHERE sector=$1
       AND status = 'BOOKED'
     ORDER BY scheduled_at ASC LIMIT 20`,
    [req.params.sector]
  );
  res.json({ appointments: rows });
}));

app.get('/api/tickets/track/:code', asyncRoute(async (req, res) => {
  const code = req.params.code?.trim().toUpperCase();
  const { rows } = await query(
    `SELECT t.id, t.token_number, t.token_code, t.sector, t.service_name, t.priority, t.status,
            t.created_at, t.called_at, t.started_at, t.completed_at, t.service_minutes,
            c.name AS counter_name
     FROM tickets t
     LEFT JOIN counters c ON c.id = t.counter_id
     WHERE UPPER(t.token_code) = $1`,
    [code]
  );
  const ticket = rows[0];
  if (!ticket) return res.status(404).json({ error: 'Token not found.' });

  const pos = await computeQueuePosition(ticket);
  const prediction = await estimateWait(ticket.sector, ticket.priority, pos.people_ahead);
  res.json({ ...ticket, ...pos, prediction });
}));

app.post('/api/tickets', optionalAuth, asyncRoute(async (req, res) => {
  const { customerName, phone, sector, serviceName, priority = 'NORMAL' } = req.body;
  const resolvedName = customerName?.trim() || req.user?.fullName;
  if (!resolvedName || !serviceName?.trim() || !SECTORS.includes(sector)) {
    return res.status(400).json({ error: 'Customer name, service, and valid sector are required.' });
  }

  const allowedPriority =
    priority === 'PRIORITY' && req.user && ['STAFF', 'ADMIN'].includes(req.user.role)
      ? 'PRIORITY'
      : 'NORMAL';

  const client = await getPool().connect();
  let created;
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(hashtext($1))', [sector]);
    const num = await client.query(
      'SELECT COALESCE(MAX(token_number), 0) + 1 AS next FROM tickets WHERE sector = $1',
      [sector]
    );
    const tokenNumber = Number(num.rows[0].next);
    const code = `${SECTOR_PREFIX[sector]}-${String(tokenNumber).padStart(3, '0')}`;
    const id = randomUUID();
    const userId = req.user?.sub || null;

    const result = await client.query(
      `INSERT INTO tickets(id, token_number, token_code, customer_name, phone, sector, service_name, priority, user_id)
       VALUES($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING *`,
      [id, tokenNumber, code, resolvedName, phone?.trim() || null, sector, serviceName.trim(), allowedPriority, userId]
    );
    await client.query('COMMIT');
    created = result.rows[0];
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }

  await notifyUser(created.user_id, created.id, 'Digital token generated', `Your token ${created.token_code} for ${created.service_name} has been generated.`);
  const pos = await computeQueuePosition(created);
  const prediction = await estimateWait(sector, allowedPriority, pos.people_ahead);
  broadcast('refresh');
  res.status(201).json({
    ...created,
    ...pos,
    wait_minutes: prediction.wait_minutes,
    prediction
  });
}));

async function getTicket(id) {
  const r = await query('SELECT * FROM tickets WHERE id = $1', [id]);
  return r.rows[0];
}

// Atomically call next waiting ticket
app.post('/api/tickets/call-next', requireAuth(['STAFF', 'ADMIN']), asyncRoute(async (req, res) => {
  const { sector, counterId } = req.body;
  if (!SECTORS.includes(sector)) {
    return res.status(400).json({ error: 'Valid sector is required.' });
  }

  const client = await getPool().connect();
  try {
    await client.query('BEGIN');
    const nextRes = await client.query(
      `SELECT id FROM tickets
       WHERE sector = $1 AND status = 'WAITING'
       ORDER BY CASE priority WHEN 'PRIORITY' THEN 0 ELSE 1 END, created_at ASC
       FOR UPDATE SKIP LOCKED
       LIMIT 1`,
      [sector]
    );
    if (!nextRes.rows[0]) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: `No waiting tokens in ${sector} queue.` });
    }

    const updated = await client.query(
      `UPDATE tickets SET status = 'CALLED', counter_id = $2, called_at = NOW()
       WHERE id = $1 RETURNING *`,
      [nextRes.rows[0].id, counterId || null]
    );
    await client.query('COMMIT');
    await notifyUser(updated.rows[0].user_id, updated.rows[0].id, 'Your token has been called', `Please proceed to ${updated.rows[0].token_code}.`);
    broadcast('refresh');
    res.json(updated.rows[0]);
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}));

app.post('/api/tickets/:id/call', requireAuth(['STAFF', 'ADMIN']), asyncRoute(async (req, res) => {
  const { counterId } = req.body;
  const ticket = await getTicket(req.params.id);
  if (!ticket || ticket.status !== 'WAITING') {
    return res.status(400).json({ error: 'Ticket is not waiting.' });
  }
  const { rows } = await query(
    `UPDATE tickets SET status = 'CALLED', counter_id = $2, called_at = NOW()
     WHERE id = $1 AND status = 'WAITING' RETURNING *`,
    [req.params.id, counterId || null]
  );
  if (!rows[0]) return res.status(409).json({ error: 'Ticket was already called.' });
  await notifyUser(rows[0].user_id, rows[0].id, 'Your token has been called', `Please proceed to ${rows[0].token_code}.`);
  broadcast('refresh');
  res.json(rows[0]);
}));

app.post('/api/tickets/:id/start', requireAuth(['STAFF', 'ADMIN']), asyncRoute(async (req, res) => {
  const { rows } = await query(
    `UPDATE tickets SET status = 'SERVING', started_at = NOW()
     WHERE id = $1 AND status = 'CALLED' RETURNING *`,
    [req.params.id]
  );
  if (!rows[0]) return res.status(400).json({ error: 'Call this token before starting service.' });
  await notifyUser(rows[0].user_id, rows[0].id, 'Service started', `Service for ${rows[0].token_code} has started.`);
  broadcast('refresh');
  res.json(rows[0]);
}));

// Complete a token and its linked appointment in one database transaction.
app.post('/api/tickets/:id/complete', requireAuth(['STAFF', 'ADMIN']), asyncRoute(async (req, res) => {
  const client = await getPool().connect();
  let completedTicket;

  try {
    await client.query('BEGIN');

    const ticketResult = await client.query(
      `UPDATE tickets
       SET status = 'COMPLETED',
           completed_at = NOW(),
           service_minutes = GREATEST(
             1,
             CEIL(EXTRACT(EPOCH FROM (NOW() - COALESCE(started_at, called_at, created_at))) / 60)
           )
       WHERE id = $1 AND status = 'SERVING'
       RETURNING *`,
      [req.params.id]
    );

    completedTicket = ticketResult.rows[0];

    if (!completedTicket) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'Only a serving token can be completed.' });
    }

    await client.query(
      `UPDATE appointments
       SET status = 'COMPLETED'
       WHERE ticket_id = $1 AND status = 'CHECKED_IN'`,
      [completedTicket.id]
    );

    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }

  await notifyUser(
    completedTicket.user_id,
    completedTicket.id,
    'Service completed',
    `Your service for ${completedTicket.token_code} is complete. Please share your feedback.`
  );

  broadcast('refresh');
  res.json(completedTicket);
}));

// Staff can mark a called token as missed.
app.post('/api/tickets/:id/miss', requireAuth(['STAFF','ADMIN']), asyncRoute(async (req, res) => {
  const { rows } = await query(
    `UPDATE tickets SET status = 'MISSED', missed_at = NOW()
     WHERE id = $1 AND status = 'CALLED' RETURNING *`,
    [req.params.id]
  );
  if (!rows[0]) return res.status(400).json({ error: 'Only a called token can be marked as missed.' });
  await notifyUser(rows[0].user_id, rows[0].id, 'Token marked as missed', `Your token ${rows[0].token_code} was marked as missed. Please contact staff if you need help.`);
  broadcast('refresh');
  res.json(rows[0]);
}));

app.post('/api/tickets/:id/cancel', requireAuth(), asyncRoute(async (req, res) => {
  const ticket = await getTicket(req.params.id);
  if (!ticket) return res.status(404).json({ error: 'Ticket not found.' });

  const isStaffOrAdmin = ['STAFF', 'ADMIN'].includes(req.user.role);
  const isOwner = ticket.user_id && ticket.user_id === req.user.sub;
  if (!isStaffOrAdmin && !isOwner) {
    return res.status(403).json({ error: 'You can only cancel your own tickets.' });
  }

  const { rows } = await query(
    `UPDATE tickets SET status = 'CANCELLED'
     WHERE id = $1 AND status IN ('WAITING', 'CALLED') RETURNING *`,
    [req.params.id]
  );
  if (!rows[0]) return res.status(400).json({ error: 'Ticket cannot be cancelled.' });
  await notifyUser(rows[0].user_id, rows[0].id, 'Token cancelled', `Your token ${rows[0].token_code} has been cancelled.`);
  broadcast('refresh');
  res.json(rows[0]);
}));

app.get('/api/wait/:sector', asyncRoute(async (req, res) => {
  if (!SECTORS.includes(req.params.sector)) {
    return res.status(400).json({ error: 'Invalid sector.' });
  }
  const priority = req.query.priority === 'PRIORITY' ? 'PRIORITY' : 'NORMAL';
  const prediction = await estimateWait(req.params.sector, priority);
  res.json(prediction);
}));

// Admin analytics
app.get('/api/admin/analytics', requireAuth(['ADMIN']), asyncRoute(async (_req, res) => {
  const [summary, bySector, hourly, counters, usersCount, recent, feedback, peakHours, serviceBreakdown, heatmap, counterActivity] = await Promise.all([
    query(`SELECT
      COUNT(*)::int AS total_all,
      COUNT(*) FILTER (WHERE created_at::date = CURRENT_DATE)::int AS total_today,
      COUNT(*) FILTER (WHERE status = 'WAITING')::int AS waiting,
      COUNT(*) FILTER (WHERE status = 'CALLED')::int AS called,
      COUNT(*) FILTER (WHERE status = 'SERVING')::int AS serving,
      COUNT(*) FILTER (WHERE status = 'COMPLETED')::int AS completed,
      COUNT(*) FILTER (WHERE status = 'CANCELLED')::int AS cancelled,
      COUNT(*) FILTER (WHERE status = 'MISSED')::int AS missed,
      COUNT(*) FILTER (WHERE status = 'MISSED' AND missed_at::date = CURRENT_DATE)::int AS missed_today,
      ROUND(AVG(service_minutes)::numeric, 1) AS avg_service_minutes,
      ROUND(AVG(GREATEST(0, EXTRACT(EPOCH FROM (COALESCE(started_at, called_at) - created_at)) / 60.0))
        FILTER (WHERE called_at IS NOT NULL OR started_at IS NOT NULL)::numeric, 1) AS avg_wait_minutes
      FROM tickets`),
    query(`SELECT sector,
      COUNT(*)::int AS total,
      COUNT(*) FILTER (WHERE status IN ('WAITING','CALLED','SERVING'))::int AS active,
      COUNT(*) FILTER (WHERE status = 'COMPLETED')::int AS completed
      FROM tickets GROUP BY sector ORDER BY sector`),
    query(`SELECT EXTRACT(HOUR FROM created_at)::int AS hour, COUNT(*)::int AS count
      FROM tickets
      WHERE created_at::date = CURRENT_DATE
      GROUP BY EXTRACT(HOUR FROM created_at)
      ORDER BY hour`),
    query('SELECT COUNT(*) FILTER (WHERE is_active = true)::int AS active_counters, COUNT(*)::int AS total_counters FROM counters'),
    query(`SELECT COUNT(*) FILTER (WHERE role = 'CUSTOMER')::int AS customers FROM users`),
    query(`SELECT t.id, t.token_code, t.customer_name, t.sector, t.service_name, t.status, t.priority,
            t.service_minutes, t.created_at, c.name AS counter_name
      FROM tickets t LEFT JOIN counters c ON c.id = t.counter_id
      ORDER BY t.created_at DESC LIMIT 12`),
    query(`SELECT COUNT(*)::int AS feedback_count, ROUND(AVG(rating)::numeric,2) AS average_rating,
                  COUNT(*) FILTER (WHERE rating=5)::int AS five_star
           FROM ticket_feedback`),
    query(`SELECT sector, EXTRACT(HOUR FROM created_at)::int AS hour, COUNT(*)::int AS count
           FROM tickets WHERE created_at >= NOW() - INTERVAL '30 days'
           GROUP BY sector, EXTRACT(HOUR FROM created_at) ORDER BY sector, count DESC, hour ASC`),
    query(`SELECT sector, service_name, COUNT(*)::int AS total,
                  COUNT(*) FILTER (WHERE status IN ('WAITING','CALLED','SERVING'))::int AS active,
                  COUNT(*) FILTER (WHERE status='COMPLETED')::int AS completed,
                  COUNT(*) FILTER (WHERE status='MISSED')::int AS missed
           FROM tickets WHERE created_at >= NOW() - INTERVAL '30 days'
           GROUP BY sector, service_name ORDER BY sector, total DESC, service_name`),
    query(`SELECT EXTRACT(ISODOW FROM created_at)::int AS day, EXTRACT(HOUR FROM created_at)::int AS hour, COUNT(*)::int AS count
           FROM tickets WHERE created_at >= NOW() - INTERVAL '30 days'
           GROUP BY EXTRACT(ISODOW FROM created_at), EXTRACT(HOUR FROM created_at)
           ORDER BY day, hour`),
    query(`SELECT c.id, c.sector, c.name, c.is_active,
                  COUNT(t.id) FILTER (WHERE t.status IN ('WAITING','CALLED','SERVING'))::int AS active_tokens,
                  COUNT(t.id) FILTER (WHERE t.status='SERVING')::int AS serving_tokens,
                  COUNT(t.id) FILTER (WHERE t.status='WAITING')::int AS waiting_tokens
           FROM counters c LEFT JOIN tickets t ON t.counter_id=c.id
           GROUP BY c.id, c.sector, c.name, c.is_active ORDER BY c.sector, c.name`)
  ]);

  const peakBySector = [];
  for (const sector of SECTORS) {
    const peak = peakHours.rows.find(row => row.sector === sector);
    peakBySector.push(peak || { sector, hour: null, count: 0 });
  }

  res.json({
    summary: {
      ...summary.rows[0],
      active_counters: counters.rows[0]?.active_counters || 0,
      total_counters: counters.rows[0]?.total_counters || 0,
      registered_customers: usersCount.rows[0]?.customers || 0
    },
    bySector: bySector.rows,
    hourly: hourly.rows,
    recent: recent.rows,
    feedback: feedback.rows[0],
    peakBySector,
    serviceBreakdown: serviceBreakdown.rows,
    heatmap: heatmap.rows,
    counterActivity: counterActivity.rows
  });
}));

app.use((err, _req, res, _next) => {
  console.error(err.message || err);
  res.status(500).json({ error: err.message || 'Server error' });
});

const port = process.env.PORT || 4000;

ensureSchema()
  .then(() => console.log('PostgreSQL schema verified (non-destructive).'))
  .catch(err => console.error('Schema check skipped/failed:', err.message));

server.listen(port, () => console.log(`SmartQueue AI API running at http://localhost:${port}`));
