-- Additive queue analytics and missed-token support. Existing records are preserved.
ALTER TABLE tickets ADD COLUMN IF NOT EXISTS missed_at TIMESTAMPTZ;
ALTER TABLE tickets DROP CONSTRAINT IF EXISTS tickets_status_check;
ALTER TABLE tickets ADD CONSTRAINT tickets_status_check
  CHECK (status IN ('WAITING','CALLED','SERVING','COMPLETED','CANCELLED','MISSED'));

CREATE INDEX IF NOT EXISTS idx_tickets_service_created
  ON tickets(sector, service_name, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_tickets_missed
  ON tickets(missed_at DESC) WHERE status = 'MISSED';
