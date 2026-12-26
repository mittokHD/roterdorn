# Change log

## 2026-12-26

* **Update**: [Security](architecture/security.md): only the Strapi role `Admin` grants access to `/admin`, `ADMIN_CROSSPOST_EMAILS` is gone; added Content Security Policy and HSTS, stricter checks for links and uploads. Docker Compose ports only listen on `127.0.0.1`.
* **Update**: [Release](playbooks/release.md): beta releases on `dev`; `main` has to be merged back into `dev` after every release.

## 2026-12-25

* **Update**: [Git workflow](playbooks/git-workflow.md) and [Tests and CI](playbooks/tests-and-ci.md): auto-merge moved to its own workflow, added dependency audit, CodeQL and Dependabot, actions pinned to commit SHAs.
* **Update**: [Git workflow](playbooks/git-workflow.md) and [Tests and CI](playbooks/tests-and-ci.md): automatic merge into `dev` when CI is green, Gemini review removed, CI runs on pull requests instead of every branch.
* **Update**: The website user interface is now available in German and English (`/en`); see [Frontend](architecture/frontend.md#languages).
* **Update**: Translated the knowledge base to English and renamed German folders and files.
* **Creation**: Created the knowledge base. The contents of `frontend/ARCHITECTURE.md` and `backend/ARCHITECTURE.md` were merged into it.
