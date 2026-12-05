import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronDown, Info, Loader2, Lock, Pencil, Plus, Trash2 } from 'lucide-react';
import { restaurantAPI, dishAPI } from '../services/api';
import { useAuthStore } from '../store/authStore';
import Toast from '../components/UI/Toast';

const KOSHER = ['None', 'Rabbanout', 'Mehadrin', 'Badatz'];
const PRICES = ['₪', '₪₪', '₪₪₪', '₪₪₪₪'];
const CATEGORIES = [
  'Main Course',
  'Street Food',
  'Starters',
  'Breakfast',
  'Grill',
  'Fish',
  'Vegetarian',
  'Vegan',
  'Dessert',
  'Drink',
];
const EMPTY_RESTAURANT = {
  name: '',
  city: '',
  address: '',
  cuisineType: '',
  kosherLevel: 'None',
  priceRange: '₪₪',
  description: '',
  coverImage: '',
};
const EMPTY_DISH = { title: '', price: '', category: 'Main Course', description: '' };

const STATUS_STYLE = {
  approved: 'bg-accent-50 text-accent-800',
  pending: 'bg-cream-200 text-graphite-700',
  rejected: 'bg-graphite-100 text-graphite-600',
};

const inputClass =
  'mt-1 h-11 w-full rounded-xl border border-graphite-200 bg-white px-3 text-sm text-graphite-900 focus:border-accent-400 focus:outline-none focus:ring-4 focus:ring-accent-100';

/** Mirrors the Joi rules of the API so errors show before the request. */
function validateRestaurant(v, t) {
  const e = {};
  if (v.name.trim().length < 2) e.name = t('owner.errors.min', { count: 2 });
  if (!v.city.trim()) e.city = t('owner.errors.required');
  if (!v.address.trim()) e.address = t('owner.errors.required');
  if (v.description.trim().length < 10) e.description = t('owner.errors.min', { count: 10 });
  if (v.coverImage && !/^https?:\/\/\S+$/.test(v.coverImage)) e.coverImage = t('owner.errors.url');
  return e;
}

function validateDish(v, t) {
  const e = {};
  if (v.title.trim().length < 2) e.title = t('owner.errors.min', { count: 2 });
  if (v.description.trim().length < 10) e.description = t('owner.errors.min', { count: 10 });
  if (v.price === '' || Number(v.price) < 0 || Number.isNaN(Number(v.price)))
    e.price = t('owner.errors.price');
  return e;
}

const compact = (obj) =>
  Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== '' && v !== undefined));

function Field({ label, error, children }) {
  return (
    <label className="block text-sm font-medium text-graphite-700">
      {label}
      {children}
      {error && <span className="mt-1 block text-xs font-normal text-red-700">{error}</span>}
    </label>
  );
}

