
import './env.js';
import pg from 'pg';
import { randomUUID } from 'crypto';
import { hashPassword } from './auth.js';

const { Pool } = pg;

function buildDbConfig() {
  const rawUrl = process.env.DATABASE_URL?.trim();

  if (rawUrl) {
    let parsed;
    try {
      parsed = new URL(rawUrl);
    } catch {
      throw new Error('Invalid DATABASE_URL format in backend/.env.');
    }

    if (!['postgres:', 'postgresql:'].includes(parsed.protocol)) {
      throw new Error('DATABASE_URL must use the postgresql:// scheme.');
    }

    const password = decodeURIComponent(parsed.password || '');
    if (!password || password === 'YOUR_PASSWORD') {
      throw new Error('Database password is missing or still set to placeholder in backend/.env (DATABASE_URL).');
    }

    return { connectionString: rawUrl };
  }

  const host = process.env.PGHOST || process.env.DB_HOST;
  const port = Number(process.env.PGPORT || process.env.DB_PORT || 5432);
  const database = process.env.PGDATABASE || process.env.DB_NAME;
  const user = process.env.PGUSER || process.env.DB_USER;
  const password = process.env.PGPASSWORD ?? process.env.DB_PASSWORD;

  if (host && database && user && typeof password === 'string' && password.length > 0) {
    return { host, port, database, user, password };
  }

  throw new Error(
    'Database configuration missing: create backend/.env with DATABASE_URL=postgresql://<user>:<password>@localhost:5432/smartqueue_ai'
  );
}

let configError = null;
let pool = null;

try {
  const dbConfig = buildDbConfig();
  pool = new Pool(dbConfig);
  pool.on('error', err => console.error('Unexpected PostgreSQL pool error:', err.message));
} catch (err) {
  configError = err;
  console.error('PostgreSQL configuration error:', err.message);
}

export { pool };

export function getPool() {
  if (!pool) {
    throw configError || new Error('PostgreSQL pool is not initialized.');
  }
  return pool;
}

export async function query(text, params) {
  return getPool().query(text, params);
}

