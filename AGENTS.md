# AGENTS.md

Instructions for AI agents in this repository. Claude Code reads them via `CLAUDE.md`.

## Project

roterdorn.de, a review platform: `frontend/` (Next.js 16), `backend/` (Strapi 5, PostgreSQL 16), `migration/` (one-off WordPress import).

## Language

- English: documentation, code comments, log messages, test names, commit messages, pull requests and reviews.
- German: CMS content, legal texts and the admin area.
- German and English: the website user interface. Put every visible text into `frontend/lib/i18n/`, German first.
- German domain names (`rezension`, `kommentar`, routes such as `/buch`) stay: they are part of the schema, the API and public URLs.

## Knowledge

Check [docs/index.md](docs/index.md) before making changes (Open Knowledge Format). If behavior changes, update the matching file in `docs/` in the same pull request and add a line to `docs/log.md`.

## Commands

| Where | Check |
|---|---|
| `frontend/` | `npm run lint && npm run typecheck && npm run test:run && npm run build` |
| `backend/` | `npm run typecheck` |
| Root | `node .github/scripts/docs-check.mjs` |

Always install dependencies with `npm ci`. E2E tests and startup: [docs/playbooks/](docs/playbooks/).

## Git

- `main` holds releases, `dev` is integration. Work branches (`feat/…`, `fix/…`, `chore/…`) branch off `dev`, pull requests go to `dev`.
- Do not commit directly to `main` or `dev`, do not rewrite history.
- A PR into `dev` is merged automatically and without review once CI is green. Open unfinished work as a draft.
- Commit messages and PR titles follow Conventional Commits, details in [docs/playbooks/git-workflow.md](docs/playbooks/git-workflow.md).
- The pipeline assigns versions. Do not set tags, do not change `version` fields.

## Rules

- Do not commit secrets, `.env` files or database dumps. Test data is invented and lives in `migration/fixtures/`.
- Next.js 16 differs from older versions: read the guides in `frontend/node_modules/next/dist/docs/` before writing code.
- Strapi returns at most 100 entries per request: paginate.
- Output CMS HTML only via `renderReviewHtml`.
- List queries without full text and comments; comments only with `isApproved`.
- No `loading.tsx` above a page that calls `notFound()`.
- Every admin route checks the permission itself.
