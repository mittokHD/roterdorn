---
type: Service
title: "Frontend"
description: "Next.js-16-Anwendung mit Website, Redaktionsoberfläche und API-Proxy"
resource: "../../frontend"
tags: [frontend, nextjs]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4. Diese Version weicht von älteren ab (z. B. `proxy.ts` statt `middleware.ts`): vor Änderungen die Anleitungen in `frontend/node_modules/next/dist/docs/` lesen.

# Aufbau

| Pfad | Inhalt |
|---|---|
| `app/(main)/` | Seiten mit Header und Footer |
| `app/(main)/[type]/(kategorie)/` | Kategorieseiten mit Lade-Skelett |
| `app/(main)/[type]/[slug]/` | Rezension oder, wenn `type` eine Taxonomie ist, Begriffsseite |
| `app/api/` | Proxy zu Strapi, siehe [API](../api/) |
| `components/` | Oberfläche nach Bereichen |
| `lib/` | Datenzugriff (`strapi.ts`), Redaktion (`admin-reviews.ts`), Eingabeprüfung (`schemas.ts`), Sanitizer |
| `proxy.ts` | 308-Weiterleitungen für alte Adressen |
| `__tests__/`, `e2e/` | Vitest und Playwright |

# Seiten

| Adresse | Inhalt |
|---|---|
| `/`, `/suche` | Start und Suche |
| `/buch`, `/film`, `/musik`, `/spiel`, `/event`, jeweils mit `/<slug>` | [Rezensionen](../datenmodell/rezension.md) |
| `/<taxonomie>/<slug>` | [Begriffe](../datenmodell/begriff.md); 22 Taxonomien in `TAXONOMIES` (`lib/constants.ts`) |
| `/neuigkeiten`, `/artikel`, `/interview`, jeweils mit `/<slug>` | [Beiträge](../datenmodell/beitrag.md) |
| `/ueber-uns`, `/impressum`, `/datenschutz` | Texte im Code (`lib/static-page-content.ts`) |
| `/login`, `/registrieren`, `/profil` | Nutzerkonto |
| `/admin/beitraege`, `/admin/crosspost` | Redaktion |

Alte WordPress-Adressen leiten `next.config.ts` und `proxy.ts` weiter.

# Caching

- Strapi-Abfragen: 5 Minuten, Listen über alle Einträge und Begriffe 1 Stunde, jeweils mit Tags.
- [`/api/revalidate`](../api/revalidate.md) verwirft die Tags sofort; das Speichern im Redaktions-Editor revalidiert selbst.

# Regeln

- Listenabfragen (`CARD_QUERY`) enthalten weder Volltext noch Kommentare; ihre Ergebnisse gehen teilweise an den Browser.
- Kommentare nur mit dem Filter `isApproved` laden.
- CMS-HTML immer durch `renderReviewHtml` (Allowlist in `lib/sanitize.ts`).
- Strapi liefert höchstens 100 Einträge pro Anfrage: für vollständige Listen paginieren.
- Kein `loading.tsx` oberhalb einer Seite, die `notFound()` aufruft, sonst antwortet sie mit Status 200.
