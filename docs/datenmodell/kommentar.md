---
type: Strapi Content Type
title: "Kommentar"
description: "Nutzerkommentar zu einer Rezension, sichtbar erst nach Freigabe"
resource: "../../backend/src/api/kommentar/content-types/kommentar/schema.json"
tags: [datenmodell]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

# Schema

| Feld | Typ | Bedeutung |
|---|---|---|
| `name` | string, Pflicht | Benutzername beim Schreiben |
| `text` | text, Pflicht | Kommentar |
| `isApproved` | boolean, Standard `false` | Freigabe |
| `rezension` | n:1 zu [Rezension](rezension.md) | |
| `user` | n:1 zum Nutzer (users-permissions) | Verfasser |

# Verhalten

Neue Kommentare sind nicht freigegeben. Die Redaktion gibt sie im Strapi-Admin frei; dabei geht eine E-Mail an den Verfasser (siehe [Backend](../architektur/backend.md)).
