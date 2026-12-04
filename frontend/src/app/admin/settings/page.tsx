'use client';

import { ApiClientError } from '@/lib/api';
import { adminApi, storefrontApi } from '@/lib/endpoints';
import { useToastStore } from '@/store/useToastStore';
import { ShopSettings } from '@/types/api.types';
import { Loader2, Save } from 'lucide-react';
import React, { useEffect, useState } from 'react';

export default function AdminSettingsPage() {
  const showToast = useToastStore((s) => s.show);

  const [form, setForm] = useState<ShopSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    storefrontApi
      .getPublicSettings()
      .then((res) => setForm(res.data))
      .catch(() => showToast('সেটিংস লোড করা যায়নি'))
      .finally(() => setLoading(false));
  }, [showToast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    try {
      setSaving(true);
      const res = await adminApi.updateSettings({
        shopName: form.shopName,
        shopNameBn: form.shopNameBn,
        address: form.address,
        phone: form.phone,
        email: form.email,
        facebookUrl: form.facebookUrl || '',
        deliveryCharges: {
          shopPickup: Number(form.deliveryCharges.shopPickup),
          kushtia: Number(form.deliveryCharges.kushtia),
          outsideKushtia: Number(form.deliveryCharges.outsideKushtia),
        },
        paymentAccounts: form.paymentAccounts,
      });
      setForm(res.data);
      showToast('শপ সেটিংস সফলভাবে আপডেট হয়েছে!');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'সেটিংস সেভ ব্যর্থ');
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) {
    return <div className="h-64 animate-pulse rounded-2xl bg-white" />;
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-4xl space-y-6">
      {/* Shop Identity & Contact */}
      <section className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-bold text-[#064E3B]">Shop Information &amp; Contact</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-neutral-700">
              Shop Name (English) *
            </label>
            <input
              required
              value={form.shopName}
              onChange={(e) => setForm({ ...form, shopName: e.target.value })}
              className="w-full rounded-xl border border-neutral-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-neutral-700">
              Shop Name (Bangla) *
            </label>
            <input
              required
              value={form.shopNameBn}
              onChange={(e) => setForm({ ...form, shopNameBn: e.target.value })}
              className="w-full rounded-xl border border-neutral-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-neutral-700">Phone *</label>
            <input
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full rounded-xl border border-neutral-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-neutral-700">Email *</label>
            <input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full rounded-xl border border-neutral-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-bold text-neutral-700">
              Shop Address *
            </label>
            <input
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full rounded-xl border border-neutral-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="mb-1 block text-xs font-bold text-neutral-700">
              Facebook Page URL
            </label>
            <input
              value={form.facebookUrl || ''}
              onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
              className="w-full rounded-xl border border-neutral-200 px-3.5 py-2 text-sm"
            />
          </div>
        </div>
      </section>

      {/* Delivery Charges */}
      <section className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-bold text-[#064E3B]">Delivery Charges (৳)</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-bold text-neutral-700">Shop Pickup (৳)</label>
            <input
              type="number"
              min="0"
              value={form.deliveryCharges.shopPickup}
              onChange={(e) =>
                setForm({
                  ...form,
                  deliveryCharges: {
                    ...form.deliveryCharges,
                    shopPickup: Number(e.target.value),
                  },
                })
              }
              className="w-full rounded-xl border border-neutral-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-neutral-700">
              Inside Kushtia (৳)
            </label>
            <input
              type="number"
              min="0"
              value={form.deliveryCharges.kushtia}
              onChange={(e) =>
                setForm({
                  ...form,
                  deliveryCharges: {
                    ...form.deliveryCharges,
                    kushtia: Number(e.target.value),
                  },
                })
              }
              className="w-full rounded-xl border border-neutral-200 px-3.5 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-bold text-neutral-700">
              Outside Kushtia (৳)
            </label>
            <input
              type="number"
              min="0"
              value={form.deliveryCharges.outsideKushtia}
              onChange={(e) =>
                setForm({
                  ...form,
                  deliveryCharges: {
                    ...form.deliveryCharges,
                    outsideKushtia: Number(e.target.value),
                  },
                })
              }
              className="w-full rounded-xl border border-neutral-200 px-3.5 py-2 text-sm"
            />
          </div>
        </div>
      </section>

      {/* Mobile Banking Payment Accounts */}
      <section className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6 space-y-4">
        <h2 className="text-base font-bold text-[#064E3B]">
          Mobile Banking Payment Numbers (Send Money / Payment)
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {(['bkash', 'nagad', 'rocket'] as const).map((provider) => {
            const acc = form.paymentAccounts[provider];
            return (
              <div
                key={provider}
                className="rounded-2xl border border-neutral-100 bg-neutral-50/70 p-4 space-y-3"
              >
                <p className="text-xs font-bold text-[#047857] uppercase">{provider}</p>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-neutral-600">
                    Account Number
                  </label>
                  <input
                    value={acc.number}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        paymentAccounts: {
                          ...form.paymentAccounts,
                          [provider]: { ...acc, number: e.target.value },
                        },
                      })
                    }
                    className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-neutral-600">
                    Account Type
                  </label>
                  <input
                    value={acc.accountType}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        paymentAccounts: {
                          ...form.paymentAccounts,
                          [provider]: { ...acc, accountType: e.target.value },
                        },
                      })
                    }
                    placeholder="Personal / Merchant"
                    className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-neutral-600">
                    Instructions
                  </label>
                  <input
                    value={acc.instructions || ''}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        paymentAccounts: {
                          ...form.paymentAccounts,
                          [provider]: { ...acc, instructions: e.target.value },
                        },
                      })
                    }
                    className="w-full rounded-lg border border-neutral-200 bg-white px-3 py-1.5 text-xs"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-full bg-[#047857] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#065F46] disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Save Settings
        </button>
      </div>
    </form>
  );
}
