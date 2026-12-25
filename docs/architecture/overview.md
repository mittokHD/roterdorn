---
type: System Overview
title: "System overview"
description: "Monorepo of Next.js frontend, Strapi backend, PostgreSQL and WordPress import"
resource: "../../docker-compose.yml"
tags: [architecture]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

roterdorn.de is a platform for reviews of books, movies, music, games and events.

# Building blocks

| Block | Folder | Task |
|---|---|---|
| [Frontend](frontend.md) | `frontend/` | Website and editorial UI, port 3000 |
| [Backend](backend.md) | `backend/` | Strapi as CMS and REST API, port 1337 |
| PostgreSQL 16 | Docker volume `postgres-data` | Data storage |
| [Migration](migration.md) | `migration/` | One-off import from WordPress |

# Data flow

1. Reading: Server Components fetch content from Strapi with `STRAPI_API_TOKEN`.
2. Writing: browser → [`/api`](../api/) in the frontend → Strapi.
3. The browser never talks to Strapi directly; `/uploads` is passed through.

# Limits

- `docker-compose.yml` starts a development environment. The repository does not describe a production environment.
