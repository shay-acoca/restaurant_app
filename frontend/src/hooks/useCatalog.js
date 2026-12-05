import { useEffect } from 'react';
import { useCatalogStore } from '../services/catalog';

/**
 * Subscribe a component to the catalog. Renders immediately with the bundled
 * dataset and re-renders if the API answers with live data.
 */
export default function useCatalog() {
  const restaurants = useCatalogStore((s) => s.restaurants);
  const dishes = useCatalogStore((s) => s.dishes);
  const source = useCatalogStore((s) => s.source);
  const status = useCatalogStore((s) => s.status);

  useEffect(() => {
    useCatalogStore.getState().load();
  }, []);

  return { restaurants, dishes, source, ready: status === 'ready' };
}
