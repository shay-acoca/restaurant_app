# Flavors of Israel

A restaurant and dish guide for Israel: search by city, cuisine and kashrut, open a restaurant with its menu and map, and keep the places you want to try. Built as a full-stack portfolio project with a React single-page app, an Express REST API and MongoDB.

## Live Demo

| | URL | Status |
|---|---|---|
| Web app | https://flavors-of-israel.onrender.com | Render static site (see [Deployment](#deployment)) |
| API | https://restaurant-app-wm0p.onrender.com/api/health | Render free tier: the first request after a pause can take 30–60 s |

Open the app and press **Explore live demo**: you are signed in with a shared demo account in one click. If the API is still waking up, the app opens a clearly labelled offline demo instead.

## Screenshots

Screenshots are generated, not edited, with `npm run screenshots` (Playwright, desktop 1440×900 and mobile 390×844) into [`docs/screenshots/`](docs/screenshots/). They have not been captured yet for this version: the environment used for this round of work blocks the photo CDN (images.unsplash.com), and screenshots without photos would not show the product honestly.

## Project Overview

Finding where to eat in Israel usually means switching between maps, reviews and Instagram, with little help for kashrut or for a specific dish. Flavors of Israel puts restaurants and their signature dishes in one place and lets a visitor narrow them down by city, cuisine, kashrut level and budget.

The project also demonstrates the engineering expected from a junior full-stack developer: a REST API with authentication and authorization, a typed data model, a tested frontend, CI, and a deployment that stays usable on free hosting.

> **Demo data.** Some venues are real Israeli restaurants, others are fictional. Scores, prices, opening hours and menus are illustrative. Phone numbers and websites are not shown because they were not verified. The UI says so on every catalog page.

## Key Features

Implemented and tested:

- **Catalog** of 40 restaurants and 60 dishes in 16 cities, served by the API from MongoDB, with the same data bundled as an offline fallback
- **Search and filters** by city, cuisine, kashrut and budget; filters live in the URL so every view can be shared
- **Recommendations** of close matches outside the current filters (same city, shared cuisines, same kashrut)
- **Restaurant pages** with menu, demo score, kashrut, OpenStreetMap map (loaded on demand) and directions
- **Dish pages** with ingredients, allergens and related dishes
- **Favorites** for restaurants and dishes, persisted in the browser and synced to the API for dish likes
- **Accounts**: register, log in, log out, profile; JWT authentication, roles (user / business / admin)
- **Explore live demo**: one-click session on a shared demo account (explorer or restaurant owner)
- **Personal space** with real figures only (favorites, simulated reservations, owned restaurants with moderation status)
- **Restaurant owner workspace**: submit, edit and delete restaurants, add and remove dishes; new restaurants and their dishes stay private until approved
- **Simulated reservations**, clearly labelled: nothing is sent to a restaurant
- **Three languages**: English, French and Hebrew with right-to-left layout
- **Accessibility**: skip link, keyboard menus, visible focus, WCAG AA contrast, `prefers-reduced-motion`
- **Motion**: two-plane scroll parallax, 3D pointer tilt, perspective transitions; disabled on touch screens and with reduced motion

