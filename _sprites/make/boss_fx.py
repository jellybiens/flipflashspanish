"""Fire and mist of the boss fights, as loops of eight pictures: python3 make/boss_fx.py (in _sprites). Drafts, not in the game yet.

Many small drops of fire set out one after the other, rise, sway and shrink to a point. Each colour is all of the drops, a little smaller and
nearer to where they come from than the colour before. A drop lives one loop, so the last picture runs into the first.
"""
import math
import random
from pathlib import Path
from PIL import Image

OUT = Path(__file__).resolve().parent.parent / 'drafts/bosses'
FRAMES = 8
FIRE = ['#7a1616', '#c22f1c', '#ee6420', '#fca02c', '#ffd750', '#fff6c0']
GHOST = ['#0f4a40', '#17805c', '#2fc27a', '#86f0a4', '#e2ffe0']
SIZES = {6: [1, 0.84, 0.66, 0.5, 0.35, 0.19], 5: [1, 0.76, 0.54, 0.33, 0.15]}

def rgba(c):
    return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (255,)

def loop(name, w, h, drop, n, colours, seed=1):
    """drop(r, u): of drop r at u (0 to 1) of its life: x, y, half width, how long its tail is, which way the tail points,
    and how many of the colours it gets, if not all"""
    rnd, sheet = random.Random(seed), Image.new('RGBA', (w * FRAMES, h))
    all_ = [{'at': (i + rnd.random() * 0.8) / n, 'a': rnd.random(), 'b': rnd.random(), 'c': rnd.random(), 'i': i} for i in range(n)]
    for f in range(FRAMES):
        im = [[-1] * w for _ in range(h)]
        now = [drop(r, (f / FRAMES + r['at']) % 1) for r in all_]
        for k, size in enumerate(SIZES[len(colours)]):
            for x, y, half, tail, way, *hot in now:
                if hot and k >= hot[0]:
                    continue
                q, s, c = half * size, tail * size, (math.sin(way), math.cos(way))
                if q < 0.6:
                    continue
                far = int(max(q, s)) + 2
                for b in range(max(0, int(y) - far), min(h, int(y) + far + 1)):
                    for a in range(max(0, int(x) - far), min(w, int(x) + far + 1)):
                        dx, dy = a + 0.5 - x, b + 0.5 - y
                        along, across = dx * c[0] + dy * c[1], dx * c[1] - dy * c[0]  # along the tail
                        if along <= 0:
                            hit = along * along + across * across < q * q
                        else:
                            hit = along < s and abs(across) < q * (1 - along / s) ** 0.75
                        if hit:
                            im[b][a] = k
        pal = [rgba(c) for c in colours]
        old = [r[:] for r in im]  # no loose pixels
        for y in range(h):
            for x in range(w):
                near = [old[b][a] if 0 <= a < w and 0 <= b < h else -1 for a, b in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))]
                if old[y][x] not in near:
                    im[y][x] = sorted(near)[1]
                if im[y][x] >= 0:
                    sheet.putpixel((f * w + x, y), pal[im[y][x]])
    sheet.save(OUT / f'{name}.png', optimize=True)

UP, DOWN = math.pi, 0
swing = lambda r, u, n=1: math.sin((u * n + r['c']) * math.tau)

def breath(r, u):  # out of the mouth above and towards us: small and fast, then wide
    s = r['a'] * 2 - 1
    v = u ** 1.15
    return 64 + s * (3 + 38 * v) + swing(r, u) * 3, 4 + 106 * v, (5 + 14 * v) * min(1, (1 - u) * 5), (13 + 20 * v), UP + s * 0.5, 6 - round(abs(s) * 3.4)
def flames(r, u):  # stands on the ground, highest in the middle
    s = r['a'] * 2 - 1
    high = (1 - abs(s) ** 1.6) * (0.55 + 0.45 * r['b'])
    return 64 + s * 52 * (1 - 0.25 * u) + swing(r, u) * 3, 84 - high * 62 * u, 14 * (1 - u) ** 0.8 * (0.6 + 0.4 * high) + 1, (14 + 20 * high) * (1 - u * 0.5), UP + swing(r, u) * 0.3
def splash(r, u):  # on the shield, and away to both sides
    s = 1 if r['i'] % 2 else -1
    way = (r['a'] - 0.45) * 1.9
    d = 10 + 58 * u ** 0.8
    return 80 + s * math.cos(way) * d, 56 + math.sin(way) * d * 0.85 - 6 * u, 13 * (1 - u) ** 0.7 + 1, 24 * (1 - u * 0.4), s * (math.pi / 2 - way * 0.8) if s > 0 else -(math.pi / 2 - way * 0.8)
def beard(r, u):  # the ends of six plaits burn
    i = r['i'] % 6
    x = 8 + i * 9.6
    low = [30, 40, 47, 47, 40, 30][i]
    return x + swing(r, u) * 1.6, low - 17 * u, 5.4 * (1 - u) ** 0.8 + 0.4, 10 * (1 - u * 0.4), UP + swing(r, u) * 0.35
def mist(r, u):  # low wisps that drift and rise a little
    s = r['a'] * 2 - 1
    return 72 + s * 58 + 10 * (u - 0.5) + swing(r, u) * 2, 44 - 15 * u * (1 - s * s * 0.7) - 3 * r['b'], 9.5 * math.sin(u * math.pi) ** 0.7 + 0.2, 17 * math.sin(u * math.pi), UP + 1.2 * (1 if r['c'] > 0.5 else -1), 2 + round(r['b'] * 1.4)
def wisps(r, u):  # they rise round a figure and leave the middle free
    s = 1 if r['i'] % 2 else -1
    y = 120 - u * 100 - r['b'] * 8
    return 48 + s * (31 - 10 * u + swing(r, u) * 4), y, 7.5 * math.sin(u * math.pi) ** 0.6 + 0.2, 20 * math.sin(u * math.pi) + 2, UP + swing(r, u + 0.25) * 0.5

if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    loop('dragon-fire', 128, 128, breath, 80, FIRE, 3)
    loop('dragon-flames', 128, 92, flames, 52, FIRE, 5)
    loop('shield-fire', 160, 112, splash, 30, FIRE, 7)
    loop('beard-fire', 64, 56, beard, 24, FIRE, 8)
    loop('ghost-mist', 144, 48, mist, 60, GHOST, 11)
    loop('ghost-wisps', 96, 132, wisps, 18, GHOST, 14)
