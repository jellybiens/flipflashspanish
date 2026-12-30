"""The places of the boss fights: the old mine before its snowy mountain, and the skull castle. python3 _sprites/make/boss_places.py

Each is 860 wide, its middle in the middle; the ground begins at LINE. The game lays LINE on its own horizon and cuts off what is too much."""
from pathlib import Path
import math
import numpy as np
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
W, H, LINE, BIG = 860, 640, 300, 3


def rnd(n):
    s = math.sin(n * 91.7) * 9871.13
    return s - math.floor(s)


def bands(img, y0, y1, colours):
    """A sky or a floor in bands, with a row of teeth between two of them."""
    p = img.load()
    for y in range(y0, y1):
        u = (y - y0) / (y1 - y0) * len(colours)
        i, f = int(u), u - int(u)
        for x in range(W):
            j = i + (1 if f > 0.8 and (x + y) % 2 or f > 0.93 and x % 3 else 0)
            p[x, y] = colours[min(len(colours) - 1, j)]


def drawn(size, go):
    """Drawn three times as large, and made small with clean edges."""
    big = Image.new('RGBA', (size[0] * BIG, size[1] * BIG))
    go(ImageDraw.Draw(big), BIG)
    a = np.array(big.resize(size, Image.Resampling.BOX))
    solid = a[..., 3] > 127
    f = np.maximum(1, a[..., 3:4]) / 255
    a[..., 3] = np.where(solid, 255, 0)
    return Image.fromarray(a.astype(np.uint8))


def mountain(d, k):
    """Snow and blue shade, as on the map: ridges run down from the top, light on their left side."""
    mid, foot, top = W / 2, LINE + 8, 96
    def peak(x, y, wide, n, shade=0):
        lit, white, blue, deep, dark = [((250, 253, 255), (222, 236, 250), (138, 178, 222), (78, 118, 176), (48, 72, 128)), ((196, 210, 236), (170, 190, 224), (110, 142, 194), (70, 98, 154), (46, 64, 116))][shade]
        left, right = x - wide, x + wide * 0.92
        d.polygon([(q[0] * k, q[1] * k) for q in [(x, y - 1.5), (left - 2, foot), (right + 2, foot)]], fill=(24, 26, 62))
        d.polygon([(q[0] * k, q[1] * k) for q in [(x, y), (left, foot), (right, foot)]], fill=blue)
        d.polygon([(q[0] * k, q[1] * k) for q in [(x, y), (x + wide * 0.1, foot), (right, foot)]], fill=deep)
        tall = foot - y
        for i in range(n):
            a = i / (n - 1)
            side = a < 0.52
            ex = left + (right - left) * a
            reach = 0.42 + rnd(i + x) * 0.5
            sx, sy = x + (ex - x) * 0.03, y + tall * 0.03
            tx, ty = x + (ex - x) * reach, y + tall * reach
            w = wide * (0.05 + rnd(i * 3.3 + x) * 0.05)
            j = (rnd(i * 5.1) - 0.5) * wide * 0.05
            d.polygon([(q[0] * k, q[1] * k) for q in [(sx, sy), (x + (ex - x) * reach * 0.5 - w + j, y + tall * reach * 0.5), (tx, ty), (x + (ex - x) * reach * 0.5 + w + j, y + tall * reach * 0.45)]], fill=lit if side else white if a < 0.78 else blue)
            if rnd(i * 7.7 + x) > 0.35:
                b0 = 0.3 + rnd(i * 2.9) * 0.3
                d.polygon([(q[0] * k, q[1] * k) for q in [(x + (ex - x) * b0, y + tall * b0), (x + (ex - x) * (b0 + 0.3) - w * 0.5, y + tall * (b0 + 0.32)), (x + (ex - x) * (b0 + 0.36), y + tall * (b0 + 0.5)), (x + (ex - x) * (b0 + 0.25) + w * 0.6, y + tall * (b0 + 0.2))]], fill=deep if side else dark)
    peak(mid - 340, 190, 120, 15, 1)
    peak(mid + 350, 184, 130, 15, 1)
    peak(mid - 190, 178, 120, 15, 1)
    peak(mid + 205, 168, 130, 15, 1)
    peak(mid - 92, 158, 110, 15, 1)
    peak(mid + 100, 150, 112, 15, 1)
    peak(mid, top, 150, 23)


