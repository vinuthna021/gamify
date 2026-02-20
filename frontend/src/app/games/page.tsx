'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Nav } from '@/components/Nav';
import { auth, games } from '@/lib/api';

type Game = { gameId: string; title: string; description?: string; gameType?: string; difficulty?: string; skillTags?: string[] };

export default function GamesPage() {
  const [list, setList] = useState<Game[]>([]);
  const [user, setUser] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      auth.me().then(setUser).catch(() => setUser(null));
    }
    games.list().then(setList).catch(() => setList([])).finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen">
      <Nav user={user ? { name: user.name as string, role: user.role as string, xp: user.xp as number, level: user.level as number } : null} />
      <main className="max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-white mb-2">Games</h1>
        <p className="text-zinc-400 mb-6">Quiz, coding & simulation — play to earn XP and skills.</p>

        {loading ? (
          <p className="text-zinc-400">Loading...</p>
        ) : list.length === 0 ? (
          <p className="text-zinc-500">No games yet. Seed sample data from backend.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {list.map((g) => (
              <Link
                key={g.gameId}
                href={`/games/${g.gameId}`}
                className="block p-4 rounded-xl bg-zinc-800/50 border border-zinc-700 hover:border-purple-500 transition"
              >
                <h3 className="font-semibold text-white">{g.title}</h3>
                <p className="text-zinc-400 text-sm mt-1">{g.description || g.gameType}</p>
                <div className="mt-2 flex gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded bg-zinc-700 text-xs text-zinc-300">{g.gameType ?? 'quiz'}</span>
                  <span className="px-2 py-0.5 rounded bg-zinc-700 text-xs text-zinc-300">{g.difficulty ?? 'medium'}</span>
                  {(g.skillTags || []).slice(0, 2).map((t) => (
                    <span key={t} className="px-2 py-0.5 rounded bg-purple-900/50 text-xs text-purple-300">{t}</span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
