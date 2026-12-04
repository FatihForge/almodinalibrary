'use client';

import { create } from 'zustand';
import { ProductSummary } from '@/types/api.types';

interface QuickVariantState {
  product: ProductSummary | null;
  open: (product: ProductSummary) => void;
  close: () => void;
}

export const useQuickVariantStore = create<QuickVariantState>((set) => ({
  product: null,
  open: (product) => set({ product }),
  close: () => set({ product: null }),
}));
