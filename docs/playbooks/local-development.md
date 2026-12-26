---
type: Playbook
title: "Local development"
description: "Start the project with Docker and update it after changes"
resource: "../../docker-compose.yml"
tags: [development]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

One-time setup: [README](../../README.md#setup).

# Start

```bash
docker compose up --build
```

| Service | Address |
|---|---|
| Website | http://localhost:3000 |
| Strapi admin | http://localhost:1337/admin |

Both ports are only reachable from the own computer (`127.0.0.1` in `docker-compose.yml`).

# After changed dependencies

```bash
docker compose build
docker compose run --rm nextjs npm ci
docker compose run --rm strapi npm ci
```

# Database console

```bash
docker compose exec postgres sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
```
