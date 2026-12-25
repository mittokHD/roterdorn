---
type: Playbook
title: "Release"
description: "Automatic SemVer releases on merge to main"
resource: "../../.releaserc.json"
tags: [git, release]
generated: { by: claude-code/2.1.358, at: 2026-12-25T21:50:00Z }
---

# Procedure

1. Merge the pull request `dev` → `main` with a merge commit ([Git workflow](git-workflow.md)).
2. The pipeline runs. If all jobs are green, `semantic-release` calculates the version from the commits since the last tag.
3. The tag `vX.Y.Z` and a GitHub release with a list of changes are created.

# Rules

- Without `feat`, `fix`, `perf` or a breaking change there is no release.
- The first release is `v1.0.0`.
- The list of changes is under GitHub → Releases. There is no CHANGELOG file, and `version` in the `package.json` files is not changed. So nothing has to flow from `main` back to `dev` after a release.
- The tool versions are pinned in `.github/release/package-lock.json`.

# Limit

A release is not a deployment. Nothing is rolled out after the tag.
