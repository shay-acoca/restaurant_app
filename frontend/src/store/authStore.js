import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { authAPI, demoAPI } from '../services/api';

const isNetworkError = (error) =>
  !error?.response ||
  error?.code === 'ERR_NETWORK' ||
  error?.code === 'ECONNABORTED' ||
  error?.message === 'Network Error';

const SERVER_UNAVAILABLE =
  'The server is waking up or unavailable. Try again in a moment, or use the live demo.';

/**
 * Offline demo session, used only when the API cannot be reached.
 * It is explicit (started from the "Explore live demo" button), labelled in
 * the UI, never sent to the API, and grants no server-side permission.
 */
const offlineDemoSession = (role) => ({
  token: `offline-${Date.now().toString(36)}`,
  user: {
    _id: `offline-${role}`,
    name: role === 'business' ? 'Demo Restaurant Owner' : 'Demo Explorer',
    email:
      role === 'business'
        ? 'owner@demo.flavors-of-israel.app'
        : 'explorer@demo.flavors-of-israel.app',
    isBusiness: role === 'business',
    isAdmin: false,
    isDemo: true,
    offline: true,
    avatar: null,
  },
});

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      loading: false,
      error: null,

      login: async (email, password) => {
        set({ loading: true, error: null });
        try {
          const { data } = await authAPI.login({ email, password });
          set({ user: data.user, token: data.token, isAuthenticated: true, loading: false });
          return { success: true };
        } catch (error) {
          const message = isNetworkError(error)
            ? SERVER_UNAVAILABLE
            : error.response?.data?.message || 'Invalid credentials';
          set({ error: message, loading: false });
          return { success: false, error: message };
        }
      },

      register: async (name, email, password, isBusiness = false) => {
        set({ loading: true, error: null });
        try {
          const { data } = await authAPI.register({ name, email, password, isBusiness });
          set({ user: data.user, token: data.token, isAuthenticated: true, loading: false });
          return { success: true };
        } catch (error) {
          const message = isNetworkError(error)
            ? SERVER_UNAVAILABLE
            : error.response?.data?.message || 'Registration failed';
          set({ error: message, loading: false });
          return { success: false, error: message };
        }
      },

      /**
       * Start a demo session. Uses the API demo account when the backend runs
       * in demo mode; falls back to a clearly labelled offline session.
       * @param {'user'|'business'} role
       * @returns {Promise<{success: boolean, offline: boolean}>}
       */
      startDemo: async (role = 'user') => {
        set({ loading: true, error: null });
        try {
          const { data } = await demoAPI.startSession(role);
          set({
            user: { ...data.user, isDemo: true },
            token: data.token,
            isAuthenticated: true,
            loading: false,
          });
          return { success: true, offline: false };
        } catch {
          const session = offlineDemoSession(role);
          set({ ...session, isAuthenticated: true, loading: false });
          return { success: true, offline: true };
        }
      },

      logout: () => {
        set({ user: null, token: null, isAuthenticated: false, error: null });
      },

      checkAuth: async () => {
        const { token } = get();
        if (!token) return;
        if (token.startsWith('offline-')) return; // nothing to verify server-side
        try {
          const { data } = await authAPI.getProfile();
          set({ user: { ...get().user, ...data.user }, isAuthenticated: true });
        } catch (error) {
          // Keep the session through a cold start; drop it only if the API rejects it.
          if (!isNetworkError(error)) get().logout();
        }
      },

      updateUser: (userData) => {
        set({ user: { ...get().user, ...userData } });
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
