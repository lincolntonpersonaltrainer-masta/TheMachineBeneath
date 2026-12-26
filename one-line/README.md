# One Line

A separate interpretation of The Machine Beneath. Nothing outside this folder was changed.

The visitor draws one line across the book's paper. The paper tears along it. The same line becomes the sea, the ring of Being, the bolt of Becoming, the shaft of The Fall, the horizon of Holding, the river of Return, the rims and the dawn of the two Ceremonies, then the artist's profile, and at the end the gold seam that closes the page. Every form is computed from that visitor's line, so "You were the water the whole way down" is a statement of fact.

## Run it

From the repository root, because fonts, covers, plaster and studies are read in place from `../Wave` and `..`:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Open `http://127.0.0.1:8765/one-line/`.

## Files

| File | What it does |
|---|---|
| `index.html` | Written by `build.py` from `../Wave/catalog.json`. Edit the script, not the page |
| `shapes.js` | The line, its layout on each screen shape, song positions, the seven printed figures |
| `gl.js` | WebGL 2. Strands, dust, skies and water that reflect the line, torn paper |
| `sound.js` | Off until asked. Reads the line as eight notes and plays them differently in each movement |
| `main.js` | Drawing, scroll, songs, print, link |
| `face.js` | Profile traced from `../Wave/assets/wave-persona.webp` |

## What is kept, and what is new

- Book text, quotes, titles, track order, credits and dates come from the existing site. All seven sleeves open unaltered.
- Songs play the existing instrumental studies and say so. Dates are marked provisional.
- New interface copy, for the author to approve: "Draw a line across the page." "Your last line held." "This was one line." The placing of the six Ocean and Wave exchanges along the descent is also new.
- Left out on purpose: the invented sample leaves, the synthetic narration, the word studies and the format concepts. They are placeholders, and this version has no need of them.

## Access

Everything works by keyboard: "Draw one for me" draws, "Go through it" descends, "All songs" lists all 44. A device set to reduce motion starts with a finished still for each scene, and "Play motion" starts it moving. Motion can be paused. Lightning strikes once every 3.8 seconds with one softer echo, to stay well under three flashes a second. The line lives in the visitor's browser and in the link they choose to copy, nowhere else.

`?quality=0.6` fixes the canvas scale for repeatable captures, and `&t=12` holds the clock.

## Review

One independent judge reviewed three rounds: no, no, then yes with no blockers. The quick polish it listed was done afterwards and checked in Chromium, but the judge has not seen those last changes.

Still open: the balance of the sound by ear, real frame rate, physical phones, screen readers. Two of its smaller notes remain. On phones, playing a song makes the strands swell into the "See the sleeve" row, and a bright strand can pass behind some of the Wave's replies.
