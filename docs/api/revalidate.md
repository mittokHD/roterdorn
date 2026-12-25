---
type: API Endpoint
title: "Revalidierung"
description: "Verwirft zwischengespeicherte Strapi-Inhalte sofort"
resource: "../../frontend/app/api/revalidate/route.ts"
tags: [api, caching]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

# POST /api/revalidate

Header `x-webhook-secret` mit dem Wert von `REVALIDATION_SECRET`. Verwirft die Tags `rezensionen`, `beitraege`, `begriffe` und `kommentare`. Der Body wird nicht ausgewertet. Antworten: 200 `{ revalidated, now }`, 401.

# Examples

```bash
curl -X POST http://localhost:3000/api/revalidate -H "x-webhook-secret: <REVALIDATION_SECRET>"
```
