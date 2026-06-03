import 'server-only';
import { nanoid } from 'nanoid';
import { getDb } from './db';
import type { NotificationKind } from './types';

export function notify(opts: {
  userId: string;
  kind: NotificationKind;
  payload: Record<string, unknown>;
  link?: string | null;
  createdAt?: string;
}) {
  const id = nanoid(10);
  getDb()
    .prepare(
      `INSERT INTO notifications (id, user_id, kind, payload, read, created_at, link)
       VALUES (?, ?, ?, ?, 0, ?, ?)`
    )
    .run(
      id,
      opts.userId,
      opts.kind,
      JSON.stringify(opts.payload),
      opts.createdAt ?? new Date().toISOString(),
      opts.link ?? null
    );
  return id;
}
