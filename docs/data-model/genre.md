---
type: Strapi Content Type
title: "Genre"
description: "Genre for filtering the category pages"
resource: "../../backend/src/api/genre/content-types/genre/schema.json"
tags: [data-model]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

# Schema

| Field | Type |
|---|---|
| `name` | string, required, unique |
| `slug` | uid from `name` |
| `rezensionen` | n:m to [Review](rezension.md) |
