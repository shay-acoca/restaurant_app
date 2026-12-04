import { useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Search } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import DemoLauncher from '../Demo/DemoLauncher';
import useCatalog from '../../hooks/useCatalog';
import useRichMotion from '../../hooks/useMotionPreference';
import { HERO_IMAGES } from '../../data/constants';
import { imageSrcSet, sizedImage } from '../../data/images.registry';

const QUICK_CITIES = ['Tel Aviv', 'Jerusalem', 'Haifa', 'Jaffa'];

/**
 * Landing hero: layered photo composition with scroll parallax (two planes moving
 * at different speeds), editorial headline, catalog search and live catalog counts.
 * Native scroll is never hijacked; parallax is off with prefers-reduced-motion.
 */
export default function HeroLanding() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { restaurants, dishes } = useCatalog();
  const [query, setQuery] = useState('');
  const ref = useRef(null);
  const { parallax } = useRichMotion();

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });
  const backY = useTransform(scrollYProgress, [0, 1], ['0%', parallax ? '18%' : '0%']);
  const frontY = useTransform(scrollYProgress, [0, 1], ['0%', parallax ? '-14%' : '0%']);
  const frontRotate = useTransform(scrollYProgress, [0, 1], [parallax ? -2 : 0, parallax ? 3 : 0]);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.7], [1, parallax ? 0.2 : 1]);

  const cityCount = new Set(restaurants.map((r) => r.city)).size;

  const submit = (e) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/restaurants?search=${encodeURIComponent(q)}` : '/restaurants');
  };

  return (
    <section
      ref={ref}
      className="relative overflow-hidden bg-cream-50 pb-16 pt-28 md:pb-24 md:pt-36"
    >
      <div className="container mx-auto grid grid-cols-1 items-center gap-12 px-5 md:px-8 lg:grid-cols-[1.05fr_0.95fr]">
        <motion.div style={{ opacity: copyOpacity }} className="relative z-10 max-w-2xl">
          <motion.p
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="mb-5 text-sm font-semibold uppercase tracking-[0.18em] text-accent-700"
          >
            {t('showcase.heroEyebrow')}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.05 }}
            className="font-display text-[2.6rem] leading-[1.05] tracking-tight text-graphite-900 sm:text-6xl lg:text-[4.25rem]"
          >
            {t('showcase.heroTitle')}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.12 }}
            className="mt-6 max-w-xl text-lg leading-relaxed text-graphite-600"
          >
            {t('showcase.heroSubtitle')}
          </motion.p>

          <motion.form
            onSubmit={submit}
            role="search"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-8 flex items-center gap-2 rounded-full border border-graphite-200 bg-white p-1.5 shadow-soft focus-within:border-accent-400 focus-within:ring-4 focus-within:ring-accent-100"
          >
            <label htmlFor="hero-search" className="sr-only">
              {t('showcase.searchPlaceholder')}
            </label>
            <Search className="ms-3 h-5 w-5 shrink-0 text-graphite-400" aria-hidden="true" />
            <input
              id="hero-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('showcase.searchPlaceholder')}
              className="min-w-0 flex-1 bg-transparent py-2.5 text-base text-graphite-900 placeholder:text-graphite-400 focus:outline-none"
            />
            <button
              type="submit"
              className="rounded-full bg-graphite-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-graphite-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2"
            >
              {t('showcase.search')}
            </button>
          </motion.form>

          <div className="mt-4 flex flex-wrap gap-2">
            {QUICK_CITIES.map((city) => (
              <Link
                key={city}
                to={`/restaurants?city=${encodeURIComponent(city)}`}
                className="rounded-full border border-graphite-200 bg-white/70 px-3.5 py-1.5 text-sm text-graphite-700 transition hover:border-accent-300 hover:text-accent-700"
              >
                {city}
              </Link>
            ))}
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
            <DemoLauncher />
            <dl className="flex gap-6 text-graphite-900">
              {[
                [restaurants.length, t('showcase.statsRestaurants')],
                [cityCount, t('showcase.statsCities')],
                [dishes.length, t('showcase.statsDishes')],
              ].map(([value, label]) => (
                <div key={label}>
                  <dt className="sr-only">{label}</dt>
                  <dd className="font-display text-2xl leading-none">{value}</dd>
                  <dd className="mt-1 text-xs uppercase tracking-wider text-graphite-500">
                    {label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </motion.div>

        {/* Layered image composition (two depth planes) */}
        <div
          className="relative mx-auto aspect-[4/5] w-full max-w-[560px] lg:me-0"
          aria-hidden="true"
        >
          <motion.div
            style={{ y: backY }}
            className="absolute inset-x-6 top-0 bottom-16 overflow-hidden rounded-[2rem] bg-cream-200 shadow-lift"
          >
            <img
              src={sizedImage(HERO_IMAGES[0], 1200)}
              srcSet={imageSrcSet(HERO_IMAGES[0], [640, 960, 1200, 1600])}
              sizes="(min-width: 1024px) 40vw, 90vw"
              alt=""
              fetchPriority="high"
              decoding="async"
              className="h-full w-full object-cover"
            />
          </motion.div>
          <motion.div
            style={{ y: frontY, rotate: frontRotate }}
            className="absolute -bottom-2 start-0 w-[46%] overflow-hidden rounded-3xl border-4 border-cream-50 bg-cream-200 shadow-lift"
          >
            <img
              src={sizedImage(HERO_IMAGES[3], 600)}
              alt=""
              loading="lazy"
              decoding="async"
              className="aspect-[4/5] w-full object-cover"
            />
          </motion.div>
          <motion.div
            style={{ y: frontY }}
            className="absolute -end-2 bottom-24 hidden rounded-2xl bg-white/90 px-4 py-3 shadow-lift backdrop-blur sm:block"
          >
            <p className="text-xs uppercase tracking-wider text-graphite-500">
              {t('showcase.statsCities')}
            </p>
            <p className="font-display text-2xl text-graphite-900">{cityCount}</p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
