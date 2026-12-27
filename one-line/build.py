"""Write index.html from ../Wave/catalog.json. Run from anywhere: python one-line/build.py"""
from datetime import date
from html import escape
from pathlib import Path
import json
here = Path(__file__).resolve().parent
cat = json.loads((here.parent / 'Wave/catalog.json').read_text())
NUM = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII']
FORM = ['a ring', 'a branch of light', 'a shaft', 'a horizon', 'a river', 'eleven rims', 'a dawn']
SPEAK = {  # Ocean and Wave, word for word from the book page
    2: ('The having<br>buries the being.', 'I have always been the one<br>behind my eyes.'),
    3: ('The machine is not cruel.<br>It is not kind.', 'I have fallen through every floor<br>I built to stand on.'),
}
def e(s, quote=True):
    return escape(s.replace("'", '\u2019'), quote)
def day(s):
    d = date.fromisoformat(s); return f'{d.day} {d:%B %Y}'
def voices(o, w, cls=''):
    return f'<div class="voices {cls}"><p class="ocean"><span class="sr">Ocean: </span>{o}</p><p class="wave"><span class="sr">Wave: </span>{w}</p></div>'
def tracks(a):
    rows = ''.join(f'<li><button type="button" class="track" data-id="{t["id"]}" data-title="{e(t["title"])}" data-movement="{e(a["title"])}"><i aria-hidden="true">{i}</i><span lang="{"en" if t["title"].isascii() and t["title"] in ENGLISH else "qu"}">{e(t["title"])}</span></button></li>' for i, t in enumerate(a['tracks'], 1))
    return f'<ol class="tracks" aria-label="{e(a["title"])} songs">{rows}</ol>'
ENGLISH = {'Ancestral Gift', 'Madre Medicina', 'Sacred Space', 'Vine Awakening', 'Hyperspace', 'Rage Medicine'}
def quote(a):
    return '<blockquote class="quote">' + '<br>'.join(map(e, a['quote'].split('\n'))) + '</blockquote>'
def movement(a):  # one beat of the journey
    n = a['n']; head = f'''<header><h2 tabindex="-1">{e(a["title"])}</h2>
      <p class="facts"><span>Movement {NUM[n-1]}</span><button type="button" class="sleeve" data-cover="../Wave/assets/covers/{a["cover"]}" data-title="{e(a["title"])}">See the sleeve</button></p></header>'''
    if n == 3:
        l = a['quote'].split('\n'); assert l == ['This is it.', 'The complete', 'annihilation', 'of', 'me.']
        letters = ''.join(f'<b>{c}</b>' for c in l[2])
        extra = f'''<p class="quote asked">{e(' '.join(l))}</p>
    <blockquote class="falling" aria-hidden="true"><span class="w1">{l[0]}</span> <span class="w2">{l[1]}</span> <span class="w3">{letters}</span> <span class="w4">{l[3]}</span> <span class="w5">{l[4]}</span></blockquote>'''
        body = f'<div class="stage">{head}{tracks(a)}</div>{extra.split(chr(10))[1]}'.replace('</header>', '</header>' + extra.split(chr(10))[0], 1)
    else:
        extra = '<p class="wave hold"><span class="sr">Wave: </span>And something holds.</p>' if n == 4 else ''
        body = f'<div class="stage">{head}{quote(a)}{extra}{tracks(a)}</div>'
    s = f'  <section class="movement m{n}" id="{a["slug"]}" data-scene="{n+1}">{body}</section>\n'
    if n in SPEAK: s = f'  <div class="exchange" data-after="{n}">{voices(*SPEAK[n])}</div>\n' + s
    return s
offers = json.loads((here / 'offers.json').read_text())
def get(k, label, cls='buy'):  # a shop link once offers.json has one, an honest note until then
    o = offers[k]; price = f' <small>{e(o["price"])}</small>' if o['price'] else ''
    return f'<a class="{cls}" href="{e(o["url"])}">{label}{price}</a>' if o['url'] else f'<button type="button" class="{cls} soon" data-what="{k}">{label}{price}</button>'
# Six phases of the book: Ocean and Wave, word for word from the book pages
PHASES = [('○', 'Being', 'There is a machine beneath your life.', 'I am real, I am real, I am real, I am here.'),
    ('●', 'Fullness', 'You are inside it right now.', 'I have a body — see?'),
    ('▲', 'Becoming', 'The having buries the being.', 'I have always been the one behind my eyes.'),
    ('▼', 'The Fall', 'The machine is not cruel. It is not kind.', 'I have fallen through every floor I built to stand on.'),
    ('■', 'Holding', 'Joy is not the opposite of suffering but the ground suffering rests on.', 'And something holds.'),
    ('○', 'Return', 'The ground was never gone.', 'I have a mother’s voice inside my chest.')]
