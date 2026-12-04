'use client';

import { getHybridCategoryLabel } from '@/lib/format';
import { Author, CategoryNode, PaginationMeta, ProductSummary, Publisher } from '@/types/api.types';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Filter, SlidersHorizontal, X } from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { ProductCard } from './ProductCard';

interface CatalogBrowserProps {
  title: string;
  subtitle?: string;
  products: ProductSummary[];
  meta?: PaginationMeta;
  categories: CategoryNode[];
  authors?: Author[];
  publishers?: Publisher[];
  activeCategory?: CategoryNode | null;
  subCategories?: CategoryNode[];
  lockedCategorySlug?: string;
  defaultSort?: string;
}

export function CatalogBrowser({
  title,
  subtitle,
  products,
  meta,
  categories,
  authors = [],
  publishers = [],
  subCategories = [],
  lockedCategorySlug,
  defaultSort = 'newest',
}: CatalogBrowserProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');

  const currentSort = searchParams.get('sort') || defaultSort;
  const currentSearch = searchParams.get('search') || '';
  const currentCategory = lockedCategorySlug || searchParams.get('category') || '';
  const currentAuthor = searchParams.get('author') || '';
  const currentPublisher = searchParams.get('publisher') || '';
  const currentInStock = searchParams.get('inStock') === 'true';

  const updateParams = (updates: Record<string, string | null>, resetPage = true) => {
    const next = new URLSearchParams(searchParams.toString());
    if (resetPage) next.delete('page');

    Object.entries(updates).forEach(([key, val]) => {
      if (val === null || val === '') {
        next.delete(key);
      } else {
        next.set(key, val);
      }
    });

    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  const handlePriceApply = (e: React.FormEvent) => {
    e.preventDefault();
    updateParams({
      minPrice: minPrice.trim() || null,
      maxPrice: maxPrice.trim() || null,
    });
    setMobileFilterOpen(false);
  };

  const clearAllFilters = () => {
    setMinPrice('');
    setMaxPrice('');
    router.push(pathname);
    setMobileFilterOpen(false);
  };

  const filterSidebarContent = (
    <div className="space-y-6">
      {/* In Stock Toggle */}
      <label className="flex cursor-pointer items-center justify-between rounded-xl border border-neutral-200 bg-neutral-50 px-3.5 py-2.5">
        <span className="text-sm font-semibold text-neutral-800">In Stock Only</span>
        <button
          type="button"
          role="switch"
          aria-checked={currentInStock}
          onClick={() => updateParams({ inStock: currentInStock ? null : 'true' })}
          className={`flex h-6 w-11 items-center rounded-full p-0.5 transition ${
            currentInStock ? 'bg-[#047857]' : 'bg-neutral-300'
          }`}
        >
          <span
            className={`h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
              currentInStock ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </label>

      {/* Price Range */}
      <div>
        <h3 className="text-xs font-bold tracking-wider text-neutral-500 uppercase">
          Price Range (BDT)
        </h3>
        <form onSubmit={handlePriceApply} className="mt-2.5 space-y-2.5">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min={0}
              placeholder="Min ৳"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-[#047857] focus:outline-none"
            />
            <input
              type="number"
              min={0}
              placeholder="Max ৳"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="w-full rounded-lg border border-neutral-200 px-3 py-2 text-sm focus:border-[#047857] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="w-full rounded-lg bg-[#047857] py-2 text-xs font-bold text-white transition hover:bg-[#065F46]"
          >
            Apply Price
          </button>
        </form>
      </div>

      {/* Categories (only when not locked on a leaf category page) */}
      {!lockedCategorySlug && categories.length > 0 && (
        <div>
          <h3 className="text-xs font-bold tracking-wider text-neutral-500 uppercase">
            Categories
          </h3>
          <ul className="mt-2.5 max-h-64 space-y-1 overflow-y-auto pr-1">
            <li>
              <button
                type="button"
                onClick={() => {
                  updateParams({ category: null });
                  setMobileFilterOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-sm transition ${
                  !currentCategory
                    ? 'bg-emerald-50 font-bold text-[#047857]'
                    : 'text-neutral-700 hover:bg-neutral-50'
                }`}
              >
                <span>All Categories</span>
                {!currentCategory && <Check className="h-3.5 w-3.5" />}
              </button>
            </li>
            {categories.map((cat) => (
              <li key={cat._id}>
                <button
                  type="button"
                  onClick={() => {
                    updateParams({ category: cat.slug });
                    setMobileFilterOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-sm transition ${
                    currentCategory === cat.slug
                      ? 'bg-emerald-50 font-bold text-[#047857]'
                      : 'text-neutral-700 hover:bg-neutral-50'
                  }`}
                >
                  <span>{getHybridCategoryLabel(cat)}</span>
                  {currentCategory === cat.slug && <Check className="h-3.5 w-3.5" />}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Authors */}
      {authors.length > 0 && (
        <div>
          <h3 className="text-xs font-bold tracking-wider text-neutral-500 uppercase">
            লেখক / Authors
          </h3>
          <select
            value={currentAuthor}
            onChange={(e) => {
              updateParams({ author: e.target.value || null });
              setMobileFilterOpen(false);
            }}
            className="mt-2 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-800 focus:border-[#047857] focus:outline-none"
          >
            <option value="">All Authors</option>
            {authors.map((a) => (
              <option key={a._id} value={a._id}>
                {a.nameBn || a.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Publishers */}
      {publishers.length > 0 && (
        <div>
          <h3 className="text-xs font-bold tracking-wider text-neutral-500 uppercase">
            প্রকাশনী / Publishers
          </h3>
          <select
            value={currentPublisher}
            onChange={(e) => {
              updateParams({ publisher: e.target.value || null });
              setMobileFilterOpen(false);
            }}
            className="mt-2 w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm text-neutral-800 focus:border-[#047857] focus:outline-none"
          >
            <option value="">All Publishers</option>
            {publishers.map((p) => (
              <option key={p._id} value={p._id}>
                {p.nameBn || p.name}
              </option>
            ))}
          </select>
        </div>
      )}

      <button
        type="button"
        onClick={clearAllFilters}
        className="w-full rounded-lg border border-neutral-200 py-2 text-xs font-bold text-neutral-600 transition hover:bg-neutral-100"
      >
        Reset Filters
      </button>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-3.5 py-6 sm:px-6 sm:py-8">
      {/* Header Banner */}
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-neutral-200 pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold text-[#047857] sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-neutral-600">{subtitle}</p>}
          {currentSearch && (
            <p className="mt-1.5 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#047857]">
              <span>Search: &ldquo;{currentSearch}&rdquo;</span>
              <button
                type="button"
                onClick={() => updateParams({ search: null })}
                aria-label="Clear search"
                className="hover:text-rose-600"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </p>
          )}
        </div>

        {/* Controls: Mobile Filter Button + Sort */}
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 py-2 text-sm font-semibold text-neutral-800 lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4 text-[#047857]" />
            <span>Filters</span>
          </button>

          <div className="flex items-center gap-2">
            <span className="hidden text-xs font-semibold text-neutral-500 sm:inline">
              Sort:
            </span>
            <select
              value={currentSort}
              onChange={(e) => updateParams({ sort: e.target.value })}
              className="rounded-full border border-neutral-200 bg-white px-4 py-2 text-sm font-medium text-neutral-800 focus:border-[#047857] focus:outline-none"
            >
              <option value="newest">New Arrivals</option>
              <option value="bestseller">Best Seller</option>
              <option value="price_asc">Price - Low to High</option>
              <option value="price_desc">Price - High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Subcategories Strip if browsing a parent category */}
      {subCategories.length > 0 && (
        <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto pb-1">
          {subCategories.map((sub) => (
            <Link
              key={sub._id}
              href={`/category/${sub.slug}`}
              className="shrink-0 rounded-full border border-[#F2DC9B] bg-[#FEF9E7] px-4 py-1.5 text-sm font-semibold text-[#047857] transition hover:bg-[#E5A923] hover:text-neutral-950"
            >
              {getHybridCategoryLabel(sub)}
            </Link>
          ))}
        </div>
      )}

      {/* Main Layout: Sidebar + Product Grid */}
      <div className="grid gap-8 lg:grid-cols-12">
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-28 rounded-2xl border border-neutral-200 bg-white p-5">
            <div className="mb-4 flex items-center gap-2 border-b border-neutral-100 pb-3">
              <Filter className="h-4 w-4 text-[#047857]" />
              <h2 className="text-sm font-bold text-neutral-900">Filters</h2>
            </div>
            {filterSidebarContent}
          </div>
        </aside>

        <div className="lg:col-span-9">
          {meta && (
            <p className="mb-4 text-xs font-medium text-neutral-500">
              Showing {products.length} of {meta.total} products
            </p>
          )}

          {products.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-neutral-300 bg-neutral-50 px-6 py-16 text-center">
              <p className="text-base font-bold text-neutral-800">কোনো পণ্য পাওয়া যায়নি</p>
              <p className="mt-1 text-sm text-neutral-500">
                অন্য কোনো ক্যাটাগরি বা ফিল্টার দিয়ে আবার চেষ্টা করুন।
              </p>
              <button
                type="button"
                onClick={clearAllFilters}
                className="mt-4 rounded-full bg-[#047857] px-5 py-2 text-sm font-bold text-white"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 sm:gap-4">
              {products.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {meta && meta.totalPages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={meta.page <= 1}
                onClick={() => updateParams({ page: String(meta.page - 1) }, false)}
                className="rounded-full border border-neutral-200 px-4 py-2 text-xs font-bold text-neutral-700 disabled:opacity-40"
              >
                Previous
              </button>
              <span className="px-3 text-sm font-semibold text-neutral-700">
                Page {meta.page} of {meta.totalPages}
              </span>
              <button
                type="button"
                disabled={meta.page >= meta.totalPages}
                onClick={() => updateParams({ page: String(meta.page + 1) }, false)}
                className="rounded-full border border-neutral-200 px-4 py-2 text-xs font-bold text-neutral-700 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Mobile Slide-Up Filter Sheet */}
      <AnimatePresence>
        {mobileFilterOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileFilterOpen(false)}
              className="fixed inset-0 bg-black/45"
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="fixed right-0 bottom-0 left-0 max-h-[85vh] overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl"
            >
              <div className="mb-4 flex items-center justify-between border-b border-neutral-100 pb-3">
                <h2 className="text-base font-bold text-[#047857]">Filters</h2>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {filterSidebarContent}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
