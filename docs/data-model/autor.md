---
type: Strapi Content Type
title: "Author (autor)"
description: "Editor of a review"
resource: "../../backend/src/api/autor/content-types/autor/schema.json"
tags: [data-model]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

# Schema

| Field | Type |
|---|---|
| `name` | string, required |
| `bio` | richtext |
| `avatar` | image |
| `rezensionen` | 1:n to [Review](rezension.md) |
