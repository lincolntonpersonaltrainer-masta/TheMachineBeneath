"""Extract mockup architecture + generate placeholder covers."""
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance, ImageFont
import numpy as np
import os

ROOT = os.path.dirname(os.path.abspath(__file__))
MOCK = os.path.join(ROOT, "ChatGPT Image Aug 30, 2026, 09_15_19 PM.png")
ASSETS = os.path.join(ROOT, "assets")
COVERS = os.path.join(ASSETS, "covers")
os.makedirs(COVERS, exist_ok=True)

im = Image.open(MOCK).convert("RGB")
arr = np.array(im)
h, w = arr.shape[:2]
print("mockup", w, h)

# ── torn cream paper from actual mockup pixels ──
top_h = 200
top = arr[:top_h].astype(np.float32)
lum = top.mean(axis=2)
# cream is warm and bright
r, g, b = top[:,:,0], top[:,:,1], top[:,:,2]
cream_mask = (lum > 140) & (r > g - 10) & (r > b)
# also keep the white torn lip
lip = (lum > 175)
mask = cream_mask | lip

paper = np.zeros((top_h, w, 4), dtype=np.uint8)
# force cream color with original texture variation
texture = (top - top.mean()) * 0.45
cream = np.array([250, 248, 244], dtype=np.float32)
out_rgb = np.clip(cream + texture, 0, 255)
paper[:,:,:3] = out_rgb.astype(np.uint8)
paper[:,:,3] = (mask * 255).astype(np.uint8)

# slight edge glow of gold along the tear (pixels adjacent to cream that are goldish)
goldish = (r > 120) & (g > 80) & (r > b + 20) & (lum < 180) & (lum > 70)
gold_edge = goldish & (~mask)
# dilate cream inward? keep gold on the underside
paper[gold_edge, 0] = 196
paper[gold_edge, 1] = 164
paper[gold_edge, 2] = 74
paper[gold_edge, 3] = 200

paper_img = Image.fromarray(paper, "RGBA")
# upscale for retina
paper_hi = paper_img.resize((w * 3, top_h * 3), Image.Resampling.LANCZOS)
paper_hi.save(os.path.join(ASSETS, "tear-paper.png"), optimize=True)
print("tear-paper", paper_hi.size)

# ── gold veins extracted from full mockup ──
full = arr.astype(np.float32)
fr, fg, fb = full[:,:,0], full[:,:,1], full[:,:,2]
flum = full.mean(axis=2)
# gold: warm, brighter than surround, r-dominant
is_gold = (fr > 110) & (fg > 70) & (fr > fb + 18) & (fr > fg - 5) & (flum < 210)
# exclude the cream header
is_gold[:top_h] = is_gold[:top_h] & (flum[:top_h] < 140)

veins = np.zeros((h, w, 4), dtype=np.uint8)
veins[:,:,0] = 196
veins[:,:,1] = 164
veins[:,:,2] = 74
# alpha from how gold the pixel is
gold_strength = np.clip((fr - fb) / 80.0, 0, 1) * np.clip((fr - 80) / 100.0, 0, 1)
veins[:,:,3] = (is_gold * gold_strength * 220).astype(np.uint8)

vein_img = Image.fromarray(veins, "RGBA")
vein_img = vein_img.filter(ImageFilter.GaussianBlur(0.4))
vein_hi = vein_img.resize((w * 2, h * 2), Image.Resampling.LANCZOS)
vein_hi.save(os.path.join(ASSETS, "veins-extracted.png"), optimize=True)
print("veins-extracted", vein_hi.size)

# ── grain texture (tileable-ish) ──
rng = np.random.default_rng(7)
grain = rng.integers(0, 40, (512, 512), dtype=np.uint8)
gimg = Image.fromarray(grain, "L").convert("RGBA")
garr = np.array(gimg)
garr[:,:,3] = 28
Image.fromarray(garr).save(os.path.join(ASSETS, "grain.png"), optimize=True)

# ── album covers ──
def noise(size, seed):
    rng = np.random.default_rng(seed)
    n = rng.normal(0, 18, (size, size, 3))
    return n

def radial(size, cx, cy, inner, outer):
    y, x = np.ogrid[:size, :size]
    d = np.sqrt((x - cx) ** 2 + (y - cy) ** 2)
    t = np.clip((d - inner) / max(outer - inner, 1), 0, 1)
    return 1 - t

