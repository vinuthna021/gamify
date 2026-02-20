'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Nav } from '@/components/Nav';
import { auth, games } from '@/lib/api';

type Game = {
  gameId: string;
  title: string;
  gameType: string;
  content?: { questions?: Array<{ question: string; options?: string[]; correctAnswer?: unknown }>; steps?: Array<{ prompt: string; choices?: string[] }> };
  timeLimitSeconds?: number;
  maxScore?: number;
};

export default function GamePlayPage() {
  const params = useParams();
  const router = useRouter();
  const gameId = params.gameId as string;
  const [game, setGame] = useState<Game | null>(null);
  const [user, setUser] = useState<Record<string, unknown> | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [startTime] = useState(Date.now());
  const [submitted, setSubmitted] = useState<{ score: number; maxScore: number; xpGained?: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.replace('/login');
      return;
    }
    auth.me().then(setUser).catch(() => router.replace('/login'));
    games.get(gameId).then(setGame).catch(() => setGame(null)).finally(() => setLoading(false));
  }, [gameId, router]);

  const questions = game?.content?.questions ?? game?.content?.steps ?? [];
  const isQuiz = (game?.gameType || game?.content?.questions) ? true : false;

  const handleSubmit = async () => {
    if (!game) return;
    setSubmitting(true);
    try {
      const timeSpentSeconds = Math.round((Date.now() - startTime) / 1000);
      const answerList = questions.map((_, i) => answers[i] ?? '');
      const result = await games.submit({
        gameId: game.gameId,
        gameType: game.gameType || 'quiz',
        answers: answerList,
        timeSpentSeconds,
      });
      setSubmitted({
        score: (result.score as number) ?? 0,
        maxScore: (result.maxScore as number) ?? 100,
        xpGained: result.xpGained as number | undefined,
      });
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Submit failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !game) {
    return (
      <div className="min-h-screen">
        <Nav user={null} />
        <main className="max-w-3xl mx-auto px-4 py-12 text-zinc-400">Loading game...</main>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="min-h-screen">
        <Nav user={user ? { name: user.name as string, role: user.role as string, xp: user.xp as number, level: user.level as number } : null} />
        <main className="max-w-md mx-auto px-4 py-12 text-center">
          <h2 className="text-2xl font-bold text-white mb-4">Result</h2>
          <p className="text-4xl font-bold text-purple-400 mb-2">{submitted.score} / {submitted.maxScore}</p>
          {submitted.xpGained != null && <p className="text-amber-500">+{submitted.xpGained} XP</p>}
          <div className="mt-6 flex gap-4 justify-center">
            <Link href="/games" className="px-4 py-2 rounded-lg bg-purple-600 text-white">More Games</Link>
            <Link href="/dashboard" className="px-4 py-2 rounded-lg border border-zinc-600 text-zinc-300">Dashboard</Link>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Nav user={user ? { name: user.name as string, role: user.role as string, xp: user.xp as number, level: user.level as number } : null} />
      <main className="max-w-3xl mx-auto px-4 py-8">
        <Link href="/games" className="text-zinc-400 hover:text-white text-sm mb-4 inline-block">← Back to games</Link>
        <h1 className="text-2xl font-bold text-white mb-2">{game.title}</h1>
        <p className="text-zinc-400 text-sm mb-6">{game.gameType} · {game.difficulty ?? 'medium'}</p>

        <div className="space-y-6">
          {questions.map((q, i) => (
            <div key={i} className="p-4 rounded-xl bg-zinc-800/50 border border-zinc-700">
              <p className="text-white font-medium mb-3">{(q as { question?: string; prompt?: string }).question ?? (q as { prompt?: string }).prompt ?? `Q${i + 1}`}</p>
              {(q as { options?: string[] }).options ? (
                <div className="space-y-2">
                  {(q as { options: string[] }).options!.map((opt, j) => (
                    <label key={j} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name={`q-${i}`}
                        value={opt}
                        checked={answers[i] === opt}
                        onChange={() => setAnswers((a) => ({ ...a, [i]: opt }))}
                        className="text-purple-600"
                      />
                      <span className="text-zinc-300">{opt}</span>
                    </label>
                  ))}
                </div>
              ) : (q as { choices?: string[] }).choices ? (
                <div className="space-y-2">
                  {(q as { choices: string[] }).choices!.map((opt, j) => (
                    <label key={j} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name={`q-${i}`}
                        value={opt}
                        checked={answers[i] === opt}
                        onChange={() => setAnswers((a) => ({ ...a, [i]: opt }))}
                        className="text-purple-600"
                      />
                      <span className="text-zinc-300">{opt}</span>
                    </label>
                  ))}
                </div>
              ) : (
                <input
                  type="text"
                  placeholder="Your answer"
                  value={answers[i] ?? ''}
                  onChange={(e) => setAnswers((a) => ({ ...a, [i]: e.target.value }))}
                  className="w-full px-3 py-2 rounded-lg bg-zinc-900 border border-zinc-600 text-white"
                />
              )}
            </div>
          ))}
        </div>

        <div className="mt-8 flex justify-between items-center">
          <span className="text-zinc-500 text-sm">Time: {Math.round((Date.now() - startTime) / 1000)}s</span>
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="px-6 py-2 rounded-lg bg-purple-600 text-white font-medium disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Submit'}
          </button>
        </div>
      </main>
    </div>
  );
}
