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
at seven viewport sizes. It exercises the book, threshold, movement links,
artwork, track count, ambient toggle, listening dialog, portrait and return.
A final pass checks keyboard selection and the timed reply with motion enabled.
Run with assertions enabled. A passing toggle check confirms UI state only.
Check audible output, device interruptions and lock-screen behavior separately
on physical phones.
