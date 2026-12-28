# Behind the plaster

A small working piece that proposes a new direction. The cover is the page: its plaster can be broken, its painted figures move, and behind it are the seven sleeve paintings, each with its own songs.

`one-line/` holds the previous direction. The original site is unchanged.

- Run `python3 -m http.server 8765` in the repository root, then open `/behind-the-plaster/`.
- `prep.py` cuts `../cover.webp` into `art/wall.webp` and `art/beneath.webp`. Needs Pillow and numpy.
- `build.py` writes `index.html` from `../Wave/catalog.json` and `offers.json`. Put shop links and prices in `offers.json` and run it again.
- `wall.js` draws the wall and the paintings. `main.js` handles pressing, songs and movement choice.
- `scores.json` holds the note times of the 44 demonstration recordings. Final recordings need new note times.

Still to confirm with the author: "You are inside it right now." comes from the existing book page. The short descriptions of the book, audiobook and music are placeholders.
