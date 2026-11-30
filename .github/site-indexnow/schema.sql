CREATE TABLE IF NOT EXISTS indexnow_sites (
  id TEXT PRIMARY KEY,
  state TEXT NOT NULL DEFAULT '{}',
  due INTEGER NOT NULL DEFAULT 0,
  lease TEXT,
  lease_until INTEGER NOT NULL DEFAULT 0,
  last_scan INTEGER,
  last_submit INTEGER,
  last_code INTEGER,
  accepted INTEGER NOT NULL DEFAULT 0,
  failures INTEGER NOT NULL DEFAULT 0,
  last_error TEXT
);
CREATE INDEX IF NOT EXISTS indexnow_due ON indexnow_sites(due,lease_until);
