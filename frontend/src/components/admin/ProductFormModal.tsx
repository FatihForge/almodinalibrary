'use client';

import {
  FlatCategoryOption,
  PRODUCT_TYPE_LABELS,
} from '@/components/admin/AdminBadges';
import { ApiClientError } from '@/lib/api';
import { adminApi } from '@/lib/endpoints';
import { resolveImageUrl } from '@/lib/format';
import { useToastStore } from '@/store/useToastStore';
import {
  Author,
  BookLookupSuggestion,
  Product,
  ProductType,
  Publisher,
} from '@/types/api.types';
import {
  BookOpen,
  ImagePlus,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import React, { useEffect, useState } from 'react';

interface VariantDraft {
  name: string;
  nameBn: string;
  sku: string;
  price: string;
  discountPrice: string;
  stock: string;
}

interface ProductFormModalProps {
  open: boolean;
  editingProduct: Product | null;
  categories: FlatCategoryOption[];
  authors: Author[];
  publishers: Publisher[];
  onClose: () => void;
  onSaved: () => void;
}

const PRODUCT_TYPES: ProductType[] = [
  'book',
  'educational_accessory',
  'perfume',
  'chocolate',
  'accessory',
  'gift_item',
  'kids_item',
  'food_item',
  'other',
];

export function ProductFormModal({
  open,
  editingProduct,
  categories,
  authors,
  publishers,
  onClose,
  onSaved,
}: ProductFormModalProps) {
  const showToast = useToastStore((s) => s.show);

  // Core fields
  const [title, setTitle] = useState('');
  const [titleBn, setTitleBn] = useState('');
  const [sku, setSku] = useState('');
  const [productType, setProductType] = useState<ProductType>('book');
  const [categoryId, setCategoryId] = useState('');
  const [price, setPrice] = useState('');
  const [discountPrice, setDiscountPrice] = useState('');
  const [stock, setStock] = useState('10');
  const [lowStockThreshold, setLowStockThreshold] = useState('5');
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isActive, setIsActive] = useState(true);

  // Images
  const [images, setImages] = useState<string[]>([]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [uploadingImages, setUploadingImages] = useState(false);

  // Book Details
  const [authorId, setAuthorId] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [publisherId, setPublisherId] = useState('');
  const [publisherName, setPublisherName] = useState('');
  const [isbn, setIsbn] = useState('');
  const [edition, setEdition] = useState('');
  const [pages, setPages] = useState('');
  const [language, setLanguage] = useState('Bangla');
  const [coverType, setCoverType] = useState<'hardcover' | 'paperback' | 'other'>('hardcover');
  const [publishedYear, setPublishedYear] = useState('');
  const [googleBookId, setGoogleBookId] = useState('');

  // Google Books / Open Library Lookup
  const [lookupQuery, setLookupQuery] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupResults, setLookupResults] = useState<BookLookupSuggestion[]>([]);

  // Variants
  const [variants, setVariants] = useState<VariantDraft[]>([]);

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setLookupResults([]);
    setLookupQuery('');
    setImageUrlInput('');

    if (editingProduct) {
      setTitle(editingProduct.title || '');
      setTitleBn(editingProduct.titleBn || '');
      setSku(editingProduct.sku || '');
      setProductType(editingProduct.productType || 'other');
      setCategoryId(
        typeof editingProduct.category === 'string'
          ? editingProduct.category
          : editingProduct.category?._id || ''
      );
      setPrice(String(editingProduct.price ?? ''));
      setDiscountPrice(
        editingProduct.discountPrice !== undefined && editingProduct.discountPrice !== null
          ? String(editingProduct.discountPrice)
          : ''
      );
      setStock(String(editingProduct.stock ?? 0));
      setLowStockThreshold(String(editingProduct.lowStockThreshold ?? 5));
      setShortDescription(editingProduct.shortDescription || '');
      setDescription(editingProduct.description || '');
      setTagsText((editingProduct.tags || []).join(', '));
      setIsFeatured(Boolean(editingProduct.isFeatured));
      setIsActive(editingProduct.isActive !== false);
      setImages(editingProduct.images || []);

      const bd = editingProduct.bookDetails;
      const resolvedAuthorId =
        bd?.author && typeof bd.author === 'object'
          ? bd.author._id
          : typeof bd?.author === 'string'
            ? bd.author
            : '';
      const resolvedPublisherId =
        bd?.publisher && typeof bd.publisher === 'object'
          ? bd.publisher._id
          : typeof bd?.publisher === 'string'
            ? bd.publisher
            : '';
      setAuthorId(resolvedAuthorId);
      setAuthorName(
        bd?.authorName || (bd?.author && typeof bd.author === 'object' ? bd.author.name : '') || ''
      );
      setPublisherId(resolvedPublisherId);
      setPublisherName(
        bd?.publisherName ||
          (bd?.publisher && typeof bd.publisher === 'object' ? bd.publisher.name : '') ||
          ''
      );
      setIsbn(bd?.isbn || '');
      setEdition(bd?.edition || '');
      setPages(bd?.pages ? String(bd.pages) : '');
      setLanguage(bd?.language || '');
      setCoverType(bd?.coverType || 'hardcover');
      setPublishedYear(bd?.publishedYear || '');
      setGoogleBookId(bd?.googleBookId || '');

      setVariants(
        (editingProduct.variants || []).map((v) => ({
          name: v.name || '',
          nameBn: v.nameBn || '',
          sku: v.sku || '',
          price: String(v.price ?? ''),
          discountPrice:
            v.discountPrice !== undefined && v.discountPrice !== null
              ? String(v.discountPrice)
              : '',
          stock: String(v.stock ?? 0),
        }))
      );
    } else {
      setTitle('');
      setTitleBn('');
      setSku('');
      setProductType('book');
      setCategoryId(categories[0]?._id || '');
      setPrice('');
      setDiscountPrice('');
      setStock('10');
      setLowStockThreshold('5');
      setShortDescription('');
      setDescription('');
      setTagsText('');
      setIsFeatured(false);
      setIsActive(true);
      setImages([]);
      setAuthorId('');
      setAuthorName('');
      setPublisherId('');
      setPublisherName('');
      setIsbn('');
      setEdition('');
      setPages('');
      setLanguage('Bangla');
      setCoverType('hardcover');
      setPublishedYear('');
      setGoogleBookId('');
      setVariants([]);
    }
  }, [open, editingProduct, categories]);

  if (!open) return null;

  const handleBookLookup = async () => {
    const q = lookupQuery.trim();
    if (q.length < 2) {
      setError('বই খুঁজতে কমপক্ষে ২ অক্ষর লিখুন।');
      return;
    }
    try {
      setError('');
      setLookupLoading(true);
      const res = await adminApi.lookupBooks(q, 8);
      setLookupResults(res.data || []);
      if (!res.data || res.data.length === 0) {
        showToast('কোনো বই পাওয়া যায়নি।');
      }
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Book lookup failed');
    } finally {
      setLookupLoading(false);
    }
  };

  const applySuggestion = (s: BookLookupSuggestion) => {
    setProductType('book');
    setTitle(s.title);
    if (s.authors.length > 0) {
      const firstAuthor = s.authors.join(', ');
      const matched = authors.find(
        (a) => a.name.toLowerCase() === s.authors[0].toLowerCase()
      );
      setAuthorId(matched?._id || '');
      setAuthorName(firstAuthor);
    }
    if (s.publisher) {
      const matchedPub = publishers.find(
        (p) => p.name.toLowerCase() === s.publisher!.toLowerCase()
      );
      setPublisherId(matchedPub?._id || '');
      setPublisherName(s.publisher);
    }
    if (s.isbn13 || s.isbn10) setIsbn(s.isbn13 || s.isbn10 || '');
    if (s.publishedDate) setPublishedYear(s.publishedDate.slice(0, 20));
    if (s.pageCount) setPages(String(s.pageCount));
    if (s.language) setLanguage(s.language);
    if (s.description) setDescription(s.description);
    if (s.googleBookId) setGoogleBookId(s.googleBookId);
    if (s.coverImageUrl && !images.includes(s.coverImageUrl)) {
      setImages((prev) => [s.coverImageUrl!, ...prev]);
    }
    setLookupResults([]);
    showToast('বইয়ের তথ্য ফর্মে যোগ হয়েছে!');
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    try {
      setUploadingImages(true);
      const res = await adminApi.uploadImages(files);
      const uploadedUrls = (res.data || []).map((u) => u.url);
      setImages((prev) => [...prev, ...uploadedUrls].slice(0, 10));
      showToast(`${uploadedUrls.length}টি ছবি আপলোড হয়েছে`);
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'ছবি আপলোড সফল হয়নি');
    } finally {
      setUploadingImages(false);
      e.target.value = '';
    }
  };

  const addImageUrl = () => {
    const clean = imageUrlInput.trim();
    if (!clean) return;
    if (!images.includes(clean)) {
      setImages((prev) => [...prev, clean].slice(0, 10));
    }
    setImageUrlInput('');
  };

  const addVariantRow = () => {
    setVariants((prev) => [
      ...prev,
      { name: '', nameBn: '', sku: '', price: price || '0', discountPrice: '', stock: '10' },
    ]);
  };

  const updateVariant = (idx: number, field: keyof VariantDraft, value: string) => {
    setVariants((prev) => prev.map((v, i) => (i === idx ? { ...v, [field]: value } : v)));
  };

  const removeVariant = (idx: number) => {
    setVariants((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!categoryId) {
      setError('অনুগ্রহ করে একটি ক্যাটাগরি নির্বাচন করুন।');
      return;
    }

    const numericPrice = Number(price);
    const hasDiscount = discountPrice.trim() !== '';
    const numericDiscount = hasDiscount ? Number(discountPrice) : undefined;
    if (numericDiscount !== undefined && numericDiscount > numericPrice) {
      setError('ডিসকাউন্ট মূল্য নিয়মিত মূল্যের চেয়ে বেশি হতে পারবে না।');
      return;
    }

    const cleanVariants = variants
      .filter((v) => v.name.trim() !== '')
      .map((v) => ({
        name: v.name.trim(),
        ...(v.nameBn.trim() ? { nameBn: v.nameBn.trim() } : {}),
        ...(v.sku.trim() ? { sku: v.sku.trim() } : {}),
        price: Number(v.price) || 0,
        ...(v.discountPrice.trim() !== '' ? { discountPrice: Number(v.discountPrice) } : {}),
        stock: Math.max(0, parseInt(v.stock || '0', 10) || 0),
      }));

    const tags = tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const bookDetailsPayload =
      productType === 'book'
        ? {
            ...(authorId ? { author: authorId } : {}),
            ...(authorName.trim() ? { authorName: authorName.trim() } : {}),
            ...(publisherId ? { publisher: publisherId } : {}),
            ...(publisherName.trim() ? { publisherName: publisherName.trim() } : {}),
            ...(isbn.trim() ? { isbn: isbn.trim() } : {}),
            ...(edition.trim() ? { edition: edition.trim() } : {}),
            ...(pages.trim() && Number(pages) > 0 ? { pages: parseInt(pages, 10) } : {}),
            ...(language.trim() ? { language: language.trim() } : {}),
            coverType,
            ...(publishedYear.trim() ? { publishedYear: publishedYear.trim() } : {}),
            ...(googleBookId.trim() ? { googleBookId: googleBookId.trim() } : {}),
          }
        : undefined;

    const payload: Record<string, unknown> = {
      title: title.trim(),
      ...(titleBn.trim() ? { titleBn: titleBn.trim() } : {}),
      ...(sku.trim() ? { sku: sku.trim() } : {}),
      productType,
      category: categoryId,
      price: numericPrice,
      stock: Math.max(0, parseInt(stock || '0', 10) || 0),
      lowStockThreshold: Math.max(0, parseInt(lowStockThreshold || '5', 10) || 0),
      images,
      ...(shortDescription.trim() ? { shortDescription: shortDescription.trim() } : {}),
      ...(description.trim() ? { description: description.trim() } : {}),
      tags,
      ...(bookDetailsPayload && Object.keys(bookDetailsPayload).length > 0
        ? { bookDetails: bookDetailsPayload }
        : {}),
      variants: cleanVariants,
      isFeatured,
      isActive,
    };

    if (editingProduct) {
      payload.discountPrice = hasDiscount ? numericDiscount : null;
    } else if (hasDiscount) {
      payload.discountPrice = numericDiscount;
    }

    try {
      setSaving(true);
      if (editingProduct) {
        await adminApi.updateProduct(editingProduct._id, payload);
        showToast('প্রোডাক্ট আপডেট সম্পন্ন হয়েছে!');
      } else {
        await adminApi.createProduct(payload);
        showToast('নতুন প্রোডাক্ট তৈরি হয়েছে!');
      }
      onSaved();
      onClose();
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.errors?.[0]?.message || err.message
          : 'সেভ করতে সমস্যা হয়েছে।'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-3 sm:p-6">
      <div className="my-4 w-full max-w-4xl rounded-3xl border border-neutral-200 bg-white shadow-2xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-neutral-100 px-6 py-4">
          <div>
            <h2 className="text-lg font-bold text-[#064E3B]">
              {editingProduct ? 'Edit Product' : 'Add New Product'}
            </h2>
            <p className="text-xs text-neutral-500">
              বই, আতর/পারফিউম, শিক্ষা উপকরণ, খাবার বা অ্যাক্সেসরিজ যোগ করুন
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-neutral-500 hover:bg-neutral-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 p-6">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-700">
              {error}
            </div>
          )}

          {/* Google Books / Open Library Auto-Suggest Bar */}
          {productType === 'book' && (
            <div className="rounded-2xl border border-[#F2DC9B] bg-[#FEF9E7]/70 p-4">
              <div className="flex items-center gap-2 text-xs font-bold text-[#064E3B]">
                <Sparkles className="h-4 w-4 text-[#D49514]" />
                <span>Book Auto-Lookup (Google Books &amp; Open Library)</span>
              </div>
              <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                  <input
                    type="text"
                    value={lookupQuery}
                    onChange={(e) => setLookupQuery(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleBookLookup();
                      }
                    }}
                    placeholder="বইয়ের নাম বা ISBN লিখে সার্চ করুন (যেমন: রাহীকুল মাখতূম, 978984...)"
                    className="w-full rounded-xl border border-neutral-200 bg-white py-2 pr-3 pl-9 text-xs focus:border-[#047857] focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleBookLookup}
                  disabled={lookupLoading}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#047857] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#065F46] disabled:opacity-60"
                >
                  {lookupLoading && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Lookup Book
                </button>
              </div>

              {lookupResults.length > 0 && (
                <div className="mt-3 grid max-h-64 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
                  {lookupResults.map((s, i) => (
                    <div
                      key={`${s.googleBookId || s.title}-${i}`}
                      className="flex items-start gap-2.5 rounded-xl border border-neutral-200 bg-white p-2.5"
                    >
                      {s.coverImageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={s.coverImageUrl}
                          alt={s.title}
                          className="h-14 w-10 shrink-0 rounded object-cover"
                        />
                      ) : (
                        <div className="flex h-14 w-10 shrink-0 items-center justify-center rounded bg-neutral-100 text-neutral-400">
                          <BookOpen className="h-4 w-4" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-bold text-neutral-900">{s.title}</p>
                        <p className="truncate text-[11px] text-neutral-500">
                          {s.authors.join(', ') || 'Unknown Author'}
                        </p>
                        <div className="mt-1.5 flex items-center justify-between gap-2">
                          <span className="rounded bg-neutral-100 px-1.5 py-0.5 text-[10px] font-semibold text-neutral-600 uppercase">
                            {s.source === 'google_books' ? 'Google Books' : 'Open Library'}
                          </span>
                          <button
                            type="button"
                            onClick={() => applySuggestion(s)}
                            className="rounded-full bg-[#E5A923] px-2.5 py-0.5 text-[11px] font-bold text-[#064E3B] hover:bg-[#D49514]"
                          >
                            Apply
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Core Info */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-700">
                Title (English) *
              </label>
              <input
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Product or Book Title"
                className="w-full rounded-xl border border-neutral-200 px-3.5 py-2 text-sm focus:border-[#047857] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-700">
                Title (Bangla - বাংলা নাম)
              </label>
              <input
                value={titleBn}
                onChange={(e) => setTitleBn(e.target.value)}
                placeholder="বাংলা নাম (ঐচ্ছিক)"
                className="w-full rounded-xl border border-neutral-200 px-3.5 py-2 text-sm focus:border-[#047857] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-700">
                Product Type *
              </label>
              <select
                value={productType}
                onChange={(e) => setProductType(e.target.value as ProductType)}
                className="w-full rounded-xl border border-neutral-200 px-3.5 py-2 text-sm focus:border-[#047857] focus:outline-none"
              >
                {PRODUCT_TYPES.map((pt) => (
                  <option key={pt} value={pt}>
                    {PRODUCT_TYPE_LABELS[pt]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-700">
                Category *
              </label>
              <select
                required
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                className="w-full rounded-xl border border-neutral-200 px-3.5 py-2 text-sm focus:border-[#047857] focus:outline-none"
              >
                <option value="">Select category...</option>
                {categories.map((cat) => (
                  <option key={cat._id} value={cat._id}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Pricing & Stock */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-700">Price (৳) *</label>
              <input
                required
                type="number"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm focus:border-[#047857] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-700">
                Discount Price
              </label>
              <input
                type="number"
                min="0"
                value={discountPrice}
                onChange={(e) => setDiscountPrice(e.target.value)}
                placeholder="Optional"
                className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm focus:border-[#047857] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-700">Stock *</label>
              <input
                required
                type="number"
                min="0"
                disabled={variants.length > 0}
                value={
                  variants.length > 0
                    ? String(
                        variants.reduce((acc, v) => acc + (parseInt(v.stock || '0', 10) || 0), 0)
                      )
                    : stock
                }
                onChange={(e) => setStock(e.target.value)}
                className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm disabled:bg-neutral-100 focus:border-[#047857] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-700">Low Alert</label>
              <input
                type="number"
                min="0"
                value={lowStockThreshold}
                onChange={(e) => setLowStockThreshold(e.target.value)}
                className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm focus:border-[#047857] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-700">SKU</label>
              <input
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="Optional"
                className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm focus:border-[#047857] focus:outline-none"
              />
            </div>
          </div>

          {/* Book Metadata Section */}
          {productType === 'book' && (
            <div className="space-y-4 rounded-2xl border border-neutral-200 bg-neutral-50/70 p-4">
              <h3 className="text-xs font-bold tracking-wide text-[#064E3B] uppercase">
                Book Details (লেখক, প্রকাশনী, ISBN)
              </h3>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Select Author (বা নিচে নতুন লিখুন)
                  </label>
                  <select
                    value={authorId}
                    onChange={(e) => {
                      const val = e.target.value;
                      setAuthorId(val);
                      const found = authors.find((a) => a._id === val);
                      if (found) setAuthorName(found.name);
                    }}
                    className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs"
                  >
                    <option value="">-- Type New / Custom Author --</option>
                    {authors.map((a) => (
                      <option key={a._id} value={a._id}>
                        {a.name} {a.nameBn ? `(${a.nameBn})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Author Name
                  </label>
                  <input
                    value={authorName}
                    onChange={(e) => {
                      setAuthorName(e.target.value);
                      if (authorId) setAuthorId('');
                    }}
                    placeholder="যেমন: আরিফ আজাদ / শাইখুল ইসলাম..."
                    className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Select Publisher (বা নিচে নতুন লিখুন)
                  </label>
                  <select
                    value={publisherId}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPublisherId(val);
                      const found = publishers.find((p) => p._id === val);
                      if (found) setPublisherName(found.name);
                    }}
                    className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs"
                  >
                    <option value="">-- Type New / Custom Publisher --</option>
                    {publishers.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name} {p.nameBn ? `(${p.nameBn})` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-neutral-700">
                    Publisher Name
                  </label>
                  <input
                    value={publisherName}
                    onChange={(e) => {
                      setPublisherName(e.target.value);
                      if (publisherId) setPublisherId('');
                    }}
                    placeholder="যেমন: সমকালীন প্রকাশন / মাকতাবাতুল আশরাফ..."
                    className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                <input
                  value={isbn}
                  onChange={(e) => setIsbn(e.target.value)}
                  placeholder="ISBN"
                  className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs"
                />
                <input
                  value={edition}
                  onChange={(e) => setEdition(e.target.value)}
                  placeholder="Edition"
                  className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs"
                />
                <input
                  type="number"
                  min="1"
                  value={pages}
                  onChange={(e) => setPages(e.target.value)}
                  placeholder="Pages"
                  className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs"
                />
                <input
                  value={publishedYear}
                  onChange={(e) => setPublishedYear(e.target.value)}
                  placeholder="Year"
                  className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs"
                />
                <select
                  value={coverType}
                  onChange={(e) =>
                    setCoverType(e.target.value as 'hardcover' | 'paperback' | 'other')
                  }
                  className="rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs"
                >
                  <option value="hardcover">Hardcover</option>
                  <option value="paperback">Paperback</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
          )}

          {/* Product Images */}
          <div className="space-y-3 rounded-2xl border border-neutral-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-neutral-800">
                Product Images ({images.length}/10)
              </span>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-[#047857] hover:bg-emerald-100">
                {uploadingImages ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <ImagePlus className="h-3.5 w-3.5" />
                )}
                <span>Upload Images</span>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            <div className="flex gap-2">
              <input
                type="url"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="অথবা ছবির ডাইরেক্ট URL পেস্ট করুন (https://...)"
                className="flex-1 rounded-xl border border-neutral-200 px-3 py-2 text-xs focus:border-[#047857] focus:outline-none"
              />
              <button
                type="button"
                onClick={addImageUrl}
                className="rounded-xl border border-neutral-200 px-3.5 py-2 text-xs font-bold text-neutral-700 hover:bg-neutral-50"
              >
                Add URL
              </button>
            </div>

            {images.length > 0 && (
              <div className="flex flex-wrap gap-3 pt-1">
                {images.map((url, idx) => (
                  <div
                    key={`${url}-${idx}`}
                    className="group relative h-20 w-20 overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={resolveImageUrl(url)}
                      alt={`Product ${idx + 1}`}
                      className="h-full w-full object-cover"
                    />
                    {idx === 0 && (
                      <span className="absolute bottom-1 left-1 rounded bg-[#047857]/90 px-1.5 py-0.5 text-[9px] font-bold text-white">
                        Main
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                      className="absolute top-1 right-1 rounded-full bg-rose-600 p-1 text-white opacity-90 shadow hover:bg-rose-700"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Variants Builder */}
          <div className="space-y-3 rounded-2xl border border-neutral-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xs font-bold text-neutral-800">
                  Variants (ঐচ্ছিক: যেমন 6ml / 12ml, 250g / 500g, Hardcover / Paperback)
                </h3>
              </div>
              <button
                type="button"
                onClick={addVariantRow}
                className="inline-flex items-center gap-1 rounded-full border border-[#047857] px-3 py-1 text-xs font-bold text-[#047857] hover:bg-emerald-50"
              >
                <Plus className="h-3.5 w-3.5" /> Add Variant
              </button>
            </div>

            {variants.map((v, idx) => (
              <div
                key={idx}
                className="grid grid-cols-2 gap-2 rounded-xl border border-neutral-100 bg-neutral-50 p-2.5 sm:grid-cols-6"
              >
                <input
                  required
                  placeholder="Variant Name (e.g. 12ml)"
                  value={v.name}
                  onChange={(e) => updateVariant(idx, 'name', e.target.value)}
                  className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  placeholder="Name (Bn)"
                  value={v.nameBn}
                  onChange={(e) => updateVariant(idx, 'nameBn', e.target.value)}
                  className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  required
                  type="number"
                  min="0"
                  placeholder="Price"
                  value={v.price}
                  onChange={(e) => updateVariant(idx, 'price', e.target.value)}
                  className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Discount"
                  value={v.discountPrice}
                  onChange={(e) => updateVariant(idx, 'discountPrice', e.target.value)}
                  className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  required
                  type="number"
                  min="0"
                  placeholder="Stock"
                  value={v.stock}
                  onChange={(e) => updateVariant(idx, 'stock', e.target.value)}
                  className="rounded-lg border border-neutral-200 bg-white px-2.5 py-1.5 text-xs"
                />
                <div className="flex items-center justify-end gap-1">
                  <button
                    type="button"
                    onClick={() => removeVariant(idx)}
                    className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                    title="Remove Variant"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Descriptions & Tags */}
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-700">
                Short Description
              </label>
              <input
                value={shortDescription}
                onChange={(e) => setShortDescription(e.target.value)}
                placeholder="এক লাইনে সংক্ষিপ্ত পরিচিতি"
                className="w-full rounded-xl border border-neutral-200 px-3.5 py-2 text-sm focus:border-[#047857] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-700">
                Full Description
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="প্রোডাক্ট বা বইয়ের বিস্তারিত বিবরণ"
                className="w-full rounded-xl border border-neutral-200 px-3.5 py-2 text-sm focus:border-[#047857] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-700">
                Tags (কমা দিয়ে আলাদা করুন)
              </label>
              <input
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="bestseller, islamic, gift, honey"
                className="w-full rounded-xl border border-neutral-200 px-3.5 py-2 text-sm focus:border-[#047857] focus:outline-none"
              />
            </div>
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap items-center gap-6">
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-neutral-800">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 rounded accent-[#047857]"
              />
              Featured Product (হোমপেজে প্রাধান্য পাবে)
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold text-neutral-800">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 rounded accent-[#047857]"
              />
              Active / Published
            </label>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-neutral-100 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-neutral-200 px-5 py-2.5 text-xs font-bold text-neutral-700 hover:bg-neutral-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-full bg-[#047857] px-6 py-2.5 text-xs font-bold text-white transition hover:bg-[#065F46] disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {editingProduct ? 'Save Changes' : 'Create Product'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
