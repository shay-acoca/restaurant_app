# Architecture

All diagrams use the same palette (white background, graphite text, grey borders, blue `#2457C5` for automation) and reflect the code on this branch.

## 1. Global architecture

```mermaid
%%{init: {'theme':'base','themeVariables':{'background':'#ffffff','primaryColor':'#ffffff','primaryTextColor':'#111827','primaryBorderColor':'#94A3B8','lineColor':'#64748B','secondaryColor':'#F5F6F8','tertiaryColor':'#ffffff','clusterBkg':'#F5F6F8','clusterBorder':'#CBD5E1','fontFamily':'Inter, Arial, sans-serif'}}}%%
flowchart LR
  user([Visitor]) --> spa
  subgraph Vercel[Vercel · static hosting]
    spa[React 19 SPA]
    data[(Bundled demo dataset)]
  end
  subgraph Render[Render · Node 22]
    api[Express REST API]
  end
  subgraph Atlas[MongoDB Atlas]
    db[(MongoDB)]
  end
  cdn[Unsplash CDN<br/>photos]
  osm[OpenStreetMap<br/>embed on demand]
  spa -- "REST /api + JWT" --> api
  api -- Mongoose --> db
  spa -. "fallback when API > 1.5 s" .-> data
  spa --> cdn
  spa -.-> osm
  gha[GitHub Actions]:::accent -- "CI tests · nightly seed:demo" --> db
  classDef accent fill:#2457C5,stroke:#2457C5,color:#ffffff
```

## 2. Frontend ↔ backend

```mermaid
%%{init: {'theme':'base','themeVariables':{'background':'#ffffff','primaryColor':'#ffffff','primaryTextColor':'#111827','primaryBorderColor':'#94A3B8','lineColor':'#64748B','clusterBkg':'#F5F6F8','clusterBorder':'#CBD5E1','fontFamily':'Inter, Arial, sans-serif'}}}%%
flowchart TB
  subgraph Frontend[frontend/src]
    pages[pages/*] --> hooks[hooks/useCatalog]
    pages --> stores
    hooks --> catalog[services/catalog.js<br/>Zustand store]
    subgraph stores[store/]
      auth[authStore<br/>JWT, demo session]
      fav[favoritesStore<br/>persisted]
    end
    catalog --> client[services/api.js<br/>axios + interceptors]
    auth --> client
    fav --> client
  end
  subgraph Backend[backend/]
    app[app.js<br/>helmet · cors · rate limit · json]
    routes[routes/*]
    mw[middleware<br/>auth · optionalAuth · isBusiness · isAdmin<br/>isOwnerOrAdmin · Joi validation]
    ctrl[controllers/*]
    models[models/*]
    app --> routes --> mw --> ctrl --> models
  end
  client -- "HTTPS JSON" --> app
```

## 3. Catalog request flow (cold start)

```mermaid
%%{init: {'theme':'base','themeVariables':{'background':'#ffffff','primaryColor':'#ffffff','primaryTextColor':'#111827','primaryBorderColor':'#94A3B8','lineColor':'#64748B','actorBkg':'#F5F6F8','actorBorder':'#94A3B8','signalColor':'#64748B','noteBkgColor':'#EEF2FB','noteBorderColor':'#2457C5','fontFamily':'Inter, Arial, sans-serif'}}}%%
sequenceDiagram
  participant B as Browser
  participant S as catalog store
  participant A as Express API
  participant M as MongoDB
  B->>S: load() (main.jsx, before first route)
  par API
    S->>A: GET /api/restaurants?limit=60 and /api/dishes?limit=60
    A->>M: find({ isActive: true, status: 'approved' })
  and Budget
    S->>S: wait 1.5 s
  end
  alt API answered first
    A-->>S: { restaurants, dishes }
    S-->>B: render live data (source = api)
  else budget expired (server asleep)
    S->>S: import() bundled dataset chunk
    S-->>B: render offline data (source = local)
    A-->>S: later response
    S-->>B: re-render with live data
  end
```

## 4. Authentication and demo sessions

```mermaid
%%{init: {'theme':'base','themeVariables':{'background':'#ffffff','primaryColor':'#ffffff','primaryTextColor':'#111827','primaryBorderColor':'#94A3B8','lineColor':'#64748B','actorBkg':'#F5F6F8','actorBorder':'#94A3B8','signalColor':'#64748B','noteBkgColor':'#EEF2FB','noteBorderColor':'#2457C5','fontFamily':'Inter, Arial, sans-serif'}}}%%
sequenceDiagram
  participant U as User
  participant F as authStore
  participant A as API
  participant D as MongoDB
  rect rgb(245,246,248)
  note over U,D: Sign in
  U->>F: login(email, password)
  F->>A: POST /api/users/login (rate limited)
  A->>A: Joi validation
  A->>D: findOne({ email }) and bcrypt.compare
  alt valid
    A-->>F: 200 { token (HS256, 7 d), user }
  else wrong password
    A->>D: loginAttempts++ (lock 15 min after 5)
    A-->>F: 401 Invalid credentials
  end
  end
  rect rgb(238,242,251)
  note over U,D: Explore live demo
  U->>F: startDemo('user' | 'business')
  F->>A: POST /api/demo/session (DEMO_MODE, 20 / 15 min / IP)
  alt API reachable
    A->>D: findOne({ email: demo account, isDemo: true })
    A-->>F: 200 { token (2 h), user.isDemo }
  else API asleep
    F->>F: offline session "offline-…" (never sent to the API)
  end
  end
  U->>A: protected request with Authorization: Bearer token
  A->>A: jwt.verify (HS256 only), load user, role and ownership checks
```

