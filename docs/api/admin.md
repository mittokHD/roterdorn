---
type: API Endpoint
title: "Redaktion"
description: "Rezensionen anlegen, ändern und nach Facebook oder Instagram posten"
tags: [api, admin]
sources:
  - resource: "../../frontend/app/api/admin/rezensionen/route.ts"
  - resource: "../../frontend/app/api/admin/rezensionen/[documentId]/route.ts"
  - resource: "../../frontend/app/api/admin/crosspost/route.ts"
  - resource: "../../frontend/lib/admin-reviews.ts"
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

Alle Routen verlangen eine Admin-Sitzung ([Wer ist Admin](../architektur/sicherheit.md)): sonst 401 bzw. 403.

# POST /api/admin/rezensionen und PUT /api/admin/rezensionen/<documentId>

`multipart/form-data` mit `title`, `slug`, `type`, `content`, `publish` (`true` oder `false`), `genres` (Kommaliste), `autor`, `rating`, `cover` (Datei), `affiliateLinks` (je Zeile `Label | URL`) und den Feldern des Typs.

Antwort `{ success, documentId, editUrl, publicUrl, crosspostItem }`; Fehler 400.

# POST /api/admin/crosspost

JSON mit `platform` (`facebook` oder `instagram`), `title`, `url`, optional `excerpt`, `imageUrl`, `message`. Fehler: 400 Eingabe, 501 nicht konfiguriert, 502 Antwort der Graph-API.
