---
type: API Endpoint
title: "Search"
description: "Title search across reviews"
resource: "../../frontend/app/api/search/route.ts"
tags: [api, search]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

# GET /api/search?q=

- `q` is truncated to 100 characters; the title is searched.
- Response `{ data, total }` with at most 48 hits, without full text and comments.
- Without `q`: `{ data: [], total: 0 }`. 500 on errors.
