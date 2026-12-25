---
type: Service
title: "Backend"
description: "Strapi 5 CMS with PostgreSQL, standard routes and two custom extensions"
resource: "../../backend"
tags: [backend, strapi]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

Strapi 5. Controllers, services and routes under `src/api/` are Strapi defaults. The content types are described in the [data model](../data-model/).

# Custom logic

| File | Effect |
|---|---|
| `src/middlewares/reserved-emails.ts` | Blocks public registration for addresses in `ADMIN_CROSSPOST_EMAILS` |
| `src/api/kommentar/content-types/kommentar/lifecycles.ts` | Emails the author as soon as a comment is approved |

# Access

- The frontend uses API tokens (Settings → API Tokens).
- Roles and permissions exist only in the database, not in the repository. The `Public` role should not be able to read `kommentar` and `user`.

# Webhook

Settings → Webhooks: URL `http://nextjs:3000/api/revalidate`, header `x-webhook-secret`, all entry events.

# Email

No provider is configured (`config/plugins.ts`). Add a provider for reliable delivery.
