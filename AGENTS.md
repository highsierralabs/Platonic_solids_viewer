# Working on Platonic Solids Viewer

One HTML file with no library: the five Platonic solids as infinity-mirror LED lamps,
the mirrors traced per pixel in a WebGL2 fragment shader, with LED presets, a sound mode,
three settings, a way inside, full screen, hidden controls, an auto show, a PNG still and
a share link. The design lives in `architecture.md` and is not repeated here: read its §1
(requirements and their readings), §3 (system design), §4 (contracts) and §6
(verification) before a first change. `§n` below means section n of that file.

Evidence tags: `[O]` observed in this build on this machine; `[N]` observed in
`Synthwave_Fractal_Viewer_E` or `Synthwave_Hologram_Viewer` on this machine at the same
tool versions, not re-run here; `[W]` from a web source; `[I]` inferred; `[M]` from
memory.

## Start here

Commands, from the build folder. These exist now `[O]`:

```
npm ci                                   # install the two pinned dev dependencies
node scripts/plans-check.mjs --unowned   # every plan parses; every file has exactly one owner
node scripts/gcg-evidence.mjs status     # the evidence harness; refuses until .gcg/contract.json exists
```

T00 built these; the orchestrator ran each on 2026-12-12 `[O]`. Every script's header
gives its options and exit codes:

```
npm run build                            # src/main.js -> dist/platonic-solids-viewer.html; prints its bytes (fails until T06 writes src/main.js)
node scripts/build.mjs --entry dev/<module>/<name>.js --out .tmp/<task id>/   # a dev entry -> .tmp/<task id>/<name>.html
npm test                                 # node --test over tests/unit (59 tests after T00, under 1 s)
node --test tests/unit/core/link.test.mjs   # one test file
npm run check:task -- T03                # for one plan: its files, the import rules, a bundle of its src/ and dev/ files, its unit tests
npm run verify                           # the browser cases on dist/ in three engines; needs a build first
node scripts/verify.mjs --engine chromium --only <case id>   # one engine, one case
node scripts/verify.mjs --file .tmp/<task id>/<name>.html --cases .tmp/<task id>/cases   # scratch cases on a dev page: not evidence
node scripts/shot.mjs --file <html> --out <png> [--size 412x915] [--engine firefox] [--hash "s=cube&i=1&r=0&v=0"] [--wait <ms>]   # a screenshot; prints the hook's info and settings, and every console message
npm run gate                             # plans-check, imports, unit tests, build, verify; prints each member's time. Fixture mode (it says so) until src/main.js exists
npm run release:copy                     # dist file -> docs/release/   (not yet run on the product)
npm run release:check                    # the release file is the built file   (not yet run on the product)
```

What T00 left for you to build on `[O: T00]`:

- `dev/fixtures/host.js`: a one-pass WebGL2 renderer with every member of `Renderer`,
  assembled exactly as the product will be (`assemble(led, scene, host)` from
  `src/core/glsl.js`; every uniform set by name through `setUniforms`; a uniform with no
  value is named in a console warning). `dev/fixtures/scene.js`, `leds.js`, `camera.js`,
  `audio.js` (a slow synthetic `AudioFrame`) and `strip.js` (a bare row of buttons with
  every member of `UI`) stand in for the siblings. `dev/fixtures/demo.js` is a whole dev
  entry (store from the address, the address written 250 ms after a change, the frame
  loop with `dt` capped at 0.1 s, the hook, the fallback): copy it and swap your module
  in for its fixture.
- `scripts/lib/browser.mjs` and `tests/browser/lib/` (`openPage`, `settle`, `readCanvas`,
  the hook readers, `drag`, `touch`, `pinch`, `wheel`, `catchDownload`, a PNG reader, a
  local server): use them from your own scratch scripts instead of writing a launcher.
  `catchDownload`, `touch`, `pinch`, `wheel` and the server have not yet been run
  against a page.
- **Who edits this file:** the orchestrator. If you learn something the next agent
  needs, write it under Surprises in your plan and say so in your report.
- **Source of truth, highest first:** the operator's instruction in the session;
  `architecture.md` for the design and `src/contracts.js` for interfaces (if the two
  disagree, stop and report it); what a browser or an installed package really does;
  this file; your plan.
