# Platonic Solids Viewer: architecture

The five Platonic solids as infinity-mirror LED lamps ("LED hypercubes") in one HTML
file: a dark frame along the edges, LEDs along the inside of the edges, and faces of
one-way mirror glass, so the LEDs are seen reflected again and again into what looks like
great depth. The mirrors are traced per pixel in a WebGL2 fragment shader. No library at
run time.

Status: approved by the operator, 2026-12-12, tag `platonic-solids-viewer-design-1`.

Evidence tags: `[O]` observed in this build on this machine; `[N]` observed in
`Synthwave_Fractal_Viewer_E` or `Synthwave_Hologram_Viewer` on this machine at the same
tool versions, not re-run here; `[W]` from a web source; `[I]` inferred, not tested;
`[M]` from memory.

## 1. Overview

### What the user gets

- **Five mirror lamps.** The tetrahedron, cube, octahedron, dodecahedron and icosahedron,
  each drawn as the lamps in the two reference photographs are built: frame, LEDs on the
  inside of every edge, one-way mirror faces, and the lattice of reflections behind them.
- **An LED show.** LEDs as discrete dots or as diffused strips; a list of animated
  presets; colour, speed, brightness and reflection depth to set; and a sound mode in
  which the LEDs follow the microphone.
- **Three settings.** A dark studio (the lamp on a stand over a glossy surface that picks
  up its glow, soft lights behind), a black void, and outer space (stars and a nebula).
- **A way around and a way in.** Turn the view, zoom, pass through the glass and look
  around from inside the mirror room, and come back out.
- **A display piece.** Full screen, controls that can be hidden entirely, and an auto
  show that changes the lamp by itself.
- **Something to keep.** A PNG of the current picture, and a page address that holds the
  current look.
- **One file.** A single HTML file that runs from disk or from a server, with nothing
  else to fetch.

### Requirements

Each is a commitment. How each is checked is in §6.

| Id | Requirement |
|---|---|
| R1 | Each of the five Platonic solids can be chosen and is drawn as an infinity-mirror lamp: a frame along its edges, LEDs along the inside of the edges, and mirror-glass faces behind which the LEDs repeat into depth. The repeats are the true mirror images in that solid's own faces, so each solid shows its own lattice |
| R2 | The LEDs can be shown as discrete dots or as diffused strips. There are at least six animated presets to choose from, and controls for the colours, the speed, the brightness and how deep the reflections go |
| R3 | In sound mode the LEDs follow sound from the microphone, once the browser's permission is given. If the microphone is refused or there is none, the page says so and carries on with the presets. Sound is used only to drive the picture: nothing is recorded, stored or sent |
| R4 | Three settings surround the lamp and can be switched at any time: a dark studio with a stand and a glossy surface, a black void, and outer space with stars and a nebula |
| R5 | The view can be turned by dragging (a mouse or one finger) and zoomed (a wheel or a pinch); the user can go inside the solid, look around from within and come back out. In ordinary use the view does not jump, the picture does not go blank and the controls keep answering |
| R6 | A full-screen option, and an option that hides every control so that only the picture is on the screen. Each can be switched on and off with a mouse, with touch and with the keyboard |
| R7 | Auto show: switched on, the viewer changes the solid, the pattern, the colours and the viewpoint by itself every so often. Using the picture or the controls pauses it, and it resumes when left alone |
| R8 | The current picture can be saved as a PNG file, by a button and by a key |
| R9 | The page address always holds the current look (solid, LEDs, setting, view, hidden controls, auto show). Opening that address restores it, and a button copies it |
| R10 | The viewer is one HTML file. It runs opened from disk or served, makes no network request, and needs no library and no other file. Where the browser has no WebGL2 it says so instead of showing a blank page |

Readings the checks will test, where the words could be taken two ways:

- **R1, "true mirror images".** The picture is computed by following each line of sight
  through its reflections in the solid's faces. It is not required to match a photograph
  of a real lamp, and the glass has no thickness and does not refract.
