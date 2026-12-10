# Security policy

## Supported version

Only the `final-production-cleanup` branch and the live deployment at https://flavors-of-israel.onrender.com (API: https://restaurant-app-wm0p.onrender.com) are maintained. Older branches and tags do not receive fixes.

## Reporting a vulnerability

Please do not open a public issue. Email **shayacoca20@gmail.com** with `Security: Flavors of Israel` in the subject, the affected page, route or file, the steps to reproduce and the impact you expect. I reply within 7 days, and a confirmed issue is fixed before anything is made public. This is a portfolio project: there is no bug bounty.

## Scope

The React front end, the Express API and the data scripts in this repository.

## Measures in place

- JWT authentication with bcrypt-hashed passwords; role checks for business and admin routes.
- Joi validation, ObjectId validation before queries, rate limits on login, registration and password reset.
- Restaurants submitted by users stay pending until an admin approves them.
- Helmet headers; secrets only in environment variables (see `backend/.env.example`).
- CodeQL and the API tests (against a real MongoDB) run in CI.
