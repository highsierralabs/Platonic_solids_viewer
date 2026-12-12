---
id: T05-ui-show
title: The controls, hidden controls and the auto show
status: done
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

Started 2026-12-12 07:58 (clock); acceptance run finished 08:17.

- [x] M1 the panel and hiding it
- [x] M2 notices, the microphone, small states
- [x] M3 the auto show

Files: `src/show/index.js`; `src/ui/index.js` (the DOM), `src/ui/keys.js` (the key map,
pure), `src/ui/format.js` (words and numbers, pure), `src/ui/style.js` (the stylesheet as
text); `dev/ui/panel.js` (the dev entry: src/ui and src/show over the fixture host);
`tests/unit/show/show.test.mjs` (16 tests), `tests/unit/ui/ui.test.mjs` (12 tests).
Scratch (ignored): `.tmp/T05/drive.mjs` (the browser driver), `.tmp/T05/touch.mjs`,
`.tmp/T05/mutate.mjs` and `mutate-ui.sh` (the planted faults), stills in `.tmp/T05/shots/`.

Repairs to the same behaviour: none needed a second try. The driver's own tab walk was
corrected twice for engine habits (below, Surprises), which are faults of the scratch
script, not of the product.

### Evidence (from runs made in this task)

- `npm run check:task -- T05`: files PASS (8), imports PASS, bundle PASS (6 files), tests
  PASS (28 tests, 28 passed); "check:task T05-ui-show: PASSED", exit 0.
- Each unit test seen failing once. Show: 12 of 16 failed against a stub that never
  changes anything; the other 4 (off by default, use keeps it paused, switched off
  mid-dip, a bad dt) failed on planted faults (show always running; use not pausing;
  dt unguarded; "show off" ignored), each restored after. UI: 12 planted faults, one per
  test, each failed exactly its test (digit map, Shift+P direction, the inside toggle, an
  action name, repeat not ignored, a shortcut missing from the help card, SELECT not
  owning its keys, the arrow guard, cycle from an unknown id, hue not wrapping, the
  period step, the refused-microphone words).
- `node .tmp/T05/drive.mjs <engine>` on `.tmp/T05/panel.html` (address `r=0&v=0`), 71
  checks an engine: **Chromium 71/71, Firefox 71/71, WebKit 71/71** (final runs after the
  last change). Per size (1280x720 and 412x915): panel starts open on the desktop and
  folded on the phone; the phone sheet's top is at 575.6 of 915 px; Tab reaches all 29
  controls in order (quick buttons, then Lamp, LEDs, View, Sound, Auto show, Keep it),
  each with an accessible name and a solid 2 px focus ring; ArrowRight on the hue slider
  moved it by 0.01 and 0 arrow events reached a document listener, while an arrow on a
  button did reach it; shortcuts 2, P, L, B, Shift+P, 1, B, B, L, 4 gave the expected
  settings and the chips followed; Ctrl+C did nothing of ours; the full-screen control
  read "Exit full screen" after setFullscreen(true); the inside control read "Come out of
  the lamp" with inside 1; each microphone state gave its text; fold; ? opened the help
  card with focus on Close and Escape closed it; Hide left only the canvas under all 121
  points of an 11x11 grid, nothing of the UI laid out but the notice, focus on the canvas,
  Tab reaching nothing of the UI, the notice "Controls hidden. Press H or Esc, or
  double-click the picture, to bring them back.", the cursor hidden after 2.3 s at rest
  (computed cursor "none" on the canvas) and back on a move, the notice faded to opacity 0
  and empty by 6.5 s; H showed, H hid, Escape showed, a double click on the picture
  showed; the fixture audio set to refuse gave the status "The microphone was refused.
  Allow it in the browser's site settings and try again.", the notice, sound back to 0
  and the switch unchecked; no console error. The show at period 5 s: changed by itself
  at 5.009 s (Chromium; dodeca/rainbow/neon to icosa/duo/ember), the fade's minimum 0.000,
  scene, brightness and period untouched; after a mouse drag the next change came 15.09 s
  later (idle 10 + period 5). Reduced motion: transition durations 0s.
- `node .tmp/T05/touch.mjs` (Chromium, isMobile, touch): pointer coarse, taps open the
  panel and choose the cube, Hide gives "Controls hidden. Double-tap the picture to bring
  them back."; PASS.

### Stills looked at (`.tmp/T05/shots/`)

