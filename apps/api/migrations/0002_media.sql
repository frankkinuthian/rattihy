CREATE TABLE IF NOT EXISTS media (
  id TEXT PRIMARY KEY,
  gig_id TEXT REFERENCES gigs(id) ON DELETE SET NULL,
  kind TEXT NOT NULL CHECK (kind IN ('photo','clip')),
  r2_key TEXT NOT NULL,
  caption TEXT,
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published','done','cancelled')),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_media_gig ON media(gig_id);
CREATE INDEX IF NOT EXISTS idx_media_status ON media(status);
