# -*- coding: utf-8 -*-
"""Rebuild the album sections of index.html and Wave/index.html from the ALBUMS
table below, carrying over any per-song lyric block whose title still exists.
Run from the project root:  python Wave/tools/rebuild_albums.py
"""
import re, os, html as H, sys, io
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding="utf-8")

ALBUMS = [
  dict(n=1, glyph="○●", pair=True, title="Being / Fullness", cover="01-being.webp", soon=False, dur="04:18",
       quote="I am\nbefore the question.\nThe fact\nwithout the thinking.",
       tracks=["Kay", "Pukllay", "Ari", "P'akiy"]),
  dict(n=2, glyph="▲", title="Becoming", cover="02-becoming.webp", soon=False, dur="05:21",
       quote="My spine is looking for the wall\nthat was her breathing,\nthe place I pressed my back\nand knew where I ended.",
       tracks=["Sapalla", "Rak'iy", "Maki", "Qasa"]),
  dict(n=3, glyph="▼", title="The Fall", cover="03-fall.webp", soon=False, dur="04:37",
       quote="This is it.\nThe complete\nannihilation\nof\nme.",
       tracks=["Kuchuy", "Sutiy", "Wasi Chusaq", "Ancestral Gift", "Kani Kani"]),
  dict(n=4, glyph="■", title="Holding", cover="05-ceremony-1.webp", soon=False, dur="04:52",
       quote="Joy is not the opposite of suffering\nbut the ground\nsuffering rests on.",
       tracks=["Tinkuy", "Ukhu Ukhu", "Wañuy Mana Wañuy", "Uchpamanta"]),
  dict(n=5, glyph="○", title="Return", cover="04-return.webp", soon=False, dur="05:58",
       quote="My death is not an ending,\nit's my gift,\nit's my becoming.",
       tracks=["Aham", "Mallki", "K'anchay Qhipan", "Muyuy", "Sumaj Kawsay"]),
  dict(n=6, glyph="✦", title="Ceremony Songs Vol. 1", cover="05-ceremony-1.webp", soon=True,
       quote="Here, there is nothing\nto fix.\nOnly to feel.",
       tracks=["Ch'in", "Ura Ura", "Kawsay Kawsay", "Qheparqani", "Ukhu", "Purga", "Manan Kani", "Waway", "Madre Medicina", "Huklla", "Qero"]),
  dict(n=7, glyph="✦", title="Ceremony Songs Vol. 2", cover="06-ceremony-2.webp", soon=True,
       quote="I didn't return\nto who I was.\nI returned to\nwhat was always here.",
       tracks=["Sacred Space", "Vine Awakening", "Hyperspace", "Chawpi", "Rage Medicine", "Marq'asqa", "Maskay", "Pin Sayk'usqa", "Iskay Kawsay", "Kutiy", "Kutiy Wasi"]),
]
assert sum(len(a["tracks"]) for a in ALBUMS) == 44