- Panel open, 1280x720 (Chromium, Firefox): panel 272 px wide at the right, top 52 px,
  scrolls; the lamp (x about 380 to 905) is clear of it. Chips, selects with a drawn
  chevron, sliders with a cyan fill and a glowing thumb; all text legible.
- Panel open, 412x915 (Chromium, WebKit, also scrolled to the end): a bottom sheet 36% of
  the height; the lamp from y about 330 to 610 stays in view, its lowest 35 px and its
  reflection under the sheet. Sliders in two columns, a lone slider full width.
- Folded, both sizes: only the four quick buttons, top right.
- Hidden, both sizes: just after hiding the notice is fading in (desktop: bottom centre,
  over the reflection; phone: top centre, over black); faded: the picture alone (WebKit
  412x915 looked at: nothing but the lamp).
- Help card, both sizes: centred, gestures then keys with key caps, the note that nothing
  is recorded; fits at 412 px with wrapping.
- Microphone denied (1280x720) and unavailable (412x915): the status in a warm red under
  the switch, the notice at the same time. On (Firefox 1280x720): switch lit, status green.
- Full screen (stub) on the phone: "Exit full screen" lit, the notice under the bar.
- Inside, 412x915: the panel over a bright busy picture stays readable (0.8 opaque).
- The show (Chromium): before (dodecahedron), the rise after the cut (dimmed), after
  (icosahedron, dots, inside, a new palette): the cut went inside on its first change.
- Touch, 412x915: the cube with the double-tap notice at the top.

Faults seen and fixed: the notice faded in too slowly to read in a still taken 120 ms
after hiding (fade-in now 0.15 s, fade-out 0.6 s); the chevron's rotation made odd
shapes in stills taken mid-transition (no transition now); a lone slider took half the
phone sheet (now full width); "Show period (s)" repeated the unit its value shows (a unit
in parentheses is dropped from a slider's label).

- 2026-12-12, after the public release, at the operator's word (plan T10): `src/ui/`: the Auto-rotate switch in the View group, key R, "Still" at speed 0; the show test checks the show leaves the switch alone.

## 9. Surprises and discoveries

- **Firefox makes the scrolling panel itself a tab stop** (a scroll container with
  overflow is focusable there). It has a name ("Lamp controls") and the focus ring; not a
  fault, but a tab-order check must allow it.
- **WebKit does not focus a button on click.** After a click on Hide the focus was on the
  body, so "focus goes to the picture" first failed in WebKit only. Hiding now sends the
  focus to the canvas when it is in the controls or on the body.
- **Firefox continues Tab from an element that was just blurred**, not from the top: a
  tab walk must start by focusing the element before the controls (the canvas).
- **Stills taken right after a click catch CSS transitions mid-way.** Keep transitions
  short and on opacity or colour only.
- **On the phone size the open sheet covers the lamp's lowest 35 px** with the fixture
  camera (lamp centre about y 470). With the real camera the lamp may sit elsewhere; T07
  should look at 412x915 with the panel open.
- **Show and camera:** the show writes yaw, pitch, dist and inside at the darkest point of
  the dip. A camera that eases toward new values (T04) would make the view travel after
  the fade comes back. T06 may want `camera.snap` on a change with source 'show' (an
  integration choice, not made here).

## 10. Decision log

- **D1 Lists:** the solid, LED style and setting are rows of buttons (`aria-pressed`);
  the preset and palette (9 and 8 entries) are a styled select. At 412 px chips for all
  27 entries would have filled the sheet.
- **D2 The panel starts open at 700 px of width and more, folded below.** On a phone the
  first thing seen is the lamp.
- **D3 What is "use" for the show:** a store change from 'ui' or 'input' that touches any
  key but `show`, `period` and `ui`, or `poke()`. Switching the show on, setting its
  period or hiding the controls to make a display piece must not pause it. Changes from
  'link' and 'main' are not use.
- **D4 Timing:** the look changes exactly every `period` seconds, at the bottom of a dip
  that takes 0.8 s down and 0.8 s back (smoothstep); the first change is one period after
  switching on or resuming. Paused, the fade is 1 at once and the cut is abandoned
  (nothing changes); after 10 s without use a whole period starts again. A period
  shortened mid-wait starts the dip from full, never a jump to dark.
- **D5 What a change writes:** solid, preset and palette from shuffled bags (no repeat
  until all are seen, never the same twice in a row, the first against the starting
  look); the sound preset only while sound mode is on; hue 0 six times in ten, else a
  random shift; the other LED style three times in ten; inside two times in ten, and then
  out at the next change; yaw anywhere, pitch 0.05 to 0.55 outside (-0.3 to 0.5 inside),
  distance 2.8 to 4.4. Never: scene, bright, sound, sens, ui, period, show, speed, depth,
  leds, spin.
- **D6 Keyboard:** the suggested map, plus Shift+B for the setting before. No shortcut
  with Ctrl, Meta or Alt, or on a held key's repeat. Shortcuts are skipped while a text
  field, text area, select or editable element has the focus; a slider does not block
  them (it needs only keys no shortcut uses). A focused slider or select stops its arrow,
  Home, End and Page keys at `#psv-ui`, so they do not reach a document listener.
- **D7 Notices** for a keyboard change are shown only when its control is not on the
  screen (panel folded or controls hidden), and always for the auto show (it says the
  period and that use pauses it). `setMic` gives a notice for denied, unavailable and
  error, so a refusal is said even with the panel folded (R3: "the page says so").
- **D8 The cursor** hides after 2 s at rest only while the controls are hidden, by a
  class `psv-nocursor` on the page's root element (the one rule outside `#psv-ui`); it
  overrides any cursor the canvas sets.
- **D9 No backdrop blur** behind the panel: it would be recomputed every frame over an
  animated canvas, a cost on a phone. An 0.8-opaque dark glass instead.

## 11. Contract change requests

None. `createShow(store, options?)` takes an optional second argument (`seed`, `idle`,
`fade`) and returns a `dispose()` beyond the contract's `step` and `poke`; both are
additive and nothing needs them.

## 12. Outcomes and retrospective

Done: both modules as the contract types them, the three milestones, the acceptance list
of §6 (check:task exit 0; stills at both sizes looked at, §8; the tab-order run and names;
each unit test seen failing). For the integrator (T06):

- **Wire:** `const fade = show.step(dt)` each frame before the draw, into `frame.fade`.
  `show.poke()` from the input module's `onActivity` and on `pointerdown` inside `#psv-ui`
  (folding the panel or opening help changes no setting). Do not poke on every document
  `keydown`: a shortcut that changes a setting already pauses the show through the store,
  and a poke after the A key would pause the show it just switched on.
- **The double tap** brings the controls back with `store.set({ ui: 1 }, any source)`;
  the UI follows the store.
- **Do not set `root.hidden`** except for the no-WebGL2 case: hiding is the UI's (the
  `hidden` attribute on `#psv-bar`, `#psv-panel`, `#psv-help`; `#psv-notice` stays, empty
  and transparent when idle, with no pointer events). `#psv-ui` carries
  `data-psv-ui="shown"|"hidden"`.
