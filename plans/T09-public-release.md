---
id: T09-public-release
title: Public release - licence, showcase README, pictures, the site
status: done
depends_on: [T08]
owns: [LICENSE, docs/BUILD.md, docs/screenshots/**, .github/**, plans/T09-public-release.md]
reads: [architecture.md, AGENTS.md, README.md, docs/RUN_LOG.md, docs/release/**]
updated: 2026-12-12
---

# T09: public release

## 1. Purpose

A visitor to the repository sees what the viewer is, can open it in one click, and can use
it under a licence. The operator asked for this after the release, on 2026-12-12: "Let's
prep the repo for Public release. The readme reads like a install page and build log rather
than a showcase of the app. Add a GitHub.io link to the app. MIT license. Move the minutiae
of the build to a separate document. It needs some screen shots of the app and a gif of the
dodechedron with the space background with the how to use/navigate instructions. Have the
gif feature the Synthwave, Rainbow, ice, and ember palettes, 15s on each before shifting the
leds to the next palette. Hide the controls so the screen is clean in the gif." And, while
the work was under way: "Cut a 30s version if the file size ends up being too big".

## 3. Scope

Owned: `LICENSE`, `docs/BUILD.md`, `docs/screenshots/**`, `.github/**`. The README and the
notices stay T08's and are changed under its plan; `package.json` is T00's (one line: the
licence field); `AGENTS.md`, `architecture.md`, the profile and the run log are RUN's. The
product (`src/`, the release file) does not change: the site serves v1.0.0 as released.

Not done without the operator's word, each on its own: the commit, the push, making the
repository public, and switching GitHub Pages on.

## 5. Plan of work

**M1. Pictures.** Stills and one animation, taken from the release file in Chromium on the
GPU by a scratch script (`.tmp/RUN/media.mjs`, not tracked): eight views at 1280x720 and one
at a phone's size as JPEG; the dodecahedron in outer space with the controls hidden and a
slow turn, 7.5 s on each of the Synthwave, Rainbow, Ice and Ember palettes, as a GIF.

**M2. Documents.** `LICENSE` (MIT). `docs/BUILD.md`: the stack and commands, what was
checked and what was not, the known limits and the page address in full, moved from the
README unchanged. A new `README.md`: what it is, a link to the site, pictures, what it does,
how to use it with the animation, sharing, the microphone, a short "good to know", and the
licence. `.github/workflows/pages.yml`: copies the committed release file to the site and
rebuilds nothing; deploys only while the repository is public.

**M3. Going public** (the operator's word needed): commit, push, visibility, Pages; then the
site is opened and checked, and the profile and `AGENTS.md` say what is then true.

## 6. Validation and acceptance

- `npm run gate` passes with the new files in place (every file has one owner).
- `npm run release:check` passes: the release file is untouched.
- Every picture was looked at; the animation's length, size and palettes were read back.
- After M3: the site's address answers with the release file's bytes.

## 8. Progress

- [x] 2026-12-12 M1. Nine stills in `docs/screenshots/` (83 to 435 kB each). The animation:
  a 60 s take (15 s a palette) came to 31 to 40 MB as first encoded and 16.6 MB at 400x300,
  8 frames a second and 128 colours, because the whole star field moves as the view turns;
  too big for a README. On the operator's word a 30 s take was made (7.5 s a palette, taken
  again so the turn is continuous, auto-rotate at 0.1): `dodecahedron-palettes.gif`, 440x330,
  8 frames a second, 240 frames, 30.0 s, 10,196,055 bytes. One frame from each palette was
  read back: the four palettes are there and no control is on the screen. The 60 s file is
  in ignored scratch (`.tmp/RUN/out-g.gif`), not in the tree.
- [x] 2026-12-12 M2. `LICENSE`, `docs/BUILD.md` (160 lines), `README.md` (113 lines),
  `.github/workflows/pages.yml` (the same pinned actions as the operator's
  `Synthwave_City_64k`), the licence line in the notices and in `package.json`.
- [x] 2026-12-12 M3. On the operator's word ("go ahead with the commit and push. Make the repository public and switch GitHub pages on."): committed as a671bc2, ef71b7b, c5d05cb and 83f1f77, tagged `platonic-solids-viewer-design-2`, pushed at 14:31; the repository made public at 14:32; Pages switched on with the workflow as its source; the workflow run by hand (run 49034860919: build and deploy succeeded). At 14:33 https://highsierralabs.github.io/Platonic_solids_viewer/ answered 200 with 104,007 bytes whose sha256 is the release file's (56fab236...46abdb); the same file answers under its own name; the animation answers from the repository.

- 2026-12-12, after the public release, at the operator's word (plan T10): `docs/BUILD.md`: the address key `o`.

## 9. Surprises and discoveries

- A minute of this picture does not fit a GIF of README size at a useful resolution: every
  pixel changes when the view turns over a star field. Slowing the turn from 0.25 to 0.1 and
  a light denoise before the palette helped; dithering made it larger.
- The palette was changed for the take through the hidden panel's own control (a `change`
  event on `#psv-c-palette`), not through the address: an address change snaps the view.

## 10. Decision log

| Decision | Why |
|---|---|
| The animation sits in "How to use it", above the instructions; a still opens the page | The operator asked for the animation with the instructions; a 10 MB picture at the very top would delay everything under it |
| JPEG for the stills | They are photographs of light; PNG was four to ten times the size |
| The site serves the committed release file; nothing is rebuilt there | The file on the site is then the file that was gated, as on the operator's other single-file builds |
| The detail moved to `docs/BUILD.md` is the README's own text, not rewritten | It was checked against the tree at the release |

## 12. Outcomes and retrospective

The repository is public under MIT, the README shows the viewer and links to the site, and the site serves the gated release file byte for byte. Not verified: how the README and its 10 MB animation render on github.com (only that the files answer); GitHub had not yet shown the licence in the repository's details a minute after the change. Not done, and not asked for: branch protection on `main`, and the site's address in the repository's "website" field.
