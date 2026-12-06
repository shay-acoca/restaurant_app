// Guest-mode state, kept in this browser only (localStorage). Nothing here is
// sent to a server, and no personal data is needed to use the guide.
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const MAX_COMPARE = 4;

export const useGuest = create(
  persist(
    (set, get) => ({
      favorites: [],
      compare: [],
      recent: [],
      searches: [],
      lists: {}, // name -> ids
      prefs: { city: '', cuisines: [], kosher: '', tier: null },
      toggleFavorite: (id) =>
        set((s) => ({
          favorites: s.favorites.includes(id)
            ? s.favorites.filter((x) => x !== id)
            : [id, ...s.favorites],
        })),
      toggleCompare: (id) => {
        const { compare } = get();
        if (compare.includes(id)) return (set({ compare: compare.filter((x) => x !== id) }), true);
        if (compare.length >= MAX_COMPARE) return false;
        set({ compare: [...compare, id] });
        return true;
      },
      clearCompare: () => set({ compare: [] }),
      visit: (id) =>
        set((s) => ({ recent: [id, ...s.recent.filter((x) => x !== id)].slice(0, 12) })),
      rememberSearch: (q) =>
        q?.trim() &&
        set((s) => ({
          searches: [q.trim(), ...s.searches.filter((x) => x !== q.trim())].slice(0, 10),
        })),
      clearHistory: () => set({ recent: [], searches: [] }),
      addToList: (name, id) =>
        set((s) => ({
          lists: { ...s.lists, [name]: [...new Set([...(s.lists[name] || []), id])] },
        })),
      removeFromList: (name, id) =>
        set((s) => ({
          lists: { ...s.lists, [name]: (s.lists[name] || []).filter((x) => x !== id) },
        })),
      deleteList: (name) =>
        set((s) => {
          const lists = { ...s.lists };
          delete lists[name];
          return { lists };
        }),
      setPrefs: (prefs) => set((s) => ({ prefs: { ...s.prefs, ...prefs } })),
    }),
    { name: 'flavors-guest-v3' }
  )
);

// Demo reservations: a simulation. No restaurant is contacted, nothing is booked.
export const useDemoReservations = create(
  persist(
    (set) => ({
      items: [],
      create: (r) => {
        const item = {
          ...r,
          id: `demo-${Date.now().toString(36)}`,
          status: 'confirmed-demo',
          createdAt: new Date().toISOString(),
        };
        set((s) => ({ items: [item, ...s.items] }));
        return item;
      },
      update: (id, patch) =>
        set((s) => ({
          items: s.items.map((x) =>
            x.id === id ? { ...x, ...patch, updatedAt: new Date().toISOString() } : x
          ),
        })),
      cancel: (id) =>
        set((s) => ({
          items: s.items.map((x) => (x.id === id ? { ...x, status: 'cancelled-demo' } : x)),
        })),
      remove: (id) => set((s) => ({ items: s.items.filter((x) => x.id !== id) })),
    }),
    { name: 'flavors-demo-reservations-v3' }
  )
);

// Fictitious slots for the simulation, the same for everyone on a given day.
export function demoSlots(restaurantId, date) {
  const seed = [...`${restaurantId}${date}`].reduce((h, c) => (h * 33 + c.charCodeAt(0)) >>> 0, 5);
  const all = [
    '12:00',
    '12:30',
    '13:00',
    '13:30',
    '18:00',
    '18:30',
    '19:00',
    '19:30',
    '20:00',
    '20:30',
    '21:00',
    '21:30',
  ];
  return all.map((time, i) => ({ time, free: ((seed >> i) & 3) !== 0 }));
}
export const DEMO_TABLES = ['inside', 'window', 'terrace', 'bar'];