def floor(img, colours, stones, light=None):
    """The ground: wider and coarser the nearer it is."""
    bands(img, LINE, H, colours)
    d = ImageDraw.Draw(img)
    for i in range(700):
        u = rnd(i + 0.1) ** 1.5
        y, x, r = LINE + 6 + u * (H - LINE - 6), rnd(i + 0.5) * W, 1 + u * 7
        c = stones[int(rnd(i + 0.2) * len(stones))]
        d.ellipse([x - r * 2, y - r * 0.45, x + r * 2, y + r * 0.45], fill=c)
    for i in range(70):     # single stones, light from the upper left
        u = rnd(i + 7.1) ** 1.3
        y, x, r = LINE + 16 + u * (H - LINE - 20), rnd(i + 3.5) * W, 1.5 + u * 5
        if abs(x - W / 2) < 30 + u * 60:
            continue
        d.ellipse([x - r * 1.5 - 1, y - r - 1, x + r * 1.5 + 1, y + r * 0.7 + 1], fill=stones[-1])
        d.ellipse([x - r * 1.5, y - r, x + r * 1.5, y + r * 0.7], fill=(92, 82, 112))
        d.ellipse([x - r * 1.3, y - r, x + r * 0.5, y], fill=(134, 122, 152))


def rails(d, k):
    m, n = W / 2, H - LINE + 20
    for i in range(17):
        u = (i / 16) ** 2.1
        y, w, t = LINE - 1 + u * n, 9 + 70 * u, 1.1 + 8 * u
        d.rectangle([(m - w * 1.45) * k, (y - t / 2 - 1) * k, (m + w * 1.45) * k, (y + t / 2 + 1) * k], fill=(38, 20, 30))
        d.rectangle([(m - w * 1.45 + 1) * k, (y - t / 2) * k, (m + w * 1.45 - 1) * k, (y + t / 2) * k], fill=(112, 62, 40))
        d.rectangle([(m - w * 1.45 + 1) * k, (y - t / 2) * k, (m + w * 1.45 - 1) * k, (y - t / 6) * k], fill=(160, 96, 54))
    for s in (-1, 1):
        for (a, b, c, e), col in (((8, 11.4, 74, 90), (30, 20, 38)), ((8.6, 10.8, 76, 88), (110, 104, 134)), ((8.8, 9.8, 77, 81), (196, 190, 214))):
            d.polygon([(q[0] * k, q[1] * k) for q in [(m + s * a, LINE - 2), (m + s * b, LINE - 2), (m + s * e, LINE + n), (m + s * c, LINE + n)]], fill=col)


