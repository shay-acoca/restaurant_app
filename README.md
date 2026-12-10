# Flavors of Israel

**English** · [Français](README.fr.md) · [עברית](README.he.md)

[![CI](https://github.com/shay-acoca/restaurant_app/actions/workflows/ci.yml/badge.svg)](https://github.com/shay-acoca/restaurant_app/actions/workflows/ci.yml) [![CodeQL](https://github.com/shay-acoca/restaurant_app/actions/workflows/codeql.yml/badge.svg)](https://github.com/shay-acoca/restaurant_app/actions/workflows/codeql.yml)

A guide to 103 real restaurants and 35 cafés in 9 Israeli cities, built from open data, with a map, a plain-language assistant and an evening planner.

<a href="https://flavors-of-israel.onrender.com"><img src="docs/screenshot.jpg" alt="Flavors of Israel home page: search in plain language with Flavors AI" width="100%"></a>

**[Live demo → flavors-of-israel.onrender.com](https://flavors-of-israel.onrender.com)** · static site, always on

## Overview

It began as my HackerU restaurant project. A demo full of invented restaurants does not show much, so I rebuilt it around real places. The catalogue now comes from OpenStreetMap, every website link is checked, and anything estimated is labelled as an estimate.

## Main features

- **Search and filters**: city, cuisine, kashrut, budget band, terrace, accessibility and more. Every filter stays in the URL.
- **Map**: Leaflet with OpenStreetMap tiles, clustering, "search this area", and directions in Google Maps, Waze or Apple Maps.
- **Flavors AI**: a local, rule-based assistant. It reads a request such as "dinner for 4 in Tel Aviv, kosher, 600 ₪" and says which criteria each suggestion meets and what is still to confirm. No language model.
- **Plan my evening**, a comparator for up to 4 places, and a booking demo labelled as a simulation.
- **Guest mode**: favourites, lists and history saved in the browser, no account needed. Accounts, roles and moderation go through the API.
- English, French and Hebrew (right to left).

## Tech stack

<p><img src="https://skillicons.dev/icons?i=js,react,vite,tailwind,nodejs,express,mongodb,jest,vitest,githubactions" alt="JavaScript, React, Vite, Tailwind CSS, Node.js, Express, MongoDB, Jest, Vitest, GitHub Actions" height="40"></p>

| Layer | What is used |
| --- | --- |
| Web | React 19, Vite, React Router 7, Tailwind CSS, Zustand, i18next, Framer Motion, Leaflet |
| API | Node.js 22, Express 4, Mongoose 9, JWT, bcrypt, Joi, Helmet, express-rate-limit, Cloudinary |
| Data | MongoDB Atlas; catalogue built from OpenStreetMap (ODbL) |
| Tests and hosting | Jest + Supertest, Vitest, Playwright, GitHub Actions, Render |

## How it works

1. **Building the data.** `data-pipeline/osm-extract.mjs` downloads restaurants and cafés from OpenStreetMap. `build-catalog.mjs` cleans them, adds cuisine and city labels, and writes `frontend/src/data/v3/catalog.json`. A GitHub Action can run the whole pipeline.
2. **Browsing.** The catalogue ships with the site, so pages never wait for the API and never stay empty when the free server sleeps. `filterRestaurants` and `sortRestaurants` (`features/discovery/search.js`) apply the filters read from the URL.
3. **Asking the assistant.** `interpret()` (`features/discovery/assistant.js`) turns the sentence into criteria: city, party size, budget, kashrut, occasion. `recommend()` scores each place against those criteria and returns the reasons.
4. **Accounts.** Sign-up and login go to the Express API, which returns a JWT. Restaurants added by users are stored in MongoDB as *pending* until an admin approves them. In demo mode, the API re-seeds the demo data at start-up once a day (`lib/demoSeed.js`).

## Architecture

```
frontend/src/
├── data/v3/          the catalogue (generated, committed)
├── features/discovery/  search, map, assistant, evening planner, booking demo
├── pages/, components/  screens and shared UI
├── store/            Zustand stores (sign-in, favourites)
└── i18n/             English, French, Hebrew
backend/
├── routes/           auth, users, restaurants, dishes, recipes, posts, admin, demo
├── controllers/, services/, middleware/
└── models/           Mongoose schemas
data-pipeline/        OpenStreetMap extract → catalogue
```

## Getting started

```bash
npm run install:all
cp backend/.env.example backend/.env          # MONGODB_URI, JWT_SECRET (32+ characters), CLIENT_URL
cp frontend/.env.example frontend/.env.local
npm run seed:demo
npm run dev:api     # http://localhost:5000
npm run dev:web     # http://localhost:5173
```

The web app also runs without the API, on the bundled catalogue.

## Testing

```bash
cd backend && npm test               # 60 API tests (the database tests need MongoDB; CI starts one)
cd frontend && npm run test:unit     # 32 unit tests
cd frontend && npm run test:e2e      # 23 Playwright tests on the production build
```

CI runs lint and the three suites on every push, plus CodeQL.

## Project status

**Working application with real open data, deployed.** I chose the data approach and the features; AI coding assistants helped write the code and the tests. I review, deploy and maintain the app.

Known limits: budgets are estimates by type of place, distances are straight lines, booking is a simulation, and OpenStreetMap data can be incomplete (missing fields are shown as "to confirm"). The app shows no ratings or reviews.

## Live demo

- Site: **https://flavors-of-israel.onrender.com** (static site, always on)
- API: https://restaurant-app-wm0p.onrender.com/api/health (the first call can take up to a minute)

© Shay Acoca. Restaurant data © OpenStreetMap contributors (ODbL); photos credited on each page.
