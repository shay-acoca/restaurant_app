# Testing

Every number below comes from a real run on branch `improvement/portfolio-2026` (2026-12-04, Node 22, Ubuntu 24.04 sandbox). Nothing marked "not run" was run.

## Summary

| Suite | Tool | Command | Result |
|---|---|---|---|
| Backend without database | Jest + Supertest | `cd backend && SKIP_DB_TESTS=true npm test` | **26 passed** (4 suites) |
| Backend with MongoDB | Jest + Supertest | `cd backend && npm test` (uses `MONGODB_TEST_URI` or mongodb-memory-server) | **46 passed** in GitHub Actions against `mongo:7` ([run 47421490536](https://github.com/shay-acoca/restaurant_app/actions/runs/47421490536)), including the 20 database tests. Not run locally: the sandbox could not obtain a MongoDB binary. |
| Frontend unit | Vitest + Testing Library | `cd frontend && npm run test:unit` | **21 passed** (4 files) |
| End-to-end | Playwright (Chrome) | `cd frontend && npm run test:e2e` | **21 passed, 7 skipped** locally and in CI (width checks run in the desktop project only) |
| Lint | ESLint + Prettier | `cd frontend && npm run lint` | 0 errors, 0 warnings |
| Data | custom script | `cd frontend && npm run validate:data` | 0 errors, 15 warnings (menu coverage: some restaurants have no dishes) |
| Build | Vite 8 | `cd frontend && npm run build` | OK |
| Dependencies | npm audit | `cd backend && npm audit --omit=dev` | 1 moderate (qs `stringify` with comma arrays, code path not used) |

## What is covered

**Backend, no database** (`tests/unit`, `tests/api`)
- `GET /api/health`, JSON 404, generic 5xx body
- Validation before any database access (bad e-mail, short password, unknown fields such as `isAdmin` rejected)
- Every protected route answers 401 without a token; a forged `alg: none` token is rejected
- Demo endpoint disabled unless `DEMO_MODE=true`
- CORS: configured origin allowed, other origins refused; Helmet headers present
- Env validator: secrets and connection-string credentials masked; placeholders and short secrets flagged
- Demo catalog: all 40 restaurants and 60 dishes pass Mongoose validation, slugs unique, every dish has a restaurant
- Helpers: whitelist (`pick`), pagination clamping, sort whitelist, string-only query params

**Backend with MongoDB** (`tests/db`, CI)
- Register, duplicate e-mail, login, wrong password, profile read/update, `isBusiness` toggle
- Business cards CRUD with role and ownership rules
- Regressions: a business user cannot delete another owner's dish; profile updates ignore `isAdmin`/`isBusiness`/`loginAttempts`; public list hides pending restaurants and e-mails; comment deletion works; demo sessions only in demo mode and demo accounts cannot change e-mail; no password hash in responses

**Frontend unit**
- Auth store: login, API error message, **no session when the API is unreachable** (regression), API demo session, offline demo session, cold-start tolerance in `checkAuth`, logout
- Catalog: slug ids for both sources, no unverified contact fields, API dishes linked by slug, filters, recommendations exclude current results, city summaries, offline fallback
- API client interceptors, protected route

**End-to-end** (production build, photos and fonts stubbed, API unreachable)
- Hero search → filtered restaurants
- URL-driven city filter and clearing
- Restaurant and dish pages by slug, legacy `/restaurants/rest_001`
- Favorites without an account, persisted across reloads
- Demo data disclosure present
- Explore live demo → labelled offline session, never admin
- Login with made-up credentials fails when the API is down
- No clipped text or controls at **375, 390, 768, 1024, 1440, 1920 px** on 6 routes (the check was verified to fail on the hero overflow bug before the fix)
- `?lng=he` sets `dir="rtl"`

## Lighthouse

Local production build (`vite preview`), Lighthouse 12, default throttling. **Limitation:** the sandbox blocks images.unsplash.com and has no API, so photos and API calls fail. Performance therefore ignores image weight, and Best Practices loses points for those console errors. Re-measure on the deployed site.

| Page | Preset | Before (last deployed commit `d9594da`) | After (this branch) |
|---|---|---|---|
| `/` | mobile | 84 / 92 / 96 / 92 · LCP 3.4 s · TBT 170 ms | 82 / 100 / 96 / 100 · LCP 3.8 s · TBT 120 ms |
| `/` | desktop | 98 / 96 / 96 / 92 · LCP 0.8 s | 99 / 100 / 96 / 100 · LCP 0.9 s |
| `/restaurants` | mobile | not measured | 83 / 100 / 96 / 100 · LCP 3.7 s |
| `/restaurants/machneyuda-jerusalem` | mobile | not measured | 79 / 100 / 96 / 100 · LCP 4.0 s |
| `/dishes` | mobile | not measured | 75 / 100 / 96 / 100 · TBT 350 ms |
| `/login` | mobile | not measured | 80 / 100 / 96 / 100 · LCP 3.9 s |

Scores are Performance / Accessibility / Best Practices / SEO. CLS is 0 everywhere.

Reading the numbers honestly:
- Accessibility and SEO reached 100 on every measured page.
- Mobile performance did not reach the 90 target. The cost is JavaScript on a throttled CPU (React + Framer Motion) and a three-step chunk waterfall before the first paint. Next steps: `LazyMotion`, preloading the active language chunk, a static app shell.
- Image weight is not visible here. The previous version requested 2940 px Unsplash originals; this branch requests the displayed size in AVIF/WebP with `srcset`, which should matter most on the real site.

## Not tested yet

- MongoDB suites locally (they run in CI). The first CI run caught a flaw in the test setup itself (parallel files sharing one database); fixed in `tests/db/setup.js`.
- Cloudinary uploads (needs credentials)
- Google Places import (needs an API key and billing)
- Lighthouse on the deployed site, with photos
- Screen-reader walkthrough (only automated checks so far)


## V3

- **Unit** (`frontend/src/features/discovery/__tests__/discovery.test.js`, Vitest): Flavors AI on French, English and Hebrew requests, per-person budget, "not kosher" requests; exclusion and "to confirm" flags; filters, text search and sorting; distances, route links, fictitious slots, evening plan.
- **API** (`backend/tests/api/v3.test.js`, Jest + Supertest, no database): meta; dated OSM source and coordinates on every entry, no rating; filters; 400 and 404 responses.
- **End to end** (`frontend/e2e/v3.spec.js`, Playwright, no backend): home search to Flavors AI, filters kept in the URL, restaurant page with its source, full booking demo then *My space*, comparison capped at 4, evening plan. Runs on desktop and mobile.
- **Data** (`node data-pipeline/audit-catalog.mjs`): duplicates, coordinates inside the city, dated sources, photo files present, completeness. Report in `docs/DATA_QUALITY.md`.
