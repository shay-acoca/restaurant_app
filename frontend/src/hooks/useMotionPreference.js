import { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * true when rich motion (parallax, 3D tilt) should run: the user has not asked
 * for reduced motion and the device has a fine pointer (not a phone/tablet).
 */
export default function useRichMotion() {
  const reduced = useReducedMotion();
  const [finePointer, setFinePointer] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const update = () => setFinePointer(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  return { reduced: !!reduced, tilt: !reduced && finePointer, parallax: !reduced };
}
