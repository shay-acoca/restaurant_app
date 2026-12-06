# Interview guide — Flavors of Israel

Plain-language notes to present and defend this project. Every answer points to real files so you can open them during an interview.

## Who did what

Be precise about this; interviewers respect it.

| Period | Work | How |
|---|---|---|
| Jan – May 2026 (45 commits on `final-production-cleanup`) | Express API (users, cards per the HackerU brief, restaurants, dishes, recipes, posts, admin, Google Places import), Mongoose models, React app with i18n (EN/FR/HE), the restaurant and dish dataset | Written by Shay during and after the HackerU Full Stack course. Some commits were made with AI coding assistants (3 are authored "Cascade"). |
| Dec 2026 (branch `improvement/portfolio-2026`) | Audit, security fixes, catalog served from MongoDB, demo mode, redesign, tests, CI, documentation | Done with AI assistance (Claude), one reviewed commit per topic. |

What to say: *"I built the original app during my full-stack course. Later I ran a full audit with an AI assistant, found real bugs and security issues, and fixed them in small commits with tests. I can walk you through each fix."* Then make sure you can.

## Why this project

- I wanted a product with real constraints: two languages written in different directions, kashrut as a first-class filter, and data that looks like a real guide.
- It covers the whole stack an employer expects from a junior: React, a REST API, authentication, authorization, a database, tests, deployment.

## The problem it solves

Choosing a restaurant in Israel means combining maps, reviews and social media, with little support for kashrut or for a specific dish. The app gathers restaurants and signature dishes and filters them by city, cuisine, kashrut and budget.

## Architecture in one minute

- **React SPA on Vercel** → calls **Express API on Render** → **MongoDB Atlas**.
- One dataset feeds both the database (seed script) and an offline fallback bundled in the app.
- On load, the app waits at most 1.5 s for the API; if the free server is asleep it shows the bundled data, then switches to live data when the API answers (`frontend/src/services/catalog.js`).
- Diagrams: `docs/ARCHITECTURE.md`.

## Frontend

- **Routing**: React Router, every page lazy-loaded (`src/App.jsx`).
- **State**: Zustand stores — `authStore` (JWT, demo session), `favoritesStore` (persisted), `useCatalogStore` (catalog + source).
- **Data**: `services/api.js` (axios with interceptors: adds the token, handles 401), `services/catalog.js` (normalisation, selectors).
- **Filters in the URL**: `pages/Restaurants.jsx` reads and writes `useSearchParams`, so `/restaurants?city=Haifa` is shareable.
- **i18n**: i18next, one lazy chunk per language, Hebrew sets `dir="rtl"`; Tailwind logical properties (`ms-`, `start-`) keep layouts mirrored.
- **Motion**: Framer Motion `useScroll`/`useTransform` for parallax, a `TiltCard` for 3D tilt; disabled with `prefers-reduced-motion` and on touch devices (`hooks/useMotionPreference.js`).

## Backend

- `backend/app.js` builds the Express app (Helmet, CORS, rate limit, JSON limit, routes, error handler). `server.js` validates env vars, starts listening, connects to MongoDB.
- Layers: `routes/` → `middleware/` (auth, roles, ownership, Joi) → `controllers/` → `models/`.
- `GET /api/restaurants` filters with escaped regexes, paginates (max 60) and returns only approved restaurants.

## Database

- MongoDB with Mongoose. Main collections: users, restaurants, dishes, communityposts, recipebooks, recipes, cards.
- Restaurants have a unique `slug`; dishes reference `restaurantId`; users store `likedDishes`.
- Indexes on `slug`, `{ isActive, status, city }`, `{ restaurantId, isActive }`.

## Authentication

- Register/login return a JWT signed with `JWT_SECRET` (HS256, 7 days). The frontend stores it with Zustand `persist` and sends `Authorization: Bearer`.
- `middleware/auth.js` verifies the token (HS256 only), loads the user and attaches `req.user`. `isBusiness`, `isAdmin` and `isOwnerOrAdmin(Model)` protect routes.
- Brute force: 20 attempts / 15 min / IP, and an account lock of 15 minutes after 5 failures.
- Demo: `POST /api/demo/session` returns a 2-hour token for a shared demo account; demo accounts cannot change credentials or be deleted.

## Technical problems I hit and how I solved them

