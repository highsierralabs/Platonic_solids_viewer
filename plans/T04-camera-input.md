---
id: T04-camera-input
title: The view - turning, zooming, the way in and out
status: ready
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

- [ ] M1 the way in and out
- [ ] M2 gestures
- [ ] M3 auto-rotation and easing

Failed repairs, by behaviour: none.

## 9. Surprises and discoveries

## 10. Decision log

## 11. Contract change requests

## 12. Outcomes and retrospective
