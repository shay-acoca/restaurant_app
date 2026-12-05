import { useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import SectionHeading from './SectionHeading';
import useCatalog from '../../hooks/useCatalog';
import useRichMotion from '../../hooks/useMotionPreference';
import { localizeValue } from '../../utils/helpers';
import { imageOnError, sizedImage } from '../../data/images.registry';

/**
 * Horizontal, natively scrollable rail of dishes (scroll-snap, keyboard and touch
 * friendly). While the section crosses the viewport the rail drifts sideways a
 * little, giving depth without capturing the scroll.
 */
export default function DishesRail() {
  const { t, i18n } = useTranslation();
  const { dishes } = useCatalog();
  const ref = useRef(null);
  const { parallax } = useRichMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const drift = useTransform(scrollYProgress, [0, 1], [parallax ? 60 : 0, parallax ? -60 : 0]);

  const picks = useMemo(
    () =>
      [...dishes].sort((a, b) => (b.rating?.average || 0) - (a.rating?.average || 0)).slice(0, 10),
    [dishes]
  );

  return (
    <section
      ref={ref}
      className="overflow-hidden bg-graphite-900 py-20 text-white md:py-28"
      aria-labelledby="dishes-title"
    >
      <div className="container mx-auto px-5 md:px-8">
        <div className="[&_h2]:text-white [&_p]:text-graphite-300 [&_a]:text-white">
          <SectionHeading
            id="dishes-title"
            eyebrow={t('showcase.dishesEyebrow')}
            title={t('showcase.dishesTitle')}
            linkTo="/dishes"
            linkLabel={t('showcase.allDishes')}
          />
        </div>
      </div>
      <motion.ul
        style={{ x: drift }}
        className="flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 [scrollbar-width:none] md:px-[max(2rem,calc((100vw-1280px)/2+2rem))]"
      >
        {picks.map((dish) => (
          <li key={dish.id} className="w-[72vw] shrink-0 snap-start sm:w-[320px]">
            <Link to={`/dishes/${dish.id}`} className="group block focus:outline-none">
              <div className="relative aspect-[3/4] overflow-hidden rounded-3xl bg-graphite-800">
                <img
                  src={sizedImage(dish.image, 640)}
                  alt={localizeValue(dish.name, i18n.language)}
                  loading="lazy"
                  decoding="async"
                  onError={imageOnError('dish')}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105 group-focus-visible:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-graphite-950/80 via-graphite-950/10 to-transparent" />
                <div className="absolute inset-x-5 bottom-5">
                  <p className="text-xs uppercase tracking-wider text-accent-200">
                    {dish.category}
                  </p>
                  <p className="mt-1 font-display text-2xl leading-tight">
                    {localizeValue(dish.name, i18n.language)}
                  </p>
                  <p className="mt-2 text-sm text-graphite-200">
                    {dish.restaurant?.name} · {t('showcase.from')} ₪{dish.price}
                  </p>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </motion.ul>
    </section>
  );
}