## 5. Data model

```mermaid
%%{init: {'theme':'base','themeVariables':{'background':'#ffffff','primaryColor':'#ffffff','primaryTextColor':'#111827','primaryBorderColor':'#94A3B8','lineColor':'#64748B','fontFamily':'Inter, Arial, sans-serif'}}}%%
erDiagram
  USER ||--o{ RESTAURANT : "owns (ownerId)"
  RESTAURANT ||--o{ DISH : "serves (restaurantId)"
  USER }o--o{ DISH : "likes / likedDishes"
  USER ||--o{ COMMUNITY_POST : "writes (userId)"
  USER ||--o{ CARD : "creates (user_id)"
  RECIPE_BOOK ||--o{ RECIPE : "contains (bookId)"
  USER }o--o{ RECIPE : "favoriteRecipes"
  USER {
    string name
    string email "unique"
    string password "bcrypt hash"
    boolean isBusiness
    boolean isAdmin
    boolean isDemo
    number loginAttempts
    date lockUntil
  }
  RESTAURANT {
    string slug "unique, sparse"
    string name
    string city
    string kosherLevel "Rabbanout, Mehadrin, Badatz, None"
    string status "pending, approved, rejected"
    object demoRating
    boolean isDemoData
    boolean isActive
  }
  DISH {
    string slug "unique, sparse"
    string title
    number price
    string category
    string[] allergens
    boolean isActive
  }
  COMMUNITY_POST {
    string title
    array comments
    ObjectId[] likes
    number views
  }
```

Indexes: `restaurants { slug } unique sparse`, `{ isActive, status, city }`, `{ googlePlaceId } unique sparse`; `dishes { slug } unique sparse`, `{ restaurantId, isActive }`; `communityposts { userId, createdAt }`, `{ tags }`.

## 6. User journey

```mermaid
%%{init: {'theme':'base','themeVariables':{'background':'#ffffff','primaryColor':'#ffffff','primaryTextColor':'#111827','primaryBorderColor':'#94A3B8','lineColor':'#64748B','fontFamily':'Inter, Arial, sans-serif'}}}%%
flowchart LR
  home[Home<br/>search · cities] --> list[Restaurants<br/>filters in URL]
  home --> demo[Explore live demo]:::accent
  list --> detail[Restaurant<br/>menu · map]
  detail --> dish[Dish]
  detail --> fav[Save to favorites]
  dish --> fav
  detail --> book[Simulated reservation]
  demo --> space[Personal space]
  fav --> space
  book --> space
  classDef accent fill:#2457C5,stroke:#2457C5,color:#ffffff
```

## 7. Deployment

```mermaid
%%{init: {'theme':'base','themeVariables':{'background':'#ffffff','primaryColor':'#ffffff','primaryTextColor':'#111827','primaryBorderColor':'#94A3B8','lineColor':'#64748B','clusterBkg':'#F5F6F8','clusterBorder':'#CBD5E1','fontFamily':'Inter, Arial, sans-serif'}}}%%
flowchart LR
  dev[git push] --> gh[GitHub]
  gh --> ci[GitHub Actions CI<br/>Jest + MongoDB service<br/>lint · Vitest · build · Playwright]:::accent
  gh -- "frontend/ root" --> vercel[Vercel build<br/>npm ci · vite build]
  gh -- "render.yaml, backend/ root" --> render[Render web service<br/>npm ci · npm start<br/>health: /api/health]
  cron[Nightly 03:17 UTC]:::accent --> reset[seed:demo<br/>DEMO_MONGODB_URI secret] --> atlas[(MongoDB Atlas)]
  render --> atlas
  classDef accent fill:#2457C5,stroke:#2457C5,color:#ffffff
```

## Security model

| Concern | Implementation |
|---|---|
| Passwords | bcrypt (10 rounds), never returned (`toJSON` strips hash, reset token, lockout fields) |
| Tokens | JWT HS256, verified with an explicit algorithm list; demo tokens expire after 2 h |
| Brute force | 20 credential requests / 15 min / IP; account lock 15 min after 5 failures |
| Authorization | Roles (`isBusiness`, `isAdmin`) and ownership checks on every write (restaurants, dishes, posts, comments, uploads) |
| Mass assignment | Whitelisted fields (`pick`) on profile, restaurant, dish and post updates; Joi rejects unknown fields |
| NoSQL injection | `$`-prefixed and dotted keys stripped from bodies and params (`middleware/sanitize.js`), `simple` query parser (strings only), regex input escaped |
| Abuse | Global rate limit, pagination capped (≤ 60), JSON body ≤ 100 KB, uploads ≤ 5 MB images only |
| Headers / CORS | Helmet; explicit origin list plus optional regex; `x-powered-by` disabled |
| Secrets | Env only; startup log masks secrets and connection-string credentials |
| Demo | No demo admin; demo accounts cannot change credentials or be deleted; nightly reset |
