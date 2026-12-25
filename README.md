# roterdorn.de

Monorepo for the media review platform **roterdorn.de** — books, movies, music, games and events.

**Stack:** Next.js 16 · Strapi v5 · PostgreSQL 16 · TypeScript · Docker

The website interface is available in German (default) and English (`/en`); reviews and legal texts are German.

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
- [Git Workflow & Releases](#git-workflow--releases)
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

**Docker Desktop** is enough to run the project. Legacy import, tests and the commit hook additionally need Node 22.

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
   - URL: `http://nextjs:3000/api/revalidate`
   - Header: `x-webhook-secret: <REVALIDATION_SECRET from .env>`
   - Events: all entry events (including update, for comment approval)
5. Admin account for the website: **Content Manager → User** → create an account with an address from `ADMIN_CROSSPOST_EMAILS` (role `Authenticated`). Public registration rejects these addresses.

### 5. Import legacy data (once)

Prerequisite: `STRAPI_WRITE_TOKEN` is set in `.env`. The scripts run on the host (Node 22) and read the WordPress dump `dorn_db.sql` through the `mysql-legacy` service. The dump contains personal data and therefore does not belong in the repository: put it into the project directory first.

```bash
docker compose --profile migration up -d mysql-legacy
cd migration
npm ci
npm start               # Create reviews
npm run import:legacy   # Details, editors, terms, redirects, posts
```

`import:legacy` can be repeated: existing values are not overwritten. The only exception: unchanged Markdown texts from earlier runs of `migrate.js` are replaced with HTML. Updated reviews are republished in the process, so resolve open draft changes first.

### 6. Stop the project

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
| `STRAPI_INTERNAL_URL` | Docker-internal Strapi URL (server) | `http://strapi:1337` |
| `STRAPI_API_TOKEN` | Read-only API token (from Strapi admin) | — |
| `STRAPI_WRITE_TOKEN` | Write API token for comments | — |
| `REVALIDATION_SECRET` | Webhook secret for cache invalidation | `openssl rand -hex 32` |
| `NEXT_PUBLIC_SITE_URL` | Public site URL (SEO) | `http://localhost:3000` |

---

## Project Structure

| Path | Content |
|---|---|
| `frontend/` | Next.js application |
| `backend/` | Strapi |
| `migration/` | One-off import from the WordPress database |
| `docs/` | Knowledge base, see [Documentation](#documentation) |
| `docker-compose.yml` | Local development environment |

---

## Development

```bash
docker compose up postgres strapi    # Backend only
docker compose up nextjs             # Frontend (starts Strapi as well)
docker compose logs -f nextjs
docker compose exec postgres sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
```

After changed dependencies (`package.json`), install the packages into the container volumes:

```bash
docker compose build
docker compose run --rm nextjs npm ci
docker compose run --rm strapi npm ci
```

The Compose environment is meant for development only (`npm run dev` / `strapi develop`), not for production.

---

## Testing

The GitHub Action `CI` runs on every push (and manually under **Actions → CI → Run workflow**):

| Job | Checks |
|---|---|
| Frontend | Lint, types, unit tests, build |
| Backend | Types |
| E2E | Strapi start, migration with invented test data (`migration/fixtures/`), browser tests on desktop and mobile |

If a browser test fails, the report and the Strapi log are attached to the run as the artifact `e2e-report`.

Locally:

```bash
cd frontend
npm ci
npm run lint
npm run typecheck
npm run test:run
```

E2E tests need the running project with at least one book review and a test account:

```bash
npx playwright install chromium
E2E_USER_EMAIL=test@example.com E2E_USER_PASSWORD=... npm run test:e2e
```

They create test comments; do not run them against production.

---

## API & Caching

Queries to Strapi are cached (5 minutes to 1 hour) and discarded immediately via webhook. Manually, e.g. after an import:

```bash
curl -X POST http://localhost:3000/api/revalidate -H "x-webhook-secret: <REVALIDATION_SECRET>"
```

### Security

| Layer | Measure |
|---|---|
| Session | httpOnly cookie |
| Rate limit | Comments 5/min, login 10/min (per IP and per account), registration 3/min |
| Input | `lib/schemas.ts` |
| XSS | Allowlist sanitizer (`sanitize-html`) for CMS HTML |
| Admin | Addresses from `ADMIN_CROSSPOST_EMAILS`, blocked for self-registration |
| Spam | Honeypot in the comment form, approval by the editorial team |

---

## Git Workflow & Releases

`main` holds the released state, `dev` the work in progress. Work branches branch off `dev`. Commit messages follow Conventional Commits; enable the local check hook once:

```bash
git config core.hooksPath .githooks
```

Pull requests into `dev` are merged automatically once CI is green, so open unfinished work as a draft.

A merge from `dev` into `main` (with a merge commit) automatically creates a SemVer version including a GitHub release. Details: [Git workflow](./docs/playbooks/git-workflow.md), [Release](./docs/playbooks/release.md).

---

## Documentation

The detailed documentation is in [`docs/`](./docs/index.md) in Open Knowledge Format. Instructions for AI agents: [AGENTS.md](./AGENTS.md).

---

## License

© roterdorn.de — All rights reserved.
