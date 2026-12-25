---
type: Strapi Content Type
title: "Comment (kommentar)"
description: "User comment on a review, visible only after approval"
resource: "../../backend/src/api/kommentar/content-types/kommentar/schema.json"
tags: [data-model]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

# Schema

| Field | Type | Meaning |
|---|---|---|
| `name` | string, required | Username at the time of writing |
| `text` | text, required | Comment |
| `isApproved` | boolean, default `false` | Approval |
| `rezension` | n:1 to [Review](rezension.md) | |
| `user` | n:1 to the user (users-permissions) | Author |

# Behavior

New comments are not approved. The editorial team approves them in the Strapi admin; this sends an email to the author (see [Backend](../architecture/backend.md)).
