"""Камея «Львица» (03.12.2026, по фото владельца): рельеф львицы и перламутр из фото → assets/cameo.
  <python с numpy, pillow, scipy> -I tools/cameo_maps.py <фото.jpg> assets/cameo
Рельеф: силуэт — золото на фото (насыщенность > 0,3 внутри перламутрового овала), объём — «купол» от края силуэта
(1 − e^(−d/1,5 мм)), форма и шерсть — яркость фото (средние и мелкие частоты; свет на фото сверху-спереди, светлое ≈ выше).
Пишет lioness_h.bin (Float32, строки сверху вниз, мм) и lioness.json (размер сетки, шаг, высота); pearl.jpg — перламутр
(завитки из искажённого шума, цвета — с фото)."""
import sys, os, json
import numpy as np
from PIL import Image
from scipy import ndimage as nd
src, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
im = np.asarray(Image.open(src).convert('RGB'), np.float32) / 255
c = im[720:1200, 420:770]                                         # кроп камеи на фото 1179 × 1600
MM = 1 / 7.86                                                     # мм на пиксель (телефон 84,1 × 117,8 мм ≈ 650 × 941 px)
mx, mn = c.max(2), c.min(2); sat = (mx - mn) / (mx + 1e-6); lum = c @ np.array([.2126, .7152, .0722], np.float32)
cx, cy, ax, ay = 173.5, 195, 151.5, 177                           # овал камеи в кропе (наружный край оправы), px
yy, xx = np.mgrid[0:c.shape[0], 0:c.shape[1]]
inner = ((xx - cx) / (ax - 24)) ** 2 + ((yy - cy) / (ay - 24)) ** 2 < 1
gold = nd.binary_fill_holes(nd.binary_closing(nd.binary_opening((sat > 0.30) & inner, iterations=1), iterations=3))
lab, n = nd.label(gold); gold = lab == 1 + int(np.argmax(nd.sum(gold, lab, range(1, n + 1))))
gold = nd.gaussian_filter(gold.astype(np.float32), 1.6) > 0.5                 # контур без «лесенки»
d = nd.distance_transform_edt(gold) * MM                          # мм до края силуэта
dome = 1 - np.exp(-d / 1.5)
L = nd.gaussian_filter(lum, 1.3)                                  # без шума JPEG
inside = L[gold]; Ln = np.clip((L - np.percentile(inside, 3)) / (np.percentile(inside, 97) - np.percentile(inside, 3)), 0, 1)
mid = nd.gaussian_filter(Ln, 5); fine = Ln - nd.gaussian_filter(Ln, 2.5)
h = (0.60 * dome + 0.36 * mid * dome + 0.12 * fine * np.clip(d / 0.4, 0, 1)) * gold
h = nd.gaussian_filter(h, 1.0) * gold
H = 1.5                                                           # наибольшая высота рельефа, мм (символы — не толще 2 мм)
h = h / h.max() * H
ys, xs = np.where(gold); y0, y1, x0, x1 = ys.min() - 2, ys.max() + 3, xs.min() - 2, xs.max() + 3
hc = h[y0:y1, x0:x1].astype(np.float32); mk = gold[y0:y1, x0:x1]
hc[~mk] = -1                                                      # вне силуэта
hc.tofile(os.path.join(out, 'lioness_h.bin'))
meta = {'w': int(hc.shape[1]), 'h': int(hc.shape[0]), 'step': MM,
        'x0': (x0 - cx) * MM, 'y0': (cy - y0) * MM, 'max': H,
        'oval': [ax * MM, ay * MM], 'note': 'x0/y0 — верхний левый угол сетки от центра овала, мм (Y вверх)'}
json.dump(meta, open(os.path.join(out, 'lioness.json'), 'w'), indent=1); print(meta)
Image.fromarray((np.clip(h / H, 0, 1) * 255).astype(np.uint8)).save(os.path.join(out, '_preview_h.png'))
# перламутр: искажённый шум → завитки; цвета — по фото (белый с розовыми, зелёными и голубыми переливами)
rng = np.random.default_rng(3); N = 1024
def noise(s): a = rng.random((N // s + 2, N // s + 2)).astype(np.float32); return np.asarray(Image.fromarray((a * 255).astype(np.uint8)).resize((N, N), Image.BICUBIC), np.float32) / 255
wx, wy = noise(256) * 260, noise(256) * 260
gy, gx = np.mgrid[0:N, 0:N].astype(np.float32)
base = noise(128)
sw = nd.map_coordinates(base, [np.clip(gy + wy, 0, N - 1), np.clip(gx + wx, 0, N - 1)], order=1)
bands = 0.5 + 0.5 * np.sin(sw * 6 + noise(256) * 2)
tint = noise(192)
W = np.array([0.93, 0.92, 0.90]); P = np.array([0.95, 0.86, 0.86]); G = np.array([0.84, 0.91, 0.86]); B = np.array([0.85, 0.88, 0.95])
col = W[None, None] * (0.86 + 0.14 * bands[..., None])
col = col + (P - W)[None, None] * np.clip(tint - 0.5, 0, 1)[..., None] * 1.2 + (G - W)[None, None] * np.clip(0.5 - tint, 0, 1)[..., None] * 1.2
col = col + (B - W)[None, None] * (1 - bands[..., None]) * 0.35
col = col * (0.96 + 0.04 * noise(8)[..., None])
Image.fromarray((np.clip(col, 0, 1) * 255).astype(np.uint8)).save(os.path.join(out, 'pearl.jpg'), quality=85)
