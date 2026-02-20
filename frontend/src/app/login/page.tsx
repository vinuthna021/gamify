'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Nav } from '@/components/Nav';
import { auth } from '@/lib/api';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const { token } = await auth.login(email, password);
      localStorage.setItem('token', token);
      router.push('/dashboard');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    }
  };

  return (
    <div className="min-h-screen">
      <Nav user={null} />
      <main className="max-w-md mx-auto px-4 py-12">
        <h1 className="text-2xl font-bold text-white mb-6">Login</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-2 rounded-lg bg-dark-card border border-dark-border text-white placeholder-zinc-500 focus:ring-2 focus:ring-dark-accent"
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-2 rounded-lg bg-dark-card border border-dark-border text-white placeholder-zinc-500 focus:ring-2 focus:ring-dark-accent"
            required
          />
          <button type="submit" className="w-full py-2 rounded-lg bg-dark-accent text-white font-medium hover:bg-purple-600">
            Login
          </button>
        </form>
        <p className="mt-4 text-zinc-400 text-sm">
          No account? <Link href="/register" className="text-dark-accent">Register</Link>
        </p>
      </main>
    </div>
  );
}
