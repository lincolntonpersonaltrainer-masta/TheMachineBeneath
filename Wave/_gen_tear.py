"""Generate the torn-paper edge used to join the book world to the Wave.
Outputs (all share one edge curve so they align pixel-for-pixel):
  assets/tear-mask.png  - alpha mask: opaque = paper, transparent = stone
  assets/tear-edge.png  - overlay: fibre rim, gold leaf, glow, drop shadow
  assets/bg-top-stone.jpg - bg-top.jpg with its painted paper band cropped off
"""
import numpy as np
from PIL import Image, ImageFilter

W, H = 2400, 600
rng = np.random.default_rng(7)

def noise1d(n, octaves, base_scale, amp):
    out = np.zeros(n)
    for o in range(octaves):
        k = base_scale >> o
        if k < 2: break
        pts = rng.normal(0, 1, n // k + 3)
        xs = np.linspace(0, len(pts) - 1, n)
        idx = xs.astype(int); f = xs - idx
        idx2 = np.minimum(idx + 1, len(pts) - 1)
        # smoothstep interpolation
        f = f * f * (3 - 2 * f)
        out += (pts[idx] * (1 - f) + pts[idx2] * f) * amp / (2 ** o)
    return out

x = np.arange(W)
t = x / (W - 1)
# broad dome: paper hangs lowest at centre, rises toward both sides
dome = 0.14 + 0.72 * (0.5 - 0.5 * np.cos(np.pi * (1 - np.abs(2 * t - 1)) ))
dome = 0.14 + 0.72 * np.sin(np.pi * t) ** 1.3
edge = dome * H
edge += noise1d(W, 4, 512, 46.0)     # large rips
edge += noise1d(W, 5, 96, 9.0)       # chunky deckle
edge += noise1d(W, 3, 24, 3.0)       # fine deckle
edge = np.clip(edge, 20, H - 12)

yy = np.arange(H)[:, None].astype(float)
ex = edge[None, :]
d = yy - ex                 # >0 below the edge (stone side)

# fibre roughness: jitter the boundary with fine 2-D noise
fine = rng.normal(0, 1, (H // 4 + 2, W // 4 + 2))
fine = np.kron(fine, np.ones((4, 4)))[:H, :W]
fine = np.asarray(Image.fromarray(((fine + 4) * 30).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.6)), float) / 30 - 4
boundary = d + fine * 2.2
paper = (boundary < 0).astype(np.uint8) * 255
# scattered paper fibres poking into the tear
fib = (rng.random((H, W)) < 0.35) & (boundary >= 0) & (boundary < 3.5)
paper[fib] = 255
mask = Image.fromarray(paper, "L").filter(ImageFilter.GaussianBlur(0.6))
rgba = Image.merge("RGBA", [Image.new("L", (W, H), 255)] * 3 + [mask])
rgba.save("assets/tear-mask.png", optimize=True)

# ---------- overlay ----------
ov = np.zeros((H, W, 4), float)
def add(color, alpha):
    a = np.clip(alpha, 0, 1)[..., None]
    ov[..., :3] = ov[..., :3] * (1 - a) + np.array(color) * a
    ov[..., 3] = ov[..., 3] + a[..., 0] * (1 - ov[..., 3])

# everything painted on the stone side must reach zero before the image's
# bottom row, or the overlay's rectangle shows as a hard horizontal line
bottom_fade = np.clip((H - 1 - yy) / 70.0, 0, 1) ** 1.5 * np.ones((1, W))
# soft drop shadow on the stone below the paper
shadow = np.where(boundary > 0, 0.62 * np.exp(-boundary / 34.0), 0) * bottom_fade
add((4, 3, 2), shadow)
# gold glow seeping out from under the rip
glow = np.where(boundary > 0, 0.46 * np.exp(-boundary / 30.0), 0) * bottom_fade
add((214, 168, 84), glow * (0.7 + 0.3 * rng.random((H, W))))
# darker scorched fibre band right at the rim (paper side)
rim = np.where((boundary <= 0) & (boundary > -9), 0.55 * np.exp(boundary / 4.0), 0)
add((132, 104, 62), rim)
# thin bright fibre highlight just inside the rim
hi = np.where((boundary <= -1.5) & (boundary > -4.5), 0.38, 0)
add((246, 236, 214), hi)
# gold leaf speckle straddling the edge
sp = rng.random((H, W))
leaf = ((boundary > -3) & (boundary < 8) & (sp < 0.5)).astype(float)
leaf = np.asarray(Image.fromarray((leaf * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.8)), float) / 255
add((236, 196, 104), leaf * 0.95)
bright = ((boundary > -1) & (boundary < 4) & (sp < 0.22)).astype(float)
add((255, 232, 160), bright)

crack = np.zeros((H, W))
for _ in range(38):
    x0 = int(rng.uniform(40, W - 40)); y = edge[x0] + 2; xx = float(x0)
    length = int(rng.uniform(60, 260)); dx = rng.normal(0, 0.35)
    for i in range(length):
        y += 1; dx += rng.normal(0, 0.18); dx = np.clip(dx, -1.2, 1.2); xx += dx
        yi, xi = int(y), int(xx)
        if yi >= H or xi < 1 or xi >= W - 1: break
        fade = 1 - i / length
        crack[yi, xi-1:xi+2] = np.maximum(crack[yi, xi-1:xi+2], [0.35*fade, fade, 0.35*fade])
        if rng.random() < 0.04:  # small branch
            bx, by, bdx = xx, y, rng.choice([-1, 1]) * rng.uniform(0.6, 1.4)
            for j in range(int(rng.uniform(15, 60))):
                by += 1; bx += bdx; byi, bxi = int(by), int(bx)
                if byi >= H or bxi < 0 or bxi >= W: break
                crack[byi, bxi] = max(crack[byi, bxi], 0.7 * fade * (1 - j / 60))
crack_soft = np.asarray(Image.fromarray((crack * 255).clip(0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.5)), float) / 255
add((190, 140, 60), crack_soft * 0.55 * bottom_fade)
add((248, 214, 132), crack * 0.9 * bottom_fade)

out = Image.fromarray(np.dstack([ov[..., :3].clip(0, 255), (ov[..., 3] * 255).clip(0, 255)]).astype(np.uint8), "RGBA")
out.save("assets/tear-edge.png", optimize=True)

# ---------- stone plate without the painted paper band ----------
bg = Image.open("assets/bg-top.jpg")
crop = bg.crop((0, 345, bg.width, bg.height))
crop.save("assets/bg-top-stone.jpg", quality=88)
print("stone plate", crop.size, "ratio h/w =", round(crop.height / crop.width * 100, 2), "vw")
