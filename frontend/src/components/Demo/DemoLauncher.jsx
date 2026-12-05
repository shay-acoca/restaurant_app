import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Compass, Store, Loader2, ArrowRight } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

const ROLES = [
  {
    role: 'user',
    icon: Compass,
    labelKey: 'demo.explorer',
    hintKey: 'demo.explorerHint',
    to: '/user-dashboard',
  },
  {
    role: 'business',
    icon: Store,
    labelKey: 'demo.owner',
    hintKey: 'demo.ownerHint',
    to: '/user-dashboard',
  },
];

/**
 * "Explore live demo" entry points.
 * variant="button": one primary button (explorer role).
 * variant="cards": one card per role, with what each role can try.
 */
export default function DemoLauncher({ variant = 'button', className = '', onStarted }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const startDemo = useAuthStore((s) => s.startDemo);
  const [pending, setPending] = useState(null);

  const launch = async ({ role, to }) => {
    setPending(role);
    const result = await startDemo(role);
    setPending(null);
    onStarted?.(result);
    navigate(`${to}?demo=${result.offline ? 'offline' : 'live'}`);
  };

  if (variant === 'button') {
    return (
      <button
        type="button"
        onClick={() => launch(ROLES[0])}
        disabled={!!pending}
        className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-accent-600 px-6 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-accent-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2 disabled:opacity-70 ${className}`}
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
        {pending ? t('demo.starting') : t('demo.cta')}
        {!pending && <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />}
      </button>
    );
  }

  return (
    <div className={`grid gap-4 sm:grid-cols-2 ${className}`}>
      {ROLES.map((r) => {
        const Icon = r.icon;
        return (
          <button
            key={r.role}
            type="button"
            onClick={() => launch(r)}
            disabled={!!pending}
            className="group flex h-full flex-col items-start gap-3 rounded-2xl border border-graphite-200 bg-white p-6 text-start shadow-soft transition hover:-translate-y-0.5 hover:border-accent-300 hover:shadow-lift focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 disabled:opacity-70"
          >
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-50 text-accent-700">
              {pending === r.role ? (
                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
              ) : (
                <Icon className="h-5 w-5" aria-hidden="true" />
              )}
            </span>
            <span className="font-display text-xl text-graphite-900">{t(r.labelKey)}</span>
            <span className="text-sm leading-relaxed text-graphite-500">{t(r.hintKey)}</span>
            <span className="mt-auto inline-flex items-center gap-1 text-sm font-semibold text-accent-700">
              {t('demo.cta')}
              <ArrowRight
                className="h-4 w-4 transition group-hover:translate-x-0.5 rtl:rotate-180"
                aria-hidden="true"
              />
            </span>
          </button>
        );
      })}
    </div>
  );
}
