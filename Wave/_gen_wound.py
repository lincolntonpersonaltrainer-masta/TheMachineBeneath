"""The wound: a fracture that starts as a hairline beneath the book cover and
widens downward until the stone beneath swallows the page.

Outputs (one shared edge geometry so they align pixel-for-pixel):
  assets/wound-mask.png   alpha = the wound itself (subtracted from the paper mask)
  assets/wound-edge.png   overlay: torn paper fibres, shadow onto stone, gold only
                          in the deepest portions
  assets/paper.jpg        seamless cream paper tile for the surface below the cover
"""
import numpy as np
from PIL import Image, ImageFilter

W, H = 2000, 1300
rng = np.random.default_rng(21)

def noise1d(n, octaves, base_scale, amp):
    out = np.zeros(n)
    for o in range(octaves):
        k = base_scale >> o
        if k < 2: break
        pts = rng.normal(0, 1, n // k + 3)
        xs = np.linspace(0, len(pts) - 1, n)
        idx = xs.astype(int); f = xs - idx
        idx2 = np.minimum(idx + 1, len(pts) - 1)
        f = f * f * (3 - 2 * f)
        out += (pts[idx] * (1 - f) + pts[idx2] * f) * amp / (2 ** o)
    return out

y = np.arange(H); t = y / (H - 1)
# half-width profile: hairline for the first 12%, then an accelerating opening
# that reaches the full half-width at 90% and stays open to the bottom
open_t = np.clip((t - 0.12) / 0.78, 0, 1)
prof = open_t ** 2.1
half = np.maximum(1.2, prof * (W / 2) * 1.04)
# the two lips of the wound wander independently; more as the wound widens
wob = 1 + 0.25 * np.tanh(prof * 4)
left = W / 2 - half + noise1d(H, 4, 256, 22.0) * wob - np.abs(noise1d(H, 3, 40, 5.0))
right = W / 2 + half + noise1d(H, 4, 256, 22.0) * wob + np.abs(noise1d(H, 3, 40, 5.0))
# the hairline drifts a little so it reads as a crack, not a ruler
drift = noise1d(H, 3, 300, 14.0) * (1 - prof)
left += drift; right += drift
left = np.clip(left, -40, W + 40); right = np.clip(right, -40, W + 40)

xx = np.arange(W)[None, :].astype(float)
dl = xx - left[:, None]          # >0 inside the wound past the left lip
dr = right[:, None] - xx         # >0 inside the wound before the right lip
inside = np.minimum(dl, dr)      # distance to nearest lip, positive inside
# fibre jitter on both lips
fine = rng.normal(0, 1, (H // 3 + 2, W // 3 + 2))
fine = np.kron(fine, np.ones((3, 3)))[:H, :W]
fine = np.asarray(Image.fromarray(((fine + 4) * 30).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.4)), float) / 30 - 4
b = inside + fine * 1.8 * np.minimum(1, 0.25 + prof[:, None] * 3)

wound = (b > 0).astype(np.uint8) * 255
mask = Image.fromarray(wound, "L").filter(ImageFilter.GaussianBlur(0.5))
Image.merge("RGBA", [Image.new("L", (W, H), 255)] * 3 + [mask]).save("assets/wound-mask.png", optimize=True)

# ---------- overlay ----------
ov = np.zeros((H, W, 4), float)
def add(color, alpha):
    a = np.clip(alpha, 0, 1)[..., None]
    ov[..., :3] = ov[..., :3] * (1 - a) + np.array(color) * a
    ov[..., 3] = ov[..., 3] + a[..., 0] * (1 - ov[..., 3])

depth = np.clip((t - 0.3) / 0.55, 0, 1)[:, None] ** 1.4   # gold only where it is deep
# stone side: shadow of the paper's thickness falling into the wound
shadow = np.where(b > 0, 0.66 * np.exp(-b / 26.0), 0)
add((3, 2, 2), shadow)
# paper side: torn fibre band, darker right at the lip
fib = np.where((b <= 0) & (b > -10), 0.5 * np.exp(b / 4.5), 0)
add((128, 100, 62), fib)
hi = np.where((b <= -1.5) & (b > -4.5), 0.32, 0)
add((248, 240, 222), hi)
# the hairline itself: a dark thread where the wound is too thin to show stone
hair = np.where((np.abs(xx - (left[:, None] + right[:, None]) / 2) < 1.6) & (prof[:, None] < 0.02), 0.75, 0)
add((40, 30, 20), hair)
# gold: glow into the wound and leaf on the lips, growing with depth
glow = np.where(b > 0, 0.5 * np.exp(-b / 30.0), 0) * depth
add((214, 168, 84), glow * (0.7 + 0.3 * rng.random((H, W))))
sp = rng.random((H, W))
leaf = (((b > -3) & (b < 7) & (sp < 0.5)).astype(float)) * depth
leaf = np.asarray(Image.fromarray((leaf * 255).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8)), float) / 255
add((236, 196, 104), leaf * 0.95)
bright = (((b > -1) & (b < 4) & (sp < 0.22)).astype(float)) * depth
add((255, 232, 160), bright)
# a few gold threads run from the lips out into the paper, only where deep
crack = np.zeros((H, W))
for _ in range(26):
    y0 = int(rng.uniform(0.45 * H, 0.9 * H)); side = rng.choice([-1, 1])
    x = left[y0] if side < 0 else right[y0]; yy_ = float(y0); dx = side * rng.uniform(0.8, 1.6); dy = rng.normal(0, 0.4)
    for i in range(int(rng.uniform(60, 200))):
        x += dx; yy_ += dy; dx += rng.normal(0, 0.12) ; dy += rng.normal(0, 0.15)
        xi, yi = int(x), int(yy_)
        if xi < 1 or xi >= W - 1 or yi < 1 or yi >= H - 1: break
        fade = 1 - i / 200
        crack[yi - 1:yi + 2, xi] = np.maximum(crack[yi - 1:yi + 2, xi], [0.35 * fade, fade, 0.35 * fade])
crack *= depth
crack_soft = np.asarray(Image.fromarray((crack * 255).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.2)), float) / 255
add((190, 140, 60), crack_soft * 0.5)
add((248, 214, 132), crack * 0.85)
# nothing may touch the image's outer rectangle
edge_fade = np.ones((H, W))
edge_fade *= np.clip(np.arange(W) / 60.0, 0, 1)[None, :] * np.clip((W - 1 - np.arange(W)) / 60.0, 0, 1)[None, :]
edge_fade *= np.clip((H - 1 - np.arange(H)) / 50.0, 0, 1)[:, None]
ov[..., 3] *= edge_fade
Image.fromarray(np.dstack([ov[..., :3].clip(0, 255), (ov[..., 3] * 255).clip(0, 255)]).astype(np.uint8), "RGBA").save("assets/wound-edge.png", optimize=True)

# ---------- seamless cream paper ----------
S = 1024
base = np.full((S, S), 248.0)
for scale, amp in ((64, 3.2), (16, 2.0), (4, 1.1)):
    n = rng.normal(0, 1, (S // scale, S // scale))
    n = np.kron(n, np.ones((scale, scale)))
    n = np.asarray(Image.fromarray(((n + 4) * 30).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(scale / 2.2)), float) / 30 - 4
    base += n * amp
# make it tile: cross-fade the edges
paper = base.copy()
for k in range(S):
    w = min(1, k / 96.0)
    paper[k, :] = base[k, :] * w + base[(k + S // 2) % S, :] * (1 - w) if k < 96 else paper[k, :]
paper = (paper + np.roll(paper, S // 2, axis=1)) / 2
img = np.dstack([paper * 1.0, paper * 0.985, paper * 0.965]).clip(0, 255).astype(np.uint8)
Image.fromarray(img, "RGB").save("assets/paper.jpg", quality=90)
print("wound assets written", W, H)
