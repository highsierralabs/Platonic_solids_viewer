---
id: T07-polish
title: Polish - the product as a person meets it
status: done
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

- [x] 10:27 started. Built; "before" stills of every state at 1280x720 and 412x915 in
  `.tmp/T07/before/` (`.tmp/T07/stills.mjs`, scratch; the microphone's states by a stubbed
  `getUserMedia`, never a real device; no WebGL2 by a stubbed `getContext`).
- Changes, by item (what, where, why):
  - Weakest state (void, dots, dark presets on the icosahedron): dots larger and with a
    wider glow (`src/render/trace.js` RND_DOT 0.0125 to 0.0145, RND_DOT_GLOW 0.16 to 0.26,
    RND_DOT_GW 0.022 to 0.026), so each LED reads as a lit bead with a halo, as in the
    second photograph; the far average follows from the same constants.
  - Sparkle and chase dark, and the weakest state: chase's base 0.05 to 0.16 and a longer
    comet tail (exp -3.5 d to -2.6 d); sparkle's base 0.08 to 0.2; aurora's base 0.03 to
    0.12 (peak 1.2 to 1.1) (`src/leds/chunk.js` and its mirror in `src/leds/index.js`,
    CHASE_BASE, SPARKLE_BASE): the lamp's outline and lattice stay readable between the
    comets, flashes and curtains, and the lamp lights its setting.
  - Pulse restful: 0.5 Hz to 0.3 Hz at speed 1 (`patternTerms`), base 0.05 to 0.2 and peak
    1.1 to 0.95: the whole lamp no longer goes nearly dark twice a second.
  - Solid glow flat: each strip is brighter at its middle than at its corners
    (b times 0.55 + 0.45 sin(pi u)) and each edge a little apart on the palette (x = 0.08
    hash): the lattice keeps its structure in one colour (chunk and mirror). Made stronger
    in the third group.
  - Strips thin and less white: first RND_STRIP 0.014 to 0.017 and RND_STRIP_CORE 1.9 to
    2.2 (`src/render/trace.js`), wider and hotter. The gate's `solids-draw` then failed in
    all three engines (the brighter strips' glow lit more than 3 % of the cells 40 px past
    the outline in the void: icosahedron 0.045 in Chromium, 0.108 in Firefox and WebKit).
    Settled at RND_STRIP 0.016 and RND_STRIP_CORE 1.65: wider, the same light per unit
    length as before (0.0264 against 0.0266), so the glow and the case are as before
    (icosahedron 0.028 in Firefox and WebKit, as before T07). The whiter core is left (see
    Outcomes).
  - Grey haze on the upper glass: the glass's outer reflection of the setting 1.2 to 0.8
    times its Fresnel term (`src/render/trace.js`).
  - Stand cut by the bottom edge (1280x720, 915x412): the table raised (floorY
    min(-1.25, bottom - 0.35) to min(-1.1, bottom - 0.3)), the ring smaller (radii 0.27 and
    0.4 to 0.23 and 0.34, the legs' feet 0.335 to 0.285) (`src/scenes/studio.js`). The
    default view is unchanged (the defaults are the contract file's).
  - Tetrahedron's legs thin: every leg 0.012 to 0.016 (`studio.js` LEG_R).
  - Table's reflection nearly as bright as the lamp: the table's gloss 0.38 to 0.2.
  - Room plain dark: the backdrop lights smaller (cone cosines about 0.99 to 0.993..0.997,
    so no large flat disc), the two tall columns moved to either side of the lamp in the
    default view (azimuths F - 0.5 and F + 0.45; they were behind the panel and off the
    screen), reaching nearer the horizon; a faint lamp-coloured wash on the far walls
    above the horizon, zero at the horizon itself (a first try with the wash at the
    horizon drew a hard line where the table fades to black: fixed in the same group).
  - From below: the ring is not drawn from under the table (it sat over the lamp's
    underside); the columns fade out below the table (they made the diagonal beam); the
    room seen through the table is darker, with the lamp's glow where the line of sight
    crosses the glass; the legs' gloss 0.25 to 0.12 (they sparkled with reflected LEDs).
  - Phone upright: the outside field of view narrows on a tall view (`src/camera/index.js`
    outsideFov, FOV_TALL 0.63 at width/height 0.56 and under, FOV_OUT 0.75 at 1 and over):
    the lamp fills the width and the empty upper half shrinks; the backdrop discs are
    smaller. The phone's sheet 36vh to 32vh (`src/ui/style.js`), so it covers the
    reflection rather than the lamp.
  - Passage read as a hard cut: the passage spring's omega 6 to 4.5 (`src/camera/index.js`
    PASS): about 1.3 s instead of 0.9 s. The camera's unit tests pass unchanged.
  - Space compile and nebula: `psv_fbm3` (`src/core/glsl.js`) loops to a uniform-dependent
    exit (min(uPlaneCount, 4), always 4) and turns each octave by an orthonormal matrix
    (the value noise's grid no longer lines up into blocks); the dust lanes sharper
    (`src/scenes/space.js` smoothstep 0.5..0.7 to 0.52..0.64). Cold first picture of space
    2.5 s to 1.6 s.
  - Nothing says the viewer is starting: `src/main.js` puts a quiet "Lighting the lamp..."
    line in the middle of the page; the first frame only lets it paint, the second draws
    (and compiles) and removes it.
  - "Controls hidden" notice over the stand and reflection: the notice sits at the top
    centre, under the bar row, at every size (`src/ui/style.js`).
  - Nothing brings the hint back: a single click or tap on the picture while the controls
    are hidden shows the notice again (`src/ui/index.js`; a drag's end, over 8 px, does
    not).
  - Help card lists keys on a phone: the Keys section and the arrow-keys row are left out
    on a touch screen (`(hover: none) and (pointer: coarse)`).
  - Panel too long, no sign it scrolls: sliders two to a row at every size, rows 7 to 6 px
    apart, panel 272 to 296 px wide; a fade at the panel's foot while there is more below
    (`psv-more`, kept up to date on scroll, resize and layout).
  - Headings and notes small and dim: headings 10.5 to 11 px, #7d8096 to #a4a7bf; notes
    and status 11.5 to 12 px and lighter; labels lighter.
  - Nothing says what the page is: the name, small, at the top left while the controls
    are shown (`#psv-title`, hidden with them).
  - Panel open over the right third at 915x412: the panel starts open only at 700 px wide
    and 560 px tall or more (`TALL`).
- 10:36 first-picture times, cold, Chromium, built file (three runs): studio 1.34 to
  1.48 s, void 0.86 to 0.95 s, space 1.61 s. Frame time 1920x1080, median of 90: dodeca
  inside dots depth 1 7.8 ms (unchanged), strips 6.0 ms, studio 2.5 ms, space 3.0 ms.
- Failed repairs: the horizon wash (1 try, fixed by the second shape); none at two.
- 10:41 second group:
  - Stand missing from the table's reflection: the legs are tested along the mirror ray
    from the point where the line of sight meets the table (one more `scn_bar` a leg,
    inside the existing loop, `src/scenes/studio.js`); where a leg is seen there the table
    shows dark metal instead of the lamp. The ring is not (it sits on the table, so its
    image is hidden under it). Studio cold first picture 1.37 to 1.42 s after it (four
    runs), against 1.3 s before T07: within a fifth.
  - The show's cut as motion (`.tmp/T07/cut.mjs`, per frame: the centre's brightness and
    the eye's step): the view moved only in the black (one 3.2-unit step at brightness 0),
    but the dip fell from 111 to 0 in 0.3 s and the new view arrived still, starting to
    turn about 0.6 s after the light came back. SHOW_FADE 0.8 to 1.1 s
    (`src/show/index.js`), and `camera.snap` keeps the auto-rotation running (hold 1, idle
    at SPIN_IDLE; the phase is still 0, `src/camera/index.js`), so a cut arrives turning.
    Camera and show unit tests pass unchanged.
  - Passage, measured after the change (`.tmp/T07/passage.mjs`): the eye moves for 2.0 s
    (the spring's tail included), largest step 0.034 a frame (0.047 before), the glass
    crossed at 0.84 s (tetrahedron) and 0.69 s (cube); the sideways step a frame 0.000
    (tetrahedron) and 0.003 (cube) at the default view. Stills `.tmp/T07/passage/p0..p9`.
  - The "starting" line: present before the first picture and removed after it
    (`.tmp/T07/start.mjs`); first contentful paint at 288 ms against the first picture at
    1351 ms (space, Chromium), so it shows for about a second.
  - WebKit: `node scripts/verify.mjs --engine webkit --only one-file` PASS (max 255).
- 10:44 third group, after looking at the first "after" stills:
  - White at 200% blown out: the White palette's colours 1 and 0.5 to 0.8 and 0.3
    (`src/leds/palettes.js`): its mean was about 2.5 times Neon's luminance at the same
    brightness, and the darker half of the walk now separates the strips.
  - Solid glow still a wash in the first after still: stronger (corners at 35 % of the
    middle, 0.35 + 0.65 sin(pi u)) and each edge 0.12 apart on the palette (chunk and
    mirror).
  - The columns, moved into view, showed as soft blobs hanging from the top edge (only
    their faded foot was on the screen): their foot fades in over 0.035 of rd.y instead of
    0.1, so on the screen they read as upright bars of light from near the horizon.
  - Phone sheet 32vh to 30vh: the larger lamp's lowest part had come back under it.
  - The columns still read as wide soft panels: narrower (cone 0.9975 to 0.9988 and
    0.9982 to 0.9991), so they are bars of light either side of the lamp, as the light
    bars at the left of the first photograph.
- 10:50 gate: NOT PASSED, `solids-draw` failed in Chromium, Firefox and WebKit (the
  strips, above). Repair in the same item (strip energy back to before, width kept); the
  case passed alone in all three engines; 10:52 gate PASSED (below).
- 10:52 `npm run gate`: plans 0.1 s, imports 0.1 s, tests 1.2 s (188 passed), build 0.1 s
  (100,039 bytes), verify 110.5 s (30 cases, 30 passed): PASSED in 112.0 s.
- Final "after" stills of every state at both sizes in `.tmp/T07/after/`, from the gated
  build.
- 11:00 a second try at whiter strips, at the same light: the strip's core paled toward
  the mean of its channels (40 % at the core, `rnd_lights`). `solids-draw` failed in
  Firefox (icosahedron 0.049 past the outline): paling raises luma (green weighs most), so
  the glow past 40 px counts as lit. Undone by editing it back (the build is again
  100,039 bytes, as gated). Two tries at this item have failed: it stays left.
- 11:00 final `npm run gate` on the final tree: plans 0.1 s, imports 0.1 s, tests 1.2 s
  (188 passed), build 0.1 s (100,039 bytes), verify 109.6 s (30 of 30): PASSED in 111.0 s.
- 11:02 the weakest state, once more: from below the table the base ring is drawn again,
  as a dark band in the setting where the line of sight crosses the glass under it
  (`scn_background`, `src/scenes/studio.js`), so the legs stand on something; being part
  of the background it never covers the lamp, as the solid ring did (`below-tetra-412`,
  `below-cube-1280` retaken). Studio cold first picture 1.39 s after it.
- 11:02 final `npm run gate`: plans 0.1 s, imports 0.1 s, tests 1.2 s (188 passed), build
  0.1 s (100,468 bytes), verify 110.3 s (30 of 30): PASSED in 111.7 s. The gate at 11:00
  (111.0 s, 100,039 bytes) is superseded by this one.
- 11:04 on the final build: frame time at 1920x1080, median of 90 (p90): dodeca inside
  dots depth 1 7.8 ms (8.2), strips 6.0 (6.4), icosahedron inside dots 5.4 (5.8), studio
  2.4 (3.8), space 2.9 (4.4). Cold first picture, Chromium: studio 1.39 s, space 1.49 s,
  void 0.88 s (before T07: 1.3, 2.5, 0.8).
- Tetrahedron lattice: stills at depth 0.5 and 0.7 (`.tmp/T07/tetra-d05.png`,
  `tetra-d07.png`, controls hidden): at 0.5 the lattice is plainer and a black vanishing
  area shows in the middle; at 0.7 it is denser and reads as the lamp. Left as taste.

### Second pass

- 11:15:05 started (the first pass is committed as 6e753c0; `solids-draw` was narrowed
  by its owner in 2124cec: outside the outline a cell counts as lit only over luma 40,
  past a tenth of the shorter side). Stills of this pass at 1280x720, 412x915 and
  915x412 in `.tmp/T07/after2/` (`.tmp/T07/stills2.mjs`); working stills in
  `.tmp/T07/p2a/`.
- Whiter strips (third try, the first approach again, after the case's change). First
  version: each LED sample's colour mixed toward its largest channel by its core's share,
  in `rnd_lights`. Without a limit it paled the whole lattice (`p2a` stills, seen and
  changed at once); limited to the first wall a ray meets (0.3 on the second) the near
  strips were pale bars and the depth kept its colours. But it cost frame time: the worst
  view 7.8 to 8.5 ms (8.6 with the work skipped on deeper bounces, 8.5 with dots left
  out; 7.8 with the code switched off), over the 8 ms target. Kept version: once per
  pixel on the first wall of the room loop, strips only, the light gathered there is
  mixed toward its largest channel by RND_HOT 0.7 times smoothstep(0.4, 1.6, that
  channel) (`src/render/trace.js`), so only the hot cores go white and the glow and every
  deeper reflection keep their colour; strips wider and hotter again (RND_STRIP 0.017,
  RND_STRIP_CORE 2.0). Worst view 7.8 to 7.9 ms. Dots keep their colour (the second
  photograph's dots are saturated). `solids-draw` passes in all three engines.
  Stills `after2/strips-neon-*`, `strips-ember-*`, `dots-neon-*`, `dots-ember-*`,
  `inside-dodeca-*`.
- Space lost its colour: the turned octaves (first pass) gather the noise nearer 0.5, so
  the clouds had flattened. Each field is now stretched about 0.5 (times 1.7, clamped),
  the density's window 0.36..0.86 to 0.34..0.84, the brightness 0.3 to 0.36, the colours
  a little deeper, the teal 0.5 to 0.55 (`src/scenes/space.js`). Magenta and blue clouds
  with teal and dark lanes again, no blocks (`after2/scene-space-1280x720`). Space cold
  first picture 1.54 s.
- Studio backdrop lights read as artifacts: the six lights are now small round discs of
  a few sizes (radii 0.022 to 0.045 rad, an even disc with a soft edge and a slightly
  brighter rim), three low over the lamp and three round the rest of the room, placed so
  that the default view holds each whole or not at all at 1280x720, 412x915 and 915x412
  and none sits only behind the panel (the placement and its arithmetic are in the
  comment over LIGHTS in `src/scenes/studio.js`); their drift is smaller (0.025 rad
  across, 0.008 up) so they stay so. The two tall columns are gone. Brighter colours, as
  the discs are smaller.
- Studio from below (one try): the legs seen from under the table are dark rods with no
  reflected LEDs (colour times 0.2, gloss 0), and the table's underside has a faint sheen
  of the lamp's colour, strongest at a grazing angle (`scn_background`). Kept: the
  sparkling grey rods are gone and the glass reads as a plane (`after2/below-cube-*`,
  `below-tetra-*`). Not the smoked glass (it would need the renderer to weight the lamp
  behind the table).
- Phone title on two lines: the name stays on one line (no wrap) and is left out under
  480 px of width (`src/ui/style.js`).
- The low left light at first sat at elevation 0.05 and its drift took it to 0.042: the
  unit test `studio backdrop lights` requires every light above 0.05 (sin of the
  elevation) and failed in the gate (11:33). Not the test's to change: the light now
  sits at 0.06 (lowest 0.052). The first-minute look at 915x412 also moved it in and
  down (offset 0.48 to 0.4), as it was cut by the top edge and touched the name there.
- 11:34 on the final build: cold first picture, Chromium: studio 1.41 s, space 1.48 s,
  void 0.87 s (earlier runs of this pass: 1.40 to 1.43, 1.48 to 1.54, 0.87 to 0.92).
  Worst frame time (dodeca inside, dots, depth 1, 1920x1080) median 7.8 ms, p90 8.3.
  `node scripts/verify.mjs --engine webkit --only one-file` PASS.
- 11:33 `npm run gate`: plans 0.1 s, imports 0.1 s, tests 1.2 s (188 passed), build
  0.1 s (101,213 bytes), verify 111.1 s (30 of 30): PASSED in 112.6 s.


- `tests/unit/core/gl.test.mjs` refuses any quote in the shared GLSL text, comments
  included: an apostrophe in a comment fails it. Write GLSL comments without apostrophes.
- `solids-draw` has almost no room in Firefox and WebKit at 640x360: the icosahedron's
  share of lit cells past the outline is 0.028 against a limit of 0.03 (as before T07).
  Anything that brightens the strips or raises their luma (brighter cores, paler cores)
  fails it there; Chromium at 1280x720 has more room (0.014). The look of the strips is
  held by that case's threshold.
- A screenshot cannot catch the "starting" line: Playwright waits for a frame, which
  waits for the compile. The paint timing (first contentful paint against the first
  picture) is the evidence that it shows.
- The view from below is still the least finished part of the studio: the table is only
  a soft glow where the line of sight crosses it.

## 10. Decision log

- D1: the default view (yaw, pitch, distance) is in `src/contracts.js` DEFAULTS; the stand
  is made to fit by the stand's own numbers instead, and the phone's framing by the
  camera's field of view on a tall view. The camera's tests assert that the eye is at
  `dist` from the centre, so a look-at point off the centre was not used.
- D2: the black hole at the vanishing point at the lowest depth is kept: the browser case
  `mirror-depth` measures the vanishing point at depth 1 against depth 0 (at least 3 times
  as bright), so filling it would change what that check measures.

- D3: the show's fade 0.8 to 1.1 s and `camera.snap` keeping the auto-rotation: both
  are numbers and behaviour inside their modules (the cut is still made at the darkest
  point, the phase is still 0); the show's and the camera's tests pass unchanged.
- D4: the strips keep the light per unit length they had (see Progress): the case
  `solids-draw` bounds the glow past the outline, and its threshold is not this task's.
  Superseded in the second pass: the case's owner narrowed it (2124cec), and the strips
  are wider and hotter again.
- D5 (second pass): the white-hot core is worked out once per pixel on the first wall,
  from the light gathered there, not per LED sample: per sample it cost 0.7 ms in the
  worst view (8.5 ms against the 8 ms target). The per-pixel form cannot tell a strip's
  core from two strips crossing; at the first wall that is the same thing to the eye.

## 12. Outcomes and retrospective

Every item of the list, with what became of it (stills: `.tmp/T07/before/` and
`.tmp/T07/after/`, same names, `-1280` and `-412`):

- Void black beside the lamp: looked at, black (`scene-void`); `scenes-differ` void max
  0.6 of 255. Done (nothing to change).
- Dots round: round beads from every side (`dots-cube`, `dots-dodeca`), now larger with a
  halo. Done.
- Tetrahedron lattice tangled: left, taste. A lower default depth is plainer but shows a
  black vanishing area (`.tmp/T07/tetra-d05.png` against `tetra-d07.png`); the default
  depth is also the contract file's DEFAULTS.
- Stand missing from the table's reflection: legs done; the ring's image lies under it.
- Table's reflection nearly as bright as the lamp: done (gloss 0.38 to 0.2; `out-tetra-412`).
- Room above the horizon plain dark: done (wall wash; in the second pass the columns gave
  way to six small round out-of-focus lights placed for the default view at every size;
  `after2/hidden-*`).
- Stand's ring cut by the bottom edge: done (`first-still-1280`, `out-tetra-1280`,
  `.tmp/T07/land-915.png`).
- From straight below the ring hides the lamp: done (the ring is not drawn from below;
  `below-cube-1280`).
- Nebula blocky patches and soft lanes: done; the colour it lost in the first pass is back
  in the second (`after2/scene-space-1280x720`).
- Phone sheet covers the lamp's lowest part: done (`panel-toggled-412`).
- Help card lists keys on a phone: done on a touch screen (`help-412`).
- Desktop notice over the reflection: done (`hidden-notice-1280`).
- Black hole at the vanishing point at a low bounce limit: left, it would change what a
  check measures (D2; `depth0-1280`).
- Grey haze on the upper glass: done (outer reflection 1.2 to 0.8).
- Strips thinner and less white than the photograph: done in the second pass (wider, and
  the near strips white-hot at the core with the colour in the glow and the depth), after
  `solids-draw` was narrowed by its owner.
- Icosahedron inside at the highest depth, busy corners: left, taste: the corners are
  where five edges meet seen end-on in every reflection, as in a real lamp
  (`inside-icosa-deep-1280`).
- Sideways slide in the passage: measured 0.000 a frame on the tetrahedron at the
  default view, 0.003 on the cube; nothing to change.
- Pulse restful: done (0.3 Hz, a higher floor).
- Sparkle and chase dark: done (`preset-chase`, `preset-sparkle`,
  `void-icosa-dots-sparkle`).
- The LED chunk's compile, measured on the product: studio 1.40 s, void 0.82 to 0.85 s,
  space 1.47 to 1.49 s cold in Chromium (the 1 s target in architecture.md section 5 is
  met only by the void).
- Space 2.5 s to its first picture: done, 1.47 to 1.49 s.
- Nothing says the viewer is starting: done.
- Show snaps the view at each cut: watched as motion; the cut is in the black; the dip is
  now longer and the new view arrives turning. Done.
- Weakest state (void, dots, Aurora, Chase, Sparkle on the icosahedron): done
  (`void-icosa-dots-*`).
- Phone upright, large disc over an empty upper half: done (`first-still-412`).
- Dark studio from below: done (no ring over the lamp, the ring seen through the glass as
  a dark band under the legs, no beam, the table as a glow); still the least finished
  view (Surprises).
- Stand cut and notice over the stand at 1280x720 and 915x412; panel open at 915x412:
  done.
- Nothing brings the hint back after it fades: done (a click or tap shows it again;
  `hidden-click-*`).
- Panel scrolls with no sign of it: done (shorter, and a fade at its foot).
- Headings and notes small and dim: done.
- Solid glow a wash; White at 200 % blown out: done (`preset-solid-1280`, `white-200-1280`).
- Nothing says what the page is: done (the name at the top left).
- Tetrahedron's legs thin: done (0.016 for every stand).
- Dark studio very dark: done (as for the room above the horizon).

Second pass (11:15 to 11:36): whiter strips, the nebula's colour, round backdrop lights,
the view from below, the phone's title (Progress, Second pass). The four items left
after the first pass, as they stand now: whiter strips, done; the black hole at the
lowest depth, left (it would change what `mirror-depth` measures); the tetrahedron's
lattice, left as taste (`.tmp/T07/tetra-d05.png` against `tetra-d07.png`); the busy
corners inside the icosahedron at the deepest setting, left as taste
(`after/inside-icosa-deep-1280.png`).

After the second pass the weakest state, to my eye, is still the studio from below, now
much less so (dark legs, a sheen on the glass, the ring under them;
`after2/below-cube-1280x720`): the table is a plane only by its sheen and glow. Next
after it: the void with dots and a dark preset on the icosahedron (`after2/void-icosa-dots-*`),
which is readable but dim in its lower half.

The weakest state after the first pass, to my eye: the dark studio seen from below the table
(`below-tetra-412`, `below-cube-1280`): the lamp is clear and the legs stand on the ring
seen through the glass, but the table itself reads only as a soft glow. With more time:
the table from below as smoked glass, a dim plane that also darkens the lamp seen through
it (that needs the renderer to weight the lamp behind the table, so it touches
`src/render/trace.js`, not only the scene).

Not looked at: a real phone or tablet (no device here); Safari; how the passage and the
cut feel at a display's refresh rate rather than in sampled frames; the microphone with
real sound (never opened); every solid inside at the phone size beyond the stills taken.
