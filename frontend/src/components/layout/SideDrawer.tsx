'use client';

import { getHybridCategoryLabel } from '@/lib/format';
import { useAuthStore } from '@/store/useAuthStore';
import { CategoryNode, ShopSettings } from '@/types/api.types';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronRight,
  LayoutDashboard,
  LogIn,
  LogOut,
  PackageSearch,
  Phone,
  ShoppingBag,
  Sparkles,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { AlMadinaLogo } from '../ui/AlMadinaLogo';
import { LiveSearchBar } from './LiveSearchBar';

interface SideDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  categories: CategoryNode[];
  settings: ShopSettings | null;
  focusSearch?: boolean;
}

function DrawerCategoryItem({
  node,
  depth = 0,
  onNavigate,
}: {
  node: CategoryNode;
  depth?: number;
  onNavigate: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div className={depth > 0 ? 'ml-3.5 border-l-2 border-emerald-100 pl-2.5' : ''}>
      <div
        className={`flex items-center justify-between rounded-xl px-3 py-2.5 transition ${
          expanded ? 'bg-emerald-50/70' : 'hover:bg-neutral-50'
        }`}
      >
        <Link
          href={`/category/${node.slug}`}
          onClick={onNavigate}
          className={`flex flex-1 items-center gap-2 ${
            depth === 0
              ? 'text-[15px] font-semibold text-neutral-900'
              : 'text-sm font-medium text-neutral-700'
          }`}
        >
          {depth > 0 && <ChevronRight className="h-3.5 w-3.5 text-[#E5A923]" />}
          <span>{getHybridCategoryLabel(node)}</span>
        </Link>

        {hasChildren && (
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            aria-label={`Expand ${node.name}`}
            className={`flex h-7 w-7 items-center justify-center rounded-lg transition ${
              expanded
                ? 'bg-[#047857] text-white'
                : 'bg-neutral-100 text-neutral-600 hover:bg-emerald-100 hover:text-[#047857]'
            }`}
          >
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-200 ${
                expanded ? 'rotate-180' : ''
              }`}
            />
          </button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {hasChildren && expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="overflow-hidden"
          >
            <div className="space-y-0.5 py-1">
              {node.children.map((child) => (
                <DrawerCategoryItem
                  key={child._id}
                  node={child}
                  depth={depth + 1}
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function SideDrawer({
  isOpen,
  onClose,
  categories,
  settings,
  focusSearch = false,
}: SideDrawerProps) {
  const { user, logout } = useAuthStore();

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', stiffness: 330, damping: 32 }}
            className="fixed top-0 bottom-0 left-0 flex w-[86%] max-w-[330px] flex-col overflow-hidden rounded-r-3xl bg-white shadow-2xl"
          >
            <div className="bg-islamic-pattern flex items-center justify-between border-b-2 border-[#E5A923]/60 bg-[#047857] px-4 py-4">
              <Link href="/" onClick={onClose}>
                <AlMadinaLogo variant="light" compact />
              </Link>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close navigation menu"
                className="flex h-8.5 w-8.5 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-[#E5A923] hover:text-neutral-950"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>

            {/* Search Bar Inside Side Menu */}
            <div className="border-b border-neutral-100 bg-neutral-50/70 px-4 py-3.5">
              <LiveSearchBar autoFocus={focusSearch} onNavigate={onClose} />
            </div>

            <div className="flex-1 overflow-y-auto px-3.5 py-4">
              <div className="mb-5 grid grid-cols-2 gap-2.5">
                <Link
                  href="/new-arrivals"
                  onClick={onClose}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-[#F2DC9B] bg-[#FEF9E7] px-3 py-2.5 text-sm font-bold text-[#047857] transition hover:bg-[#E5A923] hover:text-neutral-950"
                >
                  <Sparkles className="h-4 w-4 text-[#D49514]" />
                  <span>New Arrivals</span>
                </Link>
                <Link
                  href="/shop"
                  onClick={onClose}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3 py-2.5 text-sm font-bold text-neutral-800 transition hover:border-[#047857] hover:text-[#047857]"
                >
                  <ShoppingBag className="h-4 w-4 text-[#047857]" />
                  <span>All Products</span>
                </Link>
              </div>

              <div className="mb-2 px-2">
                <span className="text-xs font-bold tracking-wider text-[#D49514] uppercase">
                  সকল ক্যাটাগরি
                </span>
              </div>

              <div className="space-y-1">
                {categories.map((cat) => (
                  <DrawerCategoryItem key={cat._id} node={cat} onNavigate={onClose} />
                ))}
              </div>

              <div className="mt-5 space-y-1 border-t border-neutral-100 pt-4 text-sm font-medium text-neutral-700">
                <Link
                  href="/track-order"
                  onClick={onClose}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 hover:bg-emerald-50 hover:text-[#047857]"
                >
                  <PackageSearch className="h-4 w-4 text-[#047857]" />
                  <span>Track Order</span>
                </Link>
                <Link
                  href="/about"
                  onClick={onClose}
                  className="block rounded-xl px-3 py-2.5 hover:bg-emerald-50 hover:text-[#047857]"
                >
                  About Us
                </Link>
                <Link
                  href="/contact"
                  onClick={onClose}
                  className="block rounded-xl px-3 py-2.5 hover:bg-emerald-50 hover:text-[#047857]"
                >
                  Contact Us
                </Link>
                <a
                  href={`tel:${settings?.phone || '01700000000'}`}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[#047857] hover:bg-emerald-50"
                >
                  <Phone className="h-4 w-4" />
                  <span>Hotline: {settings?.phone || '01700000000'}</span>
                </a>
              </div>
            </div>

            {/* Bottom Auth Section */}
            <div className="border-t border-neutral-200 bg-neutral-50 p-4">
              {user ? (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <Link
                      href="/account"
                      onClick={onClose}
                      className="flex items-center gap-2.5"
                    >
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#047857] text-white">
                        <User className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-neutral-900">{user.name}</p>
                        <p className="text-xs text-neutral-500">{user.phone}</p>
                      </div>
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        void logout();
                        onClose();
                      }}
                      aria-label="Logout"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-neutral-200 bg-white text-neutral-600 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <LogOut className="h-4 w-4" />
                    </button>
                  </div>

                  {user.role === 'admin' && (
                    <Link
                      href="/admin"
                      onClick={onClose}
                      className="flex w-full items-center justify-center gap-2 rounded-full bg-[#E5A923] py-2.5 text-xs font-bold text-neutral-950 transition hover:bg-[#D49514]"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      <span>Admin Dashboard</span>
                    </Link>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <Link
                    href="/login"
                    onClick={onClose}
                    className="flex items-center justify-center gap-1.5 rounded-full border border-[#047857] bg-white py-2.5 text-sm font-bold text-[#047857] transition hover:bg-emerald-50"
                  >
                    <LogIn className="h-4 w-4" />
                    <span>Login</span>
                  </Link>
                  <Link
                    href="/register"
                    onClick={onClose}
                    className="flex items-center justify-center gap-1.5 rounded-full bg-[#047857] py-2.5 text-sm font-bold text-white transition hover:bg-[#065F46]"
                  >
                    <UserPlus className="h-4 w-4" />
                    <span>Sign Up</span>
                  </Link>
                </div>
              )}
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );
}
