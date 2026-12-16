# The Machine Beneath · creative mandate

**Make the most powerful version of the original work you can imagine.** Begin with what the visitor should experience. Give every existing choice the same scrutiny you would give a new proposal. The alpha is one interpretation of the work.

## What makes this The Machine Beneath

The book gives language to a mystery. The Ocean is awareness before separation. The Wave is the individual voice that fears the shore. A fracture opens between what the reader understands and what they can feel. Music takes them through separation and recognition. When they return, something familiar carries a different meaning.

Protect that relationship between book, fracture, music and return. Respect the author’s language, the artist’s recordings, the meaning of the Quechua and English, and the identity of each movement. Distinguish proposed creative material from approved work. Keep credits and publication claims accurate.

## Freedom to reinvent

Within the requested scope, you may replace artwork, rearrange the journey, rebuild the page structure, change typography and materials, invent a different motion language, merge scenes, or remove features. This applies equally to the latest addition and the oldest part of the site. A checked box records an iteration. It gives that design no special standing.

For a substantial creative pass, start with the weakest moment in the whole experience. Describe what the visitor should notice, feel and be able to do there. Try a direction that starts from the source material and a simpler version that removes the most prominent effect. Compare both with the current experience in context. Choose the one that best serves the work, even when the strongest move is silence, an empty space or a cut.

Use these questions to judge the result.

- **Identity.** If the title disappeared, what detail would still belong unmistakably to this book and this music?
- **Attention.** Where does the eye land first? Can the reader finish a thought before the next gesture asks for attention?
- **Transformation.** What changes when the music enters? Which detail from the opening has a different meaning by the end?
- **Necessity.** What is lost when an image, transition, control or entire section disappears? Cut it if the experience improves without it.
- **Agency.** Can someone linger, skip ahead, retrace a step, read in silence and choose when sound begins? Give touch, keyboard and reduced-motion visitors an equally deliberate composition.

**Next creative pass.** Reassess the journey from first encounter to return. Start by identifying the moment where the current execution most limits the original idea. Follow a specific user assignment first.

## How we work

1. Read this file and the latest Git history. Check `git status -sb` and fetch the target branch. Preserve other contributors’ changes. Cloud tasks have isolated checkouts. Use the existing checkout unless the user requests a worktree.
2. Pick a stable task ID. Add a row under Active work with your name, date, branch, files and next action. Share the claim before parallel work on the same files. Split broad items into independently verifiable subtasks when needed.
3. Keep the live preview running while editing. Test the normal user path. For visual changes, check desktop and mobile, capture the affected scene and record what you verified.
4. **Every completed item gets a checked box and a dated, attributed log entry.** Include the task ID, outcome, files, evidence and any follow-up. Remove its active row. Keep partial and blocked tasks unchecked with the remaining work explicit.
5. **Commit and push each completed item immediately**, including its handoff update. Stage only the intended files. Put the ID in the commit subject so the log can point to that commit without a self-referential hash. Verify the remote includes the commit and report the SHA and branch. For a rejected push, reconcile incoming work safely or report the blocker and local SHA. Never force-push over a teammate.
6. The shared branch for this handoff is `origin/master`. Check the assignment and branch before pushing. Use a designated feature branch when specified. Record pending review or merge explicitly. A published release needs its own verification.

### Active work

| ID | Owner · UTC date | Branch and files | State · next action or blocker |
|---|---|---|---|
| — | — | — | No active claims |

### Completion log

- [x] **BASE01 · Codex · 2026-12-16 UTC** — Reviewed alpha at `725832c`. Chromium verified the opening on `/` at 1440×900, album navigation and ambient switches on desktop and on `/Wave/` at 390×844. Reviewed the main journey at both widths. Song playback awaits recordings.
- [x] **LIVE01 · Codex · 2026-12-16 UTC** — Ran BrowserSync on port 3000 and opened the book in shared Chromium. Verified both page titles and automatic reload after editing a temporary HTML page. Removed the test page. Restart instructions below. Session service only.
- [x] **DOC01 · Codex · 2026-12-16 UTC** — Created `AGENTS.md` with the creative brief, task IDs, ownership, verification and push workflow. Cross-checked the seven releases and 44 song slots against the alpha. Find this change with `git log --oneline --grep=DOC01`.

