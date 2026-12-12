---
id: T08-release
title: Release - the release file, the README, the notices
status: in-progress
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

- [x] M1 README and notices (executor on Sonnet, clock 11:38 to 11:45, 2026-12-12). Evidence:
  - `README.md` (about 190 lines) and `THIRD-PARTY-NOTICES.md` (60 lines) written; LF, ASCII,
    no user-home path, machine name or account name (searched for the account and machine
    names read from the environment at run time: no hit).
  - The product was built (`npm run build`: `script 99745 bytes, file 101213 bytes`) and a still
    taken at 1280x720 with `--hash "r=0&v=0"` (dodecahedron, strips, studio, panel open) and
    looked at: as the README describes it.
  - Commands the README gives, run from the build folder: `npm run build` (exit 0, the line
    above); `npm test` (188 tests, 188 pass, 0 fail); `npm run gate` (plans, imports, 188 unit
    tests, build, 30 of 30 browser runs; `gate: PASSED: all 5 members passed in 111.8 s`);
    `npm ci` was NOT run as written (the brief says install nothing, and it deletes and
    reinstalls `node_modules`): `npm ci --dry-run` was, and printed `up to date in 610ms`,
    exit 0, which does not exercise the install.
  - `node scripts/plans-check.mjs --unowned`: OK, with the three files in place.
  - The versions and licences in the notices were read from `node_modules/esbuild`,
    `node_modules/playwright`, `node_modules/playwright-core` and
    `node_modules/@esbuild/win32-x64` (`package.json`, `LICENSE.md` or `LICENSE`, `NOTICE`).
  - Keys table sources: `src/ui/keys.js` (SHORTCUTS, `keyAction`), `src/ui/index.js` (the key
    handler and Escape and `?`), `src/input/gestures.js` (`KEYS`, the zoom rule),
    `src/input/index.js` (the pointer handling), `src/ui/format.js` (`hiddenNotice`).
- [ ] M2 the release file

## 9. Surprises and discoveries

- The help card (`SHORTCUTS` in `src/ui/keys.js`) lists `P` with "Shift+P: the one before"
  but gives `B` only as "Next setting". `keyAction` also takes Shift+B (the setting before).
  The README lists both. Not fixed: not T08's path (T05's).
- The help card's line for `?` says "This card"; the handler also brings hidden controls back
  (`src/ui/index.js`). The README says so.
- The numbers in the README's "What was checked" rest on the gate as it stands (188 unit
  tests; 30 browser runs of 19 cases: Chromium 19, Firefox 6, WebKit 4, the file 1). A later
  change to the cases or the tests makes them stale; so does a new speed measurement.
- `AGENTS.md` "Start here" is stale in places (59 tests after T00, a fixture mode, a build that
  fails until T06): the orchestrator's file, reported, not edited.
- The design (section 6) allows at most twelve planted faults; T06's table has thirteen rows
  (the thirteenth was added during T07 for `solids-draw`). The README says thirteen.

## 10. Decision log

- D1 (M1): the README names no GPU model and no machine, only "a desktop with a discrete GPU,
  Windows 10", as the brief asked. It does give the browser versions Playwright 1.64.1 pins
  (Chromium 156, Firefox 157, WebKit 27.2), read from `playwright-core/browsers.json`.
- D2 (M1): the README gives no `release:copy` or `release:check` command, because M2 has not
  run them; it says the release file is put in place at the release.

## 12. Outcomes and retrospective
