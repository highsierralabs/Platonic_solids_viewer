---
id: T00-foundation
title: Foundation - contracts, core, tooling and the fixture host
status: ready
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

## 7. Idempotence and recovery

Every script is safe to run again. `dist/` and `.tmp/` are ignored and can be deleted.

## 8. Progress

- [ ] M1 contracts and core
- [ ] M2 tooling
- [ ] M3 the fixture host

## 9. Surprises and discoveries

## 10. Decision log

## 11. Contract change requests

Requests from other plans are entered here by the orchestrator, with their state.

## 12. Outcomes and retrospective
