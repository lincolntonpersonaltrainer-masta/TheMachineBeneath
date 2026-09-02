"""Premium procedural assets: cracked stone bg, fibrous torn paper, richer covers."""
from PIL import Image, ImageDraw, ImageFilter, ImageEnhance
import numpy as np
import os

ROOT = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(ROOT, "assets")
COVERS = os.path.join(ASSETS, "covers")
os.makedirs(COVERS, exist_ok=True)
rng = np.random.default_rng(11)


def fbm(size_y, size_x, octaves=6, seed=0, persistence=0.55):
    """Fractal value noise in [0,1]."""
    r = np.random.default_rng(seed)
    out = np.zeros((size_y, size_x))
    amp, tot = 1.0, 0.0
    for o in range(octaves):
        f = 2 ** o
        gy, gx = max(2, f * 3), max(2, f * 3)
        g = r.random((gy, gx))
        layer = np.array(Image.fromarray((g * 255).astype(np.uint8), "L")
                         .resize((size_x, size_y), Image.Resampling.BICUBIC)) / 255.0
        out += layer * amp
        tot += amp
        amp *= persistence
    return out / tot


def crack_paths(w, h, n, seed, seg=30):
    """Return list of polylines wandering across the field."""
    r = np.random.default_rng(seed)
    paths = []
    for _ in range(n):
        x = r.uniform(0, w)
        y = r.uniform(0, h)
        a = r.uniform(0, np.pi * 2)
        pts = [(x, y)]
        steps = r.integers(8, 26)
        for _ in range(steps):
            a += r.normal(0, 0.5)
            x += np.cos(a) * seg
            y += np.sin(a) * seg
            pts.append((x, y))
            if r.random() < 0.18 and len(paths) < n * 2:
                # short branch
                bx, by, ba = x, y, a + r.choice([-1, 1]) * r.uniform(0.6, 1.2)
                bpts = [(bx, by)]
                for _ in range(int(r.integers(3, 8))):
                    ba += r.normal(0, 0.4)
                    bx += np.cos(ba) * seg * 0.7
                    by += np.sin(ba) * seg * 0.7
                    bpts.append((bx, by))
                paths.append(bpts)
        paths.append(pts)
    return paths


# ───────────────────────── cracked stone background tile ─────────────────────
BW, BH = 1600, 1600
stone = fbm(BH, BW, octaves=7, seed=21)
slate = fbm(BH, BW, octaves=4, seed=33)
base = np.zeros((BH, BW, 3))
base[:, :, 0] = 13 + stone * 14 + slate * 6
base[:, :, 1] = 11 + stone * 12 + slate * 5
base[:, :, 2] = 9 + stone * 9 + slate * 4

# dark fissures (unlit cracks)
fis = Image.new("L", (BW, BH), 0)
d = ImageDraw.Draw(fis)
for p in crack_paths(BW, BH, 26, 5, seg=42):
    d.line(p, fill=110, width=2)
fis = fis.filter(ImageFilter.GaussianBlur(1.6))
fa = np.array(fis) / 255.0
base -= fa[:, :, None] * np.array([9, 8, 7])

img = Image.fromarray(np.clip(base + rng.normal(0, 3.2, base.shape), 0, 255).astype(np.uint8))
img.save(os.path.join(ASSETS, "stone.jpg"), quality=88, optimize=True)
print("stone.jpg")

# ───────────────────────── fibrous torn paper header ──────────────────────────
PW, PH = 2560, 760
yy, xx = np.mgrid[0:PH, 0:PW]

# torn edge profile: dark mountain rises into the paper at center — paper deep
# at the outer edges, edge climbing to a peak near the top middle (like mock)
tx = xx[0] / PW
profile = (
    430
    - 380 * np.exp(-((tx - 0.5) ** 2) / (2 * 0.20 ** 2))   # central dark peak
    + 90 * np.sin(tx * 9.0) * np.exp(-((tx - 0.5) ** 2) / (2 * 0.34 ** 2)) * 0.3
)
# jagged torn detail: random-walk + spiky high-frequency noise
r_e = np.random.default_rng(42)
walk = r_e.normal(0, 9, PW).cumsum()
walk -= np.linspace(walk[0], walk[-1], PW)          # keep ends anchored
walk *= 0.35
rough = np.convolve(r_e.normal(0, 1, PW), np.ones(25) / 25, mode="same") * 90
spikes = np.convolve(r_e.normal(0, 1, PW), np.ones(13) / 13, mode="same") * 30 + rough
edge = np.clip(profile + walk + spikes, 24, PH - 40)