tabs = ''.join(f'<button type="button" role="tab" id="t{i}" aria-controls="p{i}" aria-selected="{"true" if i == 3 else "false"}"{"" if i == 3 else ' tabindex="-1"'}><span aria-hidden="true">{g}</span>{n}</button>' for i, (g, n, o, w) in enumerate(PHASES))
panels = ''.join(f'<div role="tabpanel" id="p{i}" aria-labelledby="t{i}"{"" if i == 3 else " hidden"}><p class="ocean"><span class="sr">Ocean: </span>{o}</p><p class="wave"><span class="sr">Wave: </span>{w}</p></div>' for i, (g, n, o, w) in enumerate(PHASES))
beats = [('the-wave', '∿', 'The Wave')] + [(a['slug'], a['glyph'], a['title']) for a in cat['albums']] + [('who', '◗', 'Who is the Wave?')]
nav = ''.join(f'<a href="#{s}" data-n="{i}" title="{e(t)}"><span aria-hidden="true">{g}</span><em>{e(t)}</em></a>' for i, (s, g, t) in enumerate(beats, 1))
index = ''.join(f'<section><h3><a href="#{a["slug"]}"><svg viewBox="-1.12 -1.12 2.24 2.24" data-form="{a["n"]+1}" aria-hidden="true"></svg>{e(a["title"])}</a></h3><p>{day(a["release"])}</p>{tracks(a)}</section>' for a in cat['albums'])
fan = ''.join(f'<img src="../Wave/assets/covers/{cat["albums"][i]["cover"]}" alt="" width="300" height="300" loading="lazy">' for i in (6, 4, 2, 0))
COVER = 'The Machine Beneath, by J.K. Moreno. Pale plaster cracked open over a dark, gold-lit interior.'
html = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>The Machine Beneath · J.K. Moreno</title>
<meta name="description" content="A book, an audiobook and forty-four songs that make one journey. The Machine Beneath by J.K. Moreno, with music by The Wave.">
<meta name="theme-color" content="#0b0a0a">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ccircle cx='16' cy='16' r='10' fill='none' stroke='%23b99450' stroke-width='3'/%3E%3C/svg%3E">
<link rel="preload" href="../Wave/fonts/cormorant-garamond-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="../Wave/fonts/cormorant-garamond-italic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="../cover.webp" as="image">
<link rel="stylesheet" href="style.css">
<script type="module" src="main.js"></script>
</head>
<body class="on-paper has-player">
<a class="skip" href="#get">Skip to the book, audiobook and music</a>
<canvas id="world" aria-hidden="true"></canvas>

<header class="chrome">
  <a class="home" href="#top">The Machine Beneath</a>
  <nav class="tools" aria-label="Page"><a href="#book">The book</a><button type="button" id="openIndex">All songs</button><a class="buy" href="#get">Get it</a></nav>
</header>

