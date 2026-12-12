---
id: T02-scenes
title: The three settings - studio, void, space
status: ready
depends_on: [T00]
owns: [src/scenes/**, dev/scenes/**, tests/unit/scenes/**, plans/T02-scenes.md]
reads: [architecture.md, AGENTS.md, plans/README.md, src/contracts.js, src/core/**, dev/fixtures/**]
updated: 2026-12-12
---

# T02: the three settings

## 1. Purpose

What surrounds the lamp. A user can put it in a dark studio (on a slim stand over a
glossy surface that picks up its glow, with soft out-of-focus coloured lights behind),
in a black void, or in outer space among stars and a nebula, and switch at any time.

## 2. Context and orientation

- `architecture.md` R4, §3 "GLSL assembly", and the chunk contract in `src/contracts.js`:
  a scene is `{ id, glsl, uniforms(settings, frame) }` whose GLSL defines
  `scn_background`, `scn_env` and `scn_hit`. One scene is compiled into a program at a
  time, so the three do not share names with each other, only the `scn_` prefix.
- The host adds the mirror reflection for a surface you report with `gloss` above 0, and
  it is the host that draws the lamp. You light your surfaces yourself: `uLamp` is the
  lamp's average colour times its brightness, at the origin; `uBottom` is the y of the
  solid's lowest point, which differs for each solid and is where the stand must meet it.
- `scn_env` is called at every bounce inside the lamp and for the glass's outer
  reflection: keep it to a few operations. `scn_background` may cost more: it is what a
  primary ray sees.
- The first photograph in `.tmp/ref/` shows the studio to aim at: a tripod stand, a dark
  base, a glass table, blurred blue and magenta lights. Do not copy it; take its mood.
- You develop in T00's fixture host with the fixture LED chunk.

## 3. Scope

Owned: `src/scenes/**`, `dev/scenes/**`, `tests/unit/scenes/**`. Non-goals: the lamp
itself, bloom and tone mapping (T01), any control.

## 4. Interfaces

Provides `scenes` from `src/scenes/index.js`: an array with one `Scene` for each id in
`SCENES` (studio, void, space). Consumes the standard uniforms and `GLSL_COMMON`.

## 5. Plan of work

**M1. Studio.** The riskiest: it has geometry. A surface under the lamp (glossy, dark,
fading into the dark with distance so no horizon line shows), a stand that holds any of
the five solids at `uBottom` (a small cradle and legs or a post, on a base), lit by
`uLamp` with a soft contact shadow, and a backdrop of a few large soft lights that drift
slowly. The camera can orbit all the way round and look from above and from slightly
below: nothing may pop, clip or float at any angle the contract's pitch range allows.
The stand must stay out of the solid (the camera can be inside it). The eye can be below the surface (the pitch range allows it, from about -0.1 rad on the tetrahedron): seen from below, the surface must not hide the lamp. Treat it as a glass table: report no hit, or a faint one, for a ray that starts under it. Proof: stills for
all five solids from four yaws and three pitches, at both sizes; from inside the lamp
the studio shows dimly through the glass.

**M2. Space and void.** Space: stars of several sizes that do not swim or flicker as the
view turns (anchor them to direction cells, soften by `uPixel`), a nebula of two or
three colours with dark lanes, slow drift, and a cheap `scn_env` that still gives the
glass something to reflect. No surface. Void: black, nothing else, at no cost. Proof:
stills at both sizes; twelve stills a degree of yaw apart in space, compared pairwise
for flicker; the void's pixels away from the lamp at 0.

**M3. Fit and cost.** Each scene with each solid, outside and inside; the lamp must stay
the brightest thing in the picture in every setting. Unit tests for the pure parts
(each scene has an id from `SCENES`, defines the three functions, declares only `uScn`
uniforms, supplies a value for each it declares). Measure each scene's added frame time
at 1920x1080 against the void.

## 6. Validation and acceptance

- `npm run check:task -- T02` exits 0.
- The stills of M1 to M3, looked at and described in §8, faults included.
- The three scenes compile in Chromium, Firefox and WebKit with no console message.
- The cost of each scene over the void, in ms at 1920x1080, in §8.

Human checks: whether the studio reads as a room and space as space.

## 7. Idempotence and recovery

Dev builds go to `.tmp/T02/` and can be deleted.

## 8. Progress

- [ ] M1 studio
- [ ] M2 space and void
- [ ] M3 fit and cost

## 9. Surprises and discoveries

## 10. Decision log

## 11. Contract change requests

## 12. Outcomes and retrospective
