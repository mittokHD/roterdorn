---
type: Service
title: "Backend"
description: "Strapi-5-CMS mit PostgreSQL, Standard-Routen und zwei eigenen Erweiterungen"
resource: "../../backend"
tags: [backend, strapi]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

Strapi 5. Controller, Services und Routen unter `src/api/` sind Strapi-Standard. Die Content-Types stehen im [Datenmodell](../datenmodell/).

# Eigene Logik

| Datei | Wirkung |
|---|---|
| `src/middlewares/reserved-emails.ts` | Sperrt die öffentliche Registrierung für Adressen aus `ADMIN_CROSSPOST_EMAILS` |
| `src/api/kommentar/content-types/kommentar/lifecycles.ts` | E-Mail an den Verfasser, sobald ein Kommentar freigeschaltet wird |

# Zugriff

- Das Frontend nutzt API-Tokens (Settings → API Tokens).
- Rollen und Rechte stehen nur in der Datenbank, nicht im Repository. Die Rolle `Public` sollte `kommentar` und `user` nicht lesen dürfen.

# Webhook

Settings → Webhooks: URL `http://nextjs:3000/api/revalidate`, Header `x-webhook-secret`, alle Eintrags-Ereignisse.

# E-Mail

Es ist kein Provider konfiguriert (`config/plugins.ts`). Für verlässlichen Versand einen Provider eintragen.