- **Never:**
  - edit a path your plan does not own. A defect elsewhere is reported with evidence,
    not fixed;
  - run a git command that writes (`add`, `commit`, `stash`, `reset`, `restore`,
    `checkout`, `clean`). The orchestrator commits;
  - change `package.json`, the lockfile, `src/contracts.js`, `src/core/**`,
    `src/shell.html` or anything under `scripts/` unless you are T00. Ask the
    orchestrator;
  - copy code from a web page, Shadertoy or a product. The geometry is public
    mathematics; the code and the patterns are written here;
  - write in any other folder of this workspace, or read one that is not named in your
    brief. `C:\RHACO` and `RHACO/` are never touched;
  - run `npx playwright install` or install anything machine-wide;
  - write anything under `.gcg/`, or edit `docs/RUN_LOG.md`, `architecture.md` or this
    file;
  - loosen a check to make it pass;
  - write a user-home path, this machine's name or an account name into a tracked file.
    The tree is kept fit to publish and a hook scans for them. When you must say that
    such a string is absent, describe it in words and give the file and line of a hit,
    never the text.

### This machine

- Windows 10 with Git Bash and PowerShell 5.1. In PowerShell there is no `&&`. In the
  Bash tool use forward slashes, and write any script to a file with your file-writing
  tool and run the file: heredocs can mangle backslashes and fail on quotes here `[N]`.
- `core.autocrlf=true` is set machine-wide; `.gitattributes` pins LF. Write LF.
- Scratch goes in `.tmp/<your task id>/` (ignored). Nothing else of yours is untracked.
- The design's prototype is in `.tmp/proto/` (ignored, so it may be gone): `proto.html`
  (the trace for all five solids, both LED styles, outside and inside, a bloom),
  `shot.mjs` (a screenshot driver), `mic.html` and `mic.mjs` (the fake-microphone
  probe). Read them as a model, not as the product; where they and `architecture.md`
  differ, the design wins. Known faults of the prototype: its dots are half discs on
  each face and read as crescents; its void is grey, not black.
- The two reference photographs are in `.tmp/ref/` (ignored): a dodecahedron lamp in
  diffused strips and a cube in rainbow dots. They are the look to aim at. Never copy
  them into a tracked path.
- An RTX 4070 SUPER is free for the browser checks `[O]`. Sibling tasks use it at the
  same time: a timing taken while they run is inflated.
- Stop every browser, server and process you start, and check none is left.

## How this run is governed

This build is run autonomously by an orchestrating agent for an operator who is not
watching. The rows under "What is agreed" in `architecture.md` §7 change only with the
operator's approval. If your task turns out to need one of them changed (a requirement
has to be weakened, a non-goal is needed, the one-file form does not hold), do not decide
it and do not work round it: record the evidence in your plan, set the plan `blocked`,
and say so first in your report. Everything else is yours to decide inside your plan;
log the decision there. The numbers in §5 are starting values: move one when the work
shows a better value, and say so in your plan's Decision log. The run's record is
`docs/RUN_LOG.md`, written only by the orchestrator.

Limits you work inside (full mode): at most three browser cases a commitment, a gate
that runs in ten minutes or less, and check-only work kept to half the time the
product's own work took. When two changes meant to repair the same behaviour have each
failed its check or broken something beside it, stop and report; do not try a third of
the same kind. Keep the count in your plan's Progress. A time you give for your own work
is read from the clock (`date`), at the start and before you report.

## The stack

- **Node 24.14.1** `[O]`. Tools are plain `.mjs` modules. The product is plain JavaScript
  modules: no TypeScript, no linter. Unit tests are `node --test`. `node --test <folder>`
  fails on Node 24 ("Cannot find module"): name the files or use a glob `[N]`.
- **esbuild 0.28.2** `[O]`, used as a library from the build script. On the neighbour,
  `bundle: true, minify: true, format: 'iife', target: 'es2020', write: false,
  legalComments: 'none'` gave one script that is inlined into the shell `[N]`. GLSL lives
  in JavaScript template strings: a backtick in a shader comment breaks the build, and
  the build must refuse a script that contains the closing script tag or the HTML
  comment opener, even inside a string `[N]`.
