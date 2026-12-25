---
type: Strapi Content Type
title: "Genre"
description: "Genre zum Filtern der Kategorieseiten"
resource: "../../backend/src/api/genre/content-types/genre/schema.json"
tags: [datenmodell]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

# Schema

| Feld | Typ |
|---|---|
| `name` | string, Pflicht, eindeutig |
| `slug` | uid aus `name` |
| `rezensionen` | n:m zu [Rezension](rezension.md) |
