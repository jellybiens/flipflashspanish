"""The places of the boss fights: the old mine before its snowy mountains, the skull fortress, and the land before the dark castle. python3 _sprites/make/boss_places.py

Both are put together from the very pictures the levels are made of (source/scene, assets/arcade), at the same size, so that they look like the levels.
Each is 860 wide, its middle in the middle; the ground begins at LINE. The game lays LINE on its own horizon and cuts off what is too much."""
from pathlib import Path
import math
import random
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SCENE, GAME = ROOT / 'source' / 'scene', ROOT.parent / 'assets' / 'arcade'
W, H, LINE, MID = 860, 640, 300, 430
BAYER = (0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5)
hx = lambda s: tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))


def piece(name, box, near=60):
    """One thing out of a sheet, without the colour behind it, and cut to its edges."""
    im = Image.open(SCENE / f'{name}.png').convert('RGBA').crop(box)
    a = np.array(im)
    back = np.median(np.concatenate([a[0, :, :3], a[:6, 0, :3]]), axis=0)
    a[np.abs(a[..., :3].astype(int) - back).sum(-1) < near] = 0
    if name == 'trees':                             # what is left of the pink paper between twigs and roots
        c = a[..., :3].astype(int)
        a[(c[..., 0] > c[..., 1] + 30) & (c[..., 2] > c[..., 1] + 14)] = 0
    a[a[..., 3] < 128] = 0
    im = Image.fromarray(a)
    return im.crop(im.getbbox())


def far(im, colour, k):
    """What is far off takes on some of the colour of the air."""
    a = np.array(im).astype(float)
    a[..., :3] = a[..., :3] * (1 - k) + np.array(hx(colour)) * k
    return Image.fromarray(a.astype(np.uint8))


def light(im, colour, k=1.0):
    a = np.array(im).astype(float)
    a[..., :3] = np.minimum(255, a[..., :3] * (np.array(hx(colour)) / 255 * k))
    return Image.fromarray(a.astype(np.uint8))


flip = lambda im: im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)


def near(im):
    """Twice as large and still clean pixel art: where two neighbours agree, the corner between them is filled, so no line turns into stairs."""
    a = np.array(im)
    a[a[..., 3] == 0] = 0
    p = np.pad(a, ((1, 1), (1, 1), (0, 0)), 'edge')
    up, down, left, right = p[:-2, 1:-1], p[2:, 1:-1], p[1:-1, :-2], p[1:-1, 2:]
    same = lambda x, y: (x == y).all(-1)
    o = np.repeat(np.repeat(a, 2, 0), 2, 1)
    for j, i, x, y, u, v in ((0, 0, left, up, down, right), (0, 1, up, right, left, down), (1, 0, down, left, right, up), (1, 1, right, down, up, left)):
        go = same(x, y) & ~same(x, u) & ~same(y, v)
        o[j::2, i::2][go] = x[go]
    return Image.fromarray(o)


def glow(x, y, u):
    """The purple light of the skull: u 0 at its heart, 1 where it ends; in steps, with a woven edge between two of them."""
    cols = ('f58cff', 'ea74fa', 'd95cf5', 'ac3cdc', '7a28b4', '4c1a80', '2a1048')
    v = max(0, min(0.999, u)) * len(cols)
    i = int(v)
    return hx(cols[min(len(cols) - 1, i + (1 if v - i > 0.62 and (x + y) % 2 else 0))])


def stand(img, im, x, foot=LINE):
    """x: its middle"""
    img.paste(im, (round(x - im.width / 2), foot - im.height), im)


def sky(img, colours, to=LINE):
    p = img.load()
    for y in range(to):
        u = y / to * len(colours)
        i, f = int(u), u % 1
        for x in range(W):
            p[x, y] = colours[min(len(colours) - 1, i + (1 if f > 0.8 and (x + y) % 2 else 0))]


