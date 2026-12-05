import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import SectionHeading from './SectionHeading';
import Reveal from './Reveal';
import RestaurantCard from '../Restaurants/RestaurantCard';
import useCatalog from '../../hooks/useCatalog';

export default function RestaurantsSection() {
  const { t } = useTranslation();
  const { restaurants } = useCatalog();
  const top = useMemo(
    () =>
      [...restaurants]
        .sort((a, b) => (b.rating?.average || 0) - (a.rating?.average || 0))
        .slice(0, 6),
    [restaurants]
  );

  return (
    <section className="bg-cream-50 py-20 md:py-28" aria-labelledby="popular-title">
      <div className="container mx-auto px-5 md:px-8">
        <SectionHeading
          id="popular-title"
          eyebrow={t('showcase.popularEyebrow')}
          title={t('showcase.popularTitle')}
          linkTo="/restaurants"
          linkLabel={t('showcase.viewAll')}
        />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {top.map((restaurant, i) => (
            <Reveal key={restaurant.id} delay={(i % 3) * 0.08}>
              <RestaurantCard restaurant={restaurant} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
