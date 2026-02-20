'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Nav } from '@/components/Nav';
import { auth, analytics } from '@/lib/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function AdminPage() {
  const [user, setUser] = useState<Record<string, unknown> | null>(null);
  const [data, setData] = useState<{
    totalUsers?: number;
    totalSessions?: number;
    byRole?: Record<string, number>;
    skillHeatmap?: Array<{ tag: string; count: number }>;
    gamePopularity?: Array<{ gameId: string; count: number }>;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.replace('/login');
      return;
    }
    auth.me().then((u) => {
      setUser(u);
      if ((u as { role?: string }).role !== 'admin') router.replace('/dashboard');
    }).catch(() => router.replace('/login'));
    analytics.admin().then(setData).catch(() => setData(null)).finally(() => setLoading(false));
  }, [router]);

  if (user && (user as { role?: string }).role !== 'admin') return null;
  if (loading) {
    return (
      <div className="min-h-screen">
        <Nav user={null} />
        <main className="max-w-5xl mx-auto px-4 py-12 text-zinc-400">Loading...</main>
      </div>
    );
  }

  const heatmap = data?.skillHeatmap ?? [];
  const popularity = data?.gamePopularity ?? [];
  const byRole = data?.byRole ?? {};

  return (
    <div className="min-h-screen">
      <Nav user={user ? { name: user.name as string, role: user.role as string, xp: user.xp as number, level: user.level as number } : null} />
      <main className="max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-white mb-2">Admin Analytics</h1>
        <p className="text-zinc-400 mb-6">Platform overview</p>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="rounded-xl bg-zinc-800/50 border border-zinc-700 p-4">
            <p className="text-zinc-500 text-sm">Total Users</p>
            <p className="text-2xl font-bold text-white">{data?.totalUsers ?? 0}</p>
          </div>
          <div className="rounded-xl bg-zinc-800/50 border border-zinc-700 p-4">
            <p className="text-zinc-500 text-sm">Total Sessions</p>
            <p className="text-2xl font-bold text-purple-400">{data?.totalSessions ?? 0}</p>
          </div>
          <div className="rounded-xl bg-zinc-800/50 border border-zinc-700 p-4">
            <p className="text-zinc-500 text-sm">By Role</p>
            <p className="text-sm text-zinc-300 mt-1">{Object.entries(byRole).map(([r, c]) => `${r}: ${c}`).join(', ')}</p>
          </div>
          <div className="rounded-xl bg-zinc-800/50 border border-zinc-700 p-4">
            <p className="text-zinc-500 text-sm">Games Played</p>
            <p className="text-2xl font-bold text-amber-500">{popularity.length}</p>
          </div>
        </div>

        {heatmap.length > 0 && (
          <div className="rounded-xl bg-zinc-800/50 border border-zinc-700 p-4 mb-6">
            <h2 className="font-semibold text-white mb-4">Skill Heatmap (engagement)</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={heatmap.slice(0, 15)} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                  <XAxis dataKey="tag" tick={{ fill: '#a1a1aa', fontSize: 10 }} />
                  <YAxis tick={{ fill: '#a1a1aa' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#27272a', border: '1px solid #3f3f46' }} />
                  <Bar dataKey="count" fill="#7c3aed" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {popularity.length > 0 && (
          <div className="rounded-xl bg-zinc-800/50 border border-zinc-700 p-4">
            <h2 className="font-semibold text-white mb-4">Game Popularity</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={popularity.slice(0, 10)} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                  <XAxis dataKey="gameId" tick={{ fill: '#a1a1aa', fontSize: 10 }} />
                  <YAxis tick={{ fill: '#a1a1aa' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#27272a', border: '1px solid #3f3f46' }} />
                  <Bar dataKey="count" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {(!data?.totalUsers && data?.totalUsers !== 0) && (
          <p className="text-zinc-500 text-center py-8">No admin data yet.</p>
        )}
      </main>
    </div>
  );
}
