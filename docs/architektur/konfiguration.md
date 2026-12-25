---
type: Reference
title: "Konfiguration"
description: "Umgebungsvariablen und welcher Dienst sie braucht"
resource: "../../.env.example"
tags: [konfiguration]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

Alle Variablen stehen in `.env` im Projektverzeichnis; Vorlage ist `.env.example`. `.env` wird nicht versioniert.

| Variable | Genutzt von | Zweck |
|---|---|---|
| `DATABASE_*` | PostgreSQL, Strapi | Datenbankzugang |
| `HOST`, `PORT` | Strapi | Netzwerkadresse |
| `APP_KEYS`, `API_TOKEN_SALT`, `ADMIN_JWT_SECRET`, `JWT_SECRET`, `TRANSFER_TOKEN_SALT`, `ENCRYPTION_KEY` | Strapi | Schlüssel |
| `STRAPI_INTERNAL_URL` | Frontend | Strapi-Adresse für den Server (`http://strapi:1337`) |
| `NEXT_PUBLIC_STRAPI_URL` | Frontend, Migration | Öffentliche Strapi-Adresse |
| `NEXT_PUBLIC_SITE_URL` | Frontend | Adresse der Website (SEO, Links) |
| `STRAPI_API_TOKEN` | Frontend | Lesendes API-Token |
| `STRAPI_WRITE_TOKEN` | Frontend, Migration | Schreibendes API-Token |
| `REVALIDATION_SECRET` | Frontend | Secret des Webhooks |
| `ADMIN_CROSSPOST_EMAILS` | Frontend, Strapi | Adressen der Redaktion |
| `FACEBOOK_*`, `INSTAGRAM_*` | Frontend | Crossposting, optional |
| `MYSQL_*` | Migration | WordPress-Datenbank |
| `PEXELS_API_KEY`, `MIGRATION_GENERATE_IMAGES` | Migration | Ersatz-Titelbilder, optional |
| `STRAPI_MIGRATION_URL` | Migration | Abweichende Adresse der Strapi-API, optional |
