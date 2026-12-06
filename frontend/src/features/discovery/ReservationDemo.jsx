// Booking demo: a full flow on fictitious slots. Nothing leaves the browser.
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { X, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useDemoReservations, demoSlots, DEMO_TABLES } from './stores';

const today = () => new Date().toISOString().slice(0, 10);

export default function ReservationDemo({ restaurant, existing = null, onClose }) {
  const { t } = useTranslation();
  const steps = t('v3.reserve.steps', { returnObjects: true });
  const { create, update } = useDemoReservations();
  const [step, setStep] = useState(1);
  const [done, setDone] = useState(null);
  const [form, setForm] = useState(
    existing || {
      guests: 2,
      date: today(),
      time: '',
      table: 'inside',
      name: '',
      phone: '',
      note: '',
    }
  );
  const dialog = useRef(null);
  useEffect(() => {
    dialog.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const slots = demoSlots(restaurant.id, form.date);
  const canNext = {
    1: true,
    2: form.guests > 0,
    3: !!form.date,
    4: !!form.time,
    5: !!form.table,
    6: form.name.trim().length > 1,
    7: true,
  }[step];
  const set = (k) => (e) =>
    setForm({ ...form, [k]: e.target.type === 'number' ? Number(e.target.value) : e.target.value });
  const submit = () => {
    const payload = { ...form, restaurantId: restaurant.id, restaurantName: restaurant.name };
    setDone(
      existing ? (update(existing.id, payload), { ...existing, ...payload }) : create(payload)
    );
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-title"
    >
      <button
        type="button"
        className="absolute inset-0 bg-ink/50 backdrop-blur-sm"
        aria-label={t('v3.reserve.back')}
        onClick={onClose}
      />
      <div
        ref={dialog}
        tabIndex={-1}
        className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-ivory p-6 shadow-lift outline-none sm:rounded-3xl"
        data-testid="demo-dialog"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute end-4 top-4 rounded-full p-2 text-espresso-700"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>
        <h2 id="demo-title" className="font-display text-2xl text-ink">
          {t('v3.reserve.title')}
        </h2>
        <p
          className="mt-2 flex items-start gap-2 rounded-2xl bg-champagne-200 px-3 py-2 text-sm text-espresso-700"
          role="note"
        >
          <AlertTriangle aria-hidden className="mt-0.5 h-4 w-4 shrink-0" />
          {t('v3.reserve.banner')}
        </p>

        {done ? (
          <div className="py-6 text-center" role="status">
            <CheckCircle2 aria-hidden className="mx-auto h-12 w-12 text-olive-600" />
            <p className="mt-3 font-display text-xl text-ink">{t('v3.reserve.done')}</p>
            <p className="mt-1 text-sm text-graphite-600">
              {restaurant.name} · {done.date} · {done.time} · {done.guests} 👤
            </p>
            <p className="mt-3 text-sm text-graphite-600">{t('v3.reserve.doneText')}</p>
            {restaurant.reservationUrl && (
              <a
                href={restaurant.reservationUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-4 inline-block text-sm text-terracotta-600 underline"
              >
                {t('v3.reserve.official')}
              </a>
            )}
          </div>
        ) : (
          <>
            <ol className="mt-5 flex gap-1" aria-label="Steps">
              {steps.map((s, i) => (
                <li
                  key={s}
                  className={`h-1.5 flex-1 rounded-full ${i < step ? 'bg-terracotta-500' : 'bg-champagne-300'}`}
                  title={s}
                >
                  <span className="sr-only">{s}</span>
                </li>
              ))}
            </ol>
            <p className="mt-2 text-xs uppercase tracking-wider text-graphite-500">
              {step}/7 · {steps[step - 1]}
            </p>
            <div className="mt-4 min-h-[150px]">
              {step === 1 && <p className="font-display text-xl text-ink">{restaurant.name}</p>}
              {step === 2 && (
                <label className="block text-sm">
                  {t('v3.reserve.guests')}
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={form.guests}
                    onChange={set('guests')}
                    className="mt-1 w-full rounded-xl border-champagne-300"
                  />
                </label>
              )}
              {step === 3 && (
                <label className="block text-sm">
                  {t('v3.reserve.date')}
                  <input
                    type="date"
                    min={today()}
                    value={form.date}
                    onChange={set('date')}
                    className="mt-1 w-full rounded-xl border-champagne-300"
                  />
                </label>
              )}
              {step === 4 && (
                <fieldset>
                  <legend className="mb-2 text-sm">{t('v3.reserve.slot')}</legend>
                  <div className="grid grid-cols-4 gap-2">
                    {slots.map((s) => (
                      <button
                        key={s.time}
                        type="button"
                        disabled={!s.free}
                        aria-pressed={form.time === s.time}
                        onClick={() => setForm({ ...form, time: s.time })}
                        className={`rounded-xl py-2 text-sm ring-1 transition disabled:cursor-not-allowed disabled:opacity-40 ${form.time === s.time ? 'bg-espresso-700 text-ivory ring-espresso-700' : 'bg-white ring-champagne-300'}`}
                      >
                        {s.time}
                      </button>
                    ))}
                  </div>
                </fieldset>
              )}
              {step === 5 && (
                <fieldset>
                  <legend className="mb-2 text-sm">{t('v3.reserve.table')}</legend>
                  <div className="grid grid-cols-2 gap-2">
                    {DEMO_TABLES.filter((tb) => tb !== 'terrace' || restaurant.outdoorSeating).map(
                      (tb) => (
                        <button
                          key={tb}
                          type="button"
                          aria-pressed={form.table === tb}
                          onClick={() => setForm({ ...form, table: tb })}
                          className={`rounded-xl py-2.5 text-sm ring-1 ${form.table === tb ? 'bg-espresso-700 text-ivory ring-espresso-700' : 'bg-white ring-champagne-300'}`}
                        >
                          {t(`v3.reserve.tables.${tb}`)}
                        </button>
                      )
                    )}
                  </div>
                </fieldset>
              )}
              {step === 6 && (
                <div className="space-y-3">
                  <label className="block text-sm">
                    {t('v3.reserve.name')}
                    <input
                      value={form.name}
                      onChange={set('name')}
                      placeholder={t('v3.reserve.namePlaceholder')}
                      autoComplete="off"
                      className="mt-1 w-full rounded-xl border-champagne-300"
                    />
                  </label>
                  <label className="block text-sm">
                    {t('v3.reserve.phone')}
                    <input
                      value={form.phone}
                      onChange={set('phone')}
                      placeholder="050-000-0000"
                      autoComplete="off"
                      inputMode="tel"
                      className="mt-1 w-full rounded-xl border-champagne-300"
                    />
                  </label>
                  <label className="block text-sm">
                    {t('v3.reserve.note')}
                    <textarea
                      value={form.note}
                      onChange={set('note')}
                      rows={2}
                      className="mt-1 w-full rounded-xl border-champagne-300"
                    />
                  </label>
                </div>
              )}
              {step === 7 && (
                <dl className="grid grid-cols-2 gap-y-2 text-sm">
                  <dt className="text-graphite-500">{steps[0]}</dt>
                  <dd>{restaurant.name}</dd>
                  <dt className="text-graphite-500">{steps[1]}</dt>
                  <dd>{form.guests}</dd>
                  <dt className="text-graphite-500">{steps[2]}</dt>
                  <dd>{form.date}</dd>
                  <dt className="text-graphite-500">{steps[3]}</dt>
                  <dd>{form.time}</dd>
                  <dt className="text-graphite-500">{steps[4]}</dt>
                  <dd>{t(`v3.reserve.tables.${form.table}`)}</dd>
                  <dt className="text-graphite-500">{steps[5]}</dt>
                  <dd>{form.name}</dd>
                </dl>
              )}
            </div>
            <div className="mt-6 flex justify-between gap-3">
              <button
                type="button"
                onClick={() => (step === 1 ? onClose() : setStep(step - 1))}
                className="rounded-full px-5 py-2.5 text-sm text-espresso-700 ring-1 ring-champagne-300"
              >
                {t('v3.reserve.back')}
              </button>
              {step < 7 ? (
                <button
                  type="button"
                  disabled={!canNext}
                  onClick={() => setStep(step + 1)}
                  className="rounded-full bg-espresso-700 px-6 py-2.5 text-sm font-medium text-ivory disabled:opacity-40"
                  data-testid="demo-next"
                >
                  {t('v3.reserve.next')}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={submit}
                  className="rounded-full bg-terracotta-500 px-6 py-2.5 text-sm font-semibold text-white"
                  data-testid="demo-confirm"
                >
                  {t('v3.reserve.confirm')}
                </button>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
