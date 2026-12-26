---
type: Playbook
title: "Release"
description: "Automatic SemVer releases on main and beta releases on dev"
resource: "../../.releaserc.json"
tags: [git, release]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

# Beta releases

Every green pipeline on `dev` with a `feat`, `fix`, `perf` or breaking change creates a pre-release `vX.Y.Z-beta.N`. `X.Y.Z` is the version the next release on `main` will get, `N` counts up.

# Procedure

1. Merge the pull request `dev` → `main` with a merge commit ([Git workflow](git-workflow.md)).
2. The pipeline runs. If all jobs are green, `semantic-release` calculates the version from the commits since the last tag.
3. The tag `vX.Y.Z` and a GitHub release with a list of changes are created.
4. **Merge `main` back into `dev`:** pull request `main` → `dev`, title `chore: merge main back into dev`. Without it `dev` does not know the new tag and keeps numbering betas for a version that is already released.

# Rules

- Without `feat`, `fix`, `perf` or a breaking change there is no release.
- The first release is `v1.0.0`.
- The list of changes is under GitHub → Releases. There is no CHANGELOG file, and `version` in the `package.json` files is not changed.
- The tool versions are pinned in `.github/release/package-lock.json`.

# Limit

A release is not a deployment. Nothing is rolled out after the tag.
