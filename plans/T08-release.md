---
id: T08-release
title: Release - the release file, the README, the notices
status: ready
depends_on: [T07]
owns: [README.md, THIRD-PARTY-NOTICES.md, docs/release/**, plans/T08-release.md]
reads: [architecture.md, AGENTS.md, plans/README.md, docs/RUN_LOG.md, package.json]
updated: 2026-12-12
---

# T08: release

## 1. Purpose

Someone who finds the repository can run the viewer and knows what it is, how it was
built and what was and was not checked. The file they run is
`docs/release/platonic-solids-viewer.html`, byte for byte the gated build.

## 3. Scope

Owned: `README.md`, `THIRD-PARTY-NOTICES.md`, `docs/release/**`. No licence file: that
is the operator's decision. Nothing is published.

## 5. Plan of work

**M1. README and notices.** `README.md`: what it is; how to run it (open the release
file; the keys and gestures; what the page address holds; what the microphone is used
for and that a phone offers it only on a secure page); how it was built (the stack, the
commands, where the design and the run log are); "What was checked, and what was not",
taken from `architecture.md` §6 and §1's gaps, and brought up to date from the run log
when the review is done. `THIRD-PARTY-NOTICES.md`: nothing third-party is shipped in the
release file; the two development tools and their licences, read from the installed
packages. No screenshot is committed unless the orchestrator asks. No user-home path,
machine name or account name in either file.

**M2. The release file.** After the last product change and a green gate:
`npm run release:copy`, then `npm run release:check`. Proof: the check's output and the
file's bytes in §8.

## 6. Validation and acceptance

- `npm run release:check` passes; `node scripts/plans-check.mjs --unowned` passes with
  the three files in place.
- Every command the README gives was run as written.

## 8. Progress

- [ ] M1 README and notices
- [ ] M2 the release file

## 10. Decision log

## 12. Outcomes and retrospective