mask = (yy < edge[None, :]).astype(np.float32)

# deckle: rough soft lip just past the edge (torn fibers)
fiber_band = np.clip(1 - (yy - edge[None, :]) / 26.0, 0, 1) * (yy >= edge[None, :])
fiber_tex = fbm(PH, PW, octaves=8, seed=51, persistence=0.62)
fibers = (fiber_band * (fiber_tex > 0.52)).astype(np.float32)

paper_tex = fbm(PH, PW, octaves=7, seed=61)
paper_shade = fbm(PH, PW, octaves=3, seed=62)
rgb = np.zeros((PH, PW, 3), np.float32)
rgb[:, :, 0] = 242 + paper_tex * 12 - paper_shade * 14
rgb[:, :, 1] = 236 + paper_tex * 11 - paper_shade * 15
rgb[:, :, 2] = 224 + paper_tex * 10 - paper_shade * 17

# subtle warm age spots
spots = fbm(PH, PW, octaves=5, seed=63)
rgb[:, :, 2] -= np.clip(spots - 0.62, 0, 1) * 60
rgb[:, :, 1] -= np.clip(spots - 0.62, 0, 1) * 24

# shadowed underside near the tear (paper curls slightly)
under = np.clip(1 - (edge[None, :] - yy) / 60.0, 0, 1) * mask
rgb -= (under ** 2.4)[:, :, None] * np.array([30, 32, 36])

alpha = np.clip(mask + fibers * 0.85, 0, 1)

# gold kintsugi cracks *on* the paper running toward the tear edge
gold_layer = Image.new("L", (PW, PH), 0)
gd = ImageDraw.Draw(gold_layer)
r2 = np.random.default_rng(77)
for i in range(22):
    x = r2.uniform(0.03, 0.97) * PW
    e_at = np.interp(x, np.arange(PW), edge)
    y = e_at + r2.uniform(-10, 6)
    a = -np.pi / 2 + r2.normal(0, 0.5)
    pts = [(x, y)]
    for _ in range(int(r2.integers(5, 16))):
        a += r2.normal(0, 0.55)
        a += (-np.pi / 2 - a) * 0.25
        x += np.cos(a) * 26
        y += np.sin(a) * 26
        pts.append((x, y))
    gd.line(pts, fill=255, width=int(r2.integers(2, 4)))
gold_soft = np.array(gold_layer.filter(ImageFilter.GaussianBlur(3.5))) / 255.0
gold_core = np.array(gold_layer.filter(ImageFilter.GaussianBlur(0.7))) / 255.0
gold_on_paper = np.clip(gold_core * mask, 0, 1)
glow_on_paper = np.clip(gold_soft * mask, 0, 1)
rgb = rgb * (1 - gold_on_paper[:, :, None] * 0.9)
rgb += glow_on_paper[:, :, None] * np.array([120, 88, 30]) * 0.6
rgb += gold_on_paper[:, :, None] * np.array([206, 164, 70])

# gilded torn lip: broken flecks of gold along the very edge
lip = np.clip(1 - np.abs(yy - edge[None, :]) / 3.5, 0, 1)
lip *= (fbm(PH, PW, octaves=8, seed=81, persistence=0.68) > 0.55)
rgb += lip[:, :, None] * np.array([196, 150, 56])
alpha = np.clip(alpha + lip * 0.85, 0, 1)

out = np.zeros((PH, PW, 4), np.uint8)
out[:, :, :3] = np.clip(rgb, 0, 255).astype(np.uint8)
out[:, :, 3] = (alpha * 255).astype(np.uint8)
Image.fromarray(out, "RGBA").save(os.path.join(ASSETS, "tear-paper.png"), optimize=True)
print("tear-paper.png", (PW, PH))