function RestaurantForm({ initial, onCancel, onSubmit, busy }) {
  const { t } = useTranslation();
  const [values, setValues] = useState({ ...EMPTY_RESTAURANT, ...initial });
  const [errors, setErrors] = useState({});
  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const found = validateRestaurant(values, t);
    setErrors(found);
    if (Object.keys(found).length === 0) onSubmit(compact(values));
  };

  return (
    <form
      onSubmit={submit}
      noValidate
      className="grid gap-4 rounded-2xl border border-graphite-100 bg-white p-5 shadow-soft md:grid-cols-2"
    >
      <Field label={t('owner.fields.name')} error={errors.name}>
        <input className={inputClass} value={values.name} onChange={set('name')} maxLength={100} />
      </Field>
      <Field label={t('owner.fields.city')} error={errors.city}>
        <input className={inputClass} value={values.city} onChange={set('city')} maxLength={60} />
      </Field>
      <Field label={t('owner.fields.address')} error={errors.address}>
        <input
          className={inputClass}
          value={values.address}
          onChange={set('address')}
          maxLength={120}
        />
      </Field>
      <Field label={t('owner.fields.cuisineType')}>
        <input
          className={inputClass}
          value={values.cuisineType}
          onChange={set('cuisineType')}
          maxLength={60}
        />
      </Field>
      <Field label={t('owner.fields.kosherLevel')}>
        <select className={inputClass} value={values.kosherLevel} onChange={set('kosherLevel')}>
          {KOSHER.map((k) => (
            <option key={k} value={k}>
              {k === 'None' ? t('restaurantsList.notKosher') : k}
            </option>
          ))}
        </select>
      </Field>
      <Field label={t('owner.fields.priceRange')}>
        <select className={inputClass} value={values.priceRange} onChange={set('priceRange')}>
          {PRICES.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </select>
      </Field>
      <div className="md:col-span-2">
        <Field label={t('owner.fields.description')} error={errors.description}>
          <textarea
            className={`${inputClass} h-24 py-2`}
            value={values.description}
            onChange={set('description')}
            maxLength={2000}
          />
        </Field>
      </div>
      <div className="md:col-span-2">
        <Field label={t('owner.fields.coverImage')} error={errors.coverImage}>
          <input
            className={inputClass}
            value={values.coverImage}
            onChange={set('coverImage')}
            inputMode="url"
          />
        </Field>
      </div>
      <div className="flex gap-3 md:col-span-2">
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center gap-2 rounded-full bg-graphite-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-graphite-800 disabled:opacity-60"
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {busy ? t('owner.saving') : t('owner.save')}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full px-5 py-2.5 text-sm font-medium text-graphite-700 hover:bg-cream-100"
        >
          {t('owner.cancel')}
        </button>
      </div>
    </form>
  );
}

