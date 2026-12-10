# Flavors of Israel

[English](README.md) · **Français** · [עברית](README.he.md)

[![CI](https://github.com/shay-acoca/restaurant_app/actions/workflows/ci.yml/badge.svg)](https://github.com/shay-acoca/restaurant_app/actions/workflows/ci.yml) [![CodeQL](https://github.com/shay-acoca/restaurant_app/actions/workflows/codeql.yml/badge.svg)](https://github.com/shay-acoca/restaurant_app/actions/workflows/codeql.yml)

Un guide de 103 vrais restaurants et 35 cafés dans 9 villes d'Israël, construit à partir de données ouvertes, avec une carte, un assistant en langage courant et un planificateur de soirée.

<a href="https://flavors-of-israel.onrender.com"><img src="docs/screenshot.jpg" alt="Page d'accueil de Flavors of Israel : recherche en langage courant avec Flavors AI" width="100%"></a>

**[Démo en ligne → flavors-of-israel.onrender.com](https://flavors-of-israel.onrender.com)** · site statique, toujours en ligne

## Présentation

Au départ, c'était mon projet de restaurant chez HackerU. Une démo remplie de restaurants inventés ne montre pas grand-chose, alors je l'ai reconstruite autour de vrais lieux. Le catalogue vient maintenant d'OpenStreetMap, chaque lien de site est vérifié, et tout ce qui est estimé est signalé comme une estimation.

## Fonctionnalités principales

- **Recherche et filtres** : ville, cuisine, cacherout, budget, terrasse, accessibilité, etc. Chaque filtre reste dans l'URL.
- **Carte** : Leaflet avec les tuiles OpenStreetMap, regroupement des points, « chercher dans cette zone », et itinéraires dans Google Maps, Waze ou Plans d'Apple.
- **Flavors AI** : un assistant local à base de règles. Il lit une demande comme « dîner pour 4 à Tel-Aviv, casher, 600 ₪ » et indique quels critères chaque suggestion remplit et ce qui reste à confirmer. Aucun modèle de langage.
- **Planifier ma soirée**, un comparateur jusqu'à 4 lieux, et une démo de réservation présentée comme une simulation.
- **Mode invité** : favoris, listes et historique enregistrés dans le navigateur, sans compte. Comptes, rôles et modération passent par l'API.
- Anglais, français et hébreu (de droite à gauche).

## Technologies

<p><img src="https://skillicons.dev/icons?i=js,react,vite,tailwind,nodejs,express,mongodb,jest,vitest,githubactions" alt="JavaScript, React, Vite, Tailwind CSS, Node.js, Express, MongoDB, Jest, Vitest, GitHub Actions" height="40"></p>

| Partie | Technologies |
| --- | --- |
| Web | React 19, Vite, React Router 7, Tailwind CSS, Zustand, i18next, Framer Motion, Leaflet |
| API | Node.js 22, Express 4, Mongoose 9, JWT, bcrypt, Joi, Helmet, express-rate-limit, Cloudinary |
| Données | MongoDB Atlas ; catalogue construit à partir d'OpenStreetMap (ODbL) |
| Tests et hébergement | Jest + Supertest, Vitest, Playwright, GitHub Actions, Render |

## Fonctionnement

1. **Construction des données.** `data-pipeline/osm-extract.mjs` télécharge les restaurants et cafés depuis OpenStreetMap. `build-catalog.mjs` les nettoie, ajoute les cuisines et les villes, et écrit `frontend/src/data/v3/catalog.json`. Une GitHub Action peut lancer toute la chaîne.
2. **Navigation.** Le catalogue est livré avec le site : les pages n'attendent jamais l'API et ne restent jamais vides quand le serveur gratuit dort. `filterRestaurants` et `sortRestaurants` (`features/discovery/search.js`) appliquent les filtres lus dans l'URL.
3. **Question à l'assistant.** `interpret()` (`features/discovery/assistant.js`) transforme la phrase en critères : ville, nombre de personnes, budget, cacherout, occasion. `recommend()` note chaque lieu selon ces critères et renvoie les raisons.
4. **Comptes.** L'inscription et la connexion passent par l'API Express, qui renvoie un JWT. Les restaurants ajoutés par les utilisateurs sont enregistrés dans MongoDB en *attente* jusqu'à la validation d'un administrateur. En mode démo, l'API remet les données de démo à zéro au démarrage, une fois par jour (`lib/demoSeed.js`).

## Architecture

```
frontend/src/
├── data/v3/             le catalogue (généré, versionné)
├── features/discovery/  recherche, carte, assistant, planificateur, démo de réservation
├── pages/, components/  écrans et composants partagés
├── store/               stores Zustand (connexion, favoris)
└── i18n/                anglais, français, hébreu
backend/
├── routes/              auth, utilisateurs, restaurants, plats, recettes, posts, admin, démo
├── controllers/, services/, middleware/
└── models/              schémas Mongoose
data-pipeline/           extraction OpenStreetMap → catalogue
```

## Lancer le projet

```bash
npm run install:all
cp backend/.env.example backend/.env          # MONGODB_URI, JWT_SECRET (32 caractères ou plus), CLIENT_URL
cp frontend/.env.example frontend/.env.local
npm run seed:demo
npm run dev:api     # http://localhost:5000
npm run dev:web     # http://localhost:5173
```

Le site fonctionne aussi sans l'API, avec le catalogue intégré.

## Tests

```bash
cd backend && npm test               # 60 tests de l'API (ceux qui utilisent la base demandent MongoDB ; la CI en démarre une)
cd frontend && npm run test:unit     # 32 tests unitaires
cd frontend && npm run test:e2e      # 23 tests Playwright sur la version de production
```

La CI lance le lint et les trois suites à chaque push, ainsi que CodeQL.

## État du projet

**Application fonctionnelle avec de vraies données ouvertes, en ligne.** J'ai choisi l'approche des données et les fonctionnalités ; des assistants de code IA ont aidé à écrire le code et les tests. Je relis, je déploie et je maintiens l'application.

Limites connues : les budgets sont des estimations par type de lieu, les distances sont à vol d'oiseau, la réservation est une simulation, et les données OpenStreetMap peuvent être incomplètes (les champs manquants sont affichés « à confirmer »). L'application n'affiche ni notes ni avis.

## Démo en ligne

- Site : **https://flavors-of-israel.onrender.com** (site statique, toujours disponible)
- API : https://restaurant-app-wm0p.onrender.com/api/health (le premier appel peut prendre jusqu'à une minute)

© Shay Acoca. Données des restaurants © contributeurs OpenStreetMap (ODbL) ; photos créditées sur chaque page.