- **Ids for checks:** `#psv-bar`, `#psv-b-panel` (fold, `aria-expanded`), `#psv-b-full`
  (`aria-pressed`, text "Full screen"/"Exit full screen"), `#psv-b-hide`, `#psv-b-help`;
  `#psv-panel`; `#psv-c-<key>` for every control (chips `#psv-c-<key>-<id>`), switches
  `#psv-c-sound` and `#psv-c-show` (`role=switch`, `aria-checked`), `#psv-c-inside`;
  `#psv-a-still`, `#psv-a-link`; `#psv-mic-status` (`data-state`); `#psv-help`,
  `#psv-help-close`; `#psv-notice` (`role=status`).
- **Keys (document `keydown`, bubble phase):** 1 to 5 the solids, P and Shift+P the
  presets, L the LED style, B and Shift+B the setting, I inside, A the auto show, H hide,
  M `actions.sound(!sound)`, F `actions.fullscreen()`, S `actions.still()`, C
  `actions.copyLink()`, ? the help card, Escape (closes help, else shows hidden
  controls). If T04 listens for arrows in the capture phase or on `window`, the slider
  guard does not hold: T04 should listen in the bubble phase or ignore keys whose target
  is inside `#psv-ui`.
- **Not verified:** a real full screen, still, clipboard or microphone (all stubs or the
  fixture here); the real camera, input and renderer; a real phone (the touch run is
  Chromium's emulation); a screen reader (the names and live regions were read from the
  DOM, not heard); the show over a long unattended run (the longest run here was about
  25 s, with two changes).
