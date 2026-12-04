'use client';

import { ApiClientError } from '@/lib/api';
import { orderApi } from '@/lib/endpoints';
import { formatPrice } from '@/lib/format';
import { Order, OrderStatus } from '@/types/api.types';
import { CheckCircle2, PackageSearch, Truck } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useState } from 'react';

const TIMELINE_STEPS: Array<{ status: OrderStatus; label: string }> = [
  { status: 'pending', label: 'Pending' },
  { status: 'confirmed', label: 'Confirmed' },
  { status: 'processing', label: 'Processing' },
  { status: 'shipped', label: 'Shipped' },
  { status: 'delivered', label: 'Delivered' },
];

function TrackOrderContent() {
  const searchParams = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(searchParams.get('order') || '');
  const [phone, setPhone] = useState(searchParams.get('phone') || '');
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleTrack = useCallback(async (ordNo: string, ph: string) => {
    if (!ordNo.trim() || !ph.trim()) return;
    try {
      setLoading(true);
      setError('');
      const res = await orderApi.trackOrder({
        orderNumber: ordNo.trim(),
        phone: ph.trim(),
      });
      setOrder(res.data);
    } catch (err) {
      setOrder(null);
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'কোনো অর্ডার পাওয়া যায়নি। Order Number ও ফোন নম্বর যাচাই করুন।'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initialOrder = searchParams.get('order');
    const initialPhone = searchParams.get('phone');
    if (initialOrder && initialPhone) {
      void handleTrack(initialOrder, initialPhone);
    }
  }, [searchParams, handleTrack]);

  const activeIdx = order
    ? TIMELINE_STEPS.findIndex((s) => s.status === order.orderStatus)
    : -1;

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-[#047857]">
            <PackageSearch className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#047857] sm:text-2xl">
              Orders &amp; Tracking
            </h1>
            <p className="text-xs text-neutral-500">
              আপনার Order Number ও মোবাইল নম্বর দিয়ে লাইভ স্ট্যাটাস দেখুন
            </p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleTrack(orderNumber, phone);
          }}
          className="mt-6 grid gap-3 sm:grid-cols-5"
        >
          <input
            required
            type="text"
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value.toUpperCase())}
            placeholder="Order Number (AML-...)"
            className="rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm uppercase focus:border-[#047857] focus:outline-none sm:col-span-2"
          />
          <input
            required
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Mobile Number (017...)"
            className="rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#047857] focus:outline-none sm:col-span-2"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-[#047857] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#065F46] disabled:opacity-60"
          >
            {loading ? 'Checking...' : 'Track'}
          </button>
        </form>

        {error && (
          <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        {order && (
          <div className="mt-8 space-y-6 border-t border-neutral-200 pt-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs text-neutral-500">Order Number</p>
                <p className="text-lg font-extrabold text-[#047857]">{order.orderNumber}</p>
              </div>
              <div className="text-right">
                <span className="rounded-full bg-[#FEF9E7] px-3 py-1 text-xs font-bold uppercase text-[#B45309]">
                  {order.orderStatus}
                </span>
                <p className="mt-1 text-xs text-neutral-500">
                  Payment: <span className="capitalize">{order.paymentStatus}</span> (
                  {order.paymentMethod.toUpperCase()})
                </p>
              </div>
            </div>

            {order.orderStatus === 'cancelled' ? (
              <div className="rounded-xl bg-rose-50 p-4 text-sm font-semibold text-rose-700">
                এই অর্ডারটি Cancel করা হয়েছে।
              </div>
            ) : (
              <div className="grid grid-cols-5 gap-2 pt-2">
                {TIMELINE_STEPS.map((step, idx) => {
                  const done = idx <= activeIdx;
                  return (
                    <div key={step.status} className="text-center">
                      <div
                        className={`mx-auto flex h-9 w-9 items-center justify-center rounded-full border-2 ${
                          done
                            ? 'border-[#047857] bg-[#047857] text-white'
                            : 'border-neutral-200 bg-white text-neutral-400'
                        }`}
                      >
                        {done ? (
                          <CheckCircle2 className="h-4.5 w-4.5" />
                        ) : (
                          <Truck className="h-4 w-4" />
                        )}
                      </div>
                      <p
                        className={`mt-1.5 text-[11px] font-bold ${
                          done ? 'text-[#047857]' : 'text-neutral-400'
                        }`}
                      >
                        {step.label}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="divide-y divide-neutral-100 rounded-xl border border-neutral-200 text-sm">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between px-4 py-2.5">
                  <span>
                    {item.titleBn || item.title} × {item.quantity}
                  </span>
                  <span className="font-bold">{formatPrice(item.subtotal)}</span>
                </div>
              ))}
              <div className="flex justify-between bg-neutral-50 px-4 py-3 font-bold text-[#047857]">
                <span>Total (with Delivery)</span>
                <span>{formatPrice(order.totalAmount)}</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm">Loading...</div>}>
      <TrackOrderContent />
    </Suspense>
  );
}
