---
id: T10-rotate-and-stand
title: Auto-rotation opt-in; the studio's legs hidden from below
status: done
depends_on: [T09]
owns: [plans/T10-rotate-and-stand.md]
reads: [architecture.md, AGENTS.md, src/**, tests/**]
updated: 2026-12-12
---

# T10: auto-rotation opt-in, and the legs from below

## 1. Purpose

Two changes the operator asked for after the public release, on 2026-12-12: "The
auto-rotation needs to be opt in. The default should be off with a switch to enable it like
the sound reactive mode. In Dark Studio when you view the lamp from below the base
disappears as it obscures the view. The legs remain in view though. They should behave the
same as the base."

## 3. Scope

This plan owns only itself. The edits are in other plans' paths, each recorded here and
in that plan's Progress: T00 (`src/contracts.js`, `tests/unit/core/contracts.test.mjs`),
T02 (`src/scenes/studio.js`), T04 (`src/camera/index.js`, `tests/unit/camera/camera.test.mjs`),
T05 (`src/ui/index.js`, `src/ui/keys.js`, `src/ui/format.js`, `tests/unit/ui/ui.test.mjs`,
`tests/unit/show/show.test.mjs`), T06 (`src/main.js`, `tests/unit/main/main.test.mjs`,
`tests/browser/cases/link-roundtrip.case.mjs`), T08 (`README.md`, the release file), T09
(`docs/BUILD.md`). Not done without the operator's word: the commit, the push (which
republishes the site), and the release tag.

## 5. Plan of work

**M1. Auto-rotate opt-in.** A switch `turn` in the schema (kind switch, default 0, address
key `o`, label "Auto-rotate"), placed in the panel's View group above the speed slider,
which is now labelled "Rotation speed" and reads "Still" at 0. The camera turns at
`turn ? spin : 0`. Switching it off folds the angle reached into the stored yaw, as setting
the speed to 0 already did (D-16). Key R toggles it, with a notice; the help card lists it.
The auto show leaves it alone, as it leaves the speed.

**M2. The legs from below.** In the studio's `scn_hit` the legs and the hub are skipped when
the ray starts below the table, as the base ring is; the branch that darkened them seen
from below is gone with them. The ring's dark band in the background is unchanged.

**M3. Records and release.** The README's keys and features, the address keys in
`docs/BUILD.md`, `AGENTS.md`, D-20 and D-21 in `architecture.md`; the gate; the release
file copied when the operator agrees to release it.

## 6. Validation and acceptance

- `npm test`: the new camera test (with the switch off, the view holds at speed 1; on, it
  turns) and the new key test fail on copies with each change undone, and pass.
- `npm run gate` passes; `link-roundtrip` now switches the turn on by its address and off
  by the switch.
- Stills of four solids from below the studio table: no leg or hub across the lamp.
- A still of the panel at the default address: the switch is there and off.

## 8. Progress

- [x] 2026-12-12 M1 and M2. 208 unit tests pass (207 before; one added). The camera test and
  the key test were each seen to fail on a copy with its change undone
  (`.tmp/RUN/fault-turn.mjs`, scratch). Six camera tests and one entry-point test that
  expected the lamp to turn by default were given the switch (`turn: 1`, `o=1`); the
  formatted value of a zero speed reads "Still" (was "Off"). The built file is 104,294
  bytes. Stills from below the table at pitches -0.6 to -1.1 for the tetrahedron, cube,
  octahedron and icosahedron (`.tmp/RUN/below-*.png`, scratch): the lamp, and under it the
  base's dark band; no leg or hub. The panel at the default address: "Auto-rotate" off
  above "Rotation speed 0.25".
- [x] 2026-12-12 M3, up to the operator's word. `link-roundtrip` passes on the product; on a copy whose camera never folds the angle it fails (gaze 0.252 rad, 26% of cells), as before. On a copy with only the switch's own fold removed it still passes: the address writer folds on its own whenever it writes (D-16), so that fold is a second path, not a gap. README, `docs/BUILD.md`, `AGENTS.md`, D-20, D-21 written. The release file copied from the build (104,294 bytes, sha256 7f08318c...1344f3; `npm run release:check` passes) and `docs/screenshots/controls.jpg` taken again from it, showing the switch. Gate: pass, 130 s.
- [x] 2026-12-12 15:09 to 15:12, on the operator's word ("Yes."): committed by owning plan (47a6543 to e49610d), the gate passed over the committed tree (130 s) and the release check, tagged `platonic-solids-viewer-v1.1.0`, pushed; Pages run 49038684143 succeeded; at 15:12 the site answered with 104,294 bytes whose sha256 is the release file's (7f08318c...1344f3).

## 10. Decision log

| Decision | Why |
|---|---|
| A new switch beside the existing speed, not a speed defaulting to 0 | The operator asked for a switch like sound mode's; the speed and its direction stay settable |
| Address key `o` for the switch; `r` keeps the speed | A link made before still opens, as the lamp at rest |
| Key R | Free, and the first letter of what it does, as M and A are |

## 12. Outcomes and retrospective

Both changes are live in 1.1.0. Not verified: a real touch screen; no Codex review of this change (offered to the operator, not asked for).