# ───────────────────────── covers (richer) ─────────────────────────
S = 1024
yy, xx = np.mgrid[0:S, 0:S].astype(np.float32)


def vign(img_arr, amt=0.55):
    cx = cy = S / 2
    d = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) / (S * 0.72)
    v = 1 - np.clip(d, 0, 1) ** 2 * amt
    return img_arr * v[:, :, None]


def save_cover(name, arr, blur=0.5):
    arr = vign(arr)
    arr = np.clip(arr + rng.normal(0, 2.6, arr.shape), 0, 255).astype(np.uint8)
    im = Image.fromarray(arr).filter(ImageFilter.GaussianBlur(blur))
    im = ImageEnhance.Contrast(im).enhance(1.1)
    im.save(os.path.join(COVERS, name), quality=90, optimize=True)
    print("cover", name)


def clouds(seed, octaves=6):
    return fbm(S, S, octaves=octaves, seed=seed)


# 1 Being — luminous halo over misted sea
c = clouds(101)
bg = np.zeros((S, S, 3), np.float32)
bg[:, :, 0] = 14 + c * 20
bg[:, :, 1] = 12 + c * 16
bg[:, :, 2] = 10 + c * 12
horizon = S * 0.62
sea = np.clip((yy - horizon) / (S - horizon), 0, 1)
bg += sea[:, :, None] * np.array([12, 12, 14])
mist = np.exp(-((yy - horizon) ** 2) / (2 * (S * 0.10) ** 2)) * (0.5 + c * 0.8)
bg += mist[:, :, None] * np.array([52, 40, 22])
cx0, cy0, R = S * 0.5, S * 0.44, S * 0.20
dd = np.sqrt((xx - cx0) ** 2 + (yy - cy0) ** 2)
ring = np.exp(-((dd - R) ** 2) / (2 * (S * 0.014) ** 2))
halo = np.exp(-((dd - R) ** 2) / (2 * (S * 0.06) ** 2))
inner = np.exp(-(dd ** 2) / (2 * (S * 0.10) ** 2)) * 0.30
bg += halo[:, :, None] * np.array([120, 84, 30])
bg += ring[:, :, None] * np.array([255, 216, 130])
bg += inner[:, :, None] * np.array([200, 160, 90])
# shimmering reflection column
col = np.exp(-((xx - cx0) ** 2) / (2 * (S * 0.05) ** 2)) * sea
shimmer = (clouds(102, 8) > 0.5).astype(np.float32)
bg += (col * (0.35 + shimmer * 0.5))[:, :, None] * np.array([150, 110, 50])
save_cover("01-being.jpg", bg)

# 2 Becoming — branching gold filament in the dark
c = clouds(111)
bg = np.zeros((S, S, 3), np.float32)
bg[:, :, 0] = 10 + c * 10
bg[:, :, 1] = 9 + c * 8
bg[:, :, 2] = 8 + c * 7
bolt = Image.new("L", (S, S), 0)
bd = ImageDraw.Draw(bolt)
r3 = np.random.default_rng(9)
def draw_bolt(x, y, a, steps, w):
    pts = [(x, y)]
    for _ in range(steps):
        a += r3.normal(0, 0.35)
        a += (np.pi / 2 - a) * 0.10
        x += np.cos(a) * 22
        y += np.sin(a) * 22
        pts.append((x, y))
        if w > 1 and r3.random() < 0.2:
            draw_bolt(x, y, a + r3.choice([-1, 1]) * r3.uniform(0.5, 1.0),
                      int(steps * 0.4), w - 1)
    bd.line(pts, fill=255, width=w * 2)
draw_bolt(S * 0.46, S * 0.05, np.pi / 2 + 0.3, 44, 3)
soft = np.array(bolt.filter(ImageFilter.GaussianBlur(16))) / 255.0
core = np.array(bolt.filter(ImageFilter.GaussianBlur(1.2))) / 255.0
bg += soft[:, :, None] * np.array([95, 58, 18])
bg += core[:, :, None] * np.array([240, 196, 105])
save_cover("02-becoming.jpg", bg)

