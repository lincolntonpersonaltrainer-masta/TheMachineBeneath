# Seam audit

Finds straight horizontal/vertical brightness steps in the page background
(clipped gradients, tile seams, overlay rectangles).

1. `node seam-audit-render.mjs http://localhost:3000/ out.png 1440 900`
   (needs playwright installed; set CHROME_EXE to a Chromium executable).
   Renders the unlocked page with content hidden so only ground layers remain.
2. `python seam-scan.py out.png` lists candidate seams as document coordinates.
   Vertical hits at the book cover's left/right edges are expected.

## Journey checks

From this directory, run `python journey.py` against the local server. Install
Python Playwright and Chromium first. Set `SITE_URL` for a different server
origin and `CHROME_EXE` for a specific browser binary. The script otherwise
uses Chromium on PATH or the Playwright browser. The seam renderer above
uses Node Playwright, and the scan requires Pillow and NumPy.

The script prints a temporary screenshot directory and checks both routes
at ten viewport sizes. It exercises the book, threshold, movement links,
artwork, track count, ambient toggle, listening dialog, portrait and return.
A final pass checks keyboard selection and the timed reply with motion enabled.
Run with assertions enabled. A passing toggle check confirms UI state only.
Check audible output, device interruptions and lock-screen behavior separately
on physical phones.

## Editing the public edition

Edit Wave/catalog.json and run `python Wave/tools/rebuild_albums.py` from the
repository root. Commit catalog.js and both HTML files with the source.
Treat slugs and track IDs as permanent addresses. Release
dates use visitor-local midnight unless an explicit releaseAt ISO timestamp
with offset is supplied. Every catalog field is public. Never stage future
recordings, private URLs, draft lyrics or unverified attributions.

Album fields include artist, artworkCredit and streams (label and verified HTTPS url). Tracks accept english,
seconds, audio (relative to Wave/ or HTTPS), languageCredit and lines.
Each line pairs q and e. Use newlines within either string for uneven
stanzas, stanza=true for extra space, start for verified seconds and page
for a corresponding book page id. The book holds pages with id, chapter,
text, narration chapters with id, title, src and formats with label and
verified HTTPS url. Leave absent material empty. Use `python Wave/tools/liner_check.py`
to exercise these paths with temporary in-browser data and silent audio.

## Review and discovery

With the repository served on localhost port 3000, run
`python Wave/tools/cards.py` after changing any sleeve, movement name or
glyph. The build script generates the landing pages and sitemap. The cards
script renders the 1200 × 630 JPEGs. Each listening view shares its own
landing page because crawlers cannot distinguish hash fragments.

Pass the directory printed by journey.py to `python Wave/tools/proofs.py DIR`.
It adds the five later opening phases, threshold, six interludes, listening
states, indexing and navigation checks and creates sheet-WIDTH.jpg files.
The four comparison images at 390 and 1440 use temporary browser styles.
Run the seam scan separately. The screenshots show intermediate review
states, and regenerated images can vary with fonts and animation timing.

## Demonstration edition

The catalog switch `preview` loads 44 individually scored instrumental studies,
four timed Quechua and English word pairs per track, seven fictional leaves,
synthetic readings and a local format chooser. These demonstrations are
independent of the archived lyrics. The subtitles are study names, not
translations. No artist or translator is attributed. No orders are taken.
Set preview to false and rerun rebuild_albums.py to switch off all samples.
Remove the generated study assets from the deployment when retiring them.
Real tracks always retain the release gate. Never use it to protect private files.

Run studies.py with NumPy and FFmpeg built with libflite to render the local
MP3s. Run study_check.py with the preview enabled to test narration, manuscript
navigation, real signal analysis, cross-movement playback, Media Session and
the stop rule. liner_check.py tests the production branch with intercepted
fixtures. access_check.py exercises keyboard and reflow. Set AXE_JS to a local
axe.min.js for WCAG rule scans. The doubled pixel density checks simulate
reflow, without browser chrome or physical device testing.
