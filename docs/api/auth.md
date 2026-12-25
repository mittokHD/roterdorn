---
type: API Endpoint
title: "Authentication"
description: "Registration, login, logout and current user under /api/auth"
tags: [api, auth]
sources:
  - resource: "../../frontend/app/api/auth/register/route.ts"
  - resource: "../../frontend/app/api/auth/login/route.ts"
  - resource: "../../frontend/app/api/auth/logout/route.ts"
  - resource: "../../frontend/app/api/auth/me/route.ts"
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

| Method and path | Input | Response |
|---|---|---|
| `POST /api/auth/register` | JSON `username` (3 to 30), `email`, `password` (6 or more) | 200 `{ user }` and cookie; 400; 429 (3/min per IP) |
| `POST /api/auth/login` | JSON `identifier`, `password` | 200 `{ user }` with `isAdmin` and cookie; 400, 401, 429 |
| `POST /api/auth/logout` | none | 200, cookie is deleted |
| `GET /api/auth/me` | cookie | `{ user }` or `{ user: null }` |

Strapi additionally limits repeated logins itself.
