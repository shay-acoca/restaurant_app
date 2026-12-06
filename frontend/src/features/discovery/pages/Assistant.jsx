// /assistant — Flavors AI: understood criteria, then explained suggestions.
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Sparkles, Check, HelpCircle, CalendarCheck } from 'lucide-react';
import { CatalogGate, Photo, TierBadge, KosherBadge, DataFooter, label, localName } from '../ui';
import { interpret, recommend } from '../assistant';
import { useGuest } from '../stores';

function Criteria({ c, data, lang, t }) {
  const items = [
    ['people', c.people],
    ['city', c.city && label(data.cityByKey[c.city], lang)],
    ['budgetTotal', c.budgetTotal && `${c.budgetTotal} ₪`],
    ['budgetPerPerson', c.budgetPerPerson && `${c.budgetPerPerson} ₪`],
    ['cuisines', c.cuisines.map((k) => label(data.cuisineByKey[k], lang)).join(', ')],
    ['kosher', c.kosher == null ? null : c.kosher ? t('v3.detail.yes') : t('v3.detail.no')],
    ['occasion', c.occasion && t(`v3.ai.occasions.${c.occasion}`)],
    ['features', c.features.map((f) => t(`v3.features.${f}`)).join(', ')],
    ['time', c.time],
  ];
  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5" data-testid="ai-criteria">
      {items.map(([k, v]) => (
        <div
          key={k}
          className={`rounded-2xl px-4 py-3 ring-1 ${v ? 'bg-white ring-olive-300' : 'bg-ivory ring-champagne-200'}`}
        >
          <dt className="text-[11px] uppercase tracking-wider text-graphite-500">
            {t(`v3.ai.${k}`)}
          </dt>
          <dd className={`mt-0.5 text-sm ${v ? 'font-medium text-ink' : 'text-graphite-400'}`}>
            {v || t('v3.ai.nothing')}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function AssistantView({ data }) {
  const { t, i18n } = useTranslation();
  const lang = i18n.language?.slice(0, 2) || 'en';
  const [params, setParams] = useSearchParams();
  const [draft, setDraft] = useState(params.get('q') || '');
  const q = params.get('q') || '';
  const rememberSearch = useGuest((s) => s.rememberSearch);
  const criteria = useMemo(() => (q ? interpret(q) : null), [q]);
  const results = useMemo(
    () => (criteria ? recommend(data.restaurants, criteria, { limit: 8 }) : []),
    [criteria, data]
  );
  const examples = t('v3.examples', { returnObjects: true });
  const ask = (text) => {
    setDraft(text);
    setParams({ q: text });
    rememberSearch(text);
  };
  const reason = (m) => {
    if (m.key === 'city')
      return t('v3.ai.reasons.city', { value: label(data.cityByKey[criteria.city], lang) });
    if (m.key === 'kosher') return t('v3.ai.reasons.kosher');
    if (m.key === 'cuisine')
      return t('v3.ai.reasons.cuisine', {
        value: m.values.map((k) => label(data.cuisineByKey[k], lang)).join(', '),
      });
    if (m.key === 'budget')
      return t('v3.ai.reasons.budget', { value: t(`v3.tiers.${m.values[0]}`) });
    if (m.key === 'feature') return t(`v3.features.${m.values[0]}`);
    return t('v3.ai.reasons.occasion');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pb-16 pt-28 sm:px-6 lg:px-8">
      <header className="max-w-3xl">
        <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-terracotta-500">
          <Sparkles aria-hidden className="h-4 w-4" />
          {t('v3.ai.title')}
        </p>
        <h1 className="mt-2 font-display text-4xl text-ink md:text-5xl">{t('v3.ai.subtitle')}</h1>
        <p className="mt-3 text-sm text-graphite-600">{t('v3.ai.honest')}</p>
      </header>
      <form
        className="mt-8"
        onSubmit={(e) => {
          e.preventDefault();
          if (draft.trim()) ask(draft.trim());
        }}
      >
        <label htmlFor="ai-input" className="sr-only">
          {t('v3.ai.title')}
        </label>
        <div className="flex flex-col gap-3 rounded-3xl bg-white p-3 shadow-lift ring-1 ring-champagne-300 sm:flex-row">
          <textarea
            id="ai-input"
            rows={2}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={t('v3.ai.placeholder')}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                if (draft.trim()) ask(draft.trim());
              }
            }}
            className="flex-1 resize-none border-0 bg-transparent text-base focus:ring-0"
            data-testid="ai-input"
          />
          <button
            type="submit"
            className="rounded-2xl bg-espresso-700 px-6 py-3 font-medium text-ivory transition hover:bg-espresso-900"
            data-testid="ai-submit"
          >
            {t('v3.ai.submit')}
          </button>
        </div>
      </form>
      <div className="mt-4 flex flex-wrap gap-2">
        <span className="text-sm text-graphite-500">{t('v3.hero.examples')} :</span>
        {examples.map((ex) => (
          <button
            key={ex}
            type="button"
            onClick={() => ask(ex)}
            className="rounded-full bg-ivory px-3 py-1.5 text-sm text-espresso-700 ring-1 ring-champagne-300 hover:ring-espresso-500"
          >
            {ex}
          </button>
        ))}
      </div>

      {criteria && (
        <>
          <section className="mt-10">
            <h2 className="mb-4 font-display text-2xl text-ink">{t('v3.ai.understood')}</h2>
            <Criteria c={criteria} data={data} lang={lang} t={t} />
          </section>
          <section className="mt-10" aria-live="polite">
            <h2 className="mb-4 font-display text-2xl text-ink">{t('v3.ai.results')}</h2>
            {!results.length && (
              <p className="rounded-3xl bg-white p-6 text-graphite-600 ring-1 ring-champagne-200">
                {t('v3.ai.none')}
              </p>
            )}
            <ol className="space-y-4" data-testid="ai-results">
              {results.map(({ restaurant: r, matched, unknown }) => (
                <li
                  key={r.id}
                  className="grid gap-4 overflow-hidden rounded-3xl bg-white ring-1 ring-champagne-200 sm:grid-cols-[220px_1fr]"
                >
                  <Link to={`/restaurants/${r.id}`} className="block aspect-[4/3] sm:aspect-auto">
                    <Photo photo={r.photo} alt="" className="h-full w-full" />
                  </Link>
                  <div className="p-5 sm:ps-0">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="font-display text-2xl text-ink">
                        <Link to={`/restaurants/${r.id}`} className="hover:text-terracotta-600">
                          {localName(r, lang)}
                        </Link>
                      </h3>
                      <div className="flex gap-2">
                        <TierBadge tier={r.priceTier} />
                        <KosherBadge status={r.kosher} compact />
                      </div>
                    </div>
                    <p className="text-sm text-graphite-500">
                      {[r.district, label(data.cityByKey[r.city], lang)]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-olive-700">
                          {t('v3.ai.matched')}
                        </p>
                        <ul className="mt-1 space-y-1 text-sm">
                          {matched.map((m, i) => (
                            <li key={i} className="flex items-start gap-1.5">
                              <Check aria-hidden className="mt-0.5 h-4 w-4 text-olive-600" />
                              {reason(m)}
                            </li>
                          ))}
                        </ul>
                      </div>
                      {unknown.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold uppercase tracking-wider text-terracotta-600">
                            {t('v3.ai.toConfirm')}
                          </p>
                          <ul className="mt-1 space-y-1 text-sm text-graphite-600">
                            {unknown.map((u) => (
                              <li key={u} className="flex items-start gap-1.5">
                                <HelpCircle
                                  aria-hidden
                                  className="mt-0.5 h-4 w-4 text-terracotta-500"
                                />
                                {t(`v3.ai.unknown.${u}`)}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                    <div className="mt-4 flex gap-3">
                      <Link
                        to={`/restaurants/${r.id}`}
                        className="rounded-full bg-espresso-700 px-4 py-2 text-sm text-ivory"
                      >
                        {t('v3.ai.open')}
                      </Link>
                      {(r.reservationUrl || r.phone) && (
                        <a
                          href={r.reservationUrl || `tel:${r.phone.replace(/[^\d+]/g, '')}`}
                          target={r.reservationUrl ? '_blank' : undefined}
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-sm text-espresso-700 ring-1 ring-champagne-300"
                        >
                          <CalendarCheck aria-hidden className="h-4 w-4" />
                          {t('v3.ai.book')}
                        </a>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </section>
        </>
      )}
      <DataFooter data={data} />
    </div>
  );
}

export default function Assistant() {
  return <CatalogGate>{(data) => <AssistantView data={data} />}</CatalogGate>;
}
