CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY,
  contact_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  event_date TEXT NOT NULL,
  city TEXT NOT NULL,
  venue TEXT,
  crowd_size INTEGER,
  set_length_minutes INTEGER,
  budget_kes INTEGER,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','quoted','deposit-paid','confirmed','done','cancelled')),
  fee_kes INTEGER,
  deposit_kes INTEGER,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_bookings_event_date ON bookings(event_date);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(status);
