'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authApi } from '@/lib/endpoints';
import { useAuthStore } from './useAuthStore';

interface WishlistState {
  ids: string[];
  setIds: (ids: string[]) => void;
  toggle: (productId: string) => Promise<boolean>;
  has: (productId: string) => boolean;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      ids: [],
      setIds: (ids) => set({ ids }),
      has: (productId) => get().ids.includes(productId),
      toggle: async (productId) => {
        const exists = get().ids.includes(productId);
        const optimistic = exists
          ? get().ids.filter((id) => id !== productId)
          : [...get().ids, productId];
        set({ ids: optimistic });

        const user = useAuthStore.getState().user;
        if (user) {
          try {
            const res = await authApi.toggleWishlist(productId);
            set({ ids: res.data.wishlist || optimistic });
            return res.data.added;
          } catch {
            // Keep local optimistic wishlist if request fails
          }
        }
        return !exists;
      },
    }),
    {
      name: 'aml-wishlist-storage',
    }
  )
);
