# Third-party notices

## The release file

`docs/release/platonic-solids-viewer.html` ships nothing from a third party: no library, no
font, no image, no stylesheet and no other file. It is the page shell `src/shell.html` with one
inline script, which is the bundle of `src/main.js` and the files under `src/` that it imports.
All of that was written for this build. The geometry of the five solids is public mathematics,
and the build's rules (`AGENTS.md`) forbid copying code from a web page, a shader site or a
product. This is known from three things:

- **The import rule.** The gate's `imports` member refuses any import in `src/` that is not a
  relative, static import of a file inside `src/`: no package, no dynamic `import()`. The
  bundler's only entry is `src/main.js` (`scripts/build.mjs`), so nothing else can enter the
  script.
- **The build's inputs.** `scripts/build.mjs` reads two things: `src/shell.html` and the entry
  and what it imports. The shell loads nothing (its icon is the empty `data:,` address, its
  text uses the system font stack).
- **The gate's `one-file` case**, run on the built file. It reads the file's text: exactly one
  script element, inline; no `src`, no `href` but a `data:` address and the blob address the
  saved picture goes through, no `url()` but `data:`, no `@import`, `fetch`, `XMLHttpRequest`,
  `import()`, `Worker`, `WebSocket`, `EventSource`, `sendBeacon` or `http`/`https` address.
  Then it opens the file from disk in Chromium, Firefox and WebKit and checks that it asks for
  nothing but itself (and, in Chromium, that a local server is asked for the page alone). A
  case checks what it tests: it shows that nothing is fetched and that no loading code is
  present, not by itself that no third-party text was ever pasted in; the import rule and the
  rule against copying cover that.

The two photographs of real lamps that the look was compared with are not in this repository.

## The development tools

Two tools are used to build and check the page. Neither is part of the release file, neither is
committed (`node_modules/` is not tracked), and neither is distributed with the product. They
are pinned in `package.json` and `package-lock.json`. The version and the licence below were
read from each installed package's own `package.json` and licence file.

| Tool | Version | Licence | Holder as the package states it | Used for |
|---|---|---|---|---|
| esbuild | 0.28.2 | MIT (`license` field of its `package.json`; text in its `LICENSE.md`) | "Copyright (c) 2020 Evan Wallace" (first lines of `LICENSE.md`) | `scripts/build.mjs`, as a library: bundles and minifies `src/` into the one script |
| Playwright | 1.64.1 | Apache-2.0 (`license` field of its `package.json`; text in its `LICENSE`) | Microsoft Corporation (`author` field; first line of its `NOTICE`) | `scripts/verify.mjs`, `scripts/shot.mjs`: drives the browsers for the gate's cases |

Each is installed with what it needs:

- **`@esbuild/win32-x64` 0.28.2**, esbuild's binary for this machine, MIT per its
  `package.json` (the package has no licence file of its own). The lockfile lists esbuild's
  binaries for 25 other platforms, all 0.28.2 and MIT, as optional; none is installed here.
- **`playwright-core` 1.64.1**, Playwright's engine and its only dependency, Apache-2.0, with
  the same `LICENSE` and `NOTICE` as Playwright. Playwright's own `NOTICE` says it "contains
  code derived from the Puppeteer project", available under the Apache 2.0 licence, and its
  package carries a `ThirdPartyNotices.txt`: it says Playwright bundles third-party software
  inside files under its `lib/`, with a licence file beside each bundle. That software is
  Playwright's own and is likewise not distributed with the product.

The browsers the gate drives (Chromium, Firefox, WebKit) are separate programs in Playwright's
own cache outside this repository. They are used, not shipped, and their licences were not
read for this file.

This file says nothing about the licence of the build itself. No licence has been chosen for
this repository yet.
