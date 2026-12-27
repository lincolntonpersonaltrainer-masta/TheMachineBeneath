# One Line

A separate interpretation of The Machine Beneath. Nothing outside this folder was changed.

A page that sells one thing in three forms: the book, the audiobook and the music. It is about six screens long.

1. **The opening.** The book, what it is, "Get the book" and "Play the journey".
2. **The journey.** One screen that plays for about 100 seconds: seven movements, 44 songs and "Who is the Wave?". Watch it, tap a symbol, swipe or use the arrow keys, or scroll on.
3. **Two voices.** Six exchanges between Ocean and Wave, a tap each.
4. **Three ways in.** The book, the audiobook, the music.
5. **The ground was never gone.** The line mended in gold, and a last way to buy.

"Get it" stays in the header all the way.

One line crosses the book's paper, and visitors can draw their own. The paper tears along it. The same line becomes the sea, the ring of Being, the bolt of Becoming, the shaft of The Fall, the horizon of Holding, the river of Return, the rims and the dawn of the two Ceremonies, then the artist's profile, and at the end the gold seam that closes the page. Every form is computed from that visitor's line, so "You were the water the whole way down" is a statement of fact.

## Run it

From the repository root, because fonts, covers, plaster and studies are read in place from `../Wave` and `..`:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

Open `http://127.0.0.1:8765/one-line/`.

## When a song plays

The words step back, the title appears, and the song performs its movement. Every note is one event, and it leaves something behind.

| Movement | What a note does | How the song ends |
|---|---|---|
| Being / Fullness | Sets a bead on the ring | The beads join into one star |
| Becoming | Strikes the ground and leaves a branch | One lightning tree |
| The Fall | Breaks a piece off a whole ring | The last piece falls and nothing is left |
| Holding | Lights a fire on the shore as night comes | A coast of fires under stars |
| Return | Sets a lantern on the river | The lanterns reach the sun |
| Ceremony I | Throws a spark from the ember to the rim | A crown of stars |
| Ceremony II | Opens one ray | The full dawn |

Moving the pointer, tapping or pressing a key brings the words back. The first tap only does that. The notes are read from the recordings. After replacing or adding a recording, run `python3 score.py` (needs numpy and ffmpeg). A song without a score still plays, and the page moves as it does in silence.

## Connect the shop

Put the links, and prices if wanted, in `offers.json`, then run `python3 build.py`. A button without a link says that it is not on sale here yet.

## Files

| File | What it does |
|---|---|
| `index.html` | Written by `build.py` from `../Wave/catalog.json`. Edit the script, not the page |
| `offers.json` | Shop links and prices. All empty for now |
| `shapes.js` | The line, its layout on each screen shape, song positions, the seven printed figures |
| `gl.js` | WebGL 2. Strands, dust, skies and water that reflect the line, torn paper |
| `score.py`, `scores.json` | Listens to every recording and writes down when each note falls, how high, on which side and how strong |
| `sound.js` | Off until asked. Reads the line as eight notes and plays them differently in each movement |
| `main.js` | Drawing, the timed journey, songs, print, link |
| `face.js` | Profile traced from `../Wave/assets/wave-persona.webp` |

## What is kept, and what is new

- Book text, quotes, titles, track order, credits and dates come from the existing site. All seven sleeves open unaltered.
- Songs play the existing instrumental studies and say so. Dates are marked provisional.
- New interface copy, for the author to approve: the sentence under the headline, "Two voices share this book." and its paragraph, "Three ways in." and the line under each offer, and the button labels. The six Ocean and Wave exchanges are word for word from the earlier book pages in this repository.
- Left out on purpose: the invented sample leaves, the synthetic narration, the word studies and the format concepts. They are placeholders, and this version has no need of them.

## Access

Everything works by keyboard: the symbols and arrow keys move through the journey, "Draw one for me" draws, "All songs" lists all 44. The journey never starts by itself when motion is reduced. A device set to reduce motion starts with a finished still for each scene, and "Play" starts it moving. Motion can be paused, and with reduced motion a song adds its marks without flashes, camera moves or hidden words. Lightning strikes once every 3.8 seconds with one softer echo. While a song plays it follows the notes, and the sky flashes at most once every 0.4 seconds however fast the music is. The line lives in the visitor's browser and in the link they choose to copy, nowhere else.

`?quality=0.6` fixes the canvas scale for repeatable captures, and `&t=12` holds the clock.


## Review

The first version, about 41 screens long, passed its own review. This rebuild was judged by a new independent judge on goal, experience, ease of use, selling and length: no, no, then yes with no blockers.

The song performances (ONE07, 2026-12-26 UTC) had their own independent judge. First answer: no. The Fall still swirled, its spoken words could stick over a song, and Becoming ended in a tangle. The Fall became a ring that breaks, Becoming became a tree, and every movement got an ending. Second answer: yes, no blockers.

Still open: real phones and computers, including how fast "Get the book" answers on them, the sound by ear, and screen readers. While a song plays, pointing at a symbol does not show its name in the bar. The page also needs the author's own sentence or two on what kind of book this is and who it is for.
