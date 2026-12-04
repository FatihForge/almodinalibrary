'use client';

import { catalogApi } from '@/lib/endpoints';
import {
  formatPrice,
  getDiscountPercentage,
  getEffectivePrice,
  getHybridCategoryLabel,
  resolveImageUrl,
} from '@/lib/format';
import { useAuthStore } from '@/store/useAuthStore';
import { useCartStore } from '@/store/useCartStore';
import { useToastStore } from '@/store/useToastStore';
import { useWishlistStore } from '@/store/useWishlistStore';
import { Product, ProductSummary, ProductVariant, Review } from '@/types/api.types';
import {
  BookOpen,
  CheckCircle2,
  Heart,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  Truck,
  Zap,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ProductCard } from './ProductCard';

interface ProductDetailViewProps {
  product: Product;
  relatedProducts: ProductSummary[];
  initialReviews: Review[];
}

export function ProductDetailView({
  product,
  relatedProducts,
  initialReviews,
}: ProductDetailViewProps) {
  const router = useRouter();
  const { user } = useAuthStore();
  const addItem = useCartStore((s) => s.addItem);
  const closeCartDrawer = useCartStore((s) => s.closeDrawer);
  const showToast = useToastStore((s) => s.show);
  const hasWish = useWishlistStore((s) => s.has(product._id));
  const toggleWishlist = useWishlistStore((s) => s.toggle);

  const images = product.images?.length ? product.images : [''];
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
    product.variants?.length
      ? product.variants.find((v) => v.stock > 0) || product.variants[0]
      : null
  );
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'description' | 'specs' | 'reviews'>('description');

  const [reviews, setReviews] = useState<Review[]>(initialReviews);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const basePrice = selectedVariant ? selectedVariant.price : product.price;
  const discPrice = selectedVariant ? selectedVariant.discountPrice : product.discountPrice;
  const effectivePrice = getEffectivePrice(basePrice, discPrice);
  const discountPct = getDiscountPercentage(basePrice, discPrice);
  const availableStock = selectedVariant ? selectedVariant.stock : product.stock;
  const isOutOfStock = availableStock <= 0;

  const handleAddToCart = async () => {
    if (isOutOfStock) return;
    await addItem(product, quantity, selectedVariant?._id);
    showToast(`${product.titleBn || product.title} কার্টে যোগ হয়েছে`);
  };

  const handleOrderNow = async () => {
    if (isOutOfStock) return;
    await addItem(product, quantity, selectedVariant?._id);
    closeCartDrawer();
    router.push('/checkout');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push('/login');
      return;
    }
    try {
      setIsSubmittingReview(true);
      await catalogApi.submitReview(product._id, {
        rating: reviewRating,
        comment: reviewComment.trim() || undefined,
      });
      const updated = await catalogApi.getProductReviews(product._id);
      setReviews(updated.data || []);
      setReviewComment('');
      showToast('আপনার রিভিউ সফলভাবে যোগ হয়েছে');
    } catch {
      showToast('রিভিউ সাবমিট করা যায়নি', 'error');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-3.5 py-6 pb-24 sm:px-6 sm:py-8 md:pb-12">
      {/* Breadcrumb */}
      <nav className="mb-5 flex flex-wrap items-center gap-2 text-xs text-neutral-500">
        <Link href="/" className="hover:text-[#047857]">
          Home
        </Link>
        <span>/</span>
        {product.category && (
          <>
            <Link
              href={`/category/${product.category.slug}`}
              className="hover:text-[#047857]"
            >
              {getHybridCategoryLabel(product.category)}
            </Link>
            <span>/</span>
          </>
        )}
        <span className="truncate font-semibold text-neutral-800">
          {product.titleBn || product.title}
        </span>
      </nav>

      {/* Main Split Grid */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left: Image Gallery */}
        <div className="space-y-3 lg:col-span-5">
          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl border border-neutral-200 bg-neutral-50">
            <Image
              src={resolveImageUrl(images[activeImageIdx])}
              alt={product.titleBn || product.title}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 42vw"
              className="object-cover"
            />
            {discountPct > 0 && (
              <span className="absolute top-3 left-3 rounded-full bg-[#E5A923] px-3 py-1 text-xs font-extrabold text-neutral-950 shadow-xs">
                -{discountPct}% OFF
              </span>
            )}
            <button
              type="button"
              onClick={async () => {
                const added = await toggleWishlist(product._id);
                showToast(added ? 'উইশলিস্টে সেভ হয়েছে' : 'উইশলিস্ট থেকে সরানো হয়েছে');
              }}
              aria-label="Wishlist"
              className="absolute top-3 right-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-neutral-600 shadow-sm hover:text-rose-600"
            >
              <Heart className={`h-5 w-5 ${hasWish ? 'fill-rose-500 text-rose-500' : ''}`} />
            </button>
          </div>

          {images.length > 1 && (
            <div className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`relative h-18 w-14 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                    idx === activeImageIdx
                      ? 'border-[#047857]'
                      : 'border-neutral-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  <Image
                    src={resolveImageUrl(img)}
                    alt={`Thumbnail ${idx + 1}`}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Info & Actions */}
        <div className="space-y-5 lg:col-span-7">
          <div>
            {product.category && (
              <Link
                href={`/category/${product.category.slug}`}
                className="text-xs font-bold tracking-wider text-[#D49514] uppercase hover:underline"
              >
                {getHybridCategoryLabel(product.category)}
              </Link>
            )}

            <h1 className="mt-1 text-2xl font-bold text-neutral-900 sm:text-3xl">
              {product.titleBn || product.title}
            </h1>

            {product.titleBn && product.title !== product.titleBn && (
              <p className="mt-0.5 text-sm font-medium text-neutral-500">{product.title}</p>
            )}

            {product.bookDetails?.authorName && (
              <p className="mt-2 text-sm text-neutral-600">
                লেখক: <span className="font-bold text-[#047857]">{product.bookDetails.authorName}</span>
                {product.bookDetails.publisherName && (
                  <>
                    {' '}
                    · প্রকাশনী:{' '}
                    <span className="font-semibold text-neutral-800">
                      {product.bookDetails.publisherName}
                    </span>
                  </>
                )}
              </p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                  isOutOfStock
                    ? 'bg-rose-50 text-rose-700'
                    : 'bg-emerald-50 text-[#047857]'
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                {isOutOfStock ? 'Out of Stock' : `In Stock (${availableStock})`}
              </span>

              {product.ratingsCount > 0 && (
                <div className="inline-flex items-center gap-1 text-sm text-neutral-700">
                  <Star className="h-4 w-4 fill-[#E5A923] text-[#E5A923]" />
                  <span className="font-bold">{product.ratingsAverage.toFixed(1)}</span>
                  <span className="text-neutral-500">({product.ratingsCount} Reviews)</span>
                </div>
              )}
            </div>
          </div>

          {/* Price Block */}
          <div className="flex items-baseline gap-3 border-y border-neutral-100 py-4">
            <span className="text-3xl font-extrabold text-[#047857]">
              {formatPrice(effectivePrice)}
            </span>
            {discountPct > 0 && (
              <span className="text-lg text-neutral-400 line-through">
                {formatPrice(basePrice)}
              </span>
            )}
          </div>

          {product.shortDescription && (
            <p className="text-sm leading-relaxed text-neutral-700">
              {product.shortDescription}
            </p>
          )}

          {/* Variant Pills */}
          {product.variants && product.variants.length > 0 && (
            <div>
              <p className="text-sm font-bold text-neutral-800">Select Option / Size:</p>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {product.variants.map((v) => {
                  const isSel = selectedVariant?._id === v._id;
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
                      className={`rounded-full border px-4 py-2 text-xs font-bold transition ${
                        v.stock <= 0
                          ? 'cursor-not-allowed border-neutral-200 bg-neutral-100 text-neutral-400 line-through'
                          : isSel
                            ? 'border-[#047857] bg-[#047857] text-white shadow-xs'
                            : 'border-neutral-200 bg-white text-neutral-800 hover:border-[#047857]'
                      }`}
                    >
                      {v.nameBn || v.name} · {formatPrice(vPrice)}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity + Desktop Actions */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <div className="inline-flex items-center rounded-full border border-neutral-200 bg-neutral-50 p-1">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-neutral-800 shadow-2xs"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center text-sm font-bold">{quantity}</span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(Math.max(1, availableStock), q + 1))}
                aria-label="Increase quantity"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[#047857] text-white"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleAddToCart}
              className="hidden items-center gap-2 rounded-full border border-[#047857] bg-white px-6 py-3 text-sm font-bold text-[#047857] transition hover:bg-emerald-50 disabled:opacity-50 md:inline-flex"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Add to Cart</span>
            </button>

            <button
              type="button"
              disabled={isOutOfStock}
              onClick={handleOrderNow}
              className="hidden items-center gap-2 rounded-full bg-[#E5A923] px-7 py-3 text-sm font-bold text-neutral-950 shadow-sm transition hover:bg-[#D49514] disabled:opacity-50 md:inline-flex"
            >
              <Zap className="h-4 w-4" />
              <span>Order Now</span>
            </button>
          </div>

          {/* Delivery Note */}
          <div className="flex items-start gap-3 rounded-2xl border border-[#F2DC9B] bg-[#FEF9E7] p-4 text-xs text-neutral-700">
            <Truck className="mt-0.5 h-5 w-5 shrink-0 text-[#047857]" />
            <div>
              <p className="font-bold text-[#047857]">হোম ডেলিভারি ও পেমেন্ট</p>
              <p className="mt-0.5">
                Shop Pickup ফ্রি · কুষ্টিয়া ৫০৳ · সারাদেশে ১২০৳। পেমেন্ট: COD, bKash, Nagad বা Rocket।
              </p>
            </div>
          </div>

          {/* Description / Specs / Reviews Tabs */}
          <div className="pt-4">
            <div className="flex border-b border-neutral-200">
              {[
                { id: 'description', label: 'Description' },
                { id: 'specs', label: 'Specifications' },
                { id: 'reviews', label: `Reviews (${reviews.length})` },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`border-b-2 px-4 py-2.5 text-sm font-bold transition ${
                    activeTab === tab.id
                      ? 'border-[#047857] text-[#047857]'
                      : 'border-transparent text-neutral-500 hover:text-neutral-800'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="py-5">
              {activeTab === 'description' && (
                <div className="prose prose-sm max-w-none whitespace-pre-line text-neutral-700">
                  {product.description || product.shortDescription || 'No detailed description added yet.'}
                </div>
              )}

              {activeTab === 'specs' && (
                <div className="overflow-hidden rounded-xl border border-neutral-200">
                  <table className="w-full text-left text-sm">
                    <tbody className="divide-y divide-neutral-100">
                      {product.sku && (
                        <tr>
                          <th className="w-40 bg-neutral-50 px-4 py-2.5 font-semibold text-neutral-600">
                            SKU
                          </th>
                          <td className="px-4 py-2.5 text-neutral-900">{product.sku}</td>
                        </tr>
                      )}
                      {product.bookDetails?.authorName && (
                        <tr>
                          <th className="w-40 bg-neutral-50 px-4 py-2.5 font-semibold text-neutral-600">
                            লেখক (Author)
                          </th>
                          <td className="px-4 py-2.5 text-neutral-900">
                            {product.bookDetails.authorName}
                          </td>
                        </tr>
                      )}
                      {product.bookDetails?.publisherName && (
                        <tr>
                          <th className="w-40 bg-neutral-50 px-4 py-2.5 font-semibold text-neutral-600">
                            প্রকাশনী (Publisher)
                          </th>
                          <td className="px-4 py-2.5 text-neutral-900">
                            {product.bookDetails.publisherName}
                          </td>
                        </tr>
                      )}
                      {product.bookDetails?.pages && (
                        <tr>
                          <th className="w-40 bg-neutral-50 px-4 py-2.5 font-semibold text-neutral-600">
                            Pages
                          </th>
                          <td className="px-4 py-2.5 text-neutral-900">
                            {product.bookDetails.pages}
                          </td>
                        </tr>
                      )}
                      {product.bookDetails?.edition && (
                        <tr>
                          <th className="w-40 bg-neutral-50 px-4 py-2.5 font-semibold text-neutral-600">
                            Edition
                          </th>
                          <td className="px-4 py-2.5 text-neutral-900">
                            {product.bookDetails.edition}
                          </td>
                        </tr>
                      )}
                      {product.bookDetails?.coverType && (
                        <tr>
                          <th className="w-40 bg-neutral-50 px-4 py-2.5 font-semibold text-neutral-600">
                            Binding
                          </th>
                          <td className="px-4 py-2.5 capitalize text-neutral-900">
                            {product.bookDetails.coverType}
                          </td>
                        </tr>
                      )}
                      {product.bookDetails?.isbn && (
                        <tr>
                          <th className="w-40 bg-neutral-50 px-4 py-2.5 font-semibold text-neutral-600">
                            ISBN
                          </th>
                          <td className="px-4 py-2.5 text-neutral-900">
                            {product.bookDetails.isbn}
                          </td>
                        </tr>
                      )}
                      <tr>
                        <th className="w-40 bg-neutral-50 px-4 py-2.5 font-semibold text-neutral-600">
                          Category
                        </th>
                        <td className="px-4 py-2.5 text-neutral-900">
                          {product.category ? getHybridCategoryLabel(product.category) : '-'}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === 'reviews' && (
                <div className="space-y-6">
                  {/* Write Review */}
                  <form
                    onSubmit={handleReviewSubmit}
                    className="rounded-2xl border border-neutral-200 bg-neutral-50 p-4 space-y-3"
                  >
                    <p className="text-sm font-bold text-neutral-900">
                      {user ? 'আপনার রিভিউ লিখুন' : 'রিভিউ দিতে লগইন করুন'}
                    </p>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setReviewRating(star)}
                          className="p-0.5"
                        >
                          <Star
                            className={`h-5 w-5 ${
                              star <= reviewRating
                                ? 'fill-[#E5A923] text-[#E5A923]'
                                : 'text-neutral-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows={3}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="পণ্যটি সম্পর্কে আপনার মতামত লিখুন..."
                      className="w-full rounded-xl border border-neutral-200 bg-white p-3 text-sm focus:border-[#047857] focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={isSubmittingReview}
                      className="rounded-full bg-[#047857] px-5 py-2 text-xs font-bold text-white hover:bg-[#065F46] disabled:opacity-50"
                    >
                      {user ? (isSubmittingReview ? 'Submitting...' : 'Submit Review') : 'Login to Review'}
                    </button>
                  </form>

                  {/* Review List */}
                  {reviews.length === 0 ? (
                    <p className="text-sm text-neutral-500">এখনো কোনো রিভিউ দেওয়া হয়নি।</p>
                  ) : (
                    <div className="space-y-3">
                      {reviews.map((rev) => (
                        <div
                          key={rev._id}
                          className="rounded-xl border border-neutral-200 bg-white p-4"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-neutral-900">
                              {rev.user?.name || 'Customer'}
                            </span>
                            <div className="flex items-center gap-0.5">
                              {Array.from({ length: rev.rating }).map((_, i) => (
                                <Star
                                  key={i}
                                  className="h-3.5 w-3.5 fill-[#E5A923] text-[#E5A923]"
                                />
                              ))}
                            </div>
                          </div>
                          {rev.comment && (
                            <p className="mt-1.5 text-sm text-neutral-700">{rev.comment}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-12 space-y-5 border-t border-neutral-200 pt-8">
          <div className="flex items-center gap-2">
            <BookOpen className="h-5 w-5 text-[#047857]" />
            <h2 className="text-xl font-bold text-neutral-900">Related Products</h2>
          </div>
          <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
            {relatedProducts.map((item) => (
              <ProductCard key={item._id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Action Bar (only on Product Detail page) */}
      <div className="no-print fixed right-0 bottom-0 left-0 z-30 border-t border-neutral-200 bg-white/95 px-3.5 py-2.5 backdrop-blur-md md:hidden">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#047857] bg-white py-2.5 text-xs font-bold text-[#047857] disabled:opacity-50"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Add to Cart</span>
          </button>
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleOrderNow}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#E5A923] py-2.5 text-xs font-extrabold text-neutral-950 shadow-sm disabled:opacity-50"
          >
            <Zap className="h-4 w-4" />
            <span>Order Now · {formatPrice(effectivePrice * quantity)}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
