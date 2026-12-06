// The V3 catalog: a versioned JSON file built from OpenStreetMap
// (data-pipeline/build-catalog.mjs). It ships with the site, so every page
// works even while the free API server is asleep.
import { create } from 'zustand';

let pending;
function index(data) {
  const byId = Object.fromEntries([...data.restaurants, ...data.afterDinner].map((r) => [r.id, r]));
  const cityByKey = Object.fromEntries(data.cities.map((c) => [c.key, c]));
  const cuisineByKey = Object.fromEntries(data.cuisines.map((c) => [c.key, c]));
  return { ...data, byId, cityByKey, cuisineByKey };
}

export function loadCatalog() {
  pending ||= import('../../data/v3/catalog.json').then((m) => index(m.default));
  return pending;
}

export const useCatalogV3 = create((set, get) => ({
  status: 'idle',
  data: null,
  error: null,
  load: async () => {
    if (get().status === 'ready' || get().status === 'loading') return;
    set({ status: 'loading' });
    try {
      set({ status: 'ready', data: await loadCatalog() });
    } catch (error) {
      set({ status: 'error', error });
    }
  },
}));

export const label = (entry, lang) =>
  entry?.label?.[lang] || entry?.label?.en || entry?.name?.[lang] || entry?.name?.en || '';
export const localName = (r, lang) =>
  (lang === 'he' && r.names?.he) || (lang === 'ru' && r.names?.ru) || r.name;
export const text = (multi, lang) =>
  typeof multi === 'string' ? multi : multi?.[lang] || multi?.en || '';
