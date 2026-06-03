import Database from 'better-sqlite3';
import fs from 'node:fs';
import { IS_SERVERLESS, RUNTIME_DB_PATH, SNAPSHOT_DB_PATH } from './paths';

// Single global DB connection. Locally the file is created by the seed script.
// On Vercel (read-only FS) we run from a writable /tmp copy seeded from the
// committed snapshot — see src/lib/paths.ts.

const DB_PATH = RUNTIME_DB_PATH;

declare global {
  // eslint-disable-next-line no-var
  var __mereside_db: Database.Database | undefined;
}

function open(): Database.Database {
  const db = new Database(DB_PATH);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  return db;
}

// On serverless, copy the seeded snapshot into the writable runtime path on
// cold start. Each instance gets its own ephemeral copy; demo data resets
// whenever a fresh instance spins up. That's intentional for this prototype.
function ensureRuntimeDb(): void {
  if (IS_SERVERLESS && !fs.existsSync(DB_PATH)) {
    fs.copyFileSync(SNAPSHOT_DB_PATH, DB_PATH);
  }
}

export function getDb(): Database.Database {
  if (!global.__mereside_db) {
    ensureRuntimeDb();
    if (!fs.existsSync(DB_PATH)) {
      // Helpful error for the rare case someone runs the app without seeding first.
      throw new Error(
        `data.db not found at ${DB_PATH}. Run \`npm run seed\` first (it normally runs automatically via predev).`
      );
    }
    global.__mereside_db = open();
  }
  return global.__mereside_db;
}

// Used only by the seed script.
export function openFresh(): Database.Database {
  return open();
}

export const DB_FILE = DB_PATH;
