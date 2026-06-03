import 'server-only';
import { getDb } from './db';
import { getSessionUserId } from './session';
import type { User } from './types';

export function getUser(userId: string): User | null {
  const row = getDb().prepare('SELECT * FROM users WHERE id = ?').get(userId) as User | undefined;
  return row ?? null;
}

export function getCurrentUser(): User | null {
  const id = getSessionUserId();
  if (!id) return null;
  return getUser(id);
}

export function listUsers(): User[] {
  return getDb().prepare('SELECT * FROM users ORDER BY directorate, name').all() as User[];
}

// Anyone who appears as someone else's manager is a "line manager".
export function isLineManager(userId: string): boolean {
  const row = getDb()
    .prepare('SELECT COUNT(*) AS c FROM users WHERE manager_id = ?')
    .get(userId) as { c: number };
  return row.c > 0;
}

export function getDirectReports(managerId: string): User[] {
  return getDb()
    .prepare('SELECT * FROM users WHERE manager_id = ? ORDER BY name')
    .all(managerId) as User[];
}