- **Playwright 1.64.1 as a library** `[O]`. The cache on this machine holds Chromium 1248
  (and 1234), Firefox 1555 and WebKit 2370 `[O]`. Firefox and WebKit are found by
  Playwright itself; Chromium is started by `executablePath` from the newest
  `chromium-<n>` folder in Playwright's cache, found from environment variables at run
  time `[O]`. Chromium on the GPU: `--ignore-gpu-blocklist --use-angle=d3d11`; the
  renderer string then names the NVIDIA card `[O]`.
- **Throwaway profiles.** Point `TEMP`, `TMP` and `TMPDIR` at `.tmp/profiles/` before a
  launch so nothing lands in the operator's own temp folder or profile `[O]`.
- **A file opened from disk.** `page.goto` with a `file://` address works in all three
  engines `[O]`. Firefox reports no request for it; WebKit and Chromium report the
  document itself `[N]`.

Observed in the prototype `[O]`:

| Looks right | What happens here |
|---|---|
| Leave a texture bound to a sampler unit while drawing into it | WebKit: "Feedback loop formed between Framebuffer and active Texture", on every such draw, even when the shader does not read that unit. Unbind (or bind another texture) before drawing into a target |
| Draw a dot as a disc on the wall beside the edge | Each of the two faces at an edge gets its own row, and from most angles they read as crescents. One row belongs on the edge itself (a point light at the edge, seen from any side) |
| Use one line width at every depth | Far reflections shimmer. Grow the width with the distance travelled (pixel angle times path length) and scale the brightness down by the same ratio |
| Assume a fake microphone is loud | Chromium's built-in fake device peaks at 4 of 255 in an analyser; Firefox's fake stream at 240. A WAV given to Chromium with `--use-file-for-fake-audio-capture` is the way to a loud signal `[M]` |
| Expect `navigator.mediaDevices` everywhere | Playwright's WebKit on Windows has none, even on a secure page. With prompts denied Chromium throws `NotAllowedError` |
| Time a frame by `performance.now()` around `drawArrays` | The call returns before the GPU has drawn. Read one pixel back after each draw `[N]` |

Carried from the neighbours `[N]`:

| Looks right | What happens here |
|---|---|
| Use `wheel` `deltaY` as it comes | Playwright's wheel is 100 px a notch in Chromium and WebKit and 66.7 px in Firefox. Count 100 px, 3 lines or 1 page as a notch and any pixel event of 50 or more as at least one |
| Decide "two buttons" on `pointerdown` | A mouse's second button arrives as a `pointermove` with a new `buttons` value. Read `event.buttons` on every move |
| Send touches with Playwright's touchscreen | It has one finger. Two touch points go through Chromium's `Input.dispatchTouchEvent` (a CDP session); Firefox and WebKit have no equivalent here. Two fingers arrive as two separate pointer moves: join them once a frame |
| `WEBGL_debug_renderer_info` everywhere | Firefox warns that it is deprecated; read `gl.RENDERER` there. Outside Chromium the string does not name the real card |
| Await a browser call with no timeout | A hung call hangs the script and leaves a browser running. Give every script a hard timeout that closes the browser and exits non-zero |
| Resize the WebGL canvas freely | Playwright's WebKit on Windows stops showing a WebGL canvas once its pixel size changes, though drawing goes on. Never set the canvas size to 0; expect a WebKit screenshot after a resize to lie |
| Check full screen headless | Headless Chromium and WebKit do not resize the window on entering full screen; Firefox does. `fullscreenchange` can arrive a frame after `document.fullscreenElement` is set |
| Read the test hook's state to check the picture | That checks the state, not the picture. A change to what is drawn needs a case that reads the canvas: `getContext('webgl2')` on the product's canvas returns the product's own context, and `readPixels` in a frame callback runs after the product's draw. The context is created with `preserveDrawingBuffer: true`, or a settled canvas reads black |
| Serve the page over HTTP with no icon | Headless Chromium asks for `/favicon.ico`. The shell carries `<link rel="icon" href="data:,">` |
| Freeze contract constants with `Object.freeze` | It kept every constant in every bundle. Plain literals; never change an exported value at run time |
| Compare two renders byte for byte | Compare within a margin. Firefox reports pointer positions in thirds of a pixel |
| Compare a case's picture only with the backdrop | A shader that never switched still differs from the backdrop. Compare what is drawn with a reference computed another way |

