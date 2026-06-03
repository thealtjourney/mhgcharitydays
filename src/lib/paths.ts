import path from 'node:path';

// On Vercel the project filesystem is read-only; only /tmp is writable (and
// ephemeral). For this demo prototype we run the SQLite database and any
// uploaded photos out of /tmp so the interactive flows work in a deployed
// session. Locally we use the project directory as before.
export const IS_SERVERLESS = !!process.env.VERCEL;

// Writable location for the live SQLite file.
export const RUNTIME_DB_PATH = IS_SERVERLESS
  ? '/tmp/data.db'
  : path.join(process.cwd(), 'data.db');

// A seeded, read-only snapshot committed to the repo. On Vercel it is copied
// into /tmp on first access so the demo opens with realistic data.
export const SNAPSHOT_DB_PATH = path.join(process.cwd(), 'seed', 'snapshot.db');

// Writable location for uploaded photos.
export const UPLOADS_DIR = IS_SERVERLESS
  ? '/tmp/uploads'
  : path.join(process.cwd(), 'uploads');
