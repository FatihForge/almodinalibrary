'use client';

import { ApiClientError } from '@/lib/api';
import { adminApi } from '@/lib/endpoints';
import { resolveImageUrl } from '@/lib/format';
import { useToastStore } from '@/store/useToastStore';
import { Banner } from '@/types/api.types';
import { Edit3, Image as ImageIcon, ImagePlus, Loader2, Plus, Trash2, X } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';

export default function AdminBannersPage() {
  const showToast = useToastStore((s) => s.show);

  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Banner | null>(null);

  const [title, setTitle] = useState('');
  const [titleBn, setTitleBn] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [image, setImage] = useState('');
  const [linkUrl, setLinkUrl] = useState('');
  const [position, setPosition] = useState<'hero' | 'promo'>('hero');
  const [sortOrder, setSortOrder] = useState('0');
  const [isActive, setIsActive] = useState(true);
  const [uploading, setUploading] = useState(false);

  const loadBanners = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminApi.getBanners();
      setBanners(res.data || []);
    } catch {
      showToast('ব্যানার লোড করা যায়নি');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadBanners();
  }, [loadBanners]);

  const openModal = (banner: Banner | null) => {
    setEditing(banner);
    if (banner) {
      setTitle(banner.title);
      setTitleBn(banner.titleBn || '');
      setSubtitle(banner.subtitle || '');
      setImage(banner.image);
      setLinkUrl(banner.linkUrl || '');
      setPosition(banner.position || 'hero');
      setSortOrder(String(banner.sortOrder ?? 0));
      setIsActive(banner.isActive !== false);
    } else {
      setTitle('');
      setTitleBn('');
      setSubtitle('');
      setImage('');
      setLinkUrl('/shop');
      setPosition('hero');
      setSortOrder('0');
      setIsActive(true);
    }
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploading(true);
      const res = await adminApi.uploadImages([file]);
      if (res.data?.[0]?.url) {
        setImage(res.data[0].url);
        showToast('ব্যানার ছবি আপলোড হয়েছে');
      }
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'আপলোড ব্যর্থ');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!image.trim()) {
      showToast('ব্যানারের ছবি আবশ্যক');
      return;
    }

    const payload: Record<string, unknown> = {
      title: title.trim(),
      ...(titleBn.trim() ? { titleBn: titleBn.trim() } : {}),
      ...(subtitle.trim() ? { subtitle: subtitle.trim() } : {}),
      image: image.trim(),
      ...(linkUrl.trim() ? { linkUrl: linkUrl.trim() } : {}),
      position,
      sortOrder: parseInt(sortOrder || '0', 10) || 0,
      isActive,
    };

    try {
      if (editing) {
        await adminApi.updateBanner(editing._id, payload);
        showToast('ব্যানার আপডেট হয়েছে!');
      } else {
        await adminApi.createBanner(payload);
        showToast('নতুন ব্যানার তৈরি হয়েছে!');
      }
      setModalOpen(false);
      loadBanners();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'ব্যানার সেভ ব্যর্থ');
    }
  };

  const handleDelete = async (banner: Banner) => {
    if (!window.confirm(`"${banner.title}" ব্যানার ডিলিট করতে নিশ্চিত?`)) return;
    try {
      await adminApi.deleteBanner(banner._id);
      showToast('ব্যানার ডিলিট হয়েছে');
      loadBanners();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'ডিলিট ব্যর্থ');
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-200 bg-white p-4">
        <div>
          <h2 className="text-base font-bold text-neutral-900">Homepage Banners &amp; Promos</h2>
          <p className="text-xs text-neutral-500">হিরো স্লাইডার ও প্রোমোশনাল ব্যানার পরিচালনা করুন</p>
        </div>
        <button
          type="button"
          onClick={() => openModal(null)}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#047857] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#065F46]"
        >
          <Plus className="h-4 w-4" /> Add Banner
        </button>
      </div>

      {loading ? (
        <div className="h-40 animate-pulse rounded-2xl bg-white" />
      ) : banners.length === 0 ? (
        <div className="rounded-2xl border border-neutral-200 bg-white p-12 text-center">
          <ImageIcon className="mx-auto h-10 w-10 text-neutral-300" />
          <p className="mt-3 text-sm font-bold text-neutral-700">এখনো কোনো কাস্টম ব্যানার যোগ করা হয়নি</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {banners.map((b) => (
            <div
              key={b._id}
              className="overflow-hidden rounded-2xl border border-neutral-200 bg-white"
            >
              <div className="relative aspect-16/7 bg-neutral-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={resolveImageUrl(b.image)}
                  alt={b.title}
                  className="h-full w-full object-cover"
                />
                <span className="absolute top-2.5 left-2.5 rounded-full bg-black/70 px-2.5 py-0.5 text-[10px] font-bold text-white uppercase">
                  {b.position}
                </span>
                <span
                  className={`absolute top-2.5 right-2.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    b.isActive ? 'bg-emerald-600 text-white' : 'bg-neutral-500 text-white'
                  }`}
                >
                  {b.isActive ? 'Active' : 'Hidden'}
                </span>
              </div>
              <div className="p-4">
                <p className="font-bold text-neutral-900">{b.titleBn || b.title}</p>
                {b.subtitle && <p className="mt-0.5 text-xs text-neutral-500">{b.subtitle}</p>}
                <div className="mt-3 flex items-center justify-between text-xs text-neutral-500">
                  <span>Order: {b.sortOrder}</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => openModal(b)}
                      className="inline-flex items-center gap-1 rounded-full border border-neutral-200 px-3 py-1 font-bold text-neutral-700"
                    >
                      <Edit3 className="h-3 w-3" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(b)}
                      className="inline-flex items-center gap-1 rounded-full border border-rose-200 px-3 py-1 font-bold text-rose-600"
                    >
                      <Trash2 className="h-3 w-3" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between pb-3">
              <h3 className="text-base font-bold text-[#064E3B]">
                {editing ? 'Edit Banner' : 'Add Banner'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-neutral-500 hover:bg-neutral-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSave} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">Title *</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">Title (Bn)</label>
                <input
                  value={titleBn}
                  onChange={(e) => setTitleBn(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">Subtitle</label>
                <input
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-xs font-bold text-neutral-700">Image *</label>
                  <label className="inline-flex cursor-pointer items-center gap-1 text-xs font-bold text-[#047857]">
                    {uploading ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <ImagePlus className="h-3.5 w-3.5" />
                    )}
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      className="hidden"
                    />
                  </label>
                </div>
                <input
                  required
                  value={image}
                  onChange={(e) => setImage(e.target.value)}
                  placeholder="/uploads/... or https://..."
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-neutral-700">Position</label>
                  <select
                    value={position}
                    onChange={(e) => setPosition(e.target.value as 'hero' | 'promo')}
                    className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                  >
                    <option value="hero">Hero Slider</option>
                    <option value="promo">Promo Banner</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-neutral-700">Sort Order</label>
                  <input
                    type="number"
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">Link URL</label>
                <input
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="/shop or /category/books"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-bold text-neutral-700">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="h-4 w-4 accent-[#047857]"
                />
                Active
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-full border border-neutral-200 px-4 py-2 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#047857] px-5 py-2 text-xs font-bold text-white"
                >
                  Save Banner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
