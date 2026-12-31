# Behind the plaster

The cover is the page. Its plaster breaks and mends, its painted figures move, and behind it are the seven sleeve paintings and the portrait.

1. **The wall.** Three presses break it while the Wave speaks. Eight symbols open onto the paintings. Each movement has its quotation, its Ocean and Wave lines and its songs. The notes of a song move its painting, and songs carry on into the next movement.
2. **The offers**, the book, audiobook and music on bare plaster. Quotes surface through the wall here and on the empty plaster of the other two screens (`words.js`).
3. **The wall closes.** New plaster grows over the openings behind a line of gold, the figures stay pressed into it, and only the light on the stair is left open. The visitor's own breaks are mended in gold too.

`one-line/` holds the previous direction. The original site is unchanged.

- Run `python3 -m http.server 8765` in the repository root, then open `/behind-the-plaster/`.
- `prep.py` cuts `../cover.webp` into the four pictures in `art/`, starting with `art/wall.webp` and `art/beneath.webp`. Needs Pillow and numpy.
- `build.py` writes `index.html` from `../Wave/catalog.json` and `offers.json`. Put shop links and prices in `offers.json` and run it again.
- `wall.js` draws the wall and the paintings. `main.js` handles everything else.
- `scores.json` holds the note times of the 44 demonstration recordings. Final recordings need new note times.

Quotations, voices and the text about the Wave come from the original site. To confirm with the author: the short descriptions of the book, audiobook and music, and the heading "Two voices share this book."

Not tested: physical phones, sound by ear, screen readers, full-length recordings.
