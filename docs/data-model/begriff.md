---
type: Strapi Content Type
title: "Begriff"
description: "Schlagwort wie Regie, Verlag oder Musiker mit eigener Seite"
resource: "../../backend/src/api/begriff/content-types/begriff/schema.json"
tags: [datenmodell]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

# Schema

| Feld | Typ | Bedeutung |
|---|---|---|
| `key` | string, Pflicht, eindeutig | `<taxonomie>/<slug>` |
| `taxonomy` | string, Pflicht | z. B. `regie`, `label` |
| `name` | string, Pflicht | Anzeigename |
| `slug` | string, Pflicht | Teil der Adresse |
| `rezensionen` | n:m zu [Rezension](rezension.md) | |

# Verhalten

Jeder Begriff hat eine Seite unter `/<taxonomie>/<slug>`. Verzeichnisse listen nur Begriffe mit mindestens einer veröffentlichten Rezension.
