import { NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Home, UtensilsCrossed, MapPin, Heart } from 'lucide-react';

/**
 * App-like fixed bottom navigation for mobile viewports.
 * Hidden on md+ screens (desktop uses the top Navbar).
 * Home, Restaurants, Dishes, Favorites.
 */
const MobileBottomNav = () => {
  const { t } = useTranslation();
  const location = useLocation();

  const items = [
    { to: '/', label: t('nav.home'), icon: Home, exact: true },
    { to: '/restaurants', label: t('nav.restaurants'), icon: MapPin },
    { to: '/dishes', label: t('nav.dishes'), icon: UtensilsCrossed },
    { to: '/favorites', label: t('nav.favorites'), icon: Heart },
  ];

  // Hide bottom nav on auth screens (login/register) to maximize form space.
  const hideOn = ['/login', '/register', '/forgot-password', '/reset-password'];
  if (hideOn.some((p) => location.pathname.startsWith(p))) return null;

  return (
    <nav
      aria-label="Mobile navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-t border-graphite-100 shadow-[0_-4px_20px_rgba(27,27,24,0.08)] pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="grid grid-cols-4">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = item.exact
            ? location.pathname === item.to
            : location.pathname === item.to || location.pathname.startsWith(item.to + '/');
          return (
            <li key={item.to + item.label}>
              <NavLink
                to={item.to}
                className={`flex flex-col items-center justify-center gap-1 py-3 px-1 text-[0.7rem] font-medium tracking-wide transition-colors ${
                  isActive ? 'text-accent-700' : 'text-graphite-500 hover:text-graphite-900'
                }`}
              >
                <Icon
                  className={`w-5 h-5 transition-transform ${isActive ? 'scale-110' : ''}`}
                  aria-hidden="true"
                />
                <span className="truncate max-w-[80px] leading-tight">{item.label}</span>
              </NavLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default MobileBottomNav;