Learned in T00 `[O: T00]`:

- **Read the header of `src/contracts.js` and `GLSL_CONTRACT` before writing a sign or a
  name.** Right-handed world, y up, the solid at the origin with circumradius 1.
  `lookBasis(yaw, pitch)` in `src/core/vec.js` fixes the view: yaw 0 looks along -z,
  positive yaw moves the eye toward +x, positive pitch raises it. The field of view
  spans the shorter side (`viewRay`, and `psv_ray` in the shader, are the same formula).
- **`GLSL_COMMON` already has the solid's arithmetic**: `psv_ray`, `psv_inside`,
  `psv_enter`, `psv_exit`, `psv_edge`, and the hashes and noise (`psv_hash11`,
  `psv_hash21`, `psv_hash31`, `psv_noise3`, `psv_fbm3`, `psv_hue`). The hashes mix the
  float's bits and are exact for whole numbers. No chunk declares an output or a
  `#version` line: the header does.
- **Edge ids** are `lo * 20 + hi` of the two face indices in `solidData(id).normals`
  order; `u` runs along `normalize(cross(N[lo], N[hi]))`. `solids.js` has `edgeU` and
  `isInside` as the JavaScript mirror.
- **`standardUniforms(settings, view, frame, target, lamp)`** takes the LED chunk's
  `lamp()` as its fifth argument; `uLamp` is that times `settings.bright`.
  `setUniforms` takes array uniforms by their plain name (`uPlaneN`) and returns the
  names it had no value for.
- **The store** delivers each change with a snapshot as of that change; a `set` made
  inside a subscriber is queued, not nested; the default source is `'main'`.
  `decode` returns every key the address holds (the default for one absent or bad) and
  never `sound` or `sens`.
- **`View.moving` does not count auto-rotation** (T00-D9): with `spin` on by default
  nothing would ever settle. For a still or a picture comparison open the page with
  the address `r=0&v=0` (spin 0, speed 0).
- **The hook**: `ready` is true after the first frame, with or without WebGL2, and
  `frames` keeps counting without WebGL2. The context is created with
  `CONTEXT_ATTRIBUTES` from the contract.
- **The shell has only the script marker**: the controls' markup and styles are created
  by `src/ui` at run time, inside `#psv-ui`.
- **esbuild folds strings back together.** Text written in two pieces to dodge the
  build's refusal of the HTML comment opener is joined again by the minifier and
  refused. To test for the opener use a regular expression with a repeat count for the
  dashes; to make it, join an array of two strings. esbuild escapes the closing script
  tag inside a string by itself.
- **The eye can be below the studio's surface.** The pitch range lets the eye go under
  the solid's lowest point (from about -0.1 rad on the tetrahedron at the default
  distance). The studio is drawn so that this still shows the lamp (T02); the camera
  does not hold the pitch up.
- **A gate qualification may not contain anything shaped like a path**: the result
  writer refuses it. Name things in words.
- **Firefox logs a console warning when a script loses a WebGL context on purpose**
  (a probe canvas, a context-loss test): expect it and do not count it as the page's.
- **The fixture host's depth mapping** (reflectance 0.55 + 0.4 d, bounces
  round(2 + 46 d squared)) is a stand-in; the renderer decides the real one.

In a fragment shader `[N]`: clamp before `pow`, `sqrt`, `log`, `acos` and division; take
derivatives (`fwidth`) before any branch that depends on per-pixel data.

## Plan files

- Plans live in `plans/T##-slug.md`; `plans/README.md` is the index and holds RUN's
  paths. A plan is never moved, renamed or deleted.
- Frontmatter: `id`, `title`, `status`, `depends_on`, `owns` (the only paths you may
  write), `reads`, `updated`. Status lives only there.

| Status | Meaning |
|---|---|
| `draft` | Being written. No code yet |
| `ready` | Checked against the design by the orchestrator. May be executed |
| `in-progress` | Being executed. A `done` plan returns here if a defect is found in its paths |
| `blocked` | Waiting on a contract change, a dependency, or a decision that is the operator's. The reason is in Progress |
| `done` | Acceptance has run, the evidence is in the plan, Outcomes is written |
| `abandoned` | Stopped on purpose, with the reason in Outcomes |