def finish(img, name, n):
    out = img.convert('RGB').quantize(n, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    to = ROOT / 'bosses' / f'{name}.png'
    out.save(to, optimize=True)
    print(name, to.stat().st_size)


def mine():
    img = Image.new('RGB', (W, H))
    bands(img, 0, LINE, [(24, 26, 74), (30, 34, 92), (38, 44, 108), (48, 56, 122), (62, 68, 134), (84, 82, 142), (112, 98, 148)])
    img.paste(m := drawn((W, H), mountain), (0, 0), m)
    floor(img, [(74, 44, 50), (88, 52, 50), (102, 60, 52), (114, 68, 54), (124, 76, 58), (134, 84, 62)], [(80, 48, 52), (112, 68, 56), (148, 96, 68), (96, 56, 50)])
    img.paste(r := drawn((W, H), rails), (0, 0), r)
    # the way in and the rock around it. Beyond its edges the same rock again, turned round
    pic = Image.open(ROOT / 'source' / 'bosses' / 'mine-place.png').convert('RGB')
    a = np.array(pic)
    foot, mid = 137, 152
    right = a[:, mid:]                       # 148 columns
    left = a[:, :mid]
    row = np.concatenate([right[:, ::-1][:, :0], left, right], 1)
    far = np.concatenate([right[:, 60:], right[:, 60:][:, ::-1]], 1)
    out = np.array(img)
    x0 = W // 2 - mid
    def lay(src, at, ridge):
        for X in range(src.shape[1]):
            x = at + X
            if not 0 <= x < W:
                continue
            top = ridge(x - W // 2)
            low = foot + 8 + int(2.5 * math.sin(x * 0.06) + 1.2 * math.sin(x * 0.31))
            for y in range(max(0, int(top)), low):
                out[LINE - foot + y, x] = src[y, X] if y > top + 1 else (26, 18, 44)
    jag = lambda x: 5 * abs((x / 17) % 2 - 1) + 6 * abs((x / 7.3 + 0.4) % 2 - 1) + 2 * math.sin(x * 0.11) - 6
    lay(np.concatenate([far, far], 1), x0 - 332, lambda x: 66 + jag(x) + abs(x + 230) * 0.05)
    lay(np.concatenate([far, far], 1), x0 + 280, lambda x: 62 + jag(x) + abs(x - 230) * 0.05)
    lay(row, x0, lambda x: (30 + abs(x) * 0.27 if x > 0 else 30 + abs(x) * 0.62 if x > -84 else 82) + jag(x))
    finish(Image.fromarray(out), 'mine', 128)


def castle():
    img = Image.new('RGB', (W, H))
    bands(img, 0, LINE, [(16, 12, 34), (20, 15, 44), (26, 18, 56), (34, 22, 70), (44, 28, 84), (56, 34, 98)])
    floor(img, [(58, 42, 68), (68, 48, 72), (78, 56, 76), (88, 64, 80), (98, 72, 84), (106, 80, 88)], [(64, 46, 70), (92, 68, 84), (118, 90, 98), (74, 52, 74)])
    pic = np.array(Image.open(ROOT / 'source' / 'bosses' / 'castle-place.png').convert('RGB'))
    out = np.array(img)
    foot, mid = 146, 258
    wide = pic.shape[1]
    for x in range(W):
        X = x - W // 2 + mid
        turned = X >= wide or X < 0
        if turned:                          # beyond the picture: its other side, turned round
            X = abs(2 * mid - X) if X >= wide else -X
        low = foot + 14 + int(2.5 * math.sin(x * 0.05) + 1.2 * math.sin(x * 0.27))
        for y in range(low):
            q = pic[y, X]
            if turned and y < 58 and X < 128 and q.sum() > 210:
                q = (44, 28, 84)            # one moon is enough
            out[LINE - foot + y, x] = q
    # its towers end in the clouds
    def clouds(d, k):
        for n, (dy, col) in enumerate((((-16, (26, 18, 56)), (-7, (34, 22, 70)), (2, (48, 31, 90))))):
            for i in range(60 if n < 2 else 35):
                x, r = (i + rnd(i + n)) * W / (59 if n < 2 else 34), 9 + rnd(i * 3 + n) * (11 if n < 2 else 9)
                y = LINE - foot + 2 + dy + rnd(i * 7 + n) * 5 - (6 if n == 2 and abs(x - W / 2) < 60 else 0)
                d.ellipse([(x - r * 2.1) * k, (y - r * 0.62) * k, (x + r * 2.1) * k, (y + r * 0.62) * k], fill=col)
    img = Image.fromarray(out)
    # back to front: the darkest lies highest
    img.paste(c := drawn((W, H), clouds), (0, 0), c)
    out = np.array(img)
    # the light from the gate on the ground
    for y in range(LINE + 6, LINE + 150):
        u = (y - LINE) / 150
        half = 26 + u * 46
        for x in range(int(W / 2 - half), int(W / 2 + half)):
            edge = 1 - abs(x - W / 2) / half
            if (x * 3 + y * 5) % 7 / 7 < edge * (1 - u) * 1.1:
                q = out[y, x].astype(int)
                out[y, x] = np.minimum(255, q * 0.72 + np.array([74, 20, 104]) * 0.62)
    finish(Image.fromarray(out), 'castle', 128)


if __name__ == '__main__':
    mine()
    castle()
