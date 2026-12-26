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
def movement(a):
    n = a['n']; head = f'''<header><h2 tabindex="-1">{e(a["title"])}</h2>
      <p class="facts"><span>Movement {NUM[n-1]}</span><button type="button" class="sleeve" data-cover="../Wave/assets/covers/{a["cover"]}" data-title="{e(a["title"])}">See the sleeve</button></p></header>'''
    if n == 3:
        l = a['quote'].split('\n'); assert l == ['This is it.', 'The complete', 'annihilation', 'of', 'me.']
        letters = ''.join(f'<b>{c}</b>' for c in l[2])
        body = f'''<div class="stage">{head}{tracks(a)}</div>
    <blockquote class="falling"><span class="w1">{l[0]}</span> <span class="w2">{l[1]}</span> <span class="w3"><span class="sr">{l[2]}</span><span aria-hidden="true">{letters}</span></span> <span class="w4">{l[3]}</span> <span class="w5">{l[4]}</span></blockquote>'''
    else:
        extra = '<p class="wave hold"><span class="sr">Wave: </span>And something holds.</p>' if n == 4 else ''
        body = f'<div class="stage">{head}{quote(a)}{extra}{tracks(a)}</div>'
    s = f'  <section class="movement m{n}" id="{a["slug"]}" data-scene="{n+1}">{body}</section>\n'
    if n in SPEAK: s = f'  <div class="exchange" data-after="{n}">{voices(*SPEAK[n])}</div>\n' + s
    return s
nav = ''.join(f'<a href="#{a["slug"]}" data-n="{a["n"]}"><span aria-hidden="true">{a["glyph"]}</span><em>{e(a["title"])}</em></a>' for a in cat['albums'])
index = ''.join(f'<section><h3><a href="#{a["slug"]}"><svg viewBox="-1.12 -1.12 2.24 2.24" data-form="{a["n"]+1}" aria-hidden="true"></svg>{e(a["title"])}</a></h3><p>{day(a["release"])}</p>{tracks(a)}</section>' for a in cat['albums'])
plate = ''.join(f'<li><svg viewBox="-1.12 -1.12 2.24 2.24" data-form="{k}" aria-hidden="true"></svg><a href="#{s}">{e(t)}</a></li>' for k, s, t in
    [(1, 'the-wave', 'The Wave')] + [(a['n'] + 1, a['slug'], a['title']) for a in cat['albums']])
html = f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>The Machine Beneath · One Line</title>
<meta name="description" content="Draw a line across the page. It becomes the sea, the storm, the fall and the way back. The Machine Beneath, a book by J.K. Moreno, with music by The Wave.">
<meta name="theme-color" content="#0b0a0a">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ccircle cx='16' cy='16' r='10' fill='none' stroke='%23b99450' stroke-width='3'/%3E%3C/svg%3E">
<link rel="preload" href="../Wave/fonts/cormorant-garamond-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="../Wave/fonts/cormorant-garamond-italic.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="style.css">
<script type="module" src="main.js"></script>
</head>
<body class="on-paper">
<a class="skip" href="#the-wave">Skip to the music</a>
<canvas id="world" aria-hidden="true"></canvas>

<div class="chrome">
  <a class="home" href="#top">The Machine Beneath</a>
  <div class="tools">
    <button type="button" id="sound" aria-pressed="false">Sound off</button>
    <button type="button" id="motion" aria-pressed="false">Pause motion</button>
    <button type="button" id="openIndex">All songs</button>
  </div>
</div>
<nav class="thread" aria-label="Movements">{nav}</nav>

