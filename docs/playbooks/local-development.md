---
type: Playbook
title: "Lokale Entwicklung"
description: "Projekt mit Docker starten und nach Änderungen aktualisieren"
resource: "../../docker-compose.yml"
tags: [entwicklung]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

Einmalige Einrichtung: [README](../../README.md#setup).

# Starten

```bash
docker compose up --build
```

| Dienst | Adresse |
|---|---|
| Website | http://localhost:3000 |
| Strapi-Admin | http://localhost:1337/admin |

# Nach geänderten Abhängigkeiten

```bash
docker compose build
docker compose run --rm nextjs npm ci
docker compose run --rm strapi npm ci
```

# Datenbank-Konsole

```bash
docker compose exec postgres sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
```
