# Platonic Solids Viewer

The five Platonic solids (tetrahedron, cube, octahedron, dodecahedron, icosahedron) as
infinity-mirror LED lamps, like the mirror cubes sold as "LED hypercubes". Each lamp has a
dark frame, LEDs along the inside of every edge, and faces of one-way mirror glass, so the
LEDs repeat into what looks like great depth. It is one HTML file that runs in a browser,
with no library and nothing else to download. The graphics card works out every reflection
for every pixel from the solid's own faces (WebGL2), so each solid shows its own lattice.

## Running it

Open `docs/release/platonic-solids-viewer.html` in a current browser (the page's own message
names Chrome, Edge, Firefox and Safari). It runs from disk (double-click it) or from any web
server, and needs WebGL2: without it the page says so instead of showing a blank screen. That
file (104,007 bytes) is byte for byte the build the gate passed (`npm run build` writes the same
bytes to `dist/platonic-solids-viewer.html`), and `npm run release:check` proves it. The first
picture takes a second or two while the page prepares its shaders; a line says so.

## What you can do with it

- **Choose a solid** with the buttons or the keys 1 to 5. The default is the dodecahedron.
- **LED style:** Diffused strips or Discrete dots.
- **Nine presets:** Rainbow flow, Colour cycle, Chase, Pulse, Sparkle, Duo, Solid glow, Aurora
  and Spectrum. Spectrum is made for sound mode; it also runs without sound.
- **Eight palettes:** Neon, Rainbow, Ice, Ember, Synthwave, Forest, Gold and White.
- **Three settings** around the lamp: Dark studio (a stand over a glossy surface, soft lights
  behind), Black void, and Outer space (stars and a nebula).
- **Sliders:** hue shift, speed (Still to 2x), brightness (20% to 200%), reflection depth, LEDs
  per edge (4 to 40) and auto-rotate (-1 to 1; 0 is off, the sign is the direction).
- **Turn, zoom, go inside.** Drag to turn the lamp, zoom with the wheel or a pinch. Zoom in
  past the nearest distance, press I or use the button to pass through the glass and look
  around from inside the mirror room; zoom out, or press I again, to come back out.
- **Full screen** with the button or F. If the browser has none, the page says so.
- **Hide the controls** with the Hide button or H: nothing but the picture stays, a notice says
  how to bring them back and fades, and the mouse pointer hides after two seconds. Bring them
  back with H, Esc, a double-click or a double-tap on the picture; a single click or tap on the
  picture while they are hidden shows the notice again. The panel starts open on a wide window
  and folded on a narrow one; the Controls button folds it.
- **Auto show** (switch, or A): every 20 seconds by default (5 seconds to 2 minutes) the lamp
  dips to dark and returns with a new solid, preset, palette, hue and viewpoint, sometimes with
  the other LED style or from inside. It leaves the setting, brightness, speed, depth, LED
  count and auto-rotate alone. Using the picture, the controls or the shortcut keys pauses it; it
  carries on after 10 seconds alone. It is off until you switch it on.
- **Keep it:** Save PNG (button, or S) saves the picture at the canvas's size as
  `platonic-<solid>-<date>-<time>.png`; Copy link (button, or C) copies the page address with
  the current look in it.

## Gestures and keys

Taken from `src/input/` and `src/ui/keys.js`. The question mark opens the same list on the page.

| Input | What it does |
|---|---|
| Drag (a mouse button, or one finger) | Turn the lamp; inside, look around. A quick flick keeps turning for a moment |
| Wheel, or a pinch with two fingers | Zoom. Past the nearest distance it goes inside; zooming out inside comes out |
| Double-click or double-tap | Bring hidden controls back |
| Arrow keys | Turn the view in small steps |
| `+` or `=`, `-` or `_` | Zoom in, zoom out |
| `1` to `5` | Tetrahedron, Cube, Octahedron, Dodecahedron, Icosahedron |
| `P`, `Shift+P` | Next preset, the one before |
| `L` | Dots or strips |
| `B`, `Shift+B` | Next setting (studio, void, space), the one before |
| `I` | Go inside, or come out |
| `A` | Auto show on or off |
| `M` | Sound mode (the microphone) on or off |
| `F` | Full screen |
| `H` | Hide the controls, or bring them back |
| `S` | Save the picture as a PNG |
| `C` | Copy the link to this look |
| `?` | Open or close the keys card (it also brings hidden controls back) |
| `Esc` | Close the keys card; bring hidden controls back. In full screen the browser takes Esc first |

Keys are ignored with Ctrl, Alt or Meta held, and while a text field or a list has focus. A
focused slider keeps the arrow keys and `+` and `-`; the letter keys still work.

## What the page address holds

