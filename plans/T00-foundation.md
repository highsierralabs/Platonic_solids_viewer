---
id: T00-foundation
title: Foundation - contracts, core, tooling and the fixture host
status: done
depends_on: []
owns: [package.json, package-lock.json, scripts/**, src/contracts.js, src/core/**,
       src/shell.html, dev/fixtures/**, tests/unit/core/**, tests/browser/lib/**,
       plans/T00-foundation.md]
reads: [architecture.md, AGENTS.md, plans/README.md]
updated: 2026-12-12
---

# T00: foundation

## 1. Purpose

Nothing a user sees yet. After this task five agents can each build one part of the
viewer at the same time, see it running in a fixture host, and check it, without reading
each other's code: the contracts are frozen, the shared core exists and is tested, and
the build, the gate, the per-task check and the browser driver work.

## 2. Context and orientation

- The design is `architecture.md`: §3 (the two ideas, the module map, GLSL assembly), §4
  (what the contracts hold), §6 (the gate, the case shape, the evidence harness), §8
  (who owns what).
- `scripts/plans-check.mjs` and `scripts/gcg-evidence.mjs` are already in place and
  committed with this task's first commit. Do not edit either: they are copies of the
  skill's tools. `plans-check.mjs` exports `readPlans`, `findPlan` and `ownsMatcher`
  for the per-task check.
- The prototype in `.tmp/proto/` (see `AGENTS.md`, "This machine") is the model for the
  fixture host's trace and for the screenshot driver.
- You may read, as a model for the tooling only, `C:/highsierralabs/Synthwave_Fractal_Viewer_E/scripts/**`
  and its `tests/browser/lib/**` (the operator's own neighbouring build, same stack,
  read-only). Adapt what fits; say in each file's header where it came from. Its hook is
  called `__sfv` and its env override `SFV_CHROMIUM`: here they are `__psv` and
  `PSV_CHROMIUM`. Read nothing else there.

## 3. Scope

Owned paths: the frontmatter. Everything else is read-only. Non-goals: no product module
(`src/render`, `src/scenes`, `src/leds`, `src/audio`, `src/camera`, `src/input`,
`src/ui`, `src/show`, `src/main.js`), no browser case (`tests/browser/cases/` is T06's),
no README.

## 4. Interfaces

This task writes the contracts. What follows is the design they must hold; where a
detail is missing, decide it, write it in the file, and log it in §10.

**`src/contracts.js`** (plain literals, no `Object.freeze`, no imports):

- Lists, each an array of `{ id, name }`:
  `SOLIDS` tetra, cube, octa, dodeca, icosa. `STYLES` strip, dots. `PATTERNS` rainbow,
  cycle, chase, pulse, sparkle, duo, solid, aurora, spectrum (the last is made for
  sound). `PALETTES` neon, rainbow, ice, ember, synth, forest, gold, white. `SCENES`
  studio, void, space. Display names are yours ("Dodecahedron", "Rainbow flow", ...).
- `SCHEMA`: one entry per settings key, `{ kind, default, link, min?, max?, list?, wrap? }`
  where `kind` is `list`, `number`, `int` or `switch` (0 or 1), and `link` is the
  one-letter key in the page address or `null` when the address does not hold it.

  | Key | Kind | Default | Range | Link |
  |---|---|---|---|---|
  | `solid` | list SOLIDS | dodeca | | s |
  | `style` | list STYLES | strip | | l |
  | `pattern` | list PATTERNS | rainbow | | p |
  | `palette` | list PALETTES | neon | | c |
  | `hue` | number | 0 | 0 to 1 | h |
  | `speed` | number | 1 | 0 to 2 | v |
  | `bright` | number | 1 | 0.2 to 2 | b |
  | `depth` | number | 0.7 | 0 to 1 | d |
  | `leds` | int | 14 | 4 to 40 (LEDs along one edge, dots style) | n |
  | `scene` | list SCENES | studio | | e |
  | `yaw` | number | 0.6 | wraps to -pi..pi | y |
  | `pitch` | number | 0.25 | -1.4 to 1.4 | x |
  | `dist` | number | 3.4 | 1.6 to 8 (orbit distance from the centre, outside) | z |
  | `inside` | switch | 0 | | i |
  | `spin` | number | 0.25 | -1 to 1 (auto-rotation; 0 is off) | r |
  | `show` | switch | 0 | | a |
  | `period` | number | 20 | 5 to 120 seconds | t |
  | `ui` | switch | 1 | | u |
  | `sound` | switch | 0 | | none |
  | `sens` | number | 0.5 | 0 to 1 | none |

  `DEFAULTS` is derived from it. `normalize(patch)` returns only valid keys, clamped,
  wrapped and rounded; an unknown list id falls back to the default.
- The GLSL chunk contract as a documented block (and the same text in `src/core/glsl.js`
  as the header the programs start with):
  - World: the solid is centred at the origin, circumradius 1, y up, right-handed.
    Colours are linear and unbounded; the renderer tone-maps.
  - Standard uniforms, always set by whoever hosts the program:
    `uRes` (vec2, target pixels), `uTime` (float, seconds), `uCamPos` (vec3),
    `uCamBasis` (mat3, columns right, up, back; the camera looks along -back), `uFov`
    (float, radians across the shorter side), `uPixel` (float, radians a pixel),
    `uPlaneN[20]` (vec3), `uPlaneCount` (int), `uInradius`, `uEdgeLen`, `uBottom` (float,
    the y of the solid's lowest point), `uLamp` (vec3, the lamp's average colour times
    its brightness), `uFade` (float, 0 to 1).
  - `struct ScnHit { float t; vec3 n; vec3 color; float gloss; };` `color` is the lit
    colour of the surface; `gloss` is how much of a mirror reflection the host adds.
  - A scene chunk defines `vec3 scn_background(vec3 ro, vec3 rd)`, `vec3 scn_env(vec3 rd)`
    (cheap: it is called at every bounce) and `bool scn_hit(vec3 ro, vec3 rd, out ScnHit h)`.
    Its own names start `scn_` and its uniforms `uScn`.
  - The LED chunk defines `vec3 led_color(vec3 pos, float edge, float u)`: the light of
    the LED at world point `pos`, on the edge with id `edge` (a whole number below 400,
    stable for a solid), at `u` from 0 to 1 along it. In dots style the host passes the
    dot centre's `pos` and `u`. Its own names start `led_` and its uniforms `uLed`.
  - The host's own names start `rnd_` and its uniforms `uRnd`. Shared helpers start
    `psv_`.
- JSDoc typedefs (the shapes below are the contract):
  - `Settings`: the keys of `SCHEMA`.
  - `View`: `{ pos, right, up, back: number[3], fov: number, inside: boolean, moving: boolean }`.
  - `AudioFrame`: `{ on: boolean, level, bass, mid, treble, beat: number (0..1), bands: Float32Array(16) }`,
    with `SILENCE` exported as the frame for no sound.
  - `Frame`: `{ time, dt, width, height (CSS pixels), dpr, fade, audio: AudioFrame }`.
  - `Scene`: `{ id, glsl, uniforms(settings, frame) -> Record<string, number | number[]> }`.
    `src/scenes/index.js` exports `scenes`, one for each id of `SCENES`.
  - `LedChunk`: `{ glsl, uniforms(settings, frame), lamp(settings, frame) -> number[3] }`.
    `src/leds/index.js` exports `leds`.
  - `Renderer`: `createRenderer(canvas, { scenes, leds })` from `src/render/index.js` ->
    `{ ok: boolean, draw(settings, view, frame), still(settings, view, frame) -> Promise<Blob>, info() -> { renderer, width, height, scale, bounces, floatTargets, ms }, dispose() }`.
    `ok` is false when there is no WebGL2; then `draw` does nothing.
  - `Audio`: `createAudio(options?)` from `src/audio/index.js` ->
    `{ state() -> 'off' | 'asking' | 'on' | 'denied' | 'unavailable' | 'error', start() -> Promise<state>, stop(), frame(dt, sens) -> AudioFrame }`.
  - `Camera`: `createCamera()` from `src/camera/index.js` ->
    `{ step(dt, settings, viewport) -> View, snap(settings) }`.
  - `attachInput(element, store, options?) -> detach` from `src/input/index.js`.
    Gestures write `yaw`, `pitch`, `dist` and `inside` with `store.set(patch, 'input')`;
    `options.onDouble()` is called on a double tap or double click, `options.onActivity()`
    on any pointer or key use of the picture.
  - `UI`: `createUI(root, store, actions)` from `src/ui/index.js` ->
    `{ notice(text), setMic(state), setFullscreen(on), dispose() }`, where `actions` is
    `{ fullscreen(), still(), copyLink(), sound(on) }`. The UI owns the keyboard
    shortcuts for actions and switches; the input module owns the keys that move the view.
  - `Show`: `createShow(store)` from `src/show/index.js` -> `{ step(dt) -> fade (0..1), poke() }`.
  - The test hook, set by the entry point: `window.__psv = { ready, frames, webgl2, settings(), view(), audio() -> { state, level }, info() }`.
    Reads only.

**`src/core/`** (pure: no DOM, no WebGL except `gl.js`, which takes a context as an argument):

- `solids.js`: `solidData(id) -> { id, normals: number[][], inradius, edge, vertices, edges: [i, j][], bottom }`
  for circumradius 1, in the display pose (y up): tetrahedron, cube and dodecahedron
  resting on a face; octahedron and icosahedron standing on a vertex. `edgeId(lo, hi)`
  as the shader computes it. The prototype has the normals; rotate them into the pose.
- `store.js`: `createStore(initial?) -> { get(), set(patch, source?) -> changed keys, subscribe(fn(settings, changed, source)) -> unsubscribe }`.
  `set` normalises through the schema and calls subscribers only when something changed.
- `link.js`: `encode(settings) -> string` (only keys that differ from the default,
  `k=v` joined by `&`, numbers to three decimals, no leading `#`), `decode(text) -> patch`
  (never throws; ignores what it does not know).
- `vec.js`: the few vector helpers the modules share, and `viewRay(view, ndcX, ndcY, aspect)`,
  the same formula the shader uses (the field of view spans the shorter side).
- `glsl.js`: `GLSL_HEADER` (version, precision, the standard uniforms, `ScnHit`) and
  `GLSL_COMMON` (`psv_hash11`, `psv_hash21`, `psv_hash31`, `psv_noise3`, `psv_fbm3`,
  `psv_hue`), and `VERTEX_SOURCE` (the full-screen triangle).
- `gl.js`: `compile(gl, vertex, fragment) -> program` (throws with the shader log and
  the numbered line), `setUniforms(gl, program, values)`: sets every active uniform that
  has a value by name, by its reflected type (float, int, vec2, vec3, vec4, mat3, and
  arrays of float and vec3), and `standardUniforms(settings, view, frame, target)`.

**`src/shell.html`**: doctype, charset, viewport meta for a phone, `<title>`, the empty
icon link, a full-window `<canvas id="psv-canvas">`, `<div id="psv-ui">`, a
`<div id="psv-fallback" hidden>` for the no-WebGL2 message, a `<noscript>` line, base
styles (black page, no scroll, `touch-action: none` on the canvas), and the marker the
build replaces with the script.

## 5. Plan of work

**M1. Contracts and core.** Write `src/contracts.js`, `src/core/*` and their unit tests
(`tests/unit/core/*.test.mjs`): for each solid the face, vertex and edge counts, Euler's
formula, equal edge lengths, every vertex at distance 1, every face at the inradius, the
display pose's lowest point; `normalize` on good, bad and out-of-range values; store
notifications; `encode`/`decode` round trip over random settings and on garbage. Proof:
`npm test` passes; each test was seen to fail once (break the thing it is about).

**M2. Tooling.** `scripts/build.mjs` (esbuild as a library; `src/main.js` ->
`dist/platonic-solids-viewer.html`, or `--entry <file> --out <dir>` for a dev page;
refuses a bundle holding the closing script tag or the HTML comment opener; prints the
bytes), `scripts/lib/browser.mjs` (launch by engine, throwaway profiles, hard timeouts,
renderer string and class; options for extra Chromium switches and Firefox prefs, which
the sound cases need), `scripts/lib/imports.mjs` (the import rules of §3),
`scripts/shot.mjs`, `scripts/check-task.mjs`, `scripts/verify.mjs` (runs the case
modules in `tests/browser/cases/` per engine; `--engine`, `--only`, `--list`, `--file`,
`--cases`, `--report <json>`), `tests/browser/lib/` (`openPage`, `settle`, `readCanvas`
through the page's own WebGL2 context after its draw, `hook`, `drag`, `touch`, `pinch`
through CDP, `wheel`, `catchDownload`, a PNG reader, a local server), `scripts/gate.mjs`
and `scripts/release.mjs` (`copy`, `check`), and the `package.json` scripts named in
`AGENTS.md`. The gate runs plans-check with `--unowned`, the import rules, the unit
tests, the build and verify, prints each member's time, and stops at the first failure.
Until T06 writes `src/main.js` the build member builds `dev/fixtures/demo.js` instead
and the gate says so in a line of its own; with no case modules verify reports none.
When `GCG_RESULT` is set the gate writes the harness's result file (schema
`gcg-result/1`, `evidence-harness.md` is summarised in `AGENTS.md`): one case for each
member and one for each browser case as `<engine>.<id>`, a skipped case as `skip`, and
it takes `GCG_RUN_ID` out of its members' environment. Proof: each command runs and
prints what its header says; the gate passes on the tree as it stands.

**M3. The fixture host.** `dev/fixtures/host.js`: a one-pass WebGL2 renderer with every
member of `Renderer`, built from `GLSL_HEADER`, `GLSL_COMMON`, an LED chunk, one scene
chunk and a plain trace (the prototype's, without bloom, with dots as one row on the
edge), using `setUniforms` exactly as §3 "GLSL assembly" says, so that it proves the
chunk contract before it freezes. `dev/fixtures/scene.js` (a black background, a faint
`scn_env`, and a `scn_hit` on a floor plane under `uBottom`, so the stand's seam is
exercised), `dev/fixtures/leds.js` (two patterns: hue by position, one colour),
`dev/fixtures/camera.js` (orbit from the settings, no easing), `dev/fixtures/strip.js`
(a bare row of buttons that set any key, with every member of `UI`), `dev/fixtures/audio.js`
(an `Audio` that plays a slow synthetic `AudioFrame`), and `dev/fixtures/demo.js`: a
whole dev entry (store, address, host, fixtures, the hook) that every later task copies
from. Proof: `node scripts/build.mjs --entry dev/fixtures/demo.js --out .tmp/T00/` then
`scripts/shot.mjs` for each solid, outside and inside, in Chromium, Firefox and WebKit;
look at the stills and say what is seen. No console error in any engine.

## 6. Validation and acceptance

- `npm test` passes; `npm run gate` passes and prints its members' times.
- `npm run check:task -- T00` exits 0, and for a plan with no files yet it says so and
  exits 0.
- The demo page shows each of the five solids with its reflections, outside and inside,
  in three engines, with no console error (stills in `.tmp/T00/`, described in §8).
- `node scripts/plans-check.mjs --unowned` passes with your files in place.
- A scratch case in `.tmp/T00/cases/` run through `verify.mjs --file ... --cases ...`
  reads the fixture demo's canvas and fails when the canvas is black (shown once).

Human checks: none beyond the stills.

### Evidence (runs made by T00, 2026-12-12, 07:32 to 07:55 by the clock)

```
npm test                               -> tests 59, pass 59, fail 0
npm run check:task -- T00              -> PASS files 41 / imports / bundle 14 / tests 59 passed; check:task T00-foundation: PASSED
npm run check:task -- T03              -> T03-leds-sound owns no file on disk yet (besides its plan); PASSED (no files yet), exit 0
node scripts/plans-check.mjs --unowned -> OK, exit 0
npm run gate                           -> FIXTURE MODE line; PASS gate.plans 0.1 s, gate.imports 0.1 s, gate.tests 0.2 s,
                                          gate.build 0.1 s (qualified), gate.verify 0.3 s (qualified: no browser case yet);
                                          gate: PASSED: all 5 members passed in 0.8 s, exit 0
GCG_RESULT=.tmp/T00/gcg-result.json npm run gate   -> result file written (5 cases, schema gcg-result/1, gate_mode fixture)
node scripts/gate.mjs --cases .tmp/T00/cases       -> 3 browser cases pass in three engines; gate PASSED in 6.1 s
gate with a scratch case that skips, no runner     -> FAIL gate.verify (1 skipped, not a pass outside the runner), exit 1
the same with GCG_RUN_ID and GCG_RESULT set        -> SKIP gate.verify, skip written for webkit.needs-mic, exit 0
node scripts/gate.mjs --entry dev/fixtures/demo.js (product mode, no case) -> FAIL gate.verify: it reported no case, exit 1
node scripts/verify.mjs (no case, no --allow-none) -> exit 1
verify --file .tmp/T00/demo.html --cases .tmp/T00/cases       -> PASS chromium/firefox/webkit.canvas-lit (max 248/247/247, lit share 0.606)
verify --file .tmp/T00/demo-black.html (host writes black)    -> FAIL chromium.canvas-lit {"max":0,"litShare":0}, exit 1
node .tmp/T00/mutate.mjs               -> 22 planted faults in T00's own source, 22 caught by the unit test meant for each
build of a script holding the comment opener               -> build: FAILED ... HTML comment opener, exit 1
release copy/check on a scratch copy of scripts/ (.tmp/T00/reltest) -> missing: FAILED exit 1; copy exit 0; check same exit 0;
                                          after changing the built file: FAILED exit 1; no argument: usage, exit 2
node .tmp/T00/allshots.mjs             -> 34 shots, 0 non-zero exits, errors=[] in every engine
node .tmp/T00/probes.mjs               -> a scene uniform with no value: console warning "fixture host: no value for uScnExtra";
                                          a compile error: the log and lines 193-197 numbered;
                                          --disable-3d-apis: webgl2 false, ready true, frames 4 -> 40, fallback shown, controls hidden
node .tmp/T00/wiring.mjs <engine>      -> chromium, firefox, webkit alike: a strip button steps the solid and the address
                                          follows (#s=icosa&v=0&r=0); a typed hash sets the store; a drag of 80 px turns yaw
                                          by -0.64; sound on gives state on and a varying level; H hides, double click shows;
                                          no error, no request beyond the file
```

What the stills show (`.tmp/T00/shots/`, contact sheets `.tmp/T00/sheet-*.png`), demo with `r=0&v=0`:

- Chromium 1280x720, Firefox and WebKit 640x360: the five solids from outside in strips,
  each with its own lattice of reflections receding behind the glass, a dark frame along
  the edges, the solid resting on the floor in its pose (tetrahedron, cube, dodecahedron
  on a face; octahedron, icosahedron on a vertex) and mirrored in the glossy floor. From
  inside in dots: the rows of dots on the edges and their lattice to depth, for all
  five. The three engines' pictures agree to the eye.
- 412x915: the cube in dots fills the width; the icosahedron from inside fills the
  screen.
- Faults seen, all the fixture's and none a contract problem: from inside, the dots near
  the eye read as ovals where a dot's glow meets the two faces at a grazing angle; the
  frame bars seen from inside look violet-grey where the LED halo lies over them; the
  floor's glossy reflection of the violet `scn_env` light makes a soft horizon band; with
  the eye below the floor (`x=-0.3&z=2.4` on the tetrahedron) the floor hides the lamp
  (see Surprises).
- Frame times read by the host (one-pixel readback after the draw, so GPU time), Chromium
  1280x720 on the RTX 4070 SUPER: 0.3 to 1.0 ms outside, 0.7 to 1.7 ms inside (dodeca
  inside slowest). Single readings, not a budget measurement.

## 7. Idempotence and recovery

Every script is safe to run again. `dist/` and `.tmp/` are ignored and can be deleted.

## 8. Progress

- [x] M1 contracts and core: `src/contracts.js`, `src/core/{solids,store,link,vec,glsl,gl}.js`,
      `src/shell.html`, seven test files in `tests/unit/core/` (59 tests, each file seen to
      fail on a planted fault: `.tmp/T00/mutate.mjs`, 22 of 22 caught)
- [x] M2 tooling: `scripts/build.mjs`, `scripts/check-task.mjs`, `scripts/verify.mjs`,
      `scripts/gate.mjs`, `scripts/release.mjs`, `scripts/shot.mjs`, `scripts/lib/{cli,browser,imports,result}.mjs`,
      `tests/browser/lib/{index,page,input,png,server}.mjs`, the `package.json` scripts
- [x] M3 the fixture host: `dev/fixtures/{host,scene,leds,camera,audio,strip,demo}.js`

Failed repairs, by behaviour: none.

### Review round 1 repairs (2026-12-12, 11:46 to 12:07 by the clock)

Findings 10 and 13 of the outside review, and the contract's side of finding 1. First
repairs; none failed. Failed repairs, by behaviour: none.

- **Finding 10, an eye exactly on a face.** `psv_enter` in `src/core/glsl.js` refused an
  entry at distance exactly 0 (`tin > 0.0`), and `psv_inside` counts a point on a face
  as outside, so an eye on the glass met neither the room nor the lamp. The smallest
  change: `tin >= 0.0` (an eye on a face enters at 0); the header comment says so (no
  quote, no backtick). `psv_inside` is unchanged. Picture check, as asked: stills of the
  built product before and after (Chromium on the GPU, 1280x720, all five solids outside
  and inside, studio and void, `r=0&v=0`, full-resolution `readPixels`;
  `.tmp/R1/stills.mjs`, `.tmp/R1/compare.mjs`): largest difference 1 of 255, in studio
  views only (void 0); two runs of the before build also differ by 1 there. A first
  after run showed 5 at one place of the studio tetrahedron outside (x 256, y 82) that a
  second after run did not repeat (after2 against before: 1 at most); the two after runs
  differ by 5 there, so it is that view's run-to-run variation. Kept. Not shown: a
  picture with the eye exactly on a face (not constructed here; no unit test of
  the GLSL arithmetic exists to extend).
- **Finding 13.** The comment on `View.moving` in `src/contracts.js` now says that
  auto-rotation does not count (T00-D9). No code changed.
- **Contract, additive (finding 1).** The `Camera` typedef lists an optional member
  `fold?: (settings) => number | null` (T04's `fold`, used by the entry point). Nothing
  existing changed shape.

`npm test`: 207 of 207 (core tests unchanged). Gate: PASSED, 30 of 30 cases (12:03).

- 2026-12-12, after the public release, at the operator's word (plan T10): `src/contracts.js`: the switch `turn` added to the schema, `spin` relabelled "Rotation speed"; the contract test lists the new key.

## 9. Surprises and discoveries

- **esbuild folds string concatenation, and `String.fromCharCode` too.** `'<!-' + '-'` and
  `String.fromCharCode(60) + '!--'` both reach the bundle as the comment opener, and the
  build refuses it. The neighbour's advice "write the text in two pieces" does not work
  here. Forms that survive: the regular expression `/<!-{2}/` to test for it, and
  `['<', '!--'].join('')` to make it `[O]`. esbuild escapes the closing script tag inside a
  string itself (it emits `<\/script>`), so that refusal is a second guard `[O]`.
- **The eye can go below the studio floor.** The schema's pitch range (-1.4) at the
  default distance puts the eye under `uBottom` for any pitch below about -0.1 on the
  tetrahedron (asin(-(1/3) / 3.4)), -0.17 on the cube, -0.24 on the dodecahedron and -0.30
  on the octahedron and icosahedron (asin(bottom / 3.4)). With the fixture's
  infinite floor plane the floor then hides the lamp (`.tmp/T00/shots/chromium-tetra-low.png`).
  T02 (a finite base, or no floor drawn from below) and T04 (whether to hold the pitch
  up in the studio) should know; it is not a contract matter `[O]`.
- **Default auto-rotation (spin 0.25) means the picture never holds still.** A still or a
  picture comparison uses the address `r=0&v=0` (spin 0, speed 0). `View.moving` therefore
  does not count auto-rotation (Decision log), so `settle()` can end `[O]`.
- **Firefox logs "WebGL context was lost" as a console warning** when a script calls
  `loseContext()` on a scratch canvas in the page. `rendererString` (scripts/lib/browser.mjs)
  does that on a probe page of its own; `shot.mjs` reads the page's own renderer string
  from the hook instead `[O]`.
- **`gl.getActiveUniform` names an array `uPlaneN[0]`**; `setUniforms` strips the `[0]`, so
  values are given by the plain name `[O]`.
- **The gate's qualifications may not contain a path**: the result writer refuses text
  shaped like one (`a/b/`), so a qualification names things in words `[O]`.
- **What a later task should copy from**: `dev/fixtures/demo.js` (store from the hash,
  the address written 250 ms after a change by `replaceState`, `hashchange` with source
  'link', the frame loop with dt capped at 0.1 s, the hook, the fallback). Each fixture's
  header says what it stands in for.

## 10. Decision log

| Id | Decision | Why |
|---|---|---|
| T00-D1 | `SCHEMA` entries also carry `name` (the control's label); `PATTERNS` marks `spectrum` with `sound: true` | The UI builds the panel from the schema (T05's plan) |
| T00-D2 | `contracts.js` exports `HOOK` ('__psv'), `IDS` (canvas, ui, fallback), `CONTEXT_ATTRIBUTES` (preserveDrawingBuffer true, no alpha, no antialias), `MAX_PLANES` (20), `EDGE_ID_STRIDE` (20), `STANDARD_UNIFORMS` (name, type), `GLSL_CONTRACT` (the chunk contract as text), `defaults()` and `normalizeValue(key, value)` | One source for what the cases, the host and the renderer must agree on; the header test ties `GLSL_HEADER` to `STANDARD_UNIFORMS` |
| T00-D3 | `standardUniforms(settings, view, frame, target, lamp)`: a fifth argument, the LED chunk's `lamp()`; `uLamp` = lamp times `settings.bright` | The plan's signature had no way to the lamp's colour, which `uLamp` needs |
| T00-D4 | `setUniforms` returns the names of active uniforms that had no value; it also sets bool, samplers (as an int unit), ivec2/3/4 and mat4; `activeUniforms` and `numberedSource` are exported | The fixture host names a chunk's missing value in a console warning; the renderer needs samplers for bloom |
| T00-D5 | `GLSL_COMMON` adds `psv_ray`, `psv_inside`, `psv_enter`, `psv_exit` and `psv_edge` (and the private `psv_mix32`, `psv_u01`); `GLSL_HEADER` adds `PSV_MAX_PLANES` and `PSV_PI` and carries `GLSL_CONTRACT` as comments; `assemble(led, scene, host)` builds the program | The view ray and the edge distance must be the same arithmetic in every program and in JavaScript (`viewRay`, `edgeU`); scenes need the solid's tests to keep a stand out of it |
| T00-D6 | Hashes are an integer mix of the float's bits, not `sin`-based | Stable across GPUs and exact for whole numbers (edge ids) |
| T00-D7 | Edge id is `lo * 20 + hi` of the two face indices (lo < hi) in `solidData(id).normals` order; `u` runs along `normalize(cross(N[lo], N[hi]))`; `solidData` adds `edgeFaces` and `edgeIds`, and `solids.js` adds `edgeU` and `isInside` | The prototype's scheme, stated and mirrored in JavaScript so a check can find an LED |
| T00-D8 | `lookBasis(yaw, pitch)`: back = (cos p sin y, sin p, cos p cos y); yaw 0 looks along -z; positive yaw moves the eye toward +x; positive pitch raises it | The view's sign conventions, fixed once |
| T00-D9 | `View.moving` is true while easing toward the settings or carrying momentum; auto-rotation alone is not moving | With spin on by default nothing would ever settle; T04's plan said "anything in motion" |
| T00-D10 | The test hook: `ready` is true once setup is done and the first frame has run, with or without WebGL2; `frames` keeps counting without WebGL2 | A no-WebGL2 case must be able to open the page with the same helper |
| T00-D11 | `decode` returns every key the address holds (the default for one absent or bad), never `sound` or `sens`; a number that is not finite is bad (default), a finite one out of range is clamped; a leading `#` or `?` is accepted; the last of a repeated key wins | Opening an address restores the whole look (R9); "a bad value falls back to the default" |
| T00-D12 | `encode` drops trailing zeros (`z=4`, not `z=4.000`); numbers survive a round trip to 0.0005 | Shorter links; a case compares with that margin |
| T00-D13 | The store delivers each change with a snapshot of the settings as of that change; a `set` made inside a subscriber is queued after the current round, never nested; the default source is 'main' | Subscribers never see a later state than the change they are told of |
| T00-D14 | `src/shell.html` has only the script marker; the controls' styles are created by `src/ui` at run time | T05 owns all the controls' markup and CSS |
| T00-D15 | The gate has five members (plans, imports, tests, build, verify). Fixture mode while `src/main.js` is missing: it builds the demo into `.tmp/gate-fixture/`, verify runs with `--allow-none`, both passes carry a qualification, and the environment records `gate_mode: fixture`. With `src/main.js` present, no case is a failure | The plan asks the gate to pass on the tree as it stands; the qualifications keep that pass from reading as evidence about the product |
| T00-D16 | `verify.mjs` gains `--report <json>` (the gate uses it instead of passing GCG_RESULT down) and `--allow-none`; a case file starting with `_` is a helper; `ctx.launch(args, options)` takes `firefoxUserPrefs` | The gate keeps the runner's variables to itself; the sound cases need Firefox prefs |
| T00-D17 | `Renderer.still` rejects when `ok` is false | A promise must settle |
| T00-D18 | The fixture host's depth reading: reflectance 0.55 + 0.4 d, bounces round(2 + 46 d^2) (25 at the default) | A stand-in only; T01 decides the real mapping |
| T00-D19 | The `imports.test.mjs` unit test checks the rules on `src/contracts.js` and `src/core` only; the whole tree is the gate's `gate.imports` | A sibling's half-written file must not fail T00's check:task |
| T00-D20 | Review round 1: `psv_enter` accepts an entry at distance 0; `psv_inside` keeps a point on a face outside | The smallest change that lets an eye on the glass see the room; stills before and after agree within 1 of 255 |
| T00-D21 | Review round 1: the `Camera` typedef gains the optional `fold` (D-16); the `View.moving` comment matches T00-D9 | Additive; a comment that contradicted the code is corrected |

## 11. Contract change requests

Requests from other plans are entered here by the orchestrator, with their state.

## 12. Outcomes and retrospective

Done 2026-12-12. The contracts, the shared core, the tooling and the fixture host exist and
were run as §6 asks; the evidence is under §6. What the contract gained against §4 is the
Decision log (T00-D1 to D17); nothing in §4 was removed or weakened, and nothing under
"What is agreed" was touched.

Not verified:

- `npm run release:copy` and `release:check` were run only on a scratch copy of
  `scripts/` (`.tmp/T00/reltest/`), because `dist/` and `docs/release/` are not T00's.
- `catchDownload`, `touch`, `pinch`, `wheel` and `serveFile` were not driven against a page
  (no case uses them yet; `drag` was, in `.tmp/T00/wiring.mjs`). `readPng` was not run
  on a real PNG.
- The gate under the real evidence runner (`.gcg/contract.json` does not exist yet); its
  runner path was tried by setting GCG_RUN_ID and GCG_RESULT by hand.
- The fixture host's context-loss path (it clears its programs on restore) was not
  exercised. The fixture audio's states other than 'on' were not driven.
- The fixture is not a look: bloom, tone and LED shapes are T01's; the floor is a
  stand-in.
