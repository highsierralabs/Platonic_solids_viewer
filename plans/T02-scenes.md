---
id: T02-scenes
title: The three settings - studio, void, space
status: done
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

Started 2026-12-12 07:58 (clock). Repairs of one behaviour that failed twice: none (the
count stayed at 0 for every behaviour; the one repair made, the hard cut of the studio's
lights at the horizon, worked at the first try: 2026-12-12, see D3).

- [x] M1 studio (2026-12-12)
- [x] M2 space and void (2026-12-12)
- [x] M3 fit and cost (2026-12-12)

Files: `src/scenes/index.js` (`scenes` = studio, void, space), `src/scenes/studio.js`,
`src/scenes/void.js`, `src/scenes/space.js`; `dev/scenes/scenes.js` (T00's fixture demo
with `src/scenes` in place of the fixture scene); `tests/unit/scenes/scenes.test.mjs`.
Scratch scripts (ignored, `.tmp/T02/`): `stills.mjs` (stills in one browser plus a contact
sheet), `flicker.mjs`, `measure.mjs` (void, brightness, cost), `mutate.mjs` (planted faults
for the unit tests).

### Evidence (every run made by T02 on 2026-12-12, in the fixture host with the fixture LED chunk)

- **`npm run check:task -- T02`**: exit 0. files 6, imports pass, bundle 5 files, tests
  27 of 27 pass.
- **Each unit test seen failing once** (`.tmp/T02/mutate.mjs`, one planted fault at a
  time in a file of `src/scenes`, restored after): 12 faults, 12 caught. Legs poking
  above the lowest point; the stand stopping 0.05 short; legs spread past the resting
  face (or off the vertex); feet off the ring; lights drifting 100 times too fast; a
  missing uniform value; a uniform without the uScn prefix; a name without the scn_
  prefix; a wrong signature; an output declared; the list out of order; a vec3 given two
  numbers. After restoring: 27 of 27 pass.
- **Compiles in three engines with no console message** (`scripts/shot.mjs`, each scene,
  default view, 1280x720): Chromium (RTX 4070 SUPER through ANGLE), Firefox, WebKit: 9 of 9
  exit 0, webgl2 true, `missing` empty (every uniform had a value), 0 errors, 0 warnings.
  Each Firefox and WebKit picture against Chromium's: no pixel differs by more than 12 of
  255 in any channel (mean difference 0.00 to 0.50).
- **Void is 0 away from the lamp**: five solids x three views (yaw 0.6 pitch 0.25, yaw 2.5
  pitch -0.9, yaw -1.2 pitch 1.1), at 1280x720 and 412x915, every pixel outside a disc
  1.08 times the lamp's angular radius: 0 of 620,627 (and 0 of 278,450) not zero, in all
  30 stills.
