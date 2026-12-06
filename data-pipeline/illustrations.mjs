// Illustration photos (Unsplash License), self-hosted in
// frontend/public/images/library. Grouped by what they show; a restaurant
// without its own freely licensed photo gets one from its cuisine group,
// always labelled as an illustration.
import { ILLUSTRATION_GROUPS } from './illustration-groups.mjs';

const hash = (s) => [...String(s)].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);

export function pickIllustration(cuisines, seed) {
  const group = cuisines.map((c) => ILLUSTRATION_GROUPS[c]).find((g) => g?.length) || ILLUSTRATION_GROUPS.default;
  const id = group[hash(seed) % group.length];
  return {
    src: `/images/library/${id}.webp`,
    srcSmall: `/images/library/${id}-sm.webp`,
    credit: 'Unsplash',
    license: 'Unsplash License',
    licenseUrl: 'https://unsplash.com/license',
    page: `https://images.unsplash.com/${id}`,
  };
}
