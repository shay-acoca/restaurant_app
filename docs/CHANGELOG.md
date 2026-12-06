# Changelog

## 3.0.0 — 2026-12-06

- Catalog rebuilt from OpenStreetMap: 103 real restaurants in 9 cities and 35 cafés, each with a dated source and a website that answered when checked. The invented fields are removed: demo scores, template opening hours, dish prices.
- New pages: home with Flavors AI search, restaurants with filters, map and URL state, restaurant page with sources, Flavors AI, budget, Plan my evening, comparator, My space.
- Booking demo in 7 steps, with change and cancellation (simulation only).
- Leaflet map with clustering, geolocation and route links.
- Photos self-hosted as WebP. Illustrations are labelled; Commons photos are credited.
- V3 palette: ink, ivory, champagne, espresso, olive, terracotta. Motion respects reduced-motion settings.
- API: `/api/v3/meta`, `/api/v3/restaurants`, `/api/v3/restaurants/:id` (no database).
- Google Places importer removed (paid API). V2 dish pages redirect to restaurants.
- Tests: Vitest (discovery), Jest (V3 API), Playwright (V3 journeys). Data audit script and report.

## [Unreleased] — branch `improvement/portfolio-2026` (December 2026)

Work done with AI assistance (Claude), reviewed commit by commit. See `INTERVIEW_GUIDE.md` for what to be able to explain.

### Fixed
- Frontend could not install (`npm ci` out of sync, ESLint peer conflict): the 2026-05-17 Vercel deployment failed on this
- Backend tests could not start (ESM `export` in a CommonJS file, env validation calling `process.exit`)
- MongoDB password printed in Render logs at every boot
- Any business account could delete any dish; any user could delete any Cloudinary image
- Mass assignment on profile and post updates (roles, lockout counters, likes, views)
- Comment deletion always failed (Mongoose 7+ removed `Subdocument#remove`)
- Business dashboard crashed on plain-text addresses and returned hard-coded ratings
- Fake login: any credentials signed in when the API was unreachable (admin if the e-mail contained "admin")
- The UI never displayed API data (response shape mismatch)
- Every dish page showed "not found" (array indexed with a string id)
- Restaurants sharing a photo were hidden from the list
- `?lng=he` ignored (detector id is case-sensitive)
- Hero text cut off on 390 px screens
- Account lockout of 24 h after 3 attempts (could lock anyone out)

### Security
- Ownership checks on every write, whitelisted update fields, operator keys stripped from request input, capped pagination, sort whitelist
- Rate limits on credential endpoints and demo sessions; JWT pinned to HS256
- Public endpoints no longer expose e-mails
- `backend/.env.render` (a real Google Places key) removed; the key must still be revoked because it stays in Git history
- Production dependencies: 9 vulnerabilities (2 critical) → 1 moderate

### Added
- Restaurant owner workspace (`/my-restaurants`): create, edit, delete restaurants; add and remove dishes
- Automatic demo seed at API start-up and daily reset (no stored database credentials needed)
- Demo guards: catalog read-only for demo accounts, creation limits; dishes of unapproved restaurants are private
- MongoDB-backed catalog (40 restaurants, 60 dishes) seeded from the frontend dataset; slugs; search and filters on the API
- Moderation flow: new restaurants are pending until approved
- Explore live demo: `POST /api/demo/session`, shared demo accounts, nightly reset workflow, offline demo fallback
- Favorites store (no account needed), personal space with real figures, OpenStreetMap on restaurant pages
- Editorial redesign (cream / graphite / olive), parallax and 3D tilt with reduced-motion support
- EN / FR / HE copy for all new UI
- GitHub Actions CI; Playwright E2E suite; backend regression tests
- Documentation: README, architecture, API, features, testing, interview guide

### Changed
- `app.js` / `server.js` split; `/api/health`
- Self-hosted Latin-subset fonts; one translation chunk per language; Unsplash images at display size
- Reservations labelled as simulated; demo data disclosed on every catalog page
- Case-study page rewritten to match the code

### Removed
- 15 generated status reports at the repository root (several claimed "production ready" while the build and tests failed)
- Dead components and mock data with invented statistics and testimonials, fake newsletter form, generic social links

## Before December 2026
History before this branch (45 commits, January–May 2026) is on `final-production-cleanup`.
