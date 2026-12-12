# Run log: Platonic Solids Viewer

The record of how this build was run: what was asked for, what was agreed, what changed,
and what went wrong along the way. Written only by the orchestrating agent, at the time
each thing happens. Times are read from the clock when the thing happens, never
estimated ahead: a time is written after its event, from the clock or from the event's own
record (a file's time, a commit's), and a row for something still to come stays empty.
The design is in [architecture.md](../architecture.md); the work is in
[plans/](../plans/README.md).

This build is run by the `go-claude-go` skill's procedure. The operator gave the brief as
a plain message in the skill's terms ("Full mode. Use the evidence harness.", "Folder:"),
not through the slash command; the orchestrator read the skill's files and the local
notes and follows them. An agent picking the run up reads that skill first, then this
file.

## Kickoff

| | |
|---|---|
| Started | 2026-12-12 07:07 (PST) |
| Mode | Full, named by the brief ("Full mode.") |
| Main session model | Claude Fable 5.2 (`claude-fable-5-2`), orchestrator only: it writes the design, briefs, checks reports, commits and closes out, and is never a subagent |
| Subagent models | Every Agent call names its model: Opus for planning, building and anything that needs judgment; Sonnet for well-specified routine work and the stranger's pass; Haiku for mechanical lookups. No forks. (The brief: "none runs on Fable: name opus, sonnet or haiku for each, and start no forks.") |
| Review count | One round on the product and one confirmation of its repairs, with one more repair and its confirmation held in reserve for a blocker; every request counted. Reviewer: Codex, model `gpt-6.2-astra` (probe at 07:08 answered with `model: gpt-6.2-astra` in its header) |
| Ceiling | None named (full mode) |
| Usage at start | Weekly meter 14%, read at 07:08 from the statusline cache (written 07:05) and from this session's own usage file, which agree. Session cost so far 2.07 USD from the same file |
| Meter | The session cost covers the main session; whether it counts subagents is not known. The reviewer runs on a separate subscription and is not on this meter. No ceiling rests on either figure |
| Delivery | Private remote `https://github.com/highsierralabs/Platonic_solids_viewer`, created empty and private, first push after the design approval, then at milestones and the release (the brief: "Set up a private remote repo with the highsierralabs github.") |
| Evidence harness | Yes, asked for by the brief. Runner `gcg-evidence 0.4.0`, observe mode |

**The brief, word for word** (two photographs came with it: a dodecahedron infinity lamp
with diffused strips in blue, violet and cyan on a stand, and a cube "hypercube" with
discrete rainbow LED dots; they are product photographs and are kept out of the tracked
tree, in the ignored `.tmp/ref/`):

> Build a Platonic solids viewer that works like the mirror cubes (also called a led
> hypercubes) that are sold where the sides are made of one way glass with led strips
> inside that create the illusion of a great depth inside of the Platonic solid. I've
> included two sample images.
>
> One HTML file, with a full screen and hidden controls options.
>
> Put it in its own new git repository under this workspace's git governance baseline
> (Git_Governance/BASELINE.md, set up with Git_Governance/tools/adopt.sh). Set up a
> private remote repo with the highsierralabs github.
>
> If you use subagents, none runs on Fable: name opus, sonnet or haiku for each, and
> start no forks.
>
> Full mode. Use the evidence harness.
>
> Folder: Platonic_solids_viewer

**Opening questions.** One call of three questions, asked at 07:09 and answered by 07:11.
The delivery and size questions were not asked: the brief settled both.

1. "Platonic Solids Viewer (folder Platonic_solids_viewer, slug platonic-solids-viewer,
   unless you say otherwise): all five solids as infinity-mirror lamps, the mirrors
   traced per pixel in a WebGL2 shader, with LED style switchable between discrete dots
   (your cube photo) and diffused strips (your dodecahedron photo). What should the LEDs
   do?"
   - Animated presets (Recommended): a list of patterns (rainbow chase, colour cycle,
     pulse, sparkle, two-tone, single colour) with speed, brightness and colour
     controls. No permissions needed; everything checkable here.
   - Presets + sound-reactive: the same presets plus a microphone mode where the LEDs
     follow sound, as the sold cubes do. Asks for mic permission in the browser; I can
     only check it crudely here (a synthetic tone), your ear and room are the real test.
   - Static colours only: colour schemes with no animation beyond the solid turning.
   - **Answer: "Presets + sound-reactive"**
