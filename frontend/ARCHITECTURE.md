# Frontend

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4.

## Aufbau

| Pfad | Inhalt |
|---|---|
| `app/(main)/` | Seiten mit Header und Footer |
| `app/(main)/[type]/(kategorie)/` | Kategorieseiten (`/buch`, `/film`, …) mit Lade-Skelett |
| `app/(main)/[type]/[slug]/` | Rezension oder, wenn `type` in `TAXONOMIES` steht, Begriffsseite (`/regie/…`) |
| `app/api/` | Schmaler Proxy zu Strapi: Sitzung, Validierung, Rate Limit |
| `components/` | UI nach Bereichen |
| `lib/` | Datenzugriff und Logik |
| `proxy.ts` | 308-Weiterleitungen für alte Adressen |
| `__tests__/`, `e2e/` | Vitest und Playwright |

## Datenfluss

- Lesen: Server Components über `lib/strapi.ts`. Alle Inhalte kommen aus Strapi, Ausnahme: Impressum, Datenschutz und Über uns (`lib/static-page-content.ts`).
- Schreiben: Browser → `app/api/…` → Strapi. Die Admin-Logik liegt in `lib/admin-reviews.ts`.
- Aus dem Browser spricht nichts direkt mit Strapi. `/uploads` wird per Rewrite durchgereicht.

## Caching

- Strapi-Abfragen werden höchstens 5 Minuten (Listen über alle Einträge: 1 Stunde) gecacht und tragen Tags.
- `POST /api/revalidate` mit Header `x-webhook-secret` verwirft die Tags sofort.
- Das Speichern im Admin-Editor revalidiert selbst.

## Regeln

- Listenabfragen (`CARD_QUERY`) enthalten weder Volltext noch Kommentare; ihre Ergebnisse gehen teilweise an den Browser.
- Kommentare werden nur mit dem Filter `isApproved` geladen.
- CMS-HTML läuft immer durch `renderReviewHtml` (Allowlist-Sanitizer in `lib/sanitize.ts`, danach YouTube-Einbettung).
- Strapi liefert höchstens 100 Einträge pro Anfrage: für vollständige Listen paginieren.
- Kein `loading.tsx` oberhalb einer Seite, die `notFound()` aufruft, sonst antwortet sie mit Status 200. Prüfungen, die vor dem Skelett laufen müssen, gehören ins Layout.

## Anmeldung

`/api/auth/login` legt das Strapi-JWT in das httpOnly-Cookie `auth_token`. Admin ist, wessen E-Mail in `ADMIN_CROSSPOST_EMAILS` steht (`lib/admin-auth.ts`). Jede Admin-Route prüft das selbst.

## Grenzen

- Das Rate Limit liegt im Arbeitsspeicher: nur für eine Instanz. Es vertraut dem letzten Eintrag von `X-Forwarded-For`, setzt also einen Reverse Proxy voraus. Die Grenze je Konto beim Login wirkt auch ohne.
- Es gibt keine Content-Security-Policy.
