import { useTranslation } from 'react-i18next';
import { ArrowDown, Github } from 'lucide-react';
import Reveal from '../components/Landing/Reveal';

const Node = ({ title, detail, tone = 'light' }) => (
  <div
    className={`rounded-2xl border p-5 ${
      tone === 'dark'
        ? 'border-graphite-800 bg-graphite-900 text-white'
        : 'border-graphite-200 bg-white text-graphite-900'
    }`}
  >
    <p className="font-display text-xl">{title}</p>
    {detail && (
      <p
        className={`mt-1 text-sm leading-relaxed ${tone === 'dark' ? 'text-graphite-300' : 'text-graphite-500'}`}
      >
        {detail}
      </p>
    )}
  </div>
);

const Arrow = ({ label }) => (
  <div className="flex items-center justify-center gap-2 py-2 text-xs uppercase tracking-wider text-graphite-400">
    <ArrowDown className="h-4 w-4" aria-hidden="true" /> {label}
  </div>
);

/** Recruiter-facing case study. Content mirrors README.md and docs/ARCHITECTURE.md. */
export default function AboutProject() {
  const { t } = useTranslation();
  const list = (key) => t(key, { returnObjects: true }) || [];
  const n = (key) => t(`caseStudy.nodes.${key}`);

  return (
    <div className="min-h-screen bg-cream-50 pb-24 pt-28 md:pt-32">
      <article className="container mx-auto max-w-4xl px-5 md:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-accent-700">
          {t('caseStudy.eyebrow')}
        </p>
        <h1 className="mt-3 font-display text-4xl leading-tight text-graphite-900 md:text-6xl">
          {t('caseStudy.title')}
        </h1>
        <p className="mt-6 text-lg leading-relaxed text-graphite-600">{t('caseStudy.intro')}</p>

        <Reveal as="section" className="mt-16" aria-labelledby="arch">
          <h2 id="arch" className="font-display text-3xl text-graphite-900">
            {t('caseStudy.archTitle')}
          </h2>
          <div className="mt-6 grid gap-0">
            <Node title={n('browser')} />
            <Arrow label="HTTPS" />
            <Node title={n('spa')} detail={n('spaDetail')} />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <Arrow label="REST + JWT" />
                <Node title={n('api')} detail={n('apiDetail')} tone="dark" />
                <Arrow label="Mongoose" />
                <Node title={n('db')} detail={n('dbDetail')} tone="dark" />
              </div>
              <div>
                <Arrow label="fallback" />
                <Node title={n('fallback')} detail={n('fallbackDetail')} />
              </div>
            </div>
          </div>
        </Reveal>

        <Reveal as="section" className="mt-16" aria-labelledby="flow">
          <h2 id="flow" className="font-display text-3xl text-graphite-900">
            {t('caseStudy.flowTitle')}
          </h2>
          <ol className="mt-6 space-y-4">
            {list('caseStudy.flow').map((step, i) => (
              <li key={step} className="flex gap-4">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-graphite-900 text-sm text-white">
                  {i + 1}
                </span>
                <p className="pt-1 leading-relaxed text-graphite-600">{step}</p>
              </li>
            ))}
          </ol>
        </Reveal>

        <Reveal as="section" className="mt-16" aria-labelledby="decisions">
          <h2 id="decisions" className="font-display text-3xl text-graphite-900">
            {t('caseStudy.decisionsTitle')}
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {list('caseStudy.decisions').map(([title, body]) => (
              <div
                key={title}
                className="rounded-2xl border border-graphite-100 bg-white p-6 shadow-soft"
              >
                <h3 className="font-display text-xl text-graphite-900">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-graphite-600">{body}</p>
              </div>
            ))}
          </div>
        </Reveal>

        <div className="mt-16 grid gap-10 md:grid-cols-2">
          {[
            ['qualityTitle', 'quality'],
            ['limitsTitle', 'limits'],
          ].map(([title, key]) => (
            <Reveal as="section" key={key}>
              <h2 className="font-display text-2xl text-graphite-900">{t(`caseStudy.${title}`)}</h2>
              <ul className="mt-4 list-disc space-y-2 ps-5 text-graphite-600 marker:text-accent-600">
                {list(`caseStudy.${key}`).map((item) => (
                  <li key={item} className="leading-relaxed">
                    {item}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>

        <a
          href="https://github.com/shay-acoca/restaurant_app"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-16 inline-flex items-center gap-2 rounded-full bg-graphite-900 px-6 py-3 text-sm font-semibold text-white hover:bg-graphite-800"
        >
          <Github className="h-4 w-4" aria-hidden="true" /> {t('caseStudy.source')}
        </a>
      </article>
    </div>
  );
}
