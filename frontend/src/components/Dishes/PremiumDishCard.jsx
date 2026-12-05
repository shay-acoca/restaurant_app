import { Link } from 'react-router-dom';
import { Heart, Share2, MapPin, Star, Leaf } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import TiltCard from '../UI/TiltCard';
import { localizeValue } from '../../utils/helpers';
import { imageOnError, sizedImage } from '../../data/images.registry';
import { useFavoritesStore } from '../../store/favoritesStore';

/**
 * Dish card. "Save" uses the favorites store (persisted, synced to the API for
 * live sessions). The previous version called like/favorite endpoints with demo
 * ids, so both buttons always failed, and showed review counts as "likes".
 */
const PremiumDishCard = ({ dish, showToast, onShare }) => {
  const { t, i18n } = useTranslation();
  const isFavorite = useFavoritesStore((s) => s.dishes.includes(dish.id));
  const toggle = useFavoritesStore((s) => s.toggle);
  const name = localizeValue(dish.name, i18n.language);
  const kosher = dish.cacherout && dish.cacherout !== 'None' ? dish.cacherout : null;

  const handleFavorite = () => {
    const now = toggle('dishes', dish);
    showToast?.(now ? t('favoritesUi.saved') : t('favoritesUi.removed'), 'success');
  };

  const handleShare = () => {
    const url = `${window.location.origin}/dishes/${dish.id}`;
    if (navigator.share) {
      navigator.share({ title: name, url }).catch(() => {});
    } else if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(url)
        .then(() => showToast?.(t('common.linkCopied'), 'success'))
        .catch(() => showToast?.(url, 'info'));
    }
    onShare?.(dish.id);
  };

  return (
    <TiltCard className="group rounded-2xl" max={4}>
      <article className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-graphite-100 bg-white shadow-soft transition-shadow duration-300 group-hover:shadow-lift">
        <div className="relative aspect-[4/3] overflow-hidden bg-cream-200">
          <img
            src={sizedImage(dish.image, 720)}
            alt={name}
            loading="lazy"
            decoding="async"
            onError={imageOnError('dish')}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          />
          <div className="absolute start-3 top-3 flex flex-wrap gap-2">
            {kosher && (
              <span className="rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-graphite-800 backdrop-blur">
                {t('restaurantsList.kosherShort')} · {kosher}
              </span>
            )}
            {dish.isVegan || dish.isVegetarian ? (
              <span className="flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-accent-800 backdrop-blur">
                <Leaf className="h-3 w-3" aria-hidden="true" />
                {localizeValue(dish.isVegan ? 'Végétalien' : 'Végétarien', i18n.language)}
              </span>
            ) : null}
          </div>
          <div className="absolute end-3 top-3 z-10 flex gap-2">
            <button
              type="button"
              onClick={handleFavorite}
              aria-pressed={isFavorite}
              aria-label={isFavorite ? t('favoritesUi.remove') : t('favoritesUi.add')}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-graphite-800 backdrop-blur transition hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
            >
              <Heart
                className={`h-4 w-4 ${isFavorite ? 'fill-accent-600 text-accent-600' : ''}`}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={handleShare}
              aria-label={t('common.share')}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-graphite-800 backdrop-blur transition hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
            >
              <Share2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-2 p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-accent-700">
            {localizeValue(dish.category, i18n.language)}
          </p>
          <h3 className="font-display text-xl leading-tight text-graphite-900">
            <Link
              to={`/dishes/${dish.id}`}
              className="after:absolute after:inset-0 focus:outline-none focus-visible:underline"
            >
              {name}
            </Link>
          </h3>
          {dish.restaurant?.name && (
            <p className="flex items-center gap-1.5 text-sm text-graphite-500">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              {dish.restaurant.name}
              {dish.restaurant.city ? ` · ${dish.restaurant.city}` : ''}
            </p>
          )}
          <p className="line-clamp-2 text-sm leading-relaxed text-graphite-500">
            {localizeValue(dish.description, i18n.language)}
          </p>
          <div className="mt-auto flex items-center justify-between pt-2">
            {dish.price > 0 ? (
              <span className="text-lg font-semibold text-graphite-900">₪{dish.price}</span>
            ) : (
              <span />
            )}
            {dish.rating?.average > 0 && (
              <span
                className="flex items-center gap-1 text-sm font-semibold text-graphite-700"
                title={t('data.score')}
              >
                <Star className="h-3.5 w-3.5 fill-accent-600 text-accent-600" aria-hidden="true" />
                {dish.rating.average.toFixed(1)}
                <span className="sr-only">{t('data.score')}</span>
              </span>
            )}
          </div>
        </div>
      </article>
    </TiltCard>
  );
};

export default PremiumDishCard;
