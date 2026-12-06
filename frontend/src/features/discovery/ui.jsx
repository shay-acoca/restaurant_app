// Shared V3 building blocks: catalog gate, restaurant card, badges, photo credit.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import {
  Heart,
  Scale,
  MapPin,
  Leaf,
  Accessibility,
  Trees,
  ShieldCheck,
  ShieldQuestion,
  ImageOff,
} from 'lucide-react';
import { useCatalogV3, label, localName, text } from './catalog';
import { useGuest } from './stores';
import { formatDistance, distanceKm } from './geo';

export function useCatalogData() {
  const { status, data, load } = useCatalogV3();
  useEffect(() => {
    load();
  }, [load]);
  return { status, data };
}

/** Elegant loader: the catalog is bundled, so this only shows for a moment. */
export function CatalogGate({ children }) {
  const { t } = useTranslation();
  const { status, data } = useCatalogData();
  if (status === 'ready') return children(data);
  if (status === 'error')
    return (
      <p role="alert" className="p-10 text-center text-terracotta-600">
        {t('errors.generic', 'Something went wrong.')}
      </p>
    );
  return (
    <div
      className="flex min-h-[50vh] flex-col items-center justify-center gap-4"
      role="status"
      aria-live="polite"
    >
      <div className="h-10 w-10 animate-spin rounded-full border-2 border-champagne-400 border-t-transparent motion-reduce:animate-none" />
      <p className="font-display text-lg text-espresso-700">{t('v3.loading.catalog')}</p>
    </div>
  );
}

export function Photo({ photo, alt, className = '', sizes = 'small', eager = false }) {
  const [failed, setFailed] = useState(false);
  const src = sizes === 'small' && photo?.srcSmall ? photo.srcSmall : photo?.src;
  if (!src || failed) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-champagne-200 to-champagne-400 text-espresso-700 ${className}`}
      >
        <ImageOff aria-hidden className="h-8 w-8 opacity-60" />
        <span className="sr-only">{alt}</span>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}

export function KosherBadge({ status, compact = false }) {
  const { t } = useTranslation();
  const Icon = status === 'kosher' ? ShieldCheck : ShieldQuestion;
  const tone =
    status === 'kosher'
      ? 'bg-olive-100 text-olive-800'
      : status === 'not-kosher'
        ? 'bg-graphite-100 text-graphite-700'
        : 'bg-champagne-200 text-espresso-700';
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${tone}`}
    >
      <Icon aria-hidden className="h-3.5 w-3.5" />
      {compact && status === 'unknown' ? t('v3.detail.unknown') : t(`v3.kosherStatus.${status}`)}
    </span>
  );
}

export function TierBadge({ tier, withNote = false }) {
  const { t } = useTranslation();
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full bg-ivory px-2.5 py-1 text-xs font-medium text-espresso-700 ring-1 ring-champagne-300"
      title={t('v3.tiers.estimated')}
    >
      <span aria-hidden>{'₪'.repeat(tier.level)}</span>
      <span>{t(`v3.tiers.${tier.key}`).split('·')[withNote ? 0 : 1]?.trim() || ''}</span>
      <span className="sr-only">{t('v3.tiers.estimated')}</span>
      <span aria-hidden>*</span>
    </span>
  );
}

export function FeatureIcons({ r }) {
  const { t } = useTranslation();
  const items = [
    r.outdoorSeating && { Icon: Trees, label: t('v3.features.terrace') },
    r.wheelchair === true && { Icon: Accessibility, label: t('v3.features.accessible') },
    (r.vegetarian || r.vegan) && {
      Icon: Leaf,
      label: t(r.vegan ? 'v3.features.vegan' : 'v3.features.vegetarian'),
    },
  ].filter(Boolean);
  if (!items.length) return null;
  return (
    <ul className="flex gap-2" aria-label={t('v3.filters.features')}>
      {items.map(({ Icon, label: l }) => (
        <li
          key={l}
          title={l}
          className="rounded-full bg-ivory p-1.5 text-olive-700 ring-1 ring-champagne-300"
        >
          <Icon aria-hidden className="h-3.5 w-3.5" />
          <span className="sr-only">{l}</span>
        </li>
      ))}
    </ul>
  );
}

