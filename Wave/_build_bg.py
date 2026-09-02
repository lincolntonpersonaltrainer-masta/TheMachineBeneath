"""Build the page background bands from the hi-res tile set.
Each band comes from a single tile (internally seamless); the bottom basin is
a crossfade of the two basin tiles into one centered bowl. Outputs web-weight
JPGs. Re-run after replacing tiles in wave-background-split/."""
from PIL import Image, ImageFilter
import numpy as np
import os

SRC = "wave-background-split"
OUT_W = 2400          # served width — plenty for 2560 displays
Q = 84


def load(n):
    return Image.open(os.path.join(SRC, n + ".png")).convert("RGB")


def save(img, name):
    if img.width > OUT_W:
        img = img.resize((OUT_W, round(img.height * OUT_W / img.width)),
                         Image.Resampling.LANCZOS)
    img.save(os.path.join("assets", name), quality=Q, optimize=True)
    kb = os.path.getsize(os.path.join("assets", name)) // 1024
    print(name, img.size, "ratio", round(img.height / img.width, 4), kb, "KB")


# ── top band: 01 and 02 side by side — paper wings deep at the outer edges,
#    tapering to nothing at the center (the mock's dark peak). Their inner
#    edges are dark stone, so a narrow crossfade there is invisible. ──────────
lt = np.array(load("01-top-left")).astype(np.float32)
rt = np.array(load("02-top-right")).astype(np.float32)
hh_t, tw = lt.shape[:2]
OV = 220  # crossfade overlap in px
out_w = tw * 2 - OV
top = np.zeros((hh_t, out_w, 3), np.float32)
top[:, : tw - OV] = lt[:, : tw - OV]
top[:, tw:] = rt[:, OV:]
w_f = np.linspace(0, 1, OV)[None, :, None]
top[:, tw - OV: tw] = lt[:, tw - OV:] * (1 - w_f) + rt[:, :OV] * w_f
top = Image.fromarray(np.clip(top, 0, 255).astype(np.uint8))
save(top, "bg-top.jpg")

# ── middle band: quiet cracked stone, vertically seamless ────────────────────
mid = load("05-lower-mid-left")
mid = mid.crop((0, 0, mid.width, int(mid.height * 0.78)))  # drop warm lower edge
arr = np.array(mid).astype(np.float32)
h = arr.shape[0]
m = 170
w = np.linspace(0, 1, m)[:, None, None]
arr[:m] = arr[:m] * w + arr[h - m:] * (1 - w)
mid = Image.fromarray(np.clip(arr[: h - m], 0, 255).astype(np.uint8))
save(mid, "bg-mid.jpg")

# ── bottom band: two basin tiles crossfaded into one centered bowl ───────────
l = np.array(load("07-bottom-left")).astype(np.float32)
r = np.array(load("08-bottom-right")).astype(np.float32)
hh, ww = l.shape[:2]
blend = np.zeros_like(l)
fade = np.clip((np.arange(ww) - ww * 0.35) / (ww * 0.3), 0, 1)[None, :, None]
blend = l * (1 - fade) + r * fade
bot = Image.fromarray(np.clip(blend, 0, 255).astype(np.uint8))
bot = bot.filter(ImageFilter.GaussianBlur(0.4))
save(bot, "bg-bottom.jpg")
