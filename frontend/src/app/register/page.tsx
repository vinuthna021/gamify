'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Nav } from '@/components/Nav';
import { auth } from '@/lib/api';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('student');
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const { token } = await auth.register({ name, email, password, role });
      localStorage.setItem('token', token);
      router.push('/dashboard');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen">
      <Nav user={null} />
      <main className="max-w-md mx-auto px-4 py-12">
        <h1 className="text-2xl font-bold text-white mb-6">Register</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <input
            type="text"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-2 rounded-lg bg-dark-card border border-dark-border text-white placeholder-zinc-500 focus:ring-2 focus:ring-dark-accent"
            required
          />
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
          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="w-full px-4 py-2 rounded-lg bg-dark-card border border-dark-border text-white focus:ring-2 focus:ring-dark-accent"
          >
            <option value="student">Student</option>
            <option value="mentor">Mentor</option>
            <option value="admin">Admin</option>
            <option value="recruiter">Recruiter</option>
          </select>
          <button type="submit" className="w-full py-2 rounded-lg bg-dark-accent text-white font-medium hover:bg-purple-600">
            Register
          </button>
        </form>
        <p className="mt-4 text-zinc-400 text-sm">
          Already have an account? <Link href="/login" className="text-dark-accent">Login</Link>
        </p>
      </main>
    </div>
  );
}
