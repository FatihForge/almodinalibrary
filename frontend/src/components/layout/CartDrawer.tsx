'use client';

import { formatPrice, getEffectivePrice, resolveImageUrl } from '@/lib/format';
import { useCartStore } from '@/store/useCartStore';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export function CartDrawer() {
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    getSubtotal,
    getTotalCount,
  } = useCartStore();

  const subtotal = getSubtotal();
  const count = getTotalCount();

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <div className="fixed inset-0 z-50">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={closeDrawer}
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed top-0 right-0 bottom-0 flex w-full max-w-md flex-col bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b-2 border-[#DDA326]/40 bg-[#0A4A35] px-5 py-4 text-white">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="h-5 w-5 text-[#F5D37E]" />
                <h2 className="text-base font-bold">
                  Your Cart <span className="text-sm font-normal text-[#F5D37E]">({count})</span>
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                aria-label="Close cart drawer"
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DDA326]/40 bg-[#063324] text-[#F5D37E] hover:bg-[#DDA326] hover:text-[#063324]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4">
              {items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#EED89B] bg-[#FCF5DF] text-[#C88F18]">
                    <ShoppingBag className="h-7 w-7" />
                  </div>
                  <p className="mt-4 text-sm font-bold text-[#0A4A35]">Your cart is empty</p>
                  <p className="mt-1 text-xs text-[#5C5B57]">
                    পছন্দের বই, আতর বা গিফট আইটেম যোগ করুন
                  </p>
                  <Link
                    href="/shop"
                    onClick={closeDrawer}
                    className="mt-5 rounded-full bg-[#DDA326] px-6 py-2.5 text-xs font-bold text-[#063324] transition hover:bg-[#E7B541]"
                  >
                    Browse Shop
                  </Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {items.map((item) => {
                    const unit = getEffectivePrice(item.price, item.discountPrice);
                    return (
                      <div
                        key={`${item.productId}-${item.variantId || 'default'}`}
                        className="flex gap-3 rounded-2xl border border-[#EED89B] bg-white p-3"
                      >
                        <Link
                          href={`/product/${item.slug}`}
                          onClick={closeDrawer}
                          className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl border border-[#EED89B] bg-[#FAF8F3]"
                        >
                          <Image
                            src={resolveImageUrl(item.image)}
                            alt={item.titleBn || item.title}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        </Link>

                        <div className="flex min-w-0 flex-1 flex-col justify-between">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <Link
                                href={`/product/${item.slug}`}
                                onClick={closeDrawer}
                                className="line-clamp-1 text-sm font-semibold text-[#18181B] hover:text-[#0A4A35]"
                              >
                                {item.titleBn || item.title}
                              </Link>
                              {item.variantName && (
                                <p className="text-[11px] font-semibold text-[#C88F18]">
                                  Variant: {item.variantName}
                                </p>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => removeItem(item.productId, item.variantId)}
                              aria-label="Remove item"
                              className="rounded-lg p-1 text-[#8A857C] transition hover:bg-rose-50 hover:text-rose-600"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <div className="mt-2 flex items-center justify-between">
                            <div className="inline-flex items-center rounded-full border border-[#EED89B] bg-[#FCF5DF] p-0.5">
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(item.productId, item.quantity - 1, item.variantId)
                                }
                                aria-label="Decrease quantity"
                                className="flex h-6 w-6 items-center justify-center rounded-full bg-white text-[#18181B]"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-7 text-center text-xs font-bold text-[#18181B]">
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  updateQuantity(item.productId, item.quantity + 1, item.variantId)
                                }
                                aria-label="Increase quantity"
                                className="flex h-6 w-6 items-center justify-center rounded-full bg-[#0A4A35] text-white"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>

                            <p className="text-sm font-bold text-[#0A4A35]">
                              {formatPrice(unit * item.quantity)}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-[#EED89B] bg-[#FCF5DF] p-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold text-[#5C5B57]">Subtotal</span>
                  <span className="text-lg font-bold text-[#0A4A35]">
                    {formatPrice(subtotal)}
                  </span>
                </div>
                <p className="mt-1 text-xs text-[#5C5B57]">
                  Delivery: Pickup Free · কুষ্টিয়া ৫০৳ · সারাদেশ ১২০৳
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <Link
                    href="/cart"
                    onClick={closeDrawer}
                    className="flex items-center justify-center rounded-full border border-[#0A4A35] bg-white py-2.5 text-xs font-bold text-[#0A4A35] transition hover:bg-[#FAF8F3]"
                  >
                    View Cart
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={closeDrawer}
                    className="flex items-center justify-center rounded-full bg-[#DDA326] py-2.5 text-xs font-bold text-[#063324] shadow-sm transition hover:bg-[#E7B541]"
                  >
                    Order Now →
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