- **R3, "follow sound".** A louder or quieter room visibly changes the LEDs within a
  fraction of a second. It does not promise beat detection that matches a listener's
  sense of rhythm.
- **R6, "hides every control".** No button, panel, label or cursor hint remains. A short
  notice saying how to bring the controls back is shown when they are hidden and fades.
  They come back with the same key, with a double tap or double click on the picture, or
  with Escape.
- **R7, "left alone".** Auto show is off until switched on (a lamp left on one look
  should stay on it). While it is on, any use pauses it and it resumes after a short
  idle time. The setting (studio, void, space) is the user's and auto show leaves it.
- **R9, "the current look".** Everything the controls set, and the viewpoint. Not the
  sound mode: a page that opened the microphone because of a link would be a surprise.
  Full screen cannot be restored by a link either: browsers allow it only on a gesture.

### Non-goals and gaps

Non-goals for this release:

- No solids beyond the five (no Archimedean, Kepler-Poinsot or custom shapes).
- No sound source but the microphone: no music files, no tab audio, no output.
- No pattern editor and no saved presets beyond the page address.
- No video export, no installable app, no virtual reality.
- Not a copy of any maker's product: the patterns and the look are this build's own.
- Glass optics are simplified (no thickness, no refraction, no dust or fingerprints).
- No licence file, and nothing is made public: both are the operator's decisions. (The
  operator made both on 2026-12-12, after the release: MIT, and public. See A10.)

Gaps known now, which the closeout will repeat:

- **No phone or tablet here.** Touch is driven by synthetic events in desktop browsers.
  How it feels and how fast it runs on the operator's Android phone and tablet is theirs
  to report after the release.
- **The microphone on a phone needs a secure page.** Browsers offer the microphone only
  to a page served over https or from the device itself. Over a plain http tailnet
  address the page will say the microphone is unavailable. That is the browser's rule.
- **Sound is checked with a synthetic signal.** A browser's built-in fake microphone
  shows that the LEDs move with the signal. Whether it looks good with music in a room
  is for the operator's eye and ear.
- **Safari on Apple hardware is not verified.** WebKit is run through Playwright on
  Windows, where it has no microphone at all `[O]`.
- **Full screen in a headless browser** does not resize the window in Chromium and
  WebKit `[N]`: the check reads that full screen was entered and left, not its size.

## 2. Tech stack

Language: plain JavaScript (ES2020 modules) for the product and its tools; GLSL ES 3.00
for the shaders, kept in JavaScript template strings.

| Piece | Choice | Version | Why |
|---|---|---|---|
| Rendering | WebGL2, hand-written, one full-screen triangle | browser | The picture is a ray trace in a fragment shader; a scene library would add bytes and nothing else |
| Sound | Web Audio `AnalyserNode` on `getUserMedia` | browser | The only way to read a microphone; no library needed |
| Bundler | esbuild, as a library from `scripts/build.mjs` | 0.28.2 `[O]` | Bundles the modules into one script that is inlined into the shell; proven on the neighbours `[N]` |
| Browser checks | Playwright, as a library | 1.64.1 `[O]` | Drives the cached Chromium 1248, Firefox 1555 and WebKit 2370 `[O]`; nothing is downloaded |
| Unit tests | `node --test` | Node 24.14.1 `[O]` | No test dependency |
| Run time | none | | R10 |

What the prototype showed (`.tmp/proto/`, ignored scratch; the commands and their
output are the record):

