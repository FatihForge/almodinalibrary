'use client';

import { ApiClientError } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { useToastStore } from '@/store/useToastStore';
import { LogIn } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function LoginPage() {
  const router = useRouter();
  const login = useAuthStore((s) => s.login);
  const showToast = useToastStore((s) => s.show);

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      setLoading(true);
      const user = await login(identifier.trim(), password);
      showToast(`স্বাগতম, ${user.name}!`);
      if (user.role === 'admin') {
        router.push('/admin');
      } else {
        router.push('/account');
      }
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : 'লগইন সফল হয়নি। তথ্য যাচাই করুন।'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-10 sm:py-16">
      <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-[#047857]">
            <LogIn className="h-6 w-6" />
          </div>
          <h1 className="mt-3 text-2xl font-bold text-[#047857]">Login</h1>
          <p className="mt-1 text-xs text-neutral-500">
            ফোন নম্বর বা ইমেইল দিয়ে আপনার অ্যাকাউন্টে লগইন করুন
          </p>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-neutral-700">
              Phone Number or Email
            </label>
            <input
              required
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="017XXXXXXXX or email"
              className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#047857] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-neutral-700">Password</label>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#047857] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-[#047857] py-3 text-sm font-bold text-white transition hover:bg-[#065F46] disabled:opacity-60"
          >
            {loading ? 'Signing in...' : 'Login'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-neutral-600">
          অ্যাকাউন্ট নেই?{' '}
          <Link href="/register" className="font-bold text-[#047857] hover:underline">
            Sign Up করুন
          </Link>
        </p>
      </div>
    </div>
  );
}
