---
type: Playbook
title: "Legacy-Import"
description: "Inhalte aus dem WordPress-Dump nach Strapi übertragen"
resource: "../../migration"
tags: [migration]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

# Voraussetzungen

- Strapi läuft, `STRAPI_WRITE_TOKEN` steht in `.env`.
- `dorn_db.sql` liegt im Projektverzeichnis. Die Datei enthält personenbezogene Daten und wird nicht versioniert.
- Node 22 auf dem Rechner.

# Schritte

```bash
docker compose --profile migration up -d mysql-legacy
```

```bash
cd migration && npm ci && npm start && npm run import:legacy
```

Danach den Cache verwerfen: [Revalidierung](../api/revalidate.md).

# Wiederholen

`import:legacy` überschreibt keine vorhandenen Werte. Einzige Ausnahme: unveränderte Markdown-Texte aus früheren Läufen von `migrate.js` werden durch HTML ersetzt. Geänderte Rezensionen werden dabei neu veröffentlicht, offene Entwurfsänderungen also vorher klären.
