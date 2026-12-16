# Seam audit

Finds straight horizontal/vertical brightness steps in the page background
(clipped gradients, tile seams, overlay rectangles).

1. `node seam-audit-render.mjs http://localhost:3000/ out.png 1440 900`
   (needs playwright installed; set CHROME_EXE to a Chromium executable).
   Renders the unlocked page with content hidden so only ground layers remain.
2. `python seam-scan.py out.png` lists candidate seams as document coordinates.
   Vertical hits at the book cover's left/right edges are expected.
