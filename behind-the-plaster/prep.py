"""Split ../cover.webp into the plaster in front and the painted world behind it. Needs Pillow and numpy.

art/wall.webp    the cover's plaster and gold edges, cut out along the broken openings
art/beneath.webp the painted figures, continued a little way under the plaster so the two can move apart
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter as F
here = Path(__file__).resolve().parent; out = here / 'art'; out.mkdir(exist_ok=True)
TOP = 868  # the openings begin below the title and the row of symbols
im = Image.open(here.parent / 'cover.webp').convert('RGB'); a = np.asarray(im).astype(float) / 255; H, W = a.shape[:2]
hi, lo = a.max(2), a.min(2); sat = (hi - lo) / np.maximum(hi, 1e-3); lum = a @ [.3, .59, .11]
img = lambda m: Image.fromarray((np.clip(m, 0, 1) * 255).astype('uint8'))
arr = lambda i: np.asarray(i).astype(float) / 255
cream = (lum > .50) & (sat < .34)
cream = img(cream.astype(float)).filter(F.MedianFilter(7)).filter(F.MinFilter(5)).filter(F.MaxFilter(5))  # drops scales, stars and whiskers
wall = arr(cream.filter(F.MaxFilter(13)).filter(F.MedianFilter(5))) > .5
warm = (lum > .30) & (sat > .34)  # the gold rim belongs to the plaster when it touches it
rim = arr(img(wall.astype(float)).filter(F.MaxFilter(9))) > .5
wall |= warm & rim; wall[:TOP] = True
yy, xx = np.mgrid[:H, :W]; wall &= ~((xx - 565) ** 2 + (yy - 1030) ** 2 < 60 ** 2)  # the light at the head of the stair is as pale as plaster
soft = arr(img(wall.astype(float)).filter(F.MedianFilter(5)).filter(F.GaussianBlur(.9))); soft[:TOP - 4] = 1
Image.fromarray(np.dstack([np.asarray(im), (soft * 255).astype('uint8')])).save(out / 'wall.webp', quality=90, method=6, exact=True)
# Fill under the plaster from the painting around it, coarse to fine
know = (arr(img(1 - wall).filter(F.MinFilter(7))) > .5).astype(float); rgb = a * know[..., None]
def fill(c, w):
    if min(w.shape) < 4: return c / np.maximum(w, 1e-3)[..., None]
    h, k = w.shape[0] // 2 * 2, w.shape[1] // 2 * 2
    q = lambda m: (m[:h:2, :k:2] + m[1:h:2, :k:2] + m[:h:2, 1:k:2] + m[1:h:2, 1:k:2])
    cw, cc = q(w), q(c); n = np.maximum(cw, 1e-6); low = fill(cc / n[..., None] * np.minimum(cw, 1)[..., None], np.minimum(cw, 1))
    up = np.stack([np.asarray(Image.fromarray(low[..., i].astype('float32')).resize((w.shape[1], w.shape[0]), Image.BICUBIC)) for i in range(3)], 2)
    return c + up * (1 - w)[..., None]
b = fill(rgb, know); y0 = TOP - 60
grain = np.random.default_rng(4).normal(0, .012, b.shape[:2])[..., None] * (1 - know)[..., None]
shade = arr(img(know).filter(F.GaussianBlur(9)))[..., None]; b *= know[..., None] + (1 - know[..., None]) * np.clip(shade * 1.5, .22, 1) * .8  # what was never painted stays dark
Image.fromarray((np.clip(b + grain, 0, 1)[y0:] * 255).astype('uint8')).save(out / 'beneath.webp', quality=88, method=6)
print('openings', f'{1 - wall[TOP:].mean():.0%} of the lower part', 'beneath starts at', y0)

# The ending: the openings closed again. mended.webp is new plaster with the figures faintly pressed into it.
# seam.webp says how it closes: red is gold, green is the order in which it closes (the light on the stair never does).
rng = np.random.default_rng(11); h = H - y0
def cloud(cells, seed):  # smooth noise, 0..1
    g = np.random.default_rng(seed).random((max(2, h // cells + 2), W // cells + 2)); return np.asarray(Image.fromarray(g.astype('float32')).resize((W, h), Image.BICUBIC))
shut = wall[y0:]; near = arr(img(shut.astype(float)).filter(F.MinFilter(15))) > .5; pale = near & (lum[y0:] > .66) & (sat[y0:] < .3)
soft_plaster = fill(a[y0:] * pale[..., None], pale.astype(float)); soft_plaster = np.stack([arr(img(soft_plaster[..., i]).filter(F.GaussianBlur(34))) for i in range(3)], 2)
bare = Image.open(here.parent / 'symbol.webp').convert('L'); s = max(W / bare.width, h / bare.height) * 1.5; bare = bare.resize((round(bare.width * s), round(bare.height * s)), Image.LANCZOS).crop((90, 60, 90 + W, 60 + h))
grainy = np.clip(arr(bare) - arr(bare.filter(F.GaussianBlur(9))), -.022, .022)
under = np.clip(b[y0:], 0, 1) @ [.3, .59, .11]; press = arr(img(under ** .6).filter(F.GaussianBlur(1.9))); press = press - arr(img(under ** .6).filter(F.GaussianBlur(14)))
lit = np.roll(press, (2, 2), (0, 1)) - np.roll(press, (-2, -2), (0, 1))  # light from the upper left
deep = np.zeros((h, W)); m = img((~shut).astype(float))
for _ in range(150):
    layer = np.asarray(m) > 127
    if not layer.any(): break
    deep += layer; m = m.filter(F.MinFilter(3))
inside = np.clip(deep / 14, 0, 1)[..., None]; body = soft_plaster * (1 + (grainy * 1.5)[..., None]) + inside * (np.clip(press * .22 - lit * .72, -.17, .11))[..., None] * [1, .97, .9] - .022 * inside * [.6, .9, 1.3]
Image.fromarray((np.clip(body, 0, 1) * 255).astype('uint8')).save(out / 'mended.webp', quality=90, method=6)
yy, xx = np.mgrid[:h, :W]; wx = xx + 26 * (cloud(38, 1) - .5) + 9 * (cloud(9, 2) - .5); wy = yy + 26 * (cloud(38, 3) - .5) + 9 * (cloud(9, 4) - .5)
seeds = rng.random((46, 2)) * [W, h]; two = np.sort(np.stack([np.hypot(wx - x, wy - y) for x, y in seeds]), 0)[:2]; veins = (two[1] - two[0]) / 2
rag = arr(img(shut.astype(float)).filter(F.GaussianBlur(1.2))); edge = np.where(shut, 0, deep); outer = np.asarray(img((~shut).astype(float)).filter(F.MaxFilter(5))) > 127
gold = np.where(outer, np.clip((1.2 + 5.5 * cloud(26, 5) ** 2 - edge) / 1.6, 0, 1), 0); gold = np.maximum(gold, np.where(deep > 2, np.clip((.5 + 1.9 * cloud(40, 6) - veins) / 1.1, 0, 1), 0))
old = shut & (lum[y0:] < .50); old[:TOP - y0 - 4] = False; gold = np.maximum(gold, arr(img(old.astype(float)).filter(F.GaussianBlur(.8))))
L = np.hypot(xx - 565, (yy + y0 - 1030)); R = 37 + 17 * (cloud(16, 8) - .5) + 8 * (cloud(6, 9) - .5)
order = np.where(shut, 0, .06 + .84 * np.clip(deep / deep.max(), 0, 1) ** .7 + .08 * (cloud(14, 7) - .5)); order = np.clip(np.maximum(order, np.where(L < 120, .96 + (R - L) / 45, 0)), 0, 1)
gold = np.maximum(gold * (L > R), np.clip(1 - np.abs(L - R - 2) / 3, 0, 1))
Image.fromarray((np.dstack([np.clip(gold, 0, 1), order, 0 * gold]) * 127).astype('uint8') * 2).save(out / 'seam.webp', lossless=True, method=6)

# The audiobook's square: the listening woman and her smoking bowl, framed by the broken plaster
im.crop((6, 1172, 386, 1552)).resize((760, 760), Image.LANCZOS).filter(F.UnsharpMask(1.6, 45, 2)).save(out / 'heard.webp', quality=88, method=6)
