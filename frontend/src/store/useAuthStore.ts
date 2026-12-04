'use client';

import { create } from 'zustand';
import { tokenStorage } from '@/lib/api';
import { authApi } from '@/lib/endpoints';
import { AuthUser } from '@/types/api.types';
import { useCartStore } from './useCartStore';

interface AuthState {
  user: AuthUser | null;
  isLoading: boolean;
  isHydrated: boolean;
  hydrate: () => Promise<void>;
  login: (identifier: string, password: string) => Promise<AuthUser>;
  register: (payload: {
    name: string;
    phone: string;
    email?: string;
    password: string;
  }) => Promise<AuthUser>;
  logout: () => Promise<void>;
  setUser: (user: AuthUser | null) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: false,
  isHydrated: false,

  hydrate: async () => {
    const token = tokenStorage.getAccessToken();
    if (!token) {
      set({ user: null, isHydrated: true });
      return;
    }

    try {
      set({ isLoading: true });
      const res = await authApi.getMe();
      set({ user: res.data, isHydrated: true });
    } catch {
      tokenStorage.clearTokens();
      set({ user: null, isHydrated: true });
    } finally {
      set({ isLoading: false });
    }
  },

  login: async (identifier, password) => {
    set({ isLoading: true });
    try {
      const res = await authApi.login({ identifier, password });
      tokenStorage.setTokens(res.data.accessToken, res.data.refreshToken);
      set({ user: res.data.user, isHydrated: true });
      await useCartStore.getState().syncGuestCartOnLogin();
      return res.data.user;
    } finally {
      set({ isLoading: false });
    }
  },

  register: async (payload) => {
    set({ isLoading: true });
    try {
      const res = await authApi.register(payload);
      tokenStorage.setTokens(res.data.accessToken, res.data.refreshToken);
      set({ user: res.data.user, isHydrated: true });
      await useCartStore.getState().syncGuestCartOnLogin();
      return res.data.user;
    } finally {
      set({ isLoading: false });
    }
  },

  logout: async () => {
    try {
      await authApi.logout();
    } catch {
      // Clear local session regardless
    } finally {
      tokenStorage.clearTokens();
      set({ user: null });
    }
  },

  setUser: (user) => set({ user }),
}));