- [x] **F01 · Codex · 2026-12-16 UTC** — Recomposed all seven movements in Wave/css/wave.css and seal.css, routed crack.js through the new gutter and tucked mobile sound into the margin. Chromium verified 44 tracks on both routes at 320, 390, 720 (1440 at 200% equivalent), 1024 and 1440 CSS px, album links, sound and return. Actual browser zoom and physical phones remain for Q03.

- [x] **C03 · Codex · 2026-12-16 UTC** — Both HTML entrances now show The Wave, the ambient action and seven named destinations. Updated Wave CSS, wave.js, seal.css, arc.js, merge.js and rebuild_albums.py. Chromium checked every link, both ambient controls and return where available at 1440/390 (root) and 1024/320 (standalone). Tested reduced motion during navigation. A01 still needs to unify book and music audio.

- [x] **B01 · Codex · 2026-12-16 UTC** — Updated index.html, merge.css and seal.css. Verified the gold circle, Enter key, tap, wheel, reduced motion, auto reveal, repeat visits and direct #album-6 navigation in Chromium. Cover cleared the top edge at scroll position zero on 320×568, 390×844, 700×375 and 1440×900. The separate book audio control remains for A01.

- [x] **C01 · Codex · 2026-12-16 UTC** — Unified paper and stone paths in crack.js and crack.css. Updated index.html, merge.css, arc.css, arc.js and seal.js to replace the timed flare with reversible light and align the edge on short screens. Chromium verified both scroll directions with motion on and reduced at 1440×900, 390×844, 844×390 and 320×568. Browser previews use the existing art.

- [x] **C02 · Codex · 2026-12-16 UTC** — Routed the fracture around reading areas to the last circle in crack.js and crack.css. Replaced measurement timers in arc.js and crack.js with layout observers and added font readiness in crack.js. Chromium checked the tip, reading areas and Begin Again at 1440×900, 390×844, 844×390 and 320×568 with reduced motion. Simulated expansion and collapse in album 3 because lyrics templates are empty.

- [x] **A01 · Codex · 2026-12-16 UTC** — Consolidated index.html and Wave/js/wave.js ambience into one opt-in engine per page. The heartbeat returns on the last paper. Headless Chromium at 390×844 and 1440×900 on / and /Wave/ verified silent startup, one context, synchronized controls, Becoming navigation, ducking and pause recovery using a temporary silent WAV, and mute through Begin again on /. Forced the book Holding phase to check gain. Physical devices and the musical balance with approved masters still need review.

- [x] **A02 · Codex · 2026-12-16 UTC** — Added shared playback on both entrances with one song audio element, seek, elapsed time, volume, previous and next, an album queue, and retry. Chromium verified playback at 1440×900 on `/` and 390×844 on `/Wave/`, including a missing recording, ambient ducking and recovery, and the future release gate. Temporary WAVs were served by the test harness. Approved recordings and physical device checks remain pending.

- [x] **VIS01 · Codex · 2026-12-16 UTC** — Finished the book presentation and Ocean/Wave exchange (B02, B03), the seven movement compositions (M01–M07), and the portrait and paper return (E01). The shared styles use new generated horizon artwork for Holding. Begin again restores book focus and remembers the repaired seam. Chromium checked both routes at 320×568, 390×844, 768×1024, 844×390, 1440×900, and 1920×1080, including all 44 tracks, movement navigation, reduced motion, portrait dissolution, and playback with fixture recordings. Checked static navigation with JavaScript disabled. Approved masters, lyrics and publication links remain separate inputs.

- [x] **VIS02 · Codex · 2026-12-16 UTC** — Both entrances share full-screen listening, Stillness and Ceremony in Wave/js/listening.js and Wave/css/listening.css. Audio analysis drives the trace and light. Wave/js/player.js supports paired lines, language selection and timed seeking. Chromium checked 320, 390, 844 and 1440 px, Escape and focus return. Temporary recordings and paired lines exercised playback and lyric controls on both routes. Updated the HTTP seam renderer and scanned 390 and 1440 px. Inspected the desktop cover shadow. Approved text, song cues and excerpt links remain pending.

