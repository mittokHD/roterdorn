---
type: Playbook
title: "Legacy import"
description: "Transfer content from the WordPress dump to Strapi"
resource: "../../migration"
tags: [migration]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

# Prerequisites

- Strapi is running, `STRAPI_WRITE_TOKEN` is set in `.env`.
- `dorn_db.sql` is in the project directory. The file contains personal data and is not versioned.
- Node 22 on the machine.

# Steps

```bash
docker compose --profile migration up -d mysql-legacy
```

```bash
cd migration && npm ci && npm start && npm run import:legacy
```

Then discard the cache: [Revalidation](../api/revalidate.md).

# Repeating

`import:legacy` does not overwrite existing values. The only exception: unchanged Markdown texts from earlier runs of `migrate.js` are replaced with HTML. Changed reviews are republished in the process, so resolve open draft changes first.