```
node .tmp/proto/shot.mjs <png> "solid=3&style=0"                 1280x720, 12 faces: 0.9 ms a frame
node .tmp/proto/shot.mjs <png> "solid=1&style=1&az=0.7&el=0.45"  1280x720,  6 faces: 0.7 ms
node .tmp/proto/shot.mjs <png> "solid=4&style=0&az=0.3"          1280x720, 20 faces: 1.0 ms
node .tmp/proto/shot.mjs <png> "solid=3&style=0&inside=1"        1280x720, inside:   1.4 ms
node .tmp/proto/shot.mjs - "solid=4&style=1&bounces=48&inside=1" --size 2560x1440    3.3 ms
node .tmp/proto/shot.mjs - "solid=4&style=1&bounces=48" --size 3840x2160             4.8 ms
node .tmp/proto/shot.mjs <png> "solid=3&style=0" --engine firefox --size 640x360     1.0 ms, drawn
node .tmp/proto/shot.mjs <png> "solid=3&style=0" --engine webkit --size 640x360      drawn, with errors (below)
node .tmp/proto/mic.mjs      chromium: on, peak 4 of 255; chromium, prompts denied: NotAllowedError;
                             firefox: on, peak 240; webkit: no navigator.mediaDevices
```

- Times are the median of 30 frames, each ended by a one-pixel `readPixels`, 24 bounces
  unless said, on the RTX 4070 SUPER through Chromium with ANGLE on Direct3D 11 `[O]`.
  They include a three-level bloom. The whole trace is a few hundred dot products a
  pixel, so a phone has room; that is inferred, not measured `[I]`.
- The stills were looked at: all five solids show the lattice from outside, and the cube
  and dodecahedron from inside. The dodecahedron in strips is close to the first
  photograph, the cube in dots to the second `[O]`.
- WebKit reported "Feedback loop formed between Framebuffer and active Texture" on the
  prototype's bloom passes: a texture left bound to a sampler unit while it is the
  render target is an error there even when the shader does not read it. The picture
  was still drawn. The renderer must unbind before it draws into a target `[O]`.
- `EXT_color_buffer_float` was present in all three engines here `[O]`; the renderer
  still needs an 8-bit path for a device without it `[I]`.
- A fake microphone can be had in Chromium (`--use-fake-device-for-media-stream
  --use-fake-ui-for-media-stream`) and Firefox (`media.navigator.streams.fake`), from a
  page opened from disk. Chromium's built-in signal is quiet (peak 4 of 255); a WAV file
  given with `--use-file-for-fake-audio-capture` is the way to a loud one `[M]`, to be
  confirmed by T06's first milestone.

## 3. System design

### The two ideas the build hangs on

**1. The mirror room is traced from the face planes alone.** A solid is its face
normals and its inradius. A ray inside the solid goes to the nearest face ahead of it.
At that wall point the distance to the nearest edge is found from the other planes (no
edge list), and with it the light of the LED strip there and whether the point is frame
or glass. Frame ends the ray; glass loses a little light, lets a little of the setting
through, and reflects the ray, up to a bounce limit. A ray from outside enters through a
glass face and then does the same. One shader serves all five solids: the solid is a
uniform array of at most twenty normals. Line widths grow with the distance travelled,
so far reflections fade into even light instead of shimmering.

**2. One settings object, changed one way.** Everything the user can set, the viewpoint
included, is one flat object in a store. The controls, the picture gestures, the auto
show and the page address all change it through `store.set(patch)`, which validates
against the schema in the contract; the renderer, the camera, the controls and the
address read it. Nothing else holds a copy that matters.

### Modules

| Module | Responsible for | May import |
|---|---|---|
| `src/contracts.js` | The settings schema, the lists (solids, styles, patterns, palettes, scenes), the GLSL chunk contract, the interfaces as JSDoc, the test hook's shape | nothing |
| `src/core/` | Pure helpers: the five solids' geometry, the store, the address codec, vectors, shared GLSL helpers, a generic uniform setter | contracts |
| `src/render/` | The WebGL2 renderer: the trace, frame and glass, LED shapes, bloom, tone mapping, resolution scaling, the still, context loss | contracts, core |
| `src/scenes/` | The three settings as GLSL chunks: studio, void, space | contracts, core |
| `src/leds/` | The patterns and palettes as one GLSL chunk with its uniform values; the lamp's average colour | contracts, core |
| `src/audio/` | The microphone: permission, analyser, bands and envelopes, its states | contracts, core |
| `src/camera/` | The view from the settings: orbit, zoom, the way in and out, auto-rotation, easing, limits | contracts, core |
| `src/input/` | Picture gestures (drag, wheel, pinch, double tap, arrow keys) turned into settings changes | contracts, core |
| `src/ui/` | The control panel, hiding and showing, notices, the help card, the microphone's status | contracts, core |
| `src/show/` | The auto show: what changes next and when, pause and resume, the fade | contracts, core |
| `src/main.js` | The entry point: creates everything, runs the frame loop, owns full screen, the still, the address and the test hook | all of the above |