- [x] **DOC02 · Codex · 2026-12-16 UTC** — Rewrote the creative mandate, roadmap priorities and review criteria in AGENTS.md. Verified local links and task IDs. EV01 is the next creative pass.

- [x] **EV01 · Codex · 2026-12-16 UTC** — The timed opening repeated the first thought and delayed the dialogue. Tried a plain spread and an illustrated one. Both let readers begin immediately. The illustrated shore gives the Wave a visible destination and returns in softer light beneath the closing line. Begin again now carries that line back into the book. Changed index.html, merge.css, arc.css, crack.js, the seam audit renderer and added generated ocean.webp. Chromium passed both routes at six emulated sizes from 320×568 to 1920×1080, including reduced motion, sound controls, seven movements, 44 track slots and return focus. Also checked timed replies, keyboard phases, pause and portrait motion. Captures in /workspace/scratch/ev01. Physical devices untested.

- [x] **EV02 · Codex · 2026-12-16 UTC** — Named the six book controls in index.html and merge.css so Being and Return are distinguishable without hover. Manual choice holds both voices until Resume motion. Checked keyboard hold beyond 12.5 seconds and resume, all six phases at eleven viewport sizes and both routes at six sizes in Chromium. Captures in /workspace/scratch/ev02.

- [x] **Q03a · Codex · 2026-12-16 UTC** — Fixed Playwright resolution and route validation in Wave/tools/seam-audit-render.mjs. Scanned 390×844 and 1440×900 backgrounds and inspected the phone fracture and desktop shore. Added journey.py and instructions in Wave/tools/README.md. Both routes passed all seven Chromium viewport sizes through 2560×1080 plus the motion pass. Captures in /tmp/wave-review-2vgk5h5u. Q03 remains open for physical mobile playback.

Append new entries as `- [x] **ID · contributor · YYYY-MM-DD UTC** — outcome · files · checks and results · follow-up or branch if pending`.

## Live preview

From the repository root (Cloud path `/workspace/TheMachineBeneath`), reuse the running preview if present. Otherwise run this in a dedicated shell with Node and npm available. It uses an external cache and requires no site build.

```sh
CHOKIDAR_USEPOLLING=true npm --cache /tmp/tmb-npm exec --yes --package=browser-sync@3.0.4 -- browser-sync start --server --port 3000 --no-open --no-ui --no-notify --no-ghost-mode --files '**/*.html,**/*.css,**/*.js,**/*.webp,**/*.png,**/*.jpg,**/*.svg,**/*.woff2'
```

Open the root on port 3000 in the Cloud desktop browser. Check the port BrowserSync actually reports. The standalone music page is at `/Wave/`. Saving watched files in this checkout updates the preview. Pull or integrate teammates’ pushed changes into this checkout before expecting to see them. Restart the watcher after a new Cloud session. For a simple static check, use `python3 -m http.server 8765 --bind 127.0.0.1` or Windows `start.bat` and refresh manually.

## Dramatic questions for the next interpretation

- **The book.** How can the first encounter make someone want to open this particular book? Let the Ocean and Wave speak with distinct rhythms. Give the reader time to hear the distance between them.
- **The fracture.** What makes the surface feel suddenly unreliable? Experiment with a break in a line of type, a shift in scale, a change in sound or an actual tear. One convincing rupture may carry the whole transition.
- **The music.** “The book gave you the words. The music gives them breath.” Let the listener discover that change. Give each movement its own pace and let the recordings guide the composition.
- **The return.** What can the visitor recognize without being told? Bring back one precise detail from the opening and let the experience of the music change how it reads.

The symbols, materials, scene ideas below and prompts in [the artwork notes](Wave/AI-IMAGE-PROMPTS.md) are sketches to draw from. Reimagine any of them when a stronger idea emerges.

