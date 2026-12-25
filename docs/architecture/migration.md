---
type: Service
title: "Migration"
description: "Node-Skripte, die WordPress-Inhalte einmalig nach Strapi übertragen"
resource: "../../migration"
tags: [migration]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

# Skripte

| Befehl | Datei | Aufgabe |
|---|---|---|
| `npm start` | `migrate.js` | Legt Rezensionen mit HTML-Text an; vorhandene werden übersprungen |
| `npm run import:legacy` | `import-legacy.js` | Details, Redakteure, Genres, Begriffe, Weiterleitungen, Beiträge |
| `npm run import:covers` | `import-covers.js` | Titelbilder aus WordPress |

`legacy-source.js` liest die WordPress-Datenbank und schreibt nichts. `wp-html.js` setzt Absätze wie WordPress. `fixtures/wp-mini.sql` sind erfundene Testdaten für die Pipeline.

# Offene Punkte

- `import-covers.js` ist nicht getestet und nutzt noch den Strapi-4-Parameter `publicationState` (Strapi 5 verwendet `status`).

Ablauf: [Legacy-Import](../playbooks/legacy-import.md).