No module but `src/main.js` imports another module's folder. `src/core` and
`src/contracts.js` touch no DOM and no audio, and create no WebGL context: `src/core/gl.js`
compiles programs and sets uniforms on a context it is handed (D-14). `scripts/lib/imports.mjs`
checks both rules, inside the per-task check and the gate.

### One frame

`main` reads the clock, lets the show and the audio advance, asks the camera for the
view from the settings (`camera.step`), and calls `renderer.draw(settings, view, frame)`.
The renderer gathers uniform values from the scene, the LED chunk and its own state,
draws the trace into a half-float target, makes the bloom, and composites to the canvas.
A settings change (a control, a gesture, the show, an address typed in) goes to the
store; subscribers (the controls, the address writer) hear of it; the next frame draws
it.

### GLSL assembly

A program is built from four pieces in this order: a header and the shared helpers
(`src/core`), the LED chunk (`src/leds`), one scene's chunk (`src/scenes`), and the
renderer's own source. There is one program per scene, compiled on first use. Patterns
are chosen by a uniform inside the one LED chunk. Each chunk declares the uniforms it
needs itself and supplies their values by name; the renderer sets every active uniform
through one generic setter, so a chunk's author never edits the renderer. The names a
chunk must define and may use are in §4.

## 4. Contracts

Frozen when T00 is done; after that they change only by a contract change request
(`AGENTS.md`, "Plan files"). The files are the authority; this section says what is in
them.

