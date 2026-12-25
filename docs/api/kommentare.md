---
type: API Endpoint
title: "Kommentare"
description: "Kommentar schreiben und eigene Kommentare abrufen"
tags: [api, kommentare]
sources:
  - resource: "../../frontend/app/api/comments/route.ts"
  - resource: "../../frontend/app/api/profile/comments/route.ts"
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

# POST /api/comments

Braucht eine Sitzung. JSON:

| Feld | Regel |
|---|---|
| `text` | 3 bis 1000 Zeichen |
| `rezensionId` | documentId der Rezension |
| `website` | Honeypot, muss leer bleiben |

Legt einen nicht freigegebenen [Kommentar](../datenmodell/kommentar.md) an. Antworten: 201, 400, 401, 429 (5/min je IP), 500.

# GET /api/profile/comments

Die neuesten 50 eigenen Kommentare. 401 ohne gültige Sitzung.