def save_cover(name, rgb):
    rgb = np.clip(rgb, 0, 255).astype(np.uint8)
    img = Image.fromarray(rgb, "RGB")
    img = img.filter(ImageFilter.GaussianBlur(0.6))
    img = ImageEnhance.Contrast(img).enhance(1.12)
    img = ImageEnhance.Color(img).enhance(0.85)
    img.save(os.path.join(COVERS, name), quality=92, optimize=True)
    print("cover", name)

SIZE = 800

# 1 Being — golden ring over water
s = SIZE
yy, xx = np.mgrid[0:s, 0:s]
bg = np.zeros((s, s, 3))
bg[:,:,0] = 18 + yy * 0.02
bg[:,:,1] = 14 + yy * 0.015
bg[:,:,2] = 10
# water band
water = (yy > s * 0.58).astype(float)
bg[:,:,0] += water * 8
bg[:,:,1] += water * 10
bg[:,:,2] += water * 12
# mist
mist = np.exp(-((yy - s * 0.55) ** 2) / (2 * (s * 0.12) ** 2))
bg += mist[:,:,None] * np.array([40, 32, 18])
# ring
cx, cy, r_in, r_out = s * 0.5, s * 0.42, s * 0.16, s * 0.22
d = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2)
ring = np.exp(-((d - (r_in + r_out) / 2) ** 2) / (2 * (s * 0.018) ** 2))
core = np.exp(-(d ** 2) / (2 * (s * 0.08) ** 2)) * 0.35
gold = np.array([220, 180, 90])
bg += ring[:,:,None] * gold
bg += core[:,:,None] * np.array([255, 230, 160]) * 0.5
# reflection
refl = np.exp(-((d - (r_in + r_out) / 2) ** 2) / (2 * (s * 0.03) ** 2))
refl = refl * (yy > cy).astype(float) * np.exp(-((yy - cy) ** 2) / (2 * (s * 0.2) ** 2)) * 0.45
bg += refl[:,:,None] * gold
bg += noise(s, 1)
save_cover("01-being.jpg", bg)

# 2 Becoming — gold lightning vein
bg = np.zeros((s, s, 3))
bg[:,:,0] = 12
bg[:,:,1] = 10
bg[:,:,2] = 9
# S-shaped bolt
t = np.linspace(0, 1, 900)
bolt_x = s * (0.5 + 0.18 * np.sin(t * np.pi * 2.2))
bolt_y = s * (0.08 + 0.84 * t)
acc = np.zeros((s, s))
for x, y in zip(bolt_x, bolt_y):
    d = np.sqrt((xx - x) ** 2 + (yy - y) ** 2)
    acc += np.exp(-(d ** 2) / (2 * 7 ** 2))
acc = acc / acc.max()
# branches
for seed, off in [(3, -0.2), (5, 0.25), (8, -0.12)]:
    rng = np.random.default_rng(seed)
    t2 = np.linspace(0, 1, 200)
    bx = bolt_x[200:400].mean() + off * s * t2 + rng.normal(0, 3, 200).cumsum() * 0.02
    by = np.linspace(s * 0.3, s * 0.7, 200)
    for x, y in zip(bx, by):
        d = np.sqrt((xx - x) ** 2 + (yy - y) ** 2)
        acc += np.exp(-(d ** 2) / (2 * 4 ** 2)) * 0.4
acc = np.clip(acc / acc.max(), 0, 1)
glow = Image.fromarray((acc * 255).astype(np.uint8), "L").filter(ImageFilter.GaussianBlur(8))
glow = np.array(glow).astype(float) / 255
bg += glow[:,:,None] * np.array([80, 50, 16])
bg += acc[:,:,None] * np.array([230, 190, 100])
bg += noise(s, 2) * 0.6
save_cover("02-becoming.jpg", bg)

# 3 The Fall — storm + vertical light crack
bg = np.zeros((s, s, 3))
bg[:,:,0] = 8 + (s - yy) * 0.01
bg[:,:,1] = 9
bg[:,:,2] = 11
# clouds
for i, (cx0, cy0, sig, amp) in enumerate([
    (0.3, 0.25, 0.22, 28), (0.7, 0.2, 0.25, 32), (0.5, 0.4, 0.3, 22),
    (0.2, 0.5, 0.2, 18), (0.8, 0.55, 0.18, 16)
]):
    cl = np.exp(-(((xx - cx0 * s) ** 2 + (yy - cy0 * s) ** 2) / (2 * (sig * s) ** 2)))
    bg += cl[:,:,None] * amp
# vertical crack of light
crack = np.exp(-((xx - s * 0.5) ** 2) / (2 * 6 ** 2)) * (1 - yy / s * 0.3)
crack_g = Image.fromarray((np.clip(crack, 0, 1) * 255).astype(np.uint8), "L").filter(ImageFilter.GaussianBlur(10))
cg = np.array(crack_g).astype(float) / 255
bg += cg[:,:,None] * np.array([70, 55, 30])
bg += crack[:,:,None] * np.array([240, 220, 170])
bg += noise(s, 3) * 0.8
save_cover("03-fall.jpg", bg)