The address always holds the current look, after the `#`, written a quarter of a second after
the last change and never while you are dragging. Only values that differ from the defaults are
written, for example `platonic-solids-viewer.html#s=cube&l=dots&e=void`. Opening such an
address, or editing it in an open page, restores the look. The keys: `s` solid, `l` LED style,
`p` preset, `c` palette, `h` hue shift, `v` speed, `b` brightness, `d` reflection depth,
`n` LEDs per edge, `e` setting, `y` `x` `z` yaw, pitch and distance, `i` inside, `r`
auto-rotate, `a` auto show, `t` show period, `u` controls shown. A key that is missing, unknown
or has a bad value gives the default and no error ("Known limits" has two exceptions).

It does **not** hold sound mode or its sensitivity: a page that opened the microphone because
of a link would be a surprise. It cannot hold full screen: browsers allow it only after a click
or key press on the page itself. A link made from a file opened from disk works only on a
computer that has the file in the same place; put the file on a web server to share a look.

## The microphone

Sound mode (the switch in the panel, or M) asks the browser for the microphone and makes the
LEDs follow the sound: a louder or quieter room changes them within a fraction of a second.
The sound goes to a Web Audio analyser and nowhere else: it is not played, recorded, stored or
sent, and the page makes no network request at all. If you refuse, or there is no microphone,
the page says so and the presets carry on. Turning sound mode off, or leaving the page, stops
the microphone.

A phone's browser offers the microphone only to a page served over https or opened from the
device itself. Over a plain http address the page says the microphone is unavailable. That is
the browser's rule, not the page's.

## How it was built

Plain JavaScript (ES2020 modules) and GLSL ES 3.00 on raw WebGL2, with Web Audio for the
microphone. No library runs in the page. The only two development tools are esbuild 0.28.2
(bundles the modules into the one HTML file) and Playwright 1.64.1 (drives the browser checks);
see `THIRD-PARTY-NOTICES.md`. Node 24.14.1 or a later 24.x is needed.

```
npm ci            # install the two pinned development tools
npm run build     # src/main.js -> dist/platonic-solids-viewer.html, prints its size
npm test          # the unit tests, node --test, a few seconds
npm run gate      # plans check, import rules, unit tests, build, browser cases; about two minutes
npm run release:copy    # dist/ file -> docs/release/; release:check compares the two
```

The gate uses the Chromium, Firefox and WebKit builds already in Playwright's cache and
downloads none. The design is `architecture.md`; how to work on it is `AGENTS.md`; the work was
split into the plans in `plans/` (one file per task, T00 to T08); the record of how the build
was run is `docs/RUN_LOG.md`.

## What was checked, and what was not

**The gate** (`npm run gate`) stops at the first of five members that fails. On the built file
it passed: the plans check (every file belongs to exactly one plan), the import rules (every
import in `src/` is a relative file inside `src/`, so no package reaches the page), 207 unit
tests, the build, and 30 browser runs of 19 cases; the gate takes about 130 s. The unit tests
cover the pure parts: the solids' geometry (counts, equal edge lengths, Euler's formula), the
settings store, the address codec, gestures, keys, the auto show, the microphone's envelopes,
the palettes and the resolution stepping, and the entry point and the renderer's set-up on a
stand-in page and WebGL context.

**What the browser cases read.** The picture: the canvas read back through WebGL after the
page's own draw, counted and compared within a margin. That shows something of the right kind
is drawn and changes; it does not judge how it looks. The page: the elements as presented.
The state: a read-only test hook. Bytes: the saved PNG and the built file. They cover the five
solids drawn and different from each other, more depth at a higher depth setting, dots against
strips, every preset moving and holding still at speed 0, the sliders, the three settings,
drag, zoom and going inside, full screen, hiding, the auto show pausing and resuming, the PNG,
the address round trip (with the angle the auto-rotation reached) and bad addresses, sound
following a signal, a refused microphone, the missing-WebGL2 message, and one file that loads
nothing.

**Browsers and machine.** A desktop with a discrete GPU, Windows 10. Chromium 156 (on the GPU
through ANGLE on Direct3D 11, 1280x720) runs all 19 cases. Firefox 157 runs 6 and WebKit 27.2
runs 4 of them at 640x360; one more case reads the built file as text. Those are the builds
Playwright 1.64.1 pins; the WebKit is Playwright's, not Safari. Firefox's and WebKit's
renderer strings do not say which graphics path they used. Speed was measured by hand in
Chromium on the final file, and is not gated: 2 to 8 ms a frame at 1920x1080 depending on the
view, the worst (inside the dodecahedron, dots, deepest setting) 7.8 ms median and 8.4 ms at
the 90th percentile; and about 0.9 s (black void) to 1.5 s (studio, space) to the first
picture after a cold start.

