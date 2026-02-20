'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

export function Nav({ user }: { user: { name?: string; role?: string; xp?: number; level?: number } | null }) {
  const pathname = usePathname();
  const router = useRouter();

  const logout = () => {
    localStorage.removeItem('token');
    router.push('/');
    router.refresh();
  };

  const links = [
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/games', label: 'Games' },
    { href: '/employability', label: 'Employability' },
    { href: '/analytics', label: 'Analytics' },
    { href: '/leaderboard', label: 'Leaderboard' },
  ];
  if (user?.role === 'admin') links.push({ href: '/admin', label: 'Admin' });

  return (
    <nav className="sticky top-0 z-50 border-b border-dark-border bg-dark-bg/95 backdrop-blur">
      <div className="max-w-6xl mx-auto px-4 flex items-center justify-between h-14">
        <Link href="/" className="font-bold text-xl text-dark-accent">Gamify Learning</Link>
        <div className="flex items-center gap-6">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={pathname === l.href ? 'text-dark-accent font-medium' : 'text-zinc-400 hover:text-white'}
            >
              {l.label}
            </Link>
          ))}
          {user ? (
            <>
              <span className="text-zinc-400 text-sm">Lv.{user.level ?? 1} · {user.xp ?? 0} XP</span>
              <button onClick={logout} className="text-zinc-400 hover:text-white text-sm">Logout</button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-zinc-400 hover:text-white">Login</Link>
              <Link href="/register" className="bg-dark-accent px-3 py-1.5 rounded-lg text-white text-sm font-medium">Register</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