# 3 The Fall — storm vortex with light seam
c = clouds(121, 7)
c2 = clouds(122, 5)
bg = np.zeros((S, S, 3), np.float32)
bg[:, :, 0] = 9 + c * 26 + c2 * 8
bg[:, :, 1] = 10 + c * 26 + c2 * 8
bg[:, :, 2] = 12 + c * 30 + c2 * 10
ang = np.arctan2(yy - S * 0.48, xx - S * 0.5)
dd = np.sqrt((xx - S * 0.5) ** 2 + (yy - S * 0.48) ** 2)
swirl = np.sin(ang * 3 + dd / 60.0) * np.exp(-dd / (S * 0.5))
bg += np.clip(swirl, 0, 1)[:, :, None] * np.array([16, 17, 22])
seam = np.exp(-((xx - S * 0.5 + np.sin(yy / 90) * 24) ** 2) / (2 * 8 ** 2))
seam_soft = np.exp(-((xx - S * 0.5 + np.sin(yy / 90) * 24) ** 2) / (2 * 42 ** 2))
bg += seam_soft[:, :, None] * np.array([70, 54, 26]) * (1 - yy / S * 0.4)[:, :, None]
bg += seam[:, :, None] * np.array([235, 214, 160]) * (1 - yy / S * 0.5)[:, :, None]
save_cover("03-fall.jpg", bg, blur=0.8)

# 4 Return — dawn valley, river of light
c = clouds(131)
bg = np.zeros((S, S, 3), np.float32)
grad = 1 - yy / S
bg[:, :, 0] = 20 + grad * 46 + c * 12
bg[:, :, 1] = 12 + grad * 24 + c * 8
bg[:, :, 2] = 8 + grad * 8 + c * 5
sun = np.exp(-(((xx - S * 0.5) ** 2 + (yy - S * 0.34) ** 2) / (2 * (S * 0.07) ** 2)))
halo = np.exp(-(((xx - S * 0.5) ** 2 + (yy - S * 0.36) ** 2) / (2 * (S * 0.24) ** 2)))
bg += halo[:, :, None] * np.array([150, 74, 22]) * 0.6
bg += sun[:, :, None] * np.array([255, 190, 100])
ridge_l = np.clip((S * 0.40 - xx + (yy - S * 0.4) * 0.35) / (S * 0.1), 0, 1)
ridge_r = np.clip((xx - S * 0.60 - (yy - S * 0.4) * 0.35) / (S * 0.1), 0, 1)
dark = np.clip(ridge_l + ridge_r, 0, 1) * np.clip((yy / S - 0.3) * 2, 0, 1)
bg *= (1 - dark * 0.55)[:, :, None]
rvr = np.exp(-((xx - S * 0.5 - np.sin(yy / 120) * 60 * (yy / S)) ** 2)
             / (2 * (10 + (yy / S) * 60) ** 2)) * np.clip((yy / S - 0.38) * 2.4, 0, 1)
bg += rvr[:, :, None] * np.array([170, 110, 40])
save_cover("04-return.jpg", bg)

# 5 The Bottom — void well with ember heart
c = clouds(141, 7)
bg = np.zeros((S, S, 3), np.float32)
bg[:, :, 0] = 8 + c * 9
bg[:, :, 1] = 8 + c * 8
bg[:, :, 2] = 8 + c * 8
dd = np.sqrt((xx - S * 0.5) ** 2 + (yy - S * 0.52) ** 2)
void = np.clip(1 - dd / (S * 0.30), 0, 1) ** 1.5
bg *= (1 - void * 0.9)[:, :, None]
rim = np.exp(-((dd - S * 0.27) ** 2) / (2 * 14 ** 2)) * (0.4 + c * 0.9)
bg += rim[:, :, None] * np.array([64, 48, 24])
ember = np.exp(-(((xx - S * 0.5) ** 2 + (yy - S * 0.60) ** 2) / (2 * 26 ** 2)))
bg += ember[:, :, None] * np.array([120, 62, 18]) * 0.5
save_cover("05-ceremony-1.jpg", bg)

