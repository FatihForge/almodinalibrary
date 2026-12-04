'use client';

import { useAuthStore } from '@/store/useAuthStore';
import { useCartStore } from '@/store/useCartStore';
import { CategoryNode, ShopSettings } from '@/types/api.types';
import { LayoutDashboard, Menu, PackageSearch, Search, ShoppingBag, User } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { AlMadinaLogo } from '../ui/AlMadinaLogo';
import { LiveSearchBar } from './LiveSearchBar';
import { MegaMenu } from './MegaMenu';
import { SideDrawer } from './SideDrawer';

interface HeaderProps {
  categories: CategoryNode[];
  settings: ShopSettings | null;
}

export function Header({ categories, settings }: HeaderProps) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [focusSearchInDrawer, setFocusSearchInDrawer] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = useRef(0);

  const { user } = useAuthStore();
  const openCartDrawer = useCartStore((s) => s.openDrawer);
  const totalCount = useCartStore((s) => s.getTotalCount());

  useEffect(() => {
    const onScroll = () => {
      const currentY = window.scrollY;
      if (currentY <= 40) {
        setIsVisible(true);
      } else if (currentY > lastScrollY.current + 8 && currentY > 90) {
        setIsVisible(false);
      } else if (currentY < lastScrollY.current - 6) {
        setIsVisible(true);
      }
      lastScrollY.current = currentY;
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const openDrawerNormal = () => {
    setFocusSearchInDrawer(false);
    setIsDrawerOpen(true);
  };

  const openDrawerWithSearch = () => {
    setFocusSearchInDrawer(true);
    setIsDrawerOpen(true);
  };

  return (
    <>
      <header
        className={`no-print sticky top-0 z-40 border-b border-neutral-200/80 bg-white/98 backdrop-blur-md transition-transform duration-300 ease-out ${
          isVisible ? 'translate-y-0 shadow-xs' : '-translate-y-full'
        }`}
      >
        <div className="mx-auto max-w-7xl px-3.5 py-2.5 sm:px-6 sm:py-3">
          <div className="flex items-center justify-between gap-3">
            {/* Left: Mobile Menu Button + Crisp Logo */}
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={openDrawerNormal}
                aria-label="Open menu"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 text-[#047857] transition hover:border-[#047857] hover:bg-emerald-50 lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>

              <Link href="/" aria-label={settings?.shopNameBn || 'আল-মদিনা লাইব্রেরি'}>
                <AlMadinaLogo compact />
              </Link>
            </div>

            {/* Desktop Only: Clean Compact Search Bar */}
            <LiveSearchBar className="hidden max-w-md flex-1 lg:block" />

            {/* Right: Ultra-Clean Actions */}
            <div className="flex items-center gap-1.5 sm:gap-2.5">
              {/* Mobile Search Trigger (opens Side Menu focused on Search) */}
              <button
                type="button"
                onClick={openDrawerWithSearch}
                aria-label="Search products"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-neutral-50 text-neutral-700 transition hover:border-[#047857] hover:text-[#047857] lg:hidden"
              >
                <Search className="h-4.5 w-4.5" />
              </button>

              {/* Desktop Track Order */}
              <Link
                href="/track-order"
                className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-neutral-700 transition hover:bg-emerald-50 hover:text-[#047857] lg:inline-flex"
              >
                <PackageSearch className="h-4.5 w-4.5" />
                <span>Track Order</span>
              </Link>

              {/* Admin Badge (Desktop) */}
              {user?.role === 'admin' && (
                <Link
                  href="/admin"
                  className="hidden items-center gap-1.5 rounded-full bg-[#E5A923] px-3.5 py-2 text-xs font-bold text-neutral-950 transition hover:bg-[#D49514] lg:inline-flex"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  <span>Admin</span>
                </Link>
              )}

              {/* Desktop Login / Account */}
              <Link
                href={user ? '/account' : '/login'}
                className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-sm font-medium text-neutral-700 transition hover:bg-emerald-50 hover:text-[#047857] lg:inline-flex"
              >
                <User className="h-4.5 w-4.5" />
                <span className="max-w-[90px] truncate">
                  {user ? user.name.split(' ')[0] : 'Login'}
                </span>
              </Link>

              {/* Cart Trigger */}
              <button
                type="button"
                onClick={openCartDrawer}
                aria-label="Open Cart"
                className="relative flex h-10 items-center justify-center gap-2 rounded-full bg-[#047857] px-3.5 text-white shadow-xs transition hover:bg-[#065F46] sm:px-4"
              >
                <ShoppingBag className="h-4.5 w-4.5" />
                <span className="hidden text-sm font-semibold sm:inline">Cart</span>
                {totalCount > 0 && (
                  <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#E5A923] px-1 text-xs font-extrabold text-neutral-950">
                    {totalCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        <MegaMenu categories={categories} />
      </header>

      <SideDrawer
        isOpen={isDrawerOpen}
        onClose={() => {
          setIsDrawerOpen(false);
          setFocusSearchInDrawer(false);
        }}
        categories={categories}
        settings={settings}
        focusSearch={focusSearchInDrawer}
      />
    </>
  );
}
