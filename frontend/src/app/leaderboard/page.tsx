'use client';

import { useEffect, useState } from 'react';
import { Nav } from '@/components/Nav';
import { auth, analytics } from '@/lib/api';

export default function LeaderboardPage() {
  const [user, setUser] = useState<Record<string, unknown> | null>(null);
  const [data, setData] = useState<{ leaderboard: Array<{ rank: number; name: string; xp: number; level: number; streak: number; badgesCount?: number }> }>({ leaderboard: [] });

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) auth.me().then(setUser).catch(() => setUser(null));
    analytics.leaderboard().then(setData).catch(() => setData({ leaderboard: [] }));
  }, []);

  return (
    <div className="min-h-screen">
      <Nav user={user ? { name: user.name as string, role: user.role as string, xp: user.xp as number, level: user.level as number } : null} />
      <main className="max-w-3xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-white mb-2">Leaderboard</h1>
        <p className="text-zinc-400 mb-6">Top players by XP</p>

        <div className="rounded-xl bg-zinc-800/50 border border-zinc-700 overflow-hidden">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-zinc-700 text-zinc-400 text-sm">
                <th className="p-3">Rank</th>
                <th className="p-3">Name</th>
                <th className="p-3">Level</th>
                <th className="p-3">XP</th>
                <th className="p-3">Streak</th>
              </tr>
            </thead>
            <tbody>
              {data.leaderboard.map((u) => (
                <tr key={u.rank} className="border-b border-zinc-700/50 hover:bg-zinc-800/50">
                  <td className="p-3 font-medium text-purple-400">#{u.rank}</td>
                  <td className="p-3 text-white">{u.name}</td>
                  <td className="p-3 text-zinc-300">{u.level}</td>
                  <td className="p-3 text-amber-500">{u.xp}</td>
                  <td className="p-3 text-zinc-400">{u.streak} days</td>
                </tr>
              ))}
            </tbody>
          </table>
          {data.leaderboard.length === 0 && (
            <p className="p-6 text-zinc-500 text-center">No entries yet. Play games to appear here!</p>
          )}
        </div>
      </main>
    </div>
  );
}
