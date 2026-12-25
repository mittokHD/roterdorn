---
type: Playbook
title: "Tests und CI"
description: "Was die Pipeline prüft und wie man die Tests lokal ausführt"
resource: "../../.github/workflows/ci.yml"
tags: [tests, ci]
generated: { by: claude-code/2.1.358, at: 2026-12-25T22:30:00Z }
---

# Pipeline

| Job | Prüft | Wann |
|---|---|---|
| Doku (OKF-Bundle) | Frontmatter, Links, Indizes in `docs/` | PR, Push auf `main`/`dev` |
| Frontend | Lint, Typen, Unit-Tests, Build | PR, Push auf `main`/`dev` |
| Backend | Typen | PR, Push auf `main`/`dev` |
| E2E | Strapi, Migration mit Testdaten, Browser-Tests auf Desktop und Mobil | PR, Push auf `main`/`dev` |
| [Gemini Review](git-workflow.md#review-und-auto-merge) | Diff des PR | PR aus eigenem Branch, keine Drafts |
| [Auto-Merge](git-workflow.md#review-und-auto-merge) | mergt freigegebene PRs | PR nach `dev` |
| [Release](release.md) | erzeugt Tag und GitHub-Release | Push auf `main`, wenn alles grün ist |
| Conventional Commits (`commits.yml`) | PR-Titel und Commits | Pull Requests |

Pull Requests werden im Merge-Stand mit dem Zielbranch geprüft. Ein Branch ohne PR läuft nicht durch die CI. Die Skripte zu Review und Merge liegen in `.github/scripts/`.

Schlägt ein Browser-Test fehl, hängen Bericht und Strapi-Log als Artefakt `e2e-bericht` am Lauf.

# Lokal

```bash
cd frontend && npm ci && npm run lint && npm run typecheck && npm run test:run
```

```bash
cd backend && npm ci && npm run typecheck
```

```bash
node .github/scripts/docs-check.mjs
```

E2E-Tests brauchen das laufende Projekt mit mindestens einer Buch-Rezension und ein Testkonto. Sie legen Testkommentare an, also nicht gegen die Produktion ausführen.

```bash
cd frontend && npx playwright install chromium && E2E_USER_EMAIL=... E2E_USER_PASSWORD=... npm run test:e2e
```
