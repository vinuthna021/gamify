'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Nav } from '@/components/Nav';
import { XPBar } from '@/components/XPBar';
import { Badges } from '@/components/Badges';
import { auth, intelligence, analytics } from '@/lib/api';

export default function DashboardPage() {
  const [user, setUser] = useState<Record<string, unknown> | null>(null);
  const [rec, setRec] = useState<{ recommended: Array<Record<string, unknown>> }>({ recommended: [] });
  const [lb, setLb] = useState<{ leaderboard: Array<{ rank: number; name: string; xp: number; level: number }> }>({ leaderboard: [] });
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.replace('/login');
      return;
    }
    Promise.all([
      auth.me().then(setUser).catch(() => router.replace('/login')),
      intelligence.recommend().then(setRec).catch(() => setRec({ recommended: [] })),
      analytics.leaderboard().then(setLb).catch(() => setLb({ leaderboard: [] })),
    ]).finally(() => setLoading(false));
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen">
        <Nav user={null} />
        <main className="max-w-5xl mx-auto px-4 py-12 text-center text-zinc-400">Loading...</main>
      </div>
    );
  }

  const xp = (user?.xp as number) ?? 0;
  const level = (user?.level as number) ?? 1;
  const xpToNext = 100 + (level - 1) * 50;

  return (
    <div className="min-h-screen">
      <Nav user={user ? { name: user.name as string, role: user.role as string, xp, level } : null} />
      <main className="max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-white mb-2">Welcome, {user?.name ?? 'Student'}!</h1>
        <p className="text-zinc-400 mb-6">Your learning hub</p>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2">
            <XPBar current={xp % xpToNext} level={level} xpToNext={xpToNext} />
          </div>
          <div className="rounded-xl bg-dark-card border border-dark-border p-4">
            <h3 className="text-sm font-medium text-zinc-400 mb-2">Streak</h3>
            <p className="text-2xl font-bold text-amber-500">{(user?.streak as number) ?? 0} days</p>
          </div>
        </div>

        <div className="rounded-xl bg-dark-card border border-dark-border p-4 mb-8">
          <h3 className="font-semibold text-white mb-3">Badges</h3>
          <Badges badges={(user?.badges as string[]) || []} />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="rounded-xl bg-dark-card border border-dark-border p-4">
            <h3 className="font-semibold text-white mb-3">Recommended for you</h3>
            <ul className="space-y-2">
              {(rec.recommended || []).slice(0, 5).map((g: Record<string, unknown>) => (
                <li key={String(g.gameId)}>
                  <Link href={`/games/${g.gameId}`} className="text-purple-400 hover:underline">
                    {String(g.title ?? g.gameId)}
                  </Link>
                  <span className="text-zinc-500 text-sm ml-2">{String(g.difficulty ?? '')}</span>
                </li>
              ))}
              {(!rec.recommended || rec.recommended.length === 0) && (
                <li className="text-zinc-500">Play games to get recommendations.</li>
              )}
            </ul>
          </div>
          <div className="rounded-xl bg-dark-card border border-dark-border p-4">
            <h3 className="font-semibold text-white mb-3">Leaderboard (Top 5)</h3>
            <ul className="space-y-2">
              {(lb.leaderboard || []).slice(0, 5).map((u) => (
                <li key={u.rank} className="flex justify-between">
                  <span className="text-zinc-300">#{u.rank} {u.name}</span>
                  <span className="text-purple-400">{u.xp} XP · Lv.{u.level}</span>
                </li>
              ))}
              {(!lb.leaderboard || lb.leaderboard.length === 0) && (
                <li className="text-zinc-500">No data yet.</li>
              )}
            </ul>
          </div>
        </div>

        <div className="flex gap-4">
          <Link href="/games" className="px-4 py-2 rounded-lg bg-purple-600 text-white font-medium hover:bg-purple-700">
            Browse Games
          </Link>
          <Link href="/employability" className="px-4 py-2 rounded-lg border border-zinc-600 text-zinc-300 hover:bg-zinc-800">
            Employability
          </Link>
        </div>
      </main>
    </div>
  );
}
