---
type: API Endpoint
title: "Anmeldung"
description: "Registrierung, Anmeldung, Abmeldung und aktueller Nutzer unter /api/auth"
tags: [api, auth]
sources:
  - resource: "../../frontend/app/api/auth/register/route.ts"
  - resource: "../../frontend/app/api/auth/login/route.ts"
  - resource: "../../frontend/app/api/auth/logout/route.ts"
  - resource: "../../frontend/app/api/auth/me/route.ts"
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

| Methode und Pfad | Eingabe | Antwort |
|---|---|---|
| `POST /api/auth/register` | JSON `username` (3 bis 30), `email`, `password` (ab 6) | 200 `{ user }` und Cookie; 400; 429 (3/min je IP) |
| `POST /api/auth/login` | JSON `identifier`, `password` | 200 `{ user }` mit `isAdmin` und Cookie; 400, 401, 429 |
| `POST /api/auth/logout` | keine | 200, Cookie wird gelöscht |
| `GET /api/auth/me` | Cookie | `{ user }` oder `{ user: null }` |

Strapi begrenzt wiederholte Anmeldungen zusätzlich selbst.
