# Flavors of Israel

**English** · [Français](README.fr.md) · [עברית](README.he.md)

[![CI](https://github.com/shay-acoca/restaurant_app/actions/workflows/ci.yml/badge.svg)](https://github.com/shay-acoca/restaurant_app/actions/workflows/ci.yml) [![CodeQL](https://github.com/shay-acoca/restaurant_app/actions/workflows/codeql.yml/badge.svg)](https://github.com/shay-acoca/restaurant_app/actions/workflows/codeql.yml)

A guide to 103 real restaurants and 35 cafés in 9 Israeli cities, built from open data, with a map, a plain-language assistant and an evening planner.

**Live demo:** https://flavors-of-israel.onrender.com (static site, always on)
**API:** https://restaurant-app-wm0p.onrender.com/api/health (free server: the first call can take up to a minute)

## Why I built it

It started as my HackerU restaurant project. Later I rebuilt it around real data, because a demo full of invented restaurants doesn't show much. Version 3 uses OpenStreetMap entries, checks every website link, and says clearly what is estimated.

## Main features

- **Catalogue and search**: city, cuisine, kashrut, budget band, terrace, accessibility and more, in English, French or Hebrew. Every filter stays in the URL.
- **Map**: Leaflet with OpenStreetMap tiles, clustering, "search this area", and routes in Google Maps, Waze or Apple Plans.
- **Flavors AI**: a local, rule-based assistant that reads a request ("dinner for 4 in Tel Aviv, kosher, 600 ₪") and says which criteria each suggestion meets and what is still to confirm. No language model.
- **Plan my evening**, a comparator for up to 4 places, and a **booking demo** that is clearly labelled as a simulation.
- **Guest mode**: favourites, lists and history in the browser, with no account. Accounts, roles and moderation run through the API.
- English, French and Hebrew (right to left).

## Stack

| Part | Technologies |
| --- | --- |
| Web | React 19, Vite, React Router 7, Tailwind CSS, Zustand, i18next, Framer Motion, Leaflet |
| API | Node.js 22, Express 4, Mongoose 8, JWT, bcrypt, Joi, Helmet, express-rate-limit, Cloudinary |
| Data | MongoDB Atlas; catalogue built from OpenStreetMap (ODbL) |
| Tests | Jest + Supertest, Vitest, Playwright |
| Hosting | Render (static site + web service), GitHub Actions |

## How it works

- `frontend/src/data` is the source of truth for the catalogue. It ships with the site, so no page waits for the API or stays empty when the API sleeps.
- `data-pipeline/` rebuilds the catalogue from an OpenStreetMap extract (GitHub Action).
- The API (`backend/`) handles accounts, roles, moderation (new restaurants stay pending until an admin approves them) and a demo session that resets itself.

## Run it locally

```bash
npm run install:all
cp backend/.env.example backend/.env          # MONGODB_URI, JWT_SECRET (32+ characters), CLIENT_URL
cp frontend/.env.example frontend/.env.local
npm run seed:demo
npm run dev:api     # http://localhost:5000
npm run dev:web     # http://localhost:5173
```

The web app also runs without the API, on the bundled catalogue.

## Tests

```bash
cd backend && npm test               # API (database tests need MongoDB; CI starts one)
cd frontend && npm run test:unit
cd frontend && npm run test:e2e      # Playwright on the production build
```

CI runs lint, the unit, API and end-to-end suites, and CodeQL.

## Known limitations

- Budgets are estimates by type of place and are labelled as such. The app shows no ratings or reviews.
- Distances are straight lines.
- Booking is a simulation: to book for real, use the restaurant's phone number or official page.
- OpenStreetMap data can be incomplete. Missing fields are shown as "to confirm".

## How I worked

I chose the data approach and the features. AI coding assistants (Claude) helped write the code and the tests. I review, deploy and maintain the app.

© Shay Acoca. Restaurant data © OpenStreetMap contributors (ODbL); photos credited on each page.
