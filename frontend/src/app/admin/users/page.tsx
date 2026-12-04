'use client';

import { ApiClientError } from '@/lib/api';
import { adminApi } from '@/lib/endpoints';
import { useToastStore } from '@/store/useToastStore';
import { PaginationMeta, Review } from '@/types/api.types';
import {
  CheckCircle2,
  EyeOff,
  MessageSquare,
  Search,
  ShieldBan,
  ShieldCheck,
  Star,
  Trash2,
  Users,
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';

interface AdminCustomerRow {
  _id: string;
  name: string;
  phone: string;
  email?: string;
  isBlocked: boolean;
  createdAt: string;
}

export default function AdminUsersAndReviewsPage() {
  const showToast = useToastStore((s) => s.show);

  const [tab, setTab] = useState<'customers' | 'reviews'>('customers');

  // Customers state
  const [customers, setCustomers] = useState<AdminCustomerRow[]>([]);
  const [customerMeta, setCustomerMeta] = useState<PaginationMeta | null>(null);
  const [search, setSearch] = useState('');
  const [custPage, setCustPage] = useState(1);

  // Reviews state
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewMeta, setReviewMeta] = useState<PaginationMeta | null>(null);
  const [revPage, setRevPage] = useState(1);

  const [loading, setLoading] = useState(true);

  const loadCustomers = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminApi.getUsers({
        page: custPage,
        search: search.trim() || undefined,
      });
      setCustomers(res.data || []);
      setCustomerMeta(res.meta || null);
    } catch {
      showToast('কাস্টমার তালিকা লোড ব্যর্থ');
    } finally {
      setLoading(false);
    }
  }, [custPage, search, showToast]);

  const loadReviews = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminApi.getReviews(revPage);
      setReviews(res.data || []);
      setReviewMeta(res.meta || null);
    } catch {
      showToast('রিভিউ তালিকা লোড ব্যর্থ');
    } finally {
      setLoading(false);
    }
  }, [revPage, showToast]);

  useEffect(() => {
    if (tab === 'customers') loadCustomers();
    else loadReviews();
  }, [tab, loadCustomers, loadReviews]);

  const handleToggleBlock = async (u: AdminCustomerRow) => {
    const next = !u.isBlocked;
    if (
      !window.confirm(
        next ? `"${u.name}" কে ব্লক করতে নিশ্চিত?` : `"${u.name}" কে আনব্লক করতে নিশ্চিত?`
      )
    ) {
      return;
    }
    try {
      await adminApi.toggleUserBlock(u._id, next);
      showToast(next ? 'কাস্টমার ব্লক করা হয়েছে' : 'কাস্টমার আনব্লক করা হয়েছে');
      loadCustomers();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'অ্যাকশন সফল হয়নি');
    }
  };

  const handleToggleReview = async (rev: Review) => {
    try {
      await adminApi.toggleReviewApproval(rev._id, !rev.isApproved);
      showToast(!rev.isApproved ? 'রিভিউ অনুমোদিত হয়েছে' : 'রিভিউ লুকানো হয়েছে');
      loadReviews();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'আপডেট ব্যর্থ');
    }
  };

  const handleDeleteReview = async (rev: Review) => {
    if (!window.confirm('এই রিভিউ ডিলিট করতে নিশ্চিত?')) return;
    try {
      await adminApi.deleteReview(rev._id);
      showToast('রিভিউ ডিলিট হয়েছে');
      loadReviews();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'ডিলিট ব্যর্থ');
    }
  };

  return (
    <div className="space-y-5">
      {/* Header Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-200 bg-white p-4">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setTab('customers')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
              tab === 'customers'
                ? 'bg-[#047857] text-white'
                : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
            }`}
          >
            <Users className="h-3.5 w-3.5" /> Customers
          </button>
          <button
            type="button"
            onClick={() => setTab('reviews')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
              tab === 'reviews'
                ? 'bg-[#047857] text-white'
                : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" /> Reviews Moderation
          </button>
        </div>

        {tab === 'customers' && (
          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCustPage(1);
              }}
              placeholder="Search name, phone, email..."
              className="w-full rounded-xl border border-neutral-200 py-2 pr-3 pl-9 text-xs focus:border-[#047857] focus:outline-none"
            />
          </div>
        )}
      </div>

      {loading ? (
        <div className="h-44 animate-pulse rounded-2xl bg-white" />
      ) : tab === 'customers' ? (
        customers.length === 0 ? (
          <div className="rounded-2xl border border-neutral-200 bg-white p-12 text-center text-sm font-semibold text-neutral-500">
            কোনো কাস্টমার পাওয়া যায়নি
          </div>
        ) : (
          <div className="space-y-3">
            <div className="overflow-x-auto rounded-2xl border border-neutral-200 bg-white">
              <table className="w-full min-w-[540px] text-left text-xs">
                <thead className="border-b border-neutral-100 bg-neutral-50/70 text-neutral-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Name</th>
                    <th className="px-4 py-3 font-semibold">Phone / Email</th>
                    <th className="px-4 py-3 font-semibold">Joined</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 text-right font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {customers.map((u) => (
                    <tr key={u._id} className="hover:bg-neutral-50/60">
                      <td className="px-4 py-3 font-bold text-neutral-900">{u.name}</td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-neutral-800">{u.phone}</p>
                        {u.email && <p className="text-[11px] text-neutral-500">{u.email}</p>}
                      </td>
                      <td className="px-4 py-3 text-neutral-500">
                        {new Date(u.createdAt).toLocaleDateString('en-GB')}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                            u.isBlocked
                              ? 'bg-rose-50 text-rose-700'
                              : 'bg-emerald-50 text-emerald-700'
                          }`}
                        >
                          {u.isBlocked ? 'Blocked' : 'Active'}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleToggleBlock(u)}
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-bold ${
                            u.isBlocked
                              ? 'border border-emerald-200 bg-emerald-50 text-[#047857]'
                              : 'border border-rose-200 bg-rose-50 text-rose-700'
                          }`}
                        >
                          {u.isBlocked ? (
                            <>
                              <ShieldCheck className="h-3.5 w-3.5" /> Unblock
                            </>
                          ) : (
                            <>
                              <ShieldBan className="h-3.5 w-3.5" /> Block
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {customerMeta && customerMeta.totalPages > 1 && (
              <div className="flex items-center justify-between rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-xs">
                <span>
                  Page {customerMeta.page} of {customerMeta.totalPages}
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={customerMeta.page <= 1}
                    onClick={() => setCustPage((p) => Math.max(1, p - 1))}
                    className="rounded-lg border border-neutral-200 px-3 py-1.5 font-semibold disabled:opacity-40"
                  >
                    Prev
                  </button>
                  <button
                    type="button"
                    disabled={customerMeta.page >= customerMeta.totalPages}
                    onClick={() => setCustPage((p) => p + 1)}
                    className="rounded-lg border border-neutral-200 px-3 py-1.5 font-semibold disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        )
      ) : reviews.length === 0 ? (
        <div className="rounded-2xl border border-neutral-200 bg-white p-12 text-center text-sm font-semibold text-neutral-500">
          এখনো কোনো প্রোডাক্ট রিভিউ নেই
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((rev) => {
            const productTitle =
              typeof rev.product === 'object'
                ? rev.product.titleBn || rev.product.title
                : rev.product;
            return (
              <div
                key={rev._id}
                className="flex flex-col justify-between gap-3 rounded-2xl border border-neutral-200 bg-white p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[#064E3B]">{productTitle}</span>
                    <span className="inline-flex items-center gap-0.5 rounded-full bg-[#FEF9E7] px-2 py-0.5 text-[11px] font-bold text-[#B45309]">
                      <Star className="h-3 w-3 fill-[#E5A923] text-[#E5A923]" />
                      {rev.rating}/5
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        rev.isApproved
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-amber-50 text-amber-800'
                      }`}
                    >
                      {rev.isApproved ? 'Approved' : 'Hidden'}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-neutral-700">
                    By: {rev.user?.name || 'Customer'} ({rev.user?.phone || '-'})
                  </p>
                  {rev.comment && <p className="text-xs text-neutral-600">{rev.comment}</p>}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleToggleReview(rev)}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold ${
                      rev.isApproved
                        ? 'border border-amber-200 bg-amber-50 text-amber-800'
                        : 'border border-emerald-200 bg-emerald-50 text-[#047857]'
                    }`}
                  >
                    {rev.isApproved ? (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> Hide
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteReview(rev)}
                    className="rounded-full border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}

          {reviewMeta && reviewMeta.totalPages > 1 && (
            <div className="flex items-center justify-between rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-xs">
              <span>
                Page {reviewMeta.page} of {reviewMeta.totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={reviewMeta.page <= 1}
                  onClick={() => setRevPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-neutral-200 px-3 py-1.5 font-semibold disabled:opacity-40"
                >
                  Prev
                </button>
                <button
                  type="button"
                  disabled={reviewMeta.page >= reviewMeta.totalPages}
                  onClick={() => setRevPage((p) => p + 1)}
                  className="rounded-lg border border-neutral-200 px-3 py-1.5 font-semibold disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
