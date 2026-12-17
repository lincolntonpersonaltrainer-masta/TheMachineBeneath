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

**Next creative pass.** Use the [60-part design proposal](#design-proposal) and its [suggested sequence](#suggested-sequence). Reassess the journey from first encounter to return. Start by identifying the moment where the current execution most limits the original idea. Follow a specific user assignment first.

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

- [x] **ART01–ART13 and four experience decisions · Codex · 2026-12-17 UTC** — Implemented [One mark from cover to shore](#one-mark-from-cover-to-shore) in both index pages, crack.js, Wave/js/{engraving,player,listening,tide}.js and Wave/css/engraving.css. Backed up all 156 tracked files at 57eb353 and verified their bytes before editing. Chromium checked all 44 study scores by seeking to 6.5 s, 9.25 s and back. Each returned to the same frame. The six opening phases held the links steady at widths 320, 390, 430 and 1440. Journey passed both entrances at ten widths plus timed motion. Study, liner and keyboard/reflow checks passed on both entrances. Physical phones, listener feedback and approved media remain open.

- [x] **VIS04 · Codex · 2026-12-17 UTC** — Added [One mark from cover to shore](#one-mark-from-cover-to-shore) to AGENTS.md. Checked the section link and decision IDs. The design proposals remain open.

- [x] **VIS03 · Codex · 2026-12-17 UTC** — Reviewed Chromium captures of the book, seven movements, portrait, return and listening at 390×844 and 1440×900 on c7bfa2a. Reproduced the phone index overlap on both routes. Added the [visual review](#visual-review-of-the-demonstration-edition) to AGENTS.md. V01–V04 remain open.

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

- [x] **DOC03 · Codex · 2026-12-16 UTC** — Added the numbered design proposal and eight-pass sequence to AGENTS.md. Verified items 1–60, sequence coverage, internal links and staged whitespace. Implementation status stays in the roadmap and completion log.

- [x] **D01–D06 · Codex · 2026-12-16 UTC** — Rebuilt the opening in index.html, merge.css and shore.js. Drag exposes the bound volume. The first view shows the breaker and selecting Being calms it. Removed the old weather effects. Chromium journey passed both routes at seven sizes, motion and keyboard checks. Checked drag and all phases at eleven sizes. Captures in /tmp/wave-review-hz0qfoof and /tmp/drag.png. Material detail uses simulated lighting. Physical touch untested.

- [x] **D07–D12,D57 · Codex · 2026-12-16 UTC** — Two entrances share canvas contours, a curved desktop constellation and alternating mobile links in Wave/css/tide.css and Wave/js/tide.js. Both index pages updated. crack.js and crack.css open a reversible jagged dark seam with fibers. Used the existing torn mask with drawn lips in place of detached paper fragments. D08 still needs separate moving fragments. Seven Chromium sizes passed on both routes plus motion. Reviewed /tmp/f1440.png, /tmp/t390.png and /tmp/wave-review-x20n5bgr.

- [x] **D13–D23a · Codex · 2026-12-16 UTC** — Both index pages now share Wave/js/plates.js and Wave/css/plates.css. Verified all seven plates in /tmp/sheet.png and mobile captures. Journey passed seven Chromium sizes. Tested 21 zoom, Escape and focus returns and six interludes at two widths. Remaining refinements include motion between plates, verified artwork credits, active playback typography and translated titles.

- [x] **D41–D45a · Codex · 2026-12-16 UTC** — Both index pages and Wave/js/wave.js now resolve the lit brow of the supplied silhouette and hold the face until scroll. arc.css brings back the calmer shore, a two-line closing and a seam traced over the printed cover. Seven-size Chromium journey passed. Final motion captures /tmp/end390.png and /tmp/again1440.png confirmed the return. Portrait settled at full opacity at both sizes. Further work listed in Roadmap.

- [x] **D02,D05,D07–D10 · Codex · 2026-12-17 UTC** — Before work, archived 36dc5b9 on backup/36dc5b9 with checksum. Added ink and foil masks, scalloped foam, a projected seam anchor, lifting scraps, torn fibers and 112 threads into the musical crest. Tested emulated touch, 11 widths from 320 to 1920, reversal and desktop and phone captures. Device testing remains open.

- [x] **D13–D23 · Codex · 2026-12-17 UTC** — Recomposed Return around a central reflected sleeve. Added seven scroll-responsive scenes, animated connecting marks, focused zoom and shared liner notes on both routes. Verified 14 movement captures with motion, reduced-motion layout and six transitions at 390 and 1440. Tested optional credits, translation, duration, playing and paused states with intercepted test data only. D21 and D22 await approved content.

- [x] **D41,D43 · Codex · 2026-12-17 UTC** — Updated Wave/js/wave.js, arc.css and both index pages. Verified the resolved face, six transition frames and reduced motion at 390 and 1440. Both routes passed journey.py at seven sizes. Wave/tools/liner_check.py passed on both routes with browser-only fixtures. Design status lists D21 and D22 content still needed.

- [x] **D24–D40,D46–D56 · Codex · 2026-12-17 UTC** — Implemented catalog-driven controls and layout in Wave/js, edition.css and both HTML pages. Repeat build matched byte for byte. Chromium silent range fixture passed at 390 and 1440 including line seek, linked page, bookmark, narration dialog, movement change and timestamp. Publication and hardware checks remain open.

- [x] **D58–D60 · Codex · 2026-12-17 UTC** — Added Wave/share, sitemap.xml, Wave/tools/cards.py and proofs.py. Local Chromium verified seven share destinations, ten layouts on both routes, motion and fixture playback. See the audit for external and performance checks still open.

- [x] **D21,D22,D26,D30,D32,D34–D38,D40,D54,D55,D58,D60 · Codex · 2026-12-17 UTC · demonstration pass** — Both entrances now offer a labeled sample edition via Wave/catalog.json, Wave/js/studies.js, player.js, listening.js, reader.js, atlas.js, edition.css and Wave/assets/studies. tools/studies.py renders the 51 demonstration clips. The design audit below records the separate publication and device gates.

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

## Design proposal

**Paper becomes fracture. Fracture becomes stone. Stone becomes light. Light becomes water. Water becomes paper again.**

The visitor encounters a book, discovers a world beneath its surface, hears an individual voice separate from the Ocean and returns to the same shore. The breaking wave at the beginning and the still water at the end should make that change legible even in silence.

Use the numbers below when the user picks an idea. Refer to number 1 as D01 in the work log, through D60. These are design targets. Some have earlier implementations in the [roadmap](#roadmap). Check the current experience against each description before recording completion. Measurements are starting points for visual tests. Respect approved text, art, recordings and credits throughout.

### Suggested sequence

| Pass | Numbers | What to review together |
|---|---|---|
| 1 | 1–6 | The opening as a single illustrated spread |
| 2 | 7–12 | The descent from cover to music |
| 3 | 13–23 | Seven different musical worlds and their connections |
| 4 | 41–45 | The portrait, closing line and changed opening |
| 5 | 46–54 | Consistency, responsive compositions and access |
| 6 | 24–29, 33–34 | Listening and bilingual reading |
| 7 | 55–60 | Delivery, verification and editing |
| 8 | 30–32, 35–40 | Integrations that depend on approved material or devices |

Run relevant checks during each pass. Repeat the final review after integrating the recordings and manuscript.

### I. The opening

#### 1. The opening composition

Fill the screen with warm ivory paper. Show fine fibers, slight discoloration and impressions of printing on the reverse. Stand the book right of center at about 60% of viewport height. Let its shadow run diagonally across the page. On the left, set the opening exchange with these desktop line breaks.

> There is a machine<br>
> beneath your life.

> *I am real, I am real,*<br>
> *I am real, I am here.*

Engrave an ocean across the lower third. One crest rises behind the book’s lower corner. Let the horizon disappear into the paper. Remove the header rule, boxed navigation strip and heavy button treatment. Treat the controls as part of the printed spread.

#### 2. A physically convincing book

Build a CSS 3D or WebGL volume with front, back, spine and a page block of hundreds of fine edges. Curve the cover near the binding. Darken the corners, emboss the lettering and confine metallic reflections to existing gold details. Combine a tight contact shadow with a broader cast shadow. Pointer movement changes the light. A short horizontal drag turns the book a few degrees to expose its thickness. Keep vertical touch scrolling free.

#### 3. Two voices

Set Ocean in a large, upright, generously spaced serif in walnut ink. Let the whole sentence darken like absorbed ink, then hold still. Leave it unanswered for about 1.5 seconds. Set Wave smaller in a warmer, intimate italic with asymmetric breaks. Let the reply rise slightly into place. Keep both lines readable when paused and show both immediately with reduced motion.

#### 4. The six symbols

Engrave a fine gold line beneath the dialogue. Place `○ ─ ● ─ ▲ ─ ▼ ─ ■ ─ ○` along it with small-cap names. Two imperfect concentric circles mark the selection. A point of light travels to a newly chosen symbol. Keep a manual choice in place until the reader resumes.

| Phase | Water beneath the book |
|---|---|
| Being | Nearly still surface |
| Fullness | Light gathers below the surface |
| Becoming | A wave rises |
| The Fall | Its crest breaks |
| Holding | Foam spreads across the shore |
| Return | Water recedes into one continuous surface |

On phones, span the available width with the diagram. Show the selected name underneath and retain accessible names for all six. Check that touch users can distinguish Being and Return before selecting either.

#### 5. The engraved ocean

Separate the horizon, middle waves, foreground breaker, white spray and selective gold highlights. Move the distance almost imperceptibly and shift the foreground a little farther during scroll. Keep individual engraving marks rigid. Inspect the crest against the cover at every phase.

#### 6. Enter The Wave

Set “Enter *The Wave* ↓” directly on paper. Its gold hairline underline becomes an irregular crack. On hover or keyboard focus, send a single glint toward the book. Activating the link and scrolling normally should lead through the same descent. Preserve direct keyboard access to the music.

### II. The descent

#### 7. The fracture starts inside the cover

Match the first hairline precisely to a fissure in the cover artwork. Continue it over the edge, through the cast shadow and onto the paper. Grow fine branches as the visitor scrolls. Let some die out and others expose slivers of black and gold. Route the line clear of text and controls at every width.

#### 8. The paper separates

Use roughly 120–150 viewport-height units of normal, reversible scroll. Let visitors stop anywhere.

| Progress | Visible action |
|---|---|
| 0–25% | The book rises a little faster than the paper |
| 25–50% | The fissure opens to reveal luminous gold |
| 50–75% | Irregular pieces separate and cast shadows on charcoal stone |
| 75–100% | The last fragments withdraw toward the upper corners, leaving gold veins exposed |

#### 9. Torn edges

Layer transparency masks for projecting pale fibers, a narrow brown interior, curled scraps and pinholes of gold. Soften and widen the shadow as paper lifts away from stone. Pause at the midpoint on desktop to inspect the fibers and reverse the scroll to check alignment.

#### 10. The moment of darkness

After the paper clears, leave about half a viewport of darkness with only the descending gold thread in the composition. Leave out headings and paragraphs. At the lower edge, split the thread into hundreds of fine illuminated lines that begin to describe a wave.

#### 11. The Wave revelation

Let *The Wave* emerge from those lines, spanning 55–65% of the desktop width with tall capitals. Behind it, sweep thousands of fine gold strokes beyond both edges. Light catches mainly the crest. Leave the surrounding field nearly black. Below the title set “The book gave you the words. The music gives them breath.”

#### 12. Seven-movement constellation

Connect seven outlined gold symbols on a shallow descending and rising curve. Give each a Roman numeral and movement name. Hover or focus softly lights a fragment of its sleeve behind the symbol. Activation goes directly to that movement. On phones, turn the curve into a vertical path with alternating labels.

### III. Seven musical worlds

Keep the approved covers central. Let the surrounding space, composition and light distinguish the movements.

#### 13. I · Being / Fullness

Center the sleeve inside a vast dim gold circle on black. Suspend evenly distributed points of warm light like particles in deep water. Set the tracks to the right with ample space. Expand and contract the circle by about 2% over 14 seconds. Avoid directional drift.

#### 14. II · Becoming

Separate a bright point from the upper-right quadrant of the circle. Stretch filaments back to its origin and form a triangle around the point. Move the cover right and tracks left. Branch faint amber lines across the ground like roots, neurons or a river delta.

#### 15. III · The Fall

Place the sleeve high on the left. Drop fractured gold lines beyond the lower edge into near-black stone streaked with rust and oxblood. Let lit fragments fall at different speeds. Hang the track numbers from a narrow vertical line that continues well past the last song into uncomfortable empty space.

#### 16. IV · Holding

Curve those descending lines into a wide bowl beneath the sleeve. Frame the list with two subtle arcs. Slow the fragments, settle them into the bowl and let them glow. Bring copper, honey and burnt umber close around the reader.

#### 17. V · Return

Open the bowl into concentric ocean ripples. Center the cover above a horizontal gold horizon. Break its reflection into engraved strokes below. Use a large open title and a balanced tracklist underneath. Merge the separate filaments into one surface as the visitor scrolls.

#### 18. VI · Ceremony I

Place the cover inside six fine concentric rings, each carrying one of the book’s phase symbols. Turn the outer rings very slowly in opposite directions under low amber light. Space the numbers like a printed ceremonial program. Draw only from the work’s symbols and approved imagery. Never invent Indigenous iconography or claims of authenticity.

#### 19. VII · Ceremony II

Start on the deepest black of the journey. Expand a point of white gold behind the final sleeve. Bring rings, cracks, engraved contours and suspended particles into view together, then align them into one image. Let the light expose ivory fibers in the stone.

#### 20. Continuous movement transitions

Draw the connections across section boundaries. Give each transformation room to read without long empty stretches.

| Passage | Shape carried forward |
|---|---|
| Being → Becoming | A point escapes a circle |
| Becoming → Fall | Branches snap and descend |
| Fall → Holding | Falling lines curve into a vessel |
| Holding → Return | The vessel opens into ripples |
| Return → Ceremony I | Ripples form ceremonial rings |
| Ceremony I → Ceremony II | Rings align and concentrate light |
| Ceremony II → ending | Light reveals paper fibers |

#### 21. Record sleeves

Light one narrow edge, add a fine printed texture and cast a shadow consistent with each scene. Let pointer movement shift perspective slightly and catch metallic details. Selecting the cover opens a full-screen view with zoom, credits and a clear return to the same sleeve. Preserve the original image files.

#### 22. Tracklist typography

Use liner notes as the model. Set small gold numbers, warm ivory titles, delicate italic translations and right-aligned verified durations. For example, a row could read as follows.

```text
01    Song title                      04:12
      English translation
```

Omit unknown durations. Underline the active row in gold and replace its number visually with a small waveform. Keep the accessible track number. Leave inactive rows free of boxes and clusters of buttons.

#### 23. Quotations

Compose each approved quotation within its scene. Suspend The Fall’s lines in a narrow column over the abyss. Nest Holding’s inside the bowl. Center Return’s over the horizon. Check long lines against artwork and reading order on mobile.

### IV. Listening

#### 24. Persistent player

After playback begins, reveal a translucent charcoal strip with a faint gold top edge. Arrange the sleeve, song and movement, hairline progress track with a lit playhead, previous, pause, next and elapsed/total time from left to right. Split into two accessible rows on phones. Allow dismissal when stopped. Keep page content reachable above it.

#### 25. Full-screen listening

Expand the player into a sharp centered cover surrounded by a soft field drawn from its dominant colors. Put the song title underneath and controls in the lower quarter. After several idle seconds, fade the controls. Restore them on movement, touch or keyboard input and keep them visible during keyboard focus.

#### 26. Audio-reactive gold

Analyze actual audio locally. Bass gently modulates the broad background light. Midrange changes filament density. High frequencies pick out occasional points along gold edges. Limit brightness changes for prolonged listening. Avoid flashes and equalizer bars. Keep a composed static scene when analysis is unavailable.

#### 27. Stillness

Fade out the sleeve and recede the controls. Leave one tiny gold circle breathing slowly at the center of a near-black screen. Keep playback uninterrupted. Tap or use the keyboard to restore controls. Hold the circle still under reduced motion.

#### 28. Ceremony mode

Use playback position to reveal one symbol, connect fine geometry to it, then dissolve the finished illustration into darkness. Choose the symbol for the movement. Seeking forward or back should land on the same composition at the same timestamp.

#### 29. Environmental sound

Begin in silence until the visitor opts in. Move from distant ocean to granular shifting paper, low sustained resonance during descent, a widening stereo field at the music entrance and the familiar ocean on return. Fade ambience out when a recording begins. Keep the sound toggle available throughout.

#### 30. Album continuity

With approved recordings, play in album order. At a movement boundary, recede the cover, leave its symbol, transform the connecting artwork into the next symbol and reveal the new sleeve. Keep audio flowing through the visual change. Offer stops after the current song or movement.

#### 31. Remembered listening position

Near the music entrance offer “Continue listening” with the previous song and saved timestamp. On explicit selection restore recording, time and presentation mode. Never start playback merely because the visitor returned.

#### 32. Device playback

Send verified title, artist, album and artwork through the Media Session API. Support headset play/pause, previous, next, lock-screen art and seeking where available. Check interruption recovery, slow connections and actual audio on physical iPhones and Android devices. Record device and browser details.

### V. Lyrics and reading

#### 33. Lyric manuscript

Expand lyrics directly below the selected song. Connect the active row to its first stanza with a narrow gold line. Use generous margins and clear stanza breaks on the same dark surface. Keep the sleeve in context and preserve playback while opening and closing the text.

#### 34. Quechua and English

On wide screens align corresponding stanzas at the top of each row, original left and English right, even when line counts differ. On phones place each translation directly after its original. Offer Original, English and Both. Preserve diacritics and credit the actual language contributors. Publish reviewed material only.

#### 35. Synchronized lyrics

With verified timings, light the sung line in warm gold. Keep surrounding lines readable in muted ivory. Ease the current stanza toward the center. Select a line to seek. Manual scrolling suspends following and exposes a “Follow lyrics” control to resume it.

#### 36. Book and song connections

Mark a verified correspondence with a small symbol in the lyric margin. Open an ivory panel with the approved passage and chapter reference over the dark page. Keep music playing. Link back to the precise lyric and allow the reader to reach the corresponding song from the passage.

#### 37. Book sample

“Read a passage” opens the cover into an approved manuscript sample. Give desktop readers facing pages, wide outer margins, small-cap chapter headings, a restrained initial and page numbers. On phones provide a continuous column, adjustable type and optional dark background.

#### 38. Audiobook

Place a distinct audiobook entry beside reading. Show the book, current chapter and narration progress. Include chapter selection, speed, 15-second jumps and sleep timer. Store narration progress separately from music.

#### 39. Reading memory

After reading begins, let a slender burgundy or dark-gold ribbon project between the pages. Make it a keyboard-accessible bookmark that returns to the saved passage even after the text reflows.

#### 40. Purchasing

Set a quiet colophon beneath the book with available formats drawn from Hardcover, Paperback, Ebook and Audiobook. Each goes to its verified purchase or reservation destination. Omit unconfirmed options.

### VI. The ending

#### 41. Artist portrait

Begin with the face barely present in stone. Resolve engraved marks into eyes first, then the rest of the face. Hold a clear, intimate portrait at the midpoint. Dissolve its edges into the gold particles seen earlier as the visitor continues.

#### 42. The human behind the work

Place the artist’s name and existing statement alongside the resolved face. Use the quietest typography of the dark section. Clear away competing symbols. Set credits and verified links discreetly below.

#### 43. Final transformation

Lift the portrait particles into the fibers of returning ivory paper. Draw darkness back at the edges. Repeat the original engraved ocean with its breaker gone and the surface still. Fill the original fracture with one continuous gold seam.

#### 44. Final sentence

Give nearly a full viewport to a small open circle above the centered closing lines.

> The ground<br>
> was never gone.

After a generous gap, set “You were the water the whole way down.” Let calm water occupy only the lowest strip. Keep other large type, competing illustration and sales invitations outside this moment.

#### 45. Begin again

Return to the opening composition with the cover fracture filled in gold, the ocean still and a trace of darkness beneath translucent paper. Select the sixth symbol and show Return’s exchange. Restore focus to the book. Choosing Being restarts the full cycle.

### VII. Whole-site art direction

#### 46. Material palette

| Material | Starting color |
|---|---|
| Warm ivory paper | `#F3E7CF` |
| Illuminated paper | `#FFF6E5` |
| Walnut ink | `#302318` |
| Deep charcoal | `#0C0D0E` |
| Black stone | `#151515` |
| Antique gold | `#B99450` |
| Illuminated gold | `#E8C987` |
| Copper | `#A56640` |
| Dark oxblood | `#4A2523` |
| Warm white lettering | `#F2E9D8` |

Vary the proportions by movement. Draw additional hues from the approved artwork and verify text contrast against the rendered surface.

#### 47. Typography

Use Cormorant Garamond for literary display. Test a sturdier companion serif for sustained reading if fine strokes disappear. Start with these desktop ranges, then tune optical sizing, line breaks, proportional spacing and restrained small caps across widths.

| Role | Size in CSS pixels |
|---|---:|
| Monumental titles | 100–180 |
| Opening dialogue | 56–80 |
| Movement headings | 54–88 |
| Quotations | 28–42 |
| Song titles | 21–27 |
| Reading text | 19–23 |
| Supporting labels | 13–16 |

#### 48. Light direction

Light the book, fibers, torn edges and engraving from the upper left. During descent, let the external light weaken while the cracks illuminate nearby surfaces from within. Gradually return to external sunlight at the ending.

#### 49. Navigation

On entering music, reveal a thin vertical gold thread at the right edge of desktop screens. Illuminate the current symbol and show names on hover or focus. On mobile, a circular control opens a full-screen movement index. Withdraw the thread during dedicated listening and the final sentence.

#### 50. Phone compositions

Stack compact title and sound controls, a centered book with visible thickness, the two voices, the gold invitation and a slim phase diagram. Continue the ocean underneath. For each movement, plan a portrait illustration around nearly full-width artwork. Fit the heading and quotation into that illustration and give tracks a comfortable reading column below.

#### 51. Ultrawide compositions

Between 1920 and 3440 pixels, constrain the central relationship between artwork and text. Extend engraved landscapes, stone and gold structures out to the screen edges. Look for excessive gaps between the sleeve and its tracks.

#### 52. Motion

| Gesture | Starting timing |
|---|---|
| Button response | 150–220 ms |
| Symbol selection | 350–500 ms |
| Text appearance | 700–1100 ms |
| Image emergence | 1.5–2.5 seconds |
| Environmental breathing | 12–20 seconds |
| Ceremonial rotation | 3–6 minutes |
| Major transformations | Reversible scroll progress |

Remove unrelated bouncing, random flashes, excess blur and automatic changes that interrupt reading. Support pause and resume.

#### 53. Reduced motion

Choose finished still compositions for every moving scene. Show the fracture at its most expressive opening, align the rings deliberately, resolve the face fully and hold the final ocean still. Ensure all text and controls remain available without animation.

#### 54. Accessibility

Use double gold focus outlines on dark surfaces and dark ink outlines on paper. Give interactive elements comfortable touch targets. Check keyboard order, accessible names and focus restoration in tracklists, reading, navigation and playback. Quiet the textures beneath small text. Test all actions and reading order at 200% zoom against WCAG 2.2 AA.

### VIII. Engineering and final refinement

#### 55. Performance

Load opening art, essential typography and controls first. Prepare the music entrance near the fracture and larger sleeves just before each scene. Stop offscreen animation loops. Provide lower-resolution art and simpler effects on constrained devices. Compare measured loading and responsiveness with Q02.

#### 56. Shared catalog

Supply both entrances from one catalog of movement and track IDs, titles, translations, symbols, artwork, ordering, durations, audio availability, lyrics, credits, release dates, time zones and approved destinations. Change one title or release state and confirm both routes agree. Keep unreleased masters outside public files.

#### 57. Standalone Wave entrance

At `/Wave/`, raise a gold wave from a black ocean behind the enormous title. Set the seven-movement constellation below. At the upper edge place “From the book *The Machine Beneath* ↑” linking to the book. Continue into the same seven worlds as the main route.

#### 58. Release, sharing and discovery

Give every movement and available recording a durable address. Candidate aliases include `/Wave/#being`, `/Wave/#becoming`, `/Wave/#the-fall`, `/Wave/#holding` and `/Wave/#return`. Preserve existing album hashes. Test direct entry, refresh, back navigation and playable timestamp links. Compose social images from approved covers, movement names and gold type. Verify release status, streaming links, canonical metadata, structured data, sitemap and actual sharing previews.

#### 59. Automated visual inspection

Capture 320×568, 390×844, 430×932, 768×1024, 1024×768, 1440×900, 1920×1080, 2560×1080 and 3440×1440. Include every opening phase, transition midpoint, movement, listening state and ending. Flag text collisions, clipped controls, missing images, overflow, background seams and broken navigation. Assemble a contact sheet in journey order. Extend the existing [browser checks](Wave/tools/README.md) and record which cases actually ran.

#### 60. Director’s cut

Experience the entire journey uninterrupted. Compare three temporary edits with the full version, changing one thing at a time.

1. Remove atmospheric particles.
2. Remove decorative interface elements and secondary copy.
3. Disable nearly all autonomous animation.

Keep cuts that strengthen the work while preserving access and essential information. Review again in silence and with sound on a phone and a large desktop. Can a visitor feel the connection between book, separation, music and recognition without reading an explanation? Record which details made that possible.

## Roadmap

### Visual review of the demonstration edition

The strongest image is the change in the shore. At the opening it breaks through the paper beneath the book. At the end the same water lies almost flat beneath “The ground was never gone.” Keep those two frames together when judging revisions. The middle has the most room to grow. The sleeves tell seven different stories, yet each movement ends on the same bank of buttons and sliders. By the third movement I was anticipating the controls before I had finished reading the verse.

- [ ] **V01 · Clear the phone margins (D49–D50).** At 390×844 on both entrances, scroll until the second track in Being, “Pukllay”, sits near the bottom of the screen. The circular movement index covers part of its duration. Reserve space for the index outside the time column or dock it beside the sound control in a shared strip with space below the last row. Check every digit as rows pass both controls at 320, 390 and 430 px, including expanded words and active playback.
- [ ] **V02 · Give the music one place to play (D24–D25).** Try one compact player that appears when a track starts. Leave a clear play action, the demo label and a listening entrance in each idle movement. Carry the playing title, pause and seek controls across movement boundaries. Keep volume and queue controls within one action. Compare the current and proposed versions while reading silently from Being through The Fall, then while playing Being into Becoming. Can a reader tell which song is playing and which movement they are browsing at a glance?
- [ ] **V03 · Let the artwork shape the page (D13–D20).** Start with Holding and Return. On the phone both stack a square sleeve, centered verse and list. Extend Holding’s sunset horizon into the margins and let the verse sit in the still space above it. In Return, align the river’s reflection with the center of the verse and let the first track break that symmetry. Keep the original sleeves intact. Compare the two screens with headings covered and motion paused. Their silhouettes should tell you where you are.
- [ ] **V04 · Resolve the final circle (D43–D45).** Compare the current closing page with a version where the thread ends in the hollow circle from Being, reflected once in the pale water. Try a second version with only the words and shore. Keep the version that draws the eye to the sentence first and makes “Begin again” easy to find. Review the portrait, closing and reopened book in sequence at 390×844 and 1440×900 with motion enabled and reduced.

### One mark from cover to shore

**Direction for the demonstration edition.** Imagine following the printed crack with a fingertip. Halfway down the page, the finger is following a river. During a song it follows time. Back at the book it finds a fine gold repair in exactly the place it started. The visitor should be able to discover that connection in silence.

The checks here cover the demonstration edition. The shared implementation lives in `Wave/js/engraving.js` and `Wave/css/engraving.css`. The book uses CSS perspective, curved cloth strips, a recessed page stack and the existing foil masks. The landscape uses seven canvas drawings joined by a continuous set of engraved curves. The score follows the exact pitch, pan and timing formulas in `Wave/tools/studies.py`. Master recordings will need their own cue pass.

**Editing decision.** I compared The Fall, Holding and Return at 390×844 and 1440×900 in three forms. The original player repeated two bright horizontal sliders below every list. The sparse version gave the verse room but lost the horizon at the edge of Holding’s sleeve. The chosen version extends the horizon from the photograph and fades it behind the reading column. The space below The Fall stays dark for longer. The shorter gap between the ceremonies lets their circles open into the final fan.

#### Four decisions that change the whole experience

- [x] **A continuous line.** Trace the cover fracture as a curve with named points at its forks. Project those points onto the paper, shore and crest. During playback, illuminate the length of the line in proportion to elapsed time. Keep a conventional accessible seek control. Scrub backward, resize and reverse the scroll halfway through a transition. The same fork should stay identifiable.
- [x] **A continuous landscape.** Draw one long engraving in which the sea under Being becomes the storm over Becoming and the ravine of The Fall opens onto Holding. Sketch the whole silhouette in black and white first. Render overlapping sections near the viewport and keep all seven original sleeves available to inspect. Preserve direct links, ordinary scrolling and a readable HTML track list.
- [x] **A visual score for each track.** Mark phrase boundaries, rests and returns by ear. Give each cue a time, focal point, light direction and transition length. Derive the frame from audio time so a seek lands on the same composition as uninterrupted playback. Start with two contrasting demo studies. Reauthor cues against each approved recording when available.
- [x] **A shore that remembers.** Carry one detail from the last movement deliberately selected into the final water. Holding leaves a long band of sunset. Return brings a river mouth into view. Test both against the unmarked shore for readers who simply scroll. Keep the choice local to this visit and the closing words identical.

#### Thirteen decisions for the next design pass

- [x] **ART01 · Build the book in three dimensions.** Model the curved spine, beveled boards and recessed page block. Map foil roughness to the printed gold. A shallow drag should reveal page depth and move the reflection while the title stays readable. Use a still rendering when graphics acceleration is unavailable.
- [x] **ART02 · Give the voices different timing.** Hold Ocean on a steady baseline. Set Wave in shorter breath groups using the existing punctuation. Reserve space for the longest exchange so a reply never pushes the controls down. Check all six phases with motion paused.
- [x] **ART03 · Put the tear under the reader’s hand.** Anchor the first split to the printed crack even when the cover is tilted. Drive the curl, shadow and exposed dark paper from scroll position. Stop halfway and reverse slowly to check that both edges meet again.
- [x] **ART04 · Carry fibers into the crest.** Pick three recognizable strands at the torn edge and follow their tips into the wave engraving. Give /Wave/ a complete first frame with the strands already gathered. Keep every destination usable on arrival.
- [x] **ART05 · Direct seven silhouettes.** Give Being a still vertical reflection, Becoming a branching flash, The Fall a narrowing shaft, Holding a broad horizon, Return a winding river, Ceremony I inward rings and Ceremony II an opening fan of light. Cover the titles and compare all seven at thumbnail size.
- [x] **ART06 · Compose the pauses.** Give the gap after The Fall the most space. Leave a sliver of Holding’s first light within sight. Let the ceremonies meet almost edge to edge. Preserve the listener’s timing and free scrolling through both passages.
- [x] **ART07 · Follow the listener.** Use one compact player across movements. Keep the playing title visible while another sleeve is open. Expand into the current track’s scored scene and restore focus and reading position on close. Test browsing Return while Being plays.
- [x] **ART08 · Give sound a limited palette.** Let sustained energy lengthen the reflection and brief attacks catch individual engraved edges. Cap brightness and let silence settle to a still image. Keep text contrast steady during the loudest passage.
- [x] **ART09 · Set paired poetry.** Preserve authored line breaks and align Quechua and English at stanza starts. On narrow screens stack each pair. Let a listener visit a linked passage and return to the same line. Use approved translations and timing for publication.
- [x] **ART10 · Reveal the face through negative space.** Let the last fan of light define the brow and nose of the existing silhouette. Clear the field behind the artist’s words. Compare the moment of recognition with the portrait shown immediately.
- [x] **ART11 · Change the second opening.** Let the closing circle contract into the first point of the repaired seam on Begin again. Match the original cover position exactly. Compare first and second visits side by side with all motion disabled.
- [x] **ART12 · Compose for the hand.** Choose a focal crop for each scene at phone width. Reserve a thumb zone for playback and navigation clear of durations and verse. Give reduced motion a sequence of deliberately framed stills. Check the Pukllay overlap from V01 at 320, 390 and 430 px.
- [x] **ART13 · Edit the whole sequence.** Watch the journey at reading speed with audio, in silence and with reduced motion. Compare the current page, the proposed engraving and a spare version using only type, sleeves and the line. Cut any effect that makes a phrase harder to finish or the next action harder to find.

**First prototype.** Build The Fall → Holding → Return and its echo on the closing shore. This stretch tests the darkest image, the longest pause and the most personal payoff. Compare at 390×844 and 1440×900. Ask a fresh reader to find a song, keep it playing while exploring, and describe what they recognize on the final shore without prompting them about the line. Use that evidence to decide which ideas deserve all seven movements.

### Design status · 2026-12-17

The earlier 10/19/31 estimate counted groups without listing the individual IDs. This audit assigns those IDs explicitly. Checkboxes in the completion log above record past revisions. Use this list for current design status.

**All 60 have an implementation in the demonstration edition.** The owner authorized placeholders for missing material on 2026-12-17. The remaining production checks are tracked separately below. D21 and D22 still require approved material. The audit below separates completed design work from provisional media features and outstanding checks. The ten previously delivered targets are D01, D03, D04, D06, D11, D12, D42, D44, D45 and D57. D42 uses the existing Wave identity and statement. Confirm a personal attribution with the artist before publishing one.

[Pre-revision ZIP at 36dc5b9](https://github.com/lincolntonpersonaltrainer-masta/TheMachineBeneath/blob/ea08a8a67c50a5e7a1daf8c7da9d73fe90428be4/TheMachineBeneath-36dc5b9.zip) · [SHA-256](https://github.com/lincolntonpersonaltrainer-masta/TheMachineBeneath/blob/ea08a8a67c50a5e7a1daf8c7da9d73fe90428be4/TheMachineBeneath-36dc5b9.zip.sha256). The archive contains the tracked source and assets. Keep the ZIP off the live branch.

#### Demonstration edition · final 15 · 2026-12-17

The original checklist below describes the production criteria. Keep its open boxes until real media and external tests are available. These checks cover the preview scope.

- [x] **D21** Sleeve inspection shows the numbered plate with artist credit pending.
- [x] **D22** All 44 tracks have a playable timed study, a named instrumental cue beneath the title and a waveform while playing. The English cues are original subtitles, not verified translations.
- [x] **D26** Live FFT bands drive the wash, threads and points. Chromium detected a nonzero bass response from the rendered music.
- [x] **D30** The departing sleeve shrinks into its symbol. The gold contour contracts to a ring, changes its number of lobes and opens onto the incoming sleeve. Tested the last Being track into Sapalla and the song stop rule.
- [x] **D32** Music and narration have separate Media Session handlers. Verified the incoming title on the simulated device.
- [x] **D34** Original, English and paired reading modes show provisional Quechua vocabulary and glosses with an explicit review notice. No archived draft lyrics were used.
- [x] **D35** Four timed entries per study follow the pulse. Seeking, pause and resume use the same player.
- [x] **D36** Each study has a glyph that leads into a corresponding leaf. Companion music returns to the linked word.
- [x] **D37** Seven original fictional sample leaves follow a blue bowl, a lost button and the journey home. The reader identifies sample text.
- [x] **D38** Seven synthetic readings include chapter selection, jumps, playback speed, sleep and independent memory.
- [x] **D40** Four local format concepts show their treatment without accepting an order.
- [x] **D54** Chromium keyboard, dialog focus, horizontal bounds and axe-core 4.14.1 checks passed opening, Being and listening on both entrances at 390×844, 1440×900, 720×450 and 320×400. The last two used 2× pixel density.
- [x] **D55** Removed the screen-wide grain blend, isolated movements, detached closed manuscripts and kept all study audio on demand. In the final local reduced-motion sample, opening LCP was 620–788 ms and CLS stayed below 0.041. Maximum event durations of 208–384 ms still exceeded the 200 ms goal. These are lab observations, not field INP.
- [x] **D58** The preview preserves the release gate for actual recordings. Provisional dates are labeled. Seven copied movement URLs, landing pages, social images, sitemap and structured lists passed locally.
- [x] **D60** Retained the dark cut over The Fall. Reviewed sample page, narration, word cues, active gold and sleeve crossing at phone and desktop widths. Return and the last ceremony use the opening D again as their tonal center.

To withdraw placeholders set `preview` to false in Wave/catalog.json, run the catalog builder and remove demo assets from deployment. See Wave/tools/README.md. The samples are original demonstration material and carry no author, recording artist or translator attribution. Real publication still requires approved content, release zone and destinations, physical playback, live crawler checks and final human review.

#### Nineteen follow-ups

- [x] **D02** Derive the letter relief from the printed edges and restrict the moving highlight to warm metallic pixels. Rotation tested with touch emulation.
- [x] **D05** Separate the horizon, swell, breaker, hatching and stippled spray. Holding fans into foam and Return leaves calm water.
- [x] **D07** Attach the seam to a projected point on the binding. Verified registration at eleven widths.
- [x] **D08** Lift independently displaced paper slivers above the stone, casting shadows and closing in reverse.
- [x] **D09** Combine the torn mask with seeded fibers, dark cuts, gold lips and offset flecks.
- [x] **D10** Carry the line through the dark pause and fan 112 fine strands into the crest.
- [x] **D13** Suspend the opening sleeve in a breathing circle. A single gold bead departs as the reader leaves.
- [x] **D14** Connect the bright point and branching triangle with amber filaments.
- [x] **D15** Let fragments fall at different rates past a high sleeve, narrow quotation and extended track line.
- [x] **D16** Catch the grains in a copper bowl and set the quotation between curved edges.
- [x] **D17** Center Return over its broken reflection. Place the tracks below the horizon and let the highlights spread with scroll.
- [x] **D18** Surround the six symbolic rings with counter-rotating markings and open up the track spacing.
- [x] **D19** Gather the scattered grains and angled ellipses into a single illuminated rim.
- [x] **D20** Draw the six connecting engravings as their boundaries enter view. Reverse on upward scroll and show complete marks under reduced motion.
- [ ] **D21** Sleeve lighting, focal zoom, keyboard return and artwork credit display work. Supply verified sleeve credits in Wave/catalog.json.
- [ ] **D22** Playing waveform, gold underline, measured duration and translated subtitle layout work. Supply reviewed title translations and approved recordings or verified durations. The archived lyric stanzas do not establish translated track titles.
- [x] **D23** Place the Fall quotation in the vertical gap, Holding inside the bowl and Return on the central axis above the horizon.
- [x] **D41** Resolve the silhouette from the brow, hold the face while reading and disperse its engraved strokes on departure.
- [x] **D43** Carry the same sampled grains across the torn boundary and settle them as short marks in the ivory sheet.

Physical-device testing remains under Q03. Run `python Wave/tools/journey.py` against the local server for both routes. Run `python Wave/tools/liner_check.py` for the D21–D22 fixture. That check intercepts requests in its browser and uses silent test audio. It never writes example credits or tracks into the site.

#### Audit of the 31 · Codex · 2026-12-17 UTC

Checkmarks here describe implemented features. A silent test file demonstrates behavior only. The public site has no approved recordings, lyrics, excerpts, narration or purchasing destinations.

- [x] **D24** Persistent sleeve and transport with dismissal when paused and a compact phone layout.
- [x] **D25** Center the sleeve against a wash sampled from its own print. Restore idle controls on input.
- [ ] **D26** Bass light, midrange filaments and high-frequency points use local analysis where supported. Check dynamics with real recordings.
- [x] **D27** Stillness leaves a breathing point after idle. Reduced motion holds it steady.
- [x] **D28** Movement-specific geometry traces and dissolves by playback fraction. Without audio the view is an engraved still.
- [x] **D29** Opt-in stereo surf, paper grains, filtered resonance and automatic ducking. Verify the final mix with masters.
- [ ] **D30** Queue crosses albums and supports both stopping rules. Test real boundaries and refine the symbol handoff against the recordings. No gapless guarantee.
- [x] **D31** Restore a saved track, position and listening mode only on request.
- [ ] **D32** Media Session metadata and controls implemented. Artist, physical iPhone and Android playback, headset, interruption and slow-network checks remain.
- [x] **D33** In-place manuscript below the track with stanza breaks and gold rule.
- [ ] **D34** Paired text, three reading choices and credit field ready. Await reviewed Quechua and English.
- [ ] **D35** Highlight, seek and follow controls work with fixture timings. Await verified cue times.
- [ ] **D36** Two-way line and passage navigation preserves playback. Await approved correspondences.
- [ ] **D37** Facing pages, continuous phone column, size and ink controls implemented. Await excerpt permission and final typesetting.
- [ ] **D38** Separate chapter player, speed, jumps, timer and memory implemented. Verify against supplied narration.
- [x] **D39** Keyboard bookmark saves the page ID independently of font size.
- [ ] **D40** Format links render only for supplied HTTPS destinations. Verify publisher links before enabling.
- [x] **D46–D48** Shared paper and stone palette, optical scale, upper-left sleeve highlights and interior fissure light.
- [x] **D49** Thread and phone index tested with movement changes and focus return.
- [x] **D50–D51** Portrait Return puts the words over the horizon. Central page widths and book geometry checked through 3440 px.
- [x] **D52–D53** Timed pause and resume, reversible scroll marks, quiet reduced-motion scenes and still listening tested.
- [ ] **D54** Focus outlines, skip link, dialog focus return and touch controls implemented. A 720 × 450 reflow check does not establish WCAG AA or replace a full 200% zoom audit.
- [ ] **D55** Lazy sleeves and engravings, sleeping background canvases, constrained pixel density, explicit cover dimensions and sampled backdrop. Local Chromium reduced-motion runs at 390 × 844 showed CLS 0.166 then 0.040 and LCP 836 ms after sizing. At 1440 × 900 the listening click went from 328 to 168 ms, movement jump still 264 ms. These individual Event Timing samples are not field INP. Continue profiling Q02.
- [x] **D56** Wave/catalog.json supplies both HTML entrances and client data. Stable IDs, optional offset release instant, streams, media and credits. Rebuilding twice preserves bytes and leaves lyric drafts untouched.
- [ ] **D58** All seven original sleeve cards, share destinations, structured lists, sitemap, canonical links, aliases and timestamp invitations verified locally. Confirm release zones, live crawlers and streaming URLs before release.
- [x] **D59** journey.py passed both routes at all nine requested sizes plus 844 × 390 and the timed motion check. proofs.py and supplementary captures covered six phases, six boundaries, listening modes, return, index, direct entry, reload and history. Ten review sheets. Ground scans at 390 and 1440 flagged vertical edges and desktop closing ocean lines for visual review. These are sampled layouts, not full collision detection.
- [ ] **D60** Compared four versions of The Fall at 390 and 1440. Removed the overlay haze there so the descending strokes read against black. Retained the thread because removing secondary marks erased the route back. Kept motion in the crossing where falling grains become the bowl. The same line in the opening seam and final page carries the connection in silence. Finish human listening review with the actual music and physical phones.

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