# 6 Ceremony 2 — warm dawn with faint ring
c = clouds(151)
bg = np.zeros((S, S, 3), np.float32)
grad = 1 - yy / S
bg[:, :, 0] = 26 + grad * 40 + c * 14
bg[:, :, 1] = 15 + grad * 20 + c * 9
bg[:, :, 2] = 8 + grad * 6 + c * 5
sun = np.exp(-(((xx - S * 0.54) ** 2 + (yy - S * 0.64) ** 2) / (2 * (S * 0.11) ** 2)))
bg += sun[:, :, None] * np.array([255, 150, 60]) * 0.8
dd = np.sqrt((xx - S * 0.5) ** 2 + (yy - S * 0.46) ** 2)
ring = np.exp(-((dd - S * 0.19) ** 2) / (2 * 10 ** 2)) * 0.6
bg += ring[:, :, None] * np.array([220, 168, 84])
save_cover("06-ceremony-2.jpg", bg)

# ───────────────────────── persona: smoky profile, gold-rimmed ────────────────
PS = 512
yy, xx = np.mgrid[0:PS, 0:PS].astype(np.float32)
c = fbm(PS, PS, octaves=7, seed=161)
face = np.zeros((PS, PS, 3), np.float32)
face[:, :, 0] = 14 + c * 16
face[:, :, 1] = 12 + c * 13
face[:, :, 2] = 10 + c * 10
cx0, cy0 = PS * 0.46, PS * 0.44
head = ((xx - cx0) / (PS * 0.20)) ** 2 + ((yy - cy0) / (PS * 0.26)) ** 2
brow = np.exp(-(((xx - (cx0 + PS * 0.14)) ** 2 / (2 * (PS * 0.03) ** 2))
                + ((yy - (cy0 - PS * 0.06)) ** 2 / (2 * (PS * 0.05) ** 2))))
nose = np.exp(-(((xx - (cx0 + PS * 0.17)) ** 2 / (2 * (PS * 0.022) ** 2))
                + ((yy - (cy0 + PS * 0.04)) ** 2 / (2 * (PS * 0.05) ** 2))))
chin = np.exp(-(((xx - (cx0 + PS * 0.12)) ** 2 / (2 * (PS * 0.035) ** 2))
                + ((yy - (cy0 + PS * 0.17)) ** 2 / (2 * (PS * 0.04) ** 2))))
neck = np.exp(-(((xx - cx0) ** 2 / (2 * (PS * 0.09) ** 2))
                + ((yy - (cy0 + PS * 0.36)) ** 2 / (2 * (PS * 0.13) ** 2))))
sil = np.clip(np.clip(1.15 - head, 0, 1) ** 1.4 + brow * 0.5 + nose * 0.55
              + chin * 0.5 + neck * 0.8, 0, 1)
sil = np.array(Image.fromarray((sil * 255).astype(np.uint8), "L")
               .filter(ImageFilter.GaussianBlur(3))) / 255.0
face += sil[:, :, None] * np.array([16, 14, 13])
rim = np.clip(sil - np.roll(sil, 6, axis=1), 0, 1)
rim = np.array(Image.fromarray((rim * 255).astype(np.uint8), "L")
               .filter(ImageFilter.GaussianBlur(2))) / 255.0
face += rim[:, :, None] * np.array([210, 158, 70]) * 2.2
smoke = np.clip(c - 0.55, 0, 1) * sil
face += smoke[:, :, None] * np.array([60, 45, 26])
glow = np.exp(-(((xx - PS * 0.62) ** 2 + (yy - PS * 0.5) ** 2) / (2 * (PS * 0.3) ** 2)))
face += glow[:, :, None] * np.array([26, 18, 10])
face = np.clip(face + rng.normal(0, 2.4, face.shape), 0, 255).astype(np.uint8)
fimg = Image.fromarray(face).filter(ImageFilter.GaussianBlur(0.7))
m = Image.new("L", (PS, PS), 0)
ImageDraw.Draw(m).ellipse((4, 4, PS - 5, PS - 5), fill=255)
fimg.putalpha(m)
fimg.save(os.path.join(ASSETS, "wave-persona.png"), optimize=True)
print("wave-persona.png")
print("done")
