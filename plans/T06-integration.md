---
id: T06-integration
title: Integration - the entry point, the browser cases, the planted faults
status: done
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

### Planted faults (run 09:12 to 09:15)

`node .tmp/T06/mutate.mjs`: each fault on a copy of `src/` in `.tmp/T06/mut/<name>/`, built
with `scripts/build.mjs --entry`, the expected case run on it with `scripts/verify.mjs
--file` (Chromium unless named). Every fault was caught.

| Req and path | Fault (one text change) | Case | What happened | Left unshown |
|---|---|---|---|---|
| R1 trace | bounce loop ends after one bounce (`trace.js`) | `mirror-depth` | FAIL: depth 0 and 1 identical (ratio 1, one run a half) | a wrong reflection direction that still recedes |
| R2 LED shapes | dots drawn as strips (`trace.js` style test) | `led-style` | FAIL: share 0, dots 1 run | dot size and roundness |
| R2 pattern chunk | the LED clock never advances (`leds/index.js`) | `patterns-animate` | FAIL: every preset moved 0 | a single preset broken while the rest move (each is read, so it would show) |
| R4 scene chunk | space's two star layers multiplied by 0 (`space.js`) | `scenes-differ` | FAIL: 0 star points | the nebula's look |
| R3 sound path | `audio.frame` always silent (`audio/index.js`) | `sound-follows` | FAIL: state on, level span 0, correlation 0 | Firefox's side (it reads only a difference) |
| R5 camera | the camera ignores the yaw setting (`camera/index.js`) | `drag-turns` | FAIL: yaw changed, picture share 0 | pitch-only faults |
| R6 hide switch | the bar is never hidden (`ui/index.js`) | `hide-controls` | FAIL: the bar and its buttons keep a box | |
| R8 still | the still drawn with fade 0 (`main.js`) | `save-still` | FAIL: PNG mean 0,0,0 against 15.6,13.1,23.7 | |
| R9 address | `replaceState` never called (`main.js`) | `link-roundtrip` | FAIL: the address unchanged, six settings differ on the second page | |
| R7 show | the show never resumes (`show/index.js` idle) | `auto-show` | FAIL: resumed false after 20 s | the show's choice of looks |
| R10 one file | an image loaded at start (`main.js`) | `one-file` (file, chromium) | FAIL both: the scan finds `src=`; the page asks for the image | |
| R10 fallback | the fallback message never shown (`main.js`) | `no-webgl2` | FAIL: no box | |
| R1 camera uniform | the uniform `uCamPos` is the eye moved 0.5 along the camera's right axis, the hook's view unchanged (`core/gl.js` `standardUniforms`; `.tmp/T06/mutate-draw.mjs`, copy in `.tmp/T06/mut/eye-aside-0.5/`), run 2026-12-12 11:10 on the narrowed method (D9) | `solids-draw` | FAIL in Chromium: inside 0.575, 0.759, 0.659, 0.788, 0.841 (limit 0.85, all five); outside 0.030, 0.031, 0.032, 0.056, 0.036 (limit 0.03). At 1.0: inside 0.14 to 0.46, outside 0.09 to 0.18. At 0.35: FAIL on the tetrahedron's inside half only (0.756). At 0.25: PASS (inside 0.881 to 0.984, outside <= 0.003): the narrowed method's limit is between 0.25 and 0.35 of the circumradius (the 09:05 method already failed at 0.25, on the outside half, 0.03 to 0.064) | Firefox's and WebKit's side; a rotation or a fault in depth or zoom |

Review round 1, the cases (2026-12-12 12:12 to 12:14; `node .tmp/T06/mutate-r2.mjs`, output
in `.tmp/T06/mutate-r2.out`; each fault on a copy in `.tmp/T06/mut/<name>/`, the case run in
every engine it names). Each of the six was also run in its old form (copies in
`.tmp/T06/oldc/`, output in `.tmp/T06/mutate-r2-old.out`, Chromium) on the same mutant:
every old form PASSED, which is the review's point.

