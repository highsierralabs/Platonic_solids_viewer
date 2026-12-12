---
id: T06-integration
title: Integration - the entry point, the browser cases, the planted faults
status: ready
depends_on: [T00, T01, T02, T03, T04, T05]
owns: [src/main.js, tests/unit/main/**, tests/browser/cases/**, plans/T06-integration.md]
reads: [architecture.md, AGENTS.md, plans/README.md, src/**, dev/fixtures/**, scripts/**,
        tests/browser/lib/**]
updated: 2026-12-12
---

# T06: integration

## 1. Purpose

The viewer itself. After this task `npm run build` gives the one HTML file in which the
real renderer, settings, LED show, microphone, camera, controls and auto show work
together: full screen, the PNG still, the page address that holds the look, and a plain
message where WebGL2 is missing. And the gate's browser cases exist, each shown to fail.

## 2. Context and orientation

- `architecture.md` §3 "One frame", R6, R8, R9, R10, all of §6 (the verification table,
  the check budget, "Breaking it on purpose", the evidence harness).
- `dev/fixtures/demo.js` is the model for the entry point: the same wiring with the
  fixtures replaced by `src/render`, `src/scenes`, `src/leds`, `src/audio`, `src/camera`,
  `src/input`, `src/ui`, `src/show`.
- The other plans' Outcomes and Surprises say what each module does beyond the contract.
  Read them before wiring.
- The case module shape and the helpers are in `tests/browser/lib/`. Case ids are fixed
  by `.gcg/contract.json` once the orchestrator has written it from your list: a new or
  renamed case after that goes through the orchestrator.

## 3. Scope

Owned: `src/main.js`, `tests/unit/main/**`, `tests/browser/cases/**`. A defect in a
module is reported to the orchestrator with evidence, not fixed here. Non-goals: new
features; changes to the look (T07).

## 4. Interfaces

Consumes every interface of the contract. Provides the test hook `window.__psv` as the
contract types it, and nothing else.

## 5. Plan of work

**M1. Sound in a headless browser.** The least certain thing the checks need, so first:
a scratch page and script that give Chromium a loud WAV as its fake microphone
(`--use-file-for-fake-audio-capture`, a file written by the script: a tone that is on
for a second and off for a second) and Firefox its fake stream, and read an analyser
level that rises and falls with it. If Chromium's WAV path cannot be made to work in
two tries, the sound case runs in Firefox alone and the plan says so. Proof: the levels
printed.

**M2. The entry point.** `src/main.js`: decode the address into the store before the
first frame and `camera.snap`; create the modules; the frame loop (clock, `show.step`,
`audio.frame`, `camera.step`, `renderer.draw`); stop drawing while the tab is hidden and
never spend a large `dt` after it; write the address (the fragment, by `replaceState`,
a moment after the last change, never mid-gesture) and hear `hashchange`; `actions`:
full screen on the page's root element with its change event reported to the UI, the
still (`renderer.still`, a download named with the solid and the time, a notice), the
link to the clipboard with a fallback that selects it in a field, sound (`audio.start`
and `stop`, the state to the UI, `sound` set back to 0 when it is not `on`); a double
tap brings hidden controls back; without WebGL2 the fallback message is shown and the
controls are not. No listener, timer or stream is left behind. Proof: `npm run build`;
stills of the built file at both sizes; the file opened from disk in three engines with
no console message and no request.

**M3. The cases.** One module a case, following the table in §6 and inside the budget
(at most three cases a commitment before engines multiply them; the whole gate in ten
minutes or less: Chromium runs every case, Firefox and WebKit a smoke subset you name).
Each case reads what its row says it reads; a picture case compares within a stated
margin with something computed another way, never only with the backdrop. The first
gesture cases are a user's (a short drag, a slow one, a reversal). Then the faults:
each case is seen to fail on a fault in the thing it is about, and each output path of
§6 "Breaking it on purpose" is broken once on a copy built outside the tree (twelve at
most), with the table in this plan: the requirement and its path, the fault, the case
expected to catch it, what happened, what that leaves unshown. A fault every case
passes is closed with the crudest case that fails on it or named as resting on an
inspection. Give this milestone a deadline when you start it: half the time M2 and the
wave's product work took, as the orchestrator's brief states it.

## 6. Validation and acceptance

- `npm run check:task -- T06` exits 0; `npm run gate` passes, in ten minutes or less,
  and prints each member's time.
- The built file is one HTML file; its bytes are in §8.
- The fault table is complete: every row says what happened.
- Stills of the built product at 1280x720 and 412x915: first view, each setting, inside,
  controls hidden; looked at and described. Whatever looks unfinished goes under
  Surprises for the polish list.

Human checks: none here; the stranger's pass and the operator's devices follow.

## 7. Idempotence and recovery

`dist/` is rebuilt by every gate run. Mutant copies live in `.tmp/T06/` and are never
copied back.

## 8. Progress

- [ ] M1 sound in a headless browser
- [ ] M2 the entry point
- [ ] M3 the cases and the faults

Failed repairs, by behaviour: none.

## 9. Surprises and discoveries

## 10. Decision log

## 11. Contract change requests

## 12. Outcomes and retrospective