- **`src/contracts.js`**
  - `SOLIDS`, `STYLES`, `PATTERNS`, `PALETTES`, `SCENES`: the ids and display names of
    every list a control or the address can name.
  - `SCHEMA` and `DEFAULTS`: every settings key with its kind (a list id, a number with
    a range, a switch), its default, its key in the page address, and whether the
    address holds it. Keys: the solid, LED style, pattern, palette, hue shift, speed,
    brightness, depth, LEDs per edge, setting, yaw, pitch, distance, inside, auto-rotate on or off (added 2026-12-12, D-20), its
    speed, auto show and its period, controls shown, sound mode, sound sensitivity.
  - The GLSL chunk contract, as text: world units (the solid is centred at the origin
    with circumradius 1, y up), the standard uniforms the renderer always sets (time,
    resolution, camera, pixel angle, the face planes, inradius, edge length, the solid's
    lowest point, the lamp's average colour), the functions a scene chunk defines
    (`scn_background`, `scn_env`, `scn_hit`) and the one the LED chunk defines
    (`led_color`), and the name prefix each chunk keeps to.
  - JSDoc typedefs for `Settings`, `View`, `Frame`, `AudioFrame`, `Renderer`, `Camera`,
    `Scene`, `LedChunk`, `Audio`, `UI`, `Show` and the test hook `window.__psv`.
- **`src/core/solids.js`**: for each solid its face normals, inradius, edge length,
  vertices, edges and lowest point, in the pose it is displayed in.
- **`src/core/store.js`**, **`src/core/link.js`**: `createStore`, and `encode` /
  `decode` between settings and the address fragment. Decoding never throws: an unknown
  key is ignored and a bad value falls back to the default.
- **`src/shell.html`**: the page shell the script is inlined into: the canvas, the root
  element for the controls, the fallback message.
- **The browser case module shape** (`tests/browser/lib/`): `id`, `requirement`,
  `engines`, `description`, `run(ctx)`; result ids are `<engine>.<id>`.

## 5. Quality and budgets

Starting values, the build's to move with a decision-log entry. None is a commitment.

| What | Starting value |
|---|---|
| Frame time on this machine at 1920x1080, any solid, outside or inside | under 8 ms |
| Bounce limit | from 2 at the lowest depth setting to 48 at the highest; about 20 at the default |
| Resolution | device pixels up to a ratio of 2, scaled down in steps when frames run long, never below half |
| First picture after opening the file | under 1 s on this machine |
| Size of the HTML file | under 200 kB; no cap was asked for |
| Auto show period | 20 s by default, settable from 5 s to 2 min |
| Presets | nine: eight animated presets and one made for sound |
| Check budget | at most three browser cases a commitment before engines multiply them; a gate of ten minutes or less; one planted fault an output path, twelve at most; check-only work within half the product's time |
| Polish | one task alone, a floor of 45 minutes and a deadline of 90 |

## 6. Verification

The gate is `npm run gate`: `plans-check --unowned`, the import rules, the unit tests,
the build, then the browser cases on the built file. It prints each member's time and
keeps every line that qualifies a pass.

Each row says what the check reads. "Picture" means the canvas read back through WebGL
after the product's own draw; "page" means the DOM as presented; "state" means the test
hook. A picture case counts and compares within a margin; it judges nothing about the
look. Chromium runs on the GPU at 1280x720; Firefox and WebKit run a smoke subset.

| Req | Check (case ids are T06's to finalise) | Reads | Leaves unshown |
|---|---|---|---|
| R1 | `solids-draw`: for each solid, in the void, the lit area matches the outline computed in JavaScript from the solid's vertices and the camera, within a margin, and the five pictures differ. `mirror-depth`: at the highest depth more of the inside is lit than at the lowest, and a second, smaller image of an edge is found. Unit tests of the geometry (counts, equal edges, Euler's formula) | Picture; pure functions | That the lattice looks like the photographs: inspection |
| R2 | `led-style`: dots and strips give different pictures, and along a traced edge the dots alternate lit and dark where the strip does not. `patterns-animate`: every preset differs from the others; each animated one changes over a second and holds still at speed 0. `led-controls`: brightness, palette, hue and depth each change the picture the way their names say | Picture | Whether each preset is pleasing: inspection |
| R3 | `sound-follows` (Chromium with a WAV as the fake microphone, Firefox with its fake stream): with sound mode on, the picture's brightness varies with the signal and holds still without it; the hook reports the microphone on. `sound-unavailable` (Chromium with prompts denied; WebKit, which has none): the notice is on the page, sound mode is off again, the presets still run | Picture, page, state | A real microphone, a real room, music: the operator |
| R4 | `scenes-differ`: away from the lamp the void is black, space has scattered bright points on dark, the studio has a lit surface below the lamp; switching back restores each | Picture | The look of each setting: inspection |
| R5 | `drag-turns`: a short drag, a slow one and a reversal by mouse and by one finger; the picture turns and comes back within a margin. `zoom-inside`: wheel in until inside, look around, wheel out; the hook's view and the picture agree. `gesture-hygiene`: a drag cut off, one begun at the edge, a pinch (Chromium); no blank frame, no error, the controls still answer | Picture, state | Feel on a real touch screen: the operator |
| R6 | `fullscreen`: the button and the key enter and leave full screen. `hide-controls`: the button and the key leave nothing but the canvas under every point probed, and the controls return by key, by double tap and by double click | Page | The window's size in headless full screen |
| R7 | `auto-show`: at the shortest period the solid or pattern changes with no input and the picture with it; a drag pauses it; left alone it resumes | State, picture | A long unattended run: inspection of one, for ten minutes |
| R8 | `save-still`: the button and the key each give a download that decodes as a PNG of the canvas's size whose mean colour matches the canvas within a margin | The file's bytes | How a phone's browser handles the download |
| R9 | `link-roundtrip`: after changes through the controls the address holds them; a fresh page opened on it shows the same settings and a matching picture; the copy button puts that address on the clipboard (Chromium). `link-garbage`: a malformed address gives the defaults and no error. Unit tests of the codec | Page, state, picture; pure functions | |
| R10 | `one-file`: the built file holds no reference that loads anything; opened from disk in three engines it makes no request beyond itself and logs no error. `no-webgl2`: with WebGL2 withheld the message is on the page. The release file is byte for byte the built file (`npm run release:check`) | The file's bytes; requests; page | Other browsers and versions |

**Inspections** (the orchestrator's, recorded in the closeout with the stills used): each
solid outside and inside in each setting, both LED styles, at 1280x720 and at a phone
size (412x915), against the two reference photographs. Wrong would be: a lattice that
does not recede, an edge with no LEDs, a frame or stand that floats or intersects, a
setting that washes out the lamp, text that cannot be read, a control that covers the
lamp at phone size.

**Breaking it on purpose.** Before the review round each output path is broken once on a
copy (the trace, the LED shapes, the pattern chunk, the scene chunk, the sound path, the
camera, the hide switch, the still, the address, the show): twelve faults at most, in a
table in T06's plan.

**Release checks outside the gate:** `npm run release:check` (the release file is the
built file).

**Cannot be verified here:** the gaps of §1.

### Evidence harness (observe mode)

The contract is written when T00 is done. What the operator approves here is the kind
of evidence, not the commands.

| Obligation | Requirement | Kind | About | Environment |
|---|---|---|---|---|
| The gate passes | none | a check that reports cases | the source tree and the built file | this machine |
| One obligation for each of R1 to R10, resting on its browser cases above | R1 to R10 | cases of the gate's report | the built file | Chromium on the GPU; Firefox and WebKit where the row names them |
| The release file is the built file | R10 | a measured file | `docs/release/platonic-solids-viewer.html` | none |
| Phone and tablet report | none | a person's report, after the release; not required for it | the release file | the operator's Android phone and tablet |

No requirement is without a receipt, but for R1, R2 and R4 the receipt covers only that
something of the right kind is drawn and changes; the look rests on the inspections.

## 7. What is agreed

Approved by the operator on 2026-12-12 (tag `platonic-solids-viewer-design-1`). The rows below change only with the
operator's approval. Everything else in this file is a starting value: the build may
change it and records why in the decision log (§9).

| Id | Agreed | Where |
|---|---|---|
| A1 | The user gets what the headings of §1 "What the user gets" name; the detail under each is a starting value | §1 |
| A2 | Requirements R1 to R10 as worded in §1, read as "Readings" says. The numbers and methods in §5 and §6 are targets, not part of this row | §1 |
| A3 | The non-goals stay non-goals: only the five solids; the microphone is the only sound source and nothing is recorded or sent; no pattern editor; no video export; no licence file; nothing public | §1 |
| A4 | One HTML file with no library at run time and no network request | §2 |
| A5 | The reflections are traced per pixel on WebGL2, from the solid's own faces; they are not a pre-made picture or a repeated texture | §3 |
| A6 | Delivery: a private GitHub repository, `highsierralabs/Platonic_solids_viewer`, pushed at milestones and at the release | the brief |
| A7 | Full mode. Review by Codex `gpt-6.2-astra`: one round and one confirmation, and one more repair and confirmation held for a blocker; every pass counted. Ceiling: none named | the brief, local notes |
| A8 | Subagents run on Opus, Sonnet or Haiku, never on Fable, and no forks | the brief |
| A9 | The evidence harness runs in observe mode: it records and blocks nothing | the brief |
| A10 | Changed by the operator after the release, on 2026-12-12: the repository is made public under the MIT licence and the release file is served on GitHub Pages. This replaces "no licence file; nothing public" in A3 and "private" in A6; the rest of both rows stands | the operator, 2026-12-12 |

## 8. Task decomposition

| Task | Plan | Owns | Needs |
|---|---|---|---|
| T00 | `plans/T00-foundation.md` | `package.json`, `package-lock.json`, `scripts/**`, `src/contracts.js`, `src/core/**`, `src/shell.html`, `dev/fixtures/**`, `tests/unit/core/**`, `tests/browser/lib/**` | |
| T01 | `plans/T01-renderer.md` | `src/render/**`, `dev/render/**`, `tests/unit/render/**` | T00 |
| T02 | `plans/T02-scenes.md` | `src/scenes/**`, `dev/scenes/**`, `tests/unit/scenes/**` | T00 |
| T03 | `plans/T03-leds-sound.md` | `src/leds/**`, `src/audio/**`, `dev/leds/**`, `tests/unit/leds/**`, `tests/unit/audio/**` | T00 |
| T04 | `plans/T04-camera-input.md` | `src/camera/**`, `src/input/**`, `dev/camera/**`, `tests/unit/camera/**`, `tests/unit/input/**` | T00 |
| T05 | `plans/T05-ui-show.md` | `src/ui/**`, `src/show/**`, `dev/ui/**`, `tests/unit/ui/**`, `tests/unit/show/**` | T00 |
| T06 | `plans/T06-integration.md` | `src/main.js`, `tests/unit/main/**`, `tests/browser/cases/**` | T00 to T05 |
| T07 | `plans/T07-polish.md` | its plan only | T06 |
| T08 | `plans/T08-release.md` | `README.md`, `THIRD-PARTY-NOTICES.md`, `docs/release/**` | T07 |

Order: `T00 -> T01, T02, T03, T04, T05 (in parallel) -> T06 -> stranger's pass -> T07 ->
review round and repairs -> T08 -> closeout`.

T01 to T05 can run at the same time because their folders are disjoint, the contracts
are frozen, and T00 leaves a fixture host (`dev/fixtures/`): a small one-pass renderer
that honours the GLSL chunk contract, a fixture scene, a fixture LED chunk, a fixture
camera and a fixture control strip. Each task sees its own part running in the host
without any sibling's code. T06 replaces the fixtures with the real modules. RUN (the
orchestrator) owns the design files, the run log, the governance files, the plan index,
`.gcg/contract.json`, `.gcg/open-items.json` and `docs/verification/**`.

## 9. Decision log

| Id | Decision | Why |
|---|---|---|
| D-01 | Trace the mirrors per pixel from the face planes. Lost: drawing reflected copies of the frame as geometry (the copies multiply without bound and the tetrahedron, octahedron, dodecahedron and icosahedron do not tile space, so there is no finite cell to repeat); a pre-rendered lattice texture (not the solid's own reflections) | The prototype (§2): right look, about 1 ms a frame |
| D-02 | Edge distance from the other face planes, not from an edge list | One loop over at most twenty planes serves the hit and the edges; no per-solid shader |
| D-03 | Plain JavaScript, no TypeScript and no linter. Lost: TypeScript as on the larger neighbours | Two dev dependencies, both already cached and proven here; the contract is small and JSDoc carries it |
| D-04 | Raw WebGL2. Lost: three.js | One full-screen triangle; R10 asks for no library |
| D-05 | One program per scene; patterns switched by a uniform | A scene changes rarely and its code is the heavy part; patterns change often and must not hitch |
| D-06 | Each GLSL chunk declares and supplies its own uniforms; the renderer sets them generically | Scenes and LEDs can be built in parallel without edits to the renderer |
| D-07 | The lists of patterns, palettes and scenes are fixed in the contract by id | The controls, the address and the show can be built against them before the chunks exist |
| D-08 | The viewpoint lives in the settings store with everything else | One way to change anything; the address and the show need no second channel |
| D-09 | Auto show is off by default and keeps the setting it is in | R7's reading: a lamp left on one look stays on it |
| D-10 | Sound mode is not held in the page address | R9's reading |
| D-11 | The reference photographs are not committed | They are someone else's pictures; they stay in ignored scratch |
| D-12 | Bloom is a real blur of the bright picture (downsample, blur, add), with an 8-bit path where half-float targets are missing | The glow is most of the look in both photographs; the prototype's cost includes it |
| D-13 | 2026-12-12. A still is saved at full light, without the auto show's dip (review finding 5) | A still taken in the dip would be dark or black; the user is saving the look, not the fade |
| D-14 | 2026-12-12. The rule on `src/core` and WebGL is worded as it is checked: no context is created there, and `gl.js` works on one it is given (review finding 14) | The first wording said more than the import check enforces and than the design needs |
| D-15 | 2026-12-12. The page address does not hold the moment an animation stands at: a link to a look frozen with Speed at Still opens the same preset at its first moment (review finding 2). Lost: a new address key for the LED clock | R9's reading is everything the controls set, and the viewpoint; the instant of an animation is neither, and holding it needs a contract change across four modules after the review round |
| D-16 | 2026-12-12. The auto-rotation's angle is folded into the stored yaw whenever the turn is stopped, a gesture begins or the link is copied (review finding 1) | Otherwise the address holds a viewpoint the user is not looking at, against R9 |
| D-17 | 2026-12-12. While the lamp turns by itself after any change of a setting, the address is rewritten about four times a second with the angle on the screen; on a page never touched it keeps the angle it opened with until the first change. This came with the repair of D-16 and was not intended; the confirmation round found it and it was measured on the product (3.8 to 3.9 writes a second in three engines over 36 s, no error or warning; the write is in a try/catch). Kept. Lost: writing the address only when the turn stops | The address then holds the look on the screen, which is what R9 asks; changing it would be a product change after the last review round |
| D-18 | 2026-12-12. Two starting values of §5 were not held, and stand as measured. The first picture takes 0.9 s in the void and 1.4 to 1.5 s in the studio and in space, cold, against a target of under 1 s (it was 18 to 20 s before the renderer was restructured). Nineteen faults were planted against a figure of twelve: thirteen before the review round and one with each of the six cases it changed | The compile time left is the scenes' and the LED chunk's own code at one call site each; a further cut would be a change of the picture's code after the review. Each case changed for the review had to be seen failing, and a repair brings its case |
| D-19 | 2026-12-12, after the release. The repository goes public under MIT with a showcase README, pictures and a site, at the operator's word (A10; plan T09). The site serves the committed release file and rebuilds nothing | The operator's decision; the file served is then the file that was gated |
| D-20 | 2026-12-12, after the release, at the operator's word: "The auto-rotation needs to be opt in. The default should be off with a switch to enable it like the sound reactive mode." A switch `turn` (address `o`, default off, key R) was added to the settings; `spin` stays as the speed and direction (address `r`). Lost: making `spin` default to 0 alone, which would have left a slider and no switch. A link made before this change opens still | The operator's direction; an additive contract change, so links made before still open |
| D-21 | 2026-12-12, after the release, at the operator's word: "In Dark Studio when you view the lamp from below the base disappears as it obscures the view. The legs remain in view though. They should behave the same as the base." The legs and the hub are not drawn from below the table, as the base ring is not; the ring's dark band in the background stays | The operator's direction |

## 10. Open risks

| Risk | Mitigation |
|---|---|
| Far reflections shimmer when the view moves | Line and dot widths grow with distance travelled and lose brightness in proportion (in the prototype); T01's first milestone looks at a slow orbit, not only stills |
| A phone is much slower than this GPU | Resolution scaling and a bounce limit tied to it; the trace is light. Not measurable here: a named gap |
| The chunk contract misses something a scene or pattern needs | T00 builds the fixture host against it before it freezes; additive requests are granted at once |
| Sound cannot be driven in a headless browser as assumed | Probed for Chromium and Firefox (§2); T06's first milestone confirms the loud WAV path before any sound case is written; failing that the case uses Firefox's fake stream alone |
| WebKit's stricter WebGL validation breaks the bloom | Seen in the prototype; AGENTS.md carries the rule and the gate runs WebKit |
| Full mode grows out of proportion to a one-file viewer | The check budget and the review count of §5 and §7; nine plans; polish has a fixed place and length |
