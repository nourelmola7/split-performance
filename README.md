# Split Performance

Split Performance is a Next.js frontend with a NestJS backend for coaching operations, player plans, payments, subscriptions, leads, and workout/nutrition tracking.

## Runtime

- Frontend: Next.js App Router on Node.js 20.10+
- Backend: NestJS + Prisma on Node.js 20.10+
- Database: PostgreSQL

## Local setup

1. Copy `.env.example` to `.env`.
2. Copy `backend/.env.example` to `backend/.env`.
3. Set `SESSION_SECRET` to a random value with at least 32 characters.
4. Set `BACKEND_API_BASE_URL` to the backend API origin, for example `http://localhost:4000/api/v1`.
5. Set both frontend and backend `DATABASE_URL` values for your PostgreSQL instances.
6. For first-run admin creation, set `BOOTSTRAP_ADMIN_USERS_JSON` in `backend/.env` to a JSON array of admin users, then run `npm run prisma:seed` from `backend/`.

Install dependencies:

```bash
npm ci
cd backend && npm ci
```

Run locally:

```bash
# frontend
npm run dev

# backend
cd backend
npm run start:dev
```

## Verification

Frontend:

```bash
npm run check
```

Backend:

```bash
cd backend
npm run check
```

Backend tests only:

```bash
cd backend
npm run test
```

Backend end-to-end tests:

```bash
cd backend
npm run db:start
npm run test:e2e
```

Frontend full-stack end-to-end tests:

```bash
cd backend
npm run db:start
npm run test:frontend-e2e
```

The frontend full-stack suite builds the production Next.js app, starts it locally, and verifies login, dashboard redirects, signed cookie auth, proxy requests, logout, and rate limiting through the Next server.

## Auth model

- The browser never stores the backend JWT in `localStorage`.
- Login goes through `app/api/auth/login`, which sets signed `HttpOnly` session cookies.
- Backend JWTs are bound to a live `ActivitySession`; logout invalidates the session immediately.
- Dashboard access is enforced server-side in `proxy.ts`.
- Bootstrap admin credentials are supplied by environment variable and are not stored in source.

## Production notes

- Set `NODE_ENV=production` for both apps.
- Configure `BACKEND_API_BASE_URL` to the public backend API URL.
- Configure `CORS_ALLOWED_ORIGINS` in `backend/.env` to the frontend origin.
- Run `npm run build` in the frontend and `npm run build` in `backend/`.
- Use the health endpoint at `GET /api/v1` on the backend for liveness checks.

## CI

GitHub Actions workflow:

- installs frontend and backend dependencies
- runs frontend `lint`, `typecheck`, and `build`
- runs backend `typecheck`, service tests, e2e tests, and `build`
- runs full-stack frontend e2e against the production Next server and a real Postgres-backed backend
