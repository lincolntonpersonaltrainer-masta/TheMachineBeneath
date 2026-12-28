"""Write index.html from ../Wave/catalog.json and offers.json. Run from anywhere: python3 behind-the-plaster/build.py"""
from html import escape
from pathlib import Path
import json
here = Path(__file__).resolve().parent
cat = json.loads((here.parent / 'Wave/catalog.json').read_text()); offers = json.loads((here / 'offers.json').read_text())
e = lambda s: escape(s.replace("'", '\u2019'))
ENGLISH = {'Ancestral Gift', 'Sacred Space', 'Vine Awakening', 'Hyperspace', 'Rage Medicine'}
def track(t): return f'<li><button type="button" class="track" data-id="{t["id"]}"{"" if t["title"] in ENGLISH else " lang=qu"}>{e(t["title"])}</button></li>'
def movement(a):
    q = e(a['quote']).replace('\n', '<br>')
    return f'''    <section class="panel movement" id="{a["slug"]}" data-k="{a["n"] - 1}" data-art="../Wave/assets/covers/{a["cover"]}">
      <h2 tabindex="-1"><span aria-hidden="true">{a["glyph"]}</span> {e(a["title"])}</h2>
      <blockquote>{q}</blockquote>
      <ol class="tracks" aria-label="{e(a["title"])}, songs">{"".join(map(track, a["tracks"]))}</ol>
      <p class="after"><button type="button" class="link mend">Close the wall</button></p>
    </section>
'''
def buy(k, label):
    o = offers[k]; price = f' <small>{e(o["price"])}</small>' if o['price'] else ''
    return f'<a class="buy" href="{e(o["url"])}">{label}{price}</a>' if o['url'] else f'<button type="button" class="buy soon">{label}</button>'
nav = ''.join(f'<a href="#{a["slug"]}" title="{e(a["title"])}"><span aria-hidden="true">{a["glyph"]}</span><span class="sr">{e(a["title"])}</span></a>' for a in cat['albums'])
(here / 'index.html').write_text(f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>The Machine Beneath · J.K. Moreno</title>
<meta name="description" content="A book, an audiobook and forty-four songs. The Machine Beneath by J.K. Moreno.">
<meta name="theme-color" content="#ece3d3">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ccircle cx='16' cy='16' r='10' fill='none' stroke='%23a97a2c' stroke-width='4'/%3E%3C/svg%3E">
<link rel="stylesheet" href="style.css">
<script type="module" src="main.js"></script>
</head>
<body>
<header class="top">
  <button type="button" id="now" hidden></button>
  <a class="buy" href="#get">Get it</a>
</header>
<main>
  <div class="stage" id="stage">
    <canvas id="wall" aria-hidden="true"></canvas>
    <img class="still" src="../cover.webp" width="1008" height="1561" alt="Cover of The Machine Beneath by J.K. Moreno. Pale plaster has broken open. Behind it are a serpent, a lion, a bison, a woman beside a smoking bowl, and a man with folded hands at the foot of a winding stair to a light.">
    <p id="inside" aria-live="polite"></p>
    <div class="ledge">
    <section class="panel on" id="home">
      <h1><span class="sr">The Machine Beneath by J.K. Moreno. </span>There is a machine beneath your life.</h1>
      <p>A book, an audiobook and forty-four songs.</p>
      <p class="choices"><a class="buy" href="#get">Get the book</a><button type="button" class="link" id="listen">Hear a song</button></p>
      <button type="button" class="hint link" id="hint">Press the wall.</button>
    </section>
{"".join(map(movement, cat["albums"]))}    <nav class="symbols" aria-label="Seven movements"><div>{nav}</div><p id="name" aria-hidden="true">Seven movements</p></nav>
    </div>
  </div>
  <section class="get" id="get">
    <h2>Three ways in</h2>
    <ul>
      <li><img src="../cover.webp" width="1008" height="1561" alt="" loading="lazy"><h3>The book</h3><p>Ocean and Wave, two voices in one life.</p>{buy("book", "Get the book")}</li>
      <li><img src="../cover.webp" width="1008" height="1561" alt="" loading="lazy" class="heard"><h3>The audiobook</h3><p>The same two voices, spoken.</p>{buy("audiobook", "Get the audiobook")}</li>
      <li><div class="sleeves">{"".join(f'<img src="../Wave/assets/covers/{cat["albums"][i]["cover"]}" width="800" height="800" alt="" loading="lazy">' for i in (5, 4, 2, 0))}</div><h3>The music</h3><p>Forty-four songs in seven movements, in Quechua and English.</p>{buy("music", "Get the music")}</li>
    </ul>
    <p id="soon" role="status"></p>
  </section>
  <footer><p class="ground">The ground was never gone.</p><p class="small"><button type="button" class="link" id="motion">Pause motion</button><span>© J.K. Moreno. Songs are short studies until the recordings arrive.</span></p></footer>
</main>
</body>
</html>
''')
print('index.html', sum(len(a['tracks']) for a in cat['albums']), 'songs')
