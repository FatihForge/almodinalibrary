'use client';

import {
  AdminStatusBadge,
  DELIVERY_ZONE_LABELS,
  ORDER_STATUS_META,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_META,
} from '@/components/admin/AdminBadges';
import { ApiClientError } from '@/lib/api';
import { adminApi } from '@/lib/endpoints';
import { formatPrice } from '@/lib/format';
import { useToastStore } from '@/store/useToastStore';
import {
  Order,
  OrderInvoice,
  OrderStatus,
  PaginationMeta,
  PaymentStatus,
} from '@/types/api.types';
import { Eye, FileText, Printer, Search, ShoppingBag, X } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import React, { Suspense, useCallback, useEffect, useState } from 'react';

const ORDER_STATUSES: OrderStatus[] = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
];

const PAYMENT_STATUSES: PaymentStatus[] = [
  'pending',
  'submitted',
  'verified',
  'failed',
  'refunded',
];

function AdminOrdersContent() {
  const searchParams = useSearchParams();
  const showToast = useToastStore((s) => s.show);

  const [orders, setOrders] = useState<Order[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [statusFilter, setStatusFilter] = useState(searchParams.get('status') || '');
  const [paymentFilter, setPaymentFilter] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  // Order Detail Modal
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [nextOrderStatus, setNextOrderStatus] = useState<OrderStatus>('pending');
  const [orderNote, setOrderNote] = useState('');
  const [nextPaymentStatus, setNextPaymentStatus] = useState<PaymentStatus>('pending');
  const [paymentNote, setPaymentNote] = useState('');
  const [savingUpdate, setSavingUpdate] = useState(false);

  // Printable Invoice Modal
  const [invoice, setInvoice] = useState<OrderInvoice | null>(null);
  const [loadingInvoice, setLoadingInvoice] = useState(false);

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      const res = await adminApi.getOrders({
        page,
        limit: 20,
        search: search.trim() || undefined,
        orderStatus: statusFilter || undefined,
        paymentStatus: paymentFilter || undefined,
      });
      setOrders(res.data || []);
      setMeta(res.meta || null);
    } catch {
      showToast('অর্ডার তালিকা লোড করা যায়নি');
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, paymentFilter, showToast]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const openOrderModal = (order: Order) => {
    setSelectedOrder(order);
    setNextOrderStatus(order.orderStatus);
    setOrderNote('');
    setNextPaymentStatus(order.paymentStatus);
    setPaymentNote('');
  };

  const handleUpdateOrderStatus = async () => {
    if (!selectedOrder) return;
    try {
      setSavingUpdate(true);
      const res = await adminApi.updateOrderStatus(selectedOrder._id, {
        orderStatus: nextOrderStatus,
        ...(orderNote.trim() ? { note: orderNote.trim() } : {}),
      });
      setSelectedOrder(res.data);
      setOrderNote('');
      showToast('অর্ডার স্ট্যাটাস আপডেট হয়েছে!');
      loadOrders();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'আপডেট ব্যর্থ');
    } finally {
      setSavingUpdate(false);
    }
  };

  const handleUpdatePaymentStatus = async () => {
    if (!selectedOrder) return;
    try {
      setSavingUpdate(true);
      const res = await adminApi.updatePaymentStatus(selectedOrder._id, {
        paymentStatus: nextPaymentStatus,
        ...(paymentNote.trim() ? { note: paymentNote.trim() } : {}),
      });
      setSelectedOrder(res.data);
      setPaymentNote('');
      showToast('পেমেন্ট স্ট্যাটাস আপডেট হয়েছে!');
      loadOrders();
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'আপডেট ব্যর্থ');
    } finally {
      setSavingUpdate(false);
    }
  };

  const openInvoice = async (orderId: string) => {
    try {
      setLoadingInvoice(true);
      const res = await adminApi.getOrderInvoice(orderId);
      setInvoice(res.data);
    } catch (err) {
      showToast(err instanceof ApiClientError ? err.message : 'ইনভয়েস লোড করা যায়নি');
    } finally {
      setLoadingInvoice(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Main List Wrapper (.no-print while invoice modal open) */}
      <div className={invoice ? 'no-print space-y-5' : 'space-y-5'}>
        {/* Filter Bar */}
        <div className="flex flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search Order #, Phone, Customer Name, TrxID..."
              className="w-full rounded-xl border border-neutral-200 py-2 pr-3 pl-9 text-xs focus:border-[#047857] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-neutral-200 px-3 py-2 text-xs focus:border-[#047857] focus:outline-none"
            >
              <option value="">All Order Status</option>
              {ORDER_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {ORDER_STATUS_META[st].label}
                </option>
              ))}
            </select>

            <select
              value={paymentFilter}
              onChange={(e) => {
                setPaymentFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-neutral-200 px-3 py-2 text-xs focus:border-[#047857] focus:outline-none"
            >
              <option value="">All Payment Status</option>
              {PAYMENT_STATUSES.map((ps) => (
                <option key={ps} value={ps}>
                  {PAYMENT_STATUS_META[ps].label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Orders List */}
        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-16 animate-pulse rounded-2xl bg-white" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-neutral-200 bg-white p-12 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-neutral-300" />
            <p className="mt-3 text-sm font-bold text-neutral-700">কোনো অর্ডার পাওয়া যায়নি</p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden overflow-x-auto rounded-2xl border border-neutral-200 bg-white lg:block">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-neutral-100 bg-neutral-50/70 text-neutral-500">
                    <th className="px-4 py-3 font-semibold">Order # &amp; Date</th>
                    <th className="px-4 py-3 font-semibold">Customer</th>
                    <th className="px-4 py-3 font-semibold">Delivery</th>
                    <th className="px-4 py-3 font-semibold">Payment &amp; TrxID</th>
                    <th className="px-4 py-3 font-semibold">Total</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {orders.map((order) => (
                    <tr key={order._id} className="hover:bg-neutral-50/60">
                      <td className="px-4 py-3">
                        <p className="font-bold text-[#047857]">{order.orderNumber}</p>
                        <p className="text-[11px] text-neutral-400">
                          {new Date(order.createdAt).toLocaleDateString('en-GB', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-bold text-neutral-900">{order.customerInfo.name}</p>
                        <p className="text-[11px] text-neutral-500">{order.customerInfo.phone}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-semibold text-neutral-700">
                          {DELIVERY_ZONE_LABELS[order.deliveryZone]}
                        </p>
                        <p className="text-[11px] text-neutral-500">
                          {order.customerInfo.district}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col gap-1">
                          <span className="font-semibold text-neutral-800">
                            {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                          </span>
                          <AdminStatusBadge status={order.paymentStatus} kind="payment" />
                          {order.paymentDetails?.transactionId && (
                            <span className="font-mono text-[10px] text-neutral-500">
                              Trx: {order.paymentDetails.transactionId}
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-bold text-neutral-900">
                          {formatPrice(order.totalAmount)}
                        </p>
                        <p className="text-[11px] text-neutral-400">
                          {order.items.reduce((s, it) => s + it.quantity, 0)} items
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <AdminStatusBadge status={order.orderStatus} kind="order" />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => openOrderModal(order)}
                            className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-bold text-[#047857] hover:bg-emerald-100"
                          >
                            <Eye className="h-3.5 w-3.5" /> Manage
                          </button>
                          <button
                            type="button"
                            onClick={() => openInvoice(order._id)}
                            disabled={loadingInvoice}
                            className="inline-flex items-center gap-1 rounded-full border border-neutral-200 px-3 py-1.5 text-[11px] font-bold text-neutral-700 hover:bg-neutral-50"
                            title="Print Invoice"
                          >
                            <FileText className="h-3.5 w-3.5" /> Invoice
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="space-y-3 lg:hidden">
              {orders.map((order) => (
                <div
                  key={order._id}
                  className="rounded-2xl border border-neutral-200 bg-white p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-sm font-bold text-[#047857]">{order.orderNumber}</p>
                      <p className="text-xs font-semibold text-neutral-900">
                        {order.customerInfo.name} · {order.customerInfo.phone}
                      </p>
                    </div>
                    <AdminStatusBadge status={order.orderStatus} kind="order" />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-neutral-600">
                        {PAYMENT_METHOD_LABELS[order.paymentMethod]}
                      </span>
                      <AdminStatusBadge status={order.paymentStatus} kind="payment" />
                    </div>
                    <span className="text-sm font-bold text-neutral-900">
                      {formatPrice(order.totalAmount)}
                    </span>
                  </div>
                  <div className="flex justify-end gap-2 border-t border-neutral-100 pt-2.5">
                    <button
                      type="button"
                      onClick={() => openOrderModal(order)}
                      className="inline-flex items-center gap-1 rounded-full bg-[#047857] px-3.5 py-1.5 text-xs font-bold text-white"
                    >
                      Manage Order
                    </button>
                    <button
                      type="button"
                      onClick={() => openInvoice(order._id)}
                      className="inline-flex items-center gap-1 rounded-full border border-neutral-200 px-3.5 py-1.5 text-xs font-bold text-neutral-700"
                    >
                      <FileText className="h-3.5 w-3.5" /> Invoice
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {meta && meta.totalPages > 1 && (
              <div className="flex items-center justify-between rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-xs">
                <span className="text-neutral-500">
                  Page {meta.page} of {meta.totalPages} ({meta.total} orders)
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
      </div>

      {/* Order Detail & Status Management Modal */}
      {selectedOrder && (
        <div className="no-print fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-3 sm:p-6">
          <div className="my-4 w-full max-w-3xl rounded-3xl bg-white p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between border-b border-neutral-100 pb-4">
              <div>
                <h2 className="text-lg font-bold text-[#064E3B]">
                  Order {selectedOrder.orderNumber}
                </h2>
                <p className="text-xs text-neutral-500">
                  Placed on{' '}
                  {new Date(selectedOrder.createdAt).toLocaleString('en-GB', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const id = selectedOrder._id;
                    setSelectedOrder(null);
                    openInvoice(id);
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-[#047857] px-3 py-1.5 text-xs font-bold text-[#047857] hover:bg-emerald-50"
                >
                  <FileText className="h-3.5 w-3.5" /> Invoice
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedOrder(null)}
                  className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Customer & Payment Info */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-neutral-100 bg-neutral-50/70 p-4 text-xs space-y-1">
                <p className="font-bold text-neutral-800 uppercase">Customer &amp; Delivery</p>
                <p className="pt-1 font-bold text-neutral-900">
                  {selectedOrder.customerInfo.name}
                </p>
                <p className="text-neutral-700">{selectedOrder.customerInfo.phone}</p>
                {selectedOrder.customerInfo.email && (
                  <p className="text-neutral-600">{selectedOrder.customerInfo.email}</p>
                )}
                <p className="text-neutral-700">
                  {selectedOrder.customerInfo.addressLine},{' '}
                  {selectedOrder.customerInfo.upazila
                    ? `${selectedOrder.customerInfo.upazila}, `
                    : ''}
                  {selectedOrder.customerInfo.district}
                </p>
                <p className="font-semibold text-[#047857]">
                  Zone: {DELIVERY_ZONE_LABELS[selectedOrder.deliveryZone]}
                </p>
                {selectedOrder.customerInfo.note && (
                  <p className="pt-1 text-amber-800">Note: {selectedOrder.customerInfo.note}</p>
                )}
              </div>

              <div className="rounded-2xl border border-neutral-100 bg-neutral-50/70 p-4 text-xs space-y-1.5">
                <p className="font-bold text-neutral-800 uppercase">Payment Details</p>
                <div className="flex items-center justify-between pt-1">
                  <span>Method:</span>
                  <span className="font-bold">
                    {PAYMENT_METHOD_LABELS[selectedOrder.paymentMethod]}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Status:</span>
                  <AdminStatusBadge status={selectedOrder.paymentStatus} kind="payment" />
                </div>
                {selectedOrder.paymentDetails?.senderNumber && (
                  <div className="flex justify-between">
                    <span>Sender:</span>
                    <span className="font-mono font-bold">
                      {selectedOrder.paymentDetails.senderNumber}
                    </span>
                  </div>
                )}
                {selectedOrder.paymentDetails?.senderLastDigits && (
                  <div className="flex justify-between">
                    <span>Last Digits:</span>
                    <span className="font-mono font-bold">
                      {selectedOrder.paymentDetails.senderLastDigits}
                    </span>
                  </div>
                )}
                {selectedOrder.paymentDetails?.transactionId && (
                  <div className="flex justify-between">
                    <span>TrxID:</span>
                    <span className="font-mono font-bold text-[#047857]">
                      {selectedOrder.paymentDetails.transactionId}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Order Items */}
            <div className="rounded-2xl border border-neutral-200 overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-neutral-50 text-neutral-500">
                  <tr>
                    <th className="px-4 py-2.5 font-semibold">Item</th>
                    <th className="px-4 py-2.5 text-center font-semibold">Qty</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Unit</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {selectedOrder.items.map((item, idx) => (
                    <tr key={`${item.product}-${idx}`}>
                      <td className="px-4 py-2.5">
                        <p className="font-bold text-neutral-900">
                          {item.titleBn || item.title}
                        </p>
                        {item.variantName && (
                          <p className="text-[11px] text-neutral-500">{item.variantName}</p>
                        )}
                      </td>
                      <td className="px-4 py-2.5 text-center">{item.quantity}</td>
                      <td className="px-4 py-2.5 text-right">{formatPrice(item.unitPrice)}</td>
                      <td className="px-4 py-2.5 text-right font-bold">
                        {formatPrice(item.subtotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="border-t border-neutral-100 bg-neutral-50/70 px-4 py-3 text-xs space-y-1">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>{formatPrice(selectedOrder.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Charge:</span>
                  <span>{formatPrice(selectedOrder.deliveryCharge)}</span>
                </div>
                {selectedOrder.discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Discount ({selectedOrder.couponCode}):</span>
                    <span>-{formatPrice(selectedOrder.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-neutral-200 pt-1.5 text-sm font-bold text-[#064E3B]">
                  <span>Total Amount:</span>
                  <span>{formatPrice(selectedOrder.totalAmount)}</span>
                </div>
              </div>
            </div>

            {/* Status Update Controls */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-neutral-200 p-4 space-y-2.5">
                <p className="text-xs font-bold text-neutral-800">Update Order Status</p>
                <select
                  value={nextOrderStatus}
                  onChange={(e) => setNextOrderStatus(e.target.value as OrderStatus)}
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs font-semibold"
                >
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {ORDER_STATUS_META[st].label}
                    </option>
                  ))}
                </select>
                <input
                  value={orderNote}
                  onChange={(e) => setOrderNote(e.target.value)}
                  placeholder="Optional note (e.g. Sent via Steadfast)"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  disabled={savingUpdate}
                  onClick={handleUpdateOrderStatus}
                  className="w-full rounded-full bg-[#047857] py-2 text-xs font-bold text-white hover:bg-[#065F46] disabled:opacity-60"
                >
                  Save Order Status
                </button>
              </div>

              <div className="rounded-2xl border border-neutral-200 p-4 space-y-2.5">
                <p className="text-xs font-bold text-neutral-800">Verify Payment Status</p>
                <select
                  value={nextPaymentStatus}
                  onChange={(e) => setNextPaymentStatus(e.target.value as PaymentStatus)}
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs font-semibold"
                >
                  {PAYMENT_STATUSES.map((ps) => (
                    <option key={ps} value={ps}>
                      {PAYMENT_STATUS_META[ps].label}
                    </option>
                  ))}
                </select>
                <input
                  value={paymentNote}
                  onChange={(e) => setPaymentNote(e.target.value)}
                  placeholder="Verification note"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-xs"
                />
                <button
                  type="button"
                  disabled={savingUpdate}
                  onClick={handleUpdatePaymentStatus}
                  className="w-full rounded-full bg-[#E5A923] py-2 text-xs font-bold text-[#064E3B] hover:bg-[#D49514] disabled:opacity-60"
                >
                  Save Payment Status
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Printable Invoice View */}
      {invoice && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-3 sm:p-6 print:static print:block print:overflow-visible print:bg-white print:p-0">
          <div className="my-4 w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl sm:p-8 print:my-0 print:max-w-none print:rounded-none print:p-4 print:shadow-none">
            <div className="no-print mb-5 flex items-center justify-between border-b border-neutral-100 pb-3">
              <h3 className="text-sm font-bold text-[#064E3B]">
                Printable Invoice ({invoice.invoiceNumber})
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#047857] px-4 py-1.5 text-xs font-bold text-white hover:bg-[#065F46]"
                >
                  <Printer className="h-3.5 w-3.5" /> Print Invoice
                </button>
                <button
                  type="button"
                  onClick={() => setInvoice(null)}
                  className="rounded-lg p-1.5 text-neutral-500 hover:bg-neutral-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Invoice Body */}
            <div className="space-y-6 text-neutral-900">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-[#047857] pb-4">
                <div>
                  <h2 className="text-xl font-bold text-[#064E3B]">{invoice.shop.nameBn}</h2>
                  <p className="text-xs font-bold text-neutral-700">{invoice.shop.name}</p>
                  <p className="mt-1 text-xs text-neutral-600">{invoice.shop.address}</p>
                  <p className="text-xs text-neutral-600">
                    Phone: {invoice.shop.phone} | Email: {invoice.shop.email}
                  </p>
                </div>
                <div className="text-right text-xs">
                  <p className="text-base font-bold text-[#047857]">INVOICE</p>
                  <p className="font-mono font-bold">{invoice.invoiceNumber}</p>
                  <p className="text-neutral-500">Order: {invoice.order.orderNumber}</p>
                  <p className="text-neutral-500">
                    Date: {new Date(invoice.order.createdAt).toLocaleDateString('en-GB')}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <p className="font-bold text-neutral-500 uppercase">Bill To</p>
                  <p className="mt-1 font-bold">{invoice.order.customerInfo.name}</p>
                  <p>{invoice.order.customerInfo.phone}</p>
                  <p>
                    {invoice.order.customerInfo.addressLine},{' '}
                    {invoice.order.customerInfo.upazila
                      ? `${invoice.order.customerInfo.upazila}, `
                      : ''}
                    {invoice.order.customerInfo.district}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-neutral-500 uppercase">Payment &amp; Delivery</p>
                  <p className="mt-1">
                    Method: <strong>{PAYMENT_METHOD_LABELS[invoice.order.paymentMethod]}</strong>
                  </p>
                  <p>
                    Status: <strong>{invoice.order.paymentStatus.toUpperCase()}</strong>
                  </p>
                  <p>Delivery: {DELIVERY_ZONE_LABELS[invoice.order.deliveryZone]}</p>
                </div>
              </div>

              <table className="w-full border-collapse text-xs">
                <thead>
                  <tr className="border-y border-neutral-300 bg-neutral-50 text-left">
                    <th className="py-2 pr-2 font-bold">#</th>
                    <th className="py-2 font-bold">Product</th>
                    <th className="py-2 text-center font-bold">Qty</th>
                    <th className="py-2 text-right font-bold">Price</th>
                    <th className="py-2 text-right font-bold">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {invoice.order.items.map((item, i) => (
                    <tr key={`${item.product}-${i}`}>
                      <td className="py-2 pr-2">{i + 1}</td>
                      <td className="py-2">
                        <span className="font-semibold">{item.titleBn || item.title}</span>
                        {item.variantName && (
                          <span className="ml-1 text-neutral-500">({item.variantName})</span>
                        )}
                      </td>
                      <td className="py-2 text-center">{item.quantity}</td>
                      <td className="py-2 text-right">{formatPrice(item.unitPrice)}</td>
                      <td className="py-2 text-right font-semibold">
                        {formatPrice(item.subtotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="ml-auto max-w-xs space-y-1 border-t border-neutral-300 pt-3 text-xs">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>{formatPrice(invoice.order.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Charge:</span>
                  <span>{formatPrice(invoice.order.deliveryCharge)}</span>
                </div>
                {invoice.order.discount > 0 && (
                  <div className="flex justify-between">
                    <span>Discount ({invoice.order.couponCode}):</span>
                    <span>-{formatPrice(invoice.order.discount)}</span>
                  </div>
                )}
                <div className="flex justify-between border-t border-neutral-300 pt-1.5 text-sm font-bold text-[#064E3B]">
                  <span>Grand Total:</span>
                  <span>{formatPrice(invoice.order.totalAmount)}</span>
                </div>
              </div>

              <div className="border-t border-dashed border-neutral-300 pt-4 text-center text-[11px] text-neutral-500">
                জাযাকাল্লাহু খাইরান! আল-মদিনা লাইব্রেরি এন্ড শপ, কুষ্টিয়া এর সাথে থাকার জন্য ধন্যবাদ।
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminOrdersPage() {
  return (
    <Suspense fallback={<div className="h-48 animate-pulse rounded-2xl bg-white" />}>
      <AdminOrdersContent />
    </Suspense>
  );
}
