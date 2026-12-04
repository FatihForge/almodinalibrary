'use client';

import { formatPrice, getDiscountPercentage, getEffectivePrice, resolveImageUrl } from '@/lib/format';
import { useCartStore } from '@/store/useCartStore';
import { useQuickVariantStore } from '@/store/useQuickVariantStore';
import { useToastStore } from '@/store/useToastStore';
import { useWishlistStore } from '@/store/useWishlistStore';
import { ProductSummary } from '@/types/api.types';
import { Heart, ShoppingBag, Star } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export function ProductCard({ product }: { product: ProductSummary }) {
  const addItem = useCartStore((s) => s.addItem);
  const openQuickVariant = useQuickVariantStore((s) => s.open);
  const showToast = useToastStore((s) => s.show);
  const hasWish = useWishlistStore((s) => s.has(product._id));
  const toggleWishlist = useWishlistStore((s) => s.toggle);

  const effectivePrice = getEffectivePrice(product.price, product.discountPrice);
  const discountPct = getDiscountPercentage(product.price, product.discountPrice);
  const hasVariants = Boolean(product.variants && product.variants.length > 0);
  const isOutOfStock = product.stock <= 0;

  const handleQuickAdd = async () => {
    if (isOutOfStock) return;
    if (hasVariants) {
      openQuickVariant(product);
      return;
    }
    await addItem(product, 1);
    showToast(`${product.titleBn || product.title} কার্টে যোগ হয়েছে`);
  };

  const handleWishlist = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const added = await toggleWishlist(product._id);
    showToast(added ? 'উইশলিস্টে সেভ হয়েছে' : 'উইশলিস্ট থেকে সরানো হয়েছে');
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-[#047857]/40 hover:shadow-lg">
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-neutral-50">
        <Link href={`/product/${product.slug}`} className="block h-full w-full">
          <Image
            src={resolveImageUrl(product.images?.[0])}
            alt={product.titleBn || product.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        </Link>

        <div className="pointer-events-none absolute top-2.5 left-2.5">
          {isOutOfStock ? (
            <span className="rounded bg-neutral-900/85 px-2 py-0.5 text-xs font-bold text-white">
              Out of Stock
            </span>
          ) : discountPct > 0 ? (
            <span className="rounded bg-[#E5A923] px-2 py-0.5 text-xs font-extrabold text-neutral-950 shadow-xs">
              -{discountPct}% ছাড়
            </span>
          ) : null}
        </div>

        <button
          type="button"
          onClick={handleWishlist}
          aria-label="Toggle wishlist"
          className="absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-neutral-600 shadow-xs transition hover:scale-105 hover:text-rose-600"
        >
          <Heart
            className={`h-4 w-4 transition ${hasWish ? 'fill-rose-500 text-rose-500' : ''}`}
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col justify-between p-3.5">
        <div>
          <p className="truncate text-xs font-medium text-[#D49514]">
            {product.bookDetails?.authorName ||
              product.category?.nameBn ||
              product.category?.name ||
              'Al-Madina'}
          </p>

          <Link
            href={`/product/${product.slug}`}
            className="mt-0.5 line-clamp-2 min-h-[2.7rem] text-[15px] font-semibold leading-snug text-neutral-900 transition hover:text-[#047857]"
          >
            {product.titleBn || product.title}
          </Link>

          {product.ratingsCount && product.ratingsCount > 0 ? (
            <div className="mt-1 flex items-center gap-1 text-xs text-neutral-600">
              <Star className="h-3.5 w-3.5 fill-[#E5A923] text-[#E5A923]" />
              <span className="font-semibold text-neutral-900">
                {product.ratingsAverage?.toFixed(1)}
              </span>
              <span>({product.ratingsCount})</span>
            </div>
          ) : null}
        </div>

        <div className="mt-3 flex items-end justify-between gap-2 border-t border-neutral-100 pt-2.5">
          <div>
            <p className="text-base font-bold text-[#047857]">
              {formatPrice(effectivePrice)}
            </p>
            {discountPct > 0 && (
              <p className="text-xs text-neutral-400 line-through">
                {formatPrice(product.price)}
              </p>
            )}
          </div>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleQuickAdd}
            aria-label={hasVariants ? 'Select variant' : 'Add to cart'}
            className={`flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full px-3.5 text-xs font-bold transition ${
              isOutOfStock
                ? 'cursor-not-allowed bg-neutral-100 text-neutral-400'
                : 'bg-[#047857] text-white hover:bg-[#E5A923] hover:text-neutral-950 active:scale-95'
            }`}
          >
            <ShoppingBag className="h-4 w-4" />
            <span className="hidden sm:inline">{hasVariants ? 'Select' : 'Add'}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
