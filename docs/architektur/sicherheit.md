---
type: Reference
title: "Sicherheit"
description: "Vorhandene Schutzmaßnahmen, Admin-Regel und bekannte Lücken"
tags: [sicherheit]
sources:
  - resource: "../../frontend/lib/admin-auth.ts"
  - resource: "../../frontend/lib/rateLimit.ts"
  - resource: "../../frontend/lib/sanitize.ts"
  - resource: "../../backend/src/middlewares/reserved-emails.ts"
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

# Maßnahmen

Pfade relativ zu `frontend/`.

| Bereich | Maßnahme | Datei |
|---|---|---|
| Sitzung | httpOnly-Cookie `auth_token`, SameSite=Lax, in Produktion Secure, 30 Tage | `lib/session.ts` |
| Rate Limit | Kommentare 5/min, Registrierung 3/min, Anmeldung 10/min je IP und je Konto | `lib/rateLimit.ts` |
| Eingaben | Prüfung vor der Weitergabe an Strapi | `lib/schemas.ts` |
| XSS | Allowlist-Sanitizer für CMS-HTML, JSON-LD maskiert | `lib/sanitize.ts`, `lib/utils.ts` |
| Header | nosniff, X-Frame-Options, Referrer-Policy | `next.config.ts` |
| Spam | Honeypot-Feld, Freigabe durch die Redaktion | `app/api/comments/route.ts` |

# Wer ist Admin

Admin ist, wessen E-Mail in `ADMIN_CROSSPOST_EMAILS` steht **oder** wessen Strapi-Rolle "admin" im Namen oder Typ enthält (`lib/admin-auth.ts`). Jede Admin-Route prüft das selbst. Die öffentliche Registrierung lehnt die gelisteten Adressen ab.

# Bekannte Lücken

- Keine Content-Security-Policy.
- Das Rate Limit liegt im Arbeitsspeicher (nur eine Instanz) und vertraut dem letzten Eintrag von `X-Forwarded-For`.
- `dorn_db.sql` (E-Mail-Adressen, IP-Adressen, Browserkennungen) liegt noch in der Git-Historie.
- `npm audit` meldete am 2026-12-25 im Backend 32 Funde (14 hoch), fest in Strapi verankert.
