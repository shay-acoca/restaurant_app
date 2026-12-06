# API reference

Base URL: `https://<render-service>.onrender.com/api` (production) or `http://localhost:5000/api`.
All bodies are JSON. Protected routes require `Authorization: Bearer <JWT>`.

Errors always have the shape `{ "message": "..." }`. Status codes: `400` validation, `401` missing/invalid token, `403` role or ownership, `404` not found, `423` account temporarily locked, `429` rate limited, `500` generic server error (no internal details are returned).

## Health

### `GET /health`
```json
{ "status": "ok", "database": "connected", "demoMode": true, "uptimeSeconds": 512 }
```

## Authentication and users

| Method | Route | Access | Notes |
|---|---|---|---|
| POST | `/users` | public | Register. Body `{ name, email, password (8–128), isBusiness? }`. Unknown fields such as `isAdmin` are rejected (400). |
| POST | `/users/login` | public | Body `{ email, password }` → `{ token, user }`. Rate limited (20 / 15 min / IP). 5 failures lock the account for 15 min (423). |
| POST | `/users/forgot-password` | public | Always 200 (no account enumeration). Returns `resetToken` only outside production; no e-mail is sent yet. |
| POST | `/users/reset-password` | public | Body `{ token, password }`. |
| GET | `/users/profile` | user | Current user with populated favorites. |
| PUT | `/users/profile` | user | Only `name` and `email` are applied. Demo accounts cannot change `email` (403). |
| POST / DELETE | `/users/avatar` | user | Multipart `avatar` (jpeg/png/gif/webp ≤ 5 MB), stored on Cloudinary. |
| GET / POST / DELETE | `/users/favorites` | user | Body `{ type: 'dish' \| 'recipe', itemId }`. |
| GET | `/users/dashboard/stats` | user | Counts for the personal space (business: restaurants, dishes, likes). |
| GET | `/users` | admin | All users (no passwords). |
| GET | `/users/:id` | self or admin | |
| PUT | `/users/:id` | self | `name`, `email` only. |
| PATCH | `/users/:id` | self | Body `{ isBusiness: boolean }`. Not allowed for demo accounts. |
| DELETE | `/users/:id` | self or admin | Not allowed for demo accounts. |

### Example
```bash
curl -X POST $API/users/login -H 'Content-Type: application/json' \
  -d '{"email":"dana@example.com","password":"correct-horse-battery"}'
```
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "user": { "_id": "665f...", "name": "Dana", "email": "dana@example.com", "isBusiness": false, "isAdmin": false }
}
```

## Demo

### `POST /demo/session`
Enabled only when `DEMO_MODE=true`; 20 requests / 15 min / IP.

Body `{ "role": "user" | "business" }` → `{ token, expiresIn: "2h", user: { ..., isDemo: true } }`.
`404` when demo mode is off, `503` when the demo accounts have not been seeded (`npm run seed:demo`).

## Restaurants

| Method | Route | Access | Notes |
|---|---|---|---|
| GET | `/restaurants` | public | Approved and active only. Query: `city`, `cuisine`, `kosherLevel` (`Rabbanout`, `Mehadrin`, `Badatz`, `None`), `q` (name, cuisine, tags, city), `page`, `limit` (≤ 60). Owner e-mails are never included. |
| GET | `/restaurants/my-restaurants` | business | Own restaurants with their moderation `status`. |
| GET | `/restaurants/:idOrSlug` | public | `{ restaurant, dishes }`. Pending restaurants are visible only to their owner and admins. |
| POST | `/restaurants` | business | Created as `pending` (admins: `approved`). A unique slug is generated. |
| PUT | `/restaurants/:id` | owner or admin | Whitelisted fields only: `name, description, address, city, kosherLevel, logo, coverImage, phone, website, cuisineType, priceRange`. |
| DELETE | `/restaurants/:id` | owner or admin | Soft delete; its dishes are deactivated too. |

```bash
curl "$API/restaurants?city=Jerusalem&q=market&limit=3"
```
```json
{
  "restaurants": [{ "_id": "66a...", "slug": "machneyuda-jerusalem", "name": "Machneyuda", "city": "Jerusalem",
                    "cuisineType": "Market Cuisine", "kosherLevel": "None", "priceRange": "₪₪₪₪",
                    "demoRating": { "average": 4.9, "count": 2800 }, "isDemoData": true }],
  "pagination": { "total": 1, "page": 1, "limit": 3, "pages": 1 }
}
```

## Dishes

| Method | Route | Access | Notes |
|---|---|---|---|
| GET | `/dishes` | public | Active dishes of approved restaurants (owners also see their pending ones). Query: `category`, `season`, `region`, `restaurantId`, `sort` (`price`, `-price`, `title`, `createdAt`), `page`, `limit` (≤ 60). |
| GET | `/dishes/:id` | public | |
| POST | `/dishes` | business, owner of `restaurantId` | |
| PUT | `/dishes/:id` | owner of the dish's restaurant or admin | Moving a dish requires owning the target restaurant too. |
| DELETE | `/dishes/:id` | owner of the dish's restaurant or admin | Soft delete. |
| POST | `/dishes/:id/like` | user | Toggle; also updates `user.likedDishes`. |

### Demo accounts
Demo accounts receive `403` when they try to modify catalog content (`isDemoData`), and `429` beyond 5 restaurants or 20 dishes. Everything they create is removed at the next daily reset.

## Moderation (admin)

| Method | Route | Notes |
|---|---|---|
| GET | `/admin/stats` | Users, restaurants (pending), dishes, recipes |
| GET | `/admin/users` | Paginated |
| GET | `/admin/restaurants/pending` | Queue |
| POST | `/admin/restaurants/:id/approve` · `/reject` | |
| GET | `/admin/moderation` | Pending restaurants (post reports not implemented) |

## Other resources (no finished UI yet)

| Prefix | Content |
|---|---|
| `/recipe-books`, `/recipes` | Public read; admin write; like and save |
| `/community-posts` | Public read (trending, by id); authenticated create, update/delete by author or admin, likes, comments |
| `/like/:type/:id` | Generic like toggle for dishes, recipes, recipe books and posts |
| `/upload` | Authenticated image upload to a per-user Cloudinary folder; delete limited to that folder |
| `/cards` | Business cards (HackerU course requirement) |
| `/google-places` | Search (public, rate limited) and admin import; requires `GOOGLE_PLACES_API_KEY` |


## V3 catalog API (no database)

Read-only, served from `frontend/src/data/v3/catalog.json`, so it answers even when MongoDB is unreachable.

| Method | Path | Query | Answer |
|---|---|---|---|
| GET | `/api/v3/meta` | — | Version, date, attribution, cities, cuisines, budget bands |
| GET | `/api/v3/restaurants` | `city`, `cuisine` (comma list), `kosher` (`kosher`/`not-kosher`/`unknown`), `tier` (1-5, comma list), `q`, `page`, `limit` (≤ 100) | `{ total, page, limit, items }` |
| GET | `/api/v3/restaurants/:id` | — | One restaurant, or 404 |

An invalid `kosher` value returns 400. Responses are cached publicly for 5 minutes.
