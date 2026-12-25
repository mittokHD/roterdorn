---
type: API Endpoint
title: "Suche"
description: "Titelsuche über Rezensionen"
resource: "../../frontend/app/api/search/route.ts"
tags: [api, suche]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

# GET /api/search?q=

- `q` wird auf 100 Zeichen gekürzt; gesucht wird im Titel.
- Antwort `{ data, total }` mit höchstens 48 Treffern, ohne Volltext und Kommentare.
- Ohne `q`: `{ data: [], total: 0 }`. Bei Fehlern 500.
