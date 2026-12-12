---
id: T01-renderer
title: The renderer - traced mirror room, LED shapes, bloom, the still
status: draft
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

- [ ] M1 the trace, moving
- [ ] M2 glow and tone
- [ ] M3 scaling, the still, robustness

## 9. Surprises and discoveries

## 10. Decision log

## 11. Contract change requests

## 12. Outcomes and retrospective
