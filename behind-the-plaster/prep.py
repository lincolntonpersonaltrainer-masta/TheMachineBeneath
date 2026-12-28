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
