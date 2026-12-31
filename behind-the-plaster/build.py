"""Write index.html from ../Wave/catalog.json and offers.json. Run from anywhere: python3 behind-the-plaster/build.py"""
from html import escape
from pathlib import Path
import json
here = Path(__file__).resolve().parent
cat = json.loads((here.parent / 'Wave/catalog.json').read_text()); offers = json.loads((here / 'offers.json').read_text())
e = lambda s: escape(s.replace("'", '\u2019'))
ENGLISH = {'Ancestral Gift', 'Madre Medicina', 'Sacred Space', 'Vine Awakening', 'Hyperspace', 'Rage Medicine'}
def track(t): return f'<li><button type="button" class="track" data-id="{t["id"]}"{"" if t["title"] in ENGLISH else " lang=qu"}>{e(t["title"])}</button></li>'
# Ocean and Wave, word for word from the book page
PHASES = [('○', 'Being', 'There is a machine beneath your life.', 'I am real, I am real, I am real, I am here.'),
    ('●', 'Fullness', 'You are inside it right now.', 'I have a body — see?'),
    ('▲', 'Becoming', 'The having buries the being.', 'I have always been the one behind my eyes.'),
    ('▼', 'The Fall', 'The machine is not cruel. It is not kind.', 'I have fallen through every floor I built to stand on.'),
    ('■', 'Holding', 'Joy is not the opposite of suffering but the ground suffering rests on.', 'And something holds.'),
    ('○', 'Return', 'The ground was never gone.', "I have a mother's voice inside my chest.")]
# From the author's earlier drafts (themachinebeneath_v4.html), word for word; the pairing is ours
DRAFTS = [('I am what you are before you put your name on in the morning.', 'I have a scar below my left knee.'),
    ('I am jealous of waves that do not know they are water.', 'I have opinions about rain.'),
    ('It was running before you were born.', 'I have run this loop for years.'),
    ('This is not something you can think your way out of.', 'Tell me why I have to keep saying it.'),
    ('The cup is warm.', 'Tell me why my hands are shaking when I say it.'),
    ('The seeing lasts less than a second.', ''), ('I am the unchanging in which all change dances.', ''), ('The crumbling is the ocean too.', ''), ('Go live. The dream is beautiful.', '')]
SPOKEN = {1: PHASES[1][2:], 2: PHASES[2][2:], 3: PHASES[3][2:], 4: ('', PHASES[4][3]), 5: ('', PHASES[5][3])}  # Holding's Ocean line is already its quotation, and Return's is kept for the ending
names = [a['title'] for a in cat['albums']] + ['Who is the Wave?']
def after(n): return f'<p class="after">{f'<button type="button" class="link next">Next, {e(names[n])}</button>' if n < len(names) else '<a class="link" href="#get">Next, the book</a>'}<button type="button" class="link mend">Close the wall</button></p>'
def movement(a):
    q = e(a['quote']).replace('\n', '<br>'); o, w = SPOKEN.get(a['n'], ('', ''))
    return f'''    <section class="panel movement" id="{a["slug"]}" data-k="{a["n"] - 1}" data-name="{e(a["title"])}" data-ocean="{e(o)}" data-wave="{e(w)}" data-art="../Wave/assets/covers/{a["cover"]}">
      <h2 tabindex="-1"><span aria-hidden="true">{a["glyph"]}</span> {e(a["title"])}</h2>
      <blockquote>{q}</blockquote>
      <ol class="tracks" aria-label="{e(a["title"])}, songs">{"".join(map(track, a["tracks"]))}</ol>
      {after(a["n"])}
    </section>
'''
WHO = f'''    <section class="panel movement" id="who" data-k="7" data-name="Who is the Wave?" data-ocean="" data-wave="" data-art="../Wave/assets/wave-persona.webp">
      <h2 tabindex="-1">Who is the Wave?</h2>
      <p class="who">An orchestration in consciousness, music, and rewriting. Created by humans. Composed with AI. An extension of the book.</p>
      {after(8)}
    </section>
'''
spoken = ''.join(f'<li><p>{e(o)}</p>{f"<p>{e(w)}</p>" if w else ""}</li>' for o, w in [p[2:] for p in PHASES] + DRAFTS)
def buy(k, label):
    o = offers[k]; price = f' <small>{e(o["price"])}</small>' if o['price'] else ''
    return f'<a class="buy" href="{e(o["url"])}">{label}{price}</a>' if o['url'] else f'<button type="button" class="buy soon">{label}</button>'
