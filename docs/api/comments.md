---
type: API Endpoint
title: "Comments"
description: "Write a comment and fetch your own comments"
tags: [api, comments]
sources:
  - resource: "../../frontend/app/api/comments/route.ts"
  - resource: "../../frontend/app/api/profile/comments/route.ts"
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

# POST /api/comments

Requires a session. JSON:

| Field | Rule |
|---|---|
| `text` | 3 to 1000 characters |
| `rezensionId` | documentId of the review |
| `website` | Honeypot, must stay empty |

Creates an unapproved [comment](../data-model/kommentar.md). Responses: 201, 400, 401, 429 (5/min per IP), 500.

# GET /api/profile/comments

The latest 50 of your own comments. 401 without a valid session.
