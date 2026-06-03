// SQL schema for the prototype. Idempotent — used by seed/seed.ts.

export const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id            TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL,
  job_title     TEXT NOT NULL,
  directorate   TEXT NOT NULL,
  manager_id    TEXT REFERENCES users(id),
  is_admin      INTEGER NOT NULL DEFAULT 0,
  avatar_seed   TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_users_manager_id ON users(manager_id);

CREATE TABLE IF NOT EXISTS listings (
  id              TEXT PRIMARY KEY,
  requester_id    TEXT NOT NULL REFERENCES users(id),
  title           TEXT NOT NULL,
  description     TEXT NOT NULL,
  location        TEXT NOT NULL,
  postcode        TEXT,
  date            TEXT NOT NULL,
  helpers_needed  INTEGER NOT NULL,
  duration_hours  REAL NOT NULL,
  category        TEXT NOT NULL,
  photo_url       TEXT,
  status          TEXT NOT NULL DEFAULT 'Open',
  created_at      TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_listings_status ON listings(status);
CREATE INDEX IF NOT EXISTS idx_listings_date ON listings(date);

CREATE TABLE IF NOT EXISTS offers (
  id                       TEXT PRIMARY KEY,
  listing_id               TEXT NOT NULL REFERENCES listings(id),
  helper_id                TEXT NOT NULL REFERENCES users(id),
  status                   TEXT NOT NULL DEFAULT 'pending_requester',
  hours                    REAL NOT NULL,
  created_at               TEXT NOT NULL,
  decided_at               TEXT,
  helper_confirmed_at      TEXT,
  requester_confirmed_at   TEXT
);

CREATE INDEX IF NOT EXISTS idx_offers_listing ON offers(listing_id);
CREATE INDEX IF NOT EXISTS idx_offers_helper ON offers(helper_id);
CREATE INDEX IF NOT EXISTS idx_offers_status ON offers(status);

CREATE TABLE IF NOT EXISTS approvals (
  id            TEXT PRIMARY KEY,
  offer_id      TEXT NOT NULL REFERENCES offers(id),
  manager_id    TEXT NOT NULL REFERENCES users(id),
  status        TEXT NOT NULL DEFAULT 'pending',
  requested_at  TEXT NOT NULL,
  decided_at    TEXT,
  notes         TEXT
);

CREATE INDEX IF NOT EXISTS idx_approvals_manager ON approvals(manager_id);
CREATE INDEX IF NOT EXISTS idx_approvals_status ON approvals(status);

CREATE TABLE IF NOT EXISTS notifications (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users(id),
  kind        TEXT NOT NULL,
  payload     TEXT NOT NULL,
  read        INTEGER NOT NULL DEFAULT 0,
  created_at  TEXT NOT NULL,
  link        TEXT
);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(read);
`;
