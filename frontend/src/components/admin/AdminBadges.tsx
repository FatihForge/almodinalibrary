import {
  CategoryNode,
  DeliveryZone,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  ProductType,
} from '@/types/api.types';
import React from 'react';

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; badgeClass: string }
> = {
  pending: { label: 'Pending', badgeClass: 'bg-amber-50 text-amber-800 border-amber-200' },
  confirmed: { label: 'Confirmed', badgeClass: 'bg-sky-50 text-sky-800 border-sky-200' },
  processing: { label: 'Processing', badgeClass: 'bg-indigo-50 text-indigo-800 border-indigo-200' },
  shipped: { label: 'Shipped', badgeClass: 'bg-purple-50 text-purple-800 border-purple-200' },
  delivered: { label: 'Delivered', badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  cancelled: { label: 'Cancelled', badgeClass: 'bg-rose-50 text-rose-800 border-rose-200' },
};

export const PAYMENT_STATUS_META: Record<
  PaymentStatus,
  { label: string; badgeClass: string }
> = {
  pending: { label: 'Pending', badgeClass: 'bg-neutral-100 text-neutral-700 border-neutral-200' },
  submitted: { label: 'Submitted', badgeClass: 'bg-amber-50 text-amber-800 border-amber-200' },
  verified: { label: 'Verified', badgeClass: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  failed: { label: 'Failed', badgeClass: 'bg-rose-50 text-rose-800 border-rose-200' },
  refunded: { label: 'Refunded', badgeClass: 'bg-slate-100 text-slate-700 border-slate-200' },
};

export const PRODUCT_TYPE_LABELS: Record<ProductType, string> = {
  book: 'Book (বই)',
  educational_accessory: 'শিক্ষা উপকরণ',
  perfume: 'Perfume',
  perfume_ator: 'Perfume (Legacy)',
  chocolate: 'Chocolates',
  accessory: 'Accessories',
  gift_item: 'Show Pieces & Gifts',
  kids_item: 'Kids Item',
  food_item: 'Food Item',
  other: 'Other',
};

export const DELIVERY_ZONE_LABELS: Record<DeliveryZone, string> = {
  shop_pickup: 'Shop Pickup',
  kushtia: 'Kushtia District',
  outside_kushtia: 'Outside Kushtia',
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  cod: 'Cash on Delivery',
  bkash: 'bKash',
  nagad: 'Nagad',
  rocket: 'Rocket',
};

export function AdminStatusBadge({
  status,
  kind,
}: {
  status: string;
  kind: 'order' | 'payment';
}) {
  const meta =
    kind === 'order'
      ? ORDER_STATUS_META[status as OrderStatus]
      : PAYMENT_STATUS_META[status as PaymentStatus];

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap ${
        meta?.badgeClass || 'bg-neutral-100 text-neutral-700 border-neutral-200'
      }`}
    >
      {meta?.label || status}
    </span>
  );
}

export interface FlatCategoryOption {
  _id: string;
  label: string;
  name: string;
  nameBn?: string;
  slug: string;
  depth: number;
  node: CategoryNode;
}

export function flattenCategoryTree(
  nodes: CategoryNode[],
  depth = 0
): FlatCategoryOption[] {
  const result: FlatCategoryOption[] = [];
  for (const node of nodes) {
    const prefix = depth > 0 ? `${'— '.repeat(depth)}` : '';
    const displayName = node.nameBn ? `${node.name} (${node.nameBn})` : node.name;
    result.push({
      _id: node._id,
      label: `${prefix}${displayName}`,
      name: node.name,
      nameBn: node.nameBn,
      slug: node.slug,
      depth,
      node,
    });
    if (node.children && node.children.length > 0) {
      result.push(...flattenCategoryTree(node.children, depth + 1));
    }
  }
  return result;
}
