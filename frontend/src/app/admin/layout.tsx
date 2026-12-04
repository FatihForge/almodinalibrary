'use client';

import { AlMadinaLogo } from '@/components/ui/AlMadinaLogo';
import { useAuthStore } from '@/store/useAuthStore';
import { useToastStore } from '@/store/useToastStore';
import {
  ExternalLink,
  FolderTree,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  ShieldAlert,
  ShoppingBag,
  Tag,
  Users,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';

const NAV_ITEMS = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { href: '/admin/orders', label: 'Orders & Invoices', icon: ShoppingBag },
  { href: '/admin/products', label: 'Products & Books', icon: Package },
  { href: '/admin/categories', label: 'Categories & Authors', icon: FolderTree },
  { href: '/admin/coupons', label: 'Coupons', icon: Tag },
  { href: '/admin/banners', label: 'Banners', icon: ImageIcon },
  { href: '/admin/users', label: 'Customers & Reviews', icon: Users },
  { href: '/admin/settings', label: 'Shop Settings', icon: Settings },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isHydrated, logout } = useAuthStore();
  const showToast = useToastStore((s) => s.show);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const isAdminLoginRoute = pathname === '/admin/login';

  useEffect(() => {
    if (isAdminLoginRoute) return;
    if (isHydrated && !user) {
      router.replace('/login');
    }
  }, [isHydrated, user, isAdminLoginRoute, router]);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  if (isAdminLoginRoute) {
    return <>{children}</>;
  }

  if (!isHydrated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FBF9F4]">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-[#047857] border-t-transparent" />
          <p className="mt-3 text-sm font-semibold text-neutral-600">Loading Admin Panel...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  if (user.role !== 'admin') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FBF9F4] px-4">
        <div className="max-w-md rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-xl font-bold text-neutral-900">Admin Access Required</h1>
          <p className="mt-2 text-sm text-neutral-600">
            আপনার অ্যাকাউন্টটি অ্যাডমিন হিসেবে অনুমোদিত নয়। অনুগ্রহ করে শপ স্টোরে ফিরে যান।
          </p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <Link
              href="/"
              className="rounded-full bg-[#047857] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#065F46]"
            >
              Go to Store
            </Link>
            <Link
              href="/account"
              className="rounded-full border border-neutral-300 px-5 py-2.5 text-sm font-bold text-neutral-700 transition hover:bg-neutral-50"
            >
              My Account
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const handleLogout = async () => {
    await logout();
    showToast('লগআউট সম্পন্ন হয়েছে');
    router.push('/login');
  };

  const renderNavLinks = () => (
    <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
      {NAV_ITEMS.map((item) => {
        const active = item.exact
          ? pathname === item.href
          : pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
              active
                ? 'bg-[#E5A923] text-[#064E3B] shadow-xs'
                : 'text-emerald-100/90 hover:bg-white/10 hover:text-white'
            }`}
          >
            <Icon className="h-4.5 w-4.5 shrink-0" />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  const renderSidebarFooter = () => (
    <div className="border-t border-white/10 p-3 space-y-1.5">
      <Link
        href="/"
        className="flex items-center justify-between rounded-xl px-3.5 py-2.5 text-xs font-semibold text-emerald-100 transition hover:bg-white/10 hover:text-white"
      >
        <span>View Storefront</span>
        <ExternalLink className="h-4 w-4" />
      </Link>
      <button
        type="button"
        onClick={handleLogout}
        className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-rose-200 transition hover:bg-rose-500/20 hover:text-white"
      >
        <LogOut className="h-4 w-4" />
        <span>Logout ({user.name})</span>
      </button>
    </div>
  );

  const activeNav = NAV_ITEMS.find((item) =>
    item.exact ? pathname === item.href : pathname.startsWith(item.href)
  );

  return (
    <div className="flex min-h-screen bg-[#F6F8F7] text-neutral-900">
      {/* Desktop Fixed Sidebar */}
      <aside className="no-print hidden w-64 shrink-0 flex-col bg-[#064E3B] text-white lg:flex">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
          <Link href="/admin">
            <AlMadinaLogo variant="light" compact />
          </Link>
        </div>
        <div className="px-4 pt-3 pb-1">
          <span className="inline-block rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-bold tracking-wider text-[#FDE047] uppercase">
            Admin Control Panel
          </span>
        </div>
        {renderNavLinks()}
        {renderSidebarFooter()}
      </aside>

      {/* Mobile Drawer Backdrop */}
      {drawerOpen && (
        <div
          className="no-print fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      {/* Mobile Slide-Out Sidebar */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-[#064E3B] text-white shadow-2xl transition-transform duration-200 lg:hidden ${
          drawerOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3.5">
          <Link href="/admin">
            <AlMadinaLogo variant="light" compact />
          </Link>
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={() => setDrawerOpen(false)}
            className="rounded-lg p-1.5 text-emerald-100 hover:bg-white/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        {renderNavLinks()}
        {renderSidebarFooter()}
      </aside>

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Admin Header */}
        <header className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-neutral-200 bg-white/95 px-4 py-3 backdrop-blur-sm sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open admin menu"
              onClick={() => setDrawerOpen(true)}
              className="rounded-xl border border-neutral-200 p-2 text-neutral-700 hover:bg-neutral-100 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-base font-bold text-[#064E3B] sm:text-lg">
                {activeNav?.label || 'Admin Panel'}
              </h1>
              <p className="hidden text-xs text-neutral-500 sm:block">
                আল-মদিনা লাইব্রেরি এন্ড শপ — স্টোর ম্যানেজমেন্ট
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/admin/products?new=1"
              className="hidden rounded-full bg-[#047857] px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-[#065F46] sm:inline-flex"
            >
              + Add Product
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 px-3 py-1.5 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Store</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