// Non-destructive initialization: creates missing tables/columns and demo staff/admin accounts
// without ever dropping tables or deleting existing records.
export async function ensureSchema() {
  const db = getPool();

  await db.query(`
    CREATE TABLE IF NOT EXISTS counters (
      id SERIAL PRIMARY KEY,
      sector VARCHAR(30) NOT NULL CHECK (sector IN ('HOSPITAL','BANK','MALL')),
      name VARCHAR(80) NOT NULL,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      UNIQUE(sector, name)
    );
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY,
      full_name VARCHAR(120) NOT NULL,
      email VARCHAR(160) NOT NULL UNIQUE,
      phone VARCHAR(30),
      password_hash TEXT NOT NULL,
      role VARCHAR(20) NOT NULL DEFAULT 'CUSTOMER' CHECK (role IN ('CUSTOMER','STAFF','ADMIN')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  await db.query(`
    CREATE TABLE IF NOT EXISTS tickets (
      id UUID PRIMARY KEY,
      token_number INTEGER NOT NULL,
      token_code VARCHAR(30) NOT NULL UNIQUE,
      customer_name VARCHAR(120) NOT NULL,
      phone VARCHAR(30),
      sector VARCHAR(30) NOT NULL CHECK (sector IN ('HOSPITAL','BANK','MALL')),
      service_name VARCHAR(100) NOT NULL,
      priority VARCHAR(20) NOT NULL DEFAULT 'NORMAL' CHECK (priority IN ('NORMAL','PRIORITY')),
      status VARCHAR(20) NOT NULL DEFAULT 'WAITING' CHECK (status IN ('WAITING','CALLED','SERVING','COMPLETED','CANCELLED','MISSED')),
      counter_id INTEGER REFERENCES counters(id) ON DELETE SET NULL,
      user_id UUID REFERENCES users(id) ON DELETE SET NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      called_at TIMESTAMPTZ,
      started_at TIMESTAMPTZ,
      completed_at TIMESTAMPTZ,
      missed_at TIMESTAMPTZ,
      service_minutes INTEGER
    );
  `);

  await db.query(`
    ALTER TABLE tickets
    ADD COLUMN IF NOT EXISTS user_id UUID REFERENCES users(id) ON DELETE SET NULL;
  `);

  await db.query(`
    ALTER TABLE tickets
    ADD COLUMN IF NOT EXISTS missed_at TIMESTAMPTZ;
  `);

  // Add the new MISSED state without changing or deleting existing ticket records.
  await db.query(`
    DO $$ BEGIN
      IF EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'tickets_status_check'
          AND conrelid = 'tickets'::regclass
      )
      AND NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'tickets_status_check'
          AND conrelid = 'tickets'::regclass
          AND pg_get_constraintdef(oid) LIKE '%MISSED%'
      ) THEN
        ALTER TABLE tickets DROP CONSTRAINT tickets_status_check;
      END IF;

      IF NOT EXISTS (
        SELECT 1
        FROM pg_constraint
        WHERE conname = 'tickets_status_check'
          AND conrelid = 'tickets'::regclass
      ) THEN
        ALTER TABLE tickets
        ADD CONSTRAINT tickets_status_check
        CHECK (status IN ('WAITING','CALLED','SERVING','COMPLETED','CANCELLED','MISSED'));
      END IF;
    END $$;
  `);

  await db.query(`CREATE INDEX IF NOT EXISTS idx_tickets_queue ON tickets(sector, status, created_at);`);
  await db.query(`CREATE INDEX IF NOT EXISTS idx_tickets_created ON tickets(created_at DESC);`);
  await db.query(`CREATE INDEX IF NOT EXISTS idx_tickets_user ON tickets(user_id);`);
  await db.query(`CREATE INDEX IF NOT EXISTS idx_tickets_service_created ON tickets(sector, service_name, created_at DESC);`);
  await db.query(`CREATE INDEX IF NOT EXISTS idx_tickets_missed ON tickets(missed_at DESC) WHERE status = 'MISSED';`);

  // Add-on features: notifications, customer feedback and appointments.
  // All statements are additive and preserve existing tickets/users/counters.
  await db.query(`
    CREATE TABLE IF NOT EXISTS notifications (
      id UUID PRIMARY KEY,
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      ticket_id UUID REFERENCES tickets(id) ON DELETE SET NULL,
      title VARCHAR(140) NOT NULL,
      message VARCHAR(500) NOT NULL,
      is_read BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_notifications_user_created
    ON notifications(user_id, created_at DESC);

    CREATE TABLE IF NOT EXISTS ticket_feedback (
      id UUID PRIMARY KEY,
      ticket_id UUID NOT NULL UNIQUE REFERENCES tickets(id) ON DELETE CASCADE,
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
      comment VARCHAR(1000),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_feedback_created
    ON ticket_feedback(created_at DESC);

    CREATE TABLE IF NOT EXISTS appointments (
      id UUID PRIMARY KEY,
      user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      customer_name VARCHAR(120) NOT NULL,
      phone VARCHAR(30),
      sector VARCHAR(30) NOT NULL CHECK (sector IN ('HOSPITAL','BANK','MALL')),
      service_name VARCHAR(100) NOT NULL,
      scheduled_at TIMESTAMPTZ NOT NULL,
      status VARCHAR(20) NOT NULL DEFAULT 'BOOKED'
        CHECK (status IN ('BOOKED','CANCELLED','CHECKED_IN')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_appointments_user_date
    ON appointments(user_id, scheduled_at DESC);

    CREATE INDEX IF NOT EXISTS idx_appointments_sector_date
    ON appointments(sector, scheduled_at);
  `);

  // Link an appointment to the token generated during check-in.
  // Existing appointments remain unchanged and receive NULL ticket_id.
  await db.query(`
    ALTER TABLE appointments
    ADD COLUMN IF NOT EXISTS ticket_id UUID
    REFERENCES tickets(id) ON DELETE SET NULL;
  `);

  // Support the appointment lifecycle:
  // BOOKED -> CHECKED_IN -> COMPLETED.
  await db.query(`
    ALTER TABLE appointments
    DROP CONSTRAINT IF EXISTS appointments_status_check;

    ALTER TABLE appointments
    ADD CONSTRAINT appointments_status_check
    CHECK (status IN ('BOOKED', 'CANCELLED', 'CHECKED_IN', 'COMPLETED'));
  `);

  // A ticket can belong to at most one appointment.
  await db.query(`
    CREATE UNIQUE INDEX IF NOT EXISTS idx_appointments_ticket
    ON appointments(ticket_id)
    WHERE ticket_id IS NOT NULL;
  `);

  await db.query(`
    INSERT INTO counters(sector,name) VALUES
      ('HOSPITAL','Counter 1'),('HOSPITAL','Counter 2'),
      ('BANK','Counter 1'),('BANK','Counter 2'),
      ('MALL','Counter 1'),('MALL','Counter 2')
    ON CONFLICT (sector,name) DO NOTHING;
  `);

  // Clearly labelled demonstration Staff and Admin accounts (no sample tickets added).
  const demoAccounts = [
    {
      fullName: 'Demo Staff Operator',
      email: 'staff@smartqueue.demo',
      password: process.env.DEMO_STAFF_PASSWORD || 'Staff@123',
      role: 'STAFF'
    },
    {
      fullName: 'Demo System Admin',
      email: 'admin@smartqueue.demo',
      password: process.env.DEMO_ADMIN_PASSWORD || 'Admin@123',
      role: 'ADMIN'
    }
  ];

  for (const acc of demoAccounts) {
    const exists = await db.query(
      'SELECT id FROM users WHERE email=$1',
      [acc.email]
    );

    if (exists.rowCount === 0) {
      await db.query(
        'INSERT INTO users(id, full_name, email, phone, password_hash, role) VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT (email) DO NOTHING',
        [
          randomUUID(),
          acc.fullName,
          acc.email,
          null,
          hashPassword(acc.password),
          acc.role
        ]
      );
    }
  }
}