**○ ● ▲ ▼ ■ ○** begins and ends with the same circle. Being and Fullness share the first release. The two Ceremony volumes carry recognition into ordinary life. Dates below come from the alpha markup. Confirm actual publication with the artist.

| ID | Movement | Tracks | Scheduled | Scene and listening direction |
|---|---|---:|---|---|
| M01 | ○ ● Being / Fullness | 4 | 2026-09-30 | Still black water, reflected circle, open space before thought |
| M02 | ▲ Becoming | 4 | 2026-10-30 | Light divides, the composition shifts off center, a rhythm emerges |
| M03 | ▼ The Fall | 5 | 2026-11-30 | Narrow the field, drain the gold, pause around the annihilation passage |
| M04 | ■ Holding | 4 | 2026-12-30 | Restore a horizon and one steady source of warmth |
| M05 | ○ Return | 5 | 2027-01-30 | Widen the scene and bring back the opening motif |
| M06 | Ceremony Songs Vol. 1 | 11 | 2027-02-27 | Earth, pulse, intimacy and paired lyrics |
| M07 | Ceremony Songs Vol. 2 | 11 | 2027-03-30 | Gold fills the fracture, light approaches paper, movement subsides |

## Where to work

| Files | Responsibility and alpha limitations |
|---|---|
| [index.html](index.html), [cover.webp](cover.webp) | Primary journey, inline book styles and script, Ocean and Wave lines, phase controls, a direct entrance into The Wave, seven sealed sections |
| [merge.js](merge.js), [arc.js](arc.js), [crack.js](crack.js), [seal.js](seal.js) | Navigation, descent, responsive fracture and release progress. Review matching CSS plus react.css. Date changes currently affect presentation. |
| [Wave/index.html](Wave/index.html), [Wave/js](Wave/js), [Wave/css](Wave/css) | Standalone music and shared effects, local fonts, playback and ambience. Check both routes for shared changes. |
| [Wave/assets](Wave/assets), [lyrics](lyrics), [Wave/tools](Wave/tools) | Artwork, seven paired Quechua/English templates and generation tools. Inspect generated diffs before committing. The current lyric slots are empty. |
| [Wave/tools/README.md](Wave/tools/README.md) | Optional seam audit. Run its renderer against the local HTTP server. Inspect reported lines visually, including expected cover edges. |

## Roadmap

Use this as a record of the alpha and a set of candidate tasks. Reopen, combine or retire items when the creative direction changes. Record the reason and preserve the history. Keep working links, accessible navigation, listening controls and approved content usable through redesigns.

- [x] **EV01** Compare the current journey with a fresh interpretation and a stripped-back alternative. Implement the strongest direction and document which decisions made the experience more specific to the work.

### Foundation and book

- [x] **F01** Establish fluid Cormorant Garamond typography, stronger contrast and consistent spacing. Start with Being / Fullness. Keep artwork, quote, tracks and release information visually connected. Check long titles and 200% zoom.
- [ ] **F02** Consolidate duplicate layout rules and share movement data across both routes. Preserve existing hashes, track order, names, diacritics and the standalone page.
- [x] **B01** Make the overture skippable by keyboard, touch and scroll. Shorten repeat visits. Keep the cover and invitations visible on small screens.
- [x] **B02** Refine cover depth, spine, contact shadow, orbit and lighting. Ensure the title stays legible during interaction and reduced motion.
- [x] **B03** Choreograph Ocean and Wave exchanges with readable pauses. Prevent collisions with the cover and controls.
- [ ] **B04** Wire verified reading and audiobook destinations, sample reading and return position. Distinguish the audiobook from entry into the music.

### Fracture and music

