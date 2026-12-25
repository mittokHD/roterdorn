# Backend

Strapi 5 mit PostgreSQL 16. Controller, Services und Routen sind die Strapi-Standards; eigene Logik steckt nur in den beiden unten genannten Dateien.

## Content-Types (`src/api/`)

| Typ | Zweck |
|---|---|
| `rezension` | Rezension (Draft & Publish). Typ Buch/Film/Musik/Spiel/Event, `details` (Dynamic Zone), `extraDetails` (JSON: `[{ label, values: [{ label, href?, slug? }] }]`), `affiliateLinks` (JSON), `originalPublishedAt` (Datum aus dem Altsystem bzw. Erstveröffentlichung) |
| `kommentar` | Nutzerkommentar, sichtbar erst mit `isApproved` |
| `autor`, `genre` | Redakteure und Genres |
| `begriff` | Schlagworte (`key` = `taxonomy/slug`), speist `/<taxonomy>/<slug>` |
| `beitrag` | Neuigkeiten, Artikel, Interviews. Ist `rezension` gesetzt, liegt der Text nur dort |
| `weiterleitung` | Alter Slug → Rezension |

## Eigene Logik

- `src/middlewares/reserved-emails.ts`: sperrt die öffentliche Registrierung für die Adressen aus `ADMIN_CROSSPOST_EMAILS`.
- `src/api/kommentar/content-types/kommentar/lifecycles.ts`: E-Mail an den Verfasser, sobald ein Kommentar freigeschaltet wird. Für echten Versand einen Provider in `config/plugins.ts` eintragen; der Standard (`sendmail`) ist dafür nicht geeignet.

## Zugriff

Das Frontend nutzt API-Tokens (Settings → API Tokens). Rollen und Rechte stehen nur in der Datenbank, nicht im Repository: die Rolle `Public` sollte keinen Lesezugriff auf `kommentar` und `user` haben.

## Webhook

Settings → Webhooks: `http://nextjs:3000/api/revalidate`, Header `x-webhook-secret`, Ereignisse für Einträge (anlegen, ändern, löschen, veröffentlichen, zurückziehen).