| Req and path | Fault (text change) | Case | What happened | Left unshown |
|---|---|---|---|---|
| R9 address, the turned angle (finding 15) | the camera's fold switched off: `fold` returns null at once (`camera/index.js`; `r2-fold-off`) | `link-roundtrip` | FAIL: the address `#v=0&e=void&r=0` (no yaw), gaze 0.2489 rad apart (limit 0.01), 25.8% of cells (limit 2%); the first half still passed. Old form: PASS | the fold on a press on the picture and on Copy link while turning (only the stop through the slider is driven) |
| R2 brightness control (finding 17) | the Brightness slider's input handler sets nothing for `bright` (`ui/index.js` `sliderRow`; `r2-bright-unwired`) | `led-controls` | FAIL: brightness ratio 1.00 (limit 1.5), the store's brightness 1 after both fills. Old form: PASS (2.42, set by the address) | a Hue or Palette control wired to nothing (driven the same way, not planted); keys on a focused slider |
| R4 space, the nebula (finding 20) | the nebula's colour multiplied by 0, its shade (the stars' dimming) kept (`scenes/space.js` `scn_background`; `r2-no-nebula`) | `scenes-differ` | FAIL: starless sky lift 0.19 (limit 4), spread 1.23 (limit 6); star points 228 (more than the product's 146, the dust no longer hides them). Old form: PASS | the nebula's look and placement; Firefox and WebKit (the case runs in Chromium) |
| R5 the product draws during gestures (finding 21) | `renderer.draw` skipped after the first press on the canvas; the loop, the hook's count and the DOM go on (`main.js`; `r2-draw-stops`) | `gesture-hygiene` | FAIL: the sampled block changed in 0 frames during the turning drag (limit 1); the hook's frames rose 740 (the count is after the skipped draw, so that half passed). Old form: PASS (its own sampler counted 717 frames) | the frames half on a loop that stops (the case's settle would then time out first, which is a fail but not by its assertion) |
| R6 the notice fades (finding 22) | the notice's fade timer set to 1e9 ms (`ui/index.js` `notice`; `r2-notice-stays`) | `hide-controls` | FAIL in Chromium and WebKit: after 7.54 s the notice still holds its 81 characters, opacity 1, visible. Old form: PASS | the fade of other notices (the still's, the microphone's) |
| R8 still, row order (finding 23) | the still copied upside down into a 2D canvas before `toBlob` (`render/index.js` `still`; `r2-still-flipped`) | `save-still` | FAIL in Chromium and Firefox: the PNG's thirds swapped (Chromium top 26.0, 23.3, 43.3 against the canvas's 12.1, 9.5, 19.1), the overall mean equal. Old form: PASS | a mirror left to right; WebKit (not in this case) |

Cases not seen failing on a planted fault (each was seen failing on its own method while
being written, which is not the same): `sound-unavailable`, `zoom-inside`, `fullscreen`,
`link-garbage` (`led-controls` and `gesture-hygiene` were added to the table above in
review round 1). `webkit.one-file` fails on a real fault (Surprises). Those four rows
rest on their descriptions and on the orchestrator's inspection for a fault in what they read.

## 7. Idempotence and recovery

`dist/` is rebuilt by every gate run. Mutant copies live in `.tmp/T06/` and are never
copied back.

## 8. Progress

Started 08:41 (clock). M3 started 08:53 with a deadline of 09:38 (45 minutes for cases
and faults together).

- [x] M1 sound in a headless browser (08:42). `.tmp/T06/m1.mjs` with `.tmp/T06/mic.html`
  (a bare `getUserMedia` + analyser page), a WAV written by the script (220 Hz at 0.8, 1 s
  on, 1 s off). Peaks of the analyser's time-domain signal (of 128) every 0.1 s:
  Chromium `on; 103 x10, 0 x9, 103 x11, 0 x9, 103 103` (rises and falls with the WAV);
  Firefox `on; 13` on every sample (a steady tone). Confirms AGENTS.md; no second try.
- [x] M2 the entry point (08:50). `src/main.js`; `npm run build` gives
  `dist/platonic-solids-viewer.html`, script 92,681 bytes, file 94,149 bytes. Unit tests
  `tests/unit/main/main.test.mjs` (5, on a stand-in page without WebGL2). Stills at both
  sizes in `.tmp/T06/shots/` (see Outcomes). Time to the first picture: see Surprises
  (far over the 1 s target).
- [x] M3 the cases and the faults (started 08:53, deadline 09:38). Nineteen case modules
  in `tests/browser/cases/` (helpers in `_util.mjs`), 30 runs across the engines; the
  table below. First full gate at 09:05: 26 of 30 passed in 309.7 s; failed
  `chromium.scenes-differ` (star region too small: 10 points in the gate against 24
  alone; the region was widened to both side quarters, 210 points),
  `firefox.solids-draw` and `webkit.solids-draw` (the glow band outside the outline was
  set in cells, too narrow at 640x360; set in CSS pixels), and `webkit.one-file` (the
  product defect under Surprises). Faults: `.tmp/T06/mutate.mjs`, table in §6.

Failed repairs, by behaviour: none (no repair of the product was made here).

### The cases

Chromium on the GPU at 1280x720 runs all of them; Firefox and WebKit (640x360) run the
smoke subset shown. Each description in its module states its margins.

| Id | Req | Engines | Reads | Method and margin, in short |
|---|---|---|---|---|
| `solids-draw` | R1 | chromium, firefox, webkit | picture, state (camera) | per solid in the void: >= 85% of cells > 20 px inside the outline projected in JS from the vertices and the hook's camera lit (luma > 6); <= 3% of cells more than 10% of the canvas's shorter side outside (72 px at 1280x720, 36 at 640x360) with a luma > 40 (D9; first 09:05 version: 40 px and luma > 6); the five differ pairwise in > 5% of cells (margin 8) |
| `mirror-depth` | R1 | chromium | picture | cube face on, depth 0 vs 1: two bright runs a half along the middle row at depth 0 (edge and its smaller image); depth 1 >= 1.3x summed luma inside the outline and >= 3x at the vanishing point |
| `led-style` | R2 | chromium | picture | strips vs dots differ in > 3% of cells; along the farthest edge, traced from the vertices and sampled at 120 points, dots >= 6 bright runs, strips <= 2 |
| `patterns-animate` | R2 | chromium | picture | each of nine presets holds at speed 0 (<= 1% of cells over margin 6 in 0.6 s), moves at speed 1 (> 2% in 1 s, or 2 s for a slow breath); pairwise > 2% |
| `led-controls` | R2 | chromium | picture | through the controls (Brightness and Hue shift sliders filled, Palette list chosen; review round 1): brightness 0.4 vs 1.6: luma >= 1.5x; Ember vs Ice red/blue >= 1.5x; hue 0 vs 0.5: > 20% of cells differ, largest channel within 35% |
| `sound-follows` | R3 | chromium, firefox | picture, state, page | still without sound; switched on by its control; Chromium with a WAV: level span >= 0.5, luma span >= 4, correlation >= 0.6 over 4 s; Firefox: on and > 2% of cells differ from sound off; off again by the control |
| `sound-unavailable` | R3 | chromium, webkit | page, state, picture | prompts denied / no microphone: status denied, unavailable or error, a notice, sound 0, control unchecked, presets still move |
| `scenes-differ` | R4 | chromium | picture | void black (largest channel <= 3) > 6 cells from the outline; >= 30 star points (full resolution) in space, 0 in the void; the nebula (review round 1): over the side quarters in 16 x 16 blocks, each block's brightest quarter left out, space's starless sky >= 4 luma over the void's and its channels >= 6 apart; studio's surface under the lamp >= 4 luma over the void's; back to studio matches over the lamp |
| `drag-turns` | R5 | chromium | picture, state | mouse short, slow (one-pixel), reversal; one finger: yaw falls and > 5% of cells change; back: yaw within 0.01 rad and <= 2% of cells differ |
| `zoom-inside` | R5 | chromium | picture, state | wheel in until inside: hook inside and lit share >= 0.9; a drag turns the gaze > 0.1 rad inside; wheel out: outside, lit share < 0.6 |
| `gesture-hygiene` | R5 | chromium | picture, page, state | drag out of the window, drag from the edge, spread and pinch (one finger lifted first): no sampled frame blank (centre block max > 30), no error, the solid control still answers; the product draws (review round 1): the hook's frames rise >= 30 over the gestures, and the centre block changes in >= 1 frame from the first drag's press to 300 ms after its release |
| `fullscreen` | R6 | chromium | page | button and F key enter and leave (fullscreenElement and aria-pressed) |
| `hide-controls` | R6 | chromium, webkit | page | hidden: 35 probe points find the canvas, nothing in the root has a box but the notice, the cursor class after 2.3 s; after the first hide the notice (with text) is gone 1 s after its own time (min(7000, 2600 + 40 x length) + 700 ms, 6.54 s here; review round 1): no text, opacity < 0.05, or hidden; back by H, Escape, double click and (Chromium) double tap |
| `auto-show` | R7 | chromium | state, picture | period 5 s: a change within 7 s and > 5% of cells differ; setting untouched; a drag pauses it 6 s; resumes within 20 s |
| `save-still` | R8 | chromium, firefox | the file's bytes, picture | the cube in the studio from the default view (review round 1; was the void), whose canvas thirds differ by > 8 in some channel: button and S: a PNG named with the solid, the canvas's size, mean within 4 a channel of the canvas's, and its top and bottom thirds each within 4 a channel of the canvas's same thirds |
| `link-roundtrip` | R9 | chromium | page, state, picture | changes by controls and gestures are in the address within 1 s; a second page on it has the same settings (0.001) and picture (<= 2% of cells); the copy button puts it on the clipboard; then (review round 1) auto-rotate on for 2 s, set to 0 by its slider, a third page on the address: gaze within 0.01 rad, picture <= 2% of cells |
| `link-garbage` | R9 | chromium, firefox | state, picture | a malformed address: every linked setting its default, no error, frames, a picture |
| `one-file` | R10 | file, chromium, firefox, webkit | file bytes, requests, page | one inline script and nothing that loads; from disk no request but itself, no error, a picture; Chromium served: only `/` asked for |
| `no-webgl2` | R10 | chromium, firefox | page, state | 3D disabled: the message has a box and names WebGL2, the controls are hidden, the hook ready with frames counting, no error |

- 2026-12-12 09:49, closed by the orchestrator: after the renderer repair (T01 M4) the gate passes in product mode, 35 of 35 required cases in 110 s, webkit.one-file among them (receipt 20261212T174716064Z-gate-5d0566). The built file is 96,142 bytes.

- 2026-12-12 11:08, reopened by the orchestrator for one case. solids-draw counts as lit, more than 40 px outside the outline, any cell with a luma over 6, and allows 3% of them: the icosahedron stands at 0.028 in Firefox and WebKit at 640x360 on the product as it is, and the glow of slightly brighter strips (polish, two tries) took it to 0.045 to 0.108. The case is about the lamp being drawn where the outline says, not about how far its glow reaches. Its method is to be narrowed so that glow does not trip it and a lamp drawn in the wrong place still does, shown by a planted fault.

- 2026-12-12 11:08 to 11:15, `solids-draw` narrowed (D9); only `tests/browser/cases/solids-draw.case.mjs` and this plan were written. The outside half now counts cells more than 10% of the canvas's shorter side outside the outline (72 px at 1280x720, 36 at 640x360) with a luma over 40 (was: 40 px, luma over 6), at most 3%; the inside half and the pairwise comparison are as they were; the description states all of it. Glow measured first with a scratch case (`.tmp/T06/cases/glow.case.mjs`), results in D9. Real build (`npm run build`, 100,468 bytes, then `node scripts/verify.mjs --only solids-draw`): PASS in all three engines. Chromium: inside 1 for every solid, outside 0, largest outside luma 1.1, 0.6, 1.7, 2.0, 2.7 (room under 40: 14.8x at the worst); Firefox and WebKit (same numbers): inside 1, outside 0, largest 3.1, 4.2, 6.1, 7.6, 11.5 (room 3.5x at the worst); minimum pairwise share 0.225 (Chromium), 0.285 (Firefox, WebKit) against 0.05. Planted fault: the row for the R1 camera uniform in §6; at 0.5 FAIL on both halves (inside 0.575 to 0.841 against 0.85, outside 0.030 to 0.056 against 0.03). `npm run gate` at 11:11 to 11:13: PASSED, all 5 members in 111.4 s, 30 of 30 cases. Failed repairs: none. Status set to `done`.

### Review round 1 repairs (2026-12-12, 11:46 to 12:07 by the clock)

Findings 1, 4, 6, 8 and 11 of the outside review, entry point side, in `src/main.js`.
First repairs; none failed. Failed repairs, by behaviour: none. The browser cases are not
touched (the second agent's); status stays `in-progress`.

- **Finding 1 (D-16).** `foldSpin()` asks the camera to fold the auto-rotation's angle
  (T04's `fold`) and writes the yaw it returns with source `'main'`. It runs when spin is
  set to 0 (in the store subscriber, not for a `'link'` change, after the show's snap),
  on a press on the picture (the canvas's capture `pointerdown`), and at the top of
  `writeAddress()` (which `copyLink` calls first), so whatever is written holds the angle
  on the screen. The fold made by `writeAddress` is marked (`folded`) and does not ask for
  another write, so a turning lamp does not rewrite the address every 250 ms. Proof on the
  built product (`.tmp/R1/link-spin.mjs`, Chromium on the GPU, `v=0&e=void`, auto-rotate
  on for 2 s, Auto-rotate set to 0 through `#psv-c-spin`, the address read and opened in
  a second page, canvases compared at 48 columns): before the repair the address was
  `#v=0&e=void&r=0` (no yaw), the second page's gaze 0.2654 rad from the first's, 26.1%
  of cells over 8 of 255 (largest 135.4); after it `#v=0&e=void&y=0.874&r=0`, 0.0000 rad,
  0.0% of cells (largest 0.1).
- **Finding 8.** Pointers down on the picture are a set of ids: added on the canvas's
  `pointerdown`, removed on `pointerup` or `pointercancel` anywhere in the window (capture
  phase) and on the canvas's `lostpointercapture`, cleared on blur; the count is its size,
  never below zero.
- **Unit tests** (`tests/unit/main/main.test.mjs`, the stand-in page without WebGL2):
  `R1 (findings 1 and 8): a press on the picture folds the turned angle into the address,
  written once the pointer is released anywhere` (for a release on the window, a cancel
  on the window and a lost capture; the address's gaze within 2e-3 of the picture's).
  On the old code: `the press folded nothing (yaw 0.5)`; on the new code with only the
  old canvas-only release listeners: `pointerup on the window: the address was not
  written after the release`. `R1 (finding 11): a frame that throws does not end the
  loop, and a run of failures logs one error` (old code: `Error: planted` out of the
  loop, no next frame).
- **Finding 6.** `sound(on)`: a start that resolves `'off'` (superseded, T03) does
  nothing; if a start resolves `'on'` while the setting is 0 it stops the audio; a
  rejection while the setting is 0 does nothing. A store subscriber holds the invariant
  whoever turns the setting off: sound set to 0 while the audio is `on` or `asking` stops
  it (a failure state such as `denied` is left for the controls to show). Built product,
  Chromium with the fake devices and `getUserMedia` held (first request 1.5 s and second
  0.2 s, and the other way), M pressed on, off, on (`.tmp/R1/keys-mic.mjs`): before, with
  the second request slower, the switch read 0 with the audio `on` and a track `live`;
  after, both orders end with the switch 1, the audio `on`, the mic status `on`, one live
  stream, the superseded stream `ended`.
- **Finding 4.** A window `keydown` listener registered after the input's (the controls
  listen on the document, earlier in the event's path): a key prevented by the controls
  or the input is use and pokes the show, except the show's own switch (the UI's
  `keyAction` for that key sets `show`); a key nobody prevented (Ctrl, Alt or Meta held,
  typed into a field, not bound) is ignored. Built product (`.tmp/R1/keys-mic.mjs`,
  `a=1&t=5&r=0&v=0&e=void`): `?` pressed with the show on, help open; before, the look
  changed under the card within 7 s (`dodeca/rainbow/neon` to `icosa/aurora/gold`); after,
  unchanged for 7 s. With the show off, A pressed: the show still changed the look within
  7 s, before and after.
- **Finding 11.** `tick` runs the frame in `frameBody` inside try/catch and always asks
  for the next frame while the page is visible; one console error for a run of failing
  frames, logged again only after a frame that succeeded.
- Checks: `npm test` 207 of 207 (main 7); `npm run build` 104,007 bytes; cold first
  picture studio 1.40 s, space 1.63 s and on a second run 1.49 s, void 0.87 s (the before
  build in the same session 1.40, 1.49, 0.88); `node scripts/verify.mjs --engine webkit
  --only one-file` PASS; `npm run gate` (12:01 to 12:03) PASSED, all 5 members in
  113.7 s, 30 of 30 cases.
- Not shown in a browser: finding 8 (unit test only), finding 11 with a real context lost
  during a compile, finding 9 after a real flick (T04's unit test only).

### Review round 1: the cases (2026-12-12, 12:08 to 12:21 by the clock)

Findings 15, 17, 20, 21, 22 and 23 of the outside review: six cases that could pass on a
defect. Only the six case modules and this plan were written; no case id was added or
renamed, `_util.mjs` is unchanged, the product is untouched. First edits; none was
narrowed after a failure on the product. Failed repairs, by behaviour: none.

- `link-roundtrip` (finding 15, and the case for finding 1's repair): after its first half,
  `e=void&v=0` typed in, the lamp turns 2 s, Auto-rotate set to 0 by `#psv-c-spin` (a
  fill), a third page opened on the address; gaze within 0.01 rad and <= 2% of cells.
  Product: gaze 0.0003 rad, 0% (alone and in the gate). D13.
- `led-controls` (finding 17): brightness, hue and palette now set by the controls
  themselves (sliders filled, the list chosen); the comparisons and margins as they were.
  Product: ratio 2.42, palette 4.98, hue share 0.297, hue peak 0.96 (the same numbers the
  address gave). D14.
- `scenes-differ` (finding 20): adds the starless sky (16 x 16 blocks of the side quarters,
  brightest quarter left out): space over void by >= 4 luma, space's channels >= 6 apart.
  Product: lift 14.11 and 14.18, spread 21.51 and 21.56 (alone, gate). D15.
- `gesture-hygiene` (finding 21): the hook's frames must rise >= 30 over the gestures, and
  the sampled centre block must change in >= 1 frame from the first drag's press to 300 ms
  after its release. Product: 765 and 778 frames, 65 and 74 changes. D16.
- `hide-controls` (finding 22): after the first hide, the notice is gone 1 s after its own
  time, computed from the UI's formula and the notice's text (81 characters: 6.54 s).
  Chromium and WebKit, once a run (about 5 s more each). D17.
- `save-still` (finding 23): the studio from the default view; the PNG's top and bottom
  thirds within 4 a channel of the canvas's thirds; the canvas's thirds must differ by > 8.
  Product: the PNG's thirds equal the canvas's to 0.1 in both engines (Chromium top 12.1,
  9.5, 19.1 and bottom 26.0, 23.3, 43.3; Firefox 14.2, 10.8, 22.6 and 27.8, 24.9, 45.5).
  The planted fault flips rows inside the renderer's `still` (in a copy), not the PNG
  decode. D18.
- Each case seen PASSING on the real build (`npm run build`, 104,007 bytes, then
  `node scripts/verify.mjs --only <id>`) in every engine it names, and FAILING on its
  planted fault (§6, review round 1 table, `.tmp/T06/mutate-r2.mjs`); the old forms
  passed on the same faults.
- `npm run gate` (12:14 to 12:16): PASSED, all 5 members in 130.3 s; verify 127.2 s; again after the descriptions were finished (12:18 to 12:20): PASSED in 129.8 s, verify 126.8 s;
  30 of 30 cases (113.7 s before this round: the notice waits and the spin wait, and the
  studio compile in `save-still`).
- Status set to `done`.

- 2026-12-12, after the public release, at the operator's word (plan T10): `src/main.js`: switching auto-rotate off folds the angle reached into the yaw; `link-roundtrip` switches the turn on by its address and off by the switch; one entry-point test given `o=1`.

## 9. Surprises and discoveries

- **The first picture takes 5 to 20 s, not under 1 s, and WebKit loses the context on
  the studio** (a defect in `src/render`, T01's; reported, not fixed here). Cold (a fresh
  browser each), from navigation to the first frame drawn, measured by
  `.tmp/T06/first.mjs` and `.tmp/T06/stills.mjs` on the built file at 1280x720:

  | Address | Chromium | Firefox | WebKit |
  |---|---|---|---|
  | default (studio) | 17.9 s, 18.5 s | 20.3 s, 19.8 s | 19.3 s, 19.4 s: "WebGL: context lost" and "the program for scene studio did not compile: program did not link" twice, picture black |
  | `e=space` | 11.2 s | | 12.7 s |
  | `e=void` | 5.0 s | 5.7 s | 5.7 s |
  | studio with the fixture LED chunk (`dev/fixtures/leds.js`) | 2.8 s | 2.9 s | |

  Chromium's second visit in the same browser is 0.1 s (its program cache); Firefox and
  WebKit pay it on every visit. Where the time goes: the shader compiler inlines every
  call. In `src/render/trace.js`, `rnd_edgeLight` has three `led_color` call sites (lines
  104, 129, 136); `rnd_room` calls `rnd_edgeLight` twice (194, 195); `rnd_room` is reached
  from `main` inside (248) and from `rnd_glass` (239); `rnd_glass` is called twice from
  `main` (266, the studio floor's mirror image of the lamp, and 271). So the studio
  program holds 3 x 2 x 3 = 18 copies of `led_color`, the void (whose `scn_hit` never
  reports gloss, so line 266 is dropped) 9. The levers are T01's: one `rnd_glass` call
  site in `main` (choose the ray, then trace once), and one `led_color` call in
  `rnd_edgeLight` (gather the position, edge and u, then colour once).
- **Firefox's fake stream is a steady tone** (M1): the sound case there reads "on" and a
  picture that differs from sound off, as AGENTS.md says.
- **`url(` in a scan matches `createObjectURL(`**: the one-file scan uses a word boundary.
- **A near edge's LEDs are behind its frame from outside**: `led-style` samples the
  farthest edge, seen through the glass. Sampling the nearest edge found no dots at all.
- **The star count of a small corner varies with the gate's order** (10 in the gate, 24
  alone, same scale 1): the nebula's dust dims stars and drifts with page time. Counting
  over both side quarters gives about 210.
- **The bloom reaches about 40 px past the outline** at 1280x720 and at 640x360 alike, so
  a margin set in cells fails at the smaller size.
- For the polish list (looked at, not T06's to change): at 1280x720 the default view cuts
  the studio's stand base at the bottom edge; at 412x915 with the panel open the sheet
  covers the lamp's lowest 20 to 25 px; during the 5 to 20 s first compile the page shows
  the controls over a black canvas with no word that it is starting.

## 10. Decision log

- **D1 The camera snaps on a show change that moves the view** (source `'show'` touching
  yaw, pitch, dist, inside or solid). The show cuts at the darkest point of its dip; an
  eased view would travel for about half a second after the fade comes back. Measured in
  `auto-show`: 50 ms polling after the cut, the hook's view reads `moving: false`.
- **D2 Pokes from the controls skip Hide, the show switch and its period.** T05 asks for a
  poke on any press inside `#psv-ui`; a poke on Hide would pause a show the user is
  setting up as a display piece for 10 s. T05's own D3 says hiding must not pause it.
- **D3 The still is drawn with `fade: 1`**: a still taken during the show's dip would
  otherwise be dark or black.
- **D4 Copy link writes the address first** and copies `location` without its fragment
  plus the encoded settings, so a copy made within 250 ms of a change is current. Where
  the clipboard is refused it tries `execCommand('copy')` on a hidden text area, and then
  shows a read-only field with the link selected (`#psv-link-field`, removed on blur or
  after 20 s).
- **D5 Without WebGL2 neither the controls nor the input nor the show is created** (the
  demo created the controls and hid them). Nothing on the page then answers a key.
- **D6 The address is not written while a pointer is down on the picture**; the write is
  put off by another 250 ms until the pointer lifts (a capture-phase counter on the
  canvas, reset on window blur).
- **D7 The frame loop stops on `visibilitychange` to hidden** and restarts with `prev` set
  to now, so the first `dt` after it is one frame, not the hidden time (it is also capped
  at 0.1 s). `frame.time` is forced to grow by at least 0.1 ms a frame. The microphone is
  stopped on `pagehide`.
- **D8 Sound that drops after it was on** (a track ends: the audio state `error`) sets
  `sound` back to 0 and tells the UI, checked each frame.
- **D9 `solids-draw`'s outside half counts a cell only when it is plainly a drawn lamp**
  (2026-12-12, after the reopening of 11:08; the case is about where the lamp is drawn,
  and how far its glow reaches is not that). Was: of the cells whose centre is more than
  40 CSS px outside the outline, at most 3% with a luma over 6. Is: of the cells more than
  10% of the canvas's shorter side outside (72 px at 1280x720, 36 at 640x360), at most 3%
  with a luma over 40. The inside half (85% of the cells more than 20 px inside, luma over
  6) and the pairwise comparison are unchanged. Why: a luma over 6 of 255 is the faint
  tail of the bloom, so the old half measured the glow, which does not scale with the
  window (it reaches about 40 px at both sizes), and the icosahedron had 0.028 against
  0.03 at 640x360. Measured on the product as built (100,468 bytes), the largest luma
  among the outside cells (at the new distance), per solid (tetrahedron, cube,
  octahedron, dodecahedron, icosahedron): Chromium 1.1, 0.6, 1.7, 2.0, 2.7; Firefox and
  WebKit (the two gave the same numbers) 3.1, 4.2, 6.1, 7.6, 11.5. At the old 40 px the
  largest were 6.0, 3.5, 6.5, 8.9, 10.8 (Chromium) and 2.5, 3.6, 5.6, 7.2, 9.9 (Firefox,
  WebKit). The threshold 40 is 3.5 times the worst case (the icosahedron at 640x360) and
  15 times the worst at 1280x720; no outside cell is over 40 and the share allowed (3%,
  kept; 43 to 54 cells) is not used. A stress, not a product: the brightness setting
  at 1.4 and at 2 (the largest) raised the worst glow to 17.6 and 24.7 (Firefox, WebKit)
  and 4.9 and 8.4 (Chromium), still under 40, while 203 and 337 of 1520 outside cells
  were over 6 (what the old method counted; it was not run on those). What the change
  gives up: a lamp displaced sideways is now caught from between 0.25 and 0.35 world units
  of eye shift (the 09:05 method caught 0.25, on the outside half, by cells over 6), see
  the fault table in §6. The allowed share could be cut, but it buys nothing at 0.25 (<= 0.003) so it was
  left. Three runs of the case on the built product (Chromium, Firefox, WebKit) pass;
  the numbers are in the Progress entry.
- **D10 The address is written with the angle folded in, at the moment it is written**
  (review round 1, D-16). Alternatives: fold every frame (the store, its subscribers and
  the show would see a change every frame), or fold only on the three named events (a
  link written while the lamp turns would then lack the angle). The fold inside
  `writeAddress` is marked so it does not schedule another write.
- **D11 A key is use when the page acted on it, read from `defaultPrevented`** after the
  controls and the input have handled it (review finding 4), instead of a second list of
  the keys in the entry point. The show's own switch is found with the controls' own
  `keyAction`. Hide (H) does poke the show, as the brief reads; the Hide button does not
  (it is in `NOT_USE`). Recorded, not changed.
- **D12 The invariant on sound is held in two places** (finding 6): the start's
  callback (a stale request does nothing; `on` with the setting 0 stops) and a store
  subscriber (the setting set to 0 while the audio is on or asking stops it).
- **D13 `link-roundtrip`'s turned angle: gaze within 0.01 rad, picture within its existing
  2% of cells** (review round 1). The address holds the yaw to three decimals, so a
  correct fold can be up to 0.0005 rad off; the product gave 0.0003 rad (twice) and 0% of
  cells; the switched-off fold gave 0.2489 rad and 25.8% (before finding 1's repair the
  product gave 0.265 rad and 26%). 0.01 rad is 20 times the rounding and 25 times under
  the fault. The slider is filled (Playwright sets the value and sends input and change),
  as `.tmp/R1/link-spin.mjs` did; the fill worked on the first try, so no fallback is in
  the case.
- **D14 `led-controls` drives the controls with a fill and keeps its margins.** A fill is
  what a drag ends with (the value, then input and change); keys on a focused slider
  would step 0.05 at a time and take 24 presses for 0.4 to 1.6. After each change: 200 ms,
  the view settled and three frames. The numbers equal the address-driven ones (2.42,
  4.98, 0.297, 0.96), so the margins (1.5x, 1.5x, 20%, 35%) keep their room; the
  disconnected brightness gave 1.00.
- **D15 The nebula's margins: lift >= 4 luma, spread >= 6.** Measured on the product
  (Chromium, the dodecahedron, spin and speed 0): starless sky in space 28.4, 8.4, 29.9
  (mean RGB), in the void 0.06, 0.05, 0.16; lift 14.11 alone and 14.18 in the gate, spread
  21.51 and 21.56. Without the nebula: lift 0.19, spread 1.23. The margins leave 3.5 times
  room on the product and are 20 and 5 times what the stars alone give. The brightest
  quarter of each 16 x 16 block is left out because a star point is a few pixels of 256;
  the nebula drifts with page time (0.004 a second), which the two page ages measured
  here (about 5 s and the gate's) did not move.
- **D16 `gesture-hygiene`: frames >= 30, block changes >= 1.** The 30 is the case's old
  number, now read from the hook (the product gave 765 and 778 over about 3 s of
  gestures). One change of the centre block's checksum in the window from the first
  drag's press to 300 ms after its release (the view eases on after a release): the
  product gave 65 and 74, the stopped draw 0. The block is static at spin and speed 0, so
  a change there is the turn.
- **D17 The notice's wait is the UI's own formula plus 1 s, measured from the click.**
  `notice()` in `src/ui/index.js` keeps a notice min(7000, 2600 + 40 x length) ms and
  clears its text 700 ms later; the case reads the text at the click and waits until
  1 s past that. Gone means no text, an opacity under 0.05, or hidden; the product
  cleared the text in both engines. Run in both engines the case names: about 5 s each.
- **D18 `save-still` reads thirds, in the studio.** Within 4 a channel (the case's existing
  margin) for each third; the canvas's thirds must differ by more than twice that, or a
  flip could not show (24.2 in blue in Chromium, 22.9 in Firefox). The thirds are whole
  rows of cells (18 rows, 6 a third) and the same pixel rows of the PNG (240 at 720, 120
  at 360). The product's PNG thirds equal the canvas's to 0.1; flipped, they are swapped
  (13.9 to 24.2 apart). The studio adds its compile to the case's first open (timeout
  raised to 120 s; it opened in about 1 to 2 s here with the program cache warm).

## 11. Contract change requests

## 12. Outcomes and retrospective

State at 09:20: everything in the plan of work is done; the gate is NOT green, on one case,
`webkit.one-file`, which fails on a real defect of the product that is T01's to repair
(Surprises, first item). The plan stays `in-progress` until a gate run after that repair is
green; nothing in T06's paths is expected to change for it.

Acceptance (§6), from runs made here:

- `npm run check:task -- T06`: PASSED (22 files, imports, bundle, 5 unit tests).
- `npm run gate` (09:15 to 09:20): plans 0.1 s, imports 0.1 s, tests 1.2 s (188 passed),
  build 0.1 s, verify 308.8 s: 30 cases, 29 passed, 1 failed (`webkit.one-file`: "WebGL:
  context lost", "the program for scene studio did not compile: program did not link",
  canvas max 0). Total 310.2 s, inside the ten minutes. Per case, Chromium: auto-show
  27.4, drag-turns 6.3, fullscreen 0.5, gesture-hygiene 4.3, hide-controls 4.3,
  led-controls 0.8, led-style 0.5, link-garbage 18.3, link-roundtrip 3.2, mirror-depth
  1.4, no-webgl2 0.7, one-file 0.5, patterns-animate 18.2, save-still 0.6, scenes-differ
  11.8, solids-draw 0.7, sound-follows 12.5, sound-unavailable 6.3, zoom-inside 5.7;
  Firefox: link-garbage 20.1, no-webgl2 1.5, one-file 20.1, save-still 5.8, solids-draw
  6.2, sound-follows 8.3; WebKit: hide-controls 9.1, one-file 93.5 (failed),
  solids-draw 10.1, sound-unavailable 6.4; file: one-file 0.0. Most of the time is the
  shader compile (Surprises).
- The built file is one HTML file: `dist/platonic-solids-viewer.html`, 94,149 bytes
  (script 92,681).
- The fault table is complete (§6): 12 faults, 12 caught.
- Stills of the built product (`.tmp/T06/shots/`), looked at:
  - first view 1280x720 (studio, panel open at the right): the dodecahedron in strips
    with its pentagon lattice receding, rainbow neon, the dark frame, the stand's ring
    base cut by the bottom edge, soft magenta and blue backdrop lights; the panel does not
    reach the lamp.
  - first view 412x915 (panel folded): the lamp in the middle, its mirror image in the
    table below it, the bar at the top; nothing covers the lamp.
  - void 1280: black round the lamp, a glow only near it. Space 1280: stars and a violet
    nebula round the lamp. Studio, void and space at 412: the same, readable.
  - inside the cube in dots 1280: rows of round dots receding into a grid in every
    direction, large near the eye; inside the dodecahedron 412: the pentagon room to
    great depth.
  - controls hidden at both sizes (after 7.5 s): only the picture, the notice faded.
  - panel open at 412x915: the sheet starts just below the lamp and covers its lowest
    20 to 25 px (polish list).
  - icosahedron in dots in the void at both sizes: taken, not described further.
  - Every one of those pages logged no error or warning and made one request (itself).
- Time to the first picture, per engine (target under 1 s, §5): 18 s Chromium, 20 s
  Firefox, 19 s WebKit with the studio (WebKit then fails to link the studio program);
  5 to 6 s in the void; 11 to 13 s in space. Where the time goes is under Surprises.

Not verified: a real microphone, room or music; full screen's window size (headless);
the clipboard fallback field (Chromium granted the clipboard, so the field never
appeared); `pagehide` stopping the microphone and the hidden-tab stop of the loop in a
browser (only the unit test's stand-in page); a context lost and restored; the copy and
still in WebKit; two fingers outside Chromium; a phone; how the show looks over a long
run; the snap on a show change was measured (`moving` false after the cut), not watched
as motion. Seven cases were not seen failing on a planted fault (§6).
