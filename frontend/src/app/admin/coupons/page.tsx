'use client';

import { ApiClientError } from '@/lib/api';
import { adminApi } from '@/lib/endpoints';
import { formatPrice } from '@/lib/format';
import { useToastStore } from '@/store/useToastStore';
import { Coupon } from '@/types/api.types';
import { Edit3, Plus, Tag, Trash2, X } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';

export default function AdminCouponsPage() {
  const showToast = useToastStore((s) => s.show);

  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Coupon | null>(null);

  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [value, setValue] = useState('');
  const [minOrderAmount, setMinOrderAmount] = useState('0');
  const [maxDiscount, setMaxDiscount] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [usageLimit, setUsageLimit] = useState('');
  const [isActive, setIsActive] = useState(true);

  const loadCoupons = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminApi.getCoupons();
      setCoupons(res.data || []);
    } catch {
      showToast('কুপন লোড করা যায়নি');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadCoupons();
  }, [loadCoupons]);

  const openModal = (coupon: Coupon | null) => {
    setEditing(coupon);
    if (coupon) {
      setCode(coupon.code);
      setDiscountType(coupon.discountType);
      setValue(String(coupon.value));
      setMinOrderAmount(String(coupon.minOrderAmount ?? 0));
      setMaxDiscount(coupon.maxDiscount !== undefined ? String(coupon.maxDiscount) : '');
      setExpiresAt(coupon.expiresAt.slice(0, 10));
      setUsageLimit(coupon.usageLimit !== undefined ? String(coupon.usageLimit) : '');
      setIsActive(coupon.isActive !== false);
    } else {
      const nextMonth = new Date(Date.now() + 30 * 86400 * 1000).toISOString().slice(0, 10);
      setCode('');
      setDiscountType('percentage');
      setValue('10');
      setMinOrderAmount('0');
      setMaxDiscount('');
      setExpiresAt(nextMonth);
      setUsageLimit('');
      setIsActive(true);
    }
    setModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Record<string, unknown> = {
      code: code.trim().toUpperCase(),
      discountType,
      value: Number(value),
      minOrderAmount: Number(minOrderAmount || 0),
      expiresAt,
      isActive,
      ...(maxDiscount.trim() !== '' ? { maxDiscount: Number(maxDiscount) } : {}),
      ...(usageLimit.trim() !== '' ? { usageLimit: parseInt(usageLimit, 10) } : {}),
    };

    try {
      if (editing) {
        await adminApi.updateCoupon(editing._id, payload);
        showToast('কুপন আপডেট হয়েছে!');
      } else {
        await adminApi.createCoupon(payload);
        showToast('নতুন কুপন তৈরি হয়েছে!');
      }
      setModalOpen(false);
      loadCoupons();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'কুপন সেভ ব্যর্থ');
    }
  };

  const handleDelete = async (coupon: Coupon) => {
    if (!window.confirm(`কুপন "${coupon.code}" ডিলিট করতে নিশ্চিত?`)) return;
    try {
      await adminApi.deleteCoupon(coupon._id);
      showToast('কুপন ডিলিট হয়েছে');
      loadCoupons();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'ডিলিট ব্যর্থ');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-200 bg-white p-4">
        <div>
          <h2 className="text-base font-bold text-neutral-900">Discount Coupons</h2>
          <p className="text-xs text-neutral-500">কাস্টমারদের জন্য প্রোমো কোড তৈরি ও নিয়ন্ত্রণ করুন</p>
        </div>
        <button
          type="button"
          onClick={() => openModal(null)}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#047857] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#065F46]"
        >
          <Plus className="h-4 w-4" /> Create Coupon
        </button>
      </div>

      {loading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-white" />
      ) : coupons.length === 0 ? (
        <div className="rounded-2xl border border-neutral-200 bg-white p-12 text-center">
          <Tag className="mx-auto h-10 w-10 text-neutral-300" />
          <p className="mt-3 text-sm font-bold text-neutral-700">এখনো কোনো কুপন তৈরি হয়নি</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {coupons.map((c) => {
            const isExpired = new Date(c.expiresAt).getTime() < Date.now();
            return (
              <div
                key={c._id}
                className="rounded-2xl border border-neutral-200 bg-white p-4 space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="inline-block rounded-lg border border-dashed border-[#047857] bg-emerald-50 px-3 py-1 font-mono text-sm font-bold text-[#047857]">
                      {c.code}
                    </span>
                    <p className="mt-2 text-base font-bold text-neutral-900">
                      {c.discountType === 'percentage'
                        ? `${c.value}% OFF`
                        : `${formatPrice(c.value)} OFF`}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      !c.isActive
                        ? 'bg-neutral-100 text-neutral-500'
                        : isExpired
                          ? 'bg-rose-50 text-rose-700'
                          : 'bg-emerald-50 text-emerald-700'
                    }`}
                  >
                    {!c.isActive ? 'Disabled' : isExpired ? 'Expired' : 'Active'}
                  </span>
                </div>

                <div className="text-xs text-neutral-600 space-y-0.5">
                  <p>Min Order: {formatPrice(c.minOrderAmount)}</p>
                  {c.maxDiscount !== undefined && (
                    <p>Max Discount: {formatPrice(c.maxDiscount)}</p>
                  )}
                  <p>
                    Used: {c.usedCount} {c.usageLimit ? `/ ${c.usageLimit}` : '(Unlimited)'}
                  </p>
                  <p>Expires: {new Date(c.expiresAt).toLocaleDateString('en-GB')}</p>
                </div>

                <div className="flex justify-end gap-2 border-t border-neutral-100 pt-2.5">
                  <button
                    type="button"
                    onClick={() => openModal(c)}
                    className="inline-flex items-center gap-1 rounded-full border border-neutral-200 px-3 py-1 text-xs font-bold text-neutral-700"
                  >
                    <Edit3 className="h-3 w-3" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(c)}
                    className="inline-flex items-center gap-1 rounded-full border border-rose-200 px-3 py-1 text-xs font-bold text-rose-600"
                  >
                    <Trash2 className="h-3 w-3" /> Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Coupon Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between pb-3">
              <h3 className="text-base font-bold text-[#064E3B]">
                {editing ? 'Edit Coupon' : 'Create Coupon'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-neutral-500 hover:bg-neutral-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">
                  Coupon Code *
                </label>
                <input
                  required
                  value={code}
                  onChange={(e) => setCode(e.target.value.toUpperCase())}
                  placeholder="EID2026"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 font-mono text-sm uppercase"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-neutral-700">Type *</label>
                  <select
                    value={discountType}
                    onChange={(e) =>
                      setDiscountType(e.target.value as 'percentage' | 'fixed')
                    }
                    className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed (৳)</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-neutral-700">Value *</label>
                  <input
                    required
                    type="number"
                    min="1"
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-neutral-700">
                    Min Order (৳)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={minOrderAmount}
                    onChange={(e) => setMinOrderAmount(e.target.value)}
                    className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-neutral-700">
                    Max Discount (৳)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={maxDiscount}
                    onChange={(e) => setMaxDiscount(e.target.value)}
                    placeholder="Optional"
                    className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-neutral-700">
                    Expires On *
                  </label>
                  <input
                    required
                    type="date"
                    value={expiresAt}
                    onChange={(e) => setExpiresAt(e.target.value)}
                    className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-neutral-700">
                    Usage Limit
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={usageLimit}
                    onChange={(e) => setUsageLimit(e.target.value)}
                    placeholder="Unlimited"
                    className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-bold text-neutral-700">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 accent-[#047857]"
                />
                Active
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-neutral-200 px-4 py-2 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#047857] px-5 py-2 text-xs font-bold text-white"
                >
                  Save Coupon
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
