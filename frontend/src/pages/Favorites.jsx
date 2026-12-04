import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import RestaurantCard from '../components/Restaurants/RestaurantCard';
import PremiumDishCard from '../components/Dishes/PremiumDishCard';
import Toast from '../components/UI/Toast';
import useCatalog from '../hooks/useCatalog';
import { useFavoritesStore } from '../store/favoritesStore';

/**
 * Saved restaurants and dishes. Reads the persisted favorites store and resolves
 * each id against the catalog (API or bundled data).
 */
export default function Favorites() {
  const { t } = useTranslation();
  const { restaurants, dishes } = useCatalog();
  const savedRestaurants = useFavoritesStore((s) => s.restaurants);
  const savedDishes = useFavoritesStore((s) => s.dishes);
  const [tab, setTab] = useState('restaurants');
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

  const items = useMemo(
    () => ({
      restaurants: restaurants.filter((r) => savedRestaurants.includes(r.id)),
      dishes: dishes.filter((d) => savedDishes.includes(d.id)),
    }),
    [restaurants, dishes, savedRestaurants, savedDishes]
  );

  const tabs = [
    ['restaurants', t('nav.restaurants'), items.restaurants.length],
    ['dishes', t('nav.dishes'), items.dishes.length],
  ];
  const list = items[tab];

  return (
    <div className="min-h-screen bg-cream-50 pb-24 pt-28 md:pt-32">
      <div className="container mx-auto px-5 md:px-8">
        <h1 className="font-display text-4xl text-graphite-900 md:text-6xl">
          {t('nav.favorites')}
        </h1>

        <div
          role="tablist"
          aria-label={t('nav.favorites')}
          className="mt-8 inline-flex rounded-full border border-graphite-200 bg-white p-1"
        >
          {tabs.map(([key, label, count]) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={`rounded-full px-5 py-2 text-sm font-medium transition ${
                tab === key
                  ? 'bg-graphite-900 text-white'
                  : 'text-graphite-600 hover:text-graphite-900'
              }`}
            >
              {label} <span className="ms-1 opacity-70">{count}</span>
            </button>
          ))}
        </div>

        {list.length === 0 ? (
          <div className="mt-12 rounded-2xl border border-dashed border-graphite-200 bg-white p-12 text-center">
            <Heart className="mx-auto h-8 w-8 text-graphite-300" aria-hidden="true" />
            <p className="mt-4 text-graphite-600">{t('favorites.empty.desc')}</p>
            <Link
              to={tab === 'restaurants' ? '/restaurants' : '/dishes'}
              className="mt-5 inline-flex rounded-full bg-graphite-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-graphite-800"
            >
              {tab === 'restaurants' ? t('showcase.viewAll') : t('showcase.allDishes')}
            </Link>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {tab === 'restaurants'
              ? list.map((r) => <RestaurantCard key={r.id} restaurant={r} />)
              : list.map((d) => (
                  <PremiumDishCard
                    key={d.id}
                    dish={d}
                    showToast={(message, type) => setToast({ show: true, message, type })}
                  />
                ))}
          </div>
        )}
      </div>
      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.show}
        onClose={() => setToast((x) => ({ ...x, show: false }))}
      />
    </div>
  );
}