2. "Platonic Solids Viewer: what surrounds the solid?"
   - Dark studio (Recommended): like your photos: the solid on a slim stand over a dark
     glossy surface that picks up its glow, with soft out-of-focus coloured lights
     behind. Drawn in the same shader, no image files.
   - Black void: the solid alone on pure black, nothing else drawn.
   - Both, switchable: studio by default with a control that switches to the black void.
   - **Answer (typed): "Option 3, but also an  an outerspace scene (stars, nebula) in
     addition to the black scene"**
3. "Platonic Solids Viewer: which extras belong in the first release? Anything not picked
   is a non-goal for this build." (multiple choice)
   - Go inside the solid: the camera can pass through the glass and look around from
     inside the mirror room, where the lattice surrounds you.
   - Auto show: left alone (or switched on), it cycles through solids and patterns by
     itself: with full screen and hidden controls it becomes a display piece.
   - Save a still (PNG): a button and key that saves the current picture as a PNG file.
   - Share link: the current solid, pattern and settings are kept in the page address,
     so a look can be bookmarked or sent.
   - **Answer: "Go inside the solid,Auto show,Save a still (PNG),Share link"** (all four)

The name was not changed: Platonic Solids Viewer, folder `Platonic_solids_viewer`, slug
`platonic-solids-viewer`.

## Design approval

| Design | Tag | Approved | The operator's words |
|---|---|---|---|
| 1 | `platonic-solids-viewer-design-1` | 2026-12-12 07:31 | "Approve and build" |

Changes the operator asked for before approving: none.

## Clock

One line at each unit boundary (a milestone, a round sent or returned, a batch of
repairs), from the clock: the time, the active minutes used so far, the usage figure if
readable. Active time is the clock since the start less the time the whole run stood
idle in the waits below. No ceiling is named, so the active minutes are a record, not a
limit.

- 07:07, started; local notes, skill files and neighbours read; reviewer probe ok
- 07:11, opening questions answered; repository created and the baseline adopted
- 07:18, stack pinned (esbuild 0.28.2, Playwright 1.64.1); the prototype of the traced
  mirror room and the fake-microphone probe run and looked at (`architecture.md` §2)
- 07:28, design 1 on disk: `architecture.md`, `AGENTS.md`, nine plans; `plans-check
  --unowned` passes; put to the operator. About 19 active minutes. Weekly meter not
  re-read
