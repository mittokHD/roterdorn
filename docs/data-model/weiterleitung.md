---
type: Strapi Content Type
title: "Weiterleitung"
description: "Alter Slug, der auf eine Rezension zeigt"
resource: "../../backend/src/api/weiterleitung/content-types/weiterleitung/schema.json"
tags: [datenmodell]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

# Schema

| Feld | Typ |
|---|---|
| `from` | string, Pflicht, eindeutig |
| `rezension` | n:1 zu [Rezension](rezension.md) |

# Verhalten

`frontend/proxy.ts` leitet `/<typ>/<from>` dauerhaft (308) auf die aktuelle Adresse der Rezension.