1. **The UI never showed API data.** The API returns `{ restaurants: [...] }`, the services checked `Array.isArray(res.data)`, so they always used mock files. I created one catalog store with one normalised shape and slug ids.
2. **Cold starts on Render.** Racing the API against a 1.5 s budget, rendering bundled data, then swapping.
3. **Authorization gaps.** `DELETE /dishes/:id` only checked "is a business account". I added a shared `canManageRestaurant()` check and a regression test.
4. **Mass assignment.** `findByIdAndUpdate(id, req.body)` let users set `isAdmin`. I whitelist fields with a small `pick()` helper.
5. **Fake login.** On network errors the store signed in any credentials. Replaced with an explicit demo session.
6. **Broken deploy.** The lockfile was out of sync after a dependency bump; regenerated it and pinned an ESLint plugin compatible with ESLint 8.
7. **Mobile overflow hidden by CSS.** `body { overflow-x: hidden }` hid a cut-off hero. I wrote a Playwright check that finds clipped text, confirmed it fails on the bug, then fixed the grid with `grid-cols-1` (`minmax(0, 1fr)`).

## How it is secured

Helmet headers, CORS allow-list, rate limits, Joi validation that rejects unknown fields, whitelisted updates, ownership checks, operator keys stripped from request bodies (`middleware/sanitize.js`), a query parser that only produces strings, escaped regexes, capped pagination, bcrypt, no secrets in code or logs, uploads limited to images ≤ 5 MB in a per-user folder.

## How it is deployed

- Web: Vercel builds `frontend/` (`npm ci`, `vite build`), `vercel.json` rewrites all routes to `index.html` and sets cache and security headers.
- API: Render (`render.yaml`), health check `/api/health`, env vars set in the dashboard.
- CI: GitHub Actions runs backend tests against a MongoDB service, then lint, unit tests, build and Playwright. A nightly workflow re-seeds the demo database.

## 20 questions you may get

1. **Why separate `app.js` and `server.js`?**
   So tests can import the Express app without opening a port, connecting to MongoDB or exiting on missing env vars. `server.js` is only the process entry point.

2. **How does JWT authentication work here?**
   Login checks the bcrypt hash, signs `{ _id, isAdmin, isBusiness }` with HS256. Each protected request goes through `auth`, which verifies the signature and expiry, then reloads the user from MongoDB so a deleted user cannot keep using an old token.

3. **Why reload the user on every request instead of trusting the token?**
   Roles can change and users can be deleted. One indexed `findById` is cheap and keeps authorization correct.

4. **Where are tokens stored on the client, and what is the risk?**
   In `localStorage` through Zustand `persist`. Risk: XSS could read it. Mitigations: React escapes output, no `dangerouslySetInnerHTML` on user content, short demo tokens. An httpOnly cookie with CSRF protection would be the next step.

5. **What is mass assignment and how did you prevent it?**
   Passing `req.body` straight to an update lets a client set fields like `isAdmin`. I whitelist allowed fields with `pick()` (`backend/utils/http.js`) and Joi rejects unknown keys.

6. **How do you prevent NoSQL injection?**
   `middleware/sanitize.js` deletes any key starting with `$` (or containing a dot) from request bodies, Express's `simple` query parser cannot build nested objects, query params are read as strings (`queryString()`), and user text used in a regex is escaped. I first tried `mongoose.set('sanitizeFilter', true)`, but CI showed it also broke the server's own `$in` / `$gt` queries (password reset, dashboard), so I moved the protection to the input boundary.

7. **How does authorization differ from authentication here?**
   Authentication = who you are (JWT). Authorization = what you may do: `isBusiness` for creating restaurants, `isOwnerOrAdmin` for editing them, `canManageRestaurant` for dishes.

8. **Why slugs in URLs?**
   They are readable and stable across environments. The offline dataset and MongoDB share them, so a link works whatever source serves the page.

9. **How does the offline fallback work?**
   `useCatalogStore.load()` starts the API requests and a 1.5 s timer. Whichever finishes first decides the first render. If the bundled data was used, the later API response still replaces it.

10. **How do you avoid the frontend and backend data drifting apart?**
    `npm run export:catalog` writes `backend/data/demo-catalog.json` from the frontend data; `seed:demo` loads it; a Jest test validates every entry against the Mongoose schemas.

