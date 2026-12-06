// Landing page: cinematic hero with the Flavors AI search, then curated rails.
import { useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { Sparkles, ArrowRight, Map as MapIcon, Moon, Scale, Wallet } from 'lucide-react';
import { CatalogGate, RestaurantCard, SectionTitle, DataFooter, Photo, label } from '../ui';
import { useGuest } from '../stores';

const HERO = {
  src: '/images/library/photo-1414235077428-338989a2e8c0.webp',
  srcSmall: '/images/library/photo-1414235077428-338989a2e8c0-sm.webp',
};

function Rail({ title, eyebrow, items, data, to, t }) {
  if (!items.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <SectionTitle
        eyebrow={eyebrow}
        title={title}
        action={
          to && (
            <Link
              to={to}
              className="inline-flex items-center gap-1 text-sm font-medium text-terracotta-600 hover:underline"
            >
              {t('v3.sections.seeAll')}
              <ArrowRight aria-hidden className="h-4 w-4 rtl:rotate-180" />
            </Link>
          )
        }
      />
      <div className="-mx-4 flex snap-x snap-mandatory gap-6 overflow-x-auto px-4 pb-4 [scrollbar-width:thin]">
        {items.map((r, i) => (
          <div key={r.id} className="w-[290px] shrink-0 snap-start sm:w-[320px]">
            <RestaurantCard r={r} data={data} index={i} />
          </div>
        ))}
      </div>
    </section>
  );
}

function HomeView({ data }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language?.slice(0, 2) || 'en';
  const navigate = useNavigate();
  const reduce = useReducedMotion();
  const hero = useRef(null);
  const { scrollYProgress } = useScroll({ target: hero, offset: ['start start', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '18%']);
  const [q, setQ] = useState('');
  const { favorites, recent, rememberSearch } = useGuest();
  const examples = t('v3.examples', { returnObjects: true });
  const R = data.restaurants;
  const pick = (fn, n = 10) =>
    R.filter(fn)
      .sort((a, b) => a.missing.length - b.missing.length)
      .slice(0, n);
  const rails = useMemo(
    () => ({
      featured: pick((r) => r.photo.kind === 'commons' || (r.website && r.openingHours)),
      street: pick((r) => r.priceTier.level === 1 || r.cuisines.includes('street-food')),
      kosher: pick((r) => r.kosher === 'kosher'),
      terrace: pick((r) => r.outdoorSeating === true),
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [R]
  );
  const ask = (text) => {
    if (!text.trim()) return;
    rememberSearch(text);
    navigate(`/assistant?q=${encodeURIComponent(text.trim())}`);
  };
  const byCity = data.cities
    .map((c) => ({
      ...c,
      count: R.filter((r) => r.city === c.key).length,
      cover: R.find((r) => r.city === c.key)?.photo,
    }))
    .filter((c) => c.count);
  const byCuisine = data.cuisines
    .map((c) => ({ ...c, count: R.filter((r) => r.cuisines.includes(c.key)).length }))
    .filter((c) => c.count)
    .sort((a, b) => b.count - a.count);

  return (
    <div className="bg-ivory">
      <section
        ref={hero}
        className="relative flex min-h-[88vh] items-center overflow-hidden bg-ink"
      >
        <motion.div style={{ y }} className="absolute inset-0">
          <Photo photo={HERO} alt="" sizes="large" eager className="h-[120%] w-full opacity-60" />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-b from-ink/30 via-ink/40 to-ink" />
        <div className="relative mx-auto w-full max-w-5xl px-4 py-24 text-center sm:px-6">
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-xs font-semibold uppercase tracking-[0.35em] text-champagne-400"
          >
            Flavors of Israel
          </motion.p>
          <motion.h1
            initial={reduce ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="mt-4 font-display text-5xl leading-[1.05] text-ivory md:text-7xl"
          >
            {t('v3.hero.title')}
          </motion.h1>
          <motion.p
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="mx-auto mt-5 max-w-2xl text-lg text-champagne-200"
          >
            {t('v3.hero.subtitle')}
          </motion.p>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              ask(q);
            }}
            className="mx-auto mt-10 flex max-w-3xl flex-col gap-2 rounded-3xl bg-white/10 p-2 ring-1 ring-white/25 backdrop-blur-md sm:flex-row"
            role="search"
          >
            <label htmlFor="hero-q" className="sr-only">
              {t('v3.ai.title')}
            </label>
            <input
              id="hero-q"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={t('v3.hero.placeholder')}
              className="flex-1 rounded-2xl border-0 bg-white/95 px-5 py-4 text-base text-ink placeholder:text-graphite-400 focus:ring-2 focus:ring-champagne-400"
              data-testid="hero-search"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-champagne-400 px-6 py-4 font-semibold text-ink transition hover:bg-champagne-300"
            >
              <Sparkles aria-hidden className="h-5 w-5" />
              {t('v3.hero.cta')}
            </button>
          </form>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {examples.map((ex) => (
              <button
                key={ex}
                type="button"
                onClick={() => ask(ex)}
                className="rounded-full bg-white/10 px-3 py-1.5 text-sm text-ivory ring-1 ring-white/20 backdrop-blur transition hover:bg-white/20"
              >
                {ex}
              </button>
            ))}
          </div>
          <p className="mt-8 text-sm text-champagne-300">
            {t('v3.hero.stats', { count: R.length, cities: byCity.length })}
          </p>
        </div>
      </section>

      <nav
        aria-label="Tools"
        className="mx-auto -mt-10 grid max-w-6xl grid-cols-2 gap-3 px-4 sm:grid-cols-4 sm:px-6 lg:px-8"
      >
        {[
          ['/restaurants?view=map', MapIcon, 'v3.nav.map'],
          ['/plan', Moon, 'v3.nav.plan'],
          ['/budget', Wallet, 'v3.nav.budget'],
          ['/compare', Scale, 'v3.nav.compare'],
        ].map(([to, Icon, k]) => (
          <Link
            key={to}
            to={to}
            className="relative flex items-center gap-3 rounded-2xl bg-white/90 px-4 py-4 shadow-lift ring-1 ring-champagne-200 backdrop-blur transition hover:-translate-y-0.5 motion-reduce:transform-none"
          >
            <span className="rounded-xl bg-espresso-700 p-2 text-champagne-300">
              <Icon aria-hidden className="h-5 w-5" />
            </span>
            <span className="font-medium text-ink">{t(k)}</span>
          </Link>
        ))}
      </nav>

      <section className="mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-8">
        <SectionTitle eyebrow={t('v3.nav.discover')} title={t('v3.sections.byCity')} />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {byCity.map((c, i) => (
            <motion.div
              key={c.key}
              initial={reduce ? false : { opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.04 }}
            >
              <Link
                to={`/restaurants?city=${c.key}`}
                className="group relative block aspect-[3/4] overflow-hidden rounded-3xl"
              >
                <Photo
                  photo={c.cover}
                  alt=""
                  className="h-full w-full transition-transform duration-700 group-hover:scale-105 motion-reduce:transition-none"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 to-transparent" />
                <div className="absolute bottom-0 p-4 text-ivory">
                  <p className="font-display text-xl">{label(c, lang)}</p>
                  <p className="text-xs text-champagne-300">
                    {t('v3.filters.results', { count: c.count })}
                  </p>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>
      <Rail
        eyebrow="Flavors of Israel"
        title={t('v3.sections.featured')}
        items={rails.featured}
        data={data}
        to="/restaurants"
        t={t}
      />
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <SectionTitle title={t('v3.sections.byCuisine')} />
        <div className="flex flex-wrap gap-3">
          {byCuisine.map((c) => (
            <Link
              key={c.key}
              to={`/restaurants?cuisine=${c.key}`}
              className="rounded-full bg-white px-5 py-2.5 text-sm text-espresso-700 shadow-soft ring-1 ring-champagne-200 transition hover:bg-espresso-700 hover:text-ivory"
            >
              {label(c, lang)} <span className="text-graphite-400">{c.count}</span>
            </Link>
          ))}
        </div>
      </section>
      <Rail
        eyebrow="Street food"
        title={t('v3.sections.streetFood')}
        items={rails.street}
        data={data}
        to="/restaurants?tier=1"
        t={t}
      />
      <Rail
        eyebrow={t('v3.filters.kosher')}
        title={t('v3.sections.kosher')}
        items={rails.kosher}
        data={data}
        to="/restaurants?kosher=kosher"
        t={t}
      />
      <Rail
        eyebrow={t('v3.features.terrace')}
        title={t('v3.sections.terrace')}
        items={rails.terrace}
        data={data}
        to="/restaurants?features=terrace"
        t={t}
      />
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid items-center gap-8 overflow-hidden rounded-[2rem] bg-espresso-700 p-8 text-ivory md:grid-cols-2 md:p-12">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-champagne-400">
              {t('v3.sections.map')}
            </p>
            <h2 className="mt-2 font-display text-4xl">{t('v3.sections.nearMe')}</h2>
            <p className="mt-3 text-champagne-200">{t('v3.sections.mapText')}</p>
            <Link
              to="/restaurants?view=map"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-champagne-400 px-6 py-3 font-semibold text-ink"
            >
              <MapIcon aria-hidden className="h-5 w-5" />
              {t('v3.nav.map')}
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-3 text-sm">
            {data.priceTiers.map((tier) => (
              <li key={tier.key}>
                <Link
                  to={`/restaurants?tier=${tier.level}`}
                  className="block rounded-2xl bg-white/10 p-4 ring-1 ring-white/15 hover:bg-white/15"
                >
                  <span aria-hidden className="text-champagne-400">
                    {'₪'.repeat(tier.level)}
                  </span>
                  <br />
                  {t(`v3.tiers.${tier.key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      <Rail
        title={t('v3.sections.favorites')}
        items={favorites.map((id) => data.byId[id]).filter(Boolean)}
        data={data}
        to="/my-space"
        t={t}
      />
      <Rail
        title={t('v3.sections.recent')}
        items={recent.map((id) => data.byId[id]).filter(Boolean)}
        data={data}
        to="/my-space"
        t={t}
      />
      <div className="mx-auto max-w-7xl px-4 pb-16">
        <DataFooter data={data} />
      </div>
    </div>
  );
}

export default function Home() {
  return <CatalogGate>{(data) => <HomeView data={data} />}</CatalogGate>;
}
