---
id: T01-renderer
title: The renderer - traced mirror room, LED shapes, bloom, the still
status: done
depends_on: [T00]
owns: [src/render/**, dev/render/**, tests/unit/render/**, plans/T01-renderer.md]
reads: [architecture.md, AGENTS.md, plans/README.md, src/contracts.js, src/core/**, dev/fixtures/**]
updated: 2026-12-12
---

# T01: the renderer

## 1. Purpose

The picture. A user sees each solid as a real infinity-mirror lamp: a dark frame, LEDs
as crisp dots or soft strips on the inside of every edge, mirror-glass faces, and the
lattice of reflections receding behind them with a neon glow, from outside and from
inside, at a steady frame rate on a desktop and at a reduced resolution on a weak device.

## 2. Context and orientation

- `architecture.md` §3 (idea 1 and "GLSL assembly"), §5 (targets), R1, R2 (the two LED
  styles, brightness, depth), R5 (never a blank picture), R8 (the still), R10 (no
  WebGL2).
- The contract: `src/contracts.js` (`Renderer`, `View`, `Frame`, the GLSL chunk
  contract) and `src/core/glsl.js`, `src/core/gl.js`, `src/core/solids.js`.
- The model: `.tmp/proto/proto.html` (the trace, the edge distance from the planes, the
  width that grows with distance, a three-level bloom) and T00's `dev/fixtures/host.js`,
  which already honours the chunk contract. The two photographs in `.tmp/ref/` are the
  look to aim at.
- You develop against the fixture scene and the fixture LED chunk; the real ones are
  T02's and T03's and arrive in T06.

## 3. Scope

Owned: `src/render/**`, `dev/render/**`, `tests/unit/render/**`. Read-only: everything
else. Non-goals: what the setting looks like (T02), what colour an LED has (T03), where
the camera is (T04), any control (T05).

## 4. Interfaces

Provides `createRenderer(canvas, { scenes, leds })` as the contract types it. Consumes a
`Scene` (`scn_background`, `scn_env`, `scn_hit`) and the `LedChunk` (`led_color`,
`lamp`). Sets the standard uniforms with `standardUniforms` and every chunk's own with
`setUniforms`. The settings it reads: `solid`, `style`, `leds`, `bright`, `depth`,
`scene`; everything else reaches it through the chunks, the view and the frame.

## 5. Plan of work

**M1. The trace, moving.** The riskiest part is not the still picture (the prototype has
it) but the picture in motion: far reflections must fade into even light, not shimmer.
Build the main program: primary ray, `scn_hit` against the solid's entry (nearest wins),
the frame bars and the glass from outside (a weak reflection of `scn_env`, the room
behind it), the bounce loop (frame ends the ray; glass adds `scn_env` let through,
reflects, loses light by the depth setting), the camera inside the solid decided in the
shader from the planes, and the surface found by `scn_hit` with `gloss` times a second,
shorter trace of the reflected ray (so a glossy floor shows the lamp). LED shapes: a
strip centred on the edge; dots as one row of point lights on the edge that read as
round from any side; `leds` sets how many a edge. Widths grow with the path length and
brightness falls by the same ratio. `depth` maps to the mirror's reflectance and the
bounce limit. Proof: a dev entry in the fixture host's place; stills of all five solids
outside and inside in both styles; a slow orbit captured as twelve stills a degree apart,
compared pairwise: no pixel region flickers between dark and bright (say how you
measured it).

**M2. Glow and tone.** Bloom as a real blur of the bright picture: half-float targets
where `EXT_color_buffer_float` exists, 8-bit otherwise (force that path once and look);
unbind before drawing into a target (WebKit). Tone mapping that keeps saturated LED
colours saturated and blacks black: the void must read as black beside the lamp.
`uFade` dims the whole picture for the show's cuts. Proof: the same stills in three
engines with no console message; the void's corner pixels under 4 of 255.

**M3. Scaling, the still, robustness.** Resolution: device pixels up to a ratio of 2,
stepped down when the measured frame time stays long and back up when it stays short,
never below half, never changing more than once a second; `info()` reports it. `still()`
draws one frame at the current canvas size and resolves a PNG blob of it (not blank:
draw and encode in the same task). `ok: false` and a do-nothing `draw` without WebGL2.
Context loss and restore: the picture comes back. Canvas size follows the element's
size without ever being set to 0. Proof: unit tests for the pure parts (the depth
mapping, the scale stepper); a scratch script that loses and restores the context
(`WEBGL_lose_context`) and reads a picture after; a still decoded and compared with the
canvas; timings at 1920x1080 for every solid outside and inside.

## 6. Validation and acceptance

- `npm run check:task -- T01` exits 0.
- Stills at 1280x720 and 412x915: five solids, both styles, outside and inside, looked at
  and described in §8 against the photographs, faults included.
- Frame time at 1920x1080 under the §5 target for every solid, outside and inside, with
  the fixture scene (say which solid is slowest and its figure; other tasks may be using
  the GPU).
- The orbit comparison of M1, the engine stills of M2, the context-loss and still
  proofs of M3.

Human checks: whether the lattice reads as depth and the glow as neon is the
orchestrator's inspection and later the operator's.

## 7. Idempotence and recovery

Dev builds go to `.tmp/T01/` and can be deleted.

## 8. Progress

Clock: started 07:58, finished about 08:25 (2026-12-12, Pacific).

- [x] M1 the trace, moving (2026-12-12)
- [x] M2 glow and tone (2026-12-12)
- [x] M3 scaling, the still, robustness (2026-12-12)

Repair count (AGENTS.md "two failed repairs"): one attempt, for bright needle shapes at
the corners of the icosahedron seen from inside: extra lights for every edge meeting at
the nearest corner. It changed 0.04 to 0.08 % of pixels by more than 32 of 255 and
doubled the inside frame time, so it was taken out. The needles are edges seen nearly end
on (a row of dots foreshortened into a streak, as it would look), not a fault. No second
attempt.

Files: `src/render/index.js` (createRenderer), `src/render/trace.js` (the host GLSL),
`src/render/post.js` (bloom and composite), `src/render/params.js` (pure arithmetic),
`dev/render/demo.js` (dev entry), `dev/render/void.js` (a black stand-in scene for the
checks), `tests/unit/render/params.test.mjs`. Scratch scripts in `.tmp/T01/` (stills,
pan, corners, robust, stepper, orbit, imgdiff, pngmean).

### Evidence (runs made by T01 on this machine, Chromium on the RTX 4070 SUPER unless said)

- `npm run check:task -- T01`: PASS files (7), imports, bundle (6), tests (9 of 9).
- Unit tests seen failing first: two planted-fault copies of `params.js` under
  `.tmp/T01/broken/` failed 5 of 9 and 5 of 9 tests; between them all nine failed once.
- **Stills** (dev entry with the fixture scene and LEDs, `.tmp/T01/S1280x720-*`,
  `S412x915-*`): all five solids x strip and dots x outside and inside at 1280x720 and
  412x915 (40 stills), no console message. Looked at (see Outcomes): dodecahedron strip
  out, cube dots out, icosahedron dots out, tetrahedron strip out, octahedron strip out
  (1920x1080), dodecahedron strip in, cube dots in, octahedron dots in, icosahedron dots in
  at depth 1 (1920x1080), tetrahedron strip in (412x915), dodecahedron dots out (412x915),
  cube strip out (412x915); Firefox: dodecahedron strip out, cube dots in, icosahedron dots
  out, octahedron strip in on the 8-bit path; WebKit: the same four.
- **Motion (M1), `.tmp/T01/pan.mjs`.** The first metric (`orbit.mjs`, 8x8 block changes
  over a 1-degree orbit) did not tell a shimmering trace from a filtered one (dodecahedron
  outside: jump 0.081 against 0.076 with the measures off): it measured the motion itself.
  Replaced by a motion-compensated one: the eye stays put and the gaze turns 1 degree a
  frame for 12 frames; each frame is predicted by warping the one before through the known
  rotation (psv_ray's formula, bilinear); what is left is aliasing that does not follow the
  motion. `resid` = mean |luma residual| over lit pixels (0..255), `flip` = share of 8x8
  blocks with mean |residual| over 24, mean of 11 pairs. Product (dbg 0) against the
  anti-shimmer measures off (dbg 3: widths stop growing past the lamp's distance, no far
  average):

  | View | Size | resid dbg 0 | resid dbg 3 | flip dbg 0 (worst pair) | flip dbg 3 (worst pair) |
  |---|---|---|---|---|---|
  | dodecahedron strip, outside | 1280x720 | 1.48 | 2.16 | 0 (0) | 0 (0) |
  | cube dots, outside | 1280x720 | 1.21 | 1.45 | 0 (0) | 0 (0) |
  | dodecahedron strip, inside | 1280x720 | 2.43 | 4.09 | 0.0000 (0.0002) | 0.0001 (0.0004) |
  | icosahedron dots, inside, depth 1 | 1280x720 | 3.45 | 4.53 | 0 (0) | 0.0007 (0.0008) |
  | octahedron strip, outside, depth 1 | 412x915 | 1.79 | 2.77 | 0 (0) | 0.0005 (0.0017) |
  | cube dots, inside | 412x915 | 3.06 | 4.87 | 0 (0) | 0.0002 (0.0008) |

  The residual falls by 17 to 41 % with the measures on and no 8x8 block flips in 5 of 6
  views (the sixth: 0.02 % of blocks in one pair of eleven). Turning the gaze is not
  the same motion as an orbit (no parallax); it was chosen because it can be predicted
  exactly.
- **Far average calibration**: mean luma at 640x360, scale 0.5, depth 1, inside: cube
  strip 155.5 (product) against 155.9 (far average off) and 171.4 (average everywhere);
  dodecahedron dots 142.6 / 144.4 / 151.0. Where the average takes over it keeps the
  brightness within about 1 %.
- **Void beside the lamp (M2), `.tmp/T01/corners.mjs`** with the black stand-in scene,
  1280x720: the four 48x48 corners and two bands at 6 to 10 % from each side read 0 of 255
  (largest channel) in Chromium, Firefox and WebKit, on the half-float path (dodecahedron
  strip) and the forced 8-bit path (cube dots); no console message in any of the six runs.
  `fade=0` gives a picture whose largest value is 0; `fade=0.5` dims it.
- **Engines (M2)**: half-float targets were in use in all three engines (info
  floatTargets true); the forced 8-bit path drew in all three. WebKit logged nothing
  (every texture unit is rebound before each draw).
- **Robustness (M3), `.tmp/T01/robust.mjs`**, 960x540, in each of the three engines:
  WEBGL_lose_context: 67 / 69 / 26 frames ran while lost with no page error; after
  restoreContext the picture matched the one before (32-column thumbs: share 0, mean
  difference 0). Firefox logs its expected warning "WebGL context was lost" (AGENTS.md).
  `still()`: an image/png blob, decoded 960x540 like the canvas, mean colour equal to the
  canvas read after the same draw ([12.31, 7.81, 8.35] both). Canvas styled to 0x0: canvas
  and trace 1x1, no error; back to 960x540. WebGL2 withheld by an init script: hook
  webgl2 false, the fallback shown, frames counting, no page error.
- **Resolution stepper, live (`.tmp/T01/stepper.mjs`)**: at 3840x2160 and ratio 2
  (canvas 7680x4320), dodecahedron inside, depth 1, dots: scale 1 (46.7 ms) -> 0.85 ->
  0.7 -> 0.6 -> 0.5 one step a second, then held at 0.5 (13.9 ms); the canvas stayed
  7680x4320. Shrunk to 640x360: 0.5 -> 0.6 -> 0.7 -> 0.85 one step every two seconds.
- **Frame time at 1920x1080** (median of 15 frames, info().ms, each frame ended by a
  one-pixel readPixels, fixture scene, default settings otherwise). First run (GPU not
  measured): outside 1.1 to 1.4 ms, inside 1.9 to 3.2 ms (slowest: dodecahedron inside,
  3.2 ms); depth 1 with dots: outside 2.0 to 3.0, inside 4.2 to 6.6 ms (dodecahedron inside).
  Final code, rerun while another process held the GPU at 68 % (nvidia-smi right after):
  outside 1.2 to 2.5, inside 2.6 to 3.9 ms (dodecahedron inside); depth 1 dots: outside
  2.6 to 3.4, inside 4.8 to 6.8 ms (dodecahedron inside). All under the 8 ms target.

- 2026-12-12 09:22, reopened by the orchestrator. Defect found by T06 on the built product: the program holds 18 inlined copies of led_color in the studio (rnd_edgeLight calls it at 3 sites, rnd_room calls rnd_edgeLight twice, rnd_room is reached from main and from rnd_glass, and main calls rnd_glass twice), 9 in the void. Cold time to the first picture: studio 17.9 s in Chromium, 20.3 s in Firefox, 19.3 s in WebKit, where the context is then lost and the studio program does not link (the gate case webkit.one-file fails: canvas black). Void 5.0 to 5.7 s. With the fixture LED chunk the studio takes 2.8 s. Repair: M4 below.
- [x] M4 one copy of the room: restructure the trace so that the program holds one copy of the room and one call site of led_color (2026-12-12, 09:22 to about 09:50)

Failed repairs, by behaviour: compile time, one. The first restructure (every step of the
path in one loop, every heavy function at one site) compiled in 1.3 s and drew the same
picture, but the dodecahedron inside with dots at depth 1 took 9.8 ms a frame at
1920x1080 against 7.5 before, over the 8 ms target: it broke the frame time beside it.
The second (D9: outside, glass, then one room loop) fixed that and is what shipped.

### Evidence for M4 (runs made by T01, 2026-12-12; scratch in `.tmp/T01/m4/`)

What the program holds now (`src/render/trace.js`): one call site each of `led_color`
(inside `rnd_lights`, in a loop of at most 6 samples), `scn_hit`, `scn_background`,
`psv_enter`, `psv_exit`; two of `scn_env` and `rnd_near2` (glass, room); one room loop.
Before: 18 inlined `led_color` sites in the studio and space, 9 in the void.

- **Cold time to the first picture**, built product, a fresh browser each run, 1280x720,
  `r=0&v=0&e=<scene>` (`.tmp/T06/first.mjs`); before = the build of the tree as it was at
  09:23, after = the final build:

  | Scene | Chromium before / after | Firefox before / after | WebKit before / after |
  |---|---|---|---|
  | studio | 18.5 s / 1.36 s | 19.6 s / 1.32 s | 19.6 s, then context lost and "program did not link", canvas black / 1.24 s, no message |
  | space | 12.2 s / 2.58 s | 13.1 s / 2.46 s | 12.1 s / 2.35 s |
  | void | 5.1 s / 0.79 s | 5.4 s / 0.81 s | 5.5 s / 0.74 s |

  Space stays over 2 s, and the rest of it is the scene's own `scn_background`, at one
  site: compile-and-link of the main program alone in a fresh Chromium (`ct.html`):
  space 1.74 s, space with `scn_background` returning black 0.43 s, void 0.44 s, studio
  0.83 s; space with `psv_fbm3`'s loop given a uniform exit (a scratch edit of the
  assembled text only) 1.06 s. See Surprises.
- **WebKit**: `node scripts/verify.mjs --engine webkit --only one-file` PASS (1.2 s,
  max 255, no error), and the 40 WebKit stills below draw the studio.
- **Picture unchanged**: 40 stills of the built product (5 solids x strip and dots x
  outside and inside x studio and void, `r=0&v=0&u=0`, 1280x720, ratio 1), read from the
  canvas with a frozen clock (`pstills.mjs`: `performance.now` constant, every animation
  frame the same timestamp, so the lights, the patterns and the stepper stand still).
  Before against a second before run: largest difference 1 of 255. Before against after,
  largest channel difference over all 40: Chromium 1 of 255 (studio cube dots inside,
  pixel 291,14; no pixel over 4 anywhere), Firefox 1 of 255 (same still, pixel 404,0),
  WebKit void (20 stills; the studio did not draw before) 1 of 255 (void octahedron strip
  outside, 461,419). WebKit studio after against Chromium studio after: 1 of 255. No
  change was chosen on purpose. Looked at: studio dodecahedron strip outside, cube dots
  inside (Chromium), icosahedron dots outside (WebKit), tetrahedron strip outside at
  412x915: the lamp, the frame, the lattice and the floor's reflection of the lamp as
  before.
- **Frame time at 1920x1080**, studio, median of 15 frames of `info().ms`, Chromium on
  the RTX 4070 SUPER with other programs holding it at about 17 % (53 % read right after
  the after run): default strip, before / after, outside 1.1-1.6 / 1.3-1.7 ms, inside
  2.3-3.4 / 2.5-3.7 ms (slowest: icosahedron inside 3.7 ms); dots at depth 1, before /
  after, outside 1.5-2.6 / 1.6-2.7 ms, inside 4.3-7.4 / 4.9-7.8 ms (slowest: dodecahedron
  inside, 7.8 ms). Five heavy views run twice each, alternately (`ft2.mjs`): the new trace
  costs 3 to 8 % (dodecahedron inside: strip 3.45 -> 3.55 ms, dots depth 1 7.55 -> 7.9 ms;
  cube inside dots depth 1 5.35 -> 5.8 ms). All under the 8 ms target, the worst with
  0.2 ms to spare.
- **Shimmer measures** (`.tmp/T01/pan.mjs` on the dev entry rebuilt with the new trace,
  the six views of the M1 table, dbg 0 and dbg 3): all twelve rows give the same resid,
  flip and worst flip as the table in M1 to the printed digits.
- `npm run check:task -- T01`: PASS (files 7, imports, bundle 6, tests 9 of 9).
- `npm run gate`: PASSED, all 5 members in 109.8 s; verify 30 of 30 in 108.3 s (T06's two
  runs before the repair: 309.7 s and 310.2 s total, verify 307.9 s and 308.4 s, with 4
  and 1 failures).

### Review round 1 repairs (2026-12-12, 11:46 to 12:07 by the clock)

Findings 11 (renderer side) and 12 of the outside review, in `src/render/index.js`. First
repairs; none failed. Failed repairs, by behaviour: none.

- **Finding 11, a failed setup.** `setup()` is all or nothing: the three post programs
  are compiled into a list first; if one fails (a context lost during the compile, say)
  the ones made are deleted (unless the context is lost), nothing else is touched,
  `fresh` stays true, `draw` returns without drawing, and the next draw tries again; one
  console error for a run of failures. (Before, a throw from `setup` came out of `draw`
  and, with the entry point's loop as it was, ended the frame loop.)
- **Finding 12, render targets.** The device's `MAX_TEXTURE_SIZE` and
  `MAX_RENDERBUFFER_SIZE` are read at setup and every target is clamped to them;
  `tryTargets` builds the scene target and the bloom chain and keeps them only if every
  one is complete, on both paths. `buildTargets`: half float with bloom; else 8-bit with
  bloom at the size asked, a half, a quarter, an eighth; else 8-bit with no bloom at
  those sizes; else nothing is drawn (one console error). A fallback logs one console
  warning. Targets remember the size asked (`reqW`, `reqH`), so a smaller fallback is not
  rebuilt every frame. With no bloom the composite weighs the glow 0. Where everything is
  complete the result is the size asked, half float, full bloom, as before.
- Tests: new file `tests/unit/render/renderer.test.mjs` on a stand-in WebGL2 context (a
  Proxy that records every draw and the completeness of the target it went into):
  `R1: where every target is complete, ...` (unchanged path), `R1: an incomplete 8-bit
  set is not drawn into: a smaller size, then no bloom`, `R1: an incomplete half-float
  bloom target sends the whole set to the 8-bit path`, `R1: every target is clamped to
  the device limits`, `R1 (finding 11): a setup whose compile fails is tried again on a
  later frame, with one error`. On the old code four fail: `draws into an incomplete
  target: 3`, `sizes [[1280,720],[640,360],[320,180]]` (limit 512), the float case
  (`Expected values to be strictly equal`), and `Error: vertex shader did not compile`
  thrown out of `draw`.
- Picture unchanged where everything is complete: stills of the built product (Chromium
  on the GPU, 1280x720, all five solids outside and inside, studio and void, `r=0&v=0`,
  full-resolution `readPixels`, `.tmp/R1/stills.mjs` and `compare.mjs`) before and after
  the round: largest difference 1 of 255 (two runs of the before build differ by the same
  1). A first after run showed 5 at one place of the studio tetrahedron outside (and 2 on
  the cube), which a second after run did not repeat (after2 against before: 1 at most;
  the two after runs differ there by 5): run-to-run variation of that view, not the
  change. Cold time to the first picture (`.tmp/T06/first.mjs`): studio 1.40 s, space
  1.63 s then 1.49 s, void 0.87 s (the before build in the same session: 1.40, 1.49,
  0.88).
- Not shown: a real device with an incomplete target or a context lost during a compile
  (only the stand-in context); the WebKit and Firefox pictures after the change beyond the
  gate's cases.

`npm test`: 207 of 207. Gate: PASSED, 30 of 30 cases (12:03).

## 9. Surprises and discoveries

- LEDs as lights in the room, not paint on the wall: the closest approach of the ray's
  line to a capsule (strip) or ball (dot) centred on the edge gives round dots from every
  side and strips that keep their width at grazing angles. A light past the wall is its
  own mirror image (a point on a mirror is its own image), so counting it only where the
  line passes it ahead of the segment's start counts it once. This cured the prototype's
  crescents.
- The grey void had two causes the composite now avoids: a power-law gamma lifts a
  linear 1e-4 to about 4 of 255, so the composite uses the sRGB curve with its linear foot
  and a soft toe under 0.002; and a bloom threshold keeps dim light out of the glow.
- `setUniforms` sets int uniforms only as single values; arrays must be float. The
  face-adjacency masks (`uRndAdj[20]`) are passed as floats (exact below 2^24).
- Seen inside the icosahedron and octahedron at depth 1, short bright needles at the
  corners are edges seen nearly end on; they look right but busy.
- At a low bounce limit (depth near 0, or a scale step on a slow device, which takes the
  bounces to 60 % at scale 0.5) the vanishing point of a face shows a small black hole
  (seen on the icosahedron at scale 0.5, 12 bounces). It is the bounce limit, as designed;
  adding the far-average tail at the limit would hide it but also flatten the depth
  setting. For the polish list.
- The outer glass's Fresnel reflection of `scn_env` gives the top faces a faint grey haze
  with the fixture's environment (cube and tetrahedron from above). It depends on T02's
  `scn_env`; for the polish list.
- (M4) Compile time is each inlined body times its sites, nested: the studio's 18 copies
  of `led_color` took 18 to 20 s cold in all three engines and made WebKit lose its
  context. A second visit in the same Chromium takes 0.1 s (its program cache), which hid
  it: measure cold. A loop whose exit depends on a uniform or on per-pixel data was not
  unrolled here (the six-sample loop holding `led_color` costs nothing like six copies).
- (M4) Putting every step of the path in one loop with every function at one site
  compiled as fast as the final structure but slowed the room by 15 to 30 %: the room
  loop then carried the outside's code. Keep the hot loop lean; a second site of a small
  function (`scn_env`, `rnd_near2`) is cheaper than that.
- (M4) For T02 and T00, the polish list: the space program still takes 1.7 s to compile,
  1.3 s of it in `scn_background` at its one site (the three `psv_fbm3` calls, whose loop
  of 4 octaves Direct3D unrolls, and the two 3 x 3 star loops). Giving `psv_fbm3`'s loop
  a uniform exit (in `src/core/glsl.js`, T00's) cut the space program from 1.74 to
  1.06 s in a scratch test; the star loops are T02's. Not changed here.
- The fixture's LED colours make the strips rainbow-mottled; the photographs' strips are
  wider and whiter at the core. Strip width (`RND_STRIP` 0.014) and the tone curve's white
  spill are the knobs if the polish pass wants more of the first photograph.

## 10. Decision log

- **D1 Depth mapping.** Reflectance 0.6 + 0.33 d; bounces round(2 + 46 d^2.6) (2 at 0,
  20 at the default 0.7, 48 at 1), times 0.6 to 1 with the resolution scale (0.5 to 1).
  Why: the §5 starting values ask about 20 at the default; the fixture's d^2 gave 25.
- **D2 Far average.** Once an edge spans fewer than 14 pixels at the path length, the
  lattice is blended toward its average (the lamp's average colour uLamp times the light
  per unit of edge length times edge length per unit of face area), and at fewer than 4 the
  loop ends with the remaining bounces summed as a geometric series. Why: "far reflections
  fade into even light"; the measured brightness matches within about 1 %.
- **D3 Canvas size fixed across scale steps.** The trace and bloom are drawn at the
  scaled size and the composite stretches them to the canvas, which keeps device pixels
  up to 2. Why: a scale step never resizes the canvas (WebKit stops showing a canvas
  whose pixel size changes, AGENTS.md), and the composite is cheap.
- **D4 Frame time from a one-pixel readPixels each frame**, as the fixture did. The
  stepper: down when the average stays over 12 ms for 1 s, up when the average projected
  to the next scale stays under 7 ms for 2 s, at most once a second, never under 0.5;
  frames that compiled a program or made targets are not counted.
- **D5 Bloom** as a six-level downsample chain (first level thresholded at 0.12 with a
  Karis average) and an upsample-and-add chain into targets of their own (no blending, so
  the 8-bit path, which stores c / (1 + c), works the same way), strength 0.8 over the
  levels.
- **D6 Tone mapping** hue-preserving (the largest channel mapped by 1 - exp(-1.4 m), the
  others keep their ratio), 15 % of a per-channel curve rising to 50 % for very bright
  cores, a soft toe under 0.002, the sRGB curve, a dither of under one step only where
  the picture is not black.
- **D7 The second-nearest edge** is lit only when the wall point is within 0.1 + 6 aa of
  it; extra lights at corners were tried and dropped (Progress).
- **D8 Additive options** on `createRenderer`: `floatTargets: false`, `scale`, `debug`;
  extra `info()` fields `missing`, `canvasWidth`, `canvasHeight`. The contract's members
  are unchanged.
- **D9 One copy of the room (M4).** Every call is inlined, so the program's size is each
  function's body times its call sites, nested. `main` is now one straight path in three
  parts: outside (a loop of at most two passes, the primary ray and a glossy surface's
  reflected ray, with one `psv_enter`), the glass seen from outside (once), and one room
  loop that serves the view from inside, the lamp and the lamp in the floor. The light of a
  bounce is a list of weighted LED samples (strip: one an edge; dots: the two nearest dots
  weighted by 1 - gd and the even line weighted by gd, exactly the old mix) in one small
  loop (`rnd_lights`) with the one `led_color` call. Sites: `led_color`, `scn_hit`,
  `scn_background`, `psv_enter`, `psv_exit` one each; `scn_env` and `rnd_near2` two each
  (glass and room). Every loop's exit depends on a uniform or per-pixel data (the
  two-pass outside loop is bounded by `uPlaneCount`), so Direct3D does not unroll it.
  Why not one loop for everything (tried first, with every function at one site): it
  compiled as fast (studio 1.3 s cold) but the room loop then carried the outside's code
  and cost 15 to 30 % more frame time inside (dodecahedron, dots, depth 1: 9.8 ms against
  7.5 before). A per-edge nested sample loop that skips empty slots (variant C) was no
  faster than the flat one (dots equal, strips 0.3 ms slower) and was dropped. The
  anti-shimmer measures (D2, the widths, the dot-to-line merge) are the same arithmetic,
  moved, not changed.
- **D10 Incomplete targets fall back by size first, then lose the bloom** (review round
  1, finding 12), down to an eighth of the size asked, and a half-float set with any
  incomplete member goes to the 8-bit path whole. Alternative: drop the bloom first
  (keeps the sharpness, loses the glow that makes the lamp read as lit). The order is the
  review's; the floor of an eighth keeps the picture recognisable.
- **D11 A failed setup returns from `draw` instead of throwing** (finding 11): the
  renderer retries on its own; the entry point's loop also survives a throw (T06), so
  either repair alone keeps the page alive.

## 11. Contract change requests

None.

## 12. Outcomes and retrospective

Delivered: `createRenderer(canvas, { scenes, leds })` with every member of the contract's
Renderer, the three milestones, and the acceptance list of §6 run (evidence in Progress).

What the stills show, against the photographs: from outside every solid reads as a lamp
with a dark frame along its edges, the lattice of its own reflections receding behind the
glass, and a glossy floor (the fixture's) repeating the lamp below it. The cube in dots is
close to the second photograph: round dots on every edge, rows of smaller dots receding
in a grid, the near edges' dots visible just inside the frame. The dodecahedron in strips
has the pentagon lattice of the first photograph but thinner, more colourful strips (the
fixture's rainbow) and less white at the cores. Inside, every solid shows its room to
great depth; frame bands read as dark bars carrying the LEDs; dots near the eye are large
and round (oval toward the edges of a 1.4 rad view, as a wide lens draws a ball). Faults
seen: a small black hole at the vanishing point at low bounce limits; a faint grey haze on
the upper glass faces from the fixture's environment; busy corner needles inside the
icosahedron at depth 1. The void beside the lamp is black in three engines on both paths.

M4 (the repair, 2026-12-12): the trace was restructured (D9) so the program holds one
room loop and one call site of `led_color`. Cold time to the first picture fell from 18 to
20 s to 1.2 to 1.4 s in the studio, from 12 to 13 s to 2.3 to 2.6 s in space and from 5 to
5.5 s to 0.7 to 0.8 s in the void, in all three engines; WebKit now links and draws the
studio; the picture is the same within 1 of 255 in every one of 40 stills (Chromium,
Firefox; WebKit for the void); the frame costs 3 to 8 % more (worst view 7.8 ms at
1920x1080, under 8 ms); the motion check gives the M1 numbers again; the gate passes in
110 s, against about 310 s before. The design's 1 s target is met in the void only;
space's remaining time is its own background (Surprises). M4 not verified: the
stills in Firefox and WebKit at 412x915 (looked at in Chromium only); a cold time on any
other machine or GPU; frame times in Firefox and WebKit; a WebKit still of the studio
before the change (it did not draw), so the WebKit studio is compared with Chromium's.
`KHR_parallel_shader_compile` was not used: the compile itself is now short, and the page
still blocks for about 1 to 2.5 s while the first program compiles.

Not verified: a real phone or tablet (frame time, the stepper's thresholds there, and
half-float support); the real scenes (T02) and LEDs (T03), whose `scn_env` and
`led_color` cost and look will change both the picture and the frame time; a true
orbit's shimmer (the check turns the gaze about the eye, which can be predicted exactly;
an orbit adds parallax); the stepper on a device whose display runs at other than 60 Hz;
a context loss that the browser causes itself (only WEBGL_lose_context was used);
`still()` while the context is lost (it rejects, by reading of the code only).
