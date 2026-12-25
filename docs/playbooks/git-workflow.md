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
4. Pull Request nach `dev`. Alles Weitere läuft automatisch, siehe [Review und Auto-Merge](#review-und-auto-merge).
5. Release: Pull Request `dev` → `main`, immer mit **Merge-Commit**. Ein Squash würde alle Änderungen auf den PR-Titel reduzieren.

# Review und Auto-Merge

Jeder Pull Request aus einem eigenen Branch wird von Gemini geprüft; das Ergebnis steht als Kommentar am PR.

Ein PR nach `dev` wird automatisch mit Merge-Commit gemergt, wenn alles zutrifft:

- Gemini meldet keinen Blocker und hat alle Änderungen gesehen.
- Doku, Frontend, Backend und E2E sind grün, Titel und Commits folgen Conventional Commits.
- `dev` hat sich seit dem Testlauf nicht geändert (sonst "Update branch").
- Der PR ändert nichts unter `.github/`.

Sonst bleibt der PR offen, und ein Kommentar nennt den Grund.

- **Unfertiges als Draft öffnen.** Drafts werden weder geprüft noch gemergt.
- Nach `main` wird nie automatisch gemergt.
- Nicht an die API gehen `.env`-Dateien, SQL-Dumps und Lockfiles. Ändert ein PR solche Dateien oder Binärdateien, oder ist der Diff größer als 300.000 Zeichen, wird er von Hand gemergt.
- Ein Sprachmodell übersieht Fehler und lässt sich durch Text im Diff beeinflussen. Die `.github/`-Sperre schützt vor Versehen, nicht vor Absicht: Wer Schreibrechte hat, kann die Pipeline ändern.
- Schlägt das Review selbst fehl (etwa Kontingent erschöpft), den Job "Gemini Review" neu starten ("Re-run failed jobs").

## Einrichtung

Unter Settings, Secrets and variables, Actions:

| Name | Art | Zweck |
|---|---|---|
| `GEMINI_API_KEY` | Secret | Pflicht |
| `GEMINI_MODEL` | Variable | optional, sonst `gemini-4-hydrogen` |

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
