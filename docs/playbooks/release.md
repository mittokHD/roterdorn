---
type: Playbook
title: "Release"
description: "Automatische SemVer-Releases beim Merge nach main"
resource: "../../.releaserc.json"
tags: [git, release]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

# Ablauf

1. Pull Request `dev` → `main` mit Merge-Commit mergen ([Git-Workflow](git-workflow.md)).
2. Die Pipeline läuft. Sind alle Jobs grün, berechnet `semantic-release` die Version aus den Commits seit dem letzten Tag.
3. Es entstehen der Tag `vX.Y.Z` und ein GitHub-Release mit Änderungsliste.

# Regeln

- Ohne `feat`, `fix`, `perf` oder Bruch entsteht kein Release.
- Das erste Release ist `v1.0.0`.
- Die Änderungsliste steht unter GitHub → Releases. Es gibt keine CHANGELOG-Datei, und `version` in den `package.json` wird nicht geändert. So muss nach einem Release nichts von `main` nach `dev` zurück.
- Die Werkzeugversionen sind in `.github/release/package-lock.json` festgeschrieben.

# Grenze

Ein Release ist kein Deployment. Nach dem Tag wird nichts ausgerollt.