- [x] **C01** Prototype a continuous cover-to-stone tear. Check forward and reverse scroll, mobile rotation and low-motion fallback. Remove straight seams and abrupt rectangular edges.
- [x] **C02** Extend the surviving gold line to the ending. Recompute after font load, resize and lyrics expansion. Keep the path clear of reading text.
- [x] **C03** Give The Wave a distinct threshold, a clear listening action and accessible navigation to all seven movements.
- [x] **M01** Art-direct Being / Fullness using the scene brief above. Verify the layout, quote and all tracks at both widths.
- [x] **M02** Art-direct Becoming using the scene brief above. Verify the layout, quote and all tracks at both widths.
- [x] **M03** Art-direct The Fall using the scene brief above. Verify the layout, quote and all tracks at both widths.
- [x] **M04** Art-direct Holding using the scene brief above. Verify the layout, quote and all tracks at both widths.
- [x] **M05** Art-direct Return using the scene brief above. Verify the layout, quote and all tracks at both widths.
- [x] **M06** Art-direct Ceremony Songs Vol. 1 using the scene brief above. Verify the layout, quote and all tracks at both widths.
- [x] **M07** Art-direct Ceremony Songs Vol. 2 using the scene brief above. Verify the layout, quote and all tracks at both widths.
- [x] **A01** Unify ambient audio with one preference and master volume. Start silent, fade ambience under songs and verify mute across sections.
- [x] **A02** Build playback with play, pause, seek, time, volume, previous, next, queue and recovery from unavailable audio. Verified with temporary recordings.
  - [ ] Verify playback and ambient balance with approved recordings on physical devices.
- [ ] **A03** Support uninterrupted album order, resume, media keys, lock screen where available, direct track links and timestamp sharing. Test interruptions and slow connections.
- [x] **A04** Explore full-screen listening, paired words, stillness and ceremony modes. Derive waveforms and restrained lighting cues from actual audio. Silence should settle the scene.
- [ ] **L01** Populate and review original lyrics and translations with credited language contributors. Track each song separately. Support paired stanzas, language switching and readable mobile layouts.
- [ ] **L02** Add timed lyric highlighting, line seeking and two-way links between approved book excerpts and recordings. Preserve playback while reading.
- [x] **E01** Refine “Who is the Wave?”, accurate creative credits, portrait dissolution, closing stillness and Begin again. Check return focus and scroll position.

### Release and quality

- [ ] **R01** Centralize release dates, time zone, availability, artwork, audio, credits and streaming destinations. Test before, at and after release including missing media. Keep unreleased masters outside publicly served files.
- [ ] **R02** Connect approved pre-saves, notifications and release links. Verify success, failure and unavailable states. Reconcile dates and copyright.
- [ ] **R03** Add durable book, movement and track URLs, canonical metadata, social images, structured data and sitemap. Test direct entry, refresh and back navigation.
- [ ] **Q01** Check keyboard order, visible focus, accessible names, contrast, touch targets, zoom, reduced motion, pause controls and readable fallback content. Target WCAG 2.2 AA.
- [ ] **Q02** Profile font and image delivery, offscreen canvases, animation cost and audio loading. Aim for LCP below 2.5 s, CLS below 0.1 and INP below 200 ms. Record measured conditions.
- [ ] **Q03** Repair the seam audit and add repeatable checks for the opening, threshold, seven movements, audio and return. Test small phones, tablets, desktop, ultrawide, landscape and real mobile playback.

**Inputs still needed for publication** — approved masters or stream URLs, final lyrics and translations, credits, release time zone, book and audiobook links and excerpt permissions. The alpha contains synthesized ambience. Verify musical timing against supplied recordings.

**Future possibilities** — chapter companion, print QR links, song artwork, visualizers, release films, press kit and physical editions. Scope these separately when requested.

## Verification before checking a box

For creative work, review the opening, the transition into music and the ending together. Watch the sequence at reading speed on desktop and mobile. Test silence and reduced motion. Capture the changed scenes and explain what you kept, replaced or removed and how that changed the visitor’s experience.

For site work, open the affected route and check browser errors and failed local assets. Adapt the checks to the design. Read both voices, change phases, follow the crack, navigate to Becoming, toggle sound on and off, reach the final paper and try Begin again. Check the standalone music page when touching shared code. Use 1440×900 and 390×844 as repeatable starting sizes. Record actual devices, skipped checks and outstanding defects. For documentation, verify paths, commands, task IDs and staged changes. Use `git diff --cached --check` before committing.
