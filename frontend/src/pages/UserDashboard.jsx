import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Calendar, Heart, Info, Store, UtensilsCrossed, ArrowRight } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import { useFavoritesStore } from '../store/favoritesStore';
import { restaurantAPI } from '../services/api';
import { reservationsAPI } from '../data/mockReservations';
import RestaurantCard from '../components/Restaurants/RestaurantCard';
import useCatalog from '../hooks/useCatalog';

// Restaurants assigned to the demo owner by backend/scripts/seed-demo.js
const DEMO_OWNER_SLUGS = ['machneyuda-jerusalem', 'habasta-tel-aviv'];

const STATUS_STYLE = {
  approved: 'bg-accent-50 text-accent-800',
  pending: 'bg-cream-200 text-graphite-700',
  rejected: 'bg-graphite-100 text-graphite-600',
};

/**
 * Personal space. Every figure shown here is computed from real state:
 * favorites (browser), simulated reservations (browser), owned restaurants (API).
 */
export default function UserDashboard() {
  const { t } = useTranslation();
  const user = useAuthStore((s) => s.user);
  const { restaurants, dishes } = useCatalog();
  const savedRestaurants = useFavoritesStore((s) => s.restaurants);
  const savedDishes = useFavoritesStore((s) => s.dishes);
  const [owned, setOwned] = useState(null); // null = not loaded / not available

  const reservations = useMemo(
    () => reservationsAPI.list({ userId: user?._id }) || [],
    [user?._id]
  );
  const offline = !!user?.offline;

  useEffect(() => {
    if (!user?.isBusiness || offline) return;
    restaurantAPI
      .getMyRestaurants()
      .then(({ data }) => setOwned(data.restaurants || []))
      .catch(() => setOwned(null));
  }, [user?.isBusiness, offline]);

  const recent = useMemo(
    () =>
      savedRestaurants
        .slice(-3)
        .reverse()
        .map((id) => restaurants.find((r) => r.id === id))
        .filter(Boolean),
    [savedRestaurants, restaurants]
  );

  const offlineOwned = useMemo(
    () => restaurants.filter((r) => DEMO_OWNER_SLUGS.includes(r.id)),
    [restaurants]
  );

  const stats = [
    {
      label: t('space.savedRestaurants'),
      value: savedRestaurants.length,
      icon: Heart,
      to: '/favorites',
    },
    {
      label: t('space.savedDishes'),
      value: savedDishes.filter((id) => dishes.some((d) => d.id === id)).length,
      icon: UtensilsCrossed,
      to: '/favorites',
    },
    {
      label: t('space.reservations'),
      value: reservations.length,
      icon: Calendar,
      to: '/reservations',
    },
  ];

  return (
    <div className="min-h-screen bg-cream-50 pb-24 pt-28 md:pt-32">
      <div className="container mx-auto px-5 md:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-accent-700">
          {t('space.title')}
        </p>
        <h1 className="mt-2 font-display text-4xl text-graphite-900 md:text-5xl">
          {t('space.welcome', { name: user?.name || '' })}
        </h1>
        <p className="mt-2 text-graphite-500">{user?.email}</p>

        {user?.isDemo && (
          <p
            role="note"
            className="mt-6 flex max-w-3xl items-start gap-3 rounded-2xl border border-accent-200 bg-accent-50 p-4 text-sm leading-relaxed text-accent-900"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {offline ? t('space.offlineDemo') : t('space.liveDemo')}
          </p>
        )}

        <dl className="mt-10 grid gap-4 sm:grid-cols-3">
          {stats.map(({ label, value, icon: Icon, to }) => (
            <Link
              key={label}
              to={to}
              className="group rounded-2xl border border-graphite-100 bg-white p-6 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift"
            >
              <dt className="flex items-center justify-between text-sm text-graphite-500">
                {label}
                <Icon className="h-4 w-4 text-accent-600" aria-hidden="true" />
              </dt>
              <dd className="mt-3 font-display text-4xl text-graphite-900">{value}</dd>
            </Link>
          ))}
        </dl>

        {user?.isBusiness && (
          <section className="mt-14" aria-labelledby="owned-title">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2
                id="owned-title"
                className="flex items-center gap-2 font-display text-2xl text-graphite-900"
              >
                <Store className="h-5 w-5 text-accent-700" aria-hidden="true" />{' '}
                {t('space.myRestaurants')}
              </h2>
              <Link
                to="/my-restaurants"
                className="inline-flex items-center gap-2 rounded-full bg-graphite-900 px-4 py-2 text-sm font-semibold text-white hover:bg-graphite-800"
              >
                {t('space.manage')}{' '}
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </Link>
            </div>
            {offline || owned === null ? (
              <>
                <p className="mt-3 max-w-3xl text-sm text-graphite-500">
                  {t('space.ownerOffline')}
                </p>
                <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {offlineOwned.map((r) => (
                    <RestaurantCard key={r.id} restaurant={r} />
                  ))}
                </div>
              </>
            ) : owned.length === 0 ? (
              <p className="mt-4 text-graphite-500">{t('space.noRestaurants')}</p>
            ) : (
              <ul className="mt-6 divide-y divide-graphite-100 rounded-2xl border border-graphite-100 bg-white">
                {owned.map((r) => (
                  <li key={r._id} className="flex flex-wrap items-center justify-between gap-3 p-5">
                    <div>
                      <p className="font-medium text-graphite-900">{r.name}</p>
                      <p className="text-sm text-graphite-500">{r.city}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLE[r.status] || ''}`}
                      >
                        {t(`space.status.${r.status}`)}
                      </span>
                      {r.status === 'approved' && r.slug && (
                        <Link
                          to={`/restaurants/${r.slug}`}
                          className="text-sm font-medium text-accent-700 hover:underline"
                        >
                          <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-label={r.name} />
                        </Link>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        <section className="mt-14" aria-labelledby="recent-title">
          <h2 id="recent-title" className="font-display text-2xl text-graphite-900">
            {t('space.recent')}
          </h2>
          {recent.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-graphite-200 bg-white p-10 text-center">
              <p className="text-graphite-600">{t('space.nothing')}</p>
              <Link
                to="/restaurants"
                className="mt-5 inline-flex rounded-full bg-graphite-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-graphite-800"
              >
                {t('space.browse')}
              </Link>
            </div>
          ) : (
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {recent.map((r) => (
                <RestaurantCard key={r.id} restaurant={r} />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
