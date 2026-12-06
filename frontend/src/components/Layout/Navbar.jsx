import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  ChevronDown,
  Globe,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Store,
  User,
  X,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import DemoLauncher from '../Demo/DemoLauncher';

const LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'fr', label: 'Français' },
  { code: 'he', label: 'עברית' },
];

function useClickOutside(ref, onOutside) {
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) onOutside();
    };
    document.addEventListener('pointerdown', handler);
    return () => document.removeEventListener('pointerdown', handler);
  }, [ref, onOutside]);
}

export default function Navbar() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, user, logout } = useAuthStore();
  const [open, setOpen] = useState(null); // 'lang' | 'user' | 'mobile' | null
  const [scrolled, setScrolled] = useState(false);
  const menusRef = useRef(null);

  useClickOutside(menusRef, () => setOpen((v) => (v === 'mobile' ? v : null)));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setOpen(null), [location.pathname]);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setOpen(null);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const links = [
    { to: '/restaurants', label: t('v3.nav.discover') },
    { to: '/assistant', label: t('v3.nav.assistant') },
    { to: '/plan', label: t('v3.nav.plan') },
    { to: '/compare', label: t('v3.nav.compare') },
    { to: '/my-space', label: t('v3.nav.myspace') },
  ];

  const userLinks = [
    { to: '/user-dashboard', label: t('nav.dashboard'), icon: LayoutDashboard },
    ...(user?.isBusiness ? [{ to: '/my-restaurants', label: t('space.manage'), icon: Store }] : []),
    { to: '/favorites', label: t('nav.favorites'), icon: Heart },
    { to: '/reservations', label: t('reservations.pageTitle'), icon: Calendar },
    { to: '/profile', label: t('nav.profile'), icon: User },
  ];

  const handleLogout = () => {
    logout();
    setOpen(null);
    navigate('/');
  };

  const linkClass = ({ isActive }) =>
    `rounded-full px-3.5 py-2 text-sm font-medium transition ${
      isActive
        ? 'bg-graphite-900 text-white'
        : 'text-graphite-600 hover:bg-cream-100 hover:text-graphite-900'
    }`;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || location.pathname !== '/'
          ? 'border-b border-graphite-100 bg-cream-50/90 backdrop-blur-xl'
          : 'bg-transparent'
      }`}
    >
      <nav
        className="container mx-auto flex h-[4.5rem] items-center justify-between gap-4 px-5 md:px-8"
        aria-label="Main"
      >
        <Link to="/" className="flex items-center gap-2.5" aria-label={t('brand.name')}>
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-graphite-900 font-display text-lg text-cream-50">
            F
          </span>
          <span className="leading-tight">
            <span className="block font-display text-lg text-graphite-900">{t('brand.name')}</span>
            <span className="block text-[0.7rem] uppercase tracking-[0.16em] text-graphite-500">
              {t('brand.tagline')}
            </span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
        </div>

        <div ref={menusRef} className="flex items-center gap-2">
          {/* Language */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setOpen(open === 'lang' ? null : 'lang')}
              aria-expanded={open === 'lang'}
              aria-haspopup="menu"
              aria-label={t('language.select')}
              className="flex h-10 items-center gap-1 rounded-full px-3 text-sm font-medium text-graphite-700 transition hover:bg-cream-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
            >
              <Globe className="h-4 w-4" aria-hidden="true" />
              <span className="uppercase">{i18n.language?.slice(0, 2)}</span>
            </button>
            <AnimatePresence>
              {open === 'lang' && (
                <motion.ul
                  role="menu"
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.15 }}
                  className="absolute end-0 mt-2 w-40 overflow-hidden rounded-xl border border-graphite-100 bg-white py-1 shadow-lift"
                >
                  {LANGUAGES.map((l) => (
                    <li key={l.code} role="none">
                      <button
                        type="button"
                        role="menuitemradio"
                        aria-checked={i18n.language?.startsWith(l.code)}
                        onClick={() => {
                          i18n.changeLanguage(l.code);
                          setOpen(null);
                        }}
                        className="flex w-full items-center justify-between px-4 py-2 text-start text-sm text-graphite-700 hover:bg-cream-100"
                      >
                        {l.label}
                        {i18n.language?.startsWith(l.code) && (
                          <span className="h-1.5 w-1.5 rounded-full bg-accent-600" />
                        )}
                      </button>
                    </li>
                  ))}
                </motion.ul>
              )}
            </AnimatePresence>
          </div>

          {isAuthenticated && user ? (
            <div className="relative hidden md:block">
              <button
                type="button"
                onClick={() => setOpen(open === 'user' ? null : 'user')}
                aria-expanded={open === 'user'}
                aria-haspopup="menu"
                className="flex h-10 items-center gap-2 rounded-full border border-graphite-200 bg-white ps-1 pe-3 text-sm font-medium text-graphite-800 transition hover:border-graphite-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-accent-100 font-semibold text-accent-800">
                  {(user.name || '?').slice(0, 1).toUpperCase()}
                </span>
                <span className="max-w-[9rem] truncate">{user.name}</span>
                {user.isDemo && (
                  <span className="rounded-full bg-accent-600 px-2 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wide text-white">
                    {user.offline ? t('demo.offline') : t('demo.badge')}
                  </span>
                )}
                <ChevronDown className="h-4 w-4 text-graphite-500" aria-hidden="true" />
              </button>
              <AnimatePresence>
                {open === 'user' && (
                  <motion.div
                    role="menu"
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.15 }}
                    className="absolute end-0 mt-2 w-60 overflow-hidden rounded-xl border border-graphite-100 bg-white py-1 shadow-lift"
                  >
                    {userLinks.map(({ to, label, icon: Icon }) => (
                      <Link
                        key={to}
                        to={to}
                        role="menuitem"
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-graphite-700 hover:bg-cream-100"
                      >
                        <Icon className="h-4 w-4 text-graphite-400" aria-hidden="true" /> {label}
                      </Link>
                    ))}
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 border-t border-graphite-100 px-4 py-2.5 text-start text-sm text-graphite-700 hover:bg-cream-100"
                    >
                      <LogOut className="h-4 w-4 text-graphite-400" aria-hidden="true" />{' '}
                      {t('nav.logout')}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <Link
                to="/login"
                className="rounded-full px-4 py-2 text-sm font-medium text-graphite-700 transition hover:bg-cream-100"
              >
                {t('nav.login')}
              </Link>
              <DemoLauncher className="!min-h-10 !px-4 !py-2" />
            </div>
          )}

          <button
            type="button"
            onClick={() => setOpen(open === 'mobile' ? null : 'mobile')}
            aria-expanded={open === 'mobile'}
            aria-controls="mobile-menu"
            aria-label={open === 'mobile' ? t('nav.closeMenu') : t('nav.openMenu')}
            className="flex h-10 w-10 items-center justify-center rounded-full text-graphite-800 hover:bg-cream-100 md:hidden"
          >
            {open === 'mobile' ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open === 'mobile' && (
          <motion.div
            id="mobile-menu"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-b border-graphite-100 bg-cream-50 md:hidden"
          >
            <div className="flex flex-col gap-1 px-5 pb-6 pt-2">
              {links.map((l) => (
                <NavLink key={l.to} to={l.to} className={linkClass}>
                  {l.label}
                </NavLink>
              ))}
              <div className="my-2 border-t border-graphite-100" />
              {isAuthenticated ? (
                <>
                  {userLinks.map(({ to, label }) => (
                    <NavLink key={to} to={to} className={linkClass}>
                      {label}
                    </NavLink>
                  ))}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="rounded-full px-3.5 py-2 text-start text-sm font-medium text-graphite-600 hover:bg-cream-100"
                  >
                    {t('nav.logout')}
                  </button>
                </>
              ) : (
                <div className="flex flex-col gap-2 pt-1">
                  <DemoLauncher className="w-full" />
                  <Link
                    to="/login"
                    className="rounded-full border border-graphite-200 px-4 py-2.5 text-center text-sm font-medium text-graphite-800"
                  >
                    {t('nav.login')}
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
