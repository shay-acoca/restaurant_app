import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Search, SlidersHorizontal, X, Sparkles } from 'lucide-react';
import RestaurantCard from '../components/Restaurants/RestaurantCard';
import DataNotice from '../components/Demo/DataNotice';
import useCatalog from '../hooks/useCatalog';
import { filterRestaurantList, recommendRestaurants } from '../services/catalog';

const FILTER_KEYS = ['search', 'city', 'cuisine', 'cacherout', 'priceRange'];
const sorted = (values) => [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b));

/**
 * Restaurant catalogue. Filters live in the URL (?city=Haifa&cuisine=Seafood),
 * so every filtered view can be shared, bookmarked and reached from the landing page.
 */
export default function Restaurants() {
  const { t } = useTranslation();
  const { restaurants } = useCatalog();
  const [params, setParams] = useSearchParams();

  const filters = useMemo(
    () => Object.fromEntries(FILTER_KEYS.map((k) => [k, params.get(k) || ''])),
    [params]
  );
  const options = useMemo(
    () => ({
      city: sorted(restaurants.map((r) => r.city)),
      cuisine: sorted(restaurants.map((r) => r.cuisineType)),
      cacherout: sorted(restaurants.map((r) => r.cacherout)),
      priceRange: sorted(restaurants.map((r) => r.priceRange)).sort((a, b) => a.length - b.length),
    }),
    [restaurants]
  );

  const results = useMemo(
    () =>
      [...filterRestaurantList(restaurants, filters)].sort(
        (a, b) => (b.rating?.average || 0) - (a.rating?.average || 0)
      ),
    [restaurants, filters]
  );
  const activeCount = FILTER_KEYS.filter((k) => filters[k]).length;
  const recommended = useMemo(
    () => (activeCount ? recommendRestaurants(restaurants, filters, 3) : []),
    [restaurants, filters, activeCount]
  );

  const update = (key, value) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const selects = [
    ['city', t('restaurantsList.city')],
    ['cuisine', t('restaurantsList.cuisine')],
    ['cacherout', t('restaurantsList.kosher')],
    ['priceRange', t('restaurantsList.price')],
  ];

  return (
    <div className="min-h-screen bg-cream-50 pb-24 pt-28 md:pt-32">
      <div className="container mx-auto px-5 md:px-8">
        <header className="max-w-3xl">
          <h1 className="font-display text-4xl text-graphite-900 md:text-6xl">
            {t('restaurantsList.title')}
          </h1>
          <p className="mt-4 text-lg text-graphite-500">{t('restaurantsList.subtitle')}</p>
        </header>

        <section
          aria-label={t('restaurantsList.searchLabel')}
          className="sticky top-[4.5rem] z-30 mt-8 rounded-2xl border border-graphite-100 bg-white/90 p-3 shadow-soft backdrop-blur md:p-4"
        >
          <div className="grid gap-3 md:grid-cols-[1.4fr_repeat(4,1fr)]">
            <label className="relative block">
              <span className="sr-only">{t('restaurantsList.searchLabel')}</span>
              <Search
                className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-graphite-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={filters.search}
                onChange={(e) => update('search', e.target.value)}
                placeholder={t('showcase.searchPlaceholder')}
                className="h-11 w-full rounded-xl border border-graphite-200 bg-white ps-9 pe-3 text-sm text-graphite-900 placeholder:text-graphite-400 focus:border-accent-400 focus:outline-none focus:ring-4 focus:ring-accent-100"
              />
            </label>
            {selects.map(([key, label]) => (
              <label key={key} className="block">
                <span className="sr-only">{label}</span>
                <select
                  value={filters[key]}
                  onChange={(e) => update(key, e.target.value)}
                  className="h-11 w-full rounded-xl border border-graphite-200 bg-white px-3 text-sm text-graphite-800 focus:border-accent-400 focus:outline-none focus:ring-4 focus:ring-accent-100"
                >
                  <option value="">
                    {label}: {t('restaurantsList.all')}
                  </option>
                  {options[key].map((value) => (
                    <option key={value} value={value}>
                      {key === 'cacherout' && value === 'None'
                        ? t('restaurantsList.notKosher')
                        : value}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm text-graphite-500">
            <p aria-live="polite" className="flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              {t('restaurantsList.results', { count: results.length })}
            </p>
            {activeCount > 0 && (
              <button
                type="button"
                onClick={() => setParams({}, { replace: true })}
                className="inline-flex items-center gap-1 rounded-full px-3 py-1 font-medium text-graphite-700 transition hover:bg-cream-100"
              >
                <X className="h-4 w-4" aria-hidden="true" /> {t('restaurantsList.clear')}
              </button>
            )}
          </div>
        </section>

        {results.length === 0 ? (
          <div className="mt-16 rounded-2xl border border-dashed border-graphite-200 bg-white p-12 text-center">
            <p className="text-graphite-600">{t('restaurantsList.empty')}</p>
            <button
              type="button"
              onClick={() => setParams({}, { replace: true })}
              className="mt-4 rounded-full bg-graphite-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-graphite-800"
            >
              {t('restaurantsList.clear')}
            </button>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((r, i) => (
              <RestaurantCard key={r.id} restaurant={r} priority={i < 3} headingLevel={2} />
            ))}
          </div>
        )}

        {recommended.length > 0 && (
          <section className="mt-14" aria-labelledby="recommended-title">
            <h2
              id="recommended-title"
              className="mb-4 flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em] text-accent-700"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" /> {t('restaurantsList.recommended')}
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recommended.map((r) => (
                <RestaurantCard key={`rec-${r.id}`} restaurant={r} />
              ))}
            </div>
          </section>
        )}

        <DataNotice className="mt-12 max-w-3xl" />
      </div>
    </div>
  );
}
