---
type: Strapi Content Type
title: "Rezension"
description: "Zentrale Inhaltsart für Buch, Film, Musik, Spiel und Event, mit Entwurf und Veröffentlichung"
resource: "../../backend/src/api/rezension/content-types/rezension/schema.json"
tags: [datenmodell]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

# Schema

| Feld | Typ | Bedeutung |
|---|---|---|
| `title` | string, Pflicht | Titel |
| `slug` | uid aus `title` | Teil der Adresse |
| `type` | `Buch`, `Film`, `Musik`, `Spiel`, `Event`; Pflicht | Kategorie |
| `content` | richtext | Rezensionstext als HTML |
| `cover` | Bild | Titelbild |
| `rating` | decimal, 0 bis 10 | Bewertung |
| `details` | Dynamic Zone | Felder je Typ, siehe unten |
| `extraDetails` | JSON | Detailzeilen `[{ label, values: [{ label, href?, slug? }] }]` |
| `affiliateLinks` | JSON | `[{ label, url, provider? }]` |
| `originalPublishedAt` | datetime | Datum aus dem Altsystem bzw. Erstveröffentlichung |
| `autor` | n:1 zu [Autor](autor.md) | Redakteur |
| `genres` | n:m zu [Genre](genre.md) | |
| `begriffe` | n:m zu [Begriff](begriff.md) | Schlagworte |
| `kommentare` | 1:n zu [Kommentar](kommentar.md) | |

# Details je Typ

| Typ | Komponente | Felder |
|---|---|---|
| Buch | `details.book-details` | isbn, pages, publisher, publishedDate |
| Film | `details.movie-details` | fsk, duration, director, releaseYear |
| Musik | `details.music-details` | artist, label, tracks, releaseYear |
| Spiel | `details.game-details` | platform, developer, publisher, releaseYear |
| Event | `details.event-details` | location, eventDate, organizer |
