import Link from 'next/link';
import { Nav } from '@/components/Nav';

export default async function Home() {
  return (
    <div className="min-h-screen">
      <Nav user={null} />
      <main className="max-w-4xl mx-auto px-4 py-16 text-center">
        <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
          Gamify Learning, <span className="text-dark-accent">Amplify Employability</span>
        </h1>
        <p className="text-zinc-400 text-lg mb-8 max-w-2xl mx-auto">
          JSON-driven game engine for BTech CS, AIML & Data Science. Play quizzes, coding challenges & simulations. Build skills, track career readiness & get resume-ready summaries.
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          <Link
            href="/register"
            className="px-6 py-3 rounded-xl bg-dark-accent text-white font-semibold hover:bg-purple-600 transition"
          >
            Get Started
          </Link>
          <Link
            href="/login"
            className="px-6 py-3 rounded-xl border border-dark-border text-zinc-300 hover:bg-dark-card transition"
          >
            Login
          </Link>
        </div>
        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          <div className="p-6 rounded-xl bg-dark-card border border-dark-border">
            <h3 className="font-semibold text-dark-accent mb-2">🎮 Reusable Game Engine</h3>
            <p className="text-zinc-400 text-sm">Add new quiz, coding & simulation games via JSON—no code changes.</p>
          </div>
          <div className="p-6 rounded-xl bg-dark-card border border-dark-border">
            <h3 className="font-semibold text-dark-accent mb-2">🧠 Adaptive Intelligence</h3>
            <p className="text-zinc-400 text-sm">Difficulty & recommendations based on accuracy, time & attempts.</p>
          </div>
          <div className="p-6 rounded-xl bg-dark-card border border-dark-border">
            <h3 className="font-semibold text-dark-accent mb-2">📈 Employability</h3>
            <p className="text-zinc-400 text-sm">Career score, skill-gap, internship match & resume summary.</p>
          </div>
        </div>
      </main>
    </div>
  );
}
