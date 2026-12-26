---
type: Strapi Content Type
title: "Term (begriff)"
description: "Keyword such as director, publisher or musician with its own page"
resource: "../../backend/src/api/begriff/content-types/begriff/schema.json"
tags: [data-model]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

# Schema

| Field | Type | Meaning |
|---|---|---|
| `key` | string, required, unique | `<taxonomy>/<slug>` |
| `taxonomy` | string, required | e.g. `regie`, `label` |
| `name` | string, required | Display name |
| `slug` | string, required | Part of the address |
| `rezensionen` | n:m to [Review](rezension.md) | |

# Behavior

Every term has a page at `/<taxonomy>/<slug>`. Directories only list terms with at least one published review.