<main>
  <section class="opening" id="top" data-scene="0">
    <div class="stage">
      <div class="upper">
        <p class="book"><cite>The Machine Beneath</cite><span>J.K. Moreno</span></p>
        <h1 class="ocean"><span class="sr">Ocean: </span>There is a machine<br>beneath your life.</h1>
      </div>
      <div class="pen" id="pen" aria-hidden="true"><i class="hint"></i></div>
      <div class="lower">
        <div class="invite" id="invite">
          <p id="inviteText">Draw a line across the page.</p>
          <p class="choices"><a href="#inside" id="through" hidden>Go through it</a><button type="button" id="invent">Draw one for me</button></p>
        </div>
        <div class="answer" id="answer" hidden>
          <p class="wave" id="reply" tabindex="-1"><span class="sr">Wave: </span>I am real, I am real, I am real,<br>I am here.</p>
          <p class="choices"><a href="#inside" id="descend">Go through it</a><button type="button" id="redraw">Draw it again</button></p>
        </div>
      </div>
      <div class="within" id="inside">{voices('You are inside it<br>right now.', 'I have a body — see?')}</div>
    </div>
  </section>

  <section class="threshold" id="the-wave" data-scene="1"><div class="stage">
    <h2 tabindex="-1"><i>The</i> Wave</h2>
    <p>The book gave you the words.<br>The music gives them breath.</p>
  </div></section>

{''.join(movement(a) for a in cat['albums'])}
  <section class="portrait" id="who" data-scene="9"><div class="stage">
    <h2 tabindex="-1">Who is<br>the Wave?</h2>
    <p>An orchestration in consciousness, music, and rewriting. Created by humans. Composed with AI. An extension of the book.</p>
    <p class="wave mother">I have a mother’s voice<br>inside my chest.</p>
  </div></section>

  <section class="shore" id="shore" data-scene="10"><div class="stage">
    <p class="ocean" id="ground">The ground<br>was never gone.</p>
    <p class="wave" id="water">You were the water<br>the whole way down.</p>
  </div></section>

  <section class="plate" id="your-line">
    <h2 tabindex="-1">This was one line.</h2>
    <svg class="origin" viewBox="0 -70 1000 140" preserveAspectRatio="none" role="img" aria-label="The line you drew"><path/><path class="run" pathLength="1"/></svg>
    <ol>{plate}</ol>
    <p class="choices"><button type="button" id="keep">Save the print</button><button type="button" id="send">Copy a link to your line</button></p>
    <p class="note" id="note" role="status"></p>
  </section>

  <section class="colophon">
    <figure><div class="volume"><img src="../cover.webp" width="1008" height="1561" loading="lazy" alt="The Machine Beneath, by J.K. Moreno. Pale plaster cracked open over a dark, gold-lit interior."><svg viewBox="0 -70 1000 140" preserveAspectRatio="none" aria-hidden="true"><path/><path class="run" pathLength="1"/></svg></div></figure>
    <div>
      <h2><cite>The Machine Beneath</cite></h2><p>J.K. Moreno</p>
      <p class="choices"><button type="button" id="again">Begin again</button></p>
      <p class="fine">Songs play short instrumental studies until the recordings are released. Release dates are provisional.<br>© 2025 The Wave · <a href="https://themachinebeneath.com">themachinebeneath.com</a></p>
    </div>
  </section>
</main>

<aside class="player" id="player" aria-label="Player" hidden>
  <button type="button" id="play" aria-label="Pause">Pause</button>
  <p><b id="nowTitle"></b><span id="nowMovement"></span></p>
  <div class="seek"><svg viewBox="0 -70 1000 140" preserveAspectRatio="none" aria-hidden="true"><path class="rest"/><path class="done"/></svg><input id="seek" type="range" min="0" max="1000" value="0" aria-label="Position in the song"></div>
  <span class="time" id="time">0:00</span>
  <button type="button" id="next">Next</button><button type="button" id="closePlayer" aria-label="Close player">Close</button>
</aside>

<dialog id="index" aria-label="All songs"><button type="button" class="close">Close</button><p class="wave">Seven movements. Dates are provisional.</p><div class="columns">{index}</div></dialog>
<dialog id="sleeve" aria-label="Sleeve"><button type="button" class="close">Close</button><img alt=""><p></p></dialog>
<noscript><style>.answer[hidden],.within{{display:block!important;opacity:1!important}}.invite{{display:none}}</style></noscript>
</body>
</html>
'''
(here / 'index.html').write_text(html)
