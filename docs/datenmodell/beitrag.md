---
type: Strapi Content Type
title: "Beitrag"
description: "Neuigkeit, Artikel oder Interview, mit Entwurf und Veröffentlichung"
resource: "../../backend/src/api/beitrag/content-types/beitrag/schema.json"
tags: [datenmodell]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

# Schema

| Feld | Typ | Bedeutung |
|---|---|---|
| `title`, `slug` | string, Pflicht | Titel und Adresse |
| `section` | `neuigkeiten`, `artikel`, `interview`; Pflicht | Bereich |
| `reviewType` | `Buch`, `Film`, `Musik`, `Spiel`, `Event`; Pflicht | Kategorie |
| `editor` | string | Redakteur |
| `originalPublishedAt` | datetime | Datum aus dem Altsystem |
| `excerpt`, `content` | text, richtext | Anriss und Text |
| `legacySlug`, `legacyKey` | string (`legacyKey` eindeutig) | Zuordnung zum Altsystem |
| `rezension` | n:1 zu [Rezension](rezension.md) | |

# Verhalten

Ist `rezension` gesetzt, liegt der Text nur dort.
