---
type: Strapi Content Type
title: "Review (rezension)"
description: "Central content type for book, movie, music, game and event, with draft and publish"
resource: "../../backend/src/api/rezension/content-types/rezension/schema.json"
tags: [data-model]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

# Schema

| Field | Type | Meaning |
|---|---|---|
| `title` | string, required | Title |
| `slug` | uid from `title` | Part of the address |
| `type` | `Buch`, `Film`, `Musik`, `Spiel`, `Event`; required | Category |
| `content` | richtext | Review text as HTML |
| `cover` | image | Cover image |
| `rating` | decimal, 0 to 10 | Rating |
| `details` | Dynamic Zone | Fields per type, see below |
| `extraDetails` | JSON | Detail rows `[{ label, values: [{ label, href?, slug? }] }]` |
| `affiliateLinks` | JSON | `[{ label, url, provider? }]` |
| `originalPublishedAt` | datetime | Date from the legacy system or first publication |
| `autor` | n:1 to [Author](autor.md) | Editor |
| `genres` | n:m to [Genre](genre.md) | |
| `begriffe` | n:m to [Term](begriff.md) | Keywords |
| `kommentare` | 1:n to [Comment](kommentar.md) | |

# Details per type

| Type | Component | Fields |
|---|---|---|
| Buch | `details.book-details` | isbn, pages, publisher, publishedDate |
| Film | `details.movie-details` | fsk, duration, director, releaseYear |
| Musik | `details.music-details` | artist, label, tracks, releaseYear |
| Spiel | `details.game-details` | platform, developer, publisher, releaseYear |
| Event | `details.event-details` | location, eventDate, organizer |
