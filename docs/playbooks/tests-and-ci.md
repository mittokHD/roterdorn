---
type: Playbook
title: "Tests and CI"
description: "What the pipeline checks and how to run the tests locally"
resource: "../../.github/workflows/ci.yml"
tags: [tests, ci]
generated: { by: claude-code/2.1.358, at: 2026-12-25T22:30:00Z }
---

# Pipeline

| Job | Checks | When |
|---|---|---|
| Docs (OKF bundle) | Frontmatter, links, indexes in `docs/` | PR, push to `main`/`dev` |
| Frontend | Lint, types, unit tests, build | PR, push to `main`/`dev` |
| Backend | Types | PR, push to `main`/`dev` |
| E2E | Strapi, migration with test data, browser tests on desktop and mobile | PR, push to `main`/`dev` |
| [Auto-merge](git-workflow.md#auto-merge) | merges green PRs | PR into `dev`, no drafts |
| Audit | critical findings in production dependencies | PR, push to `main`/`dev` |
| CodeQL (`codeql.yml`) | security analysis of code and workflows | PR, push to `main`/`dev`, weekly |
| [Release](release.md) | creates tag and GitHub release | push to `main` or `dev` (beta) when everything is green |
| Conventional Commits (`commits.yml`) | PR title and commits | pull requests |

Pull requests are checked as merged with the target branch. A branch without a PR does not run through CI. The scripts are in `.github/scripts/`.

Actions are pinned to commit SHAs. Dependabot (`.github/dependabot.yml`) opens weekly update PRs for npm packages and actions against `dev`.

If a browser test fails, the report and the Strapi log are attached to the run as the artifact `e2e-report`.

# Locally

```bash
cd frontend && npm ci && npm run lint && npm run typecheck && npm run test:run
```

```bash
cd backend && npm ci && npm run typecheck
```

```bash
node .github/scripts/docs-check.mjs
```

E2E tests need the running project with at least one book review and a test account. They create test comments, so do not run them against production.

```bash
cd frontend && npx playwright install chromium && E2E_USER_EMAIL=... E2E_USER_PASSWORD=... npm run test:e2e
```
