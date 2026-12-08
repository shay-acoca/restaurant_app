# Flavors of Israel

[English](README.md) · **Français** · [עברית](README.he.md)

[![CI](https://github.com/shay-acoca/restaurant_app/actions/workflows/ci.yml/badge.svg)](https://github.com/shay-acoca/restaurant_app/actions/workflows/ci.yml) [![CodeQL](https://github.com/shay-acoca/restaurant_app/actions/workflows/codeql.yml/badge.svg)](https://github.com/shay-acoca/restaurant_app/actions/workflows/codeql.yml)

Un guide de 103 vrais restaurants et 35 cafés dans 9 villes d'Israël, construit à partir de données ouvertes, avec une carte, un assistant qui comprend les demandes écrites en langage courant et un planificateur de soirée.

**Démo en ligne :** https://flavors-of-israel.onrender.com (site statique, toujours disponible)
**API :** https://restaurant-app-wm0p.onrender.com/api/health (serveur gratuit : le premier appel peut prendre jusqu'à une minute)

## Pourquoi ce projet

Il a commencé comme mon projet de restaurants chez HackerU. Je l'ai ensuite reconstruit autour de vraies données, parce qu'une démo pleine de restaurants inventés ne montre pas grand-chose. La version 3 utilise les fiches OpenStreetMap, vérifie chaque lien de site web et indique clairement ce qui est estimé.

## Fonctionnalités principales

- **Catalogue et recherche** : ville, cuisine, cacheroute, tranche de budget, terrasse, accessibilité et plus, en anglais, français ou hébreu. Chaque filtre reste dans l'URL.
- **Carte** : Leaflet avec les tuiles OpenStreetMap, regroupement, « chercher dans cette zone », et itinéraires dans Google Maps, Waze ou Apple Plans.
- **Flavors AI** : un assistant local, à base de règles, qui lit une demande (« dîner pour 4 à Tel-Aviv, casher, 600 ₪ ») et indique pour chaque suggestion les critères remplis et ce qui reste à confirmer. Pas de modèle de langage.
- **Planifier ma soirée**, un comparateur de 4 lieux maximum, et une **démo de réservation**, clairement présentée comme une simulation.
- **Mode invité** : favoris, listes et historique dans le navigateur, sans compte. Les comptes, les rôles et la modération passent par l'API.
- Anglais, français et hébreu (de droite à gauche).

## Technologies

| Partie | Technologies |
| --- | --- |
| Web | React 19, Vite, React Router 7, Tailwind CSS, Zustand, i18next, Framer Motion, Leaflet |
| API | Node.js 22, Express 4, Mongoose 8, JWT, bcrypt, Joi, Helmet, express-rate-limit, Cloudinary |
| Données | MongoDB Atlas ; catalogue construit à partir d'OpenStreetMap (ODbL) |
| Tests | Jest + Supertest, Vitest, Playwright |
| Hébergement | Render (site statique + service web), GitHub Actions |

## Fonctionnement

- `frontend/src/data` est la source de vérité du catalogue. Il est livré avec le site : aucune page n'attend l'API ni ne reste vide quand l'API dort.
- `data-pipeline/` reconstruit le catalogue à partir d'un extrait OpenStreetMap (GitHub Action).
- L'API (`backend/`) gère les comptes, les rôles, la modération (un nouveau restaurant reste en attente jusqu'à la validation d'un administrateur) et une session de démo qui se réinitialise toute seule.

## Lancer en local

```bash
npm run install:all
cp backend/.env.example backend/.env          # MONGODB_URI, JWT_SECRET (32 caractères minimum), CLIENT_URL
cp frontend/.env.example frontend/.env.local
npm run seed:demo
npm run dev:api     # http://localhost:5000
npm run dev:web     # http://localhost:5173
```

L'application web fonctionne aussi sans l'API, avec le catalogue intégré.

## Tests

```bash
cd backend && npm test               # API (les tests avec base de données demandent MongoDB ; la CI en lance un)
cd frontend && npm run test:unit
cd frontend && npm run test:e2e      # Playwright sur la version de production
```

La CI lance le lint, les tests unitaires, API et de bout en bout, ainsi que CodeQL.

## Limites connues

- Les budgets sont des estimations selon le type de lieu, et sont indiqués comme tels. L'application n'affiche ni notes ni avis.
- Les distances sont à vol d'oiseau.
- La réservation est une simulation : pour réserver vraiment, utilisez le téléphone ou le site officiel du restaurant.
- Les données OpenStreetMap peuvent être incomplètes. Les champs manquants sont marqués « à confirmer ».

## Ma façon de travailler

J'ai choisi l'approche des données et les fonctionnalités. Des assistants de code IA (Claude) ont aidé à écrire le code et les tests. Je relis, je déploie et je maintiens l'application.

© Shay Acoca. Données des restaurants © contributeurs OpenStreetMap (ODbL) ; crédits photo sur chaque page.