<main>
  <section class="opening" id="top">
    <div class="stage">
      <div class="upper"><h1>There is a machine beneath your life.</h1></div>
      <figure class="object"><div class="volume"><img src="../cover.webp" width="1008" height="1561" alt="{COVER}"></div></figure>
      <div class="lower">
        <p class="what">The Machine Beneath is a book, an audiobook and forty-four songs that make one journey.</p>
        <p class="choices"><a class="buy" href="#get">Get the book</a><button type="button" class="play" id="go"><span><b>Play the journey</b><small>100 seconds, sound on</small></span></button></p>
        <p class="own"><button type="button" id="redraw">Draw your own line through it</button></p>
      </div>
      <div class="sketch" id="sketch" hidden><div class="pen" id="pen"><i class="hint"></i></div><p id="inviteText" role="status">Draw across the page, from one side to the other.</p><p class="choices"><button type="button" id="invent">Draw one for me</button><button type="button" id="leave">Never mind</button></p></div>
    </div>
  </section>

  <section class="journey" id="journey" aria-label="The journey">
  <section class="threshold" id="the-wave" data-scene="1"><div class="stage">
    <h2 tabindex="-1"><i>The</i> Wave</h2>
    <p>The book gave you the words.<br>The music gives them breath.</p>
  </div></section>
{''.join(movement(a) for a in cat['albums'])}
  <section class="portrait" id="who" data-scene="9"><div class="stage">
    <h2 tabindex="-1">Who is<br>the Wave?</h2>
    <p>An orchestration in consciousness, music, and rewriting. Created by humans. Composed with AI. An extension of the book.</p>
    <p class="choices"><a class="buy" href="#get">Get the book</a><button type="button" id="again">Play it again</button></p>
  </div></section>
  <p class="card" id="card" aria-hidden="true"></p>
  <div class="bar" id="bar">
    <button type="button" id="motion">Pause</button><p id="where"></p><button type="button" id="sound" aria-pressed="false">Sound off</button>
    <nav class="route" aria-label="Movements"><svg viewBox="0 -70 1000 140" preserveAspectRatio="none" aria-hidden="true"><path class="rest"/><path class="done"/></svg>{nav}</nav>
  </div>
  </section>

  <section class="sheet talk" id="book">
    <div class="about"><h2 tabindex="-1">Two voices share this book.</h2>
    <p>The Ocean was here before you had a name. The Wave is the one afraid of the shore. They speak through six movements, from being, through the fall, to return.</p><p class="choices"><a class="buy" href="#get">Get the book or audiobook</a></p></div>
    <div class="dialogue">{panels}<div class="phases" role="tablist" aria-label="Hear them speak in each movement">{tabs}</div></div>
  </section>

  <section class="sheet offers" id="get">
    <h2 tabindex="-1">Three ways in.</h2>
    <ul>
      <li><div class="thing"><div class="volume"><img src="../cover.webp" width="1008" height="1561" loading="lazy" alt="{COVER}"></div></div><h3>The book</h3><p>By J.K. Moreno. Read the Ocean and the Wave in their own words.</p>{get('book', 'Get the book')}</li>
      <li><div class="thing"><div class="spoken"><img src="../cover.webp" width="1008" height="1561" loading="lazy" alt=""><svg viewBox="0 -70 1000 140" preserveAspectRatio="none" aria-hidden="true"><path/><path class="run" pathLength="1"/></svg></div></div><h3>The audiobook</h3><p>The same journey, spoken. For the walk, the dark, the drive home.</p>{get('audiobook', 'Get the audiobook')}</li>
      <li><div class="thing"><div class="fan">{fan}</div></div><h3>The music</h3><p>Forty-four songs by The Wave, in seven releases.</p><button type="button" class="listen" id="taste">Listen to one now</button>{get('music', 'Get the music')}</li>
    </ul>
  </section>

  <section class="sheet end" id="end">
    <svg class="origin" viewBox="0 -70 1000 140" preserveAspectRatio="none" role="img" aria-label="The line that ran through the journey, repaired in gold"><path/><path class="run" pathLength="1"/></svg>
    <p class="ocean">The ground was never gone.</p>
    <p class="wave">You were the water the whole way down.</p>
    <p class="choices"><a class="buy" href="#get">Get the book</a><button type="button" id="keep">Keep your line as a print</button><button type="button" id="send">Send it to someone</button></p>
    <p class="note" id="note" role="status"></p>
    <footer><p>© 2025 The Wave · <a href="https://themachinebeneath.com">themachinebeneath.com</a></p><p>Songs here are short instrumental studies until the recordings are released. Dates are provisional.</p><button type="button" id="motion2">Pause motion</button></footer>
  </section>
</main>

<dialog id="soon" aria-labelledby="soonTitle"><button type="button" class="close">Close</button><h2 id="soonTitle"></h2><p>The shop will open from this button as soon as its link is connected. The journey is already open.</p><p class="choices"><button type="button" class="buy" id="soonPlay">Play the journey</button><button type="button" id="soonSong">Hear one song</button></p></dialog>
''' + f'''
<aside class="player" id="player" aria-label="Player" hidden>
  <button type="button" id="play" aria-label="Pause">Pause</button>
  <p><b id="nowTitle"></b><span id="nowMovement"></span></p>
  <div class="seek"><svg viewBox="0 -70 1000 140" preserveAspectRatio="none" aria-hidden="true"><path class="rest"/><path class="done"/></svg><input id="seek" type="range" min="0" max="1000" value="0" aria-label="Position in the song"></div>
  <span class="time" id="time">0:00</span>
  <button type="button" id="next">Next</button><button type="button" id="closePlayer" aria-label="Close player">Close</button>
</aside>

<dialog id="index" aria-label="All songs"><button type="button" class="close">Close</button><p class="wave">Seven movements. Dates are provisional.</p><div class="columns">{index}</div></dialog>
<dialog id="sleeve" aria-label="Sleeve"><button type="button" class="close">Close</button><img alt=""><p></p></dialog>
<noscript><style>[role=tabpanel][hidden]{{display:block!important}}</style></noscript>
</body>
</html>
'''
(here / 'index.html').write_text(html)