# 4 Return — seated figure in dark / actually Return is dawn river per content album 4
# lyric is death-as-gift becoming — landscape of return: river toward light
bg = np.zeros((s, s, 3))
bg[:,:,0] = 22 + (s - yy) * 0.04
bg[:,:,1] = 14 + (s - yy) * 0.02
bg[:,:,2] = 8
# sun
sun = np.exp(-(((xx - s * 0.5) ** 2 + (yy - s * 0.38) ** 2) / (2 * (s * 0.08) ** 2)))
bg += sun[:,:,None] * np.array([255, 170, 70])
halo = np.exp(-(((xx - s * 0.5) ** 2 + (yy - s * 0.4) ** 2) / (2 * (s * 0.22) ** 2)))
bg += halo[:,:,None] * np.array([180, 90, 30]) * 0.5
# valley sides
left_m = np.clip((s * 0.38 - xx + (yy - s * 0.5) * 0.15) / (s * 0.15), 0, 1)
right_m = np.clip((xx - s * 0.62 - (yy - s * 0.5) * 0.12) / (s * 0.15), 0, 1)
bg -= left_m[:,:,None] * np.array([10, 8, 6])
bg -= right_m[:,:,None] * np.array([10, 8, 6])
# river
river = np.exp(-((xx - s * 0.5 - 20 * np.sin(yy / 40)) ** 2) / (2 * (18 + yy * 0.02) ** 2))
river *= (yy > s * 0.42).astype(float)
bg += river[:,:,None] * np.array([60, 40, 18])
bg += noise(s, 4) * 0.7
save_cover("04-return.jpg", bg)

# 5 The Bottom — dark well / void
bg = np.zeros((s, s, 3))
bg[:,:,0] = 6
bg[:,:,1] = 6
bg[:,:,2] = 7
well = np.sqrt((xx - s * 0.5) ** 2 + (yy - s * 0.52) ** 2)
void = np.clip(1 - well / (s * 0.28), 0, 1) ** 1.4
bg = bg * (1 - void[:,:,None] * 0.85)
rim = np.exp(-((well - s * 0.22) ** 2) / (2 * 10 ** 2))
bg += rim[:,:,None] * np.array([40, 32, 20])
# faint gold at the very bottom of the well
ember = np.exp(-(((xx - s * 0.5) ** 2 + (yy - s * 0.58) ** 2) / (2 * 20 ** 2))) * 0.25
bg += ember[:,:,None] * np.array([80, 50, 16])
bg += noise(s, 5) * 0.4
save_cover("05-ceremony-1.jpg", bg)

# 6 Ceremony 2 / dawn return warmth
bg = np.zeros((s, s, 3))
bg[:,:,0] = 28 + (s - yy) * 0.05
bg[:,:,1] = 16 + (s - yy) * 0.025
bg[:,:,2] = 8
sun = np.exp(-(((xx - s * 0.55) ** 2 + (yy - s * 0.62) ** 2) / (2 * (s * 0.12) ** 2)))
bg += sun[:,:,None] * np.array([255, 140, 50]) * 0.8
band = np.exp(-((yy - s * 0.7) ** 2) / (2 * (s * 0.1) ** 2))
bg += band[:,:,None] * np.array([120, 60, 20]) * 0.4
# faint ring
d = np.sqrt((xx - s * 0.5) ** 2 + (yy - s * 0.48) ** 2)
ring = np.exp(-((d - s * 0.18) ** 2) / (2 * 8 ** 2)) * 0.5
bg += ring[:,:,None] * np.array([200, 150, 70])
bg += noise(s, 6) * 0.6
save_cover("06-ceremony-2.jpg", bg)

