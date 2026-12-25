---
type: API Endpoint
title: "Revalidation"
description: "Discards cached Strapi content immediately"
resource: "../../frontend/app/api/revalidate/route.ts"
tags: [api, caching]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

# POST /api/revalidate

Header `x-webhook-secret` with the value of `REVALIDATION_SECRET`. Discards the tags `rezensionen`, `beitraege`, `begriffe` and `kommentare`. The body is not evaluated. Responses: 200 `{ revalidated, now }`, 401.

# Examples

```bash
curl -X POST http://localhost:3000/api/revalidate -H "x-webhook-secret: <REVALIDATION_SECRET>"
```