def noise(w, h, cx, cy, seed):
    """Soft hills and valleys between 0 and 1, cx by cy pixels each."""
    r = np.random.default_rng(seed)
    g = r.random((h // cy + 3, w // cx + 3))
    y, x = np.mgrid[0:h, 0:w]
    u, v = x / cx, y / cy
    i, j = u.astype(int), v.astype(int)
    u, v = u - i, v - j
    u, v = u * u * (3 - 2 * u), v * v * (3 - 2 * v)
    return (g[j, i] * (1 - u) + g[j, i + 1] * u) * (1 - v) + (g[j + 1, i] * (1 - u) + g[j + 1, i + 1] * u) * v


def ground(img, colours, dash, pale, stones, seed=3):
    """Trodden earth in few colours. Where one colour ends it does so in patches, never in a line from side to side."""
    p, r = img.load(), random.Random(seed)
    n = noise(W, H, 90, 14, seed) * 0.65 + noise(W, H, 26, 6, seed + 1) * 0.35
    for y in range(LINE, H):
        for x in range(W):
            u = ((y - LINE) / (H - LINE)) ** 0.8 * len(colours) + (n[y, x] - 0.5) * 2.1
            i, f = int(max(0, u)), max(0, u) % 1
            p[x, y] = colours[min(len(colours) - 1, i + (1 if f > 0.88 and (x + y) % 2 else 0))]
    y = LINE + 7
    while y < H - 3:
        near = (y - LINE) / (H - LINE)
        for _ in range(int(11 - near * 3)):
            x, k_ = r.randrange(W), r.randint(3, 7) + int(near * 9)
            for k in range(k_):
                if x + k < W:
                    p[x + k, y + (1 if k > k_ * 0.6 else 0)] = pale if _ % 3 == 0 else dash
        y += 3 + int(near * 6)
    for _ in range(46):
        y = LINE + 16 + int((r.random() ** 1.3) * (H - LINE - 26))
        near = (y - LINE) / (H - LINE)
        x, w = r.randrange(8, W - 8), 3 + int(near * 4) + r.randint(0, 1)
        if abs(x - MID) < 26 + near * 90:
            continue
        for j in range(-w // 2 - 1, w // 2 + 2):
            for k in range(-w - 1, w + 2):
                d = (k / w) ** 2 + (j / max(1, w * 0.6)) ** 2
                if d <= 1:
                    p[x + k, y + j] = stones[0] if j < -w * 0.15 and k < w * 0.4 else stones[1]
                elif d <= 1.9:
                    p[x + k, y + j] = stones[2]


def seat(img, im, x, foot, grass=None, k=1.0, seed=None):
    """Something that stands IN the ground: its shadow lies on the earth, and earth and grass reach up over its foot, so that it does not end in a straight cut."""
    r = random.Random(x * 7 + foot if seed is None else seed)
    a = np.array(im)[..., 3] > 0
    rows = a[-6:].any(0)
    xs = np.flatnonzero(rows)
    l, w = int(x - im.width / 2) + xs[0], xs[-1] - xs[0] + 1
    p = img.load()
    sw, sh = w * 0.56 + 5, 3 + w * 0.05
    for y in range(int(foot - sh), int(foot + sh) + 2):
        for q in range(int(l + w / 2 - sw), int(l + w / 2 + sw) + 8):
            if 0 <= q < W and LINE <= y < H:
                d = ((q - l - w / 2 - 3) / sw) ** 2 + ((y - foot) / sh) ** 2
                if d < 0.7 or (d < 1.1 and (q + y) % 2):
                    p[q, y] = tuple(int(c * 0.6) for c in p[q, y])
    stand(img, im, x, foot)
    earth = [p[min(W - 1, max(0, q)), min(H - 1, int(foot + sh + 3))] for q in range(l, l + w)]
    q = 0
    while q < w:                                    # small heaps of earth along its foot
        n, h = r.randint(5, 15), r.randint(1, 4) * k
        for t in range(n):
            up = int(round(h * math.sin((t + 0.5) / n * math.pi)))
            for y in range(foot - up, foot + 1):
                if q + t < w and 0 <= l + q + t < W and a[max(0, im.height - 1 - (foot - y)), min(im.width - 1, xs[0] + q + t)]:
                    c = earth[q + t]
                    p[l + q + t, y] = tuple(min(255, int(v * 1.16)) for v in c) if y == foot - up else c
        q += n - 1
    if grass:
        for _ in range(max(2, w // 7)):
            tuft(img, l + r.randrange(-3, w + 3), foot + r.randint(0, 2), grass, r)


def tuft(img, x, y, cols, r, tall=6):
    p = img.load()
    for b in range(r.randint(3, 6)):
        h, lean, c = r.randint(2, tall), r.uniform(-0.6, 0.6), cols[r.randrange(len(cols))]
        for k in range(h):
            u, v = int(x + (b - 2) * 1.4 + lean * k), y - k
            if 0 <= u < W and 0 <= v < H:
                p[u, v] = c


def meadow(img, foot, cols, seed, deep=7):
    """Where the grass ends and the earth begins: in tongues and tufts."""
    r, p = random.Random(seed), img.load()
    n = noise(W, 1, 46, 1, seed)[0] * 0.6 + noise(W, 1, 11, 1, seed + 1)[0] * 0.4
    for x in range(W):
        e = foot + int(n[x] * deep * 2) - deep // 2
        for y in range(LINE - 2, e):
            p[x, y] = cols[1] if y > e - 3 or (y + x) % 5 == 0 else cols[2]
    for _ in range(W // 5):
        x = r.randrange(W)
        tuft(img, x, foot + int(n[x] * deep * 2) - deep // 2 + r.randint(-1, 1), cols, r, 4)


def boulders(w, h, inside, tones, size, seed, ink='14141c', moss=None):
    """A heap of rocks, each with its own light from the upper left, a dark seam round it and a black outline round them all.
    inside(x, y): whether a rock may lie there (its middle counts). tones: from light to dark."""
    r = random.Random(seed)
    pts, y = [], -size
    while y < h + size:
        s = size * (0.72 + 0.5 * max(0, y) / h)
        x = -s + r.random() * s
        while x < w + s:
            pts.append((x + r.uniform(-0.3, 0.3) * s, y + r.uniform(-0.28, 0.28) * s, s * r.uniform(0.85, 1.2)))
            x += s * 1.12
        y += s * 0.8
    P = np.array(pts)
    yy, xx = np.mgrid[0:h, 0:w].astype(float)
    wob = noise(w, h, 7, 7, seed) * 3 - 1.5
    d = np.stack([np.hypot((xx + wob - a) / 1.12, yy + wob - b) / c for a, b, c in P])
    o = np.argsort(d, 0)[:2]
    one, two = np.take_along_axis(d, o[:1], 0)[0], np.take_along_axis(d, o[1:], 0)[0]
    who = o[0]
    ok = np.array([inside(a, b) for a, b, c in P])[who]
    c = P[who]
    facet = noise(w, h, 9, 8, seed + 5) - 0.5
    lit = -((xx - c[..., 0]) * 0.5 + (yy - c[..., 1]) * 0.95) / c[..., 2] + facet * 0.55 + np.array([r.uniform(-0.12, 0.12) for _ in P])[who]
    lit -= np.clip((xx - w * 0.62) / w, 0, 1) * 0.5       # the whole heap turns away from the light on its right
    step = np.digitize(lit, [0.46, 0.2, -0.08, -0.36])
    col = np.array([hx(t) for t in tones])[np.clip(step, 0, 4)]
    seam = (two - one) * size < 1.9
    col[seam] = hx(tones[5])
    a = np.zeros((h, w, 4), np.uint8)
    a[ok] = np.concatenate([col, np.full((h, w, 1), 255)], -1).astype(np.uint8)[ok]
    e = np.pad(ok, 1, 'edge')
    e[0] = False
    rim = ok & ~(e[:-2, 1:-1] & e[1:-1, :-2] & e[1:-1, 2:])
    a[rim, :3] = hx(ink)
    if moss:                                        # moss on what lies open to the sky
        for x in range(w):
            ys = np.flatnonzero(ok[:, x])
            if len(ys) and noise(w, 1, 22, 1, seed + 9)[0][x] > 0.52:
                for k in range(1, 3 + int(noise(w, 1, 4, 1, seed + 10)[0][x] * 5)):
                    if ys[0] + k < h:
                        a[ys[0] + k, x, :3] = hx(moss[0] if k < 3 else moss[1])
    return Image.fromarray(a)


def tunnel(w, h):
    """Frame behind frame, and a lamp far down."""
    im = Image.new('RGBA', (w * 2, h))
    p = im.load()
    for y in range(h):
        for x in range(w * 2):
            dx, up = abs(x + 0.5 - w) / w, (h - 1 - y) / (h - 1)
            d = math.hypot(dx * 1.1, (up - 0.42) * 1.2) + (x + y) % 2 * 0.035
            col = 'ffd27a' if d < 0.08 else 'e08a34' if d < 0.15 else '8a4a26' if d < 0.25 else '4a2a20' if d < 0.42 else '2a1a1a' if d < 0.64 else '140e12'
            if up < 0.2 * (1 - dx) + 0.04 and d > 0.25:
                col = '3a241c' if (x + y) % 2 or up < 0.12 else col
            for r, wood, edge in ((0.76, '4a3022', '1a1010'), (0.5, '6e4526', '2a1810')):
                top = 0.42 + r * 0.56
                if up <= top and (r - 0.1 < dx <= r or (dx <= r and up > top - 0.09)):
                    col = wood
                elif up <= top + 0.02 and (r - 0.13 < dx <= r + 0.03):
                    col = edge
            p[x, y] = (*hx(col), 255)
    return im


def beam(w, h, seed, upright=False):
    """A rough old timber, with its grain, knots and worn ends."""
    r = random.Random(seed)
    if upright:
        return beam(h, w, seed).transpose(Image.Transpose.ROTATE_270)
    im = Image.new('RGBA', (w, h))
    p, g = im.load(), noise(w, h, 17, 2, seed)
    ends = [r.randint(0, 3) for _ in range(h)], [r.randint(0, 3) for _ in range(h)]
    bow = noise(w, 1, 30, 1, seed + 2)[0]
    for x in range(w):
        t, b = (1 if bow[x] > 0.62 else 0), h - 1 - (1 if bow[x] < 0.35 else 0)
        for y in range(t, b + 1):
            if x < ends[0][y] or x >= w - ends[1][y]:
                continue
            u = (y - t) / (b - t)
            c = '17100e' if y in (t, b) or x in (ends[0][y], w - ends[1][y] - 1) else 'a5784c' if u < 0.24 else '84593a' if u < 0.55 else '67432e' if u < 0.8 else '4a3024'
            if c not in ('17100e',) and (g[y, x] > 0.74):
                c = '4a3024'
            p[x, y] = (*hx(c), 255)
    return im


def lantern():
    rows = ('...kk...', '..k..k..', '..kkkk..', '.kbbbbk.', 'kkkkkkkk', 'kbyyyybk', 'kywwwwyk', 'kywwwwyk', 'kyywwyyk', 'kboyyobk', 'kkkkkkkk', '.kbbbbk.', '..kkkk..')
    pal = dict(k='17100e', b='7a5230', y='ffc24a', w='fff0b4', o='e0862e')
    im = Image.new('RGBA', (8, len(rows)))
    for y, row in enumerate(rows):
        for x, c in enumerate(row):
            if c != '.':
                im.putpixel((x, y), (*hx(pal[c]), 255))
    return im


def cut(sheet, box):
    """A thing of a level's own strip, which has clean edges; what is left of the earth below it goes."""
    im = Image.open(GAME / f'{sheet}.webp').convert('RGBA').crop(box)
    a = np.array(im)
    a[a[..., 3] < 128] = 0
    if 'skull-forest' in sheet:                     # specks of the white paper at the ends of twigs and on the edges of rocks
        c = np.pad(a.astype(int), ((1, 1), (1, 1), (0, 0)))
        bare = c[..., 3] == 0
        edge = (bare[:-2, 1:-1] | bare[2:, 1:-1] | bare[1:-1, :-2] | bare[1:-1, 2:]) & (a[..., 3] > 0)
        pale = a[..., :3].min(-1) > 135
        if box[0] != 424:                           # but the ribs are white
            a[edge & pale] = 0
    im = Image.fromarray(a)
    return im.crop(im.getbbox())


def verge(img, layer, top, foot, tint=None):
    """The strip of grass or rock on which the things of a level stand."""
    a = Image.open(GAME / layer).convert('RGBA')
    a = a.crop((0, a.height - top, a.width, a.height))
    if tint:
        a = light(a, tint)
    for x in range(0, W, a.width):
        img.paste(a, (x, foot - a.height), a)


def rails(img, top, start):
    p = img.load()
    def put(x, y, c):
        if 0 <= x < W and 0 <= y < H:
            p[x, y] = hx(c)
    half = lambda y: start + (y - top) * 0.2
    y, step = top + 3, 7.0
    while y < H:                                    # the sleepers
        n, thick = half(y) * 1.32, max(1, round(step * 0.32))
        for j in range(thick + 2):
            for x in range(int(MID - n), int(MID + n) + 1):
                put(x, int(y) + j, '1c1210' if j in (0, thick + 1) or x in (int(MID - n), int(MID + n)) else '8a6039' if j == 1 else '6b4529')
        step *= 1.13
        y += step
    for y in range(top, H):                         # and the iron
        n, w = half(y), 1 + (y - LINE) // 90
        for s in (-1, 1):
            c = round(MID + s * n)
            for k in range(-w - 1, w + 1):
                put(c + k, y, '161a26' if k in (-w - 1, w) else 'c3ccd8' if k == -w else '78839a')


def finish(img, name, colours):
    img = img.convert('RGB').quantize(colours, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    img.save(ROOT / 'bosses' / f'{name}.png', optimize=True)
    print(name, img.size)


def mine():
    img = Image.new('RGB', (W, H))
    sky(img, [hx(c) for c in ('3a4f86', '46609a', '5673ab', '6c8abb', '86a2c9', 'a4bad6', 'c4d2e2')])
    cloud = Image.open(GAME / 'places' / 'dragon-far-clouds.webp').convert('RGBA')
    c = far(light(cloud, 'ffffff', 1.1), 'aebfdc', 0.7)
    img.paste(c, (-60, 60), c), img.paste(c, (470, 40), c)
    range_ = Image.open(GAME / 'places' / 'mountains-wood.webp').convert('RGBA')
    for x in (MID - TOP - 700 - 40, MID - TOP - 40, MID - TOP + 660):
        img.paste(range_, (x, LINE - 160), range_)
    ground(img, [hx(c) for c in ('9b7050', '8c6347', '7c553e', '6c4836')], hx('5c3b2e'), hx('b48a62'), [hx(c) for c in ('a8a89c', '74766f', '2a2622')])
    green = [hx(c) for c in ('5f9a4a', '3f7a40', '2f6238')]
    meadow(img, LINE + 6, green, 4)
    T = 'places/mine-forest'
    fir, small, slim, tiny, oak, bush = cut(T, (418, 0, 466, 151)), cut(T, (520, 40, 558, 153)), cut(T, (470, 0, 520, 152)), cut(T, (250, 40, 280, 150)), cut(T, (656, 0, 752, 151)), cut(T, (326, 50, 392, 155))
    for t, x, f in ((slim, -150, 6), (fir, -196, 5), (small, -226, 8), (tiny, 158, 7), (fir, 190, 5), (slim, 232, 6), (oak, -290, 7), (small, 268, 9), (slim, -352, 6), (oak, 322, 7), (fir, -396, 8), (fir, 380, 6), (tiny, 412, 9), (bush, -250, 15), (bush, 288, 17)):
        seat(img, t, MID + x, LINE + f, green)
    # the hill: rocks heaped round the way in, higher and longer to the left
    w, h, mid = 380, 232, 186
    def heap(x, y):
        u, up = (x - mid) / (172 if x < mid else 160), (h - y) / 184
        return abs(u) < 1 and up < (1 - abs(u) ** 2.1) ** 0.62 + 0.05 * math.sin(x * 0.09)
    hill = boulders(w, h, heap, ('c4ced4', '98a6b0', '75848f', '56646f', '3d4854', '232a34'), 33, 11, moss=('6f9a48', '4a7438'))
    dw, dh = 53, 100
    hill.paste(tunnel(dw, dh), (mid - dw, h - dh))
    for x, s_ in ((mid - dw - 11, 5), (mid + dw - 5, 8)):
        b = beam(16, dh + 4, s_, True)
        hill.paste(b, (x, h - dh - 4), b)
    b = beam(148, 19, 21).rotate(1.2, Image.Resampling.NEAREST, expand=True)
    hill.paste(b, (mid - 75, h - dh - 17), b)
    for x in (mid - dw - 4, mid + dw + 3):              # iron over the joints
        for y in range(6):
            for k in range(6):
                hill.putpixel((x - 3 + k, h - dh - 11 + y), (*hx('1a1c24' if y in (0, 5) or k in (0, 5) else 'a8b2bc' if y == 1 else '6c7680'), 255))
    lamp = lantern()
    hill.paste(lamp, (mid - dw + 8, h - dh + 4), lamp)
    base = LINE + NEAR
    seat(img, hill, MID - mid + w // 2, base, green, 1.4, 3)
    rails(img, base - 5, 22)
    R = 'places/mine-roadside'
    cart, stone, two, fern, stump, sign = cut(R, (24, 0, 84, 78)), cut(R, (92, 0, 146, 78)), cut(R, (716, 0, 800, 78)), cut(R, (816, 0, 874, 78)), cut(R, (326, 0, 396, 78)), cut(R, (436, 0, 484, 78))
    logs = cut(R, (190, 0, 312, 78))
    for t, x, f in ((two, 118, 46), (fern, 152, 50), (stone, -132, 47), (fern, -168, 48), (cart, -92, 60), (stone, 92, 58), (logs, -262, 46), (stump, 236, 44), (sign, 196, 54), (two, -368, 42), (stone, 340, 48), (fern, 372, 44), (fern, -318, 52)):
        seat(img, t, MID + x, LINE + f, green)
    finish(img, 'mine', 160)


def fortress(img, fort, mid):
    """The skull as on the world map: pale bone, its mouth wide open down to the ground, and the purple light in its eyes and its throat."""
    a = np.array(fort)
    foot = a.shape[0]
    lum = a[..., :3].astype(int).sum(-1)
    yy, xx = np.mgrid[0:foot, 0:a.shape[1]]
    face = ((xx - mid) / 66) ** 2 + ((yy - 180) / 62) ** 2 < 1
    low = (np.abs(xx - mid) < 50) & (yy >= 225) & (yy < 300)
    bone = (face | low) & (lum > 250)
    a[..., :3][bone] = np.minimum(255, a[..., :3][bone] * np.array([1.36, 1.3, 1.12]) + 6).astype(np.uint8)
    dark = (face | low) & (lum <= 250) & (lum > 120)
    a[..., :3][dark] = (a[..., :3][dark] * np.array([1.1, 0.95, 1.05])).clip(0, 255).astype(np.uint8)
    for s in (-1, 1):                               # the eyes burn
        ex, ey = mid + s * 30, 196
        for y in range(ey - 13, ey + 13):
            for x in range(ex - 19, ex + 20):
                if lum[y, x] < 130:
                    u = math.hypot((x - ex + s * 5) / 17, (y - ey - 2) / 11)
                    a[y, x, :3] = glow(x, y, 0.1 + u * 0.8)
    def width(y):                                   # half of the open mouth
        u = (y - TEETH) / (foot - TEETH)
        return 33 + 15 * math.sin(min(1, u * 1.25) * math.pi / 2)
    ink, shade, mean, mid_, lit = (hx(c) for c in ('1a1020', '6e5a66', 'a08c88', 'c6b4a2', 'e2d4b8'))
    rough, grain, cracks = noise(2, foot, 1, 9, 6), noise(a.shape[1], foot, 5, 9, 7), noise(a.shape[1], foot, 16, 22, 8)
    for y in range(TEETH, foot):
        w = width(y)
        for x in range(int(mid - w - 17), int(mid + w + 18)):
            d = abs(x + 0.5 - mid) - w
            u = (y - TEETH) / (foot - TEETH)
            if d < 0:                               # the throat
                r = math.hypot((x + 0.5 - mid) / (w * 1.05), (foot - 6 - y) / (foot - TEETH) * 1.15)
                a[y, x] = (*glow(x, y, r * 0.98), 255)
            else:                                   # its jaw, drawn apart until it stands on the ground
                thick = (17 - 5 * u) * (0.45 + 0.55 * min(1, (y - TEETH) / 16) ** 0.6) + rough[y, 0 if x < mid else 1] * 3
                if d < 1.6 or thick <= d < thick + 1.8:
                    a[y, x] = (*ink, 255)
                elif d < thick:
                    k = (d / thick if x < mid else 1 - d / thick) * 0.7 + 0.42 * (1 - u) + (grain[y, x] - 0.5) * 0.5
                    a[y, x] = (*(lit if k > 0.78 else mid_ if k > 0.55 + (x + y) % 2 * 0.05 else mean if k > 0.3 else shade), 255)
                    if (cracks[y, x] > 0.485) and (cracks[y, x] < 0.515) and u > 0.1:
                        a[y, x] = (*shade, 255)
    # teeth: fangs from above and from below
    def tooth(cx, y0, h, w, down=True):
        for j in range(h):
            half = w * (1 - (j / h) ** 1.4) / 2 + 0.4
            y = y0 + j if down else y0 - j
            for x in range(int(cx - half - 2), int(cx + half + 3)):
                e = abs(x + 0.5 - cx)
                if 0 <= y < foot and e < half + 1.4:
                    a[y, x] = (*(ink if e >= half or j == h - 1 else lit if x < cx + half * 0.2 else mean), 255)
    for cx, h, w in ((-28, 30, 13), (28, 30, 13), (-15, 17, 11), (15, 17, 11), (-4.5, 14, 9), (5, 14, 9)):
        tooth(mid + cx, TEETH - 9, h, w)
    for cx, h, w in ((-34, 25, 12), (34, 25, 12), (-21, 13, 9), (21, 13, 9)):
        tooth(mid + cx, foot - 1, h, w, False)
    # the light falls on the rocks round it
    for y in range(150, foot):
        for x in range(a.shape[1]):
            if a[y, x, 3] and not face[y, x]:
                d = math.hypot((x - mid) / 130, (y - foot + 20) / 120)
                if width(max(y, TEETH)) + 18 < abs(x - mid) and d < 1 and lum[y, x] > 150 and (x + y) % 2 < (1 - d) * 2.4:
                    a[y, x, :3] = np.minimum(255, a[y, x, :3] * 0.7 + np.array([80, 24, 108]) * (1 - d) * 1.1)
    base = LINE + NEAR
    fort = Image.fromarray(a)
    seat(img, fort, MID - mid + fort.width // 2, base, None, 1.4, 5)
    stony = ('8d7f98', '6d6078', '51465d', '3a3145', '292232', '17121d')
    for side, w, h, x in ((-1, 170, 66, -138), (1, 180, 74, 146)):
        def heap(q, y, w=w, h=h, side=side):
            u = q / w if side > 0 else 1 - q / w        # 0 beside the mouth
            return (h - y) / h < 0.72 * max(0, 1 - u) ** 0.7 + 0.2 * math.sin(u * 9)
        seat(img, boulders(w, h, heap, stony, 34, 30 + side, '0e0a14'), MID + x, base + 7, None, 1.3)
    p = img.load()                                  # and out onto the ground
    for y in range(base, H):
        u = (y - base) / 200
        half = 48 + (y - base) * 0.42
        for x in range(int(MID - half), int(MID + half)):
            e = abs(x + 0.5 - MID) / half
            k = (1 - u) * (1 - e ** 2)
            if u < 1 and (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16 < k * 1.1:
                q = p[x, y]
                p[x, y] = tuple(min(255, int(q[i] * 0.62 + (150, 44, 190)[i] * (0.35 + 0.4 * (1 - u)))) for i in range(3))
    return img


def castle():
    img = Image.new('RGB', (W, H))
    s = Image.open(GAME / 'pirate' / 'skull-sky.webp').convert('RGB')
    s = s.crop((0, 0, 16, 250)).resize((16, LINE), Image.Resampling.NEAREST)
    for x in range(0, W, 16):
        img.paste(s, (x, 0))
    for n, x, y in (('skull-high', 0, 50), ('skull-high', 520, 40), ('skull-clouds', -40, 92), ('skull-clouds', 560, 84)):
        c = Image.open(GAME / 'pirate' / f'{n}.webp').convert('RGBA')
        img.paste(c, (x, y), c)
    sea = Image.open(GAME / 'pirate' / 'skull-peaks.webp').convert('RGBA')
    sea = sea.crop((0, 26, 640, 126))
    img.paste(sea, (-210, LINE - 52), sea), img.paste(sea, (430, LINE - 52), sea)
    air = '6a3f8c'
    wreck, stack, mast, claw = piece('sea/dread-1', (92, 0, 290, 145)), piece('sea/dread-1', (0, 0, 98, 145)), piece('sea/dread-1', (292, 0, 376, 145)), piece('sea/dread-1', (376, 0, 446, 145))
    for t, x, f, k in ((stack, -196, -4, 0.3), (wreck, 262, -4, 0.22), (mast, -262, -6, 0.3), (claw, 380, -4, 0.3), (flip(wreck), -360, -4, 0.22)):
        stand(img, far(light(t, 'c8a0e8', 1.1), air, k), MID + x, LINE + f)
    ground(img, [hx(c) for c in ('5e4a5e', '544155', '49384b', '3e2f41')], hx('352838'), hx('76607a'), [hx(c) for c in ('8a7a90', '5c4e64', '1d1522')], 5)
    dry = [hx(c) for c in ('7d6a80', '5a4a62', '463850')]
    meadow(img, LINE + 3, dry, 6, 5)
    whole = Image.open(SCENE / 'sea' / 'skull-0.png').convert('RGBA').crop((0, 0, 320, 173))
    q = np.array(whole)
    q[np.abs(q[..., :3].astype(int) - q[0, 0, :3]).sum(-1) < 170] = 0
    q[:, :40] = 0
    whole = Image.fromarray(q)
    img = fortress(img, near(whole), SKULL * 2)
    F = 'pirate/skull-forest'
    tree, ribs, crystal, hut, bare, dark = cut(F, (228, 0, 332, 144)), cut(F, (424, 0, 512, 139)), cut(F, (606, 0, 684, 141)), cut(F, (750, 0, 854, 144)), cut(F, (930, 0, 998, 142)), cut(F, (1040, 0, 1118, 141))
    R = 'pirate/skull-roadside'
    pole, rock, two, wood, cask, gold = cut(R, (212, 0, 250, 90)), cut(R, (104, 0, 152, 90)), cut(R, (444, 0, 528, 90)), cut(R, (284, 0, 344, 90)), cut(R, (564, 0, 606, 90)), cut(R, (794, 0, 860, 90))
    for t, x, f in ((dark, -226, 8), (tree, -280, 14), (bare, 232, 9), (hut, 300, 16), (dark, 372, 9), (ribs, -362, 18), (flip(bare), -416, 10), (flip(tree), 416, 14)):
        seat(img, t, MID + x, LINE + f, dry)
    for t, x, f in ((crystal, -196, 46), (two, 206, 50), (crystal, 250, 40), (pole, -98, 62), (pole, 100, 62), (rock, -116, 64), (cask, 128, 58), (gold, 156, 66), (wood, -156, 66), (rock, -262, 52), (two, -330, 48), (rock, 336, 54), (crystal, 396, 46)):
        seat(img, t, MID + x, LINE + f, dry)
    finish(img, 'castle', 200)


def lair():
    """Before the dark castle, at nightfall: cold colours, so that the red one stands out."""
    img = Image.new('RGB', (W, H))
    sky(img, [hx(c) for c in ('141a3a', '1a2248', '222c58', '2c386a', '38487c', '485a8c', '5c6e9a')])
    for n, x, y in (('dragon-far-high', -20, 40), ('dragon-far-high', 480, 60), ('dragon-far-clouds', -90, 100), ('dragon-far-clouds', 500, 110)):
        c = far(light(Image.open(GAME / 'places' / f'{n}.webp').convert('RGBA'), '8c98c8', 1.0), '38487c', 0.45)
        img.paste(c, (x, y), c)
    range_ = far(light(Image.open(GAME / 'places' / 'mountains-wood.webp').convert('RGBA'), '7888b8'), '2c386a', 0.35)
    for x in (MID - TOP - 560, MID - TOP + 140, MID - TOP + 840):
        img.paste(range_, (x, LINE - 160), range_)
    keep = Image.open(SCENE / 'keep.png').convert('RGBA')
    a = np.array(keep)
    c = a[..., :3].astype(int)
    a[(c[..., 1] > c[..., 0] + 24) & (c[..., 1] > c[..., 2] + 24)] = 0      # the green paper
    keep = Image.fromarray(a)
    keep = keep.crop(keep.getbbox())
    ground(img, [hx(c) for c in ('5a4038', '503830', '44302c', '382826')], hx('2e2020'), hx('74564a'), [hx(c) for c in ('8c8478', '5e564e', '1e1616')], 9)
    dry = [hx(c) for c in ('54607c', '3c4866', '2c3754')]
    stand(img, far(keep, '2c386a', 0.12), MID - 176, LINE + 6)              # one castle only, on its rock
    wood = far(light(Image.open(GAME / 'places' / 'dragon-far-wood.webp').convert('RGBA'), '6a86c8', 0.8), '222c58', 0.35)
    for x in (-60, 500):
        img.paste(wood, (x, LINE + 4 - wood.height), wood)
    meadow(img, LINE + 4, dry, 8, 6)
    F, R = 'pirate/skull-forest', 'pirate/skull-roadside'
    tree, bare, dark = cut(F, (228, 0, 332, 144)), cut(F, (930, 0, 998, 142)), cut(F, (1040, 0, 1118, 141))
    rock, two, wood = cut(R, (104, 0, 152, 90)), cut(R, (444, 0, 528, 90)), cut(R, (284, 0, 344, 90))
    for t, x, f in ((dark, -262, 8), (bare, -108, 9), (tree, 176, 13), (flip(dark), 252, 9), (flip(bare), 330, 11), (flip(tree), -356, 14), (dark, 404, 10), (rock, -142, 26), (two, 118, 28), (wood, 214, 34), (rock, 276, 24), (two, -238, 30), (wood, -306, 36), (rock, -396, 26), (two, 372, 30)):
        seat(img, t, MID + x, LINE + f, dry)
    finish(img, 'lair', 160)


NEAR, SKULL, TEETH = 42, 160, 252                            # how far before the horizon the mine and the skull stand; its middle in its picture, and where its mouth opens
TOP = 153                                           # in its picture: the tallest peak
if __name__ == '__main__':
    mine()
    castle()
    lair()
