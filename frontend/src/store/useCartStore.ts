'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { cartApi } from '@/lib/endpoints';
import { getEffectivePrice } from '@/lib/format';
import { CartItem, ProductSummary } from '@/types/api.types';

export interface LocalCartEntry {
  itemId?: string;
  productId: string;
  variantId?: string;
  variantName?: string;
  title: string;
  titleBn?: string;
  slug: string;
  image?: string;
  price: number;
  discountPrice?: number;
  stock: number;
  quantity: number;
}

interface CartState {
  items: LocalCartEntry[];
  isDrawerOpen: boolean;
  isSyncing: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  fetchServerCart: () => Promise<void>;
  addItem: (
    product: ProductSummary,
    quantity?: number,
    variantId?: string
  ) => Promise<void>;
  updateQuantity: (productId: string, quantity: number, variantId?: string) => Promise<void>;
  removeItem: (productId: string, variantId?: string) => Promise<void>;
  clearCart: () => Promise<void>;
  syncGuestCartOnLogin: () => Promise<void>;
  getTotalCount: () => number;
  getSubtotal: () => number;
}

const mapServerItems = (serverItems: CartItem[]): LocalCartEntry[] =>
  serverItems
    .filter((i) => Boolean(i.product))
    .map((item) => {
      const variant = item.variantId
        ? item.product.variants?.find((v) => v._id === item.variantId)
        : undefined;
      return {
        itemId: item._id,
        productId: item.product._id,
        variantId: item.variantId,
        variantName: variant?.name,
        title: item.product.title,
        titleBn: item.product.titleBn,
        slug: item.product.slug,
        image: item.product.images?.[0],
        price: variant ? variant.price : item.product.price,
        discountPrice: variant ? variant.discountPrice : item.product.discountPrice,
        stock: variant ? variant.stock : item.product.stock,
        quantity: item.quantity,
      };
    });

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isDrawerOpen: false,
      isSyncing: false,

      openDrawer: () => set({ isDrawerOpen: true }),
      closeDrawer: () => set({ isDrawerOpen: false }),

      fetchServerCart: async () => {
        try {
          set({ isSyncing: true });
          const res = await cartApi.getCart();
          set({ items: mapServerItems(res.data.items || []) });
        } catch {
          // Keep local cache if offline
        } finally {
          set({ isSyncing: false });
        }
      },

      addItem: async (product, quantity = 1, variantId) => {
        const variant = variantId
          ? product.variants?.find((v) => v._id === variantId)
          : undefined;
        const maxStock = variant ? variant.stock : product.stock;

        const current = [...get().items];
        const idx = current.findIndex(
          (i) => i.productId === product._id && (i.variantId || undefined) === variantId
        );

        if (idx >= 0) {
          current[idx] = {
            ...current[idx],
            quantity: Math.min(current[idx].quantity + quantity, Math.max(1, maxStock)),
          };
        } else {
          current.push({
            productId: product._id,
            variantId,
            variantName: variant?.name,
            title: product.title,
            titleBn: product.titleBn,
            slug: product.slug,
            image: product.images?.[0],
            price: variant ? variant.price : product.price,
            discountPrice: variant ? variant.discountPrice : product.discountPrice,
            stock: maxStock,
            quantity,
          });
        }
        set({ items: current, isDrawerOpen: true });

        try {
          const res = await cartApi.addItem({
            productId: product._id,
            variantId,
            quantity,
          });
          set({ items: mapServerItems(res.data.items || []) });
        } catch {
          // Local optimistic state preserved
        }
      },

      updateQuantity: async (productId, quantity, variantId) => {
        const target = get().items.find(
          (i) => i.productId === productId && (i.variantId || undefined) === variantId
        );
        if (!target) return;

        if (quantity <= 0) {
          return get().removeItem(productId, variantId);
        }

        set({
          items: get().items.map((i) =>
            i.productId === productId && (i.variantId || undefined) === variantId
              ? { ...i, quantity: Math.min(quantity, Math.max(1, i.stock)) }
              : i
          ),
        });

        if (target.itemId) {
          try {
            const res = await cartApi.updateItem(target.itemId, quantity);
            set({ items: mapServerItems(res.data.items || []) });
          } catch {
            // Keep optimistic state
          }
        }
      },

      removeItem: async (productId, variantId) => {
        const target = get().items.find(
          (i) => i.productId === productId && (i.variantId || undefined) === variantId
        );
        set({
          items: get().items.filter(
            (i) => !(i.productId === productId && (i.variantId || undefined) === variantId)
          ),
        });

        if (target?.itemId) {
          try {
            const res = await cartApi.removeItem(target.itemId);
            set({ items: mapServerItems(res.data.items || []) });
          } catch {
            // Keep optimistic state
          }
        }
      },

      clearCart: async () => {
        set({ items: [] });
        try {
          await cartApi.clearCart();
        } catch {
          // Ignore network error on clear
        }
      },

      syncGuestCartOnLogin: async () => {
        const guestItems = [...get().items];
        if (guestItems.length === 0) {
          await get().fetchServerCart();
          return;
        }
        try {
          set({ isSyncing: true });
          for (const item of guestItems) {
            await cartApi
              .addItem({
                productId: item.productId,
                variantId: item.variantId,
                quantity: item.quantity,
              })
              .catch(() => undefined);
          }
          await get().fetchServerCart();
        } finally {
          set({ isSyncing: false });
        }
      },

      getTotalCount: () => get().items.reduce((sum, item) => sum + item.quantity, 0),

      getSubtotal: () =>
        get().items.reduce(
          (sum, item) =>
            sum + getEffectivePrice(item.price, item.discountPrice) * item.quantity,
          0
        ),
    }),
    {
      name: 'aml-cart-storage',
      partialize: (state) => ({ items: state.items }),
    }
  )
);
