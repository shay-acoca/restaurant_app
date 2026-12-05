import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Heart, MapPin, Star } from 'lucide-react';
import TiltCard from '../UI/TiltCard';
import { localizeValue } from '../../utils/helpers';
import { imageOnError, imageSrcSet, sizedImage } from '../../data/images.registry';
import { useFavoritesStore } from '../../store/favoritesStore';

/**
 * Restaurant card used on the landing page, the list and favorites.
 * Kashrut is shown only when the place is kosher ("None" is not a badge).
 */
export default function RestaurantCard({ restaurant, priority = false, headingLevel = 3 }) {
  const { t, i18n } = useTranslation();
  const isFavorite = useFavoritesStore((s) => s.restaurants.includes(restaurant.id));
  const toggle = useFavoritesStore((s) => s.toggle);
  const kosher =
    restaurant.cacherout && restaurant.cacherout !== 'None' ? restaurant.cacherout : null;
  const description = localizeValue(restaurant.description, i18n.language);
  const Heading = `h${headingLevel}`;

  return (
    <TiltCard className="group rounded-2xl">
      <article className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-graphite-100 bg-white shadow-soft transition-shadow duration-300 group-hover:shadow-lift">
        <div className="relative aspect-[4/3] overflow-hidden bg-cream-200">
          <img
            src={sizedImage(restaurant.coverImage, 800)}
            srcSet={imageSrcSet(restaurant.coverImage, [480, 800, 1200])}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            alt={restaurant.name}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            onError={imageOnError('restaurant')}
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-graphite-950/55 to-transparent" />
          <div className="absolute start-3 top-3 flex gap-2">
            {kosher && (
              <span className="rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-graphite-800 backdrop-blur">
                {t('restaurantsList.kosherShort')} · {kosher}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => toggle('restaurants', restaurant)}
            aria-pressed={isFavorite}
            aria-label={isFavorite ? t('favoritesUi.remove') : t('favoritesUi.add')}
            className="absolute end-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-graphite-800 backdrop-blur transition hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
          >
            <Heart
              className={`h-4 w-4 ${isFavorite ? 'fill-accent-600 text-accent-600' : ''}`}
              aria-hidden="true"
            />
          </button>
          <p className="absolute bottom-3 start-3 flex items-center gap-1 text-sm font-medium text-white">
            <MapPin className="h-4 w-4" aria-hidden="true" />
            {restaurant.city}
          </p>
        </div>

        <div className="flex flex-1 flex-col gap-3 p-5">
          <div className="flex items-start justify-between gap-3">
            <Heading className="font-display text-xl leading-tight text-graphite-900">
              <Link
                to={`/restaurants/${restaurant.id}`}
                className="after:absolute after:inset-0 focus:outline-none focus-visible:underline"
              >
                {restaurant.name}
              </Link>
            </Heading>
            {restaurant.rating?.average > 0 && (
              <span
                className="flex shrink-0 items-center gap-1 rounded-full bg-cream-100 px-2 py-0.5 text-sm font-semibold text-graphite-800"
                title={t('data.score')}
              >
                <Star className="h-3.5 w-3.5 fill-accent-600 text-accent-600" aria-hidden="true" />
                {restaurant.rating.average.toFixed(1)}
                <span className="sr-only">{t('data.score')}</span>
              </span>
            )}
          </div>
          {description && (
            <p className="line-clamp-2 text-sm leading-relaxed text-graphite-500">{description}</p>
          )}
          <div className="mt-auto flex flex-wrap items-center gap-2 pt-1 text-xs text-graphite-600">
            <span className="rounded-full border border-graphite-200 px-2.5 py-1">
              {restaurant.cuisineType}
            </span>
            <span className="rounded-full border border-graphite-200 px-2.5 py-1">
              {restaurant.priceRange}
            </span>
          </div>
        </div>
      </article>
    </TiltCard>
  );
}
