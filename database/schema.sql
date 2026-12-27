-- SmartQueue AI PostgreSQL schema
CREATE TABLE IF NOT EXISTS counters (
  id SERIAL PRIMARY KEY,
  sector VARCHAR(30) NOT NULL CHECK (sector IN ('HOSPITAL','BANK','MALL')),
  name VARCHAR(80) NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(sector, name)
);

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
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  called_at TIMESTAMPTZ,
  started_at TIMESTAMPTZ,
  completed_at TIMESTAMPTZ,
  missed_at TIMESTAMPTZ,
  service_minutes INTEGER
);
CREATE INDEX IF NOT EXISTS idx_tickets_queue ON tickets(sector, status, created_at);
CREATE INDEX IF NOT EXISTS idx_tickets_created ON tickets(created_at DESC);

INSERT INTO counters(sector,name) VALUES
 ('HOSPITAL','Counter 1'),('HOSPITAL','Counter 2'),
 ('BANK','Counter 1'),('BANK','Counter 2'),
 ('MALL','Counter 1'),('MALL','Counter 2')
ON CONFLICT (sector,name) DO NOTHING;
