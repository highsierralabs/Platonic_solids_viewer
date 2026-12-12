---
id: T07-polish
title: Polish - the product as a person meets it
status: ready
depends_on: [T06]
owns: [plans/T07-polish.md]
reads: [architecture.md, AGENTS.md, plans/README.md, src/**, tests/**, scripts/**]
updated: 2026-12-12
---

# T07: polish

## 1. Purpose

The difference between a build that passes and one that looks finished. One pass, alone,
over every main state of the built viewer at a desktop size and at a phone size, fixing
what looks or feels unfinished, from a list kept since the first picture.

## 2. Context and orientation

- This task runs after integration and the stranger's pass and before the review round,
  with nothing else running. The round then reads the product as it will ship.
- It owns no path but this plan. In any module it may change numbers, colours,
  lighting, layout, styles, motion, defaults and wording, and how a thing is drawn or
  laid out where an item needs that. It changes no commitment (`architecture.md` §1), no
  contract, no formula's meaning and no check's threshold. An item that needs one of
  those is reported to the orchestrator and written down as left, with the reason.
- The reference photographs in `.tmp/ref/` are the look the lamp is measured against.
- Work from the production build (`npm run build`, then `scripts/shot.mjs` on `dist/`),
  never from a dev page.

## 3. Scope

Every main state at its first view and deep in use, at 1280x720 and 412x915: each solid
outside and inside, both LED styles, the nine presets, the three settings, the panel
open, folded and hidden, the notices, the help card, the auto show's cut, sound mode's
states, the no-WebGL2 message. Non-goal: anything the design left out.

## 4. Interfaces

None of its own.

## 5. Plan of work

Read the clock when you start and before you report. The floor is 45 minutes of work and
the deadline 90: do not report before the floor while an item that is yours to do is
undone.

1. Build, and take the "before" stills of every state at both sizes into `.tmp/T07/before/`.
2. The weakest state first. Then what a person meets in the first minute: the first
   view, the controls, the first thing they do. Then the rest in the order a person
   would notice.
3. Each change is a line in §8: what, where and why. After each group of changes,
   rebuild and look again.
4. Take the "after" stills into `.tmp/T07/after/`. Run `npm run gate`. A case that fails
   because the look was changed on purpose is reported to the orchestrator with the
   case's id; do not edit a case.

An item stays left for one of three reasons, written beside it: it would change a
commitment, a contract, a formula's meaning or a check's threshold; two tries at it
failed; or it is a matter of taste for the operator.

## The list

Kept by the orchestrator from the first picture; the stranger's pass adds to it. Each
item has the still or the steps that show it.

- (from the prototype) The void must be black beside the lamp, not grey.
- (from the prototype) Dots must read as round LEDs from any side, not crescents.
- (from the prototype) The tetrahedron's lattice reads as tangled: see whether a lower
  default depth or a different default view serves it better.

- (T02) Studio: the stand is missing from the table's reflection.
- (T02, T01) Studio: the table's reflection of the lamp is nearly as bright as the lamp
  at phone size.
- (T02) Studio: the room above the horizon is plain dark apart from the soft lights.
- (T02) Studio: in the default view the stand's ring base is cut by the bottom edge.
- (T02) Studio: from straight below the ring hides part of the lamp.
- (T02) Space: the nebula shows blocky patches and soft lanes.
- (T05) Phone: the open sheet covers the lamp's lowest part and its reflection.
- (T05) The help card lists keyboard shortcuts on a phone too.
- (T05) Desktop: the "controls hidden" notice overlaps the reflection slightly.
- (T01) A small black hole at the vanishing point when the bounce limit is low.
- (T01) A faint grey haze on the upper glass faces from the setting.
- (T01) Strips are thinner and less white than in the first photograph.
- (T01) Inside the icosahedron at the highest depth the corners show busy streaks.
- (T04) The sideways slide during the passage in is visible on the tetrahedron.
- (T03) Pulse brightens and dims the whole lamp at 0.5 Hz at the default speed: is it
  restful?
- (T03) Sparkle and chase are dark presets and light the studio little.
- (T03) The first picture: the LED chunk slows the shader compile; measure it on the
  product.

- (T01 M4) Space takes 2.4 to 2.6 s to its first picture, cold, against 1.3 s for the
  studio: the nebula's noise loop (psv_fbm3) is unrolled by the compiler; an exit that
  depends on a uniform cut the space program's compile from 1.74 s to 1.06 s in a
  scratch test.
- (T06) Nothing says the viewer is starting while the first program compiles (1 to 2.5 s
  of black under the controls).
- (T06) The show snaps the view at each cut: watch a cut as motion, not only as stills.

From the stranger's pass (2026-12-12, 35 minutes in three engines at 1280x720, 412x915
and 915x412; its stills are in the orchestrator's scratch outside the build) and the
orchestrator's own stills of the built product (`.tmp/RUN/insp/`):

- The weakest state, by the stranger: the black void with Aurora, Chase or Sparkle in
  discrete dots on the icosahedron: a dim, murky shape with sparse dots.
- Phone, upright, dark studio: a large blurry flat pink or cyan disc fills the empty
  upper half and the lamp is small beneath it.
- Dark studio from below (drag the picture up twice on the tetrahedron or the cube): the
  floor vanishes, the stand's dark ring sits over the lamp's underside, and a diagonal
  blue beam crosses the lower right. It recovers, but it looks unfinished.
- At 1280x720 and at 915x412 the stand's base is cut by the bottom edge, and the
  "controls hidden" notice lies over the stand (`.tmp/RUN/insp/cube-dots-studio.png`).
  At 915x412 the panel is open by default over the right third.
- After the "controls hidden" notice has faded (about 6 s) nothing says how to get the
  controls back, and a single click or tap does nothing. Show the notice again on a
  single click or tap of the picture while the controls are hidden.
- The passage inside takes 0.9 s (measured on the product: 145 frames in motion, the
  largest step 0.047 units a frame) and a newcomer read it as a hard cut. See whether a
  slower passage reads better.
- The panel is 1149 px of content in a 656 px window: sound mode, the auto show, Save
  PNG and Copy link are reached only by scrolling, and nothing shows that it scrolls.
- The section headings (LAMP, LEDS, VIEW, SOUND, AUTO SHOW, KEEP IT) and the text under
  each switch are small and dim.
- "Solid glow" flattens the lattice into one purple wash; the White palette at 200%
  brightness is blown out.
- Nothing on the screen says what the page is: the name is only in the tab title.
- The tetrahedron's stand legs look thin beside the other stands.
- The dark studio is very dark around the lamp: two soft lights and little else.

## 6. Validation and acceptance

- `npm run gate` passes after the changes.
- Before and after stills exist for every state at both sizes.
- §8 lists every change; every item of the list is done or left with one of the three
  reasons.

## 7. Idempotence and recovery

Stills are scratch. A change that made something worse is undone by editing it back, not
with git.

## 8. Progress

## 9. Surprises and discoveries

## 10. Decision log

## 12. Outcomes and retrospective
