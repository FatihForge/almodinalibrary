'use client';

import { create } from 'zustand';

interface ToastState {
  message: string | null;
  type: 'success' | 'error';
  show: (message: string, type?: 'success' | 'error') => void;
  clear: () => void;
}

let toastTimer: ReturnType<typeof setTimeout> | null = null;

export const useToastStore = create<ToastState>((set) => ({
  message: null,
  type: 'success',
  show: (message, type = 'success') => {
    if (toastTimer) clearTimeout(toastTimer);
    set({ message, type });
    toastTimer = setTimeout(() => {
      set({ message: null });
    }, 3000);
  },
  clear: () => set({ message: null }),
}));
