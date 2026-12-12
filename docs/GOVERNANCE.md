# Repository governance

This repository follows the git governance baseline, version 1.1
(https://github.com/highsierralabs/Git_Governance/blob/main/BASELINE.md). Its thirteen
rules and its rules for parallel work apply as written. This page records the settings
it leaves open and anything this repository adds. A repository that runs parallel work
on task branches adds three rows: worktree location, task branch names, and whether
task branches are pushed.

| Setting | Value |
|---|---|
| Branch cycle | Direct commits on `main` |
| Who commits, and when | Only when the operator asks. (During the first build, up to tag `platonic-solids-viewer-v1.0.0`, the orchestrating agent committed each finished unit on its own, at the operator's standing request: the go-claude-go run of 2026-12-12. That request ended with the release) |
| Commit unit | One finished plan milestone or task |
| Id scheme | The subject opens with what the commit belongs to: `T05: ` or `T05 M2: ` for a plan's work, `RUN: ` for the run's own files (the design, the run log, the governance files; listed in `plans/README.md`). Enforced by `commit-msg` |
| Attribution | Off |
| Tag scheme | `platonic-solids-viewer-design-<n>` for the approved design and each approved revision of it; `platonic-solids-viewer-vX.Y.Z` for releases. Annotated, never moved |
| Line endings | LF-normalized (`* text=auto eol=lf`) |
| Gate command | `npm run gate`, which includes `node scripts/plans-check.mjs --unowned`. Before the foundation task has built the gate: `node scripts/plans-check.mjs --unowned` alone |
| Who pushes, and when | Only when the operator asks, to `highsierralabs/Platonic_solids_viewer`. (During the first build the orchestrator pushed at milestones and at the release, as the operator's brief asked) |
| A push publishes | Yes. The repository is public (MIT), and a push to `main` redeploys the site from the committed release file. The `pre-push` hook scans what is pushed |
| Gate-then-amend | Off |
| Parallel work | Shared tree. Each plan's `owns` list is its set of paths; the orchestrator holds RUN's |

## Hooks

The hooks live in `.githooks/` and are switched on once per clone:

    git config core.hooksPath .githooks

They validate only. They never stage, write or commit.

## Additions

- Every change goes through the plan that owns its path (`plans/`, one owner per path;
  `node scripts/plans-check.mjs --unowned` proves it).
- The design in `architecture.md` changes only as its "What is agreed" section says.
