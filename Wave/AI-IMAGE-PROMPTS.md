# AI Image Prompts — The Wave

Generate each image, name it EXACTLY as shown, and drop it into the listed folder.
The site uses these filenames directly — no code changes needed. All current files
are procedural placeholders; replacing them upgrades the page instantly.

Shared style suffix (append to every prompt):
> dark kintsugi aesthetic, near-black charcoal stone, warm gold #c4a44a accents,
> cinematic soft light, film grain, no text, no watermark

---

## 1. `assets/tear-paper.png` (transparent PNG, 2560×760)
Torn cream parchment paper occupying the top of the frame, ripped edge forming a
valley that plunges deepest at the outer sides and rises so a dark mountain-peak
of empty space cuts up into the paper at the center. Fibrous deckled torn edge
with tiny paper fibers. Thin gold kintsugi cracks running through the cream paper
toward the torn edge, gold leaf flecks along the rip. Everything below/inside the
tear must be fully transparent (alpha).

## NEW — background plates (the page reads these and animates their cracks)

### `assets/bg-top.jpg` (2560×1600, landscape)
Vast wall of near-black cracked charcoal stone seen straight-on, a network of
thin glowing gold kintsugi veins branching downward from the top edge like
lightning frozen in rock, veins brightest near the top and fading toward the
bottom, the bottom third dissolving to almost pure black. Subtle mineral
texture, no objects, no horizon.

### `assets/bg-mid.jpg` (1024×1024, MUST tile seamlessly)
Seamless tileable texture of near-black cracked slate, extremely subtle — faint
dark fissures only, one or two barely-visible hairline gold cracks, very low
contrast, no bright spots, no vignette (it repeats across the whole page).

### `assets/bg-bottom.jpg` (2560×1600, landscape)
Near-black cracked stone ground lit from below by dawn: molten orange-gold
light seeping up through a web of cracks, brightest warm glow along the bottom
edge like embers under the surface, fading to pure black at the top third.
No sun, no sky, no horizon — only lit cracks in dark stone.

---

## 2. `assets/stone.jpg` (1600×1600, seamless tile if possible)
Extreme close-up of near-black cracked slate stone, subtle dark fissures,
faint mineral texture, very low contrast, moody. (This tiles behind everything —
keep it dark and even, no bright spots.)

## 3. `assets/covers/01-being.jpg` (1024×1024)
A perfect glowing golden ring of light hovering over a dark misty sea at night,
thin luminous reflection column on the water, deep black sky.

## 4. `assets/covers/02-becoming.jpg` (1024×1024)
A single branching vein of golden lightning frozen mid-strike descending through
pure darkness, delicate filament branches, ember glow around the bolt.

## 5. `assets/covers/03-fall.jpg` (1024×1024)
Massive dark storm clouds swirling into a vortex, a single narrow seam of
golden-white light splitting the storm vertically, ominous and vast.

## 6. `assets/covers/04-return.jpg` (1024×1024)
A dark valley at dawn seen from above, a winding river reflecting molten gold
light leading toward a low warm sun on the horizon between black ridgelines.

## 7. `assets/covers/05-ceremony-1.jpg` (1024×1024)
Looking straight down into a black circular void or well, faint gold-lit rim of
cracked stone, one tiny ember of warm light glowing far at the bottom.

## 8. `assets/covers/06-ceremony-2.jpg` (1024×1024)
Warm amber dawn breaking over a dark horizon, a faint translucent golden circle
hanging in the sky above the sun, embers drifting upward.

## 9. `assets/wave-persona.png` (1024×1024, can be square — site crops to circle)
Profile silhouette of an androgynous figure facing right, made of dark smoke and
shadow, edge of the face rim-lit with a fine line of molten gold, dissolving into
darkness, mysterious and serene.

---

## Book → Wave seam (generated, not AI)
`assets/tear-mask.png`, `assets/tear-edge.png` and `assets/bg-top-stone.jpg` are
produced by `Wave/_gen_tear.py` (run it from the `Wave` folder). The mask cuts the
torn bottom edge into the book's paper; the edge overlay adds fibre rim, gold leaf,
glow, shadow and trailing cracks from the same curve; the stone plate is
`bg-top.jpg` with its painted paper band cropped off. The mask is inlined as a
data URI in `merge.css` (regenerate it if you rerun the script — see the
`--tear-mask` token). `tear-paper.png` is no longer used by the merged page.

## The wound (generated, not AI)
`assets/wound-mask.png`, `assets/wound-edge.png` and `assets/paper.jpg` come from
`Wave/_gen_wound.py`. The mask is subtracted from the book stage's paper so a
fracture opens beneath the cover; the overlay adds fibres, shadow and deep gold
along the same lips. The mask is inlined as `--wound-mask` in `wound.css`.
