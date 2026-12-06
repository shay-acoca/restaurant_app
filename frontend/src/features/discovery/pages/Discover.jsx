// /restaurants — list, filters and map, kept in the URL so every view can be shared.
import { lazy, Suspense, useCallback, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { SlidersHorizontal, List, Map as MapIcon, LocateFixed, X, Search } from 'lucide-react';
import { CatalogGate, RestaurantCard, DataFooter, label } from '../ui';
import { filterRestaurants, sortRestaurants, FEATURES } from '../search';
import { useGuest } from '../stores';

const MapView = lazy(() => import('../MapView'));
const csv = (v) => (v ? v.split(',').filter(Boolean) : []);

function DiscoverView({ data }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language?.slice(0, 2) || 'en';
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const [origin, setOrigin] = useState(null);
  const [locating, setLocating] = useState('idle');
  const [bounds, setBounds] = useState(null);
  const [areaOnly, setAreaOnly] = useState(false);
  const [panel, setPanel] = useState(false);
  const rememberSearch = useGuest((s) => s.rememberSearch);

  const f = {
    q: params.get('q') || '',
    city: params.get('city') || '',
    cuisines: csv(params.get('cuisine')),
    kosher: params.get('kosher') || '',
    tiers: csv(params.get('tier')).map(Number),
    features: csv(params.get('features')),
  };
  const view = params.get('view') || 'list';
  const sort = params.get('sort') || (origin ? 'distance' : 'default');
  const set = (key, value) => {
    const next = new URLSearchParams(params);
    if (value === '' || value == null || (Array.isArray(value) && !value.length)) next.delete(key);
    else next.set(key, Array.isArray(value) ? value.join(',') : value);
    setParams(next, { replace: true });
  };
  const toggle = (key, list, v) =>
    set(key, list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

  const filtered = useMemo(
    () => filterRestaurants(data.restaurants, { ...f, bounds: areaOnly ? bounds : null }, data),
    // f is rebuilt from params on every render: params is the real dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [data, params, areaOnly, bounds]
  );
  const list = useMemo(() => sortRestaurants(filtered, sort, origin), [filtered, sort, origin]);
  const fitKey = `${f.city}|${f.cuisines}|${f.kosher}|${f.tiers}|${f.features}|${f.q}`;

  const locate = () => {
    if (!navigator.geolocation) return setLocating('denied');
    setLocating('busy');
    navigator.geolocation.getCurrentPosition(
      (p) => {
        setOrigin({ lat: p.coords.latitude, lon: p.coords.longitude });
        setLocating('idle');
      },
      () => setLocating('denied'),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
    );
  };
  const onOpen = useCallback((id) => navigate(`/restaurants/${id}`), [navigate]);
  const mapLabels = useMemo(
    () => ({
      open: t('v3.ai.open'),
      sub: (r) =>
        [
          label(data.cityByKey[r.city], lang),
          r.cuisines.map((c) => label(data.cuisineByKey[c], lang)).join(', '),
        ]
          .filter(Boolean)
          .join(' · '),
    }),
    [t, data, lang]
  );

  const Filters = (
    <div className="space-y-6">
      <label className="block">
        <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-espresso-700">
          {t('v3.filters.city')}
        </span>
        <select
          value={f.city}
          onChange={(e) => set('city', e.target.value)}
          className="w-full rounded-xl border-champagne-300 bg-white text-sm focus:border-olive-500 focus:ring-olive-500"
        >
          <option value="">{t('v3.filters.allCities')}</option>
          {data.cities.map((c) => (
            <option key={c.key} value={c.key}>
              {label(c, lang)}
            </option>
          ))}
        </select>
      </label>
      <fieldset>
        <legend className="mb-2 text-xs font-semibold uppercase tracking-wider text-espresso-700">
          {t('v3.filters.kosher')}
        </legend>
        <div className="flex flex-wrap gap-2">
          {[
            ['', 'any'],
            ['kosher', 'kosherOnly'],
            ['not-kosher', 'notKosher'],
          ].map(([v, k]) => (
            <button
              key={k}
              type="button"
              aria-pressed={f.kosher === v}
              onClick={() => set('kosher', v)}
              className={`rounded-full px-3 py-1.5 text-sm ring-1 transition ${f.kosher === v ? 'bg-espresso-700 text-ivory ring-espresso-700' : 'bg-white text-espresso-700 ring-champagne-300 hover:ring-espresso-500'}`}
            >
              {t(`v3.filters.${k}`)}
            </button>
          ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 text-xs font-semibold uppercase tracking-wider text-espresso-700">
          {t('v3.filters.budget')}
        </legend>
        <div className="flex flex-col gap-1.5">
          {data.priceTiers.map((tier) => (
            <label key={tier.level} className="flex items-center gap-2 text-sm text-graphite-700">
              <input
                type="checkbox"
                checked={f.tiers.includes(tier.level)}
                onChange={() => toggle('tier', f.tiers, tier.level)}
                className="rounded border-champagne-400 text-olive-600 focus:ring-olive-500"
              />
              <span className="w-10 text-espresso-700" aria-hidden>
                {'₪'.repeat(tier.level)}
              </span>
              {t(`v3.tiers.${tier.key}`)}
            </label>
          ))}
        </div>
        <p className="mt-2 text-xs text-graphite-500">* {t('v3.tiers.estimated')}</p>
      </fieldset>
      <fieldset>
        <legend className="mb-2 text-xs font-semibold uppercase tracking-wider text-espresso-700">
          {t('v3.filters.cuisine')}
        </legend>
        <div className="flex flex-wrap gap-2">
          {data.cuisines
            .filter((c) => data.restaurants.some((r) => r.cuisines.includes(c.key)))
            .map((c) => (
              <button
                key={c.key}
                type="button"
                aria-pressed={f.cuisines.includes(c.key)}
                onClick={() => toggle('cuisine', f.cuisines, c.key)}
                className={`rounded-full px-3 py-1.5 text-sm ring-1 transition ${f.cuisines.includes(c.key) ? 'bg-olive-600 text-white ring-olive-600' : 'bg-white text-espresso-700 ring-champagne-300 hover:ring-olive-500'}`}
              >
                {label(c, lang)}
              </button>
            ))}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 text-xs font-semibold uppercase tracking-wider text-espresso-700">
          {t('v3.filters.features')}
        </legend>
        <div className="flex flex-col gap-1.5">
          {FEATURES.map((k) => (
            <label key={k} className="flex items-center gap-2 text-sm text-graphite-700">
              <input
                type="checkbox"
                checked={f.features.includes(k)}
                onChange={() => toggle('features', f.features, k)}
                className="rounded border-champagne-400 text-olive-600 focus:ring-olive-500"
              />
              {t(`v3.features.${k}`)}
            </label>
          ))}
        </div>
      </fieldset>
      <button
        type="button"
        onClick={() =>
          setParams(new URLSearchParams(view !== 'list' ? { view } : {}), { replace: true })
        }
        className="text-sm font-medium text-terracotta-600 underline"
      >
        {t('v3.filters.reset')}
      </button>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 pb-16 pt-28 sm:px-6 lg:px-8">
      <header className="mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-terracotta-500">
          Flavors of Israel
        </p>
        <h1 className="font-display text-4xl text-ink md:text-5xl">{t('v3.nav.discover')}</h1>
      </header>
      <form
        className="mb-6 flex flex-wrap items-center gap-3"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          rememberSearch(f.q);
        }}
      >
        <label className="relative flex-1 min-w-[220px]">
          <span className="sr-only">{t('v3.filters.search')}</span>
          <Search
            aria-hidden
            className="pointer-events-none absolute start-4 top-1/2 h-4 w-4 -translate-y-1/2 text-graphite-400"
          />
          <input
            value={f.q}
            onChange={(e) => set('q', e.target.value)}
            placeholder={t('v3.filters.search')}
            type="search"
            className="w-full rounded-full border-champagne-300 bg-white py-3 pe-4 ps-11 text-sm shadow-soft focus:border-olive-500 focus:ring-olive-500"
          />
        </label>
        <button
          type="button"
          onClick={() => setPanel(true)}
          className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-3 text-sm font-medium text-espresso-700 shadow-soft ring-1 ring-champagne-300 lg:hidden"
        >
          <SlidersHorizontal aria-hidden className="h-4 w-4" />
          {t('v3.filters.title')}
        </button>
        <div
          className="inline-flex rounded-full bg-white p-1 shadow-soft ring-1 ring-champagne-300"
          role="group"
        >
          {[
            ['list', List],
            ['map', MapIcon],
          ].map(([v, Icon]) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => set('view', v === 'list' ? '' : v)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm transition ${view === v ? 'bg-espresso-700 text-ivory' : 'text-espresso-700'}`}
            >
              <Icon aria-hidden className="h-4 w-4" />
              {t(v === 'list' ? 'v3.filters.list' : 'v3.filters.mapView')}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={locate}
          className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-3 text-sm text-espresso-700 shadow-soft ring-1 ring-champagne-300"
        >
          <LocateFixed aria-hidden className="h-4 w-4" />
          {locating === 'busy' ? t('v3.filters.locating') : t('v3.filters.locate')}
        </button>
        <label className="text-sm text-graphite-600">
          <span className="sr-only">{t('v3.filters.sort')}</span>
          <select
            value={sort}
            onChange={(e) => set('sort', e.target.value)}
            className="rounded-full border-champagne-300 bg-white py-2.5 text-sm"
          >
            <option value="default">{t('v3.filters.sortDefault')}</option>
            <option value="name">{t('v3.filters.sortName')}</option>
            <option value="price-asc">{t('v3.filters.sortPriceAsc')}</option>
            <option value="price-desc">{t('v3.filters.sortPriceDesc')}</option>
            {origin && <option value="distance">{t('v3.filters.sortDistance')}</option>}
          </select>
        </label>
      </form>
      {locating === 'denied' && (
        <p role="status" className="mb-4 text-sm text-terracotta-600">
          {t('v3.filters.locationDenied')}
        </p>
      )}

      <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
        <aside className="hidden lg:block" aria-label={t('v3.filters.title')}>
          {Filters}
        </aside>
        {panel && (
          <div
            className="fixed inset-0 z-[70] flex lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label={t('v3.filters.title')}
          >
            <button
              type="button"
              className="absolute inset-0 bg-ink/40"
              aria-label="Close"
              onClick={() => setPanel(false)}
            />
            <div className="relative ms-auto h-full w-[85%] max-w-sm overflow-y-auto bg-ivory p-6 shadow-lift">
              <button
                type="button"
                onClick={() => setPanel(false)}
                className="mb-4 ms-auto block rounded-full p-2 text-espresso-700"
                aria-label="Close"
              >
                <X className="h-5 w-5" />
              </button>
              {Filters}
            </div>
          </div>
        )}
        <section aria-live="polite">
          <p className="mb-4 text-sm text-graphite-600" data-testid="results-count">
            {t('v3.filters.results', { count: list.length })}
          </p>
          {view === 'map' && (
            <div className="mb-6">
              <Suspense
                fallback={<div className="h-[60vh] animate-pulse rounded-3xl bg-champagne-200" />}
              >
                <MapView
                  items={list}
                  fitKey={fitKey}
                  onOpen={onOpen}
                  onBounds={setBounds}
                  labels={mapLabels}
                  origin={origin}
                />
              </Suspense>
              <label className="mt-3 inline-flex items-center gap-2 text-sm text-espresso-700">
                <input
                  type="checkbox"
                  checked={areaOnly}
                  onChange={(e) => setAreaOnly(e.target.checked)}
                  className="rounded border-champagne-400 text-olive-600"
                />
                {t('v3.filters.searchArea')}
              </label>
            </div>
          )}
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {list.map((r, i) => (
              <RestaurantCard key={r.id} r={r} data={data} origin={origin} index={i} />
            ))}
          </div>
          <DataFooter data={data} />
        </section>
      </div>
    </div>
  );
}

export default function Discover() {
  return <CatalogGate>{(data) => <DiscoverView data={data} />}</CatalogGate>;
}
