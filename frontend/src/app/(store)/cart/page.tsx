'use client';

import { formatPrice, getEffectivePrice, resolveImageUrl } from '@/lib/format';
import { useCartStore } from '@/store/useCartStore';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function CartPage() {
  const { items, updateQuantity, removeItem, clearCart, getSubtotal, getTotalCount } =
    useCartStore();

  const subtotal = getSubtotal();
  const count = getTotalCount();

  return (
    <div className="mx-auto max-w-6xl px-3.5 py-7 sm:px-6 sm:py-10">
      <div className="mb-6 flex items-center justify-between border-b border-neutral-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-[#047857] sm:text-3xl">Your Cart</h1>
          <p className="mt-0.5 text-sm text-neutral-600">{count} টি পণ্য আপনার কার্টে রয়েছে</p>
        </div>

        {items.length > 0 && (
          <button
            type="button"
            onClick={() => void clearCart()}
            className="text-xs font-bold text-rose-600 hover:underline"
          >
            Clear Cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-3xl border border-neutral-200 bg-neutral-50 px-6 py-16 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-[#047857]">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-neutral-900">আপনার কার্ট এখন খালি</h2>
          <p className="mt-1 text-sm text-neutral-500">
            পছন্দের বই, Perfume বা গিফট আইটেম ব্রাউজ করে কার্টে যোগ করুন।
          </p>
          <Link
            href="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#047857] px-6 py-3 text-sm font-bold text-white hover:bg-[#065F46]"
          >
            <span>Browse Products</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Items List */}
          <div className="space-y-3.5 lg:col-span-8">
            {items.map((item) => {
              const unit = getEffectivePrice(item.price, item.discountPrice);
              return (
                <div
                  key={`${item.productId}-${item.variantId || 'default'}`}
                  className="flex gap-4 rounded-2xl border border-neutral-200 bg-white p-4 shadow-2xs"
                >
                  <Link
                    href={`/product/${item.slug}`}
                    className="relative h-24 w-20 shrink-0 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50"
                  >
                    <Image
                      src={resolveImageUrl(item.image)}
                      alt={item.titleBn || item.title}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <Link
                          href={`/product/${item.slug}`}
                          className="text-base font-bold text-neutral-900 hover:text-[#047857]"
                        >
                          {item.titleBn || item.title}
                        </Link>
                        {item.variantName && (
                          <p className="mt-0.5 text-xs font-semibold text-[#D49514]">
                            Variant: {item.variantName}
                          </p>
                        )}
                        <p className="mt-1 text-xs text-neutral-500">
                          Unit Price: {formatPrice(unit)}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => void removeItem(item.productId, item.variantId)}
                        aria-label="Remove item"
                        className="rounded-lg p-1.5 text-neutral-400 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded-full border border-neutral-200 bg-neutral-50 p-1">
                        <button
                          type="button"
                          onClick={() =>
                            void updateQuantity(item.productId, item.quantity - 1, item.variantId)
                          }
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-neutral-800"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-8 text-center text-sm font-bold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() =>
                            void updateQuantity(item.productId, item.quantity + 1, item.variantId)
                          }
                          className="flex h-7 w-7 items-center justify-center rounded-full bg-[#047857] text-white"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <p className="text-base font-extrabold text-[#047857]">
                        {formatPrice(unit * item.quantity)}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary Card */}
          <div className="lg:col-span-4">
            <div className="sticky top-28 rounded-2xl border border-[#F2DC9B] bg-[#FEF9E7] p-6">
              <h2 className="text-lg font-bold text-[#047857]">Order Summary</h2>

              <div className="mt-4 space-y-2.5 border-b border-[#F2DC9B] pb-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-neutral-600">Subtotal ({count} items)</span>
                  <span className="font-bold text-neutral-900">{formatPrice(subtotal)}</span>
                </div>
                <div className="flex justify-between text-xs text-neutral-600">
                  <span>Delivery Charge</span>
                  <span>চেকআউটে নির্ধারিত হবে</span>
                </div>
              </div>

              <p className="mt-3 text-xs text-neutral-600">
                Shop Pickup ফ্রি · কুষ্টিয়া ৫০৳ · সারাদেশ ১২০৳
              </p>

              <Link
                href="/checkout"
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-[#047857] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#065F46]"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
