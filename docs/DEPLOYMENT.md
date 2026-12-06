# Deployment (0 ₪ a month)

| Part | Render service | Plan | Build | Start / publish |
|---|---|---|---|---|
| Web app | `flavors-of-israel` (static site, fitwell workspace) | Free, always on | `cd frontend && npm ci && npm run build:static` | `frontend/dist` |
| API | `restaurant_app` (web service) | Free; sleeps after 15 min | `npm ci` (root `backend`) | `npm start`; health check `/api/health` |
| Database | MongoDB Atlas M0 | Free, 512 MB | — | `MONGODB_URI` |

- **Auto-deploy:** on, from branch `final-production-cleanup`.
- **SPA routes:** `scripts/static-routes.mjs` writes `dist/<route>/index.html` for every page, all 138 catalog places included, each with its own title and description. It also writes `404.html`, `sitemap.xml` and `robots.txt`. No rewrite rule needed.
- **The V3 catalog needs no database:** the web app bundles it, and the API serves it from the same file (`/api/v3/*`).
- **No paid service, no paid API:**
  - map tiles come from OpenStreetMap, with attribution and light use, as its tile policy asks;
  - photos are self-hosted;
  - Google Places is removed.
- **Data refresh:** see [DATA_SOURCES.md](DATA_SOURCES.md). The Overpass extraction runs in GitHub Actions, not on Render.
