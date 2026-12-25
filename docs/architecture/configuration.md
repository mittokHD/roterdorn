---
type: Reference
title: "Configuration"
description: "Environment variables and which service needs them"
resource: "../../.env.example"
tags: [configuration]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

All variables are in `.env` in the project directory; the template is `.env.example`. `.env` is not versioned.

| Variable | Used by | Purpose |
|---|---|---|
| `DATABASE_*` | PostgreSQL, Strapi | Database access |
| `HOST`, `PORT` | Strapi | Network address |
| `APP_KEYS`, `API_TOKEN_SALT`, `ADMIN_JWT_SECRET`, `JWT_SECRET`, `TRANSFER_TOKEN_SALT`, `ENCRYPTION_KEY` | Strapi | Keys |
| `STRAPI_INTERNAL_URL` | Frontend | Strapi address for the server (`http://strapi:1337`) |
| `NEXT_PUBLIC_STRAPI_URL` | Frontend, migration | Public Strapi address |
| `NEXT_PUBLIC_SITE_URL` | Frontend | Address of the website (SEO, links) |
| `STRAPI_API_TOKEN` | Frontend | Read-only API token |
| `STRAPI_WRITE_TOKEN` | Frontend, migration | Write API token |
| `REVALIDATION_SECRET` | Frontend | Webhook secret |
| `ADMIN_CROSSPOST_EMAILS` | Frontend, Strapi | Addresses of the editorial team |
| `FACEBOOK_*`, `INSTAGRAM_*` | Frontend | Crossposting, optional |
| `MYSQL_*` | Migration | WordPress database |
| `PEXELS_API_KEY`, `MIGRATION_GENERATE_IMAGES` | Migration | Replacement cover images, optional |
| `STRAPI_MIGRATION_URL` | Migration | Different address of the Strapi API, optional |
