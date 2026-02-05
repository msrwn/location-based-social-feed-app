import { create } from 'zustand';
import { User } from '@lsf/types';
import { storage } from '../services/storageService';
import apiClient from '../services/apiClient';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  setUser: (user: User | null) => void;
  setAuthenticated: (value: boolean) => void;
  logout: () => Promise<void>;
  restoreSession: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  setUser: (user) => set({ user }),
  setAuthenticated: (isAuthenticated) => set({ isAuthenticated }),

  logout: async () => {
    await storage.clearTokens();
    delete apiClient.defaults.headers.common['Authorization'];
    set({ user: null, isAuthenticated: false });
  },

  restoreSession: async () => {
    set({ isLoading: true });
    try {
      const token = await storage.getAccessToken();
      if (token) {
        // Optionally verify token with /auth/me
        apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        const response = await apiClient.get('/auth/me');
        set({ user: response.data, isAuthenticated: true });
      }
    } catch (e) {
      console.error('Failed to restore session', e);
      await storage.clearTokens();
    } finally {
      set({ isLoading: false });
    }
  },
}));