function DishManager({ restaurant, readOnly, notify }) {
  const { t } = useTranslation();
  const [dishes, setDishes] = useState(null);
  const [values, setValues] = useState(EMPTY_DISH);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const set = (key) => (e) => setValues((v) => ({ ...v, [key]: e.target.value }));

  const load = useCallback(() => {
    dishAPI
      .getAll({ restaurantId: restaurant._id, limit: 60 })
      .then(({ data }) => setDishes(data.dishes || []))
      .catch(() => setDishes([]));
  }, [restaurant._id]);

  useEffect(load, [load]);

  const add = async (e) => {
    e.preventDefault();
    const found = validateDish(values, t);
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      await dishAPI.create({
        ...values,
        price: Number(values.price),
        restaurantId: restaurant._id,
      });
      setValues(EMPTY_DISH);
      notify(t('owner.dishAdded'));
      load();
    } catch (err) {
      notify(err.response?.data?.message || err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (dish) => {
    if (!window.confirm(t('owner.confirmDelete'))) return;
    try {
      await dishAPI.delete(dish._id);
      notify(t('owner.deleted'));
      load();
    } catch (err) {
      notify(err.response?.data?.message || err.message, 'error');
    }
  };

  return (
    <div className="border-t border-graphite-100 p-5">
      <h3 className="text-sm font-semibold uppercase tracking-[0.14em] text-graphite-500">
        {t('owner.dishes')}
      </h3>
      {dishes === null ? (
        <Loader2 className="mt-3 h-5 w-5 animate-spin text-graphite-400" aria-hidden="true" />
      ) : dishes.length === 0 ? (
        <p className="mt-3 text-sm text-graphite-500">{t('owner.noDishes')}</p>
      ) : (
        <ul className="mt-3 divide-y divide-graphite-100">
          {dishes.map((d) => (
            <li key={d._id} className="flex items-center justify-between gap-3 py-2.5">
              <span className="text-sm text-graphite-800">
                {d.title} <span className="text-graphite-500">· ₪{d.price}</span>
              </span>
              {!readOnly && !d.isDemoData && (
                <button
                  type="button"
                  onClick={() => remove(d)}
                  aria-label={`${t('owner.delete')} ${d.title}`}
                  className="rounded-full p-2 text-graphite-500 hover:bg-cream-100 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {!readOnly && (
        <form
          onSubmit={add}
          noValidate
          className="mt-4 grid gap-3 rounded-xl bg-cream-50 p-4 md:grid-cols-[2fr_1fr_1.4fr]"
        >
          <Field label={t('owner.fields.title')} error={errors.title}>
            <input
              className={inputClass}
              value={values.title}
              onChange={set('title')}
              maxLength={100}
            />
          </Field>
          <Field label={t('owner.fields.price')} error={errors.price}>
            <input
              className={inputClass}
              value={values.price}
              onChange={set('price')}
              inputMode="decimal"
            />
          </Field>
          <Field label={t('owner.fields.category')}>
            <select className={inputClass} value={values.category} onChange={set('category')}>
              {CATEGORIES.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Field>
          <div className="md:col-span-3">
            <Field label={t('owner.fields.description')} error={errors.description}>
              <input
                className={inputClass}
                value={values.description}
                onChange={set('description')}
                maxLength={1000}
              />
            </Field>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex w-fit items-center gap-2 rounded-full bg-accent-600 px-4 py-2 text-sm font-semibold text-white hover:bg-accent-700 disabled:opacity-60"
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Plus className="h-4 w-4" aria-hidden="true" />
            )}
            {t('owner.addDish')}
          </button>
        </form>
      )}
    </div>
  );
}

/**
 * Restaurant owner workspace: create, edit, delete restaurants and their dishes.
 * Talks to the real API; it needs a live session (not the offline demo).
 */
export default function OwnerRestaurants() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const startDemo = useAuthStore((s) => s.startDemo);
  const [restaurants, setRestaurants] = useState(null);
  const [editing, setEditing] = useState(null); // 'new' | restaurant id | null
  const [open, setOpen] = useState(null);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const offline = !!user?.offline;

  const notify = (message, type = 'success') => setToast({ show: true, message, type });

  const load = useCallback(() => {
    if (offline) return;
    restaurantAPI
      .getMyRestaurants()
      .then(({ data }) => setRestaurants(data.restaurants || []))
      .catch(() => setRestaurants([]));
  }, [offline]);

  useEffect(load, [load]);

  const save = async (values, restaurant) => {
    setBusy(true);
    try {
      if (restaurant) {
        await restaurantAPI.update(restaurant._id, values);
        notify(t('owner.updated'));
      } else {
        await restaurantAPI.create(values);
        notify(t('owner.created'));
      }
      setEditing(null);
      load();
    } catch (err) {
      notify(err.response?.data?.message || err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  const remove = async (restaurant) => {
    if (!window.confirm(t('owner.confirmDelete'))) return;
    try {
      await restaurantAPI.delete(restaurant._id);
      notify(t('owner.deleted'));
      load();
    } catch (err) {
      notify(err.response?.data?.message || err.message, 'error');
    }
  };

  const retryLive = async () => {
    const result = await startDemo('business');
    if (!result.offline) navigate(0);
    else notify(t('owner.offline'), 'error');
  };

  return (
    <div className="min-h-screen bg-cream-50 pb-24 pt-28 md:pt-32">
      <div className="container mx-auto max-w-5xl px-5 md:px-8">
        <h1 className="font-display text-4xl text-graphite-900 md:text-5xl">{t('owner.title')}</h1>
        <p className="mt-3 max-w-3xl text-graphite-500">{t('owner.subtitle')}</p>

        {user?.isDemo && (
          <p
            role="note"
            className="mt-6 flex items-start gap-3 rounded-2xl border border-accent-200 bg-accent-50 p-4 text-sm text-accent-900"
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {offline ? t('owner.offline') : t('owner.demoNote')}
          </p>
        )}

        {offline ? (
          <button
            type="button"
            onClick={retryLive}
            className="mt-6 rounded-full bg-graphite-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-graphite-800"
          >
            {t('owner.retry')}
          </button>
        ) : (
          <>
            <div className="mt-8">
              {editing === 'new' ? (
                <RestaurantForm
                  busy={busy}
                  onCancel={() => setEditing(null)}
                  onSubmit={(v) => save(v)}
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setEditing('new')}
                  className="inline-flex items-center gap-2 rounded-full bg-accent-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-700"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" /> {t('owner.new')}
                </button>
              )}
            </div>

            {restaurants === null ? (
              <Loader2
                className="mt-10 h-6 w-6 animate-spin text-graphite-400"
                aria-label={t('common.loading')}
              />
            ) : restaurants.length === 0 ? (
              <p className="mt-10 text-graphite-500">{t('owner.empty')}</p>
            ) : (
              <ul className="mt-10 space-y-4">
                {restaurants.map((r) => {
                  const readOnly = !!(user?.isDemo && r.isDemoData);
                  return (
                    <li
                      key={r._id}
                      className="overflow-hidden rounded-2xl border border-graphite-100 bg-white shadow-soft"
                    >
                      {editing === r._id ? (
                        <div className="p-3">
                          <RestaurantForm
                            busy={busy}
                            initial={{
                              name: r.name,
                              city: r.city,
                              address: r.address,
                              cuisineType: r.cuisineType || '',
                              kosherLevel: r.kosherLevel || 'None',
                              priceRange: r.priceRange || '₪₪',
                              description: r.description,
                              coverImage: r.coverImage || '',
                            }}
                            onCancel={() => setEditing(null)}
                            onSubmit={(v) => save(v, r)}
                          />
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center justify-between gap-4 p-5">
                          <div>
                            <p className="font-display text-xl text-graphite-900">{r.name}</p>
                            <p className="mt-1 text-sm text-graphite-500">
                              {r.city} · {r.cuisineType || '—'}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${STATUS_STYLE[r.status] || ''}`}
                            >
                              {t(`space.status.${r.status}`)}
                            </span>
                            {readOnly ? (
                              <span className="inline-flex items-center gap-1 text-xs text-graphite-500">
                                <Lock className="h-3.5 w-3.5" aria-hidden="true" />{' '}
                                {t('owner.readOnly')}
                              </span>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => setEditing(r._id)}
                                  className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm text-graphite-700 hover:bg-cream-100"
                                >
                                  <Pencil className="h-4 w-4" aria-hidden="true" />{' '}
                                  {t('owner.edit')}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => remove(r)}
                                  className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm text-graphite-700 hover:bg-cream-100 hover:text-red-700"
                                >
                                  <Trash2 className="h-4 w-4" aria-hidden="true" />{' '}
                                  {t('owner.delete')}
                                </button>
                              </>
                            )}
                            {r.status === 'approved' && r.slug && (
                              <Link
                                to={`/restaurants/${r.slug}`}
                                className="text-sm font-medium text-accent-700 hover:underline"
                              >
                                {t('owner.view')}
                              </Link>
                            )}
                            <button
                              type="button"
                              onClick={() => setOpen(open === r._id ? null : r._id)}
                              aria-expanded={open === r._id}
                              className="inline-flex items-center gap-1 rounded-full border border-graphite-200 px-3 py-1.5 text-sm text-graphite-800 hover:border-graphite-300"
                            >
                              {t('owner.dishes')}
                              <ChevronDown
                                className={`h-4 w-4 transition ${open === r._id ? 'rotate-180' : ''}`}
                                aria-hidden="true"
                              />
                            </button>
                          </div>
                        </div>
                      )}
                      {open === r._id && (
                        <DishManager restaurant={r} readOnly={readOnly} notify={notify} />
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </>
        )}
      </div>
      <Toast
        message={toast.message}
        type={toast.type}
        isVisible={toast.show}
        onClose={() => setToast((x) => ({ ...x, show: false }))}
      />
    </div>
  );
}
