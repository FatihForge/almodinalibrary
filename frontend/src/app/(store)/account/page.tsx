'use client';

import { ApiClientError } from '@/lib/api';
import { BANGLADESH_DISTRICTS, KUSHTIA_UPAZILAS } from '@/lib/bdLocations';
import { authApi, orderApi } from '@/lib/endpoints';
import { formatPrice } from '@/lib/format';
import { useAuthStore } from '@/store/useAuthStore';
import { useToastStore } from '@/store/useToastStore';
import { Order, ProductSummary } from '@/types/api.types';
import {
  Heart,
  LayoutDashboard,
  LogOut,
  MapPin,
  Package,
  Plus,
  Trash2,
  User,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ProductCard } from '@/components/product/ProductCard';

export default function AccountPage() {
  const router = useRouter();
  const { user, isHydrated, hydrate, logout } = useAuthStore();
  const showToast = useToastStore((s) => s.show);

  const [tab, setTab] = useState<'orders' | 'addresses' | 'wishlist' | 'profile'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);

  // Profile
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');

  // Address Form
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrDistrict, setAddrDistrict] = useState('Kushtia');
  const [addrUpazila, setAddrUpazila] = useState(KUSHTIA_UPAZILAS[0]);
  const [addrLine, setAddrLine] = useState('');
  const [addrPhone, setAddrPhone] = useState('');

  useEffect(() => {
    if (isHydrated && !user) {
      router.replace('/login');
    }
  }, [isHydrated, user, router]);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email || '');
      setAddrPhone(user.phone);
      orderApi
        .getMyOrders(1)
        .then((res) => setOrders(res.data || []))
        .catch(() => undefined);
    }
  }, [user]);

  if (!isHydrated || !user) {
    return <div className="py-20 text-center text-sm text-neutral-500">Loading account...</div>;
  }

  const wishlistProducts = (user.wishlist || []).filter(
    (w): w is ProductSummary => typeof w !== 'string'
  );

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await authApi.updateProfile({ name: name.trim(), email: email.trim() || undefined });
      await hydrate();
      showToast('প্রোফাইল আপডেট হয়েছে');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'আপডেট ব্যর্থ হয়েছে', 'error');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await authApi.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      showToast('পাসওয়ার্ড পরিবর্তন হয়েছে');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'পাসওয়ার্ড ভুল', 'error');
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await authApi.addAddress({
        label: addrLabel,
        recipientName: user.name,
        phone: addrPhone,
        district: addrDistrict,
        upazila: addrUpazila,
        addressLine: addrLine,
        isDefault: (user.addresses?.length || 0) === 0,
      });
      setAddrLine('');
      await hydrate();
      showToast('ঠিকানা সেভ হয়েছে');
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'ঠিকানা সেভ হয়নি', 'error');
    }
  };

  const handleRemoveAddress = async (id: string) => {
    try {
      await authApi.removeAddress(id);
      await hydrate();
      showToast('ঠিকানা মুছে ফেলা হয়েছে');
    } catch {
      showToast('মুছা যায়নি', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-3.5 py-7 sm:px-6 sm:py-10">
      {/* Top User Banner */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-5">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#047857] text-lg font-bold text-white">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-lg font-bold text-neutral-900">{user.name}</h1>
            <p className="text-xs text-neutral-500">
              {user.phone} {user.email ? `· ${user.email}` : ''}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {user.role === 'admin' && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#E5A923] px-4 py-2 text-xs font-bold text-neutral-950 hover:bg-[#D49514]"
            >
              <LayoutDashboard className="h-4 w-4" />
              <span>Admin Dashboard</span>
            </Link>
          )}
          <button
            type="button"
            onClick={() => void logout().then(() => router.push('/'))}
            className="inline-flex items-center gap-1.5 rounded-full border border-neutral-200 px-4 py-2 text-xs font-bold text-neutral-700 hover:bg-rose-50 hover:text-rose-600"
          >
            <LogOut className="h-4 w-4" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto pb-1">
        {[
          { id: 'orders', label: 'My Orders', Icon: Package },
          { id: 'addresses', label: 'Saved Addresses', Icon: MapPin },
          { id: 'wishlist', label: 'Wishlist', Icon: Heart },
          { id: 'profile', label: 'Profile & Password', Icon: User },
        ].map((t) => {
          const Icon = t.Icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition ${
                active
                  ? 'bg-[#047857] text-white'
                  : 'border border-neutral-200 bg-white text-neutral-700 hover:border-[#047857]'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Orders Tab */}
      {tab === 'orders' && (
        <div className="space-y-3">
          {orders.length === 0 ? (
            <div className="rounded-2xl border border-neutral-200 bg-white p-10 text-center text-sm text-neutral-500">
              আপনার এখনো কোনো অর্ডার নেই।
            </div>
          ) : (
            orders.map((ord) => (
              <div
                key={ord._id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-neutral-200 bg-white p-4"
              >
                <div>
                  <p className="text-sm font-extrabold text-[#047857]">{ord.orderNumber}</p>
                  <p className="text-xs text-neutral-500">
                    {new Date(ord.createdAt).toLocaleDateString()} · {ord.items.length} items
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="rounded-full bg-[#FEF9E7] px-3 py-1 text-xs font-bold uppercase text-[#B45309]">
                    {ord.orderStatus}
                  </span>
                  <span className="text-sm font-bold text-neutral-900">
                    {formatPrice(ord.totalAmount)}
                  </span>
                  <Link
                    href={`/track-order?order=${encodeURIComponent(ord.orderNumber)}&phone=${encodeURIComponent(ord.customerInfo.phone)}`}
                    className="text-xs font-bold text-[#047857] hover:underline"
                  >
                    Track →
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Addresses Tab */}
      {tab === 'addresses' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-3 lg:col-span-7">
            {(user.addresses || []).length === 0 ? (
              <div className="rounded-2xl border border-neutral-200 bg-white p-8 text-center text-sm text-neutral-500">
                কোনো ঠিকানা সেভ করা নেই।
              </div>
            ) : (
              user.addresses?.map((addr) => (
                <div
                  key={addr._id}
                  className="flex items-start justify-between rounded-2xl border border-neutral-200 bg-white p-4"
                >
                  <div>
                    <p className="text-xs font-bold text-[#D49514] uppercase">
                      {addr.label || 'Address'}
                    </p>
                    <p className="font-bold text-neutral-900">{addr.recipientName}</p>
                    <p className="text-sm text-neutral-600">{addr.addressLine}</p>
                    <p className="text-xs text-neutral-500">
                      {addr.upazila ? `${addr.upazila}, ` : ''}
                      {addr.district} · {addr.phone}
                    </p>
                  </div>
                  {addr._id && (
                    <button
                      type="button"
                      onClick={() => void handleRemoveAddress(addr._id!)}
                      className="rounded-lg p-1.5 text-neutral-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>

          <form
            onSubmit={handleAddAddress}
            className="space-y-3 rounded-2xl border border-neutral-200 bg-white p-5 lg:col-span-5"
          >
            <h2 className="flex items-center gap-1.5 text-sm font-bold text-[#047857]">
              <Plus className="h-4 w-4" />
              <span>Add New Address</span>
            </h2>
            <input
              type="text"
              value={addrLabel}
              onChange={(e) => setAddrLabel(e.target.value)}
              placeholder="Label (Home / Office)"
              className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
            />
            <input
              required
              type="tel"
              value={addrPhone}
              onChange={(e) => setAddrPhone(e.target.value)}
              placeholder="Phone"
              className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
            />
            <select
              value={addrDistrict}
              onChange={(e) => setAddrDistrict(e.target.value)}
              className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm"
            >
              {BANGLADESH_DISTRICTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
            {addrDistrict.toLowerCase() === 'kushtia' ? (
              <select
                value={addrUpazila}
                onChange={(e) => setAddrUpazila(e.target.value)}
                className="w-full rounded-xl border border-neutral-200 bg-white px-3 py-2 text-sm"
              >
                {KUSHTIA_UPAZILAS.map((u) => (
                  <option key={u} value={u}>
                    {u}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={addrUpazila}
                onChange={(e) => setAddrUpazila(e.target.value)}
                placeholder="Upazila / Area"
                className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
              />
            )}
            <input
              required
              type="text"
              value={addrLine}
              onChange={(e) => setAddrLine(e.target.value)}
              placeholder="Address Line"
              className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="w-full rounded-full bg-[#047857] py-2.5 text-xs font-bold text-white"
            >
              Save Address
            </button>
          </form>
        </div>
      )}

      {/* Wishlist Tab */}
      {tab === 'wishlist' && (
        <div>
          {wishlistProducts.length === 0 ? (
            <div className="rounded-2xl border border-neutral-200 bg-white p-10 text-center text-sm text-neutral-500">
              উইশলিস্টে কোনো পণ্য সেভ করা নেই।
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
              {wishlistProducts.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Profile Tab */}
      {tab === 'profile' && (
        <div className="grid gap-6 sm:grid-cols-2">
          <form
            onSubmit={handleUpdateProfile}
            className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-5"
          >
            <h2 className="text-sm font-bold text-[#047857]">Update Profile</h2>
            <input
              required
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Name"
              className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
            />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
              className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
            />
            <button
              type="submit"
              className="rounded-full bg-[#047857] px-6 py-2.5 text-xs font-bold text-white"
            >
              Save Changes
            </button>
          </form>

          <form
            onSubmit={handleChangePassword}
            className="space-y-4 rounded-2xl border border-neutral-200 bg-white p-5"
          >
            <h2 className="text-sm font-bold text-[#047857]">Change Password</h2>
            <input
              required
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Current Password"
              className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
            />
            <input
              required
              minLength={6}
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New Password"
              className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm"
            />
            <button
              type="submit"
              className="rounded-full bg-neutral-900 px-6 py-2.5 text-xs font-bold text-white hover:bg-[#047857]"
            >
              Update Password
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