def rebuild(path, prefix):
    t = open(path, encoding="utf-8").read()
    start = t.index("      <!-- 1 BEING / FULLNESS -->")
    end = t.index("    </main>", start)
    old_block = t[start:end]

    a1 = re.search(r'<section class="album album-1"[^>]*>.*?</section>', old_block, re.S).group(0)
    pf = re.search(r'(<div class="player">.*?)\s*<div class="stream-links">', a1, re.S)
    player_full = pf.group(1)
    m = re.search(r'(<div class="stream-links">.*?</div>)\s*</div>\s*<div class="lyrics"', a1, re.S)
    stream_full = m.group(1)
    soon_sec = re.search(r'<section class="album album-\d soon"[^>]*>.*?</section>', old_block, re.S).group(0)
    m = re.search(r'(<div class="stream-links">.*?</div>)\s*</div>\s*</section>', soon_sec, re.S)
    stream_soon = m.group(1)

    arts = {}
    for m in re.finditer(r'<article class="song-lyric">\s*<h3>(.*?)</h3>(.*?)</article>', old_block, re.S):
        arts[H.unescape(m.group(1)).strip()] = m.group(0)

    def article(song):
        if song in arts:
            return arts[song]
        return ('<article class="song-lyric">\n                <h3>%s</h3>\n'
                '                <p class="lyrics-soon">Lyrics coming soon</p>\n              </article>' % H.escape(song, quote=False))

    out = []
    for a in ALBUMS:
        n, title = a["n"], a["title"]
        glyph = ('<span class="glyph glyph-pair">%s</span>' % a["glyph"]) if a.get("pair") else ('<span class="glyph">%s</span>' % a["glyph"])
        head_extra = ' <span class="sub">Coming soon</span>' if a["soon"] else ""
        cls = "album album-%d%s" % (n, " soon" if a["soon"] else "")
        lazy = ' loading="lazy"' if n > 2 else ""
        quote = H.escape(a["quote"], quote=False)
        tracks = "\n".join('            <li><span class="n">%d</span> %s%s</li>' % (
            i + 1, H.escape(s, quote=False), ' <span class="soon-tag">Coming soon</span>' if a["soon"] else "")
            for i, s in enumerate(a["tracks"]))
        s = ["      <!-- %d %s%s -->" % (n, title.upper(), " — COMING SOON" if a["soon"] else ""),
             '      <section class="%s" id="album-%d">' % (cls, n),
             '        <div class="album-mark">%s</div>' % glyph,
             '        <h2 class="album-head"><span class="num">%d</span> %s%s</h2>' % (n, title, head_extra),
             '        <div class="art-col">',
             '          <img class="cover" src="%sassets/covers/%s" alt="%s album art" width="400" height="400"%s/>' % (prefix, a["cover"], title, lazy),
             '          <blockquote class="quote">%s</blockquote>' % quote,
             "        </div>",
             '        <div class="tracks-col">',
             '          <ol class="tracks">', tracks, "          </ol>"]
        if a["soon"]:
            s += ['          <p class="lyrics-soon">Lyrics coming soon</p>', "        </div>", '        <div class="play-col">',
                  '          <div class="player coming-card">', '            <p class="cc-title">%s</p>' % title,
                  '            <p class="cc-sub">Coming soon</p>', '            <div class="cc-rule"></div>',
                  '            <p class="cc-lyr">Lyrics coming soon</p>', "          </div>",
                  "          " + stream_soon.strip(), "        </div>", "      </section>", ""]
        else:
            pl = player_full.replace("01-being.webp", a["cover"]).replace("Being / Fullness", title).replace("04:18", a["dur"])
            s += ['          <button class="lyrics-toggle" data-toggle aria-expanded="false" aria-controls="lyrics-%d">' % n,
                  '            View lyrics <span class="chev">∨</span> <span class="hint">(Quechua + translations)</span>',
                  "          </button>", "        </div>", '        <div class="play-col">',
                  "          " + pl.strip(), "          " + stream_full.strip(), "        </div>",
                  '        <div class="lyrics" id="lyrics-%d">' % n, '          <div class="lyrics-inner">', '            <div class="lyrics-box">']
            s += ["              " + article(song) for song in a["tracks"]]
            s += ["            </div>", "          </div>", "        </div>", "      </section>", ""]
        out.append("\n".join(s))
    t = t[:start] + "\n".join(out) + "\n" + t[end:]

    # hero symbols: five book albums; ○ and ● both belong to Being / Fullness
    hero = [("#album-1", "warm-white", "○", "#album-1", "Being / Fullness"),
            ("#album-2", "warm-gold", "●", "#album-1", "Being / Fullness"),
            ("#album-3", "amber", "▲", "#album-2", "Becoming"),
            ("#album-4", "cool-gold", "▼", "#album-3", "The Fall"),
            ("#album-5", "still", "■", "#album-4", "Holding"),
            ("#album-6", "pulse", "○", "#album-5", "Return")]
    for old_href, temp, g, new_href, title in hero:
        t = re.sub(r'<a href="%s" data-temp="%s" title="[^"]*">%s</a>' % (re.escape(old_href), temp, g),
                   '<a href="%s" data-temp="%s" title="%s">%s</a>' % (new_href, temp, title, g), t)
        t = re.sub(r'<a href="%s" data-temp="%s" title="[^"]*">%s</a>' % (re.escape(new_href), temp, g),
                   '<a href="%s" data-temp="%s" title="%s">%s</a>' % (new_href, temp, title, g), t)
    open(path, "w", encoding="utf-8").write(t)
    carried = sum(1 for a in ALBUMS if not a["soon"] for s in a["tracks"] if s in arts)
    print(path, "albums:", len(re.findall(r'<section class="album ', t)),
          "songs:", len(re.findall(r'<li><span class="n">', t)), "lyric blocks carried:", carried)


if __name__ == "__main__":
    rebuild("index.html", "Wave/")
    rebuild("Wave/index.html", "")
    os.makedirs("lyrics", exist_ok=True)
    for f in os.listdir("lyrics"):
        os.remove(os.path.join("lyrics", f))
    for al in ALBUMS:
        lines = ["# %d. %s" % (al["n"], al["title"]),
                 "# One block per song. Q: lines are Quechua, E: lines are the English translation.",
                 "# Keep Q and E lines paired in order. Blank line between stanzas. Leave a song empty if it has no lyrics yet.", ""]
        for tr in al["tracks"]:
            lines += ["## " + tr, "Q:", "E:", ""]
        open("lyrics/%d.txt" % al["n"], "w", encoding="utf-8").write("\n".join(lines))
    print("templates:", sorted(os.listdir("lyrics")))
