"""Placeholder background plates until AI versions arrive."""
from PIL import Image, ImageDraw, ImageFilter
import numpy as np
import os

def fbm(size_y, size_x, octaves=6, seed=0, persistence=0.55):
    r = np.random.default_rng(seed)
    out = np.zeros((size_y, size_x))
    amp, tot = 1.0, 0.0
    for o in range(octaves):
        f = 2 ** o
        g = r.random((max(2, f * 3), max(2, f * 3)))
        layer = np.array(Image.fromarray((g * 255).astype(np.uint8), "L")
                         .resize((size_x, size_y), Image.Resampling.BICUBIC)) / 255.0
        out += layer * amp
        tot += amp
        amp *= persistence
    return out / tot

ROOT = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(ROOT, "assets")
rng = np.random.default_rng(5)

W, H = 2048, 1280


def crack_net(w, h, n, seed, downward=True, seg=34):
    layer = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(layer)
    r = np.random.default_rng(seed)

    def walk(x, y, a, steps, width, depth):
        pts = [(x, y)]
        for _ in range(steps):
            a += r.normal(0, 0.45)
            a += ((np.pi / 2 if downward else -np.pi / 2) - a) * 0.12
            x += np.cos(a) * seg
            y += np.sin(a) * seg
            pts.append((x, y))
            if depth < 2 and r.random() < 0.16:
                walk(x, y, a + r.choice([-1, 1]) * r.uniform(0.5, 1.1),
                     int(steps * 0.4), max(1, width - 1), depth + 1)
        d.line(pts, fill=255, width=width)

    for i in range(n):
        # bias cracks toward the outer thirds so hero/center content stays clean
        if downward:
            x0 = (r.uniform(0.02, 0.3) if r.random() < 0.5 else r.uniform(0.7, 0.98)) * w
        else:
            x0 = r.uniform(0.02, 0.98) * w
        y0 = r.uniform(0, 0.08) * h if downward else h - r.uniform(0, 0.08) * h
        walk(x0, y0, np.pi / 2 if downward else -np.pi / 2,
             int(r.integers(12, 26)), int(r.integers(2, 4)), 0)
    return layer


def stone_base(seed):
    c = fbm(H, W, octaves=7, seed=seed)
    c2 = fbm(H, W, octaves=4, seed=seed + 1)
    base = np.zeros((H, W, 3), np.float32)
    base[:, :, 0] = 11 + c * 13 + c2 * 5
    base[:, :, 1] = 10 + c * 11 + c2 * 4
    base[:, :, 2] = 8 + c * 9 + c2 * 3
    return base


def apply_cracks(base, net, tint, fade_axis):
    """fade_axis: array (H,) multiplying crack brightness per row."""
    soft = np.array(net.filter(ImageFilter.GaussianBlur(10))) / 255.0
    core = np.array(net.filter(ImageFilter.GaussianBlur(1.0))) / 255.0
    f = fade_axis[:, None]
    base += (soft * f)[:, :, None] * (np.array(tint) * 0.45)
    base += (core * f)[:, :, None] * np.array(tint)
    return base


yy = np.arange(H)

# top plate: bright at top, dead by bottom third
top = stone_base(71)
fade = np.clip(1.15 - yy / (H * 0.72), 0, 1) ** 1.3
top = apply_cracks(top, crack_net(W, H, 10, 72, downward=True), (225, 178, 88), fade)
top *= np.clip(1.25 - yy / (H * 0.9), 0.02, 1)[:, None, None] * 0.9 + 0.1
img = np.clip(top + rng.normal(0, 2.4, top.shape), 0, 255).astype(np.uint8)
Image.fromarray(img).save(os.path.join(ASSETS, "bg-top.jpg"), quality=86, optimize=True)
print("bg-top.jpg")

# bottom plate: molten glow from below
bot = stone_base(81)
fade_b = np.clip((yy / H - 0.25) / 0.75, 0, 1) ** 1.4
bot = apply_cracks(bot, crack_net(W, H, 18, 82, downward=False), (236, 148, 56), fade_b)
glow = np.clip((yy / H - 0.55) / 0.45, 0, 1) ** 2
bot += glow[:, None, None] * np.array([70, 34, 8])
img = np.clip(bot + rng.normal(0, 2.4, bot.shape), 0, 255).astype(np.uint8)
Image.fromarray(img).save(os.path.join(ASSETS, "bg-bottom.jpg"), quality=86, optimize=True)
print("bg-bottom.jpg")

# mid tile: subtle
S = 1024
c = fbm(S, S, octaves=7, seed=91)
c2 = fbm(S, S, octaves=4, seed=92)
mid = np.zeros((S, S, 3), np.float32)
mid[:, :, 0] = 12 + c * 11 + c2 * 4
mid[:, :, 1] = 11 + c * 9 + c2 * 3
mid[:, :, 2] = 9 + c * 7 + c2 * 3
img = np.clip(mid + rng.normal(0, 2.0, mid.shape), 0, 255).astype(np.uint8)
Image.fromarray(img).save(os.path.join(ASSETS, "bg-mid.jpg"), quality=86, optimize=True)
print("bg-mid.jpg")
