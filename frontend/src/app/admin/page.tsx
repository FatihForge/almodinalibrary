'use client';

import { AdminStatusBadge, ORDER_STATUS_META } from '@/components/admin/AdminBadges';
import { adminApi } from '@/lib/endpoints';
import { formatPrice } from '@/lib/format';
import { DashboardStats, OrderStatus } from '@/types/api.types';
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  CheckCircle2,
  Package,
  Plus,
  RefreshCw,
  ShoppingBag,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const res = await adminApi.getDashboard();
      setStats(res.data);
    } catch {
      setError('ড্যাশবোর্ড ডেটা লোড করা যায়নি।');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  if (loading && !stats) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl border border-neutral-200 bg-white" />
        ))}
      </div>
    );
  }

  if (error && !stats) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-white p-6 text-center">
        <p className="text-sm font-semibold text-rose-700">{error}</p>
        <button
          type="button"
          onClick={loadStats}
          className="mt-3 rounded-full bg-[#047857] px-4 py-2 text-xs font-bold text-white"
        >
          পুনরায় চেষ্টা করুন
        </button>
      </div>
    );
  }

  if (!stats) return null;

  const kpiCards = [
    {
      label: 'Total Revenue',
      value: formatPrice(stats.revenue.totalRevenue),
      sub: `Verified: ${formatPrice(stats.revenue.verifiedRevenue)}`,
      icon: Banknote,
      accent: 'bg-emerald-50 text-[#047857]',
    },
    {
      label: 'Verified Revenue',
      value: formatPrice(stats.revenue.verifiedRevenue),
      sub: 'Confirmed & paid orders',
      icon: CheckCircle2,
      accent: 'bg-[#FEF9E7] text-[#B45309]',
    },
    {
      label: 'Total Orders',
      value: String(stats.counts.totalOrders),
      sub: `Today: ${stats.counts.todayOrders} new`,
      icon: ShoppingBag,
      accent: 'bg-sky-50 text-sky-700',
    },
    {
      label: 'Active Products',
      value: `${stats.counts.activeProducts} / ${stats.counts.totalProducts}`,
      sub: `Customers: ${stats.counts.totalCustomers}`,
      icon: Package,
      accent: 'bg-purple-50 text-purple-700',
    },
  ];

  const statuses: OrderStatus[] = [
    'pending',
    'confirmed',
    'processing',
    'shipped',
    'delivered',
    'cancelled',
  ];

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-neutral-900">Store Overview</h2>
          <p className="text-xs text-neutral-500">
            আজকের সেলস, পেন্ডিং অর্ডার ও স্টক অ্যালার্ট এক নজরে দেখুন
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={loadStats}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3.5 py-2 text-xs font-semibold text-neutral-700 hover:bg-neutral-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <Link
            href="/admin/products?new=1"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#047857] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#065F46]"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Product
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-2xs"
            >
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-semibold text-neutral-500">{card.label}</p>
                  <p className="mt-1.5 text-2xl font-bold text-neutral-900">{card.value}</p>
                  <p className="mt-1 text-xs font-medium text-neutral-500">{card.sub}</p>
                </div>
                <div className={`rounded-xl p-2.5 ${card.accent}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Order Status Breakdown Strip */}
      <div className="rounded-2xl border border-neutral-200 bg-white p-4 sm:p-5">
        <div className="mb-3 flex items-center justify-between">
          <h3 className="text-sm font-bold text-neutral-900">Order Pipeline</h3>
          <Link
            href="/admin/orders"
            className="inline-flex items-center gap-1 text-xs font-bold text-[#047857] hover:underline"
          >
            All Orders <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
          {statuses.map((st) => {
            const count = stats.statusBreakdown[st] || 0;
            const meta = ORDER_STATUS_META[st];
            return (
              <Link
                key={st}
                href={`/admin/orders?status=${st}`}
                className="rounded-xl border border-neutral-100 bg-neutral-50/60 p-3 transition hover:border-[#047857]/40 hover:bg-emerald-50/40"
              >
                <span
                  className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-bold ${meta.badgeClass}`}
                >
                  {meta.label}
                </span>
                <p className="mt-2 text-xl font-bold text-neutral-900">{count}</p>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Two Panels: Recent Orders + Low Stock Alerts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Recent Orders (2 cols) */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-5 xl:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-4.5 w-4.5 text-[#047857]" />
              <h3 className="text-base font-bold text-neutral-900">Recent Orders</h3>
            </div>
            <Link
              href="/admin/orders"
              className="text-xs font-bold text-[#047857] hover:underline"
            >
              Manage Orders
            </Link>
          </div>

          {stats.recentOrders.length === 0 ? (
            <p className="py-8 text-center text-sm text-neutral-500">এখনো কোনো অর্ডার নেই।</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[540px] text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-100 text-neutral-500">
                    <th className="pb-2.5 font-semibold">Order #</th>
                    <th className="pb-2.5 font-semibold">Customer</th>
                    <th className="pb-2.5 font-semibold">Amount</th>
                    <th className="pb-2.5 font-semibold">Payment</th>
                    <th className="pb-2.5 font-semibold">Order Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {stats.recentOrders.map((order) => (
                    <tr key={order._id} className="hover:bg-neutral-50/70">
                      <td className="py-3 font-bold text-[#047857]">
                        <Link
                          href={`/admin/orders?search=${order.orderNumber}`}
                          className="hover:underline"
                        >
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="py-3">
                        <p className="font-semibold text-neutral-900">{order.customerInfo.name}</p>
                        <p className="text-[11px] text-neutral-500">{order.customerInfo.phone}</p>
                      </td>
                      <td className="py-3 font-bold text-neutral-900">
                        {formatPrice(order.totalAmount)}
                      </td>
                      <td className="py-3">
                        <AdminStatusBadge status={order.paymentStatus} kind="payment" />
                      </td>
                      <td className="py-3">
                        <AdminStatusBadge status={order.orderStatus} kind="order" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Low Stock Alerts (1 col) */}
        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4.5 w-4.5 text-amber-600" />
              <h3 className="text-base font-bold text-neutral-900">Low Stock Alerts</h3>
            </div>
            <Link
              href="/admin/products"
              className="text-xs font-bold text-[#047857] hover:underline"
            >
              Inventory
            </Link>
          </div>

          {stats.lowStockProducts.length === 0 ? (
            <div className="rounded-xl bg-emerald-50/60 p-4 text-center text-xs font-semibold text-[#047857]">
              সব প্রোডাক্ট পর্যাপ্ত স্টকে আছে!
            </div>
          ) : (
            <div className="space-y-2.5">
              {stats.lowStockProducts.map((item) => (
                <Link
                  key={item._id}
                  href={`/admin/products?search=${encodeURIComponent(item.title)}`}
                  className="flex items-center justify-between rounded-xl border border-neutral-100 bg-neutral-50/70 px-3.5 py-2.5 transition hover:border-amber-200 hover:bg-amber-50/40"
                >
                  <div className="min-w-0 pr-2">
                    <p className="truncate text-xs font-bold text-neutral-900">
                      {item.titleBn || item.title}
                    </p>
                    <p className="text-[11px] text-neutral-500">
                      Alert below: {item.lowStockThreshold}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      item.stock === 0
                        ? 'bg-rose-100 text-rose-700'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {item.stock === 0 ? 'Out of Stock' : `${item.stock} left`}
                  </span>
                </Link>
              ))}
            </div>
          )}

          {/* Customer summary shortcut */}
          <div className="mt-5 flex items-center justify-between rounded-xl border border-neutral-100 bg-[#FEF9E7]/70 px-3.5 py-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-neutral-700">
              <Users className="h-4 w-4 text-[#B45309]" />
              <span>Total Registered Customers</span>
            </div>
            <Link
              href="/admin/users"
              className="text-sm font-bold text-[#064E3B] hover:underline"
            >
              {stats.counts.totalCustomers}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
