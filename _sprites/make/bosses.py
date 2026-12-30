"""The big bosses, cut into parts that can move: _sprites/bosses/<name>.png and .json, from _sprites/source/bosses.

Each figure is one picture. A part is a piece of it with the point it turns around; what was hidden behind it is painted in.
The parts lie side by side on one sheet. The game puts them together again and bends the whole body (_boss-demos/figure.js).
    python3 _sprites/make/bosses.py
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent.parent
FROM, TO = HERE / 'source' / 'bosses', HERE / 'bosses'


def inside(shape, *polygons):
    m = Image.new('L', (shape[1], shape[0]))
    for p in polygons:
        ImageDraw.Draw(m).polygon([tuple(q) for q in p], fill=1)
    return np.array(m, bool)


def near(m):
    """The four neighbours of a mask, one by one."""
    for ax, d in ((0, 1), (0, -1), (1, 1), (1, -1)):
        n = np.roll(m, d, ax)
        if ax == 0:
            n[0 if d > 0 else -1] = False
        else:
            n[:, 0 if d > 0 else -1] = False
        yield n


def clean(a, times=2):
    """Pale crumbs of the paper along the edge go, and pieces of a few pixels."""
    for _ in range(times):
        full = a[..., 3] > 0
        edge = full & ~np.logical_and.reduce(list(near(full)))
        rgb = a[..., :3].astype(int)
        a[edge & (rgb.min(2) > 135) & (rgb.max(2) - rgb.min(2) < 46)] = 0
    full, seen = a[..., 3] > 0, np.zeros(a.shape[:2], bool)
    for y, x in zip(*np.nonzero(full)):
        if seen[y, x]:
            continue
        todo, piece = [(y, x)], []
        seen[y, x] = True
        while todo:
            p, q = todo.pop()
            piece.append((p, q))
            for r in (-1, 0, 1):
                for s in (-1, 0, 1):
                    u, v = p + r, q + s
                    if 0 <= u < a.shape[0] and 0 <= v < a.shape[1] and full[u, v] and not seen[u, v]:
                        seen[u, v] = True
                        todo.append((u, v))
        if len(piece) < 24:
            for p in piece:
                a[p] = 0
    return a


def paint_in(a, hole, dark=0.0):
    """Fills a hole from its edge inwards with what lies around it; dark: how much shade lies there."""
    a, hole = a.copy(), hole.copy()
    rng = np.random.RandomState(3)
    while hole.any():
        full = (a[..., 3] > 0) & ~hole
        got = np.zeros(hole.shape, bool)
        new = a.copy()
        for k in rng.permutation(4):
            d = ((0, 1), (0, -1), (1, 1), (1, -1))[k]
            n = list(near(full))[k] & hole & ~got
            new[n] = np.roll(a, d[1], d[0])[n]
            got |= n
        if not got.any():
            break
        new[got, :3] = (new[got, :3] * (1 - dark)).astype(np.uint8)
        a, hole = new, hole & ~got
    a[hole] = 0
    return a


def cut(name, parts, smoke=(), order=None, air=(), **more):
    """parts: name -> dict(shape, at, keep, room, mirror, dark). keep: the body has it too (a leg that only lifts);
    room: where there is body behind it; mirror: (axis, below which line) takes the other half of the body for that."""
    a = np.array(Image.open(FROM / f'{name}.png').convert('RGBA'))
    a = clean(a)
    if smoke:
        r, g, b = (a[..., i].astype(int) for i in range(3))
        a[inside(a.shape, *smoke) & (g > r + 34) & (g > b + 22) & (g > 88)] = 0
        a = clean(a, 1)
    body, out = a.copy(), {}
    for key, p in parts.items():
        m = inside(a.shape, *p['shape']) & (a[..., 3] > 0)
        for q in p.get('without', ()):
            m &= ~inside(a.shape, q)
        piece = np.where(m[..., None], a, 0).astype(np.uint8)
        out[key] = (piece, p['at'])
        if p.get('keep') is not None:
            m &= np.arange(a.shape[0])[:, None] >= p['keep']
            body[m] = 0
            continue
        body[m] = 0
        room = m & (inside(a.shape, p['room']) if p.get('room') else m)
        if p.get('mirror'):
            axis, line = p['mirror']
            flip = np.zeros_like(a)
            xs = np.arange(a.shape[1])
            ok = (2 * axis - xs >= 0) & (2 * axis - xs < a.shape[1])
            flip[:, xs[ok]] = body[:, 2 * axis - xs[ok]]
            take = room & (flip[..., 3] > 0) & (np.arange(a.shape[0])[:, None] < line)
            body[take] = flip[take]
            room &= ~take
        body = paint_in(body, room, p.get('dark', 0.0))
    for q in air:  # crumbs that were left where nothing of the body is
        body[inside(a.shape, q)] = 0
    body = clean(body, 1)
    out = {'body': (body, [0, 0]), **out}
    # side by side, each cut to its size
    boxes = {k: Image.fromarray(v[0]).getbbox() for k, v in out.items()}
    wide = sum(b[2] - b[0] + 2 for b in boxes.values())
    sheet = Image.new('RGBA', (wide, max(b[3] - b[1] for b in boxes.values())))
    data, x = {'w': a.shape[1], 'h': a.shape[0], 'parts': {}, **more}, 0
    for k, b in boxes.items():
        sheet.paste(Image.fromarray(out[k][0]).crop(b), (x, 0))
        data['parts'][k] = {'x': x, 'w': b[2] - b[0], 'h': b[3] - b[1], 'left': b[0], 'top': b[1], 'at': list(out[k][1])}
        x += b[2] - b[0] + 2
    data['order'] = order or list(boxes)
    save(name, sheet, data)


def ogre():
    cut('ogre', {
        'weapon': dict(at=(172, 128), dark=0.03, mirror=(103, 104),
                       shape=[[(131, 38), (131, 26), (150, 5), (176, 0), (229, 0), (229, 104), (214, 114), (193, 114), (193, 138), (158, 138), (156, 119), (150, 126), (137, 137), (135, 147), (124, 146), (110, 142), (110, 132), (121, 128), (138, 110), (150, 100), (149, 88), (156, 75), (166, 68), (168, 62), (160, 52), (160, 34), (148, 30), (138, 37)]],
                       room=[(108, 60), (160, 62), (174, 78), (186, 92), (194, 138), (194, 150), (108, 150)]),
        'fist': dict(at=(44, 94), dark=0.12,
                     shape=[[(15, 86), (28, 83), (48, 87), (60, 82), (63, 98), (62, 108), (68, 118), (72, 134), (77, 148), (77, 166), (62, 173), (46, 173), (38, 160), (30, 157), (18, 138), (13, 122), (10, 118)]]),
        'head': dict(at=(101, 78), dark=0.1, room=[(66, 58), (134, 58), (134, 90), (66, 90)],
                     shape=[[(64, 30), (73, 34), (74, 24), (84, 12), (96, 5), (112, 5), (121, 28), (130, 34), (128, 44), (123, 50), (129, 60), (129, 72), (118, 80), (108, 83), (96, 80), (80, 68), (72, 56), (68, 46)]]),
        'left': dict(at=(56, 200), keep=219, shape=[[(24, 197), (90, 197), (90, 258), (24, 258)]]),
        'right': dict(at=(150, 200), keep=219, shape=[[(112, 197), (167, 197), (167, 222), (184, 226), (184, 258), (112, 258)]]),
    }, air=[[(130, 0), (229, 0), (229, 116), (194, 116), (166, 62), (140, 50), (130, 44)]], order=['body', 'left', 'right', 'fist', 'head', 'weapon'], foot=258, middle=103, wave=[165, 1.2])


def king():
    cut('king', {
        'pistol': dict(at=(214, 104), dark=0.06,
                       shape=[[(206, 99), (240, 93), (239, 80), (247, 60), (254, 48), (290, 37), (304, 37), (304, 62), (278, 84), (275, 104), (279, 134), (270, 136), (267, 166), (256, 170), (240, 176), (228, 162), (212, 142), (204, 118)]],
                       room=[(196, 92), (232, 92), (226, 120), (216, 150), (196, 150)]),
        'sword': dict(at=(84, 126), dark=0.06,
                      shape=[[(3, 92), (18, 44), (48, 13), (72, 8), (72, 18), (50, 50), (40, 90), (42, 130), (52, 134), (53, 144), (66, 139), (80, 146), (85, 170), (79, 193), (62, 203), (57, 216), (38, 233), (13, 233), (15, 200), (3, 178), (3, 165), (18, 146), (24, 144), (14, 110)]],
                      room=[(60, 120), (90, 120), (90, 205), (66, 205)]),
        'head': dict(at=(152, 92), dark=0.12, room=[(96, 76), (206, 76), (206, 140), (96, 140)],
                     shape=[[(76, 62), (82, 46), (100, 28), (112, 24), (116, 8), (130, 18), (140, 0), (152, 0), (160, 4), (176, 2), (182, 22), (202, 18), (224, 42), (230, 62), (214, 70), (206, 70), (204, 82), (196, 95), (184, 104), (176, 117), (166, 110), (158, 122), (150, 133), (142, 128), (136, 116), (128, 119), (120, 108), (114, 113), (104, 102), (90, 86), (90, 78), (98, 68), (82, 78)]]),
        'left': dict(at=(92, 262), keep=283, shape=[[(56, 258), (120, 258), (120, 309), (56, 309)]]),
        'right': dict(at=(208, 262), keep=283, shape=[[(176, 258), (228, 258), (242, 290), (242, 309), (176, 309)]]),
    }, smoke=[[(64, 12), (114, 12), (114, 28), (84, 58), (64, 58)], [(44, 64), (92, 64), (88, 84), (74, 92), (60, 116), (70, 130), (44, 130)], [(0, 122), (20, 122), (20, 164), (0, 164)], [(0, 218), (62, 218), (56, 240), (36, 290), (0, 290)],
              [(116, 262), (146, 262), (146, 304), (112, 304)], [(228, 14), (304, 14), (304, 46), (262, 62), (246, 74), (228, 74)], [(236, 118), (304, 118), (304, 224), (236, 224)]],
        air=[[(0, 0), (90, 0), (90, 84), (66, 96), (54, 130), (0, 160)], [(200, 0), (304, 0), (304, 92), (244, 92), (236, 72), (206, 70)], [(262, 90), (304, 90), (304, 210), (262, 200)]],
        order=['pistol', 'body', 'left', 'right', 'head', 'sword'], foot=308, middle=152, wave=[190, 2.2])


def half(name):
    """Large pictures of Retro Diffusion are drawn on a grid of two: this is what they really are."""
    im = Image.open(FROM / f'{name}.png').convert('RGBA')
    im = im.resize((im.width // 2, im.height // 2), Image.Resampling.NEAREST)
    return im.crop(im.getbbox())


CREAM = [(66, 34, 30), (116, 76, 52), (160, 116, 76), (201, 164, 114), (226, 196, 146), (240, 219, 176)]
RED = [(52, 14, 22), (84, 20, 27), (120, 28, 32), (150, 40, 36), (178, 52, 40), (206, 92, 54)]


def belly(wide, high, pinch=0.16):
    """Plates of horn down the front of the dragon, each one over the next."""
    a = np.zeros((high, wide, 4), np.uint8)
    band = 17
    for y in range(high):
        u = y / high
        w = wide / 2 * (1 - pinch * (1 - np.sin(np.pi * min(1, 0.15 + u * 0.75))))
        for x in range(wide):
            d = (x + 0.5 - wide / 2) / w
            if abs(d) > 1:
                continue
            v = (y - 9 * (1 - d * d)) % band
            n = 5 if v < 3 else 4 if v < 8 else 3 if v < 12 else 2
            n -= (d > 0.42) + (d > 0.74) + (d < -0.86) + (u > 0.72) + (u > 0.9)
            if v >= band - 2.2:
                n = 1
            if abs(d) > 0.965 or v >= band - 1:
                n = 0
            if 3 <= v < 13 and abs(d) < 0.8 and (x * 7 + y * 13) % 29 == 0:
                n -= 1
            a[y, x] = (*CREAM[max(0, min(5, n))], 255)
    return Image.fromarray(a)


def dragon():
    """Head, shoulders, leg and wing were drawn apart. The other leg and the other wing are the same ones, turned round."""
    head, shoulders, leg, wing = half('dragon-head'), half('dragon-shoulders'), half('dragon-leg'), half('dragon-wing')
    W, H, mid, foot = 560, 330, 280, 316
    body = Image.new('RGBA', (W, H))
    # its back: a hump of the same scales, wide enough to reach behind both legs
    sh = np.array(shoulders)
    ys, xs = np.mgrid[0:sh.shape[0], 0:sh.shape[1]]
    c = sh.shape[1] / 2
    sh[(ys > 116) & (np.abs(xs - c) > 58)] = 0      # the stumps of its arms
    sh[ys > 170] = 0
    sh[(ys < 44) & (np.abs(xs - c) < 40)] = 0       # its neck is behind the head
    back = Image.new('RGBA', (W, H))
    d = ImageDraw.Draw(back)
    d.ellipse([mid - 88, 118, mid + 88, foot - 6], fill=(*RED[0], 255))
    d.ellipse([mid - 85, 121, mid + 85, foot - 9], fill=(*RED[1], 255))
    for row in range(11):
        for i in range(-6, 7):
            x, y = mid + i * 15 + (row % 2) * 7, 128 + row * 16
            if ((x - mid) / 78) ** 2 + ((y - 215) / 88) ** 2 < 1:
                n = 3 if x < mid - 30 and y < 230 else 2
                d.pieslice([x - 8, y - 9, x + 8, y + 9], 0, 180, fill=(*RED[n], 255), outline=(*RED[0], 255))
    body.alpha_composite(back)
    body.alpha_composite(Image.fromarray(sh), (mid - shoulders.width // 2, 12))
    b = belly(116, 196)
    body.alpha_composite(b, (mid - 58, foot - 206))
    # its jaw opens: what is behind it is throat
    h = np.array(head)
    jaw = inside(h.shape, [(57, 172), (65, 184), (72, 199), (80, 201), (88, 197), (104, 197), (112, 201), (120, 199), (127, 184), (135, 172), (150, 186), (128, 214), (126, 239), (66, 239), (64, 214), (42, 186)]) & (h[..., 3] > 0)
    low = np.where(jaw[..., None], h, 0).astype(np.uint8)
    throat = jaw & inside(h.shape, [(58, 170), (134, 170), (124, 214), (68, 214)])
    top = h.copy()
    top[jaw] = 0
    top[throat] = (34, 10, 16, 255)
    tongue = inside(h.shape, [(80, 206), (88, 201), (104, 201), (112, 206), (110, 214), (82, 214)]) & throat
    top[tongue] = (112, 30, 34, 255)
    x, y = mid - head.width // 2, 2
    parts = {
        'wing': (wing, (mid + 26, 196 - wing.height), (mid + 40, 180)),
        'body': (body, (0, 0), (mid, 200)),
        'leg': (leg, (mid + 26, foot - leg.height), (mid + 26 + 44, foot - leg.height + 26)),
        'jaw': (Image.fromarray(low), (x, y), (mid, y + 176)),
        'head': (Image.fromarray(top), (x, y), (mid, y + 150)),
    }
    wide, high = 0, 0
    for im, _, _ in parts.values():
        q = im.getbbox()
        wide, high = wide + q[2] - q[0] + 2, max(high, q[3] - q[1])
    sheet, data, at = Image.new('RGBA', (wide, high)), {'w': W, 'h': H, 'foot': foot, 'middle': mid, 'over': 60, 'parts': {}}, 0
    for k, (im, (px, py), turn) in parts.items():
        q = im.getbbox()
        sheet.paste(im.crop(q), (at, 0))
        data['parts'][k] = {'x': at, 'w': q[2] - q[0], 'h': q[3] - q[1], 'left': px + q[0], 'top': py + q[1], 'at': list(turn)}
        at += q[2] - q[0] + 2
    for k in ('wing', 'leg'):
        p = data['parts'][k]
        data['parts'][k + '2'] = {**p, 'of': k, 'flip': 1, 'left': 2 * mid - p['left'] - p['w'], 'at': [2 * mid - p['at'][0], p['at'][1]]}
    data['order'] = ['wing2', 'wing', 'body', 'leg2', 'leg', 'head', 'jaw']
    save('dragon', sheet, data)


def save(name, sheet, data):
    TO.mkdir(exist_ok=True)
    sheet.quantize(255, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(TO / f'{name}.png', optimize=True)
    (TO / f'{name}.json').write_text(json.dumps(data, separators=(',', ':')) + '\n')
    print(name, sheet.size, (TO / f'{name}.png').stat().st_size)


def crew(name):
    """Six small ones, each with two pictures: at the ready, and with both arms in the air. All stand on the same line."""
    a = clean(np.array(Image.open(FROM / f'{name}.png').convert('RGBA')), 1)
    full = a[..., 3] > 0
    lines = full.any(1)
    split = [y for y in range(110, 200) if not lines[y]]
    split = split[len(split) // 2] if split else 144
    W, H, cells, legs = 100, 140, [], []
    for top, end in ((0, split), (split, a.shape[0])):
        part = a[top:end]
        cols = (part[..., 3] > 0).any(0)
        runs, on = [], None
        for x in range(a.shape[1] + 1):
            c = x < a.shape[1] and cols[x]
            if c and on is None:
                on = x
            if not c and on is not None:
                runs.append([on, x])
                on = None
        while len(runs) > 6:    # a loose end of one of them: it belongs to its nearest neighbour
            i = min(range(len(runs)), key=lambda j: runs[j][1] - runs[j][0])
            j = min((k for k in (i - 1, i + 1) if 0 <= k < len(runs)), key=lambda k: abs(runs[k][0] + runs[k][1] - runs[i][0] - runs[i][1]))
            runs[j] = [min(runs[i][0], runs[j][0]), max(runs[i][1], runs[j][1])]
            del runs[i]
        assert len(runs) == 6, (name, runs)
        for x0, x1 in runs:
            one = part[:, x0:x1]
            ys = np.nonzero((one[..., 3] > 0).any(1))[0]
            feet = np.nonzero((one[ys[-1] - 7:ys[-1] - 1, :, 3] > 0).any(0))[0]
            mid = (feet[0] + feet[-1]) / 2
            im = Image.new('RGBA', (W, H))
            im.paste(Image.fromarray(one[: ys[-1] + 1]), (round(W / 2 - mid), H - ys[-1] - 1))
            cells.append(im)
    sheet = Image.new('RGBA', (W * 6, H * 2))
    for i, im in enumerate(cells):
        sheet.paste(im, ((i % 6) * W, (i // 6) * H))
    save(name, sheet, {'w': W, 'h': H, 'legs': 20})


if __name__ == '__main__':
    ogre()
    king()
    for team in ('trolls', 'ghosts'):
        if (FROM / f'{team}.png').exists():
            crew(team)
    if (FROM / 'dragon-wing.png').exists():
        dragon()
