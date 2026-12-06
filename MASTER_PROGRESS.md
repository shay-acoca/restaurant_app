# MASTER_PROGRESS — Flavors of Israel V3

Branch `feat/v3`; backup of V2 in `backup/v2-2026-12-06`. Production branch: `final-production-cleanup`.

| Phase | Status | Proof |
|---|---|---|
| 1. Audit and backup | Done | Backup branch pushed. V2 audit: invented demo scores, template hours, dishes with prices, Google Places importer |
| 2. Architecture | Done | `src/features/discovery` (pure logic plus pages); `/api/v3` with no database |
| 3. Design system | Done | Palette and components: `docs/DESIGN_SYSTEM.md` |
| 4. 100 real restaurants | Done: 103 | OSM extract of 2026-12-06; `docs/DATA_QUALITY.md` (0 problems found) |
| 5. Catalog, pages, menus | Done (menus are links) | Page with sources; menus and prices not republished, by choice |
| 6. Search, filters, budget, map | Done | Filters kept in the URL, Leaflet with clustering, budget page |
| 7. Flavors AI | Done (rule-based) | 11 unit tests |
| 8. Booking demo, evening planner | Done | E2E `v3.spec.js` |
| 9. Account and admin | Partial | Guest mode done (My space). Admin and owner workspace are V2 (MongoDB); no V3 admin yet |
| 10. Animations | Done | Parallax hero, scroll reveal, rails, reduced-motion support |
| 11. Tests, security, performance | Unit, API and build pass locally; E2E and Lighthouse to run in CI and live | — |
| 12. Documentation | Done | README, DATA_SOURCES, DATA_QUALITY, DESIGN_SYSTEM, DEPLOYMENT, API, TESTING, INTERVIEW_GUIDE, CHANGELOG |
| 13. Render deployment | Waiting for the merge | Static site rebuilds from `final-production-cleanup` |
| 14. Portfolio | To do after the deployment | Captures and the Flavors card |
| 15. Final check | To do | — |

## Commands

- `node data-pipeline/build-catalog.mjs data-pipeline/raw/osm-2026-12-06.json` rebuilds the catalog.
- `node data-pipeline/audit-catalog.mjs` writes the data report.
- `cd frontend && npx vitest --run src/features` runs the V3 unit tests.
- `cd backend && npx jest tests/api` runs the API tests.
