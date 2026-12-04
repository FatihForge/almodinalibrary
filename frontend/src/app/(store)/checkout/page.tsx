'use client';

import { ApiClientError } from '@/lib/api';
import { BANGLADESH_DISTRICTS, KUSHTIA_UPAZILAS } from '@/lib/bdLocations';
import { orderApi, storefrontApi } from '@/lib/endpoints';
import { formatPrice, getEffectivePrice, resolveImageUrl } from '@/lib/format';
import { useAuthStore } from '@/store/useAuthStore';
import { useCartStore } from '@/store/useCartStore';
import { useToastStore } from '@/store/useToastStore';
import { DeliveryZone, PaymentMethod, ShopSettings } from '@/types/api.types';
import { Check, Copy, CreditCard, MapPin, ShieldCheck, Tag, Truck } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const { items, getSubtotal, clearCart } = useCartStore();
  const showToast = useToastStore((s) => s.show);

  const [settings, setSettings] = useState<ShopSettings | null>(null);

  // Customer info
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [district, setDistrict] = useState('Kushtia');
  const [upazila, setUpazila] = useState(KUSHTIA_UPAZILAS[0]);
  const [addressLine, setAddressLine] = useState('');
  const [note, setNote] = useState('');

  // Delivery & Payment
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZone>('kushtia');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cod');
  const [senderNumber, setSenderNumber] = useState('');
  const [senderLastDigits, setSenderLastDigits] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [copiedAccount, setCopiedAccount] = useState(false);

  // Coupon
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    discount: number;
  } | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    storefrontApi
      .getPublicSettings()
      .then((res) => setSettings(res.data))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (user) {
      setName((prev) => prev || user.name);
      setPhone((prev) => prev || user.phone);
      if (user.email) setEmail((prev) => prev || user.email || '');

      const defAddr =
        user.addresses?.find((a) => a.isDefault) || user.addresses?.[0];
      if (defAddr && !addressLine) {
        setName(defAddr.recipientName);
        setPhone(defAddr.phone);
        setDistrict(defAddr.district);
        if (defAddr.upazila) setUpazila(defAddr.upazila);
        setAddressLine(defAddr.addressLine);
        setDeliveryZone(
          defAddr.district.toLowerCase() === 'kushtia' ? 'kushtia' : 'outside_kushtia'
        );
      }
    }
  }, [user, addressLine]);

  const handleDistrictChange = (val: string) => {
    setDistrict(val);
    if (deliveryZone !== 'shop_pickup') {
      setDeliveryZone(val.toLowerCase() === 'kushtia' ? 'kushtia' : 'outside_kushtia');
    }
    if (val.toLowerCase() === 'kushtia') {
      setUpazila(KUSHTIA_UPAZILAS[0]);
    } else {
      setUpazila('');
    }
  };

  const subtotal = getSubtotal();
  const deliveryCharge =
    deliveryZone === 'shop_pickup'
      ? settings?.deliveryCharges?.shopPickup ?? 0
      : deliveryZone === 'kushtia'
        ? settings?.deliveryCharges?.kushtia ?? 50
        : settings?.deliveryCharges?.outsideKushtia ?? 120;

  const discount = appliedCoupon ? appliedCoupon.discount : 0;
  const totalAmount = Math.max(0, subtotal - discount + deliveryCharge);

  const activePaymentAccount =
    paymentMethod === 'bkash'
      ? settings?.paymentAccounts?.bkash
      : paymentMethod === 'nagad'
        ? settings?.paymentAccounts?.nagad
        : paymentMethod === 'rocket'
          ? settings?.paymentAccounts?.rocket
          : null;

  const handleCopyAccount = async () => {
    if (!activePaymentAccount?.number) return;
    await navigator.clipboard.writeText(activePaymentAccount.number);
    setCopiedAccount(true);
    showToast('নম্বর কপি করা হয়েছে');
    setTimeout(() => setCopiedAccount(false), 2000);
  };

  const handleApplyCoupon = async () => {
    if (!couponInput.trim()) return;
    try {
      setCouponLoading(true);
      const res = await storefrontApi.validateCoupon({
        code: couponInput.trim(),
        subtotal,
      });
      setAppliedCoupon({ code: res.data.code, discount: res.data.discount });
      showToast(`কুপন ${res.data.code} অ্যাপ্লাই হয়েছে!`);
    } catch (err) {
      setAppliedCoupon(null);
      showToast(
        err instanceof ApiClientError ? err.message : 'কুপন কোডটি সঠিক নয়',
        'error'
      );
    } finally {
      setCouponLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (items.length === 0) {
      setErrorMsg('আপনার কার্টে কোনো পণ্য নেই');
      return;
    }

    if (paymentMethod !== 'cod') {
      if (!transactionId.trim()) {
        setErrorMsg('Transaction ID (TrxID) লিখুন');
        return;
      }
      if (!senderNumber.trim() && !senderLastDigits.trim()) {
        setErrorMsg('যেই নম্বর থেকে টাকা পাঠিয়েছেন তা লিখুন');
        return;
      }
    }

    try {
      setSubmitting(true);
      const res = await orderApi.createOrder({
        customerInfo: {
          name: name.trim(),
          phone: phone.trim(),
          email: email.trim() || undefined,
          district,
          upazila: upazila.trim() || undefined,
          addressLine: addressLine.trim(),
          note: note.trim() || undefined,
        },
        deliveryZone,
        items: items.map((i) => ({
          productId: i.productId,
          variantId: i.variantId,
          quantity: i.quantity,
        })),
        couponCode: appliedCoupon?.code,
        paymentMethod,
        paymentDetails:
          paymentMethod !== 'cod'
            ? {
                senderNumber: senderNumber.trim() || undefined,
                senderLastDigits: senderLastDigits.trim() || undefined,
                transactionId: transactionId.trim(),
                paidAmount: totalAmount,
              }
            : undefined,
      });

      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem('aml_last_order', JSON.stringify(res.data));
      }
      await clearCart();
      router.push(
        `/order-success?order=${encodeURIComponent(res.data.orderNumber)}&phone=${encodeURIComponent(
          res.data.customerInfo.phone
        )}`
      );
    } catch (err) {
      const msg =
        err instanceof ApiClientError ? err.message : 'অর্ডার সম্পন্ন করা যায়নি, আবার চেষ্টা করুন';
      setErrorMsg(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#047857]">Checkout</h1>
        <p className="mt-2 text-sm text-neutral-600">আপনার কার্টে কোনো পণ্য নেই।</p>
        <Link
          href="/shop"
          className="mt-5 inline-block rounded-full bg-[#047857] px-6 py-2.5 text-sm font-bold text-white"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-3.5 py-6 sm:px-6 sm:py-10">
      <div className="mb-6 border-b border-neutral-200 pb-4">
        <h1 className="text-2xl font-bold text-[#047857] sm:text-3xl">Checkout</h1>
        <p className="mt-0.5 text-sm text-neutral-600">
          লগইন ছাড়াই দ্রুত অর্ডার কনফার্ম করুন (Guest Checkout Available)
        </p>
      </div>

      {user && user.addresses && user.addresses.length > 0 && (
        <div className="mb-6 rounded-2xl border border-neutral-200 bg-neutral-50 p-4">
          <p className="text-xs font-bold text-neutral-600 uppercase">Saved Addresses:</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {user.addresses.map((addr) => (
              <button
                key={addr._id || addr.addressLine}
                type="button"
                onClick={() => {
                  setName(addr.recipientName);
                  setPhone(addr.phone);
                  setDistrict(addr.district);
                  if (addr.upazila) setUpazila(addr.upazila);
                  setAddressLine(addr.addressLine);
                  setDeliveryZone(
                    addr.district.toLowerCase() === 'kushtia'
                      ? 'kushtia'
                      : 'outside_kushtia'
                  );
                }}
                className="rounded-full border border-[#047857]/30 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#047857] hover:bg-emerald-50"
              >
                {addr.label || addr.district} · {addr.addressLine.slice(0, 24)}
              </button>
            ))}
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-12">
        {/* Left: Shipping + Delivery + Payment */}
        <div className="space-y-6 lg:col-span-7">
          {errorMsg && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              {errorMsg}
            </div>
          )}

          {/* Customer & Shipping Address */}
          <section className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-2 border-b border-neutral-100 pb-3">
              <MapPin className="h-5 w-5 text-[#047857]" />
              <h2 className="text-base font-bold text-neutral-900">
                ডেলিভারি ঠিকানা (Shipping Info)
              </h2>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">
                  আপনার নাম (Full Name) *
                </label>
                <input
                  required
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="যেমন: মো. রাকিবুল হাসান"
                  className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#047857] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">
                  মোবাইল নম্বর (Mobile) *
                </label>
                <input
                  required
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#047857] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">
                  জেলা (District) *
                </label>
                <select
                  value={district}
                  onChange={(e) => handleDistrictChange(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm focus:border-[#047857] focus:outline-none"
                >
                  {BANGLADESH_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">
                  উপজেলা / থানা (Upazila)
                </label>
                {district.toLowerCase() === 'kushtia' ? (
                  <select
                    value={upazila}
                    onChange={(e) => setUpazila(e.target.value)}
                    className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm focus:border-[#047857] focus:outline-none"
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
                    value={upazila}
                    onChange={(e) => setUpazila(e.target.value)}
                    placeholder="উপজেলা / এরিয়ার নাম"
                    className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#047857] focus:outline-none"
                  />
                )}
              </div>

              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-bold text-neutral-700">
                  বিস্তারিত ঠিকানা (Address Line) *
                </label>
                <input
                  required
                  type="text"
                  value={addressLine}
                  onChange={(e) => setAddressLine(e.target.value)}
                  placeholder="বাসা/হোল্ডিং নম্বর, রোড, মহল্লা বা ল্যান্ডমার্ক"
                  className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#047857] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">
                  Email (Optional)
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="example@email.com"
                  className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#047857] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">
                  Order Note (Optional)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="ডেলিভারি সংক্রান্ত কোনো নির্দেশনা"
                  className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm focus:border-[#047857] focus:outline-none"
                />
              </div>
            </div>
          </section>

          {/* Delivery Zone */}
          <section className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-2 border-b border-neutral-100 pb-3">
              <Truck className="h-5 w-5 text-[#047857]" />
              <h2 className="text-base font-bold text-neutral-900">Delivery Zone</h2>
            </div>

            <div className="grid gap-3 sm:grid-cols-3">
              {[
                {
                  id: 'shop_pickup' as DeliveryZone,
                  title: 'Shop Pickup',
                  sub: 'দোকান থেকে সংগ্রহ',
                  charge: settings?.deliveryCharges?.shopPickup ?? 0,
                },
                {
                  id: 'kushtia' as DeliveryZone,
                  title: 'কুষ্টিয়া জেলা',
                  sub: 'Kushtia Delivery',
                  charge: settings?.deliveryCharges?.kushtia ?? 50,
                },
                {
                  id: 'outside_kushtia' as DeliveryZone,
                  title: 'সারাদেশ (Courier)',
                  sub: 'Outside Kushtia',
                  charge: settings?.deliveryCharges?.outsideKushtia ?? 120,
                },
              ].map((z) => {
                const active = deliveryZone === z.id;
                return (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => setDeliveryZone(z.id)}
                    className={`rounded-xl border-2 p-3.5 text-left transition ${
                      active
                        ? 'border-[#047857] bg-emerald-50/60'
                        : 'border-neutral-200 bg-white hover:border-neutral-300'
                    }`}
                  >
                    <p className="text-sm font-bold text-neutral-900">{z.title}</p>
                    <p className="text-xs text-neutral-500">{z.sub}</p>
                    <p className="mt-1.5 text-sm font-extrabold text-[#047857]">
                      {z.charge === 0 ? 'Free (৳0)' : formatPrice(z.charge)}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Payment Method */}
          <section className="rounded-2xl border border-neutral-200 bg-white p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-2 border-b border-neutral-100 pb-3">
              <CreditCard className="h-5 w-5 text-[#047857]" />
              <h2 className="text-base font-bold text-neutral-900">Payment Method</h2>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { id: 'cod' as PaymentMethod, label: 'Cash on Delivery', badge: 'COD' },
                { id: 'bkash' as PaymentMethod, label: 'bKash', badge: 'Send Money' },
                { id: 'nagad' as PaymentMethod, label: 'Nagad', badge: 'Send Money' },
                { id: 'rocket' as PaymentMethod, label: 'Rocket', badge: 'Send Money' },
              ].map((pm) => {
                const active = paymentMethod === pm.id;
                return (
                  <button
                    key={pm.id}
                    type="button"
                    onClick={() => setPaymentMethod(pm.id)}
                    className={`rounded-xl border-2 p-3 text-left transition ${
                      active
                        ? 'border-[#047857] bg-emerald-50/70'
                        : 'border-neutral-200 bg-white hover:border-neutral-300'
                    }`}
                  >
                    <p className="text-sm font-bold text-neutral-900">{pm.label}</p>
                    <p className="text-[11px] font-medium text-[#D49514]">{pm.badge}</p>
                  </button>
                );
              })}
            </div>

            {paymentMethod !== 'cod' && (
              <div className="mt-4 space-y-4 rounded-xl border border-[#F2DC9B] bg-[#FEF9E7] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-neutral-600 uppercase">
                      {paymentMethod.toUpperCase()} Number ({activePaymentAccount?.accountType || 'Personal'})
                    </p>
                    <p className="text-lg font-extrabold text-[#047857]">
                      {activePaymentAccount?.number || '01700000000'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyAccount}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#047857] px-3.5 py-1.5 text-xs font-bold text-white"
                  >
                    {copiedAccount ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{copiedAccount ? 'Copied' : 'Copy Number'}</span>
                  </button>
                </div>

                {activePaymentAccount?.instructions && (
                  <p className="text-xs text-neutral-700">{activePaymentAccount.instructions}</p>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-neutral-700">
                      যে নম্বর থেকে পাঠিয়েছেন / শেষ ৪ ডিজিট *
                    </label>
                    <input
                      type="text"
                      value={senderNumber}
                      onChange={(e) => {
                        setSenderNumber(e.target.value);
                        setSenderLastDigits(e.target.value.slice(-4));
                      }}
                      placeholder="01XXXXXXXXX"
                      className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2 text-sm focus:border-[#047857] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-neutral-700">
                      Transaction ID (TrxID) *
                    </label>
                    <input
                      type="text"
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      placeholder="যেমন: BJK8923XYZ"
                      className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2 text-sm uppercase focus:border-[#047857] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-28 space-y-5 rounded-2xl border border-neutral-200 bg-white p-5 shadow-xs sm:p-6">
            <h2 className="border-b border-neutral-100 pb-3 text-base font-bold text-neutral-900">
              Order Summary ({items.length})
            </h2>

            <div className="max-h-72 space-y-3 overflow-y-auto pr-1">
              {items.map((item) => {
                const unit = getEffectivePrice(item.price, item.discountPrice);
                return (
                  <div
                    key={`${item.productId}-${item.variantId || 'default'}`}
                    className="flex items-center gap-3"
                  >
                    <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50">
                      <Image
                        src={resolveImageUrl(item.image)}
                        alt={item.titleBn || item.title}
                        fill
                        sizes="44px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-neutral-900">
                        {item.titleBn || item.title}
                      </p>
                      <p className="text-xs text-neutral-500">
                        Qty: {item.quantity} {item.variantName ? `· ${item.variantName}` : ''}
                      </p>
                    </div>
                    <p className="text-sm font-bold text-[#047857]">
                      {formatPrice(unit * item.quantity)}
                    </p>
                  </div>
                );
              })}
            </div>

            {/* Coupon Box */}
            <div className="flex gap-2 border-t border-neutral-100 pt-4">
              <div className="relative flex-1">
                <Tag className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Coupon Code"
                  className="w-full rounded-full border border-neutral-200 py-2 pr-3 pl-9 text-xs font-semibold uppercase focus:border-[#047857] focus:outline-none"
                />
              </div>
              <button
                type="button"
                disabled={couponLoading}
                onClick={handleApplyCoupon}
                className="rounded-full bg-neutral-900 px-4 py-2 text-xs font-bold text-white hover:bg-[#047857]"
              >
                {couponLoading ? '...' : 'Apply'}
              </button>
            </div>

            {/* Totals */}
            <div className="space-y-2 border-t border-neutral-100 pt-4 text-sm">
              <div className="flex justify-between">
                <span className="text-neutral-600">Subtotal</span>
                <span className="font-semibold text-neutral-900">{formatPrice(subtotal)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-[#047857]">
                  <span>Coupon ({appliedCoupon?.code})</span>
                  <span className="font-bold">-{formatPrice(discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-neutral-600">Delivery Charge</span>
                <span className="font-semibold text-neutral-900">
                  {deliveryCharge === 0 ? 'Free' : formatPrice(deliveryCharge)}
                </span>
              </div>
              <div className="flex justify-between border-t border-neutral-100 pt-3 text-base">
                <span className="font-bold text-neutral-900">Total Payable</span>
                <span className="text-xl font-extrabold text-[#047857]">
                  {formatPrice(totalAmount)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-[#047857] py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#065F46] disabled:opacity-60"
            >
              <ShieldCheck className="h-4.5 w-4.5 text-[#FDE047]" />
              <span>{submitting ? 'Confirming Order...' : `Confirm Order · ${formatPrice(totalAmount)}`}</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
