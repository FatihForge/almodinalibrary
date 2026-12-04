'use client';

import { ApiClientError } from '@/lib/api';
import { useAuthStore } from '@/store/useAuthStore';
import { useToastStore } from '@/store/useToastStore';
import { UserPlus } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function RegisterPage() {
  const router = useRouter();
  const register = useAuthStore((s) => s.register);
  const showToast = useToastStore((s) => s.show);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      setLoading(true);
      await register({
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        password,
      });
      showToast('অ্যাকাউন্ট তৈরি হয়েছে!');
      router.push('/account');
    } catch (err) {
      setError(
        err instanceof ApiClientError ? err.message : 'রেজিস্ট্রেশন সফল হয়নি।'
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
            <UserPlus className="h-6 w-6" />
          </div>
          <h1 className="mt-3 text-2xl font-bold text-[#047857]">Sign Up</h1>
          <p className="mt-1 text-xs text-neutral-500">
            নতুন কাস্টমার অ্যাকাউন্ট তৈরি করুন
          </p>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold text-neutral-700">Full Name *</label>
            <input
              required
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="আপনার নাম"
              className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#047857] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-neutral-700">
              Mobile Number *
            </label>
            <input
              required
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="017XXXXXXXX"
              className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#047857] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-neutral-700">
              Email (Optional)
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@email.com"
              className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#047857] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-neutral-700">
              Password (min 6 chars) *
            </label>
            <input
              required
              minLength={6}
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
            {loading ? 'Creating Account...' : 'Sign Up'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-neutral-600">
          আগেই অ্যাকাউন্ট আছে?{' '}
          <Link href="/login" className="font-bold text-[#047857] hover:underline">
            Login করুন
          </Link>
        </p>
      </div>
    </div>
  );
}
