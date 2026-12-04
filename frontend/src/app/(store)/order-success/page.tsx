'use client';

import { formatPrice } from '@/lib/format';
import { useToastStore } from '@/store/useToastStore';
import { Order } from '@/types/api.types';
import { Check, CheckCircle2, Copy, PackageSearch, Printer } from 'lucide-react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const showToast = useToastStore((s) => s.show);

  const orderNumberParam = searchParams.get('order') || '';
  const phoneParam = searchParams.get('phone') || '';

  const [order, setOrder] = useState<Order | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const raw = window.sessionStorage.getItem('aml_last_order');
      if (raw) {
        try {
          const parsed = JSON.parse(raw) as Order;
          if (!orderNumberParam || parsed.orderNumber === orderNumberParam) {
            setOrder(parsed);
          }
        } catch {
          // ignore
        }
      }
    }
  }, [orderNumberParam]);

  const displayOrderNumber = order?.orderNumber || orderNumberParam;
  const displayPhone = order?.customerInfo?.phone || phoneParam;

  const handleCopy = async () => {
    if (!displayOrderNumber) return;
    await navigator.clipboard.writeText(displayOrderNumber);
    setCopied(true);
    showToast('Order Number কপি করা হয়েছে');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-10">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-[#047857]">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="mt-4 text-2xl font-bold text-[#047857] sm:text-3xl">
            আপনার অর্ডারটি সম্পন্ন হয়েছে!
          </h1>
          <p className="mt-1.5 text-sm text-neutral-600">
            জাযাকাল্লাহু খাইরান! নিচের Order Number সংরক্ষণ করে রাখুন।
          </p>

          {displayOrderNumber && (
            <div className="mt-5 inline-flex items-center gap-3 rounded-2xl border border-[#F2DC9B] bg-[#FEF9E7] px-5 py-3">
              <div className="text-left">
                <p className="text-[11px] font-bold text-neutral-500 uppercase">Order Number</p>
                <p className="text-lg font-extrabold text-[#047857]">{displayOrderNumber}</p>
              </div>
              <button
                type="button"
                onClick={handleCopy}
                className="no-print inline-flex items-center gap-1 rounded-full bg-[#047857] px-3 py-1.5 text-xs font-bold text-white"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>
            </div>
          )}
        </div>

        {order && (
          <div className="mt-8 space-y-5 border-t border-neutral-200 pt-6 text-sm">
            <div className="grid gap-4 rounded-2xl bg-neutral-50 p-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-bold text-neutral-500 uppercase">Customer</p>
                <p className="mt-1 font-bold text-neutral-900">{order.customerInfo.name}</p>
                <p className="text-neutral-600">{order.customerInfo.phone}</p>
                <p className="text-neutral-600">
                  {order.customerInfo.addressLine}, {order.customerInfo.district}
                </p>
              </div>
              <div>
                <p className="text-xs font-bold text-neutral-500 uppercase">Payment &amp; Delivery</p>
                <p className="mt-1 font-semibold uppercase text-neutral-900">
                  Method: {order.paymentMethod}
                </p>
                <p className="text-neutral-600 capitalize">
                  Payment Status: {order.paymentStatus}
                </p>
                <p className="text-neutral-600">
                  Delivery Charge:{' '}
                  {order.deliveryCharge === 0 ? 'Free' : formatPrice(order.deliveryCharge)}
                </p>
              </div>
            </div>

            <div>
              <h2 className="mb-2 text-xs font-bold text-neutral-500 uppercase">Order Items</h2>
              <div className="divide-y divide-neutral-100 rounded-xl border border-neutral-200">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between px-4 py-3">
                    <div>
                      <p className="font-semibold text-neutral-900">
                        {item.titleBn || item.title}
                      </p>
                      <p className="text-xs text-neutral-500">
                        Qty: {item.quantity} × {formatPrice(item.unitPrice)}
                        {item.variantName ? ` (${item.variantName})` : ''}
                      </p>
                    </div>
                    <p className="font-bold text-[#047857]">{formatPrice(item.subtotal)}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 border-t border-neutral-200 pt-4 text-right">
              <p className="text-neutral-600">Subtotal: {formatPrice(order.subtotal)}</p>
              {order.discount > 0 && (
                <p className="text-[#047857]">Discount: -{formatPrice(order.discount)}</p>
              )}
              <p className="text-neutral-600">Delivery: {formatPrice(order.deliveryCharge)}</p>
              <p className="text-lg font-extrabold text-[#047857]">
                Total: {formatPrice(order.totalAmount)}
              </p>
            </div>
          </div>
        )}

        <div className="no-print mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 rounded-full border border-neutral-300 bg-white px-5 py-2.5 text-xs font-bold text-neutral-800 hover:bg-neutral-50"
          >
            <Printer className="h-4 w-4 text-[#047857]" />
            <span>Print Receipt / Save</span>
          </button>

          {displayOrderNumber && displayPhone && (
            <Link
              href={`/track-order?order=${encodeURIComponent(displayOrderNumber)}&phone=${encodeURIComponent(displayPhone)}`}
              className="inline-flex items-center gap-2 rounded-full bg-[#047857] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#065F46]"
            >
              <PackageSearch className="h-4 w-4" />
              <span>Track Order</span>
            </Link>
          )}

          <Link
            href="/shop"
            className="inline-flex items-center gap-2 rounded-full bg-[#E5A923] px-5 py-2.5 text-xs font-bold text-neutral-950 hover:bg-[#D49514]"
          >
            <span>Continue Shopping</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<div className="py-16 text-center text-sm">Loading receipt...</div>}>
      <OrderSuccessContent />
    </Suspense>
  );
}
