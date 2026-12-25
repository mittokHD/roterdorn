---
type: System Overview
title: "Systemüberblick"
description: "Monorepo aus Next.js-Frontend, Strapi-Backend, PostgreSQL und WordPress-Import"
resource: "../../docker-compose.yml"
tags: [architektur]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

roterdorn.de ist eine Plattform für Rezensionen zu Büchern, Filmen, Musik, Spielen und Events.

# Bausteine

| Baustein | Ordner | Aufgabe |
|---|---|---|
| [Frontend](frontend.md) | `frontend/` | Website und Redaktionsoberfläche, Port 3000 |
| [Backend](backend.md) | `backend/` | Strapi als CMS und REST-API, Port 1337 |
| PostgreSQL 16 | Docker-Volume `postgres-data` | Datenhaltung |
| [Migration](migration.md) | `migration/` | Einmaliger Import aus WordPress |

# Datenfluss

1. Lesen: Server Components holen Inhalte mit `STRAPI_API_TOKEN` aus Strapi.
2. Schreiben: Browser → [`/api`](../api/) im Frontend → Strapi.
3. Der Browser spricht nie direkt mit Strapi; `/uploads` wird durchgereicht.

# Grenzen

- `docker-compose.yml` startet eine Entwicklungsumgebung. Eine Produktionsumgebung ist im Repository nicht beschrieben.
