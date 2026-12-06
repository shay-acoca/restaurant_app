# Data sources

## Restaurants: OpenStreetMap

- **What:** real restaurants, street-food counters (`amenity=restaurant`, and `amenity=fast_food` for falafel, shawarma, hummus, sabich…), cafés and ice-cream places (for *Plan my evening*). The cities covered are Jerusalem, Tel Aviv-Yafo, Haifa, Herzliya, Netanya, Eilat, Ashdod, Rishon LeZion and Beersheba.
- **How:** `data-pipeline/osm-extract.mjs` queries the Overpass API from GitHub Actions (`.github/workflows/osm-extract.yml`). The raw extract is committed to `data-pipeline/raw/osm-<date>.json`, with one file per city in `raw/cities/`.
- **Licence:** © OpenStreetMap contributors, [ODbL 1.0](https://www.openstreetmap.org/copyright). The attribution is shown in the site footer, on every restaurant page and on the map.
- **Per restaurant:** a link to the OSM object (`node/…` or `way/…`) and the retrieval date. The date is shown on the page under *Sources and verification*.

## Official websites

During the extraction, each declared website receives an HTTP request (`HEAD`, then `GET`). The site links to a website only if it answered. Websites that were declared but did not answer stay in `websiteDeclared` and are not shown as official.

## Photos

| Kind | Source | Licence | On the site |
|---|---|---|---|
| Photo of the place | Wikimedia Commons, through the OSM `wikidata` tag (property P18) | The file's own licence, stored with its author | Credited under the photo, linked to its Commons page |
| Illustration | Unsplash photos, self-hosted as WebP in `frontend/public/images/library` (`data-pipeline/photo-library.mjs`) | [Unsplash License](https://unsplash.com/license) | Badge "Illustration" on cards; note "not taken at this restaurant" on the page |

Illustrations are chosen by cuisine from groups reviewed by eye (`data-pipeline/illustration-groups.mjs`). Portraits and unrelated photos are excluded. No AI-generated image is used.

## What is deliberately not collected

- **Menus and prices:** copyrighted, and they go stale. Each page links to the official website instead.
- **Ratings and reviews:** none are shown. Version 2 displayed made-up "demo scores"; they are gone.
- **E-mail addresses** of restaurants: they are not needed.
- **Google Places:** a paid API whose data cannot be republished. The importer is switched off.

## Derived fields (labelled as such)

- **`priceTier`:** an indicative budget band per person, inferred from the kind of place: street food, café, restaurant, grill or seafood, fine dining. Every page marks it as an estimate (`estimated: true`).
- **`description`:** one factual sentence per language, built only from verified fields (`data-pipeline/describe.mjs`).

## Refreshing the data

1. Run the *OSM extract* workflow. Cached cities are skipped; delete `raw/cities/<city>.json` to fetch a city again.
2. Run `node data-pipeline/build-catalog.mjs data-pipeline/raw/osm-<date>.json`.
3. Run `node data-pipeline/audit-catalog.mjs`. It rewrites `docs/DATA_QUALITY.md`.