# ── Wave persona: smoky profile silhouette ──
ps = 400
yy, xx = np.mgrid[0:ps, 0:ps]
face = np.zeros((ps, ps, 3))
face[:,:,0] = 16
face[:,:,1] = 14
face[:,:,2] = 12
# head oval, profile facing right
cx, cy = ps * 0.48, ps * 0.46
head = ((xx - cx) / (ps * 0.22)) ** 2 + ((yy - cy) / (ps * 0.28)) ** 2
head_m = np.clip(1.2 - head, 0, 1) ** 1.6
# nose bump
nose = np.exp(-(((xx - (cx + ps * 0.18)) ** 2 / (2 * 12 ** 2)) + ((yy - cy) ** 2 / (2 * 22 ** 2))))
# neck
neck = np.exp(-(((xx - cx) ** 2 / (2 * 28 ** 2)) + ((yy - (cy + ps * 0.32)) ** 2 / (2 * 50 ** 2))))
sil = np.clip(head_m + nose * 0.5 + neck * 0.7, 0, 1)
smoke = np.exp(-(((xx - ps * 0.55) ** 2 + (yy - ps * 0.5) ** 2) / (2 * (ps * 0.35) ** 2)))
face += smoke[:,:,None] * np.array([30, 24, 18])
gold_edge = sil * (1 - np.roll(sil, 3, axis=1))
face += sil[:,:,None] * np.array([28, 24, 22])
face += gold_edge[:,:,None] * np.array([180, 140, 70]) * 2
# highlight on cheek
hl = np.exp(-(((xx - (cx + 8)) ** 2 + (yy - (cy + 10)) ** 2) / (2 * 18 ** 2))) * sil
face += hl[:,:,None] * np.array([70, 55, 40])
face += noise(ps, 9)[:ps, :ps] * 0.4
face = np.clip(face, 0, 255).astype(np.uint8)
fimg = Image.fromarray(face, "RGB").filter(ImageFilter.GaussianBlur(1.2))
# circular crop
mask = Image.new("L", (ps, ps), 0)
ImageDraw.Draw(mask).ellipse((4, 4, ps - 5, ps - 5), fill=255)
fimg.putalpha(mask)
fimg.save(os.path.join(ASSETS, "wave-persona.png"), optimize=True)
print("persona")

# ── tall SVG veins ──
svg = '''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 6400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <filter id="g" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="1.4" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>
  <g fill="none" stroke="#c4a44a" stroke-linecap="round" filter="url(#g)">
    <path stroke-width="1.35" d="M 48 80 C 70 280, 30 420, 86 640 C 130 840, 40 1020, 92 1280 C 150 1580, 20 1820, 78 2140 C 140 2480, 36 2760, 88 3120 C 150 3520, 44 3900, 96 4280 C 160 4700, 30 5100, 84 5480 C 130 5780, 50 6100, 90 6400"/>
    <path stroke-width="0.85" d="M 86 640 C 160 700, 90 780, 170 860 C 240 930, 150 1000, 210 1080"/>
    <path stroke-width="0.7" d="M 92 1280 C 40 1360, 110 1440, 28 1540"/>
    <path stroke-width="1.1" d="M 1390 120 C 1360 340, 1410 520, 1348 760 C 1300 980, 1400 1180, 1336 1460 C 1280 1760, 1408 2040, 1340 2380 C 1288 2700, 1396 3020, 1330 3380 C 1270 3780, 1400 4160, 1324 4560 C 1260 4940, 1390 5320, 1336 5720 C 1290 6000, 1360 6220, 1340 6400"/>
    <path stroke-width="0.75" d="M 1348 760 C 1280 820, 1360 900, 1240 980 C 1160 1040, 1280 1120, 1188 1220"/>
    <path stroke-width="0.9" d="M 200 1900 C 280 1980, 160 2100, 260 2240 C 340 2360, 180 2480, 250 2620"/>
    <path stroke-width="0.7" d="M 1240 2500 C 1160 2620, 1288 2740, 1140 2880 C 1060 2980, 1220 3100, 1120 3240"/>
    <path stroke-width="1.0" d="M 70 3600 C 180 3720, 40 3900, 160 4080 C 260 4240, 60 4400, 140 4580"/>
    <path stroke-width="0.8" d="M 1360 3800 C 1260 3960, 1380 4120, 1220 4300 C 1120 4440, 1340 4600, 1200 4780"/>
    <path stroke-width="1.2" opacity="0.85" d="M 40 5000 C 120 5160, 20 5340, 110 5520 C 210 5720, 30 5900, 100 6100 C 160 6240, 70 6340, 90 6400"/>
    <path stroke-width="1.15" opacity="0.9" d="M 1400 5080 C 1320 5240, 1410 5420, 1280 5600 C 1180 5760, 1380 5940, 1260 6120 C 1180 6240, 1340 6340, 1300 6400"/>
    <path stroke-width="0.65" d="M 720 2200 C 760 2320, 680 2440, 740 2580"/>
    <path stroke-width="0.55" d="M 900 4100 C 940 4220, 860 4360, 920 4500"/>
  </g>
</svg>
'''
with open(os.path.join(ASSETS, "veins.svg"), "w", encoding="utf-8") as f:
    f.write(svg)
print("veins.svg")
print("done")
