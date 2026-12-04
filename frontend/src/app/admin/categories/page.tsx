'use client';

import {
  FlatCategoryOption,
  flattenCategoryTree,
} from '@/components/admin/AdminBadges';
import { ApiClientError } from '@/lib/api';
import { adminApi, catalogApi } from '@/lib/endpoints';
import { useToastStore } from '@/store/useToastStore';
import { Author, CategoryNode, Publisher } from '@/types/api.types';
import { BookUser, Building2, Edit3, FolderTree, Plus, Trash2, X } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';

type CatalogTab = 'categories' | 'authors' | 'publishers';

export default function AdminCategoriesPage() {
  const showToast = useToastStore((s) => s.show);

  const [tab, setTab] = useState<CatalogTab>('categories');
  const [tree, setTree] = useState<CategoryNode[]>([]);
  const [flatCategories, setFlatCategories] = useState<FlatCategoryOption[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [publishers, setPublishers] = useState<Publisher[]>([]);
  const [loading, setLoading] = useState(true);

  // Category Form Modal
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState<CategoryNode | null>(null);
  const [catName, setCatName] = useState('');
  const [catNameBn, setCatNameBn] = useState('');
  const [catParent, setCatParent] = useState('');
  const [catSortOrder, setCatSortOrder] = useState('0');
  const [catDesc, setCatDesc] = useState('');
  const [catActive, setCatActive] = useState(true);

  // Author / Publisher Form Modal
  const [personModalOpen, setPersonModalOpen] = useState<'author' | 'publisher' | null>(null);
  const [editingAuthor, setEditingAuthor] = useState<Author | null>(null);
  const [editingPublisher, setEditingPublisher] = useState<Publisher | null>(null);
  const [pName, setPName] = useState('');
  const [pNameBn, setPNameBn] = useState('');
  const [pBioOrDesc, setPBioOrDesc] = useState('');
  const [pActive, setPActive] = useState(true);

  const loadAll = useCallback(async () => {
    try {
      setLoading(true);
      const [catRes, authRes, pubRes] = await Promise.all([
        adminApi.getCategories('tree'),
        catalogApi.getAuthors(),
        catalogApi.getPublishers(),
      ]);
      const catTree = catRes.data || [];
      setTree(catTree);
      setFlatCategories(flattenCategoryTree(catTree));
      setAuthors(authRes.data || []);
      setPublishers(pubRes.data || []);
    } catch {
      showToast('ক্যাটাগরি লোড করা যায়নি');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const openCategoryModal = (cat: CategoryNode | null, defaultParentId = '') => {
    setEditingCat(cat);
    if (cat) {
      setCatName(cat.name);
      setCatNameBn(cat.nameBn || '');
      setCatParent(cat.parent || '');
      setCatSortOrder(String(cat.sortOrder ?? 0));
      setCatDesc(cat.description || '');
      setCatActive(cat.isActive !== false);
    } else {
      setCatName('');
      setCatNameBn('');
      setCatParent(defaultParentId);
      setCatSortOrder('0');
      setCatDesc('');
      setCatActive(true);
    }
    setCatModalOpen(true);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: Record<string, unknown> = {
      name: catName.trim(),
      ...(catNameBn.trim() ? { nameBn: catNameBn.trim() } : {}),
      parent: catParent || null,
      sortOrder: parseInt(catSortOrder || '0', 10) || 0,
      ...(catDesc.trim() ? { description: catDesc.trim() } : {}),
      isActive: catActive,
    };

    try {
      if (editingCat) {
        await adminApi.updateCategory(editingCat._id, payload);
        showToast('ক্যাটাগরি আপডেট হয়েছে!');
      } else {
        await adminApi.createCategory(payload);
        showToast('নতুন ক্যাটাগরি তৈরি হয়েছে!');
      }
      setCatModalOpen(false);
      loadAll();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'ক্যাটাগরি সেভ ব্যর্থ');
    }
  };

  const handleDeleteCategory = async (cat: CategoryNode) => {
    if (!window.confirm(`"${cat.name}" ডিলিট করতে নিশ্চিত?`)) return;
    try {
      await adminApi.deleteCategory(cat._id);
      showToast('ক্যাটাগরি ডিলিট হয়েছে');
      loadAll();
    } catch (err) {
      showToast(
        err instanceof ApiClientError
          ? err.message
          : 'ডিলিট করা যায়নি (সাবক্যাটাগরি বা প্রোডাক্ট থাকতে পারে)'
      );
    }
  };

  const openAuthorModal = (author: Author | null) => {
    setEditingAuthor(author);
    setEditingPublisher(null);
    setPName(author?.name || '');
    setPNameBn(author?.nameBn || '');
    setPBioOrDesc(author?.bio || '');
    setPActive(author ? author.isActive !== false : true);
    setPersonModalOpen('author');
  };

  const openPublisherModal = (pub: Publisher | null) => {
    setEditingPublisher(pub);
    setEditingAuthor(null);
    setPName(pub?.name || '');
    setPNameBn(pub?.nameBn || '');
    setPBioOrDesc(pub?.description || '');
    setPActive(pub ? pub.isActive !== false : true);
    setPersonModalOpen('publisher');
  };

  const handleSavePerson = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (personModalOpen === 'author') {
        const payload = {
          name: pName.trim(),
          ...(pNameBn.trim() ? { nameBn: pNameBn.trim() } : {}),
          ...(pBioOrDesc.trim() ? { bio: pBioOrDesc.trim() } : {}),
          isActive: pActive,
        };
        if (editingAuthor) {
          await adminApi.updateAuthor(editingAuthor._id, payload);
          showToast('লেখক আপডেট হয়েছে!');
        } else {
          await adminApi.createAuthor(payload);
          showToast('নতুন লেখক যোগ হয়েছে!');
        }
      } else if (personModalOpen === 'publisher') {
        const payload = {
          name: pName.trim(),
          ...(pNameBn.trim() ? { nameBn: pNameBn.trim() } : {}),
          ...(pBioOrDesc.trim() ? { description: pBioOrDesc.trim() } : {}),
          isActive: pActive,
        };
        if (editingPublisher) {
          await adminApi.updatePublisher(editingPublisher._id, payload);
          showToast('প্রকাশনী আপডেট হয়েছে!');
        } else {
          await adminApi.createPublisher(payload);
          showToast('নতুন প্রকাশনী যোগ হয়েছে!');
        }
      }
      setPersonModalOpen(null);
      loadAll();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'সেভ ব্যর্থ');
    }
  };

  const handleDeleteAuthor = async (author: Author) => {
    if (!window.confirm(`"${author.name}" ডিলিট করতে নিশ্চিত?`)) return;
    try {
      await adminApi.deleteAuthor(author._id);
      showToast('লেখক ডিলিট হয়েছে');
      loadAll();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'ডিলিট ব্যর্থ');
    }
  };

  const handleDeletePublisher = async (pub: Publisher) => {
    if (!window.confirm(`"${pub.name}" ডিলিট করতে নিশ্চিত?`)) return;
    try {
      await adminApi.deletePublisher(pub._id);
      showToast('প্রকাশনী ডিলিট হয়েছে');
      loadAll();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'ডিলিট ব্যর্থ');
    }
  };

  const renderCategoryRows = (nodes: CategoryNode[], depth = 0): React.ReactNode =>
    nodes.map((node) => (
      <React.Fragment key={node._id}>
        <div
          className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-100 bg-white px-4 py-3 ${
            depth > 0 ? 'ml-5 border-l-4 border-l-[#E5A923] sm:ml-8' : ''
          }`}
        >
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-neutral-900">
                {node.nameBn || node.name}
              </span>
              {node.nameBn && (
                <span className="text-xs text-neutral-500">({node.name})</span>
              )}
              {!node.isActive && (
                <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-bold text-neutral-500">
                  Hidden
                </span>
              )}
            </div>
            <p className="text-[11px] text-neutral-400">
              /{node.slug} · Order: {node.sortOrder}
            </p>
          </div>

          <div className="flex items-center gap-1.5">
            {depth === 0 && (
              <button
                type="button"
                onClick={() => openCategoryModal(null, node._id)}
                className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-[#047857] hover:bg-emerald-100"
              >
                <Plus className="h-3 w-3" /> Sub
              </button>
            )}
            <button
              type="button"
              onClick={() => openCategoryModal(node)}
              className="rounded-lg border border-neutral-200 p-1.5 text-neutral-600 hover:bg-neutral-50"
            >
              <Edit3 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleDeleteCategory(node)}
              className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
        {node.children && node.children.length > 0 && renderCategoryRows(node.children, depth + 1)}
      </React.Fragment>
    ));

  return (
    <div className="space-y-5">
      {/* Header Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-neutral-200 bg-white p-3 sm:p-4">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setTab('categories')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
              tab === 'categories'
                ? 'bg-[#047857] text-white'
                : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
            }`}
          >
            <FolderTree className="h-3.5 w-3.5" /> Categories ({flatCategories.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('authors')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
              tab === 'authors'
                ? 'bg-[#047857] text-white'
                : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
            }`}
          >
            <BookUser className="h-3.5 w-3.5" /> Authors ({authors.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('publishers')}
            className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-bold transition ${
              tab === 'publishers'
                ? 'bg-[#047857] text-white'
                : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
            }`}
          >
            <Building2 className="h-3.5 w-3.5" /> Publishers ({publishers.length})
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            if (tab === 'categories') openCategoryModal(null);
            else if (tab === 'authors') openAuthorModal(null);
            else openPublisherModal(null);
          }}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#E5A923] px-4 py-2 text-xs font-bold text-[#064E3B] hover:bg-[#D49514]"
        >
          <Plus className="h-3.5 w-3.5" />
          Add {tab === 'categories' ? 'Category' : tab === 'authors' ? 'Author' : 'Publisher'}
        </button>
      </div>

      {/* Content */}
      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-white" />
      ) : tab === 'categories' ? (
        <div className="space-y-2">{renderCategoryRows(tree)}</div>
      ) : tab === 'authors' ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {authors.map((a) => (
            <div
              key={a._id}
              className="flex items-start justify-between gap-3 rounded-2xl border border-neutral-200 bg-white p-4"
            >
              <div>
                <p className="text-sm font-bold text-neutral-900">{a.name}</p>
                {a.nameBn && <p className="text-xs text-neutral-600">{a.nameBn}</p>}
                {a.bio && <p className="mt-1 line-clamp-2 text-xs text-neutral-500">{a.bio}</p>}
              </div>
              <div className="flex shrink-0 gap-1">
                <button
                  type="button"
                  onClick={() => openAuthorModal(a)}
                  className="rounded-lg border border-neutral-200 p-1.5 text-neutral-600 hover:bg-neutral-50"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteAuthor(a)}
                  className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {publishers.map((p) => (
            <div
              key={p._id}
              className="flex items-start justify-between gap-3 rounded-2xl border border-neutral-200 bg-white p-4"
            >
              <div>
                <p className="text-sm font-bold text-neutral-900">{p.name}</p>
                {p.nameBn && <p className="text-xs text-neutral-600">{p.nameBn}</p>}
                {p.description && (
                  <p className="mt-1 line-clamp-2 text-xs text-neutral-500">{p.description}</p>
                )}
              </div>
              <div className="flex shrink-0 gap-1">
                <button
                  type="button"
                  onClick={() => openPublisherModal(p)}
                  className="rounded-lg border border-neutral-200 p-1.5 text-neutral-600 hover:bg-neutral-50"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDeletePublisher(p)}
                  className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Category Modal */}
      {catModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between pb-3">
              <h3 className="text-base font-bold text-[#064E3B]">
                {editingCat ? 'Edit Category' : 'Create Category'}
              </h3>
              <button
                type="button"
                onClick={() => setCatModalOpen(false)}
                className="rounded-lg p-1 text-neutral-500 hover:bg-neutral-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSaveCategory} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">Name *</label>
                <input
                  required
                  value={catName}
                  onChange={(e) => setCatName(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">Name (Bn)</label>
                <input
                  value={catNameBn}
                  onChange={(e) => setCatNameBn(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">
                  Parent Category
                </label>
                <select
                  value={catParent}
                  onChange={(e) => setCatParent(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                >
                  <option value="">Root Category</option>
                  {flatCategories
                    .filter((c) => c._id !== editingCat?._id)
                    .map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.label}
                      </option>
                    ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-neutral-700">Sort Order</label>
                  <input
                    type="number"
                    value={catSortOrder}
                    onChange={(e) => setCatSortOrder(e.target.value)}
                    className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                  />
                </div>
                <div className="flex items-end pb-2">
                  <label className="inline-flex items-center gap-2 text-xs font-bold text-neutral-700">
                    <input
                      type="checkbox"
                      checked={catActive}
                      onChange={(e) => setCatActive(e.target.checked)}
                      className="h-4 w-4 accent-[#047857]"
                    />
                    Active
                  </label>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">Description</label>
                <textarea
                  rows={2}
                  value={catDesc}
                  onChange={(e) => setCatDesc(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCatModalOpen(false)}
                  className="rounded-full border border-neutral-200 px-4 py-2 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#047857] px-5 py-2 text-xs font-bold text-white"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Author / Publisher Modal */}
      {personModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between pb-3">
              <h3 className="text-base font-bold text-[#064E3B]">
                {personModalOpen === 'author'
                  ? editingAuthor
                    ? 'Edit Author'
                    : 'Add Author'
                  : editingPublisher
                    ? 'Edit Publisher'
                    : 'Add Publisher'}
              </h3>
              <button
                type="button"
                onClick={() => setPersonModalOpen(null)}
                className="rounded-lg p-1 text-neutral-500 hover:bg-neutral-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSavePerson} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">Name *</label>
                <input
                  required
                  value={pName}
                  onChange={(e) => setPName(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">Name (Bn)</label>
                <input
                  value={pNameBn}
                  onChange={(e) => setPNameBn(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">
                  {personModalOpen === 'author' ? 'Bio' : 'Description'}
                </label>
                <textarea
                  rows={3}
                  value={pBioOrDesc}
                  onChange={(e) => setPBioOrDesc(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-xs font-bold text-neutral-700">
                <input
                  type="checkbox"
                  checked={pActive}
                  onChange={(e) => setPActive(e.target.checked)}
                  className="h-4 w-4 accent-[#047857]"
                />
                Active
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPersonModalOpen(null)}
                  className="rounded-full border border-neutral-200 px-4 py-2 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#047857] px-5 py-2 text-xs font-bold text-white"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
