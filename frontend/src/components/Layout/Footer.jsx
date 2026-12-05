import { Link } from 'react-router-dom';
import { Github, Linkedin } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import DataNotice from '../Demo/DataNotice';

const Footer = () => {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  const columns = [
    {
      title: t('footer.explore'),
      links: [
        { to: '/restaurants', label: t('nav.restaurants') },
        { to: '/dishes', label: t('nav.dishes') },
        { to: '/about-project', label: t('nav.aboutProject') },
        { to: '/contact', label: t('nav.contact') },
      ],
    },
    {
      title: t('footer.account'),
      links: [
        { to: '/login', label: t('auth.login') },
        { to: '/register', label: t('auth.register') },
        { to: '/privacy', label: t('footer.links.privacy') },
        { to: '/terms', label: t('footer.links.terms') },
      ],
    },
  ];

  return (
    <footer className="border-t border-graphite-100 bg-cream-100 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-0">
      <div className="container mx-auto grid gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr] md:px-8">
        <div className="max-w-md">
          <p className="font-display text-2xl text-graphite-900">{t('brand.name')}</p>
          <p className="mt-3 leading-relaxed text-graphite-600">{t('footer.description')}</p>
          <DataNotice className="mt-5" />
        </div>
        {columns.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-graphite-500">
              {col.title}
            </p>
            <ul className="mt-4 space-y-2.5">
              {col.links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="text-graphite-700 transition hover:text-accent-700">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-graphite-200/70">
        <div className="container mx-auto flex flex-col items-start justify-between gap-3 px-5 py-6 text-sm text-graphite-500 md:flex-row md:items-center md:px-8">
          <p>
            © {year} {t('brand.name')} · Portfolio project by Shay Acoca, Full Stack Developer,
            Jerusalem
          </p>
          <div className="flex items-center gap-2">
            <a
              href="https://github.com/shay-acoca/restaurant_app"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Source code on GitHub"
              className="flex h-9 w-9 items-center justify-center rounded-full text-graphite-600 transition hover:bg-white hover:text-graphite-900"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href="https://www.linkedin.com/in/shay-acoca-046311302/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Shay Acoca on LinkedIn"
              className="flex h-9 w-9 items-center justify-center rounded-full text-graphite-600 transition hover:bg-white hover:text-graphite-900"
            >
              <Linkedin className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
