# Flavors of Israel — Guide d'entretien (pour moi)

À relire avant un entretien. Je dois pouvoir expliquer chaque point avec mes mots ; les fichiers cités me permettent de vérifier dans le code.

## Qui a fait quoi

| Période | Travail | Comment |
|---|---|---|
| Janv. – mai 2026 | API Express (utilisateurs, restaurants, plats, recettes, admin), modèles Mongoose, app React en 3 langues | Écrit par moi pendant et après la formation HackerU |
| Déc. 2026 | Audit et sécurité, puis la V3 : 103 vrais restaurants issus d'OpenStreetMap, carte, Flavors AI, budget, comparateur, démo de réservation, tests, CI, documentation | Avec un assistant IA (Claude), un commit relu par sujet |

Phrase possible : « J'ai construit l'application pendant ma formation. Ensuite, avec un assistant IA, j'ai fait un audit, corrigé les failles avec des tests, puis remplacé les données inventées par de vrais restaurants issus de données ouvertes. »

## Présentation en 30 secondes

« Flavors of Israel est un guide de 103 vrais restaurants dans 9 villes israéliennes, construit à partir d'OpenStreetMap. On peut chercher par ville, cuisine, cacherout et budget, voir les restaurants sur une carte, demander à Flavors AI en langage naturel, comparer des adresses et tester une réservation de démonstration. React côté interface, Express et MongoDB côté serveur, en anglais, français et hébreu avec RTL. »

## Présentation en 2 minutes

Ajouter :
- **Les données** : je n'ai rien inventé. Une information inconnue reste vide (`null`) et la liste `missing[]` dit ce qui manque. Le budget est une estimation indiquée comme telle. L'interface distingue « non casher » de « statut à confirmer ».
- **Flavors AI** : des règles de mots-clés en 4 langues, puis un classement qui exclut les contradictions (une demande casher contre un lieu non casher). C'est explicable et testé (11 tests).
- **La résilience** : le catalogue est livré avec le site, donc la page s'affiche même si l'API gratuite dort.
- **La sécurité** (V2) : contrôle du propriétaire, protection contre l'assignation de masse, limites de débit, chacune avec un test.

## Présentation technique en 5 minutes

1. **Démo** (1 min 30) : recherche, filtres dans l'URL, carte, fiche restaurant, démo de réservation.
2. **Frontend** : React + Vite. Le module V3 est dans `frontend/src/features/discovery/` : `catalog.js` (données), `search.js` (filtres), `assistant.js` (Flavors AI : `interpret()` puis `recommend()`), `geo.js` (distances), `MapView.jsx` (Leaflet avec regroupement des marqueurs).
3. **Backend** : `backend/` (Express). La V3 ajoute `backend/routes/v3.routes.js`, qui sert le même fichier JSON que le site.
4. **Données** : `data-pipeline/` : extraction Overpass (`osm-extract.mjs`) lancée dans GitHub Actions, cache par ville, vérification des sites web, photo Wikimedia Commons quand la fiche OSM pointe vers Wikidata. Résultat : `frontend/src/data/v3/catalog.json`.
5. **Tests et CI** (1 min) : Vitest (`features/discovery/__tests__/discovery.test.js`), tests API avec Jest et Supertest, Playwright (`frontend/e2e/v3.spec.js`) ; test API V3 : `backend/tests/api/v3.test.js`.

## Points clés

- **Communication front ↔ back** : le site n'a pas besoin de l'API pour le catalogue V3. L'API garde les comptes, favoris et anciennes routes.
- **Authentification** : JWT, mots de passe hachés avec bcrypt, rôles vérifiés côté serveur.
- **Erreurs** : si l'API ne répond pas, le site utilise les données embarquées ; les erreurs API ont un format JSON unique.
- **Protection des données** : en-têtes Helmet, liste CORS, validation Joi qui refuse les champs inconnus, suppression des clés `$` (`middleware/sanitize.js`).
- **Déploiement** : site statique Render (`flavors-of-israel`, toujours disponible) ; API sur un service Render gratuit qui s'endort ; MongoDB Atlas M0. `scripts/static-routes.mjs` crée une page HTML par route, donc les liens directs et le référencement fonctionnent. Détails : `docs/DEPLOYMENT.md`.

## Ce que j'ai appris

- Travailler avec des données réelles : les sources, les licences (attribution ODbL), et accepter les trous plutôt que d'inventer.
- Rendre un « assistant » explicable et testable avant de penser à un modèle de langage.
- Écrire un test qui échoue sur le bug avant de le corriger.

## Difficultés

- L'interface n'affichait jamais les données de l'API (mauvais format attendu) : un seul store de catalogue avec une forme normalisée.
- Les serveurs Overpass publics renvoient souvent des erreurs 502 : cache par ville et rotation entre quatre miroirs.
- Les regroupements de marqueurs de la carte étaient invisibles : il manquait la feuille de style de `leaflet.markercluster`.

## Ce que je pourrais améliorer

Des menus et des prix vérifiés auprès des restaurants, des liens de commande officiels quand ils existent, une vraie intégration de réservation, et un modèle de langage derrière `interpret()`.

## Questions probables

**Pourquoi OpenStreetMap ?** C'est une source gratuite et réutilisable légalement, avec coordonnées, horaires et tags de cacherout. Google Places est payant et ses conditions interdisent ce type de réutilisation.

**Les prix sont-ils réels ?** Non : c'est une fourchette indicative, marquée « estimée ». Je ne voulais pas inventer de prix.

**Comment fonctionne Flavors AI ?** `interpret()` transforme la phrase en critères (ville, cacherout, budget, cuisine), puis `recommend()` classe les lieux, exclut les contradictions et dit ce qui est inconnu. Aucun appel à un modèle payant.

**La réservation est-elle réelle ?** Non, c'est une démonstration : aucun restaurant n'est contacté, et c'est écrit dans la fenêtre.

**Qu'est-ce que tu as fait toi ?** L'application d'origine. Pour la V3, j'ai défini les objectifs et les règles d'honnêteté des données, relu le code et vérifié le résultat en ligne.
