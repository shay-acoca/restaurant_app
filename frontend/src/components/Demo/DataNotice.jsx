import { Info } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useCatalogStore } from '../../services/catalog';

/** Visible disclosure that catalog content is illustrative demo data. */
export default function DataNotice({ className = '', compact = false }) {
  const { t } = useTranslation();
  const source = useCatalogStore((s) => s.source);

  return (
    <p
      className={`flex items-start gap-2 text-sm leading-relaxed text-graphite-500 ${className}`}
      role="note"
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent-600" aria-hidden="true" />
      <span>
        {compact ? t('data.short') : t('data.notice')}{' '}
        <span className="whitespace-nowrap rounded-full border border-graphite-200 px-2 py-0.5 text-xs font-medium text-graphite-600">
          {source === 'api' ? t('data.sourceApi') : t('data.sourceLocal')}
        </span>
      </span>
    </p>
  );
}