nav = ''.join(f'<a href="#{a["slug"]}" title="{e(a["title"])}"><span aria-hidden="true">{a["glyph"]}</span><span class="sr">{e(a["title"])}</span></a>' for a in cat['albums']) + '<a href="#who" title="Who is the Wave?"><span aria-hidden="true">◗</span><span class="sr">Who is the Wave?</span></a>'
(here / 'index.html').write_text(f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>The Machine Beneath · J.K. Moreno</title>
<meta name="description" content="A book, an audiobook and forty-four songs. The Machine Beneath by J.K. Moreno.">
<meta name="theme-color" content="#ece3d3">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ccircle cx='16' cy='16' r='10' fill='none' stroke='%23a97a2c' stroke-width='4'/%3E%3C/svg%3E">
<link rel="preload" href="art/wall.webp" as="image">
<link rel="modulepreload" href="wall.js">
<link rel="modulepreload" href="words.js">
<link rel="stylesheet" href="style.css">
<script type="module" src="main.js"></script>
</head>
<body>
<a class="skip" href="#get">Skip to the book, audiobook and music</a>
<header class="top">
  <div id="player" role="group" aria-label="Now playing" hidden><button type="button" id="now"><i aria-hidden="true"></i></button><button type="button" id="title"></button><input type="range" id="seek" min="0" max="1000" value="0" aria-label="Position in the song"><button type="button" id="skip" aria-label="Next song"><i aria-hidden="true"></i></button></div>
  <a class="buy" href="#get">Get it</a>
</header>
<main>
  <div class="stage" id="stage">
    <canvas id="wall" aria-hidden="true"></canvas>
    <img class="still" src="../cover.webp" width="1008" height="1561" alt="Cover of The Machine Beneath by J.K. Moreno. Pale plaster has broken open. Behind it are a serpent, a lion, a bison, a woman beside a smoking bowl, and a man with folded hands at the foot of a winding stair to a light.">
    <p id="voice" aria-live="polite"></p>
    <div id="inside" aria-live="polite"></div>
    <div class="ledge">
    <section class="panel on" id="home">
      <h1 tabindex="-1"><span class="sr">The Machine Beneath by J.K. Moreno. </span>There is a machine beneath your life.</h1>
      <p>A book, an audiobook and forty-four songs.</p>
      <p class="choices"><a class="buy" href="#get">Get the book</a><button type="button" class="link listen">Hear a song</button></p>
      <button type="button" class="hint link" id="hint">Press the wall.</button>
    </section>
{"".join(map(movement, cat["albums"]))}{WHO}    <nav class="symbols" aria-label="Openings in the wall"><div>{nav}</div><p id="name" aria-hidden="true">Seven movements</p></nav>
    </div>
  </div>
  <section class="get" id="get">
    <h2 class="sr">The book, the audiobook and the music</h2>
    <ul class="sr" id="spoken" aria-label="Ocean and Wave">{spoken}</ul>
    <ul class="offers">
      <li><img src="../cover.webp" width="1008" height="1561" alt="" loading="lazy"><div><h3>The book</h3><p>By J.K. Moreno. The Ocean and the Wave in their own words.</p>{buy("book", "Get the book")}</div></li>
      <li><img src="../cover.webp" width="1008" height="1561" alt="" loading="lazy" class="heard"><div><h3>The audiobook</h3><p>The same two voices, spoken.</p>{buy("audiobook", "Get the audiobook")}</div></li>
      <li><img src="../Wave/assets/covers/01-being.webp" width="800" height="800" alt="" loading="lazy"><div><h3>The music</h3><p>Forty-four songs in seven movements.</p><p class="choices">{buy("music", "Get the music")}<button type="button" class="link listen">Hear a song</button></p></div></li>
    </ul>
    <p id="soon" role="status"></p>
  </section>
  <section class="stage" id="end">
    <div class="ledge">
      <div class="panel on"><h2>The ground was never gone.</h2><p class="last">You were the water the whole way down.</p><p class="choices"><a class="buy" href="#get">Get the book</a><button type="button" class="link" id="again">Begin again</button></p></div>
      <footer><button type="button" class="link" id="motion">Pause motion</button><p>© J.K. Moreno. The songs here are short studies until the recordings arrive.</p></footer>
    </div>
  </section>
</main>
</body>
</html>
''')
print('index.html', sum(len(a['tracks']) for a in cat['albums']), 'songs')
