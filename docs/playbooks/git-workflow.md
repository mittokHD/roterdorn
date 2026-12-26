---
type: Playbook
title: "Git workflow"
description: "Branches, pull requests and Conventional Commits"
resource: "../../.github/scripts/commit-lint.mjs"
tags: [git]
generated: { by: claude-code/2.1.358, at: 2026-12-25T22:30:00Z }
---

# Branches

| Branch | Purpose | Changes arrive via |
|---|---|---|
| `main` | released state, releases are created here (betas on `dev`) | PR from `dev`, hotfix in exceptions |
| `dev` | integration | PR from work branches |
| `feat/…`, `fix/…`, `chore/…` | one task, branched off `dev` | |

# Procedure

1. `git switch dev && git pull`
2. `git switch -c feat/my-task`
3. Commit and push.
4. Pull request to `dev`. Everything else runs automatically, see [Auto-merge](#auto-merge).
5. Release: pull request `dev` → `main`, always with a **merge commit**. A squash would reduce all changes to the PR title.
6. After the release: pull request `main` → `dev` ([Release](release.md)).

# Auto-merge

A pull request from a branch of this repository into `dev` is merged with a merge commit if all of this holds:

- All CI jobs (docs, frontend, backend, E2E, audit) are green.
- Title and commits follow Conventional Commits.
- `dev` has not changed since the test run (otherwise "Update branch").
- The PR changes nothing under `.github/`.

Otherwise the PR stays open and a comment names the reason, for failed checks with job and failed step.

- **Open unfinished work as a draft.** Drafts are not merged.
- Nothing is ever merged into `main` automatically.
- There is no review: whatever the checks do not cover lands in `dev` unread.
- CodeQL runs separately and does not block the merge.
- The check runs from `main` (`automerge.yml`, `workflow_run`), so a PR cannot change the rules for itself. Changes to the rules take effect with the next release.
- The `.github/` lock does not replace branch protection: without it, anyone with write access can still push directly or add workflows.
- Dependabot PRs are merged by hand.

# Hotfix

1. Branch `fix/…` off `main`, pull request to `main`.
2. Afterwards bring `main` back into `dev` via pull request.

# Commit messages

Conventional Commits format, in English: `<type>(<scope>): <description>`. The scope is optional (`frontend`, `backend`, `migration`, `ci`, `docs`). At most 100 characters in the first line.

| Type | For | Release |
|---|---|---|
| `feat` | new feature | minor |
| `fix` | bug fix | patch |
| `perf` | faster | patch |
| `docs`, `style`, `refactor`, `test`, `build`, `ci`, `chore`, `revert` | everything else | none |

- A breaking change (`!` after the type or `BREAKING CHANGE:` in the text) raises the major version.
- Reverting with `git revert` (keep the default message) creates a patch release.

# Check

Enable the local hook once per clone (requires Node):

```bash
git config core.hooksPath .githooks
```

In pull requests the `Commits` workflow checks the title and all commits.
