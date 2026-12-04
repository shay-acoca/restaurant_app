import { useState } from 'react';
import { MapPin, ExternalLink } from 'lucide-react';
import { useTranslation } from 'react-i18next';

/**
 * Interactive OpenStreetMap embed (no API key, no tracking script).
 * The iframe only loads after the user asks for it, so it costs nothing on
 * first paint and no third-party request happens without an action.
 */
export default function RestaurantMap({ coordinates, name }) {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);
  if (!coordinates?.lat || !coordinates?.lng) return null;

  const { lat, lng } = coordinates;
  const d = 0.006;
  const bbox = [lng - d, lat - d / 1.6, lng + d, lat + d / 1.6].map((n) => n.toFixed(5)).join(',');
  const embed = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat},${lng}`;
  const link = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=17/${lat}/${lng}`;

  return (
    <section aria-label={t('restaurantMap.title')} className="mt-8">
      <div className="mb-3 flex items-center justify-between">
        <h4 className="font-semibold text-graphite-900">{t('restaurantMap.title')}</h4>
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm text-accent-700 hover:underline"
        >
          {t('restaurantMap.open')} <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-graphite-100 bg-cream-100">
        {visible ? (
          <iframe
            title={`${t('restaurantMap.title')}: ${name}`}
            src={embed}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="h-full w-full"
          />
        ) : (
          <button
            type="button"
            onClick={() => setVisible(true)}
            className="flex h-full w-full flex-col items-center justify-center gap-2 text-sm font-medium text-graphite-700 transition hover:bg-cream-200"
          >
            <MapPin className="h-6 w-6 text-accent-600" aria-hidden="true" />
            {t('restaurantMap.title')}
          </button>
        )}
      </div>
      <p className="mt-2 text-xs text-graphite-500">{t('restaurantMap.approx')}</p>
    </section>
  );
}
