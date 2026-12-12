---
id: T08-release
title: Release - the release file, the README, the notices
status: done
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
- [x] M2 the release file and the README brought up to date (executor on Sonnet, clock 12:31 to
  12:41, 2026-12-12), on the frozen product (no change under `src/`, `tests/`, `scripts/` or
  `package.json` since 93feeb9: `git diff --stat 93feeb9 HEAD` over them is empty). Evidence:
  - `npm run build`: `build: dist/platonic-solids-viewer.html  script 102539 bytes, file 104007
    bytes`. `npm test`: 207 tests, 207 pass, 0 fail (2.7 s). `node scripts/verify.mjs --list`:
    30 lines, 19 cases (Chromium 19, Firefox 6, WebKit 4, the file 1).
  - `npm run release:copy`: `release: copied 104007 bytes to docs/release/platonic-solids-viewer.html,
    sha256 56fab236313e68ec8dc3c05d9913da9fd07664c3755a29734bf6e35bd946abdb`.
  - `npm run release:check`: `release: the release file is the built file (104007 bytes, sha256
    56fab236313e68ec8dc3c05d9913da9fd07664c3755a29734bf6e35bd946abdb)`. Run again after the gate,
    which rebuilds `dist/`: the same line. `sha256sum` of the release file and of
    `dist/platonic-solids-viewer.html` agree (the same hash).
  - `node scripts/plans-check.mjs --unowned`: `OK`, with README, notices and the release file in
    place.
  - `npm run gate` (12:35:41 to 12:37:51): `gate: PASSED: all 5 members passed in 129.6 s; page
    dist/platonic-solids-viewer.html` (plans 0.1 s, imports 0.1 s, tests 2.7 s with 207 passed,
    build 0.1 s, verify 126.5 s with 30 cases, 30 passed, 0 skipped). Not run through
    `scripts/gcg-evidence.mjs`, so no receipt: the orchestrator's own runs hold the receipts.
  - Release file: 104,007 bytes, sha256
    `56fab236313e68ec8dc3c05d9913da9fd07664c3755a29734bf6e35bd946abdb`.
  - README numbers, each read from the tree or a command (old to new): unit tests 188 to 207
    (`npm test`); built file 101,213 (M1's plan; the README gave no byte count) to 104,007 bytes
    (`npm run build`), now stated in "Running it"; gate time "about two minutes" to about 130 s (129.6 s run
    here, 129.8 and 130.3 s in T06); planted faults 13 to 19 (rows of the two fault tables in
    `plans/T06-integration.md` section 6: 13 and 6); cases not tried against a planted fault 6
    to 4 (`led-controls` and `gesture-hygiene` now have faults); worst frame 8.3 ms p90 to 8.4
    (median 7.8 as before; `.tmp/T07/perf.mjs` on the final file, one run, 12:33); first picture
    after a cold start unchanged at 0.9 s to 1.5 s (`.tmp/T06/first.mjs`, void 0.88 s, studio 1.39
    s, space 1.49 s); sound correlation 0.99 to "0.98 and 0.99 in two gate runs" (0.98 in the run
    above, 0.99 in the orchestrator's run of 12:20); browser runs and cases unchanged at 30 and
    19 (`--list`). The README is 240 lines, ASCII, LF, and holds no user-home path, machine name
    or account name (searched for both names read from the environment at run time: no hit in
    README, notices, this plan or the release file).
  - Not changed: `THIRD-PARTY-NOTICES.md` (the tool versions and licences, the one-file rule and
    the import rule it describes are as they were; nothing in it was found wrong).

- 2026-12-12, after the public release, at the operator's word (plan T10): `README.md`: key R and auto-rotate in the features.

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
  (the thirteenth was added during T07 for `solids-draw`). The README said thirteen; with the six
  planted after the review's case repairs (T06's second table) it now says nineteen. That is
  seven over the design's twelve, each recorded in T06's plan.
- M2: the review's repairs made the M1 numbers stale (207 unit tests, not 188; 19 faults, not
  13; 4 cases never tried against a fault, not 6; a 104,007-byte file). The README's
  "What was checked" is brought up to date as of the gate run of 2026-12-12 12:35 to 12:37.
- M2: the README's `npm run gate` line says "about two minutes" and the checked section says
  about 130 s: both are the same run (129.6 s).
- M2: not checkable from the tree: the stranger's-pass facts "35 minutes" and "three browsers".
  The run log gives 09:50 to 10:24 (34 minutes) and "a Claude subagent with a browser" with "a
  small browser launcher"; the README repeats the orchestrator's brief.

- 2026-12-12, after the release, at the operator's word (plan T09): `README.md` rewritten as a showcase (what it is, a link to the site, pictures, how to use it); its sections "How it was built", "What was checked, and what was not", "Known limits" and the page address in full moved unchanged to `docs/BUILD.md`. The last paragraph of `THIRD-PARTY-NOTICES.md` now names the MIT licence. The release file is untouched.

## 10. Decision log

- D1 (M1): the README names no GPU model and no machine, only "a desktop with a discrete GPU,
  Windows 10", as the brief asked. It does give the browser versions Playwright 1.64.1 pins
  (Chromium 156, Firefox 157, WebKit 27.2), read from `playwright-core/browsers.json`.
- D2 (M1): the README gives no `release:copy` or `release:check` command, because M2 has not
  run them; it says the release file is put in place at the release. Superseded by D3.
- D3 (M2): the README names the release file as the file to open, says it is byte for byte the
  gated build and that `npm run release:check` proves it ("Running it"), and lists
  `npm run release:copy` in "How it was built" with `release:check` named in its comment. The `THIRD-PARTY-NOTICES.md` text was read again against the tree and left as it
  was.
- D4 (M2): the README's "Known limits" repeats, in its last bullet, the "Not verified" list
  above it, because the brief asked for the limit to stand on its own in that list; the longer
  account stays where it was.
- D5 (M2): two sentences the brief did not ask for were added, both from the tree: the shortcut
  keys also pause the auto show (T06 review repair, `src/main.js`), and `solids-draw` no longer
  catches a lamp drawn a quarter of its radius aside, only a third or more (T06 D9; the run
  log's decisions table).

## 12. Outcomes and retrospective

**Delivered.** `docs/release/platonic-solids-viewer.html`, 104,007 bytes, sha256
`56fab236313e68ec8dc3c05d9913da9fd07664c3755a29734bf6e35bd946abdb`, byte for byte the build the
gate passed (`npm run release:check`). `README.md` (240 lines) brought up to date: the numbers
the review's repairs moved, the way to run the release file, the review's two rounds and the
two other looks at the product, and a "Known limits" list. `THIRD-PARTY-NOTICES.md` was checked
and not changed. The gate passed on the frozen tree: 129.6 s, 207 unit tests, 30 of 30 browser
runs; `plans-check --unowned` printed OK.

**Not verified.** What the README says of the stranger's pass (35 minutes, three browsers) rests
on the orchestrator's brief, not on a file in the tree. The frame times and first-picture times
were measured once each on the final file with T07's and T06's scratch scripts, on one machine
(Chromium on its GPU), with no other session working. `npm ci` was not run (it reinstalls
`node_modules`); every other command the README gives was run as written: `npm run build`,
`npm test`, `npm run gate`, `npm run release:copy`, `npm run release:check`. Nothing was run
through the evidence harness, so this task has no receipt of its own. Still unverified, as the
README says: a real phone or tablet, the microphone with real sound, Safari on Apple hardware.

**Retrospective.** The README's counts go stale with every change to the tests or the cases; the
next change to either should start from this plan's list of numbers and where each was read.