- **Keep the plan alive.** Update Progress at every stop, and log surprises and decisions
  when they happen, so that a fresh agent could resume from the plan alone. Bump
  `updated`. If the plan and the disk disagree about what exists, the disk wins and the
  plan is corrected.
- **Run it through.** Once a plan is `ready`, work without waiting for approval of each
  step. Stop and report, with the state written in Progress, only for: a contract change
  you cannot work without; a change to what is agreed; two failed repairs to the same
  behaviour; or the time your brief gave you running out.
- **Deviations.** A small course change: amend the plan and add a Decision log entry. A
  contract change (§4): file it under "Contract change requests" with the exact additive
  diff, set `blocked` if you cannot go on without it, and tell the orchestrator; T00's
  plan makes the edit. A change to what is agreed: see "How this run is governed". A
  defect in another task's paths: record it with evidence and report it. Never loosen a
  threshold to get a pass without a Decision log entry saying why.
- **Parallel tasks.** T01 to T05 run at the same time in one working tree. Each writes
  only its own paths. Use `npm run check:task -- T0n` and your own dev build while the
  siblings are running: `npm test` over the whole tree can fail on a sibling's
  half-written file, and that is not your failure to fix. `dist/` is the orchestrator's:
  build into `.tmp/<your task id>/`.
- **On completion.** Run the acceptance list and paste the short evidence into the plan;
  write Outcomes, including what was not verified; set `status: done`. Do not extend
  scope quietly: a follow-up goes in your report.

## Definition of done

Before you report a task done, each of these from a run you made yourself:

- the plan's acceptance list passes, with the evidence in the plan;
- `npm run check:task -- <your task>` exits 0;
- for anything a person sees, you looked at it (a screenshot at 1280x720 and at
  412x915) and wrote down what you saw, faults included. Anything that looks unfinished
  and is not yours to fix goes under Surprises, for the polish list;
- no process of yours is still running;
- the report lists what ran and its result, what you looked at, what was **not**
  verified, surprises, defects found in other tasks' paths, and incidents (anything that
  went wrong with the run itself, such as a tool that failed for no fault of the work).

Never claim a check you did not run. A check proves only what it tested.

**The evidence harness.** This build records which checks ran and on what
(`scripts/gcg-evidence.mjs`, observe mode: it blocks nothing). Once the orchestrator has
written `.gcg/contract.json`, a registered check may be run as
`node scripts/gcg-evidence.mjs run <check-id>`; give the receipt's id in your report. A
check that fails or is inconclusive is reported as that, never run again for a better
receipt without a change. Your receipts do not stand in for the orchestrator's own run.
A margin a check always compares with is its method and belongs in the case's
description; a retry, a fallback or a skipped case is a qualification and is reported as
one.

## Git

- Branch `main`, direct commits, by the orchestrator only, one per finished milestone or
  task. Subjects open with the owner: `T01: `, `T01 M2: ` or `RUN: `; ASCII only; 72
  characters or fewer; no AI attribution. The `commit-msg` hook enforces all of it.
- The remote is the private repository `highsierralabs/Platonic_solids_viewer`. Only the
  orchestrator pushes, at milestones and at the release, with the gate green over the
  committed tree. Nothing is public.
- Hooks: `.githooks/`, switched on per clone with `git config core.hooksPath .githooks`.
- Not tracked: `node_modules/`, `dist/`, `.tmp/`, `.gcg/runs/`, `.gcg/assessments/`.
- The rest is in `docs/GOVERNANCE.md`.

## Sources

Read for this build on 2026-12-12: the installed `esbuild` and `playwright` packages at
the versions above, through the prototype runs recorded in `architecture.md` §2. Carried
over, not re-read: `Synthwave_Fractal_Viewer_E/AGENTS.md` (which itself carries
`Synthwave_Hologram_Viewer`'s), for the facts tagged `[N]`. The geometry of the five
solids is from memory `[M]` and is proved by T00's unit tests (counts, equal edge
lengths, Euler's formula).
