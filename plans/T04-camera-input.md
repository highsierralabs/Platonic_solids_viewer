---
id: T04-camera-input
title: The view - turning, zooming, the way in and out
status: done
depends_on: [T00]
owns: [src/camera/**, src/input/**, dev/camera/**, tests/unit/camera/**,
       tests/unit/input/**, plans/T04-camera-input.md]
reads: [architecture.md, AGENTS.md, plans/README.md, src/contracts.js, src/core/**, dev/fixtures/**]
updated: 2026-12-12
---

# T04: the view

## 1. Purpose

How a user looks. They drag to turn the lamp's view (a mouse or one finger), zoom with a
wheel or a pinch, keep zooming to pass through the glass, look around from inside the
mirror room, and come back out. Left alone, the view turns slowly by itself. Nothing
jumps and the picture is never lost.

## 2. Context and orientation

- `architecture.md` R5 (with its examples of what is unacceptable), §3 idea 2: the
  viewpoint is settings (`yaw`, `pitch`, `dist`, `inside`, `spin`) in the store. The
  input module writes them with `store.set(patch, 'input')`; the camera turns settings
  into a `View` each frame and owns all smoothing. The auto show and the page address
  write the same keys, so the camera must ease to any new value from anywhere.
- The contract: `Camera`, `View`, `attachInput` in `src/contracts.js`; `viewRay` and the
  field-of-view rule in `src/core/vec.js`; the solids' inradius in `src/core/solids.js`.
- The renderer decides in the shader whether the eye is inside the solid, from the
  planes; `View.inside` is for the controls and the checks.
- Input facts for this machine are in `AGENTS.md` (wheel notches, buttons on move, two
  fingers as two pointers, thirds of a pixel in Firefox).

## 3. Scope

Owned: `src/camera/**`, `src/input/**`, their dev page and unit tests. Non-goals: keys
for actions and switches (T05), the picture (T01), the address (T06).

## 4. Interfaces

Provides `createCamera()` and `attachInput(element, store, options?)`. Consumes the
store and `solidData`. The camera reads `yaw`, `pitch`, `dist`, `inside`, `spin` and
`solid`; the input module writes `yaw`, `pitch`, `dist`, `inside`.

## 5. Plan of work

**M1. The way in and out.** The riskiest part: one continuous motion from an orbit
outside, through a face, to a look-around inside, and back, with no jump in position,
direction or field of view at either end, whatever the solid. Outside: the eye orbits
the centre at `dist`, looking at it, with a narrow field of view. Inside: the eye sits
near the centre, well clear of the walls for every solid (the tetrahedron's inradius is
a third), `yaw` and `pitch` turn the gaze, and the field of view is wide. The passage
eases position and field of view together over about a second and can be reversed
midway. Zooming in past the nearest `dist` goes inside; zooming out while inside comes
out; `inside` set from anywhere (a button, the show, an address) does the same. Proof:
unit tests that step the camera through the passage for each solid and bound the change
in position, direction and field of view between frames, at 60 and at 20 frames a
second; the eye never leaves the solid while `View.inside` is true.

**M2. Gestures.** Drag to turn, with the pitch held inside its range and no flip at the
poles; a release keeps a little momentum that dies away. Wheel and pinch to zoom, by
ratio, about the centre. Inside, a drag turns the gaze the way a hand expects (say which
way and why). Arrow keys turn, plus and minus zoom. A double tap or double click calls
`options.onDouble`; every use calls `options.onActivity`. The first cases are a user's:
a short drag, a slow one, a reversal, a drag begun at the edge of the window, one cut
off by `pointercancel` or by leaving the window, a second finger landing mid-drag and
lifting again, a pinch that ends one finger at a time. No gesture may select text,
scroll the page or open a context menu. Proof: unit tests of the gesture arithmetic
with synthetic events; a scratch script in Chromium (mouse, one finger, two fingers
through CDP), Firefox and WebKit (mouse) on the dev page, reading the hook.

**M3. Auto-rotation and easing.** `spin` turns the view slowly when nothing is held;
it adds a phase of its own and is not written to the store. A drag takes over at once
and the turn resumes smoothly after release. A setting changed from elsewhere is eased
to, the short way round for `yaw`; `snap(settings)` jumps (for the first frame and for
an address opened). `View.moving` is true while the view is easing toward the settings or carrying momentum; auto-rotation alone is not moving (T00-D9), so a check can wait for the view to settle with `spin` on. Proof: unit
tests; stills from the dev page a second apart with `spin` on and off.

## 6. Validation and acceptance

- `npm run check:task -- T04` exits 0.
- The unit tests of M1 to M3, each seen to fail once.
- The scratch gesture script's output in §8 for each engine, with what was not driven
  (two fingers outside Chromium).
- Stills along the passage in and out for the cube, the tetrahedron and the icosahedron,
  looked at: the picture is continuous.

Human checks: how the gestures feel on a real phone is the operator's.

## 7. Idempotence and recovery

Dev builds go to `.tmp/T04/`.

## 8. Progress

- [x] M1 the way in and out (2026-12-12)
- [x] M2 gestures (2026-12-12)
- [x] M3 auto-rotation and easing (2026-12-12)

Files: `src/camera/index.js`, `src/camera/spring.js`, `src/input/index.js`,
`src/input/gestures.js`, `dev/camera/demo.js`, `tests/unit/camera/camera.test.mjs`,
`tests/unit/input/input.test.mjs`. Scratch (ignored): `.tmp/T04/` (`mutate.mjs`,
`drive.mjs`, `stills.mjs`, `probe-touch.mjs`, their outputs and contact sheets).

Repairs, by behaviour (each a change after a check showed a fault):
- The passage's path: 1. The first version bent the eye all the way to the face's centre;
  the unit test measured a sideways speed of 6.3 units/s on the tetrahedron (the face
  centre is far from a vertex). Repaired by bending only as far as needed to cross at
  `CROSS_MARGIN` (0.45) of the face's inradius from every edge (`crossShare`). Passed.
- Momentum after a release: 1. At first the full release speed carried on (up to
  4 rad/s, about 1 rad extra after a quick 100 px drag in Chromium). Repaired by carrying
  on `MOMENTUM_GAIN` 0.35 of it, at most 2.5 rad/s. Passed.
- No behaviour needed a second repair.

### Evidence

`npm run check:task -- T04` (last run after every change): files 7, imports PASS, bundle 5
files, tests 37 of 37 passed; `check:task T04-camera-input: PASSED`.

Each unit test seen failing: `node .tmp/T04/mutate.mjs` copies `src/` and T04's two test
files into `.tmp/T04/mut/`, plants one fault at a time (33 faults: C1 to C13 in the camera
and spring, I1 to I20 in the input) and runs the tests: unmutated 37 tests, 0 failing;
"tests failed by at least one fault: 37 of 37". Examples: C1 (passage not eased) fails
the six M1 continuity tests; C2 (no bend) fails the crossing tests; C3 (yaw the long
way) fails the short-way test; C4 (spin never held) fails the drag-takes-over test; I8
(a lift re-baselines at 0,0) fails the second-finger test; I10 (cancel keeps momentum)
fails the cancel test; I14 (Ctrl, Alt, Meta keys taken) and I20 (a slider loses its
arrows) fail the key test.

Scratch gesture script `node .tmp/T04/drive.mjs <engine>` on the dev page (1280x720,
`s=cube&r=0&v=0&e=void`), reading the hook and the canvas:

| Case | Chromium (GPU) | Firefox | WebKit |
|---|---|---|---|
| mouse short drag (100 px, 16 ms a move) turns 0.486 rad plus momentum, picture changes | PASS (-0.854 in all; 42% of cells changed) | PASS | PASS |
| mouse drag back returns | PASS | PASS | PASS |
| slow drag of one-pixel moves with a reversal returns exactly | PASS | PASS | PASS |
| drag begun at the left edge turns; released outside the window; a later hover does nothing | PASS | PASS (moves outside the window not delivered: smaller turn) | PASS |
| ArrowLeft +0.08 yaw; = zooms in by a notch | PASS | PASS | PASS |
| double click calls onDouble once | PASS | PASS | PASS |
| right-button drag turns, no error | PASS | PASS | PASS |
| wheel in until inside: 20 samples on the way, none blank (lowest channel max 248, highest flat share 0.10) | PASS | PASS | PASS |
| inside, a drag right turns the gaze left (yaw up) | PASS | PASS | PASS |
| one wheel notch out comes out, none blank on the way, eye at 2.2 | PASS | PASS | PASS |
| one finger drag turns | PASS | not driven | not driven |
| second finger lands mid-drag: no turn, dist x 180/240; it lifts: the first drags on by exactly its own 10 px | PASS | not driven | not driven |
| pinch closing 200 to 100 px, lifted one finger at a time: dist x 2.000, no turn | PASS | not driven | not driven |
| a wide spread goes inside; closing comes out | PASS | not driven | not driven |
| touchCancel mid-drag: no momentum after | PASS | not driven | not driven |
| double tap calls onDouble once | PASS | not driven | not driven |
| a flick keeps some momentum | PASS | not driven | not driven |
| no page error, no console error | PASS | PASS | PASS |

Totals: Chromium 19 of 19, Firefox 11 of 11, WebKit 11 of 11 (final build).

Stills along the passage (`node .tmp/T04/stills.mjs`, Chromium on the GPU, the dev page's
clock paused and advanced 0.05 s a still, 32 stills in and 32 out, contact sheets
`.tmp/T04/passage-{cube,tetra,icosa}.png`), looked at: for all three the lamp grows, slides
a little sideways as the eye bends toward the face, the glass fills the view and the
lattice continues without a break into the inside view; going out the same backwards.
No still is blank or black; the frame never fills the view (the crossing is well inside
a face). Largest share of picture cells changed by more than 24 of 255 between two
stills 0.05 s apart: cube 0.38, tetrahedron 0.49, icosahedron 0.58 (the glass passing
the eye). Spin stills a second apart (dodecahedron): spin 0.5 changed 50% of cells,
`view.moving` false; spin 0 changed 0%. Phone size (412x915, cube outside and inside)
and 1280x720 (dodecahedron outside and inside) looked at: the lamp fits the width
upright; inside, the room fills the view without the stretch of a 124-degree height.

### Review round 1 repairs (2026-12-12, 11:46 to 12:07 by the clock)

Findings 1 (camera side), 3 and 9 of the outside review. First repairs of each behaviour;
none failed. Failed repairs, by behaviour: none.

- **Finding 1, the auto-rotation's angle (camera side).** `src/camera/index.js` gains
  `fold(settings) -> yaw | null` (additive; the contract's Camera typedef lists it as an
  optional member): it returns `settings.yaw` plus the phase, wrapped through the
  schema's `normalizeValue('yaw', ...)` (the store's own wrap), clears the phase, moves
  the eased yaw by the same angle and, when the camera has stepped the store's current
  yaw, records the folded yaw as already seen, so the fold is not taken as a change of
  the view (a turning lamp does not pause). The entry point (T06) calls it and writes the
  yaw. Test `R1 fold: ...` in `tests/unit/camera/camera.test.mjs`: a stop after 2.5 s
  across the seam, the picture unchanged for 2 s after the fold (under 1e-6 rad), a fresh
  camera snapped to the folded yaw faces the same way, and a fold mid-turn neither moves
  the picture nor slows the next frame's turn. On the code as it was: `TypeError:
  camera.fold is not a function`.
- **Finding 3, two fingers moved together.** `src/input/index.js`: the pinch is no longer
  read on each finger's move. `readPinch` reads the gap from both fingers' positions
  when both have moved since the last reading, or (one finger moving on its own) at the
  next animation frame, or when a finger moves a second time before the other has (then
  from the positions before that move). A finger lifting drops a half-read move. Tests
  (`tests/unit/input/input.test.mjs`): `R1: two fingers moved together inside ...` and
  `... outside: no zoom at all ...` (failing on the old code: inside `Expected values to
  be strictly equal` on `inside`; outside `dist was written: 3.8857...,3.4,3.8857...`),
  `R1: a real pinch closing inside takes the view out; a real spread outside zooms in by
  its ratio`, `R1: one finger moving while the other is held still is read once a frame`.
  All 21 earlier input tests pass unchanged. On the built product, Chromium with CDP
  touch (`.tmp/R1/two-fingers.mjs`, `s=cube&i=1&r=0&v=0&e=void`, fingers 80 px apart
  moved together 15 times by 10 px, 60 ms between moves): before the repair
  `inside 0` after the first move; after it `inside 1` after every move, then a pinch
  closing 200 to 100 px took the view out (`inside 0`).
- **Finding 9, momentum after a new viewpoint.** `attachInput` subscribes to the store
  and stops the momentum when yaw, pitch, dist or inside change from any source but
  `'input'`; `detach` unsubscribes. Test `R1 (finding 9): a flick's momentum stops when
  the view is set from elsewhere` (sources link, show, ui, main); on the old code: `link:
  the yaw set was pushed off by the momentum`.

`npm test`: 207 of 207 (input 26, camera 17). Gate: PASSED, 30 of 30 cases (12:03).

- 2026-12-12, after the public release, at the operator's word (plan T10): `src/camera/index.js`: the camera turns at `turn ? spin : 0`; camera tests given the switch, and one test added.

## 9. Surprises and discoveries

- **CDP `touchEnd` lifts the fingers it lists** (Chromium 1248, `.tmp/T04/probe-touch.mjs`):
  `touchEnd([[620, 360, 1]])` lifted finger 1, not finger 2; a later `touchMove` naming
  finger 1 started a new touch (a pointerdown and pointerup with a new pointerId). The
  header of `tests/browser/lib/input.mjs` says "end with the fingers still down to lift
  only those", and `pinch(..., { liftOneByOne: true })` says it lifts "the second finger
  first", but it lists finger 1 in its first `touchEnd`, so it lifts the first finger
  first. Either way it lifts one at a time, so the pinch case still tests what it means
  to; T00's comment is the part that is wrong. Reported, not fixed (T00's file).
- **Chromium delivers touch moves aligned to animation frames:** a read of the hook right
  after `Input.dispatchTouchEvent` can come before the move is handled. Wait a frame
  (about 60 ms was enough) before reading.
- **Firefox (Playwright) does not deliver mouse moves outside the viewport** during a
  drag; the drag turns only while the pointer is over the page, and the release outside
  still ends it.
- **The fixture host shows the crossing well**: the lattice is continuous through the
  glass in the fixture; whether the real renderer (T01) is continuous there too is T06's
  to see.

## 10. Decision log

- **D1 The passage is one weight with a gaze that never changes.** The eye is always at
  r times back(yaw, pitch) bent toward a face (below), looking along -back; r goes from
  dist to `EYE_IN` 0.2 of the inradius, and the field of view from `FOV_OUT` 0.75 to the
  inside value, both with a critically damped spring (omega 6: 90% in 0.65 s, settled in
  about 1.5 s). Reversing midway keeps the velocity continuous. Lost: a separate "look
  around" mode with the eye at the centre (the eye moves round a small sphere instead).
- **D2 The eye crosses the glass well inside a face**, not wherever the line of sight
  meets it: otherwise a passage along an edge would fill the view with frame (dark) or
  a strip of LEDs for a frame or two. The face is the one the view points at when the
  passage starts, kept until it ends. The bend is a smooth weight k(r) (0 at both ends,
  1 at the crossing) times a share q, so position and speed stay continuous. Known
  limit: switching the solid *during* a passage can move the eye by up to the bend
  (q changes with the faces); the show changes solids under its fade.
- **D3 Inside, a drag grabs the room**: right turns the gaze left (yaw up), down tilts it
  up (pitch down), as in a panorama viewer, and the rate is the inside field of view per
  shorter side, so the room stays under the finger. Outside, a drag grabs the lamp (right:
  yaw down; down: pitch up), 3.5 rad per shorter side. Keys follow the lamp outside and
  the gaze inside, which comes to the same signs: Left yaw up, Up pitch down.
- **D4 Zooming in past the nearest distance goes inside** only after a push of 0.1 in
  ln(dist) beyond it (one wheel notch is 0.12), so a fast wheel does not fall through the
  glass on the way to the nearest view. Inside, zooming in does nothing more; zooming out
  one notch (or a pinch closing by 10%) comes out to at least dist 2.2.
- **D5 Easing limits.** Yaw and pitch: spring omega 18, at most 8 rad/s, speeding up at
  most 40 rad/s/s; distance by ratio: omega 12, 3 a second in ln(dist), 20/s/s; inside
  distance (a solid change): omega 6. A far change (the show, a control) is a smooth swing
  of about half a second; yaw the short way round.
- **D6 Auto-rotation** is `spin` x 0.5 rad/s added as the camera's own phase. Any change
  of yaw, pitch, dist or inside holds it (it fades out in about 0.1 s); after 0.6 s with
  no change it comes back with a 0.6 s time constant. `snap` resets the phase.
- **D7 The inside field of view is narrowed on a tall or wide view** so the longer side
  spans at most `LONG_MAX` 2.0 rad (1.22 rad across the width at 412x915; unchanged at
  16:9). Uses the viewport `step` is given; without one, `FOV_IN` 1.4.
- **D8 Momentum** carries on 0.35 of the release's turning speed, at most 2.5 rad/s, time
  constant 0.25 s (at most 0.625 rad of extra turn); none after a rest of 60 ms. It is
  written to the store frame by frame by the input module (so the address and the show
  see it) and makes the camera's `moving` true while it runs.
- **D9 Double tap** is recognised from pointer events for all pointer kinds (two taps
  under 300 ms and 10 px each, the second within 450 ms and 30 px), not from `dblclick`,
  so a mouse and a finger behave alike and it is called exactly once.
- **D10 The auto-rotation's angle is handed over by the camera (`fold`), not written by
  it** (review round 1, D-16 of the design). Alternatives: a camera that writes the store
  itself (the camera has no store and should not gain one), or the entry point adding a
  returned phase to the store's yaw (then the wrap and the "not a change" bookkeeping
  would live in two modules and could disagree, and a disagreement shows as a 0.6 s pause
  of the turn). Chosen: `fold` returns the yaw already wrapped as the store wraps it and
  marks it seen.
- **D11 The pinch is read from a whole set of finger positions** (review finding 3): when
  both have moved, at the next frame for one finger alone, or before a finger's second
  move. Alternative: once a frame only. Rejected because the earlier unit tests (and any
  page whose frames are slow) read the pinch between frames; the rule kept every earlier
  test unchanged and never reads one finger's move while the other's move of the same
  event is still to come.
- **D12 Momentum yields to any other source's change of the view** (review finding 9).
  A fold of the auto-rotation (source `'main'`) also stops it; it is written only with the
  address, 250 ms after the last change, so in practice not during a flick.

## 11. Contract change requests

None.

## 12. Outcomes and retrospective

Delivered: `createCamera()` and `attachInput(element, store, options?)` as the contract
types them. All three milestones done, with the evidence in §8.

What the integrator (T06) needs to know:
- Call `camera.snap(settings)` on the first frame and after an address is opened, and
  `camera.step(dt, settings, { width, height })` each frame with the CSS size (the size
  narrows the inside field of view). A step before any snap snaps.
- `attachInput(canvas, store, { onDouble, onActivity })` listens on the element
  (`pointerdown`, `pointermove`, `pointerup`, `pointercancel`, `lostpointercapture`,
  `wheel` non-passive, `contextmenu`, `selectstart`, `dragstart`) and on the element's
  window (`keydown`, `blur`); it returns `detach`. It runs its own animation frames only
  while momentum lasts. It focuses the canvas on a press (the shell gives it a tabindex).
  It handles only the arrows and `+ = - _` without Ctrl, Alt or Meta, and leaves a key
  alone when another handler prevented it first or when it is typed into a field or a
  slider-like control. `onActivity` is called on every press, drag move, wheel event and
  handled key (often: keep it cheap). `onDouble` is called once per double tap or click.
- `View.inside` is read from the geometry, so it turns true part way through the
  passage, when the eye crosses the glass, not when the setting changes.

Not verified: two fingers outside Chromium (Firefox and WebKit have no multi-touch
driver here); a real touch screen and how the gestures feel (the operator's); the real
renderer at the crossing (T01's, seen only in the fixture host); a trackpad's pinch
(arrives as wheel events with Ctrl in Chromium: handled as fractional notches, not
driven); pen input.
