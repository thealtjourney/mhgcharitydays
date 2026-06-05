import Link from 'next/link';
import { getCurrentUser, isLineManager } from '@/lib/auth';
import { unreadCount, userNotifications } from '@/lib/queries';
import { NotificationBell } from './notification-bell';
import { UserMenu } from './user-menu';
import { NavLink } from './nav-link';
import { Wordmark } from './wordmark';

export function AppHeader() {
  const user = getCurrentUser();
  if (!user) return null;

  const manager = isLineManager(user.id);
  const admin = user.is_admin === 1;
  const role = admin ? 'Admin' : manager ? 'Line manager' : 'Staff';
  const notifications = userNotifications(user.id, 12);
  const unread = unreadCount(user.id);

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/75 backdrop-blur-md">
      <div className="container flex h-16 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2">
          <Wordmark />
        </Link>
        <nav className="hidden items-center gap-1 md:flex">
          <NavLink href="/">Home</NavLink>
          <NavLink href="/listings">Browse</NavLink>
          <NavLink href="/dashboard">Dashboard</NavLink>
          <NavLink href="/ideas">Ideas</NavLink>
          {manager && <NavLink href="/approvals">Approvals</NavLink>}
          {admin && <NavLink href="/admin">Admin</NavLink>}
        </nav>
        <div className="flex items-center gap-2">
          <NotificationBell notifications={notifications} unread={unread} />
          <UserMenu user={user} role={role} />
        </div>
      </div>
    </header>
  );
}
