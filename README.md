# roterdorn.de

Monorepo for the media review platform **roterdorn.de** — books, movies, music, games and events. The website itself is in German.

**Stack:** Next.js 16 · Strapi v5 · PostgreSQL 16 · TypeScript · Docker

---

## Table of Contents

- [Architecture](#architecture)
- [Prerequisites](#prerequisites)
- [Setup](#setup)
- [Environment Variables](#environment-variables)
- [Project Structure](#project-structure)
- [Development](#development)
- [Testing](#testing)
- [API & Caching](#api--caching)
- [Documentation](#documentation)

---

## Architecture

```
Browser
  │
  ▼
Next.js 16 (port 3000)          — App Router, Server Components, ISR
  │  Server Components           → fetch data directly from Strapi (internal)
  │  API Routes (/api/*)         → proxy with auth, rate limiting, validation
  │
  ▼
Strapi v5 (port 1337)           — Headless CMS, REST API, admin panel
  │
  ▼
PostgreSQL 16 (port 5432)       — Persistent data storage
```

The browser **never talks to Strapi directly**. All write operations (login, comments) go through Next.js API routes, which encapsulate authentication, rate limiting and validation.

---

## Prerequisites

Only **Docker Desktop** is required. Node.js and PostgreSQL do not need to be installed locally.

---

## Setup

### 1. Clone the repository

```bash
git clone https://github.com/mittokHD/roterdorn.git
cd roterdorn
```

### 2. Create environment variables

```bash
cp .env.example .env
```

Fill in all required fields in `.env` — see [Environment Variables](#environment-variables).

### 3. Start the project

```bash
docker compose up --build
```

The first start builds all images and installs dependencies (about 3–5 minutes).

| Service | URL |
|---|---|
| Frontend | http://localhost:3000 |
| Strapi Admin | http://localhost:1337/admin |
| Strapi REST API | http://localhost:1337/api |

### 4. Set up Strapi (once)

After the first start, in the admin panel:

1. Create an admin account at http://localhost:1337/admin
2. **Settings → API Tokens** → create a read-only token → add it to `.env` as `STRAPI_API_TOKEN`
3. **Settings → API Tokens** → create a full-access token → add it to `.env` as `STRAPI_WRITE_TOKEN`
4. **Settings → Webhooks** → create a webhook:
   - URL: `http://frontend:3000/api/revalidate`
   - Header: `x-webhook-secret: <REVALIDATION_SECRET from .env>`
   - Events: `entry.publish`, `entry.unpublish`

### 5. Stop the project

```bash
docker compose down          # Stop containers (data is kept)
docker compose down -v       # Delete containers + volumes (reset database)
```

---

## Environment Variables

All variables are set in a single `.env` file in the root directory and passed to the containers by Docker Compose.

### Database

| Variable | Description | Example |
|---|---|---|
| `DATABASE_NAME` | Name of the PostgreSQL database | `roterdorn` |
| `DATABASE_USERNAME` | Database user | `postgres` |
| `DATABASE_PASSWORD` | Database password | `secure_password` |

### Strapi (Backend)

| Variable | Description | Generate with |
|---|---|---|
| `APP_KEYS` | Session keys (comma-separated) | `openssl rand -base64 32` (4×) |
| `API_TOKEN_SALT` | Salt for API token generation | `openssl rand -base64 32` |
| `ADMIN_JWT_SECRET` | JWT secret for the admin panel | `openssl rand -base64 32` |
| `JWT_SECRET` | JWT secret for Users-Permissions | `openssl rand -base64 32` |
| `TRANSFER_TOKEN_SALT` | Salt for transfer tokens | `openssl rand -base64 32` |
| `ENCRYPTION_KEY` | Encryption key | `openssl rand -base64 32` |

### Frontend

| Variable | Description | Value (local) |
|---|---|---|
| `NEXT_PUBLIC_STRAPI_URL` | Public Strapi URL (browser) | `http://localhost:1337` |
| `STRAPI_INTERNAL_URL` | Docker-internal Strapi URL (server) | `http://roterdorn-strapi:1337` |
| `STRAPI_API_TOKEN` | Read-only API token (from Strapi admin) | — |
| `STRAPI_WRITE_TOKEN` | Write API token for comments | — |
| `REVALIDATION_SECRET` | Webhook secret for cache invalidation | `openssl rand -hex 32` |
| `NEXT_PUBLIC_SITE_URL` | Public site URL (SEO) | `http://localhost:3000` |

---

## Project Structure

```
roterdorn/
├── docker-compose.yml                  Orchestration of all services
├── .env                                Environment variables (not in Git)
│
├── backend/                            Strapi v5 (headless CMS)
│   ├── config/
│   │   ├── database.ts                 PostgreSQL connection
│   │   ├── server.ts                   Host, port, app keys
│   │   ├── admin.ts                    Admin panel configuration
│   │   └── middlewares.ts              CORS, security headers
│   ├── src/
│   │   ├── api/
│   │   │   ├── rezension/              Content type: Rezension (review, + Dynamic Zone)
│   │   │   ├── kommentar/              Content type: Kommentar (comment)
│   │   │   │   └── content-types/kommentar/lifecycles.ts  Email on approval
│   │   │   ├── autor/                  Content type: Autor (author)
│   │   │   └── genre/                  Content type: Genre
│   │   └── components/details/         Dynamic Zone schemas (book, movie, game, music, event)
│   ├── ARCHITECTURE.md                 Backend documentation
│   └── Dockerfile.dev
│
├── frontend/                           Next.js 16 (App Router)
│   ├── app/
│   │   ├── (main)/                     Public pages with shared layout
│   │   │   ├── page.tsx                Home page
│   │   │   ├── [type]/page.tsx         Category page (book, movie, …)
│   │   │   ├── [type]/[slug]/page.tsx  Review detail page
│   │   │   ├── suche/page.tsx          Full-text search
│   │   │   ├── login/ & registrieren/  Authentication
│   │   │   └── profil/page.tsx         User profile & comment history
│   │   └── api/
│   │       ├── auth/                   Login, register, me, logout
│   │       ├── comments/               Submit comment (auth + rate limit)
│   │       ├── profile/comments/       Fetch user comments
│   │       ├── search/                 Search proxy
│   │       └── revalidate/             ISR webhook endpoint
│   ├── components/
│   │   ├── layout/                     Header, Footer, Navigation, MobileMenu
│   │   ├── reviews/                    ReviewCard, FilterBar, DetailSection, SimilarReviews
│   │   ├── comments/                   CommentSection, CommentForm, CommentGate
│   │   └── ui/                         RatingBadge, TypeBadge, EmptyState, Icons, …
│   ├── contexts/                       AuthContext, ThemeContext
│   ├── hooks/
│   │   ├── useFormSubmit.ts            Generic form hook (login, register, …)
│   │   └── useCommentSubmit.ts         Specialized comment hook
│   ├── lib/
│   │   ├── strapi.ts                   Strapi API client (query builder, ISR tags)
│   │   ├── types.ts                    TypeScript interfaces (Strapi wrappers, content types)
│   │   ├── config.ts                   Environment variables (single source of truth)
│   │   ├── constants.ts                TYPE_META, NAV_ITEMS (single source of truth)
│   │   ├── schemas.ts                  Validation schemas (parseComment, parseLogin, …)
│   │   ├── sanitize.ts                 HTML sanitizer for dangerouslySetInnerHTML
│   │   ├── rateLimit.ts                In-memory rate limiter (IP-based)
│   │   ├── logger.ts                   Central error logger (Sentry-ready)
│   │   └── utils.ts                    Helper functions (formatDate, readingTime, buildReviewJsonLd)
│   ├── e2e/                            Playwright E2E tests
│   │   ├── auth.spec.ts                Login, register, rate limit
│   │   └── comments.spec.ts            Comment flow, SEO, navigation
│   ├── __tests__/                      Vitest unit tests
│   │   ├── utils.test.ts               formatDate, readingTime
│   │   ├── useFormSubmit.test.ts       Hook state transitions
│   │   └── schemas.test.ts             Validation logic
│   ├── ARCHITECTURE.md                 Frontend documentation
│   └── Dockerfile.dev
│
└── migration/                          Legacy data migration tooling (one-off)
```

---

## Development

### Start individual services

```bash
docker compose up postgres strapi    # Backend stack only
docker compose up frontend           # Frontend only (requires a running Strapi)
```

### Watch logs

```bash
docker compose logs -f frontend      # Stream frontend logs
docker compose logs -f strapi        # Stream Strapi logs
```

### Database shell

```bash
docker compose exec postgres psql -U postgres -d roterdorn
```

### Changing Strapi content types

Make schema changes through the Strapi admin panel. Strapi generates the migration files automatically and restarts in `develop` mode.

---

## Testing

> **Prerequisite:** install the packages locally (outside Docker, for test development).
>
> ```bash
> cd frontend
> npm install
> npm install -D vitest @vitejs/plugin-react @testing-library/react @testing-library/jest-dom jsdom
> npm install -D @playwright/test && npx playwright install chromium
> ```

### Unit tests (Vitest)

Test utilities, hooks and validation schemas in isolation — no browser or server.

```bash
cd frontend

npm test              # Watch mode (during development)
npm run test:run      # Single run (for CI/CD)
npm run coverage      # With coverage report
```

**Current test coverage:**

| File | Content | Tests |
|---|---|---|
| `__tests__/utils.test.ts` | `formatDate`, `readingTime` | 7 |
| `__tests__/useFormSubmit.test.ts` | All status transitions | 6 |
| `__tests__/schemas.test.ts` | `parseComment`, `parseLogin`, `parseRegister` | 10 |

### E2E tests (Playwright)

Test real user flows in the browser against the running dev server.

```bash
# Dev server must be running (separate terminal or Docker)
cd frontend

npx playwright test             # All tests, headless
npx playwright test --ui        # Visual test explorer (recommended)
npx playwright test --headed    # With visible browser (for debugging)
npx playwright test e2e/auth.spec.ts   # Single file
```

Configure the E2E test user (in `frontend/.env.test.local`):

```bash
E2E_USER_EMAIL=test@roterdorn.de
E2E_USER_PASSWORD=yourTestPassword
```

---

## API & Caching

### ISR — Incremental Static Regeneration

Pages are statically generated and invalidated via **cache tags**:

```
Strapi publish event
  → Webhook POST /api/revalidate
  → revalidateTag("rezensionen")
  → Next request rebuilds the page
```

Manual invalidation (e.g. after a bulk import):

```bash
curl -X POST http://localhost:3000/api/revalidate \
  -H "Content-Type: application/json" \
  -d '{"secret":"<REVALIDATION_SECRET>"}'
```

### Security layers

| Layer | Measure |
|---|---|
| Auth | httpOnly cookie (no JS access to the JWT) |
| Rate limiting | `/api/comments` 5/min · `/api/auth/login` 10/min · `/api/auth/register` 3/min |
| Validation | `lib/schemas.ts` — type-safe input validation on all write routes |
| XSS | `lib/sanitize.ts` — HTML sanitizer before `dangerouslySetInnerHTML` |
| Spam | Honeypot field in the comment form |
| CORS | Strapi only allows the configured frontend origin |

---

## Documentation

| File | Content |
|---|---|
| [`frontend/ARCHITECTURE.md`](./frontend/ARCHITECTURE.md) | Layer model, all `lib/` modules, auth flow, design system |
| [`backend/ARCHITECTURE.md`](./backend/ARCHITECTURE.md) | Content types, REST API reference, RBAC, Docker integration |
| [`CONTRIBUTING.md`](./CONTRIBUTING.md) | Language and commit conventions |

---

## License

© roterdorn.de — All rights reserved.