- **Stars do not swim or flicker** (`.tmp/T02/flicker.mjs`): 12 stills of space a degree
  of yaw apart (pitch 0, 1280x720); each star found in one still is projected into the next
  through the two cameras and its flux (linear light, the fixture's tone map undone)
  compared. 1,441 stars matched; position error median 0.49 px, 90th percentile 0.84 px (a
  local maximum is a whole pixel: about 0.5 is the floor); flux change median 2.1 %, 90th
  percentile 3.9 %, largest 10.4 %; stars lost between stills 1.0 %. The same run on a build
  with the star width floor taken out (a planted fault): flux change 90th percentile 7.2 %,
  largest 33.9 %, stars lost 7.9 %. So the check tells the two apart, and the floor works.
- **The lamp is the brightest thing** (`measure.mjs --what bright`, default view, each scene
  and solid; luminance 0..255 after the fixture's tone map). 99.5th percentile inside the
  lamp's disc, then outside it, at 1280x720: void 181 to 208 / 0; studio 181 to 208 / 53 to
  61; space 183 to 209 / 79 to 81. At 412x915, studio: 174 to 195 / 94 to 134 (the higher
  "outside" there is mostly the lamp's own reflection in the table). Inside the lamp
  (i=1) the mean is within 1 to 2 levels of the void's: the setting shows only dimly.
- **The setting shows dimly from inside**: cube, inside, against the same view in the void:
  studio changes 22 to 33 % of pixels by more than 4 levels (mean 3.6 to 4.1, largest 48);
  space 59 to 79 % (mean 7.0 to 8.9, largest 39).
- **No pop when the eye crosses the table** (studio, tetrahedron, yaw 0.6, pitch from -0.40
  to -0.35 in 11 steps, the crossing at about -0.3765): the mean change between neighbouring
  stills is in proportion to the step (0.45 to 0.82 levels for steps of 0.0005 to 0.001
  across the crossing, 5.3 to 5.5 for steps of 0.01 away from it).
- **Cost at 1920x1080** (`measure.mjs --what cost`, dodecahedron, default view, median of
  90 frames of the fixture host's `info().ms`, which is the draw plus a one-pixel read
  back; two repetitions; **the GPU was shared with four sibling tasks, so these may be
  inflated, and the timer's step is 0.1 ms**):

  | Scene | outside, ms | over the void | inside, ms | over the void |
  |---|---|---|---|---|
  | void | 1.2, 1.5 | | 2.3, 2.5 | |
  | studio | 2.1, 1.7 | +0.2 to +0.9 | 2.9, 2.7 | +0.2 to +0.6 |
  | space | 2.1, 1.9 | +0.4 to +0.9 | 2.6, 2.5 | 0.0 to +0.3 |

### Stills looked at (all Chromium on the GPU unless said; u=0, r=0, v=0)

- **Studio, 1280x720, all five solids, yaws 0.6, 2.17, -0.97, 3.1, pitches -0.6, 0.25,
  1.2** (60 stills, contact sheets). The lamp stands on a slim tripod over a dark ring base
  on a black glossy table; the tripod's tips touch the resting face of the tetrahedron, cube
  and dodecahedron, and meet in a small hub under the vertex of the octahedron and
  icosahedron. No leg floats, crosses the solid or clips at any of the 60. The table picks
  up a soft lamp-coloured glow under the lamp and a mirror image of the lamp and of the
  backdrop lights, and fades to black well before the horizon: no horizon line. Behind:
  soft round blue, magenta, violet, cyan, pink and amber out-of-focus lights and two tall
  soft columns (blue, magenta). At pitch 1.2 the stand is hidden under the lamp (as it
  should be) and the table glows round it. At pitch -0.6 the eye is under the table: the
  table is clear (no hit), the ring is seen from below, the lights are seen whole.
  Faults: the stand is not seen in the table's reflection (the host reflects only the lamp
  and scn_env); at 1280x720 in the default view the front of the ring is cut by the bottom
  edge for the octahedron and icosahedron (camera framing, T04's); the room above the
  horizon is a flat dark grey with nothing in it but the lights.
- **Studio, 412x915, the same 60 views.** Same findings; the lamp's reflection in the table
  is strong at phone size (it led to D5). From below at pitch -0.6 the lower quarter is
  black (under the table looking down), with no hard edge.
- **Studio from below and at the crossing, 1280x720**: pitches -1.4, -0.45, -0.38, -0.3,
  yaws 0.6 and 2.5, five solids. At -1.4 (straight up from under the table) the lamp is
  seen through and round the dark ring base: the ring hides a ring-shaped part of the lamp,
  as a real base would; the table hides nothing.
- **Space, 1280x720, dodecahedron and cube, same 12 views; 412x915, tetrahedron and
  icosahedron, same 12 views.** Stars of several sizes, a few warm, a few blue, evenly
  spread with no seam or empty line; a band of cloudy nebula, blue and magenta with a little
  teal, with darker patches, crossing some views and absent from others. A first nebula
  (iso-lines for dark lanes and a wash of violet over the whole band) read as a contour map
  and was replaced (D4). Fault: the dark lanes are soft patches, not sharp dust lanes.
- **Inside the lamp**, cube and dodecahedron, yaws 0.6 and 2.5, pitches -1.0 and 0.25, in
  each scene: by eye the three are nearly alike; the numbers above show the setting through
  the glass.
- **Firefox and WebKit**, each scene, default view, 1280x720: the same pictures as
  Chromium's.

- 2026-12-12, after the public release, at the operator's word (plan T10): `src/scenes/studio.js`: the legs and the hub are not drawn from below the table, as the base ring is not.

## 9. Surprises and discoveries

- **A light disc cut by the table looks like a hard horizon even when it is faded.** With
  the fixture's tone map and gamma 2.2, a light faded to 12 % at the horizon still showed
  as about 79 of 255 against the black table, so a linear fade from just below the horizon
  drew a crisp line. A squared fade that reaches 0 exactly at the horizon removed it (D3).
  The same trap waits for anything that meets the table at the horizon.
- **The host reflects only the lamp and scn_env in a glossy surface.** The stand, the base
  and the table itself are never seen in a reflection (fixture host; whether T01 does more
  is T01's). For the polish list: the table's mirror image of the lamp floats with no stand
  under it.
- **The eye can reach about 1 unit below the table** (pitch -1.4 at the default distance,
  eye at y -3.35). From there the opaque ring base hides part of the lamp. Making the base
  a ring rather than a disc keeps the middle of the lamp visible from straight below.
- **The fixture host's glass lets very little of the setting in** (transmission (1 - refl)
  x 0.35, about 6 % at depth 0.7), so from inside, the studio is hard to see by eye; it is
  there in the numbers. The real renderer decides how much.
- **The planted fault for flicker hides itself from a flux-only measure**: without the
  width floor many faint stars fall between pixels and are not found at all, so they do not
  count as changed. Counting the stars that vanish between stills ("lost") is what shows it.

## 10. Decision log

- **D1 (2026-12-12) The stand lies entirely at or below uBottom.** Every point of the solid
  is at y of uBottom or above, so a stand below that plane can never enter the solid, from
  any eye position, with no test against the planes in the shader. A solid on a face (tetra,
  cube, dodeca) gets three legs whose round tips touch its resting face at half the face's
  inradius; a solid on a vertex (octa, icosa) gets three legs meeting in a hub of radius
  0.03 whose top is the vertex. Checked by the unit tests by sampling the stand's surface.
- **D2 (2026-12-12) The table is a fixed height for most solids**: y = min(-1.25, uBottom -
  0.35), so -1.25 for tetra, cube and dodeca (stands 0.92, 0.67 and 0.46 tall) and -1.35 for
  octa and icosa (0.35). A fixed table keeps the setting still when the solid changes; the
  floor of 0.35 keeps a visible stand under the two that stand on a vertex. The table is
  clear glass from below: no hit for a ray that starts under it (the plan's reading).
- **D3 (2026-12-12) Backdrop lights fade to 0 exactly at the horizon in scn_background**
  (squared smoothstep from rd.y 0 to 0.22), so no light disc is cut by the table. scn_env
  keeps them whole, so the table and the glass reflect them.
- **D4 (2026-12-12) Nebula rebuilt**: one fbm warped by another for the shape, a third fbm
  for dust that also dims the faint stars behind it; the faint broad wash cut to a third.
  Three fbm calls, primary rays only.
- **D5 (2026-12-12) Table gloss 0.5 to 0.38** after the phone-size stills, where the lamp's
  mirror image read almost as bright as the lamp. The renderer's bloom (T01) may want it
  lower still: a polish-list item, not a contract.
- **D6 (2026-12-12) Star width floor 0.8 of a pixel with the peak scaled by true size over
  drawn size** (brightness falls as the drawn star widens). Chosen over constant flux so a
  phone at a low resolution does not get bright smudges; flicker is decided by the floor,
  not by this scaling.
- **D7 (2026-12-12) The backdrop lights' directions are computed in JavaScript** (uScnLight,
  six vec3) so scn_env is six dot products and a smoothstep each, with no trigonometry.

## 11. Contract change requests

None.

## 12. Outcomes and retrospective

`scenes` from `src/scenes/index.js` is one Scene for each id of SCENES (studio, void,
space), each defining scn_background, scn_env and scn_hit, declaring only uScn uniforms and
supplying every value. The acceptance list of §6 ran: check:task exits 0; the stills of M1
to M3 were looked at and are described in §8, faults included; the three scenes compile in
Chromium, Firefox and WebKit with no console message; the cost over the void at 1920x1080
is in §8.

What the renderer and the integrator must know:

- Studio uniforms: uScnFloorY (float), uScnBase (vec3: ring inner radius 0.27, outer 0.40,
  height 0.045), uScnLegA and uScnLegB (vec3[4]: three legs and a hub), uScnLegR (float[4]:
  0.012 for the legs; 0.03 for the hub of a solid on a vertex, 0 otherwise), uScnLight
  (vec3[6]). Space: uScnDrift (float, seconds times 0.004). Void: none.
- The studio's table is at y -1.25 (tetra, cube, dodeca) or -1.35 (octa, icosa); its glow
  and reflection fade out within about 4 units of the axis. Its scn_background depends on
  ro (under the table, looking down, it is black). Its scn_env adds uLamp x 0.03 for
  downward directions (the table's glow).
- scn_hit never reports a point above uBottom, so it is safe to call for any ray, even one
  that starts inside the solid; the fixture host does not call it from inside.
- Space uses uPixel for the star width: it must be the pixel angle of the target actually
  drawn (standardUniforms does this).

Not verified: the look under the real renderer's bloom and tone mapping (never seen);
the costs on an idle GPU; any phone; motion as a person sees it (the drift of the studio
lights and the nebula was checked only as a rate in a unit test, not watched); auto-rotation
with the lights (direction-anchored, so they turn with the view; not watched). Human checks
remain: whether the studio reads as a room and space as space.
