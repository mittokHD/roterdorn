---
type: Strapi Content Type
title: "Redirect (weiterleitung)"
description: "Old slug pointing to a review"
resource: "../../backend/src/api/weiterleitung/content-types/weiterleitung/schema.json"
tags: [data-model]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

# Schema

| Field | Type |
|---|---|
| `from` | string, required, unique |
| `rezension` | n:1 to [Review](rezension.md) |

# Behavior

`frontend/proxy.ts` permanently (308) redirects `/<type>/<from>` to the current address of the review.