API only (endpoints exist and are protected, no finished UI yet): admin moderation, recipes, community posts, Google Places import. See [Current Limitations](#current-limitations).

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite 8, React Router 7, Tailwind CSS 3, Zustand 5, i18next, Framer Motion, React Hook Form + Yup, Lucide icons |
| Backend | Node.js 22, Express 4, Mongoose 8, JSON Web Tokens, bcrypt, Joi, Helmet, express-rate-limit, Multer + Cloudinary |
| Database | MongoDB (Atlas in production) |
| Testing | Jest + Supertest, Vitest + Testing Library, Playwright |
| Deployment | Vercel (web), Render (API), GitHub Actions (CI, nightly demo reset) |

## System Architecture

```mermaid
%%{init: {'theme':'base','themeVariables':{'background':'#ffffff','primaryColor':'#ffffff','primaryTextColor':'#111827','primaryBorderColor':'#94A3B8','lineColor':'#64748B','secondaryColor':'#F5F6F8','tertiaryColor':'#ffffff','clusterBkg':'#F5F6F8','clusterBorder':'#CBD5E1','fontFamily':'Inter, Arial, sans-serif'}}}%%
flowchart LR
  user([Visitor]):::actor --> spa
  subgraph Vercel
    spa[React SPA<br/>Vite build]
    data[(Bundled demo dataset<br/>offline fallback)]
  end
  subgraph Render
    api[Express REST API<br/>JWT · Joi · Helmet]
  end
  subgraph Atlas[MongoDB Atlas]
    db[(users · restaurants<br/>dishes · posts · recipes)]
  end
  spa -- "HTTPS /api (JSON)" --> api
  api -- Mongoose --> db
  spa -. "API asleep > 1.5 s" .-> data
  gha[GitHub Actions<br/>nightly seed:demo]:::accent -- seed / reset --> db
  classDef actor fill:#F5F6F8,stroke:#94A3B8,color:#111827
  classDef accent fill:#2457C5,stroke:#2457C5,color:#ffffff
```

More diagrams (authentication, data model, request flow, deployment) are in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Project Structure

```
restaurant_app/
├── backend/
│   ├── app.js                 Express app (middleware, routes, error handler)
│   ├── server.js              Env validation, MongoDB connection, listen
│   ├── config/                Cloudinary client, demo accounts
│   ├── controllers/           Route handlers (users, restaurants, dishes, demo, admin…)
│   ├── middleware/            auth (JWT, roles, ownership), Joi validation, uploads
│   ├── models/                Mongoose schemas
│   ├── routes/                REST routes
│   ├── lib/catalogMapper.js   Demo catalog → Mongoose documents
│   ├── data/demo-catalog.json Generated from frontend/src/data
│   ├── scripts/               seed-demo.js (public demo), seed.js (local only)
│   └── tests/                 unit/, api/ (no DB), db/ (MongoDB)
├── frontend/
│   ├── src/
│   │   ├── pages/             Route components
│   │   ├── components/        Landing, Layout, Restaurants, Dishes, Demo, UI
│   │   ├── services/          axios client, catalog store, restaurant/dish queries
│   │   ├── store/             auth and favorites (Zustand, persisted)
│   │   ├── data/              Demo dataset + image registry
│   │   └── i18n/              EN / FR / HE translations (one chunk per language)
│   ├── e2e/                   Playwright specs
│   └── scripts/               export-catalog, validate-data, capture-screenshots
├── docs/                      Architecture, API, features, testing, interview guide
├── render.yaml                Render blueprint for the API
└── .github/workflows/         CI and nightly demo reset
```

## Installation

Requirements: Node.js 20+ and a MongoDB instance (local, `docker run -p 27017:27017 mongo:7`, or Atlas).

```bash
git clone https://github.com/shay-acoca/restaurant_app.git
cd restaurant_app
npm run install:all

cp backend/.env.example backend/.env           # then fill MONGODB_URI and JWT_SECRET
cp frontend/.env.example frontend/.env.local

npm run seed:demo      # catalog + demo accounts
npm run dev:api        # http://localhost:5000
npm run dev:web        # http://localhost:5173 (proxies /api to the API)
```

The frontend also runs without the API: it falls back to the bundled dataset and to the offline demo.

## Environment Variables

Backend (`backend/.env`):

| Variable | Required | Description |
|---|---|---|
| `MONGODB_URI` | yes | MongoDB connection string |
| `JWT_SECRET` | yes | 32+ random characters |
| `NODE_ENV` | yes | `development`, `production` or `test` |
| `CLIENT_URL` | yes | Allowed frontend origins, comma separated |
| `CORS_ORIGIN_PATTERN` | no | Regex for preview deployments |
| `DEMO_MODE` | no | `true` enables `POST /api/demo/session` |
| `JWT_EXPIRE` | no | Token lifetime, default `7d` |
| `PORT` | no | Default `5000` |
| `CLOUDINARY_*` | no | Image uploads |
| `GOOGLE_PLACES_API_KEY` | no | Admin-only Google Places import |

Frontend (`frontend/.env.local`): `VITE_API_URL` (default `/api`, proxied to the API in development).

Secrets are never committed; the startup log masks secrets and the credentials inside connection strings.

## Demo Mode

- With `DEMO_MODE=true`, the API seeds the demo on its first start and resets it at start-up once a day (`lib/demoSeed.js`; a free Render instance restarts after sleeping). `npm run seed:demo` forces a reset. It loads the catalog and recreates two shared accounts: **Demo Explorer** (user) and **Demo Restaurant Owner** (business, owns two catalog restaurants and one submission waiting for moderation). There is no demo administrator.
- In the owner workspace, catalog restaurants and dishes are read-only for demo accounts; demo owners can create up to 5 restaurants and 20 dishes, which stay private (pending) and are removed at the next reset.
- **Explore live demo** calls `POST /api/demo/session`, which returns a 2-hour token. It is rate limited (20 sessions / 15 min / IP) and only enabled with `DEMO_MODE=true`.
- Demo accounts cannot change their e-mail or password, request a reset or be deleted. Content they create is removed at the next reset.
- If the API does not answer, the app starts an **offline demo**: labelled in the header, never sent to the API, no admin rights. Favorites and simulated reservations still work in the browser.

## API Documentation

Base URL: `/api`. JSON in and out. Protected routes need `Authorization: Bearer <token>`.

| Method | Route | Access | Purpose |
|---|---|---|---|
| GET | `/health` | public | Status, database state, demo mode |
| POST | `/users` | public | Register |
| POST | `/users/login` | public | Log in, returns a JWT |
| POST | `/demo/session` | public (demo mode) | Token for a demo account |
| GET / PUT | `/users/profile` | user | Read / update own name and e-mail |
| GET | `/restaurants` | public | List approved restaurants (`city`, `cuisine`, `kosherLevel`, `q`, `page`, `limit`) |
| GET | `/restaurants/:idOrSlug` | public | Restaurant and its dishes |
| POST | `/restaurants` | business | Submit a restaurant (pending moderation) |
| PUT / DELETE | `/restaurants/:id` | owner or admin | Update / deactivate |
| GET | `/dishes` | public | List dishes (`category`, `restaurantId`, `sort`, pagination) |
| POST / PUT / DELETE | `/dishes/:id` | restaurant owner or admin | Manage dishes |
| POST | `/dishes/:id/like` | user | Toggle like |
| GET | `/admin/stats` | admin | Counts for moderation |

Full reference with payloads and error codes: [docs/API.md](docs/API.md).

## Database

```mermaid
%%{init: {'theme':'base','themeVariables':{'background':'#ffffff','primaryColor':'#ffffff','primaryTextColor':'#111827','primaryBorderColor':'#94A3B8','lineColor':'#64748B','fontFamily':'Inter, Arial, sans-serif'}}}%%
erDiagram
  USER ||--o{ RESTAURANT : owns
  RESTAURANT ||--o{ DISH : serves
  USER }o--o{ DISH : likes
  USER ||--o{ COMMUNITY_POST : writes
  RECIPE_BOOK ||--o{ RECIPE : contains
  USER {
    string email "unique"
    boolean isBusiness
    boolean isAdmin
    boolean isDemo
  }
  RESTAURANT {
    string slug "unique"
    string city
    string kosherLevel
    string status "pending, approved, rejected"
    boolean isDemoData
  }
  DISH {
    string slug "unique"
    ObjectId restaurantId
    number price
    string category
  }
```

## Testing

| Suite | Command | Result (this branch) |
|---|---|---|
| Backend, no database (API surface, validation, auth guards, CORS, env masking, catalog mapping) | `cd backend && SKIP_DB_TESTS=true npm test` | 26 passed |
| Backend, full suite with MongoDB (auth flows, cards, authorization regressions) | `cd backend && npm test` | 46 passed in GitHub Actions (MongoDB 7 service) |
| Frontend unit (auth store, catalog, API client, protected route) | `cd frontend && npm run test:unit` | 21 passed |
| End-to-end (Playwright, production build, API unreachable) | `cd frontend && npm run test:e2e` | 21 passed, 7 skipped (desktop-only width checks), locally and in CI |
| Lint | `npm run lint` | 0 errors, 0 warnings |

Lighthouse, measured locally on the production build (photos blocked by the network, so treat performance as indicative): mobile 82 / 100 / 96 / 100 and desktop 99 / 100 / 96 / 100 for Performance / Accessibility / Best Practices / SEO on the home page. Details and the other pages: [docs/TESTING.md](docs/TESTING.md).

## Technical Challenges

- **The site showed no API data at all.** Services expected arrays, the API returned objects, and every page silently fell back to mock files. Fixed with one catalog store that normalises both sources to a single shape keyed by slug.
- **Free-tier cold starts.** Render sleeps after inactivity. The app races the API against a 1.5 s budget, paints from the bundled dataset, then swaps to live data when the API wakes up.
- **Security holes behind green checkmarks.** Any business account could delete any dish, any user could delete any Cloudinary image, profile updates accepted role fields, and the Atlas password was printed in production logs. Each fix has a regression test.
- **A fake login.** On network errors the frontend signed in any e-mail/password (admin if the e-mail contained "admin"). Replaced by an explicit, rate-limited demo session.

## Engineering Decisions

- **One dataset, two sources.** `frontend/src/data` is the source of truth; `npm run export:catalog` writes the JSON the backend seeds from. Trade-off: the dataset ships in the bundle (code-split, ~23 KB gzip) in exchange for a site that never shows an empty page.
- **Slugs as public ids.** URLs do not depend on MongoDB ids, so offline and live pages share links. Trade-off: slugs must stay unique (enforced by a unique sparse index and a test).
- **Moderation by default.** New restaurants are `pending` until an admin approves them; only approved ones are public.
- **Browser-side favorites.** Favorites work without an account and are synced to the API when possible. Trade-off: they do not follow a user across devices yet.
- **Motion with a budget.** Only GPU transforms, no scroll hijacking, off for touch and reduced motion.

## Deployment

**API (Render).** `render.yaml` describes the service (`rootDir: backend`, `npm ci`, health check `/api/health`). Set `MONGODB_URI`, `CLIENT_URL` (the Vercel URL), `DEMO_MODE=true` and optionally `CORS_ORIGIN_PATTERN`. The demo data is seeded automatically on start.

**Web (Render static site).** Build command `cd frontend && npm ci && npm run build:static`, publish directory `frontend/dist`, env `VITE_API_URL=https://<render-service>.onrender.com/api`. `build:static` writes an `index.html` for every public route (with its own title and description) plus `404.html`, so deep links work without a host rewrite rule. Add the site's URL to the API's `CLIENT_URL`.

**Web (Vercel, alternative).** Root directory `frontend`, framework Vite, same `VITE_API_URL`; `frontend/vercel.json` handles SPA rewrites, caching and security headers. The project was moved off Vercel because the Vercel team hosting it is suspended.

**CI.** `.github/workflows/ci.yml` runs the backend suite against a MongoDB 7 service, then lint, unit tests, data validation, build and Playwright.

## Current Limitations

- Admin console, recipes and community posts: API ready, UI not finished.
- Reservations are simulated in the browser.
- Favorites are stored per browser.
- Some catalog venues are fictional; scores, prices, hours and menus are illustrative.
- Photos are hot-linked from Unsplash at the displayed size; they are not self-hosted yet.
- Screenshots and a Lighthouse run on the deployed site are still to be captured.

## Future Improvements

- Finish the owner and admin interfaces on top of the existing endpoints
- Self-host optimized photos (AVIF/WebP) and add blur placeholders
- Server-side favorites and reservations with e-mail confirmation
- Reduce Framer Motion's footprint with `LazyMotion` to improve mobile performance
- Real reviews with moderation, replacing the illustrative demo scores

## Author

**Shay Acoca**
Full Stack Developer
Jerusalem, Israel

[GitHub](https://github.com/shay-acoca) · [LinkedIn](https://www.linkedin.com/in/shay-acoca-046311302/)
