import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import SectionHeading from './SectionHeading';
import Reveal from './Reveal';
import useCatalog from '../../hooks/useCatalog';
import { citySummaries } from '../../services/catalog';
import { sizedImage } from '../../data/images.registry';

/**
 * Interactive destination explorer: hovering / focusing a city swaps the large
 * preview with a perspective transition. Every row is a real link.
 */
export default function CitiesSection() {
  const { t } = useTranslation();
  const reduced = useReducedMotion();
  const { restaurants } = useCatalog();
  const cities = useMemo(() => citySummaries(restaurants).slice(0, 7), [restaurants]);
  const [active, setActive] = useState(0);
  const current = cities[active] || cities[0];

  if (!current) return null;

  return (
    <section className="bg-white py-20 md:py-28" aria-labelledby="cities-title">
      <div className="container mx-auto px-5 md:px-8">
        <SectionHeading
          id="cities-title"
          eyebrow={t('showcase.citiesEyebrow')}
          title={t('showcase.citiesTitle')}
          subtitle={t('showcase.citiesSubtitle')}
        />
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <ol className="divide-y divide-graphite-100 border-y border-graphite-100">
            {cities.map((city, index) => (
              <li key={city.city}>
                <Link
                  to={`/restaurants?city=${encodeURIComponent(city.city)}`}
                  onMouseEnter={() => setActive(index)}
                  onFocus={() => setActive(index)}
                  className={`group flex items-center gap-5 py-5 transition-colors focus:outline-none ${
                    index === active
                      ? 'text-graphite-900'
                      : 'text-graphite-400 hover:text-graphite-700'
                  }`}
                >
                  <span className="w-7 text-sm tabular-nums text-graphite-400">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="flex-1">
                    <span className="block font-display text-2xl md:text-3xl">{city.city}</span>
                    <span className="mt-1 block text-sm text-graphite-500">
                      {t('showcase.restaurantsCount', { count: city.count })} ·{' '}
                      {city.cuisines.join(' · ')}
                    </span>
                  </span>
                  <ArrowUpRight
                    className={`h-5 w-5 transition ${index === active ? 'text-accent-600' : 'opacity-0 group-hover:opacity-100'} rtl:-scale-x-100`}
                    aria-hidden="true"
                  />
                </Link>
              </li>
            ))}
          </ol>

          <Reveal className="relative hidden lg:block">
            <div
              className="relative aspect-[5/4] overflow-hidden rounded-[2rem] bg-cream-200 shadow-lift"
              style={{ perspective: 1200 }}
            >
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.img
                  key={current.city}
                  src={sizedImage(current.cover, 1200)}
                  alt=""
                  aria-hidden="true"
                  decoding="async"
                  initial={reduced ? { opacity: 0 } : { opacity: 0, rotateY: -8, scale: 1.06 }}
                  animate={{ opacity: 1, rotateY: 0, scale: 1 }}
                  exit={reduced ? { opacity: 0 } : { opacity: 0, rotateY: 6, scale: 0.98 }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 h-full w-full object-cover"
                />
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-t from-graphite-950/60 via-transparent to-transparent" />
              <div className="absolute bottom-6 start-6 end-6 flex items-end justify-between text-white">
                <p className="font-display text-4xl">{current.city}</p>
                <Link
                  to={`/restaurants?city=${encodeURIComponent(current.city)}`}
                  className="rounded-full bg-white/90 px-4 py-2 text-sm font-semibold text-graphite-900 backdrop-blur transition hover:bg-white"
                >
                  {t('showcase.seeCity', { city: current.city })}
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
