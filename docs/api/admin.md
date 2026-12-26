---
type: API Endpoint
title: "Editorial"
description: "Create and edit reviews and post them to Facebook or Instagram"
tags: [api, admin]
sources:
  - resource: "../../frontend/app/api/admin/rezensionen/route.ts"
  - resource: "../../frontend/app/api/admin/rezensionen/[documentId]/route.ts"
  - resource: "../../frontend/app/api/admin/crosspost/route.ts"
  - resource: "../../frontend/lib/admin-reviews.ts"
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

All routes require an admin session ([who is an admin](../architecture/security.md)): otherwise 401 or 403.

# POST /api/admin/rezensionen and PUT /api/admin/rezensionen/<documentId>

`multipart/form-data` with `title`, `slug`, `type`, `content`, `publish` (`true` or `false`), `genres` (comma list), `autor`, `rating`, `cover` (image, not SVG), `affiliateLinks` (one `Label | URL` per line) and the fields of the type.

Response `{ success, documentId, editUrl, publicUrl, crosspostItem }`; errors 400.

# POST /api/admin/crosspost

JSON with `platform` (`facebook` or `instagram`), `title`, `url`, optionally `excerpt`, `imageUrl`, `message`. Errors: 400 input, 501 not configured, 502 response from the Graph API.
