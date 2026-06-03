// Cookie-based dummy session. The cookie holds the user id verbatim.
// No signing, no hashing, no tokens — this is a prototype.

import { cookies } from 'next/headers';

const COOKIE = 'mereside_user';

export function getSessionUserId(): string | null {
  return cookies().get(COOKIE)?.value ?? null;
}

export function setSessionUserId(userId: string) {
  cookies().set(COOKIE, userId, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });
}

export function clearSession() {
  cookies().delete(COOKIE);
}
