---
type: Playbook
title: "Git-Workflow"
description: "Branches, Pull Requests und Conventional Commits"
resource: "../../.github/scripts/commit-lint.mjs"
tags: [git]
generated: { by: claude-code/2.1.358, at: 2026-12-25T22:30:00Z }
---

# Branches

| Branch | Zweck | Änderungen kommen über |
|---|---|---|
| `main` | veröffentlichter Stand, hier entstehen Releases | PR aus `dev`, in Ausnahmen Hotfix |
| `dev` | Integration | PR aus Arbeitsbranches |
| `feat/…`, `fix/…`, `chore/…` | eine Aufgabe, von `dev` abgezweigt | |

# Ablauf

1. `git switch dev && git pull`
2. `git switch -c feat/meine-aufgabe`
3. Committen und pushen.
4. Pull Request nach `dev`. Alles Weitere läuft automatisch, siehe [Auto-Merge](#auto-merge).
5. Release: Pull Request `dev` → `main`, immer mit **Merge-Commit**. Ein Squash würde alle Änderungen auf den PR-Titel reduzieren.

# Auto-Merge

Ein Pull Request aus einem eigenen Branch nach `dev` wird mit Merge-Commit gemergt, wenn alles zutrifft:

- Doku, Frontend, Backend und E2E sind grün.
- Titel und Commits folgen Conventional Commits.
- `dev` hat sich seit dem Testlauf nicht geändert (sonst "Update branch").
- Der PR ändert nichts unter `.github/`.

Sonst bleibt der PR offen, und ein Kommentar nennt den Grund, bei roten Prüfungen mit Job und gescheitertem Schritt.

- **Unfertiges als Draft öffnen.** Drafts werden nicht gemergt.
- Nach `main` wird nie automatisch gemergt.
- Es gibt kein Review: Was die Prüfungen nicht abdecken, landet ungelesen in `dev`.
- Die `.github/`-Sperre schützt vor Versehen, nicht vor Absicht: Wer Schreibrechte hat, kann die Pipeline ändern.

# Hotfix

1. `fix/…` von `main` abzweigen, Pull Request nach `main`.
2. Danach `main` per Pull Request nach `dev` zurückführen.

# Commit-Nachrichten

Format nach Conventional Commits: `<typ>(<bereich>): <beschreibung>`. Der Bereich ist optional (`frontend`, `backend`, `migration`, `ci`, `docs`). Höchstens 100 Zeichen in der ersten Zeile.

| Typ | Wofür | Release |
|---|---|---|
| `feat` | neue Funktion | Minor |
| `fix` | Fehlerbehebung | Patch |
| `perf` | schneller | Patch |
| `docs`, `style`, `refactor`, `test`, `build`, `ci`, `chore`, `revert` | alles andere | keins |

- Ein Bruch der Kompatibilität (`!` nach dem Typ oder `BREAKING CHANGE:` im Text) erhöht die Major-Version.
- Eine Rücknahme mit `git revert` (Standardnachricht beibehalten) erzeugt ein Patch-Release.

# Prüfung

Lokal den Hook einmal je Klon aktivieren (braucht Node):

```bash
git config core.hooksPath .githooks
```

In Pull Requests prüft der Workflow `Commits` den Titel und alle Commits.
