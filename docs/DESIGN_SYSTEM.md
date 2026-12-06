# Design system (V3)

## Palette (`frontend/tailwind.config.js`)

| Token | Hex | Use |
|---|---|---|
| `ink` | #121212 | Hero, booking panel, dark surfaces |
| `ivory` | #F7F4EE | Page background, chips |
| `champagne-400` | #D4BE96 | Main call to action on dark backgrounds, rings |
| `espresso-700` | #392920 | Primary buttons, map pins |
| `olive-600` | #556233 | Selected filters, positive states (accessible accent from V2) |
| `terracotta-500` | #B65D43 | Favourites, booking demo, eyebrows, active pin |

Body text stays `graphite-600/700` on ivory or white (WCAG AA). Champagne is only used on dark surfaces or for large text.

## Type

- **Display:** Playfair Display, for headings and restaurant names.
- **Text:** Inter Variable.
- **Eyebrows:** uppercase, `tracking-[0.25em]`, terracotta.

## Components (`frontend/src/features/discovery/ui.jsx`)

- **`RestaurantCard`:** 4:3 photo with a soft zoom on hover, "Illustration" badge, favourite and compare buttons (animated when pressed), budget band (₪ to ₪₪₪₪₪, marked with *), kosher badge, feature icons, straight-line distance.
- **`KosherBadge`:** kosher / not kosher / to confirm. "Unknown" is never shown as "not kosher".
- **`TierBadge`:** budget band, always with the "estimate" note.
- **`Photo`:** lazy loading, WebP, a gradient placeholder if the file fails.
- **`CatalogGate`:** loading screen; the catalog is bundled, so it shows only briefly.

## Motion

- Framer Motion: cards reveal on scroll, the hero has parallax and staged fade-ins, horizontal rails snap.
- `useReducedMotion` and `motion-reduce:` turn off parallax, zoom and spinners when the visitor asks for less motion.
- No WebGL: depth comes from shadows (`shadow-soft`, `shadow-lift`), blur and a light glass effect on the hero search.

## RTL

- `document.dir` follows the language (Hebrew → `rtl`).
- Layouts use logical properties (`start-`, `end-`, `ms-`, `ps-`); arrows flip with `rtl:rotate-180`.
- Hebrew restaurant names carry `lang="he" dir="rtl"`.
