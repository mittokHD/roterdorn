---
type: Strapi Content Type
title: "Post (beitrag)"
description: "News, article or interview, with draft and publish"
resource: "../../backend/src/api/beitrag/content-types/beitrag/schema.json"
tags: [data-model]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

# Schema

| Field | Type | Meaning |
|---|---|---|
| `title`, `slug` | string, required | Title and address |
| `section` | `neuigkeiten`, `artikel`, `interview`; required | Area |
| `reviewType` | `Buch`, `Film`, `Musik`, `Spiel`, `Event`; required | Category |
| `editor` | string | Editor |
| `originalPublishedAt` | datetime | Date from the legacy system |
| `excerpt`, `content` | text, richtext | Teaser and text |
| `legacySlug`, `legacyKey` | string (`legacyKey` unique) | Mapping to the legacy system |
| `rezension` | n:1 to [Review](rezension.md) | |

# Behavior

If `rezension` is set, the text is stored only there.
