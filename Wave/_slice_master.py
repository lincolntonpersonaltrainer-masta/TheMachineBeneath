"""Slice the master AI background painting into top / seamless-mid / bottom
bands so the page background is the painting itself at any page height."""
from PIL import Image, ImageFilter
import numpy as np

im = Image.open("assets/bg-master.png").convert("RGB")
W, H = im.size
print("master", im.size)

# 2x upscale for large displays (painterly texture upscales gracefully)
im = im.resize((W * 2, H * 2), Image.Resampling.LANCZOS)
im = im.filter(ImageFilter.UnsharpMask(radius=2, percent=45, threshold=2))
W, H = im.size

TOP_END = 0.45     # paper tear + light shaft + upper cracks
MID_A, MID_B = 0.42, 0.65   # sparse stone band for the repeating middle
BOT_START = 0.62   # dawn basin

top = im.crop((0, 0, W, int(H * TOP_END)))
top.save("assets/bg-top.jpg", quality=90, optimize=True)
print("bg-top", top.size, "ratio", round(top.height / top.width, 4))

bot = im.crop((0, int(H * BOT_START), W, H))
bot.save("assets/bg-bottom.jpg", quality=90, optimize=True)
print("bg-bottom", bot.size, "ratio", round(bot.height / bot.width, 4))

# middle band -> vertically seamless (crossfade the wrap edge)
mid = np.array(im.crop((0, int(H * MID_A), W, int(H * MID_B)))).astype(np.float32)
h = mid.shape[0]
m = 140  # crossfade margin
w = np.linspace(0, 1, m)[:, None, None]
blended = mid.copy()
blended[:m] = mid[:m] * w + mid[h - m:] * (1 - w)
out = blended[: h - m]  # drop duplicated tail
Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(
    "assets/bg-mid.jpg", quality=90, optimize=True)
print("bg-mid", out.shape[1], out.shape[0], "ratio", round(out.shape[0] / out.shape[1], 4))
