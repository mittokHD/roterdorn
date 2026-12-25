---
type: Playbook
title: "Tests and CI"
description: "What the pipeline checks and how to run the tests locally"
resource: "../../.github/workflows/ci.yml"
tags: [tests, ci]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

# Pipeline

| Job | Checks | When |
|---|---|---|
| Docs (OKF bundle) | Frontmatter, links, indexes in `docs/` | every push |
| Frontend | Lint, types, unit tests, build | every push |
| Backend | Types | every push |
| E2E | Strapi, migration with test data, browser tests on desktop and mobile | every push |
| [Release](release.md) | creates tag and GitHub release | push to `main` when everything is green |
| Conventional Commits (`commits.yml`) | PR title and commits | pull requests |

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
