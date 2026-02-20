'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Nav } from '@/components/Nav';
import { auth, analytics } from '@/lib/api';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function AnalyticsPage() {
  const [user, setUser] = useState<Record<string, unknown> | null>(null);
  const [data, setData] = useState<{
    user?: Record<string, unknown>;
    totalSessions?: number;
    byGame?: Array<{ gameId: string; attempts: number; avgScore: number }>;
    bySkill?: Array<{ tag: string; attempts: number; avgScore: number }>;
    scoreTrend?: Array<{ date: string; score: number; maxScore: number }>;
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.replace('/login');
      return;
    }
    auth.me().then(setUser).catch(() => router.replace('/login'));
    analytics.student().then(setData).catch(() => setData(null)).finally(() => setLoading(false));
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen">
        <Nav user={null} />
        <main className="max-w-5xl mx-auto px-4 py-12 text-zinc-400">Loading...</main>
      </div>
    );
  }

  const bySkill = data?.bySkill ?? [];
  const scoreTrend = data?.scoreTrend ?? [];

  return (
    <div className="min-h-screen">
      <Nav user={user ? { name: user.name as string, role: user.role as string, xp: user.xp as number, level: user.level as number } : null} />
      <main className="max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-white mb-2">Your Analytics</h1>
        <p className="text-zinc-400 mb-6">Sessions, skill heatmap & score trends</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="rounded-xl bg-zinc-800/50 border border-zinc-700 p-4">
            <p className="text-zinc-500 text-sm">Total Sessions</p>
            <p className="text-2xl font-bold text-white">{data?.totalSessions ?? 0}</p>
          </div>
          <div className="rounded-xl bg-zinc-800/50 border border-zinc-700 p-4">
            <p className="text-zinc-500 text-sm">Games Played</p>
            <p className="text-2xl font-bold text-purple-400">{(data?.byGame ?? []).length}</p>
          </div>
          <div className="rounded-xl bg-zinc-800/50 border border-zinc-700 p-4">
            <p className="text-zinc-500 text-sm">Skills Tracked</p>
            <p className="text-2xl font-bold text-amber-500">{bySkill.length}</p>
          </div>
        </div>

        {bySkill.length > 0 && (
          <div className="rounded-xl bg-zinc-800/50 border border-zinc-700 p-4 mb-6">
            <h2 className="font-semibold text-white mb-4">Skill Heatmap (avg score)</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={bySkill.slice(0, 12)} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                  <XAxis dataKey="tag" tick={{ fill: '#a1a1aa', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#a1a1aa' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#27272a', border: '1px solid #3f3f46' }} />
                  <Bar dataKey="avgScore" fill="#7c3aed" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {scoreTrend.length > 0 && (
          <div className="rounded-xl bg-zinc-800/50 border border-zinc-700 p-4">
            <h2 className="font-semibold text-white mb-4">Score Trend (last sessions)</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={scoreTrend} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
                  <XAxis dataKey="date" tick={{ fill: '#a1a1aa', fontSize: 10 }} />
                  <YAxis tick={{ fill: '#a1a1aa' }} />
                  <Tooltip contentStyle={{ backgroundColor: '#27272a', border: '1px solid #3f3f46' }} />
                  <Bar dataKey="score" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Score" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {(!data?.totalSessions || data.totalSessions === 0) && (
          <p className="text-zinc-500 text-center py-8">Play games to see your analytics.</p>
        )}
      </main>
    </div>
  );
}