11. **What does the demo mode protect against?**
    No demo admin, demo accounts cannot change credentials or be deleted, sessions are rate limited and expire after 2 hours, and a nightly job removes what visitors created.

12. **How is the UI tested?**
    Vitest for stores and pure selectors; Playwright on the production build with the API unreachable and photos stubbed, so results are deterministic; responsive checks at six widths.

13. **Why are some backend tests skipped locally?**
    They need MongoDB. Locally they use mongodb-memory-server; in CI a MongoDB service container. `SKIP_DB_TESTS=true` runs only the database-free suites.

14. **How did you handle right-to-left Hebrew?**
    i18next detects the language, a hook sets `<html dir>`, and layouts use logical utilities (`ms-`, `ps-`, `start-`) so they mirror automatically. Arrows flip with `rtl:rotate-180`.

15. **How did you improve performance?**
    Self-hosted Latin-subset fonts (removed a render-blocking stylesheet), one lazy chunk per language (entry chunk 154 KB → 40 KB), code-split dataset, images requested at the displayed width. Mobile Lighthouse is ~80 because of JavaScript on a throttled CPU; `LazyMotion` is my next step.

16. **How do you make animations accessible?**
    Only `transform` and `opacity`, never scroll hijacking, and everything is disabled with `prefers-reduced-motion`; tilt is off on touch screens.

17. **What happens when a business user submits a restaurant?**
    It is created with `status: 'pending'` and a unique slug. It is visible to its owner and admins only, until an admin calls `/admin/restaurants/:id/approve`.

18. **How would you scale the API?**
    It is stateless (JWT), so more instances behind a load balancer work. Add a cache for the catalog (it changes rarely), keep indexes aligned with queries, and move image work to the CDN.

19. **What would you change with more time?**
    Finish the owner and admin UIs on the existing endpoints, httpOnly cookie sessions, server-side favorites, real reviews, self-hosted images, better mobile performance.

20. **What did you learn from the audit?**
    Green status reports are not evidence. A build, a test run and a real request are. I now add a failing test for a bug before I fix it.

## Pitches

### 30 seconds
Flavors of Israel is a restaurant guide for Israel built with React, Node.js, Express and MongoDB. You can filter restaurants by city, cuisine and kashrut, save favorites, and try it in one click with a demo account. It runs in three languages including Hebrew right-to-left, and it is tested end to end with Playwright and in CI.

### 2 minutes
Add: the architecture (SPA on Vercel, API on Render, MongoDB Atlas); the cold-start problem and the fallback that keeps the site instant; the security work — ownership checks, mass-assignment protection, rate limits — each with a regression test; the demo mode designed so a recruiter can explore safely; and the honest limits (owner and admin UIs are API-only for now).

### 5 minutes
1. Problem and users (30 s).
2. Live demo: search, filter in the URL, restaurant page with map, favorite, Explore live demo (1 min 30).
3. Architecture diagram and the catalog flow (1 min).
4. One security fix in code: `dish.controller.js` `canManageRestaurant` and its test (1 min).
5. Testing and CI, Lighthouse numbers and what you would improve (1 min).

## V3 talking points

- **Why OpenStreetMap?** It is the only free, legally reusable source of real restaurants with coordinates, hours and kashrut tags. I wrote an Overpass pipeline that caches each city, because the public servers often return 502. It also checks each website and pulls a Commons photo when the OSM entry links to Wikidata.
- **Honesty in the data model:** unknown is `null`, never a guess. `missing[]` lists the gaps, and `priceTier.estimated = true`. The UI separates "not kosher" from "kosher status to confirm".
- **Flavors AI:** keyword rules in four languages, then a ranking that excludes contradictions (for example, a kosher request against a place listed as not kosher) and lists unknowns. It is explainable and testable (11 unit tests), and `interpret()` could be swapped for an LLM later.
- **Resilience:** the catalog ships with the site, and the free API's cold start never blocks a page. The same JSON feeds the static site, the API and the route shells for SEO.
- **Performance:** the map is code-split (Leaflet loads only on the map view and restaurant pages), photos are WebP at two sizes, and cards load lazily.
- **Accessibility and RTL:** logical CSS properties, reduced-motion support, ARIA on toggles and the booking dialog.
