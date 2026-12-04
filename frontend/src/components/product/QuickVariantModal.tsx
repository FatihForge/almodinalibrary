'use client';

import { formatPrice, getEffectivePrice, resolveImageUrl } from '@/lib/format';
import { useCartStore } from '@/store/useCartStore';
import { useQuickVariantStore } from '@/store/useQuickVariantStore';
import { useToastStore } from '@/store/useToastStore';
import { ProductVariant } from '@/types/api.types';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, X, Zap } from 'lucide-react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export function QuickVariantModal() {
  const router = useRouter();
  const { product, close } = useQuickVariantStore();
  const addItem = useCartStore((s) => s.addItem);
  const closeCartDrawer = useCartStore((s) => s.closeDrawer);
  const showToast = useToastStore((s) => s.show);

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product?.variants && product.variants.length > 0) {
      const firstInStock = product.variants.find((v) => v.stock > 0) || product.variants[0];
      setSelectedVariant(firstInStock);
      setQuantity(1);
    } else {
      setSelectedVariant(null);
    }
  }, [product]);

  if (!product) return null;

  const activePrice = selectedVariant
    ? getEffectivePrice(selectedVariant.price, selectedVariant.discountPrice)
    : getEffectivePrice(product.price, product.discountPrice);
  const activeStock = selectedVariant ? selectedVariant.stock : product.stock;

  const handleAddToCart = async () => {
    if (!selectedVariant || activeStock <= 0) return;
    await addItem(product, quantity, selectedVariant._id);
    showToast(`${product.titleBn || product.title} (${selectedVariant.name}) কার্টে যোগ হয়েছে`);
    close();
  };

  const handleOrderNow = async () => {
    if (!selectedVariant || activeStock <= 0) return;
    await addItem(product, quantity, selectedVariant._id);
    closeCartDrawer();
    close();
    router.push('/checkout');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={close}
          className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
        />

        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          className="relative z-10 w-full max-w-md rounded-t-3xl border-2 border-[#DDA326]/50 bg-white p-5 shadow-2xl sm:rounded-3xl"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl border border-[#EED89B] bg-[#FAF8F3]">
                <Image
                  src={resolveImageUrl(product.images?.[0])}
                  alt={product.titleBn || product.title}
                  fill
                  sizes="56px"
                  className="object-cover"
                />
              </div>
              <div>
                <h3 className="line-clamp-2 text-sm font-bold text-[#18181B]">
                  {product.titleBn || product.title}
                </h3>
                <p className="mt-1 text-base font-bold text-[#0A4A35]">
                  {formatPrice(activePrice)}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={close}
              aria-label="Close variant selector"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EED89B] text-[#5C5B57] hover:text-[#18181B]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-5">
            <p className="text-xs font-semibold text-[#5C5B57]">
              ভ্যারিয়েন্ট / সাইজ বেছে নিন:
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {product.variants?.map((v) => {
                const isSelected = selectedVariant?._id === v._id;
                const vPrice = getEffectivePrice(v.price, v.discountPrice);
                return (
                  <button
                    key={v._id}
                    type="button"
                    disabled={v.stock <= 0}
                    onClick={() => {
                      setSelectedVariant(v);
                      setQuantity(1);
                    }}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                      v.stock <= 0
                        ? 'cursor-not-allowed border-[#EED89B] bg-[#FAF8F3] text-[#8A857C] line-through'
                        : isSelected
                          ? 'border-[#0A4A35] bg-[#0A4A35] text-[#F5D37E] shadow-xs'
                          : 'border-[#EED89B] bg-[#FCF5DF]/50 text-[#18181B] hover:border-[#DDA326]'
                    }`}
                  >
                    {v.nameBn || v.name} · {formatPrice(vPrice)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between border-y border-[#FCF5DF] py-3">
            <span className="text-xs font-semibold text-[#5C5B57]">
              পরিমাণ (Stock: {activeStock})
            </span>
            <div className="inline-flex items-center rounded-full border border-[#EED89B] bg-[#FCF5DF] p-1">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#18181B]"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-8 text-center text-sm font-bold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(Math.max(1, activeStock), q + 1))}
                className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0A4A35] text-white"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              disabled={activeStock <= 0}
              onClick={handleAddToCart}
              className="flex items-center justify-center gap-1.5 rounded-full border border-[#0A4A35] bg-white py-2.5 text-xs font-bold text-[#0A4A35] transition hover:bg-[#FCF5DF] disabled:opacity-50"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Add to Cart</span>
            </button>
            <button
              type="button"
              disabled={activeStock <= 0}
              onClick={handleOrderNow}
              className="flex items-center justify-center gap-1.5 rounded-full bg-[#DDA326] py-2.5 text-xs font-bold text-[#063324] shadow-sm transition hover:bg-[#E7B541] disabled:opacity-50"
            >
              <Zap className="h-3.5 w-3.5" />
              <span>Order Now</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
