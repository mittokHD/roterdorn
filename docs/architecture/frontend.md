---
type: Service
title: "Frontend"
description: "Next.js 16 application with website, editorial UI and API proxy"
resource: "../../frontend"
tags: [frontend, nextjs]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4. This version differs from older ones (e.g. `proxy.ts` instead of `middleware.ts`): read the guides in `frontend/node_modules/next/dist/docs/` before making changes.

# Structure

| Path | Content |
|---|---|
| `app/(main)/` | Pages with header and footer |
| `app/(main)/[type]/(kategorie)/` | Category pages with loading skeleton |
| `app/(main)/[type]/[slug]/` | Review or, if `type` is a taxonomy, term page |
| `app/api/` | Proxy to Strapi, see [API](../api/) |
| `components/` | UI by area |
| `lib/` | Data access (`strapi.ts`), editorial (`admin-reviews.ts`), input validation (`schemas.ts`), sanitizer |
| `proxy.ts` | 308 redirects for old addresses |
| `__tests__/`, `e2e/` | Vitest and Playwright |

# Pages

| Address | Content |
|---|---|
| `/`, `/suche` | Home and search |
| `/buch`, `/film`, `/musik`, `/spiel`, `/event`, each with `/<slug>` | [Reviews](../data-model/rezension.md) |
| `/<taxonomy>/<slug>` | [Terms](../data-model/begriff.md); 22 taxonomies in `TAXONOMIES` (`lib/constants.ts`) |
| `/neuigkeiten`, `/artikel`, `/interview`, each with `/<slug>` | [Posts](../data-model/beitrag.md) |
| `/ueber-uns`, `/impressum`, `/datenschutz` | Texts in the code (`lib/static-page-content.ts`) |
| `/login`, `/registrieren`, `/profil` | User account |
| `/admin/beitraege`, `/admin/crosspost` | Editorial team |

`next.config.ts` and `proxy.ts` redirect old WordPress addresses.

# Caching

- Strapi queries: 5 minutes, lists over all entries and terms 1 hour, each with tags.
- [`/api/revalidate`](../api/revalidate.md) discards the tags immediately; saving in the editorial editor revalidates by itself.

# Rules

- List queries (`CARD_QUERY`) contain neither full text nor comments; their results partly go to the browser.
- Load comments only with the `isApproved` filter.
- Always pass CMS HTML through `renderReviewHtml` (allowlist in `lib/sanitize.ts`).
- Strapi returns at most 100 entries per request: paginate for complete lists.
- No `loading.tsx` above a page that calls `notFound()`, otherwise it responds with status 200.
