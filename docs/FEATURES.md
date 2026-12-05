# Features

Status legend: **Done** = implemented and covered by tests; **API only** = endpoints exist and are tested, no finished UI; **Planned**.

| Area | Feature | Status | Where |
|---|---|---|---|
| Discovery | Catalog of 40 restaurants / 60 dishes in 16 cities | Done | `services/catalog.js`, `backend/data/demo-catalog.json` |
| | Hero search (restaurants, dishes, cities) | Done | `components/Landing/HeroLanding.jsx` |
| | Explore by city with preview | Done | `components/Landing/CitiesSection.jsx` |
| | Filters: city, cuisine, kashrut, budget, text — stored in the URL | Done | `pages/Restaurants.jsx` |
| | Recommendations outside the current filters | Done | `recommendRestaurants()` in `services/catalog.js` |
| | Dish categories, dish list and filters | Done | `pages/Dishes.jsx` |
| | Restaurant page: menu, kashrut, demo score, OpenStreetMap, directions | Done | `pages/RestaurantDetail.jsx` |
| | Dish page: ingredients, allergens, related dishes | Done | `pages/DishDetail.jsx` |
| Offline | Bundled dataset when the API is asleep, live swap when it wakes | Done | `useCatalogStore.load()` |
| Accounts | Register, log in, log out, profile | Done | `store/authStore.js`, `/api/users` |
| | Roles user / business / admin, ownership checks | Done (API) | `middleware/auth.js` |
| | Password reset by e-mail | API only (token returned in non-production, no e-mail sent) | `user.controller.js` |
| Demo | Explore live demo (explorer, restaurant owner) | Done | `components/Demo/DemoLauncher.jsx`, `/api/demo/session` |
| | Offline demo session, labelled | Done | `startDemo()` |
| | Automatic seed and daily reset of demo data | Done | `lib/demoSeed.js` (`ensureDemoData` at start-up) |
| Personal | Favorites (restaurants, dishes), no account needed | Done | `store/favoritesStore.js` |
| | Personal space with real figures and owned restaurants | Done | `pages/UserDashboard.jsx` |
| | Reservations | Simulated in the browser, labelled | `components/Reservations/ReservationModal.jsx` |
| Business | Submit / edit / delete restaurants, add / remove dishes | Done | `pages/OwnerRestaurants.jsx`, `/api/restaurants`, `/api/dishes` |
| | Unapproved restaurants and their dishes stay private | Done | `visibleRestaurantFilter()` in `dish.controller.js` |
| | Demo guards: catalog read-only, 5 restaurants / 20 dishes | Done | `config/demoLimits.js` |
| Admin | Moderation queue, approve / reject | API only | `/api/admin` |
| Community | Posts, comments, likes | API only | `/api/community-posts` |
| Recipes | Recipe books and recipes | API only | `/api/recipe-books`, `/api/recipes` |
| i18n | English, French, Hebrew (RTL), per-language chunks | Done | `src/i18n` |
| Accessibility | Skip link, landmarks, keyboard menus, AA contrast, reduced motion | Done | Lighthouse a11y 100 on 5 pages |
| Motion | Scroll parallax, 3D tilt, perspective transitions, reveal on scroll | Done | `HeroLanding`, `TiltCard`, `Reveal`, `CitiesSection` |
