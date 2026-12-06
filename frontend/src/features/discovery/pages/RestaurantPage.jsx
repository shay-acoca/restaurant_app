// /restaurants/:id — every fact with its source; anything unknown says so.
import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ArrowLeft,
  Phone,
  Globe,
  Navigation,
  CalendarCheck,
  ExternalLink,
  Heart,
  Scale,
  Info,
  BookOpen,
} from 'lucide-react';
import {
  CatalogGate,
  Photo,
  KosherBadge,
  TierBadge,
  RestaurantCard,
  DataFooter,
  label,
  localName,
  text,
} from '../ui';
import { routeLinks } from '../geo';
import { useGuest } from '../stores';
import ReservationDemo from '../ReservationDemo';

const MapView = lazy(() => import('../MapView'));
const DAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];

function Row({ k, children }) {
  return (
    <div className="grid grid-cols-[minmax(110px,40%)_1fr] gap-3 border-b border-champagne-200 py-3 text-sm last:border-0">
      <dt className="text-graphite-500">{k}</dt>
      <dd className="text-ink">{children}</dd>
    </div>
  );
}

function Detail({ data, r }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language?.slice(0, 2) || 'en';
  const { favorites, compare, toggleFavorite, toggleCompare, visit } = useGuest();
  const [booking, setBooking] = useState(false);
  useEffect(() => {
    visit(r.id);
    document.title = `${r.name} · Flavors of Israel`;
  }, [r.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const city = data.cityByKey[r.city];
  const links = routeLinks(r.coordinates, r.name);
  const yn = (v) =>
    v === true ? (
      t('v3.detail.yes')
    ) : v === false ? (
      t('v3.detail.no')
    ) : v === 'limited' ? (
      t('v3.detail.limited')
    ) : (
      <span className="text-graphite-500">{t('v3.detail.unknown')}</span>
    );
  const similar = useMemo(
    () =>
      data.restaurants
        .filter(
          (x) =>
            x.id !== r.id && x.city === r.city && x.cuisines.some((c) => r.cuisines.includes(c))
        )
        .slice(0, 3),
    [data, r]
  );
  const official = r.reservationUrl || null;

  return (
    <article className="pb-16">
      <div className="relative h-[46vh] min-h-[320px] overflow-hidden bg-ink">
        <Photo
          photo={r.photo}
          alt={r.photo?.kind === 'illustration' ? '' : r.name}
          sizes="large"
          eager
          className="h-full w-full opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-6xl px-4 pb-8 sm:px-6 lg:px-8">
          <Link
            to="/restaurants"
            className="mb-4 inline-flex items-center gap-2 text-sm text-champagne-300 hover:text-ivory"
          >
            <ArrowLeft aria-hidden className="h-4 w-4 rtl:rotate-180" />
            {t('v3.detail.back')}
          </Link>
          <h1 className="font-display text-4xl text-ivory md:text-6xl">{localName(r, lang)}</h1>
          {r.names?.he && lang !== 'he' && (
            <p className="mt-1 text-lg text-champagne-300" dir="rtl" lang="he">
              {r.names.he}
            </p>
          )}
          <p className="mt-3 text-champagne-200">
            {[r.district, label(city, lang)].filter(Boolean).join(' · ')}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <TierBadge tier={r.priceTier} />
            <KosherBadge status={r.kosher} />
          </div>
        </div>
      </div>
      <p className="mx-auto max-w-6xl px-4 pt-2 text-[11px] text-graphite-500 sm:px-6 lg:px-8">
        {r.photo?.kind === 'commons' ? (
          <a href={r.photo.page} target="_blank" rel="noreferrer" className="underline">
            {t('v3.detail.photoCommons', { credit: r.photo.credit, license: r.photo.license })}
          </a>
        ) : (
          t('v3.detail.photoIllustration')
        )}
      </p>

      <div className="mx-auto mt-8 grid max-w-6xl gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_360px] lg:px-8">
        <div className="space-y-10">
          <section>
            <h2 className="mb-3 font-display text-2xl text-ink">{t('v3.detail.about')}</h2>
            <p className="text-lg leading-relaxed text-graphite-700">{text(r.description, lang)}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => toggleFavorite(r.id)}
                aria-pressed={favorites.includes(r.id)}
                className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm text-espresso-700 ring-1 ring-champagne-300"
              >
                <Heart
                  aria-hidden
                  className={`h-4 w-4 text-terracotta-500 ${favorites.includes(r.id) ? 'fill-current' : ''}`}
                />
                {t(favorites.includes(r.id) ? 'v3.card.unfavorite' : 'v3.card.favorite')}
              </button>
              <button
                type="button"
                onClick={() => toggleCompare(r.id)}
                aria-pressed={compare.includes(r.id)}
                className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm text-espresso-700 ring-1 ring-champagne-300"
              >
                <Scale aria-hidden className="h-4 w-4" />
                {t('v3.card.compare')}
              </button>
            </div>
          </section>

          <section>
            <h2 className="mb-3 font-display text-2xl text-ink">{t('v3.detail.facts')}</h2>
            <dl className="rounded-3xl bg-white px-5 ring-1 ring-champagne-200">
              <Row k={t('v3.detail.address')}>
                {r.address.street ? (
                  `${r.address.street}, ${r.address.city}`
                ) : (
                  <span className="text-graphite-500">{t('v3.detail.notListed')}</span>
                )}
              </Row>
              <Row k={t('v3.detail.cuisine')}>
                {r.cuisines.map((c) => label(data.cuisineByKey[c], lang)).join(', ') ||
                  t('v3.detail.notListed')}
              </Row>
              <Row k={t('v3.detail.budget')}>
                <TierBadge tier={r.priceTier} withNote />
                <p className="mt-1 text-xs text-graphite-500">{t('v3.tiers.estimated')}</p>
              </Row>
              <Row k={t('v3.detail.kosher')}>
                {t(`v3.kosherStatus.${r.kosher}`)}
                {r.kosherCertification &&
                  ` · ${t('v3.detail.certification')} : ${r.kosherCertification}`}
              </Row>
              <Row k={t('v3.features.terrace')}>{yn(r.outdoorSeating)}</Row>
              <Row k={t('v3.detail.accessibility')}>{yn(r.wheelchair)}</Row>
              <Row k={t('v3.features.vegetarian')}>
                {yn(r.vegetarian ?? (r.vegan ? true : null))}
              </Row>
              <Row k={t('v3.features.vegan')}>{yn(r.vegan)}</Row>
              <Row k={t('v3.features.takeaway')}>{yn(r.takeaway)}</Row>
              <Row k={t('v3.features.delivery')}>{yn(r.delivery)}</Row>
            </dl>
          </section>

          <section>
            <h2 className="mb-3 font-display text-2xl text-ink">{t('v3.detail.hours')}</h2>
            {r.openingHours?.days ? (
              <dl className="rounded-3xl bg-white px-5 ring-1 ring-champagne-200">
                {DAYS.map((d) => (
                  <Row key={d} k={t(`v3.detail.days.${d}`)}>
                    {r.openingHours.days[d] === 'closed'
                      ? t('v3.detail.closed')
                      : r.openingHours.days[d] || (
                          <span className="text-graphite-500">{t('v3.detail.unknown')}</span>
                        )}
                  </Row>
                ))}
              </dl>
            ) : r.openingHours?.raw ? (
              <p className="rounded-3xl bg-white p-5 text-sm ring-1 ring-champagne-200">
                <span className="text-graphite-500">{t('v3.detail.hoursRaw')} : </span>
                <code dir="ltr">{r.openingHours.raw}</code>
              </p>
            ) : (
              <p className="text-sm text-graphite-500">{t('v3.detail.notListed')}</p>
            )}
            <p className="mt-2 flex items-start gap-2 text-xs text-graphite-500">
              <Info aria-hidden className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {t('v3.detail.hoursNote')}
            </p>
          </section>

          <section>
            <h2 className="mb-3 font-display text-2xl text-ink">{t('v3.detail.menu')}</h2>
            <p className="text-sm text-graphite-600">{t('v3.detail.menuNote')}</p>
            {r.website ? (
              <a
                href={r.website}
                target="_blank"
                rel="noreferrer"
                className="mt-3 inline-flex items-center gap-2 rounded-full bg-espresso-700 px-5 py-2.5 text-sm font-medium text-ivory"
              >
                <BookOpen aria-hidden className="h-4 w-4" />
                {t('v3.detail.menuLink')}
                <ExternalLink aria-hidden className="h-3.5 w-3.5" />
              </a>
            ) : (
              <p className="mt-2 text-sm text-graphite-500">{t('v3.detail.noMenu')}</p>
            )}
          </section>

          <section>
            <h2 className="mb-3 font-display text-2xl text-ink">{t('v3.detail.route')}</h2>
            <Suspense
              fallback={<div className="h-72 animate-pulse rounded-3xl bg-champagne-200" />}
            >
              <MapView
                items={[r]}
                fitKey={r.id}
                activeId={r.id}
                onOpen={() => {}}
                labels={{ open: r.name, sub: () => r.address.street || '' }}
                className="h-72"
              />
            </Suspense>
            <div className="mt-3 flex flex-wrap gap-2">
              {[
                ['Google Maps', links.google],
                ['Waze', links.waze],
                ['Apple Plans', links.apple],
                ['OpenStreetMap', links.osm],
              ].map(([n, href]) => (
                <a
                  key={n}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm text-espresso-700 ring-1 ring-champagne-300 hover:ring-espresso-500"
                >
                  <Navigation aria-hidden className="h-3.5 w-3.5" />
                  {n}
                </a>
              ))}
            </div>
            <p className="mt-2 text-xs text-graphite-500">{t('v3.detail.routeNote')}</p>
          </section>

          {similar.length > 0 && (
            <section>
              <h2 className="mb-4 font-display text-2xl text-ink">{t('v3.detail.similar')}</h2>
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {similar.map((s, i) => (
                  <RestaurantCard key={s.id} r={s} data={data} index={i} />
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-3xl bg-ink p-6 text-ivory shadow-lift">
            <h2 className="font-display text-2xl">{t('v3.detail.reserve')}</h2>
            <div className="mt-4 flex flex-col gap-3">
              {official && (
                <a
                  href={official}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-champagne-400 px-5 py-3 text-sm font-semibold text-ink"
                >
                  <CalendarCheck aria-hidden className="h-4 w-4" />
                  {t('v3.detail.reserveOfficial')}
                </a>
              )}
              {r.phone && (
                <a
                  href={`tel:${r.phone.replace(/[^\d+]/g, '')}`}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-white/10 px-5 py-3 text-sm font-medium ring-1 ring-white/20"
                >
                  <Phone aria-hidden className="h-4 w-4" />
                  {t('v3.detail.reserveCall')} · <span dir="ltr">{r.phone}</span>
                </a>
              )}
              {r.website && (
                <a
                  href={r.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-white/10 px-5 py-3 text-sm font-medium ring-1 ring-white/20"
                >
                  <Globe aria-hidden className="h-4 w-4" />
                  {t('v3.detail.website')}
                </a>
              )}
              <button
                type="button"
                onClick={() => setBooking(true)}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-terracotta-500 px-5 py-3 text-sm font-semibold text-white"
                data-testid="demo-booking"
              >
                {t('v3.detail.reserveDemo')}
              </button>
            </div>
          </div>
          <div className="rounded-3xl bg-white p-6 text-sm ring-1 ring-champagne-200">
            <h2 className="mb-3 font-semibold text-ink">{t('v3.detail.sources')}</h2>
            <ul className="space-y-2">
              {r.sources.map((s) => (
                <li key={s.url}>
                  <a
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-terracotta-600 underline"
                  >
                    {s.name === 'OpenStreetMap' ? t('v3.detail.sourceOsm') : t('v3.detail.website')}
                  </a>
                  <span className="block text-xs text-graphite-500">
                    {s.retrieved
                      ? t('v3.detail.verified', { date: s.retrieved })
                      : s.status && s.status < 400
                        ? t('v3.detail.websiteOk', { date: s.checked })
                        : null}
                  </span>
                </li>
              ))}
            </ul>
            {r.missing.length > 0 && (
              <p className="mt-4 text-xs text-graphite-500">
                <strong>{t('v3.detail.missing')} :</strong>{' '}
                {r.missing.map((m) => t(`v3.detail.missingFields.${m}`)).join(', ')}
              </p>
            )}
          </div>
        </aside>
      </div>
      <div className="mx-auto max-w-6xl px-4">
        <DataFooter data={data} />
      </div>
      {booking && <ReservationDemo restaurant={r} onClose={() => setBooking(false)} />}
    </article>
  );
}

export default function RestaurantPage() {
  const { id } = useParams();
  const { t } = useTranslation();
  return (
    <CatalogGate>
      {(data) => {
        const r = data.byId[id];
        if (!r)
          return (
            <div className="p-16 text-center">
              <p className="font-display text-2xl">{t('v3.detail.notFound')}</p>
              <Link to="/restaurants" className="mt-4 inline-block underline">
                {t('v3.detail.back')}
              </Link>
            </div>
          );
        return <Detail data={data} r={r} />;
      }}
    </CatalogGate>
  );
}
