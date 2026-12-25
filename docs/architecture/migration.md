---
type: Service
title: "Migration"
description: "Node scripts that transfer WordPress content to Strapi once"
resource: "../../migration"
tags: [migration]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

# Scripts

| Command | File | Task |
|---|---|---|
| `npm start` | `migrate.js` | Creates reviews with HTML text; existing ones are skipped |
| `npm run import:legacy` | `import-legacy.js` | Details, editors, genres, terms, redirects, posts |
| `npm run import:covers` | `import-covers.js` | Cover images from WordPress |

`legacy-source.js` reads the WordPress database and writes nothing. `wp-html.js` builds paragraphs the way WordPress does. `fixtures/wp-mini.sql` is invented test data for the pipeline.

# Open items

- `import-covers.js` is untested and still uses the Strapi 4 parameter `publicationState` (Strapi 5 uses `status`).

Procedure: [Legacy import](../playbooks/legacy-import.md).
