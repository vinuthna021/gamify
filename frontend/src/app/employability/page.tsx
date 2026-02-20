'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Nav } from '@/components/Nav';
import { auth, employability } from '@/lib/api';

export default function EmployabilityPage() {
  const [user, setUser] = useState<Record<string, unknown> | null>(null);
  const [career, setCareer] = useState<{ score: number; level: string; breakdown: Record<string, number>; metSkills: number; totalSkills: number } | null>(null);
  const [resume, setResume] = useState<{ summary: string; skills: Array<{ name: string; level: string }>; highlights: string[] } | null>(null);
  const [gap, setGap] = useState<{ gap: Array<{ skill: string; currentScore: number; status: string }>; needsWork: string[] } | null>(null);
  const [matches, setMatches] = useState<{ matches: Array<{ title: string; matchScore: number; matched: boolean }> } | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.replace('/login');
      return;
    }
    auth.me().then(setUser).catch(() => router.replace('/login'));
    Promise.all([
      employability.careerScore().then(setCareer).catch(() => setCareer(null)),
      employability.resumeSummary().then(setResume).catch(() => setResume(null)),
      employability.skillGap().then(setGap).catch(() => setGap(null)),
      employability.internshipMatch().then(setMatches).catch(() => setMatches(null)),
    ]).finally(() => setLoading(false));
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen">
        <Nav user={null} />
        <main className="max-w-5xl mx-auto px-4 py-12 text-zinc-400">Loading...</main>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Nav user={user ? { name: user.name as string, role: user.role as string, xp: user.xp as number, level: user.level as number } : null} />
      <main className="max-w-5xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-white mb-2">Employability</h1>
        <p className="text-zinc-400 mb-6">Career readiness, skill gap, resume summary & internship match</p>

        {career && (
          <div className="rounded-xl bg-zinc-800/50 border border-zinc-700 p-6 mb-6">
            <h2 className="font-semibold text-white mb-3">Career Readiness Score</h2>
            <div className="flex items-center gap-4 mb-4">
              <div className="w-24 h-24 rounded-full border-4 border-purple-500 flex items-center justify-center text-2xl font-bold text-purple-400">{career.score}</div>
              <div>
                <p className="text-zinc-300">Level: <span className="text-purple-400">{career.level}</span></p>
                <p className="text-zinc-500 text-sm">Skills met: {career.metSkills} / {career.totalSkills}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-sm">
              {Object.entries(career.breakdown || {}).map(([k, v]) => (
                <div key={k} className="rounded bg-zinc-900 px-2 py-1">
                  <span className="text-zinc-500">{k.replace(/([A-Z])/g, ' $1').trim()}</span>
                  <span className="text-white ml-1">{v}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {resume && (
          <div className="rounded-xl bg-zinc-800/50 border border-zinc-700 p-6 mb-6">
            <h2 className="font-semibold text-white mb-3">Resume-Ready Summary</h2>
            <p className="text-zinc-300 text-sm mb-3">{resume.summary}</p>
            <div className="flex flex-wrap gap-2 mb-2">
              {resume.skills.slice(0, 10).map((s) => (
                <span key={s.name} className="px-2 py-1 rounded bg-purple-900/50 text-xs text-purple-300">{s.name} ({s.level})</span>
              ))}
            </div>
            {resume.highlights.length > 0 && (
              <p className="text-zinc-500 text-xs">Highlights: {resume.highlights.join(' · ')}</p>
            )}
          </div>
        )}

        {gap && (
          <div className="rounded-xl bg-zinc-800/50 border border-zinc-700 p-6 mb-6">
            <h2 className="font-semibold text-white mb-3">Skill Gap (needs work)</h2>
            <div className="flex flex-wrap gap-2">
              {(gap.needsWork || []).slice(0, 12).map((s) => (
                <span key={s} className="px-2 py-1 rounded bg-amber-900/50 text-xs text-amber-300">{s}</span>
              ))}
              {(!gap.needsWork || gap.needsWork.length === 0) && <span className="text-zinc-500">None — keep practicing!</span>}
            </div>
          </div>
        )}

        {matches && matches.matches?.length > 0 && (
          <div className="rounded-xl bg-zinc-800/50 border border-zinc-700 p-6">
            <h2 className="font-semibold text-white mb-3">Internship Match</h2>
            <ul className="space-y-2">
              {matches.matches.slice(0, 5).map((m, i) => (
                <li key={i} className="flex justify-between items-center">
                  <span className="text-zinc-300">{m.title}</span>
                  <span className={m.matched ? 'text-green-400' : 'text-zinc-500'}>{m.matchScore}% {m.matched ? '✓' : ''}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </main>
    </div>
  );
}
