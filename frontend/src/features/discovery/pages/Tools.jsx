// Planner, budget, comparison and guest space pages.
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Moon, IceCream, Navigation, Trash2, X } from 'lucide-react';
import {
  CatalogGate,
  Photo,
  RestaurantCard,
  TierBadge,
  KosherBadge,
  DataFooter,
  label,
  localName,
} from '../ui';
import { planEvening } from '../evening';
import { OCCASION_KEYS } from '../assistant';
import { useGuest, useDemoReservations } from '../stores';
import { formatDistance } from '../geo';
import ReservationDemo from '../ReservationDemo';

const Shell = ({ eyebrow, title, subtitle, children }) => (
  <div className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 lg:px-8">
    <header className="mb-8 max-w-3xl">
      {eyebrow && (
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-terracotta-500">
          {eyebrow}
        </p>
      )}
      <h1 className="mt-1 font-display text-4xl text-ink md:text-5xl">{title}</h1>
      {subtitle && <p className="mt-3 text-graphite-600">{subtitle}</p>}
    </header>
    {children}
  </div>
);
const field =
  'mt-1 w-full rounded-xl border-champagne-300 bg-white text-sm focus:border-olive-500 focus:ring-olive-500';

function PlanView({ data }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language?.slice(0, 2) || 'en';
  const [form, setForm] = useState({
    city: 'jerusalem',
    date: new Date().toISOString().slice(0, 10),
    occasion: 'romantic',
    people: 2,
    budget: 400,
    kosher: false,
  });
  const [plan, setPlan] = useState(undefined);
  const set = (k) => (e) =>
    setForm({
      ...form,
      [k]:
        e.target.type === 'checkbox'
          ? e.target.checked
          : e.target.type === 'number'
            ? Number(e.target.value)
            : e.target.value,
    });
  const go = (e) => {
    e.preventDefault();
    setPlan(
      planEvening(data, {
        city: form.city,
        occasion: form.occasion,
        people: form.people,
        budgetTotal: form.budget || null,
        kosher: form.kosher ? true : null,
      })
    );
  };
  return (
    <Shell eyebrow="Plan My Evening" title={t('v3.plan.title')} subtitle={t('v3.plan.subtitle')}>
      <form
        onSubmit={go}
        className="grid gap-4 rounded-3xl bg-white p-6 shadow-soft ring-1 ring-champagne-200 sm:grid-cols-3 lg:grid-cols-6"
      >
        <label className="text-sm">
          {t('v3.plan.city')}
          <select value={form.city} onChange={set('city')} className={field}>
            {data.cities.map((c) => (
              <option key={c.key} value={c.key}>
                {label(c, lang)}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          {t('v3.plan.date')}
          <input type="date" value={form.date} onChange={set('date')} className={field} />
        </label>
        <label className="text-sm">
          {t('v3.plan.occasion')}
          <select value={form.occasion} onChange={set('occasion')} className={field}>
            {OCCASION_KEYS.map((o) => (
              <option key={o} value={o}>
                {t(`v3.ai.occasions.${o}`)}
              </option>
            ))}
          </select>
        </label>
        <label className="text-sm">
          {t('v3.plan.people')}
          <input
            type="number"
            min={1}
            max={20}
            value={form.people}
            onChange={set('people')}
            className={field}
          />
        </label>
        <label className="text-sm">
          {t('v3.plan.budget')}
          <input
            type="number"
            min={0}
            step={10}
            value={form.budget}
            onChange={set('budget')}
            className={field}
          />
        </label>
        <div className="flex flex-col justify-end gap-2">
          <label className="inline-flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={form.kosher}
              onChange={set('kosher')}
              className="rounded border-champagne-400 text-olive-600"
            />
            {t('v3.plan.kosher')}
          </label>
          <button
            type="submit"
            className="rounded-full bg-espresso-700 px-5 py-2.5 text-sm font-medium text-ivory"
            data-testid="plan-go"
          >
            {t('v3.plan.go')}
          </button>
        </div>
      </form>
      {plan === null && (
        <p className="mt-8 rounded-3xl bg-white p-6 ring-1 ring-champagne-200">
          {t('v3.plan.none')}
        </p>
      )}
      {plan && (
        <section className="mt-10 space-y-6" aria-live="polite" data-testid="plan-result">
          <ol className="relative space-y-6 border-s-2 border-champagne-300 ps-6">
            <li>
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-terracotta-500">
                <Moon aria-hidden className="h-4 w-4" />
                {t('v3.plan.dinner')}
              </p>
              <div className="mt-2 grid gap-4 overflow-hidden rounded-3xl bg-white ring-1 ring-champagne-200 sm:grid-cols-[220px_1fr]">
                <Photo
                  photo={plan.dinner.restaurant.photo}
                  alt=""
                  className="aspect-[4/3] h-full w-full"
                />
                <div className="p-5 sm:ps-0">
                  <h2 className="font-display text-2xl">
                    <Link
                      to={`/restaurants/${plan.dinner.restaurant.id}`}
                      className="hover:text-terracotta-600"
                    >
                      {localName(plan.dinner.restaurant, lang)}
                    </Link>
                  </h2>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <TierBadge tier={plan.dinner.restaurant.priceTier} />
                    <KosherBadge status={plan.dinner.restaurant.kosher} compact />
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2 text-sm">
                    <a
                      href={plan.routes.dinner.google}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 ring-1 ring-champagne-300"
                    >
                      <Navigation aria-hidden className="h-3.5 w-3.5" />
                      Google Maps
                    </a>
                    <a
                      href={plan.routes.dinner.waze}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 ring-1 ring-champagne-300"
                    >
                      <Navigation aria-hidden className="h-3.5 w-3.5" />
                      Waze
                    </a>
                  </div>
                </div>
              </div>
            </li>
            {plan.desserts[0] && (
              <li>
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-terracotta-500">
                  <IceCream aria-hidden className="h-4 w-4" />
                  {t('v3.plan.dessert')}
                </p>
                <div className="mt-2 rounded-3xl bg-white p-5 ring-1 ring-champagne-200">
                  <h3 className="font-display text-xl">
                    <Link
                      to={`/restaurants/${plan.desserts[0].place.id}`}
                      className="hover:text-terracotta-600"
                    >
                      {localName(plan.desserts[0].place, lang)}
                    </Link>
                  </h3>
                  <p className="text-sm text-graphite-500">
                    {t('v3.card.away', { d: formatDistance(plan.desserts[0].km, lang) })}
                  </p>
                  <a
                    href={plan.routes.dessert.google}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-sm text-terracotta-600 underline"
                  >
                    <Navigation aria-hidden className="h-3.5 w-3.5" />
                    Google Maps
                  </a>
                </div>
              </li>
            )}
          </ol>
          <div className="rounded-3xl bg-ink p-6 text-ivory">
            <p className="font-display text-2xl">
              {t('v3.plan.budgetLine', { low: plan.budget.low, high: plan.budget.high })}
            </p>
            {plan.budget.fitsBudget != null && (
              <p
                className={`mt-1 text-sm ${plan.budget.fitsBudget ? 'text-champagne-300' : 'text-terracotta-400'}`}
              >
                {t(plan.budget.fitsBudget ? 'v3.plan.fits' : 'v3.plan.over')}
              </p>
            )}
            <p className="mt-3 text-xs text-champagne-200">
              * {t('v3.tiers.estimated')} {t('v3.plan.hoursWarning')}
            </p>
          </div>
          {plan.alternatives.length > 0 && (
            <div>
              <h3 className="mb-3 font-display text-xl">{t('v3.plan.alternatives')}</h3>
              <div className="grid gap-6 sm:grid-cols-2">
                {plan.alternatives.map((a, i) => (
                  <RestaurantCard key={a.restaurant.id} r={a.restaurant} data={data} index={i} />
                ))}
              </div>
            </div>
          )}
        </section>
      )}
      <DataFooter data={data} />
    </Shell>
  );
}

function BudgetView({ data }) {
  const { t } = useTranslation();
  const [people, setPeople] = useState(2);
  const [total, setTotal] = useState(300);
  const per = people > 0 ? Math.round(total / people) : 0;
  const fits = useMemo(
    () => data.restaurants.filter((r) => r.priceTier.range[0] <= per),
    [data, per]
  );
  return (
    <Shell
      eyebrow={t('v3.nav.budget')}
      title={t('v3.budgetPage.title')}
      subtitle={t('v3.budgetPage.subtitle')}
    >
      <div className="grid gap-6 rounded-3xl bg-white p-6 shadow-soft ring-1 ring-champagne-200 sm:grid-cols-3">
        <label className="text-sm">
          {t('v3.budgetPage.people')}
          <input
            type="number"
            min={1}
            max={30}
            value={people}
            onChange={(e) => setPeople(Number(e.target.value))}
            className={field}
            data-testid="budget-people"
          />
        </label>
        <label className="text-sm">
          {t('v3.budgetPage.total')}
          <input
            type="range"
            min={50}
            max={3000}
            step={10}
            value={total}
            onChange={(e) => setTotal(Number(e.target.value))}
            className="mt-3 w-full accent-terracotta-500"
          />
          <span className="font-display text-2xl" data-testid="budget-total">
            {total} ₪
          </span>
        </label>
        <div className="text-sm">
          {t('v3.budgetPage.perPerson')}
          <p
            className="mt-1 font-display text-4xl text-terracotta-600"
            data-testid="budget-per-person"
          >
            {per} ₪
          </p>
        </div>
      </div>
      <h2 className="mb-3 mt-8 font-display text-xl">{t('v3.budgetPage.bands')}</h2>
      <ul className="grid gap-2 sm:grid-cols-5">
        {data.priceTiers.map((tier) => (
          <li
            key={tier.key}
            className={`rounded-2xl p-3 text-sm ring-1 ${tier.range[0] <= per ? 'bg-olive-50 ring-olive-300' : 'bg-ivory ring-champagne-200 opacity-60'}`}
          >
            <span aria-hidden className="block text-espresso-700">
              {'₪'.repeat(tier.level)}
            </span>
            {t(`v3.tiers.${tier.key}`)}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-graphite-500">* {t('v3.budgetPage.note')}</p>
      <p className="mb-4 mt-8 text-sm text-graphite-600" data-testid="budget-fits">
        {t('v3.budgetPage.fits', { count: fits.length })}
      </p>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {fits.slice(0, 12).map((r, i) => (
          <RestaurantCard key={r.id} r={r} data={data} index={i} />
        ))}
      </div>
      <DataFooter data={data} />
    </Shell>
  );
}

function CompareView({ data }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language?.slice(0, 2) || 'en';
  const { compare, toggleCompare, clearCompare } = useGuest();
  const items = compare.map((id) => data.byId[id]).filter(Boolean);
  const yn = (v) => (v === true ? '✓' : v === false ? '✗' : '?');
  const rows = [
    ['city', (r) => label(data.cityByKey[r.city], lang)],
    ['district', (r) => r.district || '—'],
    ['cuisine', (r) => r.cuisines.map((c) => label(data.cuisineByKey[c], lang)).join(', ')],
    ['budget', (r) => <TierBadge tier={r.priceTier} />],
    ['kosher', (r) => <KosherBadge status={r.kosher} compact />],
    ['terrace', (r) => yn(r.outdoorSeating)],
    ['accessible', (r) => yn(r.wheelchair === 'limited' ? null : r.wheelchair)],
    [
      'hours',
      (r) =>
        r.openingHours ? (
          <code className="text-xs" dir="ltr">
            {r.openingHours.raw}
          </code>
        ) : (
          '—'
        ),
    ],
    [
      'phone',
      (r) =>
        r.phone ? (
          <a href={`tel:${r.phone.replace(/[^\d+]/g, '')}`} dir="ltr">
            {r.phone}
          </a>
        ) : (
          '—'
        ),
    ],
    [
      'website',
      (r) =>
        r.website ? (
          <a
            href={r.website}
            target="_blank"
            rel="noreferrer"
            className="text-terracotta-600 underline"
          >
            {new URL(r.website).hostname}
          </a>
        ) : (
          '—'
        ),
    ],
    [
      'booking',
      (r) =>
        r.reservationUrl ? (
          <a href={r.reservationUrl} target="_blank" rel="noreferrer" className="underline">
            ↗
          </a>
        ) : r.phone ? (
          t('v3.detail.reserveCall')
        ) : (
          '—'
        ),
    ],
  ];
  return (
    <Shell
      eyebrow={t('v3.nav.compare')}
      title={t('v3.compare.title')}
      subtitle={t('v3.compare.subtitle')}
    >
      {!items.length ? (
        <p className="rounded-3xl bg-white p-6 ring-1 ring-champagne-200">
          {t('v3.compare.empty')}{' '}
          <Link to="/restaurants" className="underline">
            {t('v3.sections.seeAll')}
          </Link>
        </p>
      ) : (
        <div className="overflow-x-auto rounded-3xl bg-white ring-1 ring-champagne-200">
          <table className="w-full min-w-[640px] text-sm" data-testid="compare-table">
            <thead>
              <tr>
                <th className="w-40 p-4" scope="col">
                  <button
                    type="button"
                    onClick={clearCompare}
                    className="text-xs text-terracotta-600 underline"
                  >
                    {t('v3.compare.clear')}
                  </button>
                </th>
                {items.map((r) => (
                  <th key={r.id} scope="col" className="p-4 text-start align-top">
                    <Photo
                      photo={r.photo}
                      alt=""
                      className="mb-2 aspect-[4/3] w-full rounded-2xl"
                    />
                    <Link
                      to={`/restaurants/${r.id}`}
                      className="font-display text-lg hover:text-terracotta-600"
                    >
                      {localName(r, lang)}
                    </Link>
                    <button
                      type="button"
                      onClick={() => toggleCompare(r.id)}
                      className="ms-2 inline-flex items-center text-xs text-graphite-500"
                      aria-label={`${t('v3.compare.remove')} ${r.name}`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(([k, render]) => (
                <tr key={k} className="border-t border-champagne-200">
                  <th scope="row" className="p-4 text-start font-medium text-graphite-500">
                    {t(`v3.compare.rows.${k}`)}
                  </th>
                  {items.map((r) => (
                    <td key={r.id} className="p-4 align-top">
                      {render(r)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <DataFooter data={data} />
    </Shell>
  );
}

function SpaceView({ data }) {
  const { t } = useTranslation();
  const { favorites, recent, searches, lists, clearHistory, addToList, deleteList } = useGuest();
  const { items, cancel, remove } = useDemoReservations();
  const [listName, setListName] = useState('');
  const [editing, setEditing] = useState(null);
  const pick = (ids) => ids.map((id) => data.byId[id]).filter(Boolean);
  const Grid = ({ ids }) =>
    pick(ids).length ? (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {pick(ids).map((r, i) => (
          <RestaurantCard key={r.id} r={r} data={data} index={i} />
        ))}
      </div>
    ) : (
      <p className="text-sm text-graphite-500">{t('v3.space.empty')}</p>
    );
  return (
    <Shell
      eyebrow={t('v3.nav.myspace')}
      title={t('v3.space.title')}
      subtitle={t('v3.space.subtitle')}
    >
      <section className="mb-12">
        <h2 className="mb-4 font-display text-2xl">{t('v3.reserve.list')}</h2>
        {!items.length ? (
          <p className="text-sm text-graphite-500">{t('v3.reserve.none')}</p>
        ) : (
          <ul className="space-y-3" data-testid="demo-bookings">
            {items.map((b) => (
              <li
                key={b.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-4 ring-1 ring-champagne-200"
              >
                <div>
                  <p className="font-medium">{b.restaurantName}</p>
                  <p className="text-sm text-graphite-500">
                    {b.date} · {b.time} · {b.guests} 👤 ·{' '}
                    {b.status === 'cancelled-demo' ? t('v3.reserve.cancelled') : 'demo'}
                  </p>
                </div>
                <div className="flex gap-2 text-sm">
                  {b.status !== 'cancelled-demo' && data.byId[b.restaurantId] && (
                    <button
                      type="button"
                      onClick={() => setEditing(b)}
                      className="rounded-full px-3 py-1.5 ring-1 ring-champagne-300"
                    >
                      {t('v3.reserve.edit')}
                    </button>
                  )}
                  {b.status !== 'cancelled-demo' && (
                    <button
                      type="button"
                      onClick={() => cancel(b.id)}
                      className="rounded-full px-3 py-1.5 text-terracotta-600 ring-1 ring-champagne-300"
                    >
                      {t('v3.reserve.cancel')}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => remove(b.id)}
                    aria-label="Delete"
                    className="rounded-full p-1.5 text-graphite-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="mb-12">
        <h2 className="mb-4 font-display text-2xl">{t('v3.space.favorites')}</h2>
        <Grid ids={favorites} />
      </section>
      <section className="mb-12">
        <h2 className="mb-4 font-display text-2xl">{t('v3.space.lists')}</h2>
        <form
          className="mb-4 flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (listName.trim()) {
              favorites.forEach((id) => addToList(listName.trim(), id));
              setListName('');
            }
          }}
        >
          <input
            value={listName}
            onChange={(e) => setListName(e.target.value)}
            placeholder={t('v3.space.newList')}
            className="rounded-full border-champagne-300 text-sm"
          />
          <button type="submit" className="rounded-full bg-espresso-700 px-4 text-sm text-ivory">
            {t('v3.space.add')}
          </button>
        </form>
        {Object.entries(lists).map(([name, ids]) => (
          <div key={name} className="mb-6">
            <h3 className="mb-2 flex items-center gap-2 font-medium">
              {name}
              <button type="button" onClick={() => deleteList(name)} aria-label="Delete">
                <Trash2 className="h-4 w-4 text-graphite-400" />
              </button>
            </h3>
            <Grid ids={ids} />
          </div>
        ))}
      </section>
      <section className="mb-12">
        <h2 className="mb-4 font-display text-2xl">{t('v3.space.recent')}</h2>
        <Grid ids={recent} />
      </section>
      <section>
        <h2 className="mb-2 font-display text-2xl">{t('v3.space.searches')}</h2>
        <ul className="flex flex-wrap gap-2">
          {searches.map((s) => (
            <li key={s}>
              <Link
                to={`/assistant?q=${encodeURIComponent(s)}`}
                className="rounded-full bg-white px-3 py-1.5 text-sm ring-1 ring-champagne-300"
              >
                {s}
              </Link>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={clearHistory}
          className="mt-3 text-sm text-terracotta-600 underline"
        >
          {t('v3.space.clear')}
        </button>
      </section>
      {editing && (
        <ReservationDemo
          restaurant={data.byId[editing.restaurantId]}
          existing={editing}
          onClose={() => setEditing(null)}
        />
      )}
      <DataFooter data={data} />
    </Shell>
  );
}

export const PlanEvening = () => <CatalogGate>{(data) => <PlanView data={data} />}</CatalogGate>;
export const BudgetPlanner = () => (
  <CatalogGate>{(data) => <BudgetView data={data} />}</CatalogGate>
);
export const Compare = () => <CatalogGate>{(data) => <CompareView data={data} />}</CatalogGate>;
export const MySpace = () => <CatalogGate>{(data) => <SpaceView data={data} />}</CatalogGate>;
