/**
 * Favorites (restaurants + dishes), persisted in the browser.
 *
 * Works for every visitor, including the offline demo. When the visitor has a
 * real API session and the dish comes from the API, the like is also sent to
 * POST /api/dishes/:id/like so it is stored in MongoDB.
 */
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { dishAPI } from '../services/api';
import { useAuthStore } from './authStore';

const toggleIn = (list, id) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

export const useFavoritesStore = create(
  persist(
    (set, get) => ({
      restaurants: [],
      dishes: [],

      isFavorite: (type, id) => get()[type]?.includes(id) ?? false,

      /** @returns {boolean} the new state (true = now a favorite) */
      toggle: (type, item) => {
        const id = item?.id;
        if (!id || !['restaurants', 'dishes'].includes(type)) return false;
        set((state) => ({ [type]: toggleIn(state[type], id) }));
        const nowFavorite = get()[type].includes(id);

        const { isAuthenticated, token } = useAuthStore.getState();
        const hasApiSession = isAuthenticated && token && !String(token).startsWith('offline-');
        if (type === 'dishes' && hasApiSession && item.apiId) {
          dishAPI.like(item.apiId).catch(() => {
            // keep the local favorite; the API sync is best effort
          });
        }
        return nowFavorite;
      },

      clear: () => set({ restaurants: [], dishes: [] }),
    }),
    { name: 'foi-favorites', version: 1 }
  )
);