export function RestaurantCard({ r, data, origin, index = 0 }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language?.slice(0, 2) || 'en';
  const reduce = useReducedMotion();
  const { favorites, compare, toggleFavorite, toggleCompare } = useGuest();
  const [full, setFull] = useState(false);
  const fav = favorites.includes(r.id);
  const cmp = compare.includes(r.id);
  const city = data.cityByKey[r.city];
  const km = origin ? distanceKm(origin, r.coordinates) : null;
  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, delay: Math.min(index, 6) * 0.04 }}
      className="group relative flex flex-col overflow-hidden rounded-3xl bg-white shadow-soft ring-1 ring-champagne-200 transition-shadow hover:shadow-lift"
      data-testid="restaurant-card"
    >
      <Link
        to={`/restaurants/${r.id}`}
        className="relative block aspect-[4/3] overflow-hidden"
        aria-label={r.name}
      >
        <Photo
          photo={r.photo}
          alt=""
          className="h-full w-full transition-transform duration-700 group-hover:scale-[1.04] motion-reduce:transition-none"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent" />
        {r.photo?.kind === 'illustration' && (
          <span className="absolute bottom-3 start-3 rounded-full bg-ink/55 px-2 py-0.5 text-[10px] uppercase tracking-wider text-ivory backdrop-blur">
            {t('v3.card.illustration')}
          </span>
        )}
        <span className="absolute bottom-3 end-3 inline-flex items-center gap-1 text-xs font-medium text-ivory drop-shadow">
          <MapPin aria-hidden className="h-3.5 w-3.5" />
          {[r.district, label(city, lang)].filter(Boolean).join(' · ')}
        </span>
      </Link>
      <div className="absolute end-3 top-3 flex gap-2">
        <button
          type="button"
          onClick={() => toggleFavorite(r.id)}
          aria-pressed={fav}
          aria-label={t(fav ? 'v3.card.unfavorite' : 'v3.card.favorite')}
          className="rounded-full bg-white/85 p-2 text-terracotta-500 shadow backdrop-blur transition active:scale-90"
        >
          <Heart
            aria-hidden
            className={`h-4 w-4 transition ${fav ? 'fill-current scale-110' : ''}`}
          />
        </button>
        <button
          type="button"
          onClick={() => setFull(!toggleCompare(r.id))}
          aria-pressed={cmp}
          aria-label={t('v3.card.compare')}
          className={`rounded-full p-2 shadow backdrop-blur transition active:scale-90 ${cmp ? 'bg-espresso-700 text-champagne-300' : 'bg-white/85 text-espresso-700'}`}
        >
          <Scale aria-hidden className="h-4 w-4" />
        </button>
      </div>
      {full && (
        <p role="status" className="bg-champagne-200 px-4 py-1 text-xs text-espresso-700">
          {t('v3.card.compareFull')}
        </p>
      )}
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <h3 className="font-display text-xl leading-tight text-ink">
            <Link to={`/restaurants/${r.id}`} className="hover:text-terracotta-600">
              {localName(r, lang)}
            </Link>
          </h3>
          {lang !== 'he' && r.names?.he && r.names.he !== r.name && (
            <p className="mt-0.5 text-sm text-graphite-500" dir="rtl" lang="he">
              {r.names.he}
            </p>
          )}
        </div>
        <p className="line-clamp-2 text-sm text-graphite-600">
          {r.cuisines.map((c) => label(data.cuisineByKey[c], lang)).join(' · ')}
        </p>
        <div className="mt-auto flex flex-wrap items-center gap-2">
          <TierBadge tier={r.priceTier} />
          <KosherBadge status={r.kosher} compact />
          <FeatureIcons r={r} />
          {km != null && (
            <span className="ms-auto text-xs text-graphite-500">
              {t('v3.card.away', { d: formatDistance(km, lang) })}
            </span>
          )}
        </div>
      </div>
    </motion.article>
  );
}

export function SectionTitle({ eyebrow, title, action }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        {eyebrow && (
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-terracotta-500">
            {eyebrow}
          </p>
        )}
        <h2 className="font-display text-3xl text-ink md:text-4xl">{title}</h2>
      </div>
      {action}
    </div>
  );
}

export function DataFooter({ data }) {
  const { t } = useTranslation();
  return (
    <p className="mt-12 text-center text-xs text-graphite-500">
      {t('v3.footer.data')} · {t('v3.footer.cached', { date: data.generated })} ·{' '}
      <a
        className="underline"
        href="https://www.openstreetmap.org/copyright"
        target="_blank"
        rel="noreferrer"
      >
        openstreetmap.org/copyright
      </a>
    </p>
  );
}

export { text, label, localName };
