'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (mode === 'register') {
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password, displayName }),
        });
        const d = await res.json();
        if (!res.ok) throw new Error(d.error || 'Registration failed');
      }
      const signInRes = await signIn('credentials', { email, password, redirect: false });
      if (signInRes?.error) throw new Error('Invalid email or password');
      router.push('/dashboard');
      router.refresh();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-lg mx-auto px-4 py-12 space-y-6">
      <div className="glass-card p-7 space-y-5">
        <div className="text-center">
          <h1 className="text-2xl font-extrabold">{mode === 'login' ? 'Optional Sign In' : 'Create Free Sync Account'}</h1>
          <p className="text-xs text-slate-400 mt-1">
            Sign-up is completely optional. Use an account only if you want cross-device sync or Admin Content Studio access.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'register' && (
            <input required placeholder="Display Name (e.g., Piyush)" value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="w-full rounded-xl bg-slate-100 dark:bg-navy-900 border border-white/15 p-3 text-sm" />
          )}
          <input required type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full rounded-xl bg-slate-100 dark:bg-navy-900 border border-white/15 p-3 text-sm" />
          <input required type="password" minLength={8} placeholder="Password (min 8 chars)" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full rounded-xl bg-slate-100 dark:bg-navy-900 border border-white/15 p-3 text-sm" />
          {error && <p className="text-xs text-rose-400">{error}</p>}
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        <div className="flex justify-between text-xs text-slate-400 pt-2">
          <button onClick={() => setMode(mode === 'login' ? 'register' : 'login')} className="text-cyan-400 hover:underline">
            {mode === 'login' ? 'Need a sync account? Register' : 'Already have an account? Sign In'}
          </button>
          <Link href="/dashboard" className="hover:underline">Continue as Guest →</Link>
        </div>
      </div>
    </div>
  );
}
