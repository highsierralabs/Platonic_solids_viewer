---
id: T03-leds-sound
title: The LED show - presets, palettes and the microphone
status: done
depends_on: [T00]
owns: [src/leds/**, src/audio/**, dev/leds/**, tests/unit/leds/**, tests/unit/audio/**,
       plans/T03-leds-sound.md]
reads: [architecture.md, AGENTS.md, plans/README.md, src/contracts.js, src/core/**, dev/fixtures/**]
updated: 2026-12-12
---

# T03: the LED show

## 1. Purpose

What the LEDs do. A user picks one of nine presets and one of eight palettes, shifts the
hue, sets the speed, and can switch on a sound mode in which the LEDs follow the
microphone. If the microphone is refused or missing the page can say so, and the presets
carry on.

## 2. Context and orientation

- `architecture.md` R2, R3 and their readings, §3 "GLSL assembly"; the lists `PATTERNS`
  and `PALETTES`, `LedChunk`, `Audio`, `AudioFrame` and `SILENCE` in `src/contracts.js`.
- The LED chunk is one GLSL block that defines `vec3 led_color(vec3 pos, float edge, float u)`.
  The host calls it for every LED it draws, at every bounce: keep each pattern to a few
  operations. `pos` is on the solid (circumradius 1), so a pattern written in `pos`
  flows across edges and through the reflections without seams; `edge` and `u` are for
  patterns that run along a strip. The host multiplies by the brightness setting; you
  return linear colour of about 0 to 1, more for a flash.
- Speed is yours: keep a phase that advances by `frame.dt * settings.speed` so that a
  change of speed never jumps the animation, and speed 0 holds it still.
- `lamp(settings, frame)` is the lamp's average colour for the setting's lighting: an
  honest average of what the pattern is showing now, cheap, smooth in time.
- The second photograph in `.tmp/ref/` shows a rainbow in dots; the first a three-colour
  palette (blue, violet, cyan) in strips. The patterns and palettes are this build's own:
  do not imitate any product's named modes.
- Browser facts for the microphone are in `AGENTS.md` ("Observed in the prototype") and
  `.tmp/proto/mic.html`.

## 3. Scope

Owned: `src/leds/**`, `src/audio/**`, their dev pages and unit tests. Non-goals: the
shape of an LED and the glow (T01), the microphone's button and notice (T05), wiring
sound mode to the store (T06). No sound is played, recorded, stored or sent: the stream
goes to an analyser and nowhere else.

## 4. Interfaces

Provides `leds` (`src/leds/index.js`) and `createAudio(options?)` (`src/audio/index.js`).
`options` may carry `{ getStream, AudioContext }` so that a unit test or a dev page can
stand in for the browser. The LED chunk reads sound only through its own `uLed` uniforms,
filled in `uniforms(settings, frame)` from `frame.audio`; with `frame.audio.on` false
every pattern runs on its own clock.

## 5. Plan of work

**M1. The chunk and the first three patterns.** The palette model (each palette a few
colours and a way to walk them; `hue` rotates it; `white` stays white), then `rainbow`
(the palette flowing along and across the edges), `chase` (comets running the strips)
and `sparkle` (random LEDs flashing over a dim base): one that uses `pos`, one that uses
`edge` and `u`, one that uses a hash. Proof: in the fixture host, stills of each on the
cube and the dodecahedron in both styles; three stills a third of a second apart differ;
at speed 0 they do not.

**M2. The rest of the presets.** `cycle` (the whole lamp drifts through the palette),
`pulse` (waves of brightness leaving the centre), `duo` (two palette colours trading
places), `solid` (one colour, alive only by a slow breath), `aurora` (slow broad bands
in `pos`), `spectrum` (each edge a level meter: with sound its band, without sound a
slow synthetic signal). Each must read as different from the others at a glance, on
every solid, in both styles, and none may strobe (no full-field flash faster than three
a second). Proof: a contact sheet (nine stills) for two solids; `lamp()` compared with
the mean colour of a still for three presets, within a margin you state.

**M3. Sound.** `createAudio`: `start()` asks for the microphone (echo cancellation,
noise suppression and automatic gain off), builds the analyser, and resolves the state;
`denied` when refused, `unavailable` when there is no `mediaDevices` or the page is not
a secure context, `error` otherwise; `stop()` releases the stream and the context.
`frame(dt, sens)` gives level, bass, mid, treble and sixteen bands, each 0 to 1 after an
adaptive gain (so a quiet room and a loud one both move the LEDs) scaled by `sens`, with
fast attack and slower decay, and `beat`, a pulse on a sudden rise in the bass. In sound
mode every preset reacts (brightness with the level, a kick of phase or colour on a
beat) and `spectrum` shows the bands. Proof: unit tests with a fake analyser (silence
gives a frame at rest; a step in level is followed within 100 ms; the gain adapts; the
states for refused and missing); a dev page driven in Chromium and Firefox with their
fake microphones where a still with signal differs from one without; `denied` seen with
prompts denied.

## 6. Validation and acceptance

- `npm run check:task -- T03` exits 0.
- The contact sheets and the sound stills, looked at and described in §8.
- The chunk compiles in the fixture host in three engines with no console message, and
  the nine presets together add less than 0.3 ms a frame at 1920x1080 over the fixture
  pattern (a starting value; say what you measured).
- Unit tests for the palettes, the phase, `lamp()` and the audio envelopes.

Human checks: a real room with music is the operator's.

## 7. Idempotence and recovery

Dev builds go to `.tmp/T03/`. A browser started for the microphone is closed by the
script that started it.

## 8. Progress

- [x] M1 the chunk and the first three patterns (2026-12-12)
- [x] M2 the rest of the presets (2026-12-12)
- [x] M3 sound (2026-12-12)

Repairs of one behaviour that failed twice: none. The chunk's compile time took three
designs (30 s, 3 s, 1.5 s in Chromium; see Surprises): each was a different approach that
worked better, not a failed repair of the same kind.

What exists (all owned by T03):

| Path | What |
|---|---|
| `src/leds/chunk.js` | The GLSL chunk: `led_pal` and `led_color`, nine patterns; its header lists every uniform |
| `src/leds/palettes.js` | The eight palettes (four linear colours each; `rainbow` is the hue wheel), the hue shift, the walk |
| `src/leds/index.js` | `leds` and `createLeds()`: the clock, `uniforms()`, `lamp()`, a JavaScript mirror of `led_color` (`mirror`) |
| `src/audio/index.js` | `createAudio(options?)`, `createEnvelopes()`, `bandBins()` |
| `dev/leds/show.js` | T00's demo with the real LED chunk; `?mic=real` uses `src/audio`; `window.__t03` for scratch scripts |
| `dev/leds/probe.js` | The chunk in a tiny program, one pixel an LED sample, read back as floats: shader vs mirror, `lamp()` vs the shader's mean, and a cost bench |
| `tests/unit/leds/leds.test.mjs` | 11 tests |
| `tests/unit/audio/audio.test.mjs` | 12 tests |

Scratch drivers (ignored, `.tmp/T03/`): `sheet.mjs` (contact sheets), `motion.mjs`
(stills a third of a second apart, speed 0, `lamp()` against the picture), `probe-run.mjs`
(agreement, strobe, distinctness, speed), `bench.mjs` (cost), `compile.mjs` (time to the
third frame), `sound.mjs` and `wav.mjs` (the fake microphones), `mutate.mjs` (the tests on
broken copies).

### Evidence (runs made by T03 on 2026-12-12; the GPU was shared with four sibling tasks)

**`npm run check:task -- T03`**: files 8, imports PASS, bundle 6 files PASS, tests 23 of 23
passed: `check:task T03-leds-sound: PASSED` (last run after the final edit).

**Each new unit test seen failing once.** `.tmp/T03/mutate.mjs` copies `src/` into
`.tmp/T03/mut/<name>/`, breaks it, and runs the tests on the copy (`T03_SRC`). Eleven
mutants; every one of the 23 tests failed under at least one: L1 (a missing uniform value,
a function without the `led_` prefix, pattern indices shifted) failed the three chunk
tests; L2 (white tinted) the palette test; L3 (no once-a-frame guard) the clock test; L4
(clock = time times speed) the speed-switch test; L5 (lamp tripled and flickering) both
lamp tests; L6 (gain ignores sound, bands from the wall clock, sparkle's phase unwrapped)
the three sound and phase tests; A1 to A6 (no secure-context check, constraints and error
names lost, the stream also sent to the output and never stopped, slow attack, a floor that
never rises, no beat refractory, overlapping bins, no sensitivity) all 12 audio tests.

**The chunk compiles in three engines with no console message** (`compile.mjs`, the show
page, icosahedron): time to the third frame on a first visit, fixture chunk vs T03's:
Chromium 903 vs 1536 ms, Firefox 927 vs 1803 ms, WebKit 826 vs 1574 ms; no console message
or page error in any. The probe page compiled and ran in all three (`probe {"ok":true}`,
console: none).

**Shader against the JavaScript mirror** (`probe-run.mjs agree`; every LED sample of the
solid, 64 along each edge for strips, the cell centres for dots; 30 frames 0.2 s apart;
palettes neon, rainbow, white and ember at hue 0.3; all five solids in Chromium, cube and
dodecahedron in Firefox and WebKit): largest difference on any sample 1.2e-7 to 7.9e-6 for
eight patterns, 7.2e-4 for sparkle (float32 against float64 in the cell hash inputs), the
same in all three engines.

**`lamp()` against the shader's own mean over the LEDs** (same runs): rainbow 0.0012,
cycle 0.0005, duo 0, solid 0, aurora 0.0024, pulse 0.011, chase 0.0094, spectrum 0.045,
sparkle 0.057 (largest absolute difference in a channel, linear units, any frame). Margin
stated: 0.015 for the patterns averaged from the mirror, 0.05 for chase and spectrum, and
sparkle is the expected value, which the realised mean of a few hundred randomly flashing
cells departs from by up to 0.057 (0.044 in Firefox and WebKit; the tetrahedron, with the
fewest cells, is the worst case). Against a still of the fixture host (`motion.mjs`, cells
of a 64-column reading brighter than 60 of 255, tone map undone, chromaticity compared):
rainbow/synth 0.031, duo/neon 0.049, cycle/forest 0.181, solid/ember 0.289. The two large
ones are the fixture scene's violet light in the glass and the frame (the chromaticity of
the picture moves toward violet; the probe shows `lamp()` matching the LEDs themselves to
0.0005 and 0), so the still is not a clean reference for a palette far from violet.

**Each preset moves at speed 1 and holds at speed 0, in the picture** (`motion.mjs`, the
fixture host, cube and dodecahedron, strips and dots, three 64-column readings a third of
a second apart, margin 4 of 255): at speed 0 every pair of readings of every preset was
identical (largest difference 0.0). At speed 1 every preset changed between every pair
(largest cell differences: chase 24 to 53, pulse 20 to 52, sparkle 17 to 39, spectrum 18
to 44, duo 4.4 to 26, rainbow 6.7 to 15.6, aurora 3.1 to 13.6, cycle 4.1 to 5.7, solid 2.5
to 5.5). Cycle, aurora and solid are slow by design and change by only a few levels in a
third of a second; over a second they change about three times as much.

**A change of speed never jumps** (`probe-run.mjs speed`, dodecahedron, the largest change
of any LED between frames at 60 frames a second around a switch from 0.3 to 2): the frame of
the switch changes exactly as much as the steady frames at speed 2 for all nine (chase
0.139 -> 0.845 0.845 ...; pulse 0.013 -> 0.089 ...). Speed 0 for 40 frames: largest change 0.
The unit test checks the same on the mirror for every pattern.

**No strobe** (`probe-run.mjs strobe`, speed 2, the field's mean luminance over 600 frames):
the largest relative swing of the mean within any third of a second: rainbow 0.01 to 0.03,
chase 0.01 to 0.02, cycle 0.08 to 0.09, aurora 0.09 to 0.17, solid 0.25, duo 0.30,
spectrum 0.35 to 0.37, sparkle 0.40 to 0.74 (random cells, not a flash of the field), pulse
1.5 to 1.6. Pulse is a whole-lamp pulse at 1 Hz at speed 2 (0.5 Hz at the default speed),
below three a second: it is what the preset is, and its look is for the inspection. In sound
mode the beat adds at most 0.3 to the gain and the audio module gives at most one beat every
0.35 s (unit test: kicks every 0.1 s for 8 s give at most 24 beats).

**Each preset reads as different** (contact sheets `.tmp/T03/final-cube-strip.png`,
`final-cube-dots.png`, `final-dodeca-strip.png`, `final-dodeca-dots.png`; earlier sheets of
all five solids `sheet-<solid>-<style>.png`; palettes `pal-dodeca-strip.png`). Looked at:
rainbow is pink, blue and cyan bands across the whole lamp; cycle a two-tone gradient,
blue below and pink above; chase short bright comets on dark strips; pulse bright stars at
the corners where waves meet, dim middles; sparkle scattered white-tinted glints on a near
dark lamp; duo crisp pink and cyan half-edges; solid one even violet; aurora sparse bright
cyan and pink stretches with dark between; spectrum blue meters of different lengths. The
weakest pairs at thumbnail size are pulse and solid in dots style on the cube (both violet),
which at full size differ plainly (pulse has a pink-to-blue gradient along each edge and dark
middles: `.tmp/T03/cube-dots-pulse.png` against `cube-dots-solid.png`). A numeric companion
(`probe-run.mjs distinct`, every pair of presets, mean absolute difference of the LED colours
per channel): the closest pair on any solid and style is 0.157 (sparkle and aurora on the
cube), every other pair larger. The eight palettes on the dodecahedron are each their own
(neon close to the first photograph's blue, violet and cyan; ice, ember, synth, forest, gold,
white); the rainbow palette on the cube in dots at 412x915 (`phone-cube-dots-rainbow.png`) is
close to the second photograph. Faults seen, all the fixture host's: the dots are half discs
(crescents) as AGENTS.md says of the prototype; the host has no bloom, so everything is dimmer
than the photographs.

**Cost** (`bench.mjs`: the chunk alone on a 1920x1080 target, every pixel calling led_color
24 times, smallest mean of 5 runs of 10 draws, each draw ended by a one-pixel readPixels;
GPU in use by siblings at 24 to 47 percent): fixture chunk 0.29 ms; T03 rainbow 0.41 (+0.12),
cycle 0.42 (+0.13), chase 0.60 (+0.31), pulse 0.60 (+0.31), sparkle 0.76 (+0.47), duo 0.62
(+0.33), solid 0.57 (+0.28), aurora 0.68 (+0.39), spectrum 0.65 (+0.36); a second run with
heavier sibling load read about twice these. In the fixture host's own frame time at
1920x1080 (`timing.mjs`, one page open at a time, 120-frame medians, three views) the
difference from the fixture chunk was between -0.45 and +0.95 ms with the fixture page itself
moving from 1.0 to 2.9 ms between two measurements: not resolvable here. See the Decision log.

**Sound** (`sound.mjs`, the show page with `?mic=real`, dodecahedron, speed 0; a still with
sound off, then sound on as the button would, 40 readings 0.1 s apart):

| Engine and device | State | Level seen | Picture | On vs off |
|---|---|---|---|---|
| Chromium, a WAV (1 s of kick, chord and hiss, 1 s near silence, looped) | on | 0.04 to 0.95, alternating with the WAV | luma 23 to 42, level-luma correlation 0.98 (spectrum), 0.97 (rainbow), 0.99 (sparkle) | 52.5 % of cells differ |
| Chromium, a silent WAV | on | 0.00 throughout | luma 23, steady | 52.8 % (the quiet gain) |
| Chromium, its built-in fake device (quiet beeps) | on | 0.18 to 0.93 with each beep: the adaptive gain lifts the quiet signal | correlation 0.94 | 36.2 % |
| Firefox, `media.navigator.streams.fake` | on | 0.64 at the start, then 0.05 within a second | luma 32 then 23 | 52.7 % |
| Chromium, `--deny-permission-prompts` | denied | 0 | steady; sound setting set back to 0; at speed 1 two stills 0.4 s apart differ in 9.7 % of cells | 0 % |
| WebKit (no `navigator.mediaDevices`) | unavailable | 0 | as above, 9.7 % | 0 % |

`stop()` left the state `off` in every case; no console message in any run. Beats were seen
with the WAV (4 samples of 40) and the built-in device (9). The largest band reached 0.99 to
1.00 with the WAV, 0.94 with the built-in device, 0.68 in Firefox.

### Review round 1 repairs (2026-12-12, 11:46 to 12:07 by the clock)

Findings 6 (audio side) and 7 of the outside review, in `src/audio/index.js`. First
repairs; none failed. Failed repairs, by behaviour: none.

- **Finding 6, a superseded request.** `start()` used to resolve a superseded request
  with the current state (`asking` while a later request was pending, `on` once it had
  succeeded), which the entry point read as an answer. Now a request superseded before it
  settles (a `stop()`, then another `start()`) resolves `'off'` (a value a start never
  gives otherwise), having released whatever it obtained; its caller acts on nothing.
  Tests (injected `getStream` with one stream per request, each resolved when the test
  says, and the fake `AudioContext`): `R1: sound on, off, on with the prompt pending`
  and `R1: sound on, off, on, off ...`, each in both orders of resolution; they assert
  the superseded start resolves `off`, every superseded stream has its track stopped,
  and the final state matches the switch. On the old code: `the superseded start
  resolved asking` (first settles first) and `the superseded start resolved on` (second
  settles first).
- **Finding 7, a microphone waiting on `resume()`.** The request being opened is kept in
  `opening` from the moment its stream arrives; `stop()`, and a start that supersedes it,
  release it at once (tracks stopped, context closed; `release` is idempotent) and end
  its wait on `resume()` (a race with a cancel promise). After the resume attempt, a
  context that is not `running` (the resume rejected, or resolved and left it suspended)
  is released and reported `'error'`. Tests: `R1: stop while the context is resuming (a
  resume that never settles) releases the stream and the context at once` (old code:
  `the microphone track is stopped` failed, 0 stops) and `R1: a resume that rejects, or
  leaves the context suspended, is error, released, never on` (old code: resolved `on`).
- On the built product (Chromium, fake devices, `getUserMedia` wrapped to hold the first
  of two requests 1.5 s and the second 0.2 s, and the other way; `.tmp/R1/keys-mic.mjs`;
  the M key pressed on, off, on): before the repair, with the second request slower, the
  switch read off, the audio state `on` and a track `live` (the blocker); after it, both
  orders end with the switch on, the state `on`, one live stream and the superseded
  stream's track `ended`. The entry point's half of the repair is T06's.
- Not shown: a never-settling `resume()` with no stop leaves the request `asking` until
  the user switches sound off (no timeout added: none was asked for, and it would be a
  new behaviour). WebKit has no microphone here; Firefox's resume path was exercised only
  by the gate's `firefox.sound-follows` (PASS).

`npm test`: 207 of 207 (audio 18). Gate: PASSED, 30 of 30 cases (12:03), including
`chromium.sound-follows`, `firefox.sound-follows`, `chromium.sound-unavailable` and
`webkit.sound-unavailable`.

## 9. Surprises and discoveries

- **Compile time grows with the chunk's size times the host's call sites.** The first
  chunk (value noise, a `led_pal` call in every branch) took 29.5 s to the third frame in
  Chromium on Direct3D 11 against 0.9 s for the fixture chunk; the fixture host inlines
  `led_color` at six sites (two in `rnd_led`, `rnd_led` in `rnd_room`, `rnd_room` reached
  three ways). Removing the noise and making one `led_pal` call brought it to 3.2 s; moving
  every time-only term into JavaScript (`uLedP`) to 1.5 to 1.8 s. A chunk with one trivial
  pattern compiles in the fixture's time (0.9 s); a branchless version and a `switch`
  version were no better (2.0 to 2.8 s). Firefox and WebKit do not cache across visits here:
  1.8 s and 1.6 s on every visit against 0.8 to 0.9 s for the fixture. **For T01 and T06:**
  the first picture (§5: under 1 s) and every first switch to a setting (one program per
  setting) pay this. Calling `led_color` at one or two sites in the renderer, not six, is
  the lever; `KHR_parallel_shader_compile` would hide it. Not measured with the real
  renderer, which T03 never sees.
- **Two pages open in one browser each pay for the other's frames.** A control of the
  fixture page against itself read +1.5 ms that way. Time one page at a time.
- **Frame times here move by 2 ms between two measurements of the same page** while the
  siblings use the GPU; differences under about 0.5 ms in the host's own `info().ms` are not
  resolvable. The bench in `dev/leds/probe.js` (smallest of several runs, chunk alone) is
  steadier.
- **Firefox's fake stream is a steady tone.** The adaptive gain treats a steady sound as
  the room's background: the level is 0.64 for a moment, then 0.05 within a second, so in
  Firefox the picture does not keep varying with the signal. **For T06's `sound-follows`
  case:** Chromium with a WAV (`--use-file-for-fake-audio-capture`) does work (level-luma
  correlation 0.98, confirmed here: the risk of architecture.md §10 is retired); Firefox can
  show the microphone on and a picture that differs from sound off, not a varying one.
  Chromium needs `--autoplay-policy=no-user-gesture-required` for the context to run without
  a click in a headless check (the product's button is a gesture). `.tmp/T03/wav.mjs` writes
  a suitable WAV; the path given to Chromium was absolute.
- **Chromium's built-in fake device is quiet but not useless:** with the adaptive gain its
  beeps reach level 0.8 to 0.9.
- **A `fract` at the end of the palette loop can round to 1.0 in float32** and pick the
  wrong pair of colours for one sample (seen as a 0.5 difference on one LED by the probe);
  `led_pal` clamps x below 1.
- **GLSL `smoothstep` with edge0 > edge1 is undefined** by the specification; the chunk
  uses `1.0 - smoothstep(a, b, x)` instead.
- For the polish list (not T03's to fix): the fixture host's dots are crescents, it has no
  bloom, and its scene's violet light tints the glass, so stills from it are dimmer and
  more violet than the product should be. Sparkle and chase are dark lamps by nature (mean
  luminance about 0.07 and 0.18 against 0.41 for rainbow); in the dark studio they light the
  floor little. Pulse swings the whole lamp's brightness (see the strobe figures): worth a
  look in the inspection.

## 10. Decision log

- **D1. Patterns as one if-chain on `uLedPattern`, each branch giving three numbers** (x on
  the palette walk, brightness, white), one `led_pal` call at the end; no noise (aurora is a
  warped field of sines). Why: compile time (Surprises) and a single palette path.
- **D2. Time reaches the shader only as wrapped phases** (`uLedP`, from `patternTerms` in
  double precision). There is no clock uniform, so nothing loses precision over a long run
  and there is no wrap to hide. (A first version sent the clock wrapped at 600 s.)
- **D3. The clock advances once per distinct `frame.time`**, by `dt * speed`, and in sound
  mode by `dt * speed * (0.5 + 1.5 level)`: loud music runs the patterns faster, speed 0
  still holds them. The beat's palette kick and the gain move with sound even at speed 0.
- **D4. Sound reaches the chunk through `uLedGain` (0.4 + 0.9 level + 0.3 beat, eased over
  60 ms), `uLedKick` (+0.08 on each beat onset, eased over 120 ms), sparkle's density in
  `uLedP.z` (0.25 + 0.5 treble) and `uLedBands`.** Every preset reacts through the gain.
  The quiet floor was 0.3 at first; with the spectrum preset a quiet room left the lamp
  nearly dark (`.tmp/T03/snd-chromium-wav-spectrum-on.png`), so it is 0.4.
- **D5. `lamp()` is the mean of the JavaScript mirror over 16 points an edge** for seven
  patterns and the expected value for chase and sparkle (smooth in time; the realised mean
  of random sparkle is not). The mirror is kept equal to the shader by `dev/leds/probe.js`.
- **D6. Audio states: `NotFoundError` and `OverconstrainedError` (no microphone) are
  `unavailable`**, with no `mediaDevices`, an insecure page and no AudioContext; `denied`
  for `NotAllowedError` and `SecurityError`; `error` for anything else and for a track that
  ends. A start abandoned by `stop()` releases its stream when it arrives.
- **D7. The adaptive gain works on the analyser's byte spectrum (already decibels): a
  floor and a peak per channel, the level its place between them over a span of at least
  0.2 - 0.17 sens, times 0.4 + 1.2 sens.** A steady sound, however loud, settles to rest;
  only change moves the LEDs. That is the plan's "a quiet room and a loud one both move
  the LEDs" and is why Firefox's steady fake tone reads near zero.
- **D8. The cost starting value (0.3 ms) is not met in the worst case measured, and is
  left as it is.** On the chunk-alone bench (every pixel of 1920x1080 calling the chunk 24
  times, which is more than a real frame: outside, the lamp covers a part of the view)
  the presets add 0.12 to 0.47 ms over the fixture chunk; sparkle is the dearest. The frame
  budget (§5, 8 ms) has room (the host draws in 1 to 3 ms here). A cheaper sparkle (no hash
  per cell) would trade its look; not done. Recorded for T01 and T07.
- **D9. The dev page's `?mic=real` and `?snd=1`** choose the real microphone and switch
  sound on at load; T00's fixture audio stays the default so the page never asks for a
  device unless told to.
- **D10. A superseded start resolves `'off'`** (review round 1, finding 6). Alternatives:
  a rejection (the entry point's failure branch would then need to tell a stale request
  from a real failure), or a new member (a request id; a contract change). `'off'` is an
  existing `AudioState`, never otherwise the answer of a start, and reads as "this
  request turned nothing on". The contract's Audio typedef is unchanged in shape; the
  meaning is in the module's header.
- **D11. A context left not running after the resume attempt is `'error'`** (finding 7),
  and the attempt is not timed out: a resume that never settles waits until a stop.

## 11. Contract change requests

None.

## 12. Outcomes and retrospective

Delivered: `leds` from `src/leds/index.js` (nine presets of `PATTERNS`, eight palettes of
`PALETTES`, hue, speed, `lamp()`) and `createAudio(options?)` from `src/audio/index.js`,
with 23 unit tests, a dev page in the fixture host and a probe page that checks the shader
against a JavaScript mirror. Acceptance (§6): `check:task` passes; the contact sheets and
sound stills were looked at (§8); the chunk compiles in three engines with no console
message; the cost was measured and is above the 0.3 ms starting value on a worst-case bench
(D8); unit tests cover the palettes, the phase, `lamp()` and the audio envelopes.

For the integrator (T06) and the renderer (T01):

- Call `leds.uniforms(settings, frame)` and `leds.lamp(settings, frame)` once each per
  frame (either order; repeating them with the same `frame.time`, as a still does, is
  safe). `frame.time` must change from frame to frame and `frame.dt` must be the frame's
  seconds: the LED clock steps on a new `frame.time` only.
- Uniforms: `uLedPattern`, `uLedPal0`..`uLedPal3`, `uLedRainbow`, `uLedHue`, `uLedP` (vec4),
  `uLedKick`, `uLedGain`, `uLedBands[16]`, `uLedCount`, `uLedMid`. `uLedGain` already carries
  sound; the renderer multiplies by the brightness setting as the contract says.
- `createAudio(options?)`: options `{ getStream, AudioContext, fftSize }`; call `start()`
  from the button's handler (a gesture), `stop()` on sound off; `frame(dt, sens)` every
  frame. It never connects to the output.
- The compile-time finding above (Surprises) is the main thing to watch.

Not verified: a real microphone, a real room, music (the operator's); Safari on Apple
hardware; the real renderer (T01's LED shapes and bloom), so neither the look against the
photographs with bloom nor the chunk's cost and compile time inside it; a phone's GPU;
the lamp's light on the real studio floor (T02); runs longer than about 10 s of animation
(the phases are wrapped in double precision, so none is expected to matter).