- 07:31, design 1 approved; private remote created and the design pushed
- 07:33, T00 (foundation) started: one Opus executor, alone, asked to report within about 90 minutes
- 07:54, T00 reported done (its clock: 07:32 to 07:54). The orchestrator ran the unit tests (59 pass), the gate (passes, in fixture mode: there is no entry point yet), plans-check and the per-task check, looked at the fixture host's stills of all five solids outside and inside, and committed it as 55732ee
- 07:56, evidence contract written (the gate as a check that reports cases, the release file, a phone report that the release does not need); `AGENTS.md` brought up to date; the five wave plans marked ready. The gate run through the runner is inconclusive while it is in fixture mode, as it should be: its two fixture-mode qualifications are not permitted. The obligations for R1 to R9 are added when T06 has named its cases. About 45 active minutes
- 07:58, the wave started: T01 to T05, five Opus executors in parallel in one tree, each on its own paths against the fixture host, asked to report within about 90 minutes
- 08:40, the wave is in. Reports by the clock: T02 08:16, T05 08:18, T01 08:20, T04 08:24, T03 08:39. For each the orchestrator ran the per-task check, looked at its stills and committed its paths (07a79ae, fbd97e1, 460fca4, d05352a, 1f37754). 183 unit tests pass over the tree; the gate passes, still in fixture mode (receipt inconclusive for that reason). No contract change was asked for. The polish list holds 20 items. About 89 active minutes
- 08:42, T06 (integration) started: one Opus executor, alone; check work (cases and faults) given 45 minutes
- 09:21, T06 reported (its clock: 08:42 to 09:20): the entry point, 19 case modules (30 runs over the engines), twelve planted faults all caught; built file 94,149 bytes. The gate is red, 29 of 30: in WebKit the studio program does not link after about 19 s and the canvas stays black, and the cold first picture takes 18 to 20 s in Chromium and Firefox. The cause is in the renderer: the compiler inlines 18 copies of the LED chunk. T06 committed as it stands (plan in-progress); T01 reopened for the repair. About 130 active minutes
- 09:23, T01 repair started (one Opus executor, alone): one copy of the room and one call site of the LED chunk. The evidence contract now names the 30 browser runs, one obligation for each of R1 to R10 (a72aad9)
- 09:49, T01 repair reported (its clock: 09:22 to 09:46; one failed attempt that was too slow at run time, then the present form). Cold first picture: studio 1.2 to 1.4 s (was 18 to 20 s), void 0.8 s, space 2.4 to 2.6 s; the picture is the same within 1 of 255 on 40 stills; WebKit links and draws the studio. The orchestrator ran the gate through the runner: pass, all 35 required cases, 110 s (receipt 20261212T174716064Z-gate-5d0566). T06 closed. About 158 active minutes
- 09:50, the stranger's-eyes pass started on a copy outside the build folder (Sonnet, with a browser). Meanwhile the orchestrator looked at six stills of the built product
- 10:27, the stranger's pass reported (its clock: 09:50 to 10:24). What it saw of how the page was made, without looking: the file's name and size, element ids and classes, slider ranges, the fallback message in the accessibility tree, the address keys. Its "hard cut" on going inside was measured on the product and is not one. Twelve items joined the polish list, which now holds 35. About 196 active minutes
- 10:28, T07 (polish) started: one Opus executor, alone, nothing else running; a floor of 45 minutes and a deadline of 90
- 11:08, T07 reported after 37 minutes by its clock (10:27 to 11:04), under the floor of 45: a first pass. 31 of 35 items done, 4 left (one for a check's threshold, one after two failed tries, two as taste). The orchestrator ran the gate through the runner (pass, 35 of 35, 111 s, receipt 20261212T190607696Z-gate-8d4104), looked at the after stills at both sizes and committed the pass. Built file 100,468 bytes. Next: the case solids-draw is narrowed by its owner (its 3% limit on glow outside the outline is what stopped whiter strips and has almost no room on the product as it is), then the same polish executor goes back. About 237 active minutes
- 11:15, solids-draw narrowed by a Sonnet agent under T06 (its clock: 11:08 to 11:14): outside cells count as lit above a luma of 40, at a tenth of the shorter side from the outline; the glow peaks at 11.5 there; a lamp drawn half a unit aside still fails it, a quarter of a unit no longer does (the old method caught that), which the plan records. Committed as 2124cec. The polish executor was sent back with five items named from its after stills: whiter strips (the check that stopped them is narrowed), the space setting's lost colour, the studio's backdrop lights, the studio from below, the title on a phone
- 11:38, the second polish pass reported (its clock: 11:15 to 11:35; 57 minutes of polish in all, so the floor is met): white-hot near strips as in the first photograph, the nebula's colour back, six round backdrop lights, the studio from below with dark legs and a sheen, the title left off a narrow phone. Three items stay left: the dark centre at the lowest depth (a check measures it) and two matters of taste. The orchestrator ran the gate through the runner (pass, 35 of 35, 112 s, receipt 20261212T193547917Z-gate-2e9ef0), looked at four after stills and could name nothing more. Built file 101,213 bytes. Committed as a884567. Review round 1 sent to Codex Astra on a packet of e293706; the README (T08 M1) started beside it on Sonnet. About 267 active minutes
- 11:45, review round 1 returned (output written 11:43, model as reported `gpt-6.2-astra`) and was triaged; the triage is beside the request, outside the build. The README and notices (T08 M1, Sonnet, its clock 11:38 to 11:45) are committed. One batch of repairs follows: first the product (one Opus executor, alone), then the six cases. About 279 active minutes
- 11:47, the product repairs started (one Opus executor, alone): findings 1, 3, 4 and 6 to 13; the plans that own the code are reopened
- 12:07, the product repairs reported (its clock: 11:46 to 12:06): ten findings repaired, each with a unit test seen failing on the code before (207 unit tests, were 188), the two touch and link blockers and the microphone race shown before and after on the built product; no failed repair. Committed by owning plan. The six cases started (one Opus executor, 40 minutes allowed)
- 12:23, the cases reported (its clock: 12:08 to 12:20): six cases changed, each failing on its planted fault and passing on the product; the old form of each passed on the same fault. The orchestrator ran the gate through the runner: pass, 35 of 35, 130 s (receipt 20261212T202053278Z-gate-30d57c). Built file 104,007 bytes. The confirmation round is sent. About 316 active minutes
- 12:31, the confirmation returned (output written 12:27, model as reported `gpt-6.2-astra`) and was triaged; its one finding that could have mattered at once, an address rewritten while the lamp turns, was measured on the product. Nothing blocks; the reserve is not used; the product is frozen at 93feeb9. Meanwhile the orchestrator inspected eight contact sheets of the frozen product (every solid, setting and LED style, outside and inside, at 1280x720 and 412x915; `.tmp/RUN/insp2/`): nothing wrong by the design's list. Next: the release task's second milestone. About 324 active minutes
- 12:39, the release task reported done (its clock: 12:31 to 12:39): README brought up to date with the review and a list of known limits; the release file in place, 104,007 bytes, the built file byte for byte. Committed. Every plan is done
- 12:42, the gate and the release-file check run through the runner on the release candidate (pass, pass); the assessment made once: ready. Closeout written at 12:43. About 332 active minutes

**Waits on the operator.** One line each: asked at, answered at, what was asked, and
from when to when nothing of the run was working. Only that idle part comes out.

- Asked 07:09, answered 07:11: the opening questions. Idle about 2 minutes.
- Asked 07:29, answered 07:31: the design approval. Nothing of the run was working meanwhile.

## Design changes

Requests to change something under "What is agreed" in architecture.md. One row each, and
a section below the table for each with: the agreed item it touches, the evidence, the
options with what each costs and which was recommended, what was blocked meanwhile, and the
operator's answer word for word.

| Id | Raised | Agreed item | What | State | Design tag after |
|---|---|---|---|---|---|

None so far.

## Reviews

One row per request to the reviewer, opened when the request is sent and filled in when
it comes back, so that one which never answered is still here. "Model as reported" is read
from the reviewing tool's own output, not from the command that was typed; "When" is the
time the output was written, read from the file. "Round" is numbered against the agreed
count ("1 of 2"); every request has a row, whatever it was called, and so does a
stranger's-eyes pass, marked as testing. The requests, the outputs and the triage are kept
outside this repository, in the review folder the local notes name.

| Round | When | What was reviewed | Reviewer | Model as reported | Findings | Confirmed | Fixed in |
|---|---|---|---|---|---|---|---|
| 1 of 2 | sent 2026-12-12 11:38; output written 11:43 | The product at e293706 (after polish): a packet of src, scripts, tests, dev, architecture.md, AGENTS.md and package.json made by git archive, outside the build folder; no plans, no run log, no triage. Unprimed: a round that looks for defects | Codex | `gpt-6.2-astra` (the output's own header) | 23: 5 marked as leaving a requirement unmet (A), 9 lesser defects (B), 9 weaknesses in checks (C). It could not run a browser; it ran the 188 unit tests, which passed | All 23 read against the code by the orchestrator. Product defects: 10 (findings 1, 3, 4, 6 to 12), of which three block: a link loses the auto-rotated angle (R9), two fingers moved together can throw the view out of the lamp (R5), and the microphone can stay open with sound mode off after on, off, on during the permission prompt. Statements out of date: 2 (13, 14). By design or by R9's reading: 2 (2, 5; D-13, D-15). Faults in checks: 9, of which 6 are repaired with the product and 3 written down as limits (16, 18, 19) | cff6ef1, 0e5c48f, 4ff7a04, 89870fa, a86c4e9 (the product); the six cases in the commit after them; D-13 to D-16 in the design |
| 2 of 2 | sent 2026-12-12 12:24; output written 12:27 | The repairs: a packet of the committed tree after the batch, with each finding acted on, what was done and the changed paths. A check of the fixes: it was given the findings, so it is not an independent look | Codex | `gpt-6.2-astra` (the output's own header) | Of the round 1 findings: 9 fixed, 9 partly (3 of them marked A: findings 1, 3 and 4), 5 unchanged by decision. Regressions of the repairs: 6 marked B, 1 marked C, none marked A. It ran the 207 unit tests (pass) and no browser | All read by the orchestrator; regression 1 measured on the product (the address is rewritten 3.8 to 3.9 times a second while the lamp turns, in three engines, no error). None blocks by the three tests: the remainders of findings 1, 3 and 4 are edges outside ordinary use or outside what can be shown without a touch screen, and are written down as limits. The reserve is not used | nothing: after the last round the product does not change. D-17 records the address behaviour |
| Testing, not a round: the stranger's-eyes pass | 2026-12-12 10:24 (its last clock reading; started 09:50) | The built file at 598da41 plus the renderer repair (96,142 bytes), as a copy in a folder outside the build, with a small browser launcher and nothing else | A Claude subagent with a browser | Sonnet (as asked for on the call; the tool does not report it) | 9 findings and answers to six questions. No crash, blank picture or page error; the ten promises held as far as it could try them | 1 dismissed after measurement (the passage inside is animated: 145 frames over 0.9 s on the product, so the "hard cut" was its 150 ms sampling); 1 is the design's reading (the hide notice fades); the rest went to the polish list | T07 |

## Decisions made for the operator

Calls that did not touch what was agreed but that the operator might still have wanted a
say in. One line each, with where the reasoning is.

| Date | Decision | Where it is recorded |
|---|---|---|
| 2026-12-12 | The brief was treated as a go-claude-go run although the slash command was not used, because it is written in the skill's terms | The head of this file |
| 2026-12-12 | The evidence contract holds no obligation for R1 to R9 until T06 has written the browser cases they rest on; until then the assessment lists them as not covered | Clock, 07:56 |
| 2026-12-12 | The eye may go below the studio surface; the studio is drawn as a glass table that does not hide the lamp from below, and the camera does not hold the pitch up | `plans/T02-scenes.md` M1, `AGENTS.md` |
| 2026-12-12 | A link does not hold the moment an animation was frozen at (review finding 2): written down as a limit, not repaired | `architecture.md` D-15 |
| 2026-12-12 | A still is saved at full light even during the auto show's dip (review finding 5): kept | `architecture.md` D-13 |
| 2026-12-12 | The check `solids-draw` was narrowed so that glow does not trip it; it no longer catches a lamp drawn a quarter of a unit aside, only one drawn a third or more aside | `plans/T06-integration.md` D9 |
| 2026-12-12 | The confirmation round left nine findings partly fixed and seven regressions of the repairs, none blocking; all are written down as limits and none is repaired, so the reserve is unused | Reviews, round 2; the closeout |
| 2026-12-12 | The address is rewritten about four times a second while the lamp turns by itself: an unintended effect of a repair, kept | `architecture.md` D-17 |
| 2026-12-12 | The two product photographs are not committed (they are someone else's pictures); they sit in ignored scratch as a reference for the look | Kickoff, above |

## Incidents

Things that went wrong with the run itself, not with the build: a model limit, a hook that
misfired, work lost or redone, a process left running, a check that failed through no
fault of the change. Added when they happen.

| Id | When | What happened | What it cost | How it stands |
|---|---|---|---|---|
| I-01 | 07:54 to 12:20 | Shell heredocs were used to write or patch files by the orchestrator and by four executors, against the local rule; one (a Python heredoc in T06) halved a backslash and broke a case's description | A syntax error found at once and fixed; the rest applied cleanly | Closed. Later briefs said so in stronger words |
| I-02 | 07:56, 11:45 and 12:43 | The orchestrator three times wrote a time a few minutes ahead of the clock (08:00, 11:50, and 12:45 in this closeout) | Three corrections | Corrected in the next commit each time |
| I-03 | 09:22 | The first measurement of WebKit on the studio before the renderer repair hung until its 400 s watchdog (the program did not link: the defect itself) | About 7 minutes of that executor's time | Closed with the repair |
| I-04 | 11:08 | The polish executor reported at 37 minutes, under its floor of 45 | One more pass (20 minutes), which the floor exists to cause | Closed: 57 minutes in all |
| I-05 | 12:39 | At the release the orchestrator ran the gate through the runner although `status` already showed its evidence current | One gate run, about 130 s | Noted for the pilot |
| I-06 | 12:06 | The repair executor's report said the address would not be rewritten while the lamp turns; the tree does rewrite it. The orchestrator's check (unit tests, the gate) did not show it; the confirmation round did | None to the product (D-17); a claim in a report stood for 20 minutes | Measured and recorded |
| I-07 | 11:08 | A status change to `plans/T07-polish.md` was committed under a `RUN:` subject with the run log, not under `T07:` | Nothing | Left as it is: history is not rewritten |

## Resumptions

| When | By | From what state |
|---|---|---|

## Closeout

| | |
|---|---|
| How the run ended | Complete. Every requirement R1 to R10 is met and shown by the gate's cases, or rests on an inspection the approved design names; no blocker is open; the review the agreement calls for is done (one round and one confirmation; the reserve unused). No design change request was raised |
| Closeout written | 2026-12-12 12:43 (PST) |
| Active time | About 332 minutes (07:07 to 12:43, less about 4 minutes idle in the two waits on the operator). No ceiling was named |
| Review | 2 of 2 rounds used, both by Codex as `gpt-6.2-astra` (read from each output's header); the reserve (a third request) unused. Findings counted once: 10 product defects there from the start, all repaired (3 of them blockers); 2 statements out of date, corrected; 2 kept by decision (D-13, D-15); 9 faults in checks from round 1 (6 repaired, 3 written down). The confirmation found the repairs of 5 product defects and 4 checks incomplete at an edge, and 7 side effects of the repairs (6 in the product, 1 in a check): none blocks, none was repaired, all are written down. Before the round: one stranger's-eyes pass (testing, 9 findings), and one defect found at integration by the gate itself (the shader's compile time), repaired before any review |
| Release tag | `platonic-solids-viewer-v1.0.0` |
| Gate | `npm run gate` over the release candidate (the commit this closeout follows, with the release file in place): pass, all 35 required cases (5 members, 30 browser runs of 19 cases), 129 s, receipt 20261212T203929877Z-gate-25d0d0 |
| Release checks | `npm run release:check`: the release file is the built file (104,007 bytes, sha256 56fab236...46abdb), by the release task at 12:38; and the runner's own measurement of the same (`release-file`, receipt 20261212T204139529Z-release-file-2245ed): pass |
| Evidence assessment | `20261212T204145214Z-release-535c77`: decision ready. Observe mode: it authorized nothing, and covers only the obligations listed below |
| Usage at finish | Weekly meter 19% (14% at the start), read at 12:42 from this session's own usage file; the statusline cache was stale (written 07:05) and still said 14%. Session cost 118.34 USD from the same file (2.07 at the start). Partial: whether that figure counts the subagents is not known, and the reviewer (Codex) is on another subscription and is not in it |
| Tools installed on the machine | None. The two pinned development packages are in the build's own `node_modules`; Playwright used browsers already in its cache. A copy of the built file, of those two packages and of a launcher script was put in the session's scratch folder for the stranger's pass |

**Design drift** (`git diff platonic-solids-viewer-design-1 -- architecture.md`: 8 lines added, 1
removed). No approved change: no DC was raised. One sentence of §3 was reworded (the rule
on `src/core` and WebGL, D-14). Six decision-log entries were added: D-13 (a still is saved
at full light), D-14, D-15 (a link does not hold an animation's instant), D-16 (the turn is
folded into the stored yaw), D-17 (the address follows a turning lamp four times a second,
an unintended effect that was kept) and D-18 (two starting values not held: the first
picture takes 0.9 to 1.5 s against a target of under 1 s, and nineteen faults were planted
against a figure of twelve). The "What is agreed" table and the requirements are as approved.

**Verified, and how.**

- The gate, run by the orchestrator through the evidence runner on the release candidate:
  plans-check with `--unowned`, the import rules, 207 unit tests, the build (104,007 bytes),
  and 30 browser runs of 19 cases on the built file: 19 in Chromium on the GPU at 1280x720,
  6 in Firefox and 4 in WebKit at 640x360, 1 on the file's bytes. Each case's method and
  margins are in its own `description` (`node scripts/verify.mjs --list`).
- Each case has been seen to fail: nineteen planted faults in all (the table in
  `plans/T06-integration.md`), except four cases never tried against a planted product
  fault: `sound-unavailable`, `zoom-inside`, `fullscreen`, `link-garbage`.
- The release file is byte for byte the built file (`npm run release:check`, and the
  runner's own measurement).
- Inspections by the orchestrator (not a person's report; no receipt): eight contact
  sheets of the frozen product at 93feeb9, every solid in each setting in both LED styles,
  outside and inside, at 1280x720 and 412x915 (`.tmp/RUN/insp2/`, ignored scratch), plus
  the polish task's before and after stills. Nothing wrong by the design's list: every
  lattice recedes, every edge has LEDs, no stand floats or cuts the solid, no setting
  washes out the lamp. The near strips are white-hot with coloured glow, as in the first
  photograph; the cube in rainbow dots is close to the second.
- The passage inside was sampled on the product: 145 frames in motion over 0.9 s before
  polish slowed it further; no blank frame.
- A stranger's-eyes pass (a Sonnet subagent with a browser, on a copy outside the build,
  35 minutes, three engines, desktop and phone sizes): no crash, blank picture or page
  error; its findings went to the polish list.
- The evidence assessment (observe mode; it covers only what it lists):

| Obligation | Requirement | Needed | Outcome | Evidence | Receipt | Notes |
|---|---|---|---|---|---|---|
| gate-source | - | yes | pass | current | 20261212T203929877Z-gate-25d0d0 | N1; H1 |
| gate-product | - | yes | pass | current | 20261212T203929877Z-gate-25d0d0 | N1; H1 |
| r1-cases | R1 | yes | pass | current | 20261212T203929877Z-gate-25d0d0 | N1; H1 |
| r2-cases | R2 | yes | pass | current | 20261212T203929877Z-gate-25d0d0 | N1; H1 |
| r3-cases | R3 | yes | pass | current | 20261212T203929877Z-gate-25d0d0 | N1; H1 |
| r4-cases | R4 | yes | pass | current | 20261212T203929877Z-gate-25d0d0 | N1; H1 |
| r5-cases | R5 | yes | pass | current | 20261212T203929877Z-gate-25d0d0 | N1; H1 |
| r6-cases | R6 | yes | pass | current | 20261212T203929877Z-gate-25d0d0 | N1; H1 |
| r7-cases | R7 | yes | pass | current | 20261212T203929877Z-gate-25d0d0 | N1; H1 |
| r8-cases | R8 | yes | pass | current | 20261212T203929877Z-gate-25d0d0 | N1; H1 |
| r9-cases | R9 | yes | pass | current | 20261212T203929877Z-gate-25d0d0 | N1; H1 |
| r10-cases | R10 | yes | pass | current | 20261212T203929877Z-gate-25d0d0 | N1; H1 |
| release-file-is-the-build | R10 | yes | pass | current | 20261212T204139529Z-release-file-2245ed | 104007 bytes, measured |
| phone-report | - | no | not_run | none | - | no reported observation |

Notes that rows of one receipt share, each printed once (Q a qualification, N a reason, H earlier receipts of the same check or obligation):

Receipt 20261212T203929877Z-gate-25d0d0:
- N1 (all 12 rows of this receipt): all 35 required cases passed
- H1, earlier (all 12 rows of this receipt): inconclusive (20261212T155647338Z-gate-360b8a), inconclusive (20261212T164026424Z-gate-548cc6), pass (20261212T174716064Z-gate-5d0566), pass (20261212T190607696Z-gate-8d4104), pass (20261212T193547917Z-gate-2e9ef0), pass (20261212T202053278Z-gate-30d57c)

Requirements with an obligation: R1, R2, R3, R4, R5, R6, R7, R8, R9, R10.
Requirements with no obligation: none.

**Not verified, and why.**

- A real phone or tablet: none here. Touch was driven by synthetic events in Chromium.
  How it feels and how fast it runs on the operator's Android devices is theirs to report
  (the obligation `phone-report` is registered and has no report).
- The microphone with real sound in a room: checked with a WAV as a fake microphone in
  Chromium (the picture's brightness follows the page's own level, correlation 0.98 to
  0.99) and Firefox's fake stream. On a phone the browser offers the microphone only to
  a page served over https or opened from the device.
- Safari on Apple hardware: only Playwright's WebKit on Windows, which has no microphone.
- Full screen's window size: headless Chromium and WebKit do not resize.
- That the lattice is geometrically right beyond a cube seen face on: it rests on the
  inspections.
- Failure paths read by the reviewer and not exercised on a device: render targets larger
  than the GPU's limits, a refused render target, a shader that fails to compile.
- A long unattended run of the auto show: the longest watched was about half a minute.
  The design named a ten-minute inspection of one; it was not done.

**Unfinished or uncertain.** Each with what would settle it.

- Two fingers inside the lamp. As browsers deliver touch moves, two fingers moved
  together stay inside; if one finger's move and the other's fall in different frames, a
  momentary change of the gap by a tenth still comes out (confirmation round, finding 3).
  Settled by: trying it on the phone. The knob is `PUSH` in `src/input/gestures.js`.
- A button opened with Tab and Enter that changes no setting (Help, Full screen, Save PNG,
  Copy link) does not pause the auto show. Settled by: a poke on the controls' `click`.
- The address is rewritten about four times a second while the lamp turns by itself
  (D-17). Settled by: the operator's word on whether that is wanted; the alternative is
  to write it only when the turn stops.
- A link does not hold the instant an animation was frozen at (D-15). Settled by: a new
  address key for the LED clock, if wanted.
- Smaller edges written down from the confirmation round: Copy link during a flick stops
  the flick; the last move of a pinch within a frame of the lift is lost; an address that
  changes no view key during a flick does not stop the momentum; three renderer failure
  paths (a clamped target's aspect, a failed target size remembered until a resize, a
  still saved after a skipped draw); and limits of six checks (`link-roundtrip`,
  `scenes-differ`, `gesture-hygiene`, `hide-controls`, `mirror-depth`,
  `patterns-animate`, `sound-follows`, one renderer unit test). The triage of both
  rounds is with the review files, outside the repository.
- Polish left three items: the dark centre at the lowest depth setting (a check measures
  it), and two matters of taste for the operator: the tetrahedron's lattice reads as
  tangled at the default depth (stills `.tmp/T07/tetra-d05.png` and `tetra-d07.png`), and
  the corners inside the icosahedron are busy at the deepest setting. The state the
  polish executor and the orchestrator find weakest is the dark studio seen from below
  the table, and from outside the tetrahedron.
- The first picture takes 1.4 to 1.5 s in the studio and in space (D-18).

**The evidence harness, for the pilot.** Runner 0.4.0, observe mode. Eight runs were made
through it: seven of the gate, one of the release file. The two gate receipts before the
entry point existed are `inconclusive`, as they should be (the gate was in fixture mode
and said so in two qualifications the policy does not permit). No receipt went stale for
a wrong reason and nothing had to be worked round. The contract was written twice: when
the foundation was done (the gate and the release file only), and again when integration
had named its cases (one obligation for each requirement); the design's table had asked
for that. One run more than needed: at the release the gate's evidence was already
current when the orchestrator ran it again (I-05). Review rounds: two, both called for by
the agreement; round 1 gave 14 findings in the product or the design and 9 in checks;
round 2 gave 5 partly-fixed and 6 new in the product, 4 partly-fixed and 1 new in checks.
No defect has come to light since the rounds stopped. A gate run takes 129 to 130 s by
its receipts (110 s before the review's cases).

**Waiting on the operator.**

- A look at it on the phone and the tablet, two fingers inside the lamp first, and the
  microphone with music (from a page the phone trusts: https, or the file opened on the
  device).
- The three choices above: the address following a turning lamp (D-17), the frozen
  instant in a link (D-15), and the two matters of taste from polish.
- A licence, and whether the repository stays private: nothing is public and no licence
  file exists.
- A row and a section for this build in the workspace's `CLAUDE.md`: proposed in the
  closing report, not written.
- From here on, commits and pushes only when asked (the profile says so).

## After the release

The run ended with the tag. What follows was asked for by the operator afterwards and is
done under plan T09; from here on commits and pushes are made only at their word.

- 2026-12-12. The operator on the two matters of taste from polish: "Leave both."
- 2026-12-12. The operator: "Let's prep the repo for Public release. The readme reads
  like a install page and build log rather than a showcase of the app. Add a GitHub.io link
  to the app. MIT license. Move the minutiae of the build to a separate document. It needs
  some screen shots of the app and a gif of the dodechedron with the space background with
  the how to use/navigate instructions. Have the gif feature the Synthwave, Rainbow, ice,
  and ember palettes, 15s on each before shifting the leds to the next palette. Hide the
  controls so the screen is clean in the gif." This changes two rows of what was agreed (no
  licence and nothing public; a private repository): recorded as A10 and D-19 in
  `architecture.md`.
- While the pictures were being made, the operator: "Cut a 30s version if the file size ends
  up being too big". The 60 s animation was 16.6 MB at its smallest useful size; the 30 s one
  in the tree is 10.2 MB.
- Prepared and waiting on the operator's word for each of: the commit, the push, making the
  repository public, switching Pages on. `plans/T09-public-release.md` has the detail.
- 2026-12-12 14:30. The operator, shown what is in the tree and what a public reader would
  see: "go ahead with the commit and push. Make the repository public and switch GitHub
  pages on." The gate had passed over this tree at 14:26 (35 of 35 required cases) and the
  release file is unchanged.
- 2026-12-12 14:33. Done: four commits pushed with the tag `platonic-solids-viewer-design-2`;
  the repository is public; Pages is on (source: the workflow); the first deploy succeeded
  and the site answers with the release file's own bytes (sha256 56fab236...46abdb, 104,007
  bytes). Plan T09 is done. From here a push to `main` republishes the site.
- 2026-12-12. The operator: "The auto-rotation needs to be opt in. The default should be off
  with a switch to enable it like the sound reactive mode. In Dark Studio when you view the
  lamp from below the base disappears as it obscures the view. The legs remain in view
  though. They should behave the same as the base." Done under plan T10 (D-20, D-21):
  not yet committed, released or pushed.
- 2026-12-12 15:12. On the operator's word ("Yes."): released as `platonic-solids-viewer-v1.1.0` and pushed; the site serves the new release file (104,294 bytes, sha256 7f08318c...1344f3). No review round was run on this change.
