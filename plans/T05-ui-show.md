---
id: T05-ui-show
title: The controls, hidden controls and the auto show
status: ready
depends_on: [T00]
owns: [src/ui/**, src/show/**, dev/ui/**, tests/unit/ui/**, tests/unit/show/**,
       plans/T05-ui-show.md]
reads: [architecture.md, AGENTS.md, plans/README.md, src/contracts.js, src/core/**, dev/fixtures/**]
updated: 2026-12-12
---

# T05: the controls and the auto show

## 1. Purpose

Everything a user touches that is not the picture. A panel to choose the solid, the LED
style, the preset, the palette and hue, speed, brightness, depth, the LED count, the
setting, auto-rotation, going inside, sound mode, the auto show and its period, full
screen, the still and the link. One switch hides all of it so that only the lamp is on
the screen. And the auto show: switched on, the lamp changes by itself.

## 2. Context and orientation

- `architecture.md` R6, R7 and their readings, R2 to R5 and R8, R9 for what the controls
  must reach; §3 idea 2 (one store). `UI`, `Show`, `SCHEMA` and the lists in
  `src/contracts.js`. Build the panel from `SCHEMA` and the lists, so that a key added
  to the contract later needs little here.
- The UI changes settings with `store.set(patch, 'ui')` and hears every change (from a
  gesture, the show, an address) through `subscribe`, so a control always shows the
  current value. The four things it cannot do itself are `actions`: `fullscreen()`,
  `still()`, `copyLink()`, `sound(on)`. The entry point reports back through
  `setFullscreen(on)`, `setMic(state)` and `notice(text)`.
- The picture is the product: the panel is a guest on it. On a phone held upright
  (412x915) the lamp must stay visible while a control is being used.
- You develop on a dev page with T00's fixture host, fixture camera and fixture audio.

## 3. Scope

Owned: `src/ui/**`, `src/show/**`, their dev page and unit tests. All markup and CSS for
the controls is created by `src/ui` inside the root element it is given (`#psv-ui`); the
shell's base styles are T00's. Non-goals: gestures on the picture (T04), full screen,
the PNG and the clipboard themselves (T06 supplies the actions).

## 4. Interfaces

Provides `createUI(root, store, actions)` and `createShow(store)`. The show writes with
source `'show'`; a change from `'ui'` or `'input'`, or `poke()`, is use and pauses it.

## 5. Plan of work

**M1. The panel and hiding it.** A panel that opens and folds, grouped so that the first
things a newcomer wants (the solid, the preset, the setting) are first; sliders with
their value shown; lists as rows of buttons or a compact select, whichever reads best at
both sizes; every control reachable by keyboard with a visible focus and an accessible
name. A row of quick buttons that stays when the panel is folded: panel, full screen,
hide controls, help. Hiding (`ui` 0): nothing of the UI is left on screen or in the tab
order, the cursor hides after a moment without movement, and a notice says how to get
the controls back ("Press H, or double-tap") and fades. Showing again: H, Escape (when
not in full screen), and the entry point's double tap. Keyboard shortcuts for the
switches and actions, listed on a help card (suggested: 1 to 5 the solids, P and
Shift+P the presets, L the LED style, B the setting, I inside, A the auto show, M the
microphone, F full screen, H hide, S the still, C copy the link, ? help); no shortcut
fires while a text field or a slider has the focus and needs the key. Proof: stills at
1280x720 and 412x915, panel open, folded and hidden; a scratch script that tabs through
every control and checks none is left reachable when hidden.

**M2. Notices, the microphone, small states.** `notice(text)` shows a short line that
fades and is announced to assistive technology. The sound control shows the state it is
given (`asking`, `on`, `denied`, `unavailable`, `error`) in words a person can act on
("The microphone was refused. Allow it in the browser's site settings and try again").
The inside control says which way it will go. The full-screen control follows
`setFullscreen`. Reduced motion (`prefers-reduced-motion`) stills the UI's own
transitions. Proof: stills of each state at both sizes.

**M3. The auto show.** `createShow(store)`: while `show` is 1, every `period` seconds it
dips the fade to dark, changes the look and the viewpoint, and brings the fade back. It
walks the solids, presets and palettes so that nothing repeats until all have been seen,
sometimes changes the LED style, sometimes goes inside for one period and comes out, and
leaves `scene`, `bright`, `sound`, `ui` and `period` alone. Use pauses it at once (the
fade returns to full) and it resumes after an idle time of about ten seconds, not in
the middle of a cut. Its order is from a seeded generator so a test can follow it.
Proof: unit tests with a fake clock (changes at the period; pause on a `'ui'` change, on
an `'input'` change and on `poke()`; resume after the idle time; no repeat before all
are seen; the keys it must leave alone are left); the dev page at a period of 5 s,
stills before and after a cut.

## 6. Validation and acceptance

- `npm run check:task -- T05` exits 0.
- The stills of M1 to M3 at both sizes, looked at and described in §8: nothing overlaps,
  nothing is cut off, the lamp is visible beside an open panel on the phone size.
- The tab-order script's output; every control has an accessible name.
- The show's unit tests, each seen to fail once.

Human checks: whether the panel is pleasant on a real phone is the operator's.

## 7. Idempotence and recovery

Dev builds go to `.tmp/T05/`.

## 8. Progress

- [ ] M1 the panel and hiding it
- [ ] M2 notices, the microphone, small states
- [ ] M3 the auto show

## 9. Surprises and discoveries

## 10. Decision log

## 11. Contract change requests

## 12. Outcomes and retrospective