**Deliberate faults.** Nineteen faults were planted one at a time, each on a copy of the source,
and the case meant to catch each did. Thirteen came before the review (in the trace, the LED
shapes, the pattern clock, a scene, the sound path, the camera, the hide switch, the still, the
address, the auto show, the one-file rule, the fallback message and the eye position). Six came
after it, when six cases were tightened because the review showed they could pass on a defect
(the angle the auto-rotation reached, the Brightness slider, the nebula, drawing during gestures,
the fading notice and the order of the saved picture's rows); the earlier form of each passed on
the same fault. Four cases were not tried this way: `sound-unavailable`, `zoom-inside`,
`fullscreen` and `link-garbage`. The check `solids-draw` was narrowed so that glow does not trip
it: a lamp drawn a quarter of its radius to one side still passes it; one drawn a third or more
to one side does not.

**Looked at, not measured.** The look was judged by eye on stills at 1280x720 and at 412x915
(a desktop window with a phone's shape, not a phone), covering the solids, the three settings,
both LED styles and the view from inside, but not every combination, against two photographs
of real lamps that are not in this repository. Known and left on purpose: the lowest
reflection depth shows a dark spot at the centre (a check measures it); the tetrahedron's
lattice and the corners inside the icosahedron at the deepest setting are busy; the studio seen
from below the table is the least finished view. The glass is idealised: no thickness, no
refraction, no dust.

**Not verified.**

- **A real phone or tablet.** Touch is driven by synthetic events in desktop browsers, and two
  fingers only in Chromium. How it feels, how fast it runs, whether the PNG download works in a
  phone browser, and whether the controls are comfortable are unknown.
- **The microphone with real sound in a room.** Sound was checked with a synthetic signal: a
  WAV file as the fake microphone in Chromium (the picture's brightness followed it, correlation
  0.98 and 0.99 in two gate runs), and Firefox's fake stream (the microphone is on and the picture
  differs from sound off; it is a steady tone, so it does not show the picture varying). No
  real microphone was opened. Whether it looks good with music is unjudged.
- **Safari on Apple hardware.** WebKit runs on Windows through Playwright, where it has no
  microphone at all, so sound is not checked in WebKit.
- **Full screen's window size.** Headless Chromium and WebKit do not resize the window on
  entering full screen. The case reads that full screen was entered and left, not its size.
- **Smaller gaps:** the link field shown when the clipboard is refused; a graphics context
  lost by the browser itself (only a forced loss was tried); a long unattended run of the auto
  show (none was longer than about half a minute); a screen reader (names and live regions were
  read from the page, not heard); a trackpad pinch; other machines and GPUs.

**Reviewed, and looked at by others.** The code was reviewed by Codex (model `gpt-6.2-astra`, as
its own output reported) in two rounds, on a copy of the product. It ran the unit tests and no
browser. The first round looked for defects and made 23 findings: ten product defects, all
repaired, three of them blocking a release (a link that lost the angle the auto-rotation had
reached, two fingers moved together throwing the view out of the lamp, and a microphone that
could stay open with sound mode off after on, off, on during the permission prompt); two
statements of the design that were out of date, corrected; two findings kept by decision; and
nine weaknesses in the checks, six repaired (the six cases above) and three written down. The
second round checked the repairs: nine fixed, nine partly, five unchanged by decision, and seven
side effects of the repairs, none of which stops a release. None of those was repaired, so the
product is exactly what the second round read; they are in "Known limits". Before the review a
tester who knew nothing of the code used a copy of the page for 35 minutes in three browsers.
The pictures were inspected by the build's orchestrating agent on contact sheets of every solid,
setting and LED style, outside and inside, at 1280x720 and 412x915.

## Known limits

- A link holds the look and the viewpoint, not the instant of an animation: a look frozen with
  Speed at Still opens on the same preset at its first moment.
- On a page that has not been touched, the address keeps the angle it opened with while the lamp
  turns by itself. After the first change of any setting it follows the turn (it is rewritten
  about four times a second), and Copy link always gives the angle on the screen.
- Inside the lamp, a pinch that closes the gap between two fingers by about a tenth comes out.
  Moving two fingers together does not take the view out, because the page reads both fingers'
  positions at once; this has not been tried on a real touch screen.
- Opening Help, Full screen, Save PNG or Copy link with Tab and Enter does not pause the auto
  show. The shortcut keys, any use of the mouse or a finger, and any change of a setting do.
- A PNG saved while the auto show is dimming for a change is saved at full light.
- Pressing C (copy link) during a flick stops the flick.
- Failure paths that were read but not exercised on a device: a window larger than the graphics
  card's largest texture (the picture may be stretched or missing), a graphics card that refuses
  a render target, and a shader that fails to compile (Save PNG can then save a blank picture).
- What the checks do not show: that the lattice is geometrically right beyond a cube seen face
  on (it rests on looking); that two presets are not the same pattern under two names (unit
  tests of the LED chunk cover that, not the browser cases); and that the microphone level
  follows the microphone rather than something else (scratch runs with a silent and a keyed
  signal showed it; the gate's case compares the picture with the page's own level).
- Not verified on real hardware: a phone or tablet, real sound, Safari on Apple hardware.

## Licence

The repository, `highsierralabs/Platonic_solids_viewer` on GitHub, is private. No licence has
been chosen for this repository yet. Nothing from a third party is shipped in the release file:
see `THIRD-PARTY-NOTICES.md`.
