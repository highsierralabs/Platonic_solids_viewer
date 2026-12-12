---
id: T03-leds-sound
title: The LED show - presets, palettes and the microphone
status: ready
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

- [ ] M1 the chunk and the first three patterns
- [ ] M2 the rest of the presets
- [ ] M3 sound

## 9. Surprises and discoveries

## 10. Decision log

## 11. Contract change requests

## 12. Outcomes and retrospective
