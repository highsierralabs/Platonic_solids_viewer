---
owns: [architecture.md, AGENTS.md, CLAUDE.md, docs/GOVERNANCE.md, docs/RUN_LOG.md,
       .gitattributes, .gitignore, .githooks/**, plans/README.md,
       .gcg/contract.json, .gcg/open-items.json, docs/verification/**]
---

# Plans

One plan per task of `architecture.md` §8. The frontmatter above lists the paths that
belong to the run itself (RUN): only the orchestrator edits and commits them, with
`RUN: ` subjects. Status is not repeated here: it lives in each plan's frontmatter
(`node scripts/plans-check.mjs` prints it).

| Plan | Delivers | Needs |
|---|---|---|
| [T00-foundation](T00-foundation.md) | The pinned stack, the contracts, the shared core, the tooling (build, gate, per-task check, browser driver) and a fixture host in which every later task can see its own part | |
| [T01-renderer](T01-renderer.md) | The real renderer: the traced mirror room, frame and glass, LED shapes, bloom, resolution scaling, the still | T00 |
| [T02-scenes](T02-scenes.md) | The three settings: studio, void, space | T00 |
| [T03-leds-sound](T03-leds-sound.md) | The nine presets, the palettes, and the microphone that drives them | T00 |
| [T04-camera-input](T04-camera-input.md) | The view: turning, zooming, the way in and out, auto-rotation; mouse, touch and keys on the picture | T00 |
| [T05-ui-show](T05-ui-show.md) | The control panel, hidden controls, notices and help; the auto show | T00 |
| [T06-integration](T06-integration.md) | The entry point that wires the real modules, full screen, the still, the page address; the browser cases and the planted faults | T00 to T05 |
| [T07-polish](T07-polish.md) | The product as a person meets it: one pass over every state at two sizes, from a list kept since the first picture | T06 |
| [T08-release](T08-release.md) | The release file, the README, the third-party notices | T07 |
| [T09-public-release](T09-public-release.md) | After the release, at the operator's word: the MIT licence, a showcase README with pictures, the build detail in its own document, the site on GitHub Pages | T08 |
| [T10-rotate-and-stand](T10-rotate-and-stand.md) | At the operator's word: auto-rotation off by default with a switch; the studio's legs hidden from below, as the base is | T09 |

Order: `T00 -> T01, T02, T03, T04, T05 (in parallel) -> T06 -> stranger's pass -> T07 ->
review round and repairs -> T08 -> closeout`.

## The working loop of T01 to T05

Shared by the five parallel tasks, so it is said once here:

1. Write a dev entry under `dev/<your module>/` that mounts your module in T00's fixture
   host (`dev/fixtures/`), with fixtures standing in for every sibling.
2. Build it into your scratch: `node scripts/build.mjs --entry dev/<module>/<name>.js --out .tmp/<task id>/`.
3. Look at it: `node scripts/shot.mjs --file .tmp/<task id>/<name>.html --out .tmp/<task id>/<what>.png`,
   at 1280x720 and at 412x915, and read the picture. For motion, take several stills in
   a row or drive the page from a scratch script built on `tests/browser/lib/`.
4. `npm run check:task -- <task id>` before you report.

The fixture host is slow to look good and quick to show a mistake: it is there so that a
scene, a pattern, a camera or a panel can be seen without any sibling's code.
