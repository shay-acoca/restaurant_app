import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import SectionHeading from './SectionHeading';
import Reveal from './Reveal';
import useCatalog from '../../hooks/useCatalog';
import { localizeValue } from '../../utils/helpers';
import { sizedImage } from '../../data/images.registry';

export default function CategoriesSection() {
  const { t, i18n } = useTranslation();
  const { dishes } = useCatalog();

  const categories = useMemo(() => {
    const map = new Map();
    for (const d of dishes) {
      const entry = map.get(d.category) || { category: d.category, count: 0, image: d.image };
      entry.count += 1;
      map.set(d.category, entry);
    }
    return [...map.values()].sort((a, b) => b.count - a.count).slice(0, 8);
  }, [dishes]);

  return (
    <section className="bg-cream-50 py-20 md:py-28" aria-labelledby="categories-title">
      <div className="container mx-auto px-5 md:px-8">
        <SectionHeading
          id="categories-title"
          eyebrow={t('showcase.categoriesEyebrow')}
          title={t('showcase.categoriesTitle')}
        />
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {categories.map((c, i) => (
            <Reveal as="li" key={c.category} delay={(i % 4) * 0.06}>
              <Link
                to={`/dishes?category=${encodeURIComponent(c.category)}`}
                className="group flex items-center gap-4 rounded-2xl border border-graphite-100 bg-white p-3 pe-4 shadow-soft transition hover:-translate-y-0.5 hover:border-accent-200 hover:shadow-lift"
              >
                <img
                  src={sizedImage(c.image, 160)}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="h-14 w-14 shrink-0 rounded-xl object-cover"
                />
                <span>
                  <span className="block font-medium text-graphite-900">
                    {localizeValue(c.category, i18n.language)}
                  </span>
                  <span className="text-sm text-graphite-500">
                    {t('showcase.dishesCount', { count: c.count })}
                  </span>
                </span>
              </Link>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
