'use client';

import {
  FlatCategoryOption,
  PRODUCT_TYPE_LABELS,
  flattenCategoryTree,
} from '@/components/admin/AdminBadges';
import { ProductFormModal } from '@/components/admin/ProductFormModal';
import { ApiClientError } from '@/lib/api';
import { adminApi, catalogApi } from '@/lib/endpoints';
import { formatPrice, getEffectivePrice, resolveImageUrl } from '@/lib/format';
import { useToastStore } from '@/store/useToastStore';
import { Author, PaginationMeta, Product, ProductType, Publisher } from '@/types/api.types';
import { Check, Edit3, Package, Plus, Search, Trash2 } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import React, { Suspense, useCallback, useEffect, useState } from 'react';

function AdminProductsContent() {
  const searchParams = useSearchParams();
  const showToast = useToastStore((s) => s.show);

  const [products, setProducts] = useState<Product[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [categories, setCategories] = useState<FlatCategoryOption[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [publishers, setPublishers] = useState<Publisher[]>([]);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  // Modal state
  const [modalOpen, setModalOpen] = useState(searchParams.get('new') === '1');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Quick stock edit
  const [stockDrafts, setStockDrafts] = useState<Record<string, string>>({});

  const loadMetaOptions = useCallback(async () => {
    try {
      const [catRes, authRes, pubRes] = await Promise.all([
        adminApi.getCategories('tree'),
        catalogApi.getAuthors(),
        catalogApi.getPublishers(),
      ]);
      setCategories(flattenCategoryTree(catRes.data || []));
      setAuthors(authRes.data || []);
      setPublishers(pubRes.data || []);
    } catch {
      // handled gracefully
    }
  }, []);

  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminApi.getProducts({
        page,
        limit: 20,
        search: search.trim() || undefined,
        category: categoryFilter || undefined,
        productType: typeFilter || undefined,
      });
      setProducts(res.data || []);
      setMeta(res.meta || null);
      const map: Record<string, string> = {};
      (res.data || []).forEach((p) => {
        map[p._id] = String(p.stock);
      });
      setStockDrafts(map);
    } catch {
      showToast('প্রোডাক্ট লোড করতে সমস্যা হয়েছে।');
    } finally {
      setLoading(false);
    }
  }, [page, search, categoryFilter, typeFilter, showToast]);

  useEffect(() => {
    loadMetaOptions();
  }, [loadMetaOptions]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      setEditingProduct(null);
      setModalOpen(true);
    }
  }, [searchParams]);

  const handleQuickStockSave = async (product: Product) => {
    const val = parseInt(stockDrafts[product._id] ?? String(product.stock), 10);
    if (Number.isNaN(val) || val < 0) {
      showToast('সঠিক স্টক সংখ্যা দিন।');
      return;
    }
    try {
      await adminApi.updateStock(product._id, { stock: val });
      showToast('স্টক আপডেট হয়েছে!');
      loadProducts();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'স্টক আপডেট ব্যর্থ');
    }
  };

  const handleDelete = async (product: Product) => {
    if (!window.confirm(`"${product.title}" ডিলিট করতে নিশ্চিত?`)) return;
    try {
      await adminApi.deleteProduct(product._id);
      showToast('প্রোডাক্ট ডিলিট হয়েছে');
      loadProducts();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'ডিলিট করা যায়নি');
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-1 flex-wrap items-center gap-2.5">
          <div className="relative min-w-[200px] flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search title, author, publisher..."
              className="w-full rounded-xl border border-neutral-200 py-2 pr-3 pl-9 text-xs focus:border-[#047857] focus:outline-none"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-neutral-200 px-3 py-2 text-xs focus:border-[#047857] focus:outline-none"
          >
            <option value="">All Types</option>
            {(Object.keys(PRODUCT_TYPE_LABELS) as ProductType[]).map((pt) => (
              <option key={pt} value={pt}>
                {PRODUCT_TYPE_LABELS[pt]}
              </option>
            ))}
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="max-w-[200px] rounded-xl border border-neutral-200 px-3 py-2 text-xs focus:border-[#047857] focus:outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c._id} value={c._id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingProduct(null);
            setModalOpen(true);
          }}
          className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#047857] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#065F46]"
        >
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      {/* Product List */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-2xl border border-neutral-200 bg-white" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-neutral-200 bg-white p-12 text-center">
          <Package className="mx-auto h-10 w-10 text-neutral-300" />
          <p className="mt-3 text-sm font-bold text-neutral-700">কোনো প্রোডাক্ট পাওয়া যায়নি</p>
          <button
            type="button"
            onClick={() => {
              setEditingProduct(null);
              setModalOpen(true);
            }}
            className="mt-3 rounded-full bg-[#047857] px-4 py-2 text-xs font-bold text-white"
          >
            + প্রথম প্রোডাক্ট যোগ করুন
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto rounded-2xl border border-neutral-200 bg-white lg:block">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-100 bg-neutral-50/70 text-neutral-500">
                  <th className="px-4 py-3 font-semibold">Product</th>
                  <th className="px-4 py-3 font-semibold">Category / Type</th>
                  <th className="px-4 py-3 font-semibold">Price</th>
                  <th className="px-4 py-3 font-semibold">Quick Stock</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {products.map((product) => {
                  const effective = getEffectivePrice(product.price, product.discountPrice);
                  const hasDiscount = effective < product.price;
                  return (
                    <tr key={product._id} className="hover:bg-neutral-50/60">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={resolveImageUrl(product.images[0])}
                            alt={product.title}
                            className="h-12 w-10 shrink-0 rounded-lg border border-neutral-100 object-cover"
                          />
                          <div className="min-w-0">
                            <p className="line-clamp-1 font-bold text-neutral-900">
                              {product.titleBn || product.title}
                            </p>
                            <p className="line-clamp-1 text-[11px] text-neutral-500">
                              {product.bookDetails?.authorName || product.title}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-neutral-800">
                          {product.category?.nameBn || product.category?.name || '-'}
                        </p>
                        <p className="text-[11px] text-neutral-500">
                          {PRODUCT_TYPE_LABELS[product.productType] || product.productType}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-bold text-[#047857]">{formatPrice(effective)}</p>
                        {hasDiscount && (
                          <p className="text-[11px] text-neutral-400 line-through">
                            {formatPrice(product.price)}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {product.variants && product.variants.length > 0 ? (
                          <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-[11px] font-bold text-neutral-700">
                            {product.stock} ({product.variants.length} variants)
                          </span>
                        ) : (
                          <div className="flex items-center gap-1">
                            <input
                              type="number"
                              min="0"
                              value={stockDrafts[product._id] ?? String(product.stock)}
                              onChange={(e) =>
                                setStockDrafts((prev) => ({
                                  ...prev,
                                  [product._id]: e.target.value,
                                }))
                              }
                              className="w-16 rounded-lg border border-neutral-200 px-2 py-1 text-xs"
                            />
                            <button
                              type="button"
                              onClick={() => handleQuickStockSave(product)}
                              title="Update stock"
                              className="rounded-lg bg-emerald-50 p-1.5 text-[#047857] hover:bg-emerald-100"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col gap-1">
                          <span
                            className={`inline-block w-fit rounded-full px-2 py-0.5 text-[10px] font-bold ${
                              product.isActive
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-neutral-100 text-neutral-500'
                            }`}
                          >
                            {product.isActive ? 'Active' : 'Hidden'}
                          </span>
                          {product.isFeatured && (
                            <span className="inline-block w-fit rounded-full bg-[#FEF9E7] px-2 py-0.5 text-[10px] font-bold text-[#B45309]">
                              Featured
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingProduct(product);
                              setModalOpen(true);
                            }}
                            className="rounded-lg border border-neutral-200 p-1.5 text-neutral-700 hover:bg-neutral-100"
                            title="Edit"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(product)}
                            className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                            title="Delete"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="space-y-3 lg:hidden">
            {products.map((product) => {
              const effective = getEffectivePrice(product.price, product.discountPrice);
              return (
                <div
                  key={product._id}
                  className="rounded-2xl border border-neutral-200 bg-white p-3.5"
                >
                  <div className="flex gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={resolveImageUrl(product.images[0])}
                      alt={product.title}
                      className="h-16 w-14 shrink-0 rounded-xl border border-neutral-100 object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-1 text-sm font-bold text-neutral-900">
                        {product.titleBn || product.title}
                      </p>
                      <p className="text-xs text-neutral-500">
                        {product.category?.name} · Stock: {product.stock}
                      </p>
                      <p className="mt-1 text-sm font-bold text-[#047857]">
                        {formatPrice(effective)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-end gap-2 border-t border-neutral-100 pt-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProduct(product);
                        setModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-neutral-200 px-3 py-1 text-xs font-bold text-neutral-700"
                    >
                      <Edit3 className="h-3 w-3" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(product)}
                      className="inline-flex items-center gap-1 rounded-full border border-rose-200 px-3 py-1 text-xs font-bold text-rose-600"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination */}
          {meta && meta.totalPages > 1 && (
            <div className="flex items-center justify-between rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-xs">
              <span className="text-neutral-500">
                Page {meta.page} of {meta.totalPages} ({meta.total} products)
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={meta.page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded-lg border border-neutral-200 px-3 py-1.5 font-semibold disabled:opacity-40"
                >
                  Prev
                </button>
                <button
                  type="button"
                  disabled={meta.page >= meta.totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded-lg border border-neutral-200 px-3 py-1.5 font-semibold disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </>
      )}

      <ProductFormModal
        open={modalOpen}
        editingProduct={editingProduct}
        categories={categories}
        authors={authors}
        publishers={publishers}
        onClose={() => setModalOpen(false)}
        onSaved={() => {
          loadProducts();
          loadMetaOptions();
        }}
      />
    </div>
  );
}

export default function AdminProductsPage() {
  return (
    <Suspense fallback={<div className="h-48 animate-pulse rounded-2xl bg-white" />}>
      <AdminProductsContent />
    </Suspense>
  );
}
