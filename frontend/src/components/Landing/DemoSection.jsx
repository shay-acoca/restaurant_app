import { useTranslation } from 'react-i18next';
import DemoLauncher from '../Demo/DemoLauncher';
import DataNotice from '../Demo/DataNotice';
import Reveal from './Reveal';

export default function DemoSection() {
  const { t } = useTranslation();
  return (
    <section className="bg-white py-20 md:py-28" aria-labelledby="demo-title">
      <div className="container mx-auto grid grid-cols-1 gap-12 px-5 md:px-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
        <Reveal>
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.18em] text-accent-700">
            {t('demo.badge')}
          </p>
          <h2
            id="demo-title"
            className="font-display text-3xl leading-tight text-graphite-900 md:text-5xl"
          >
            {t('demo.title')}
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-graphite-500">{t('demo.subtitle')}</p>
          <p className="mt-6 text-sm leading-relaxed text-graphite-500">{t('demo.note')}</p>
          <DataNotice className="mt-4" />
        </Reveal>
        <Reveal delay={0.1}>
          <DemoLauncher variant="cards" />
        </Reveal>
      </div>
    </section>
  );
}
