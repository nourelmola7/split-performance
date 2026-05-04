# Production Deployment Runbook

This project deploys as two Node.js services plus PostgreSQL:

- Frontend: Next.js, port `3000`
- Backend: NestJS API, port `4000`, global prefix `/api/v1`
- Database: PostgreSQL

## Required Secrets

Frontend:

```bash
NODE_ENV=production
BACKEND_API_BASE_URL=https://api.example.com/api/v1
SESSION_SECRET=<random value, at least 32 characters>
AUTH_SESSION_MAX_AGE_SECONDS=28800
```

Backend:

```bash
NODE_ENV=production
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DB?schema=public
PORT=4000
JWT_SECRET=<random value, at least 32 characters>
JWT_EXPIRES_IN=1d
CORS_ALLOWED_ORIGINS=https://app.example.com
AUTH_RATE_LIMIT_MAX=5
AUTH_RATE_LIMIT_WINDOW_MS=60000
LEAD_RATE_LIMIT_MAX=5
LEAD_RATE_LIMIT_WINDOW_MS=300000
TRUST_PROXY=1
```

Use `TRUST_PROXY=1` only when the backend runs behind a trusted reverse proxy or platform load balancer that sets forwarded headers.

## Preflight

Run from the repository root:

```bash
npm ci
npm --prefix backend ci
npm run check
npm --prefix backend run check
npm --prefix backend run test:e2e
npm --prefix backend run test:frontend-e2e
```

The e2e commands require `backend/.env` to point at a reachable PostgreSQL database. The tests create isolated schemas and drop them afterward.

## Database Release

Run migrations against production before starting the new backend:

```bash
npm --prefix backend ci
npm --prefix backend run prisma:generate
npm --prefix backend exec prisma migrate deploy
```

Create the initial admin once:

```bash
BOOTSTRAP_ADMIN_USERS_JSON='[{"name":"Initial Admin","username":"admin","password":"replace-with-a-strong-launch-password"}]' npm --prefix backend run prisma:seed
```

After the admin exists, remove `BOOTSTRAP_ADMIN_USERS_JSON` from production secrets.

## Build And Start

Backend:

```bash
npm --prefix backend ci
npm --prefix backend run prisma:generate
npm --prefix backend run build
npm --prefix backend run start:prod
```

Frontend:

```bash
npm ci
npm run build
npm run start
```

## Docker

Build images:

```bash
docker build -t split-performance-frontend .
docker build -t split-performance-backend ./backend
```

Run containers with the environment variables listed above. Do not bake `.env` files into images.

## Health Checks

Backend liveness and database health:

```bash
curl https://api.example.com/api/v1/health
```

Expected response includes:

```json
{"data":{"database":"ok","status":"ok"}}
```

Frontend smoke checks:

- `GET /`
- `GET /auth/login`
- unauthenticated `GET /dashboard/admin` redirects to `/auth/login?next=%2Fdashboard%2Fadmin`
- login sets `HttpOnly` cookies and redirects users to their role dashboard

## Launch Checklist

- PostgreSQL has automated backups and point-in-time recovery enabled.
- Production secrets are stored in the hosting platform secret manager.
- Backend and frontend run with HTTPS-only public URLs.
- `CORS_ALLOWED_ORIGINS` exactly matches the frontend origin.
- `BACKEND_API_BASE_URL` points to the public backend `/api/v1` URL.
- Admin bootstrap credentials are removed after first seed.
- CI is required before deployment.
- Logs and health checks are connected to monitoring.
