---
type: Strapi Content Type
title: "Autor"
description: "Redakteur einer Rezension"
resource: "../../backend/src/api/autor/content-types/autor/schema.json"
tags: [datenmodell]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

# Schema

| Feld | Typ |
|---|---|
| `name` | string, Pflicht |
| `bio` | richtext |
| `avatar` | Bild |
| `rezensionen` | 1:n zu [Rezension](rezension.md) |
