"""Drafts for the pirate world, to look at and choose from: python3 _sprites/make/pirate_drafts.py
Writes _sprites/drafts/pirates/: png/<name>.png (two pictures side by side), sprites.json (the same pixels as text) and
sheet.png (all of them, four times as large). The game does not use them. Everything is drawn here; light from the top left."""
import json, math, os
from PIL import Image

OUT = os.path.join(os.path.dirname(__file__), '..', 'drafts', 'pirates')
INK = '#2b1a2f'
# dark, middle, light
SKIN = ('#b8704a', '#e0a070', '#f6c79a'); TAN = ('#8a4f35', '#b9744c', '#d99a6c'); RED = ('#8e1f33', '#c8323f', '#ec6a5c')
NAVY = ('#1d2747', '#31427a', '#5570b0'); GOLD = ('#a8651c', '#eab038', '#ffe58a'); WOOD = ('#5b3423', '#8d5633', '#bd8049')
BONE = ('#a99f8c', '#ddd5bd', '#fbf6e2'); IRON = ('#2d3144', '#4d556f', '#8a95ae'); WHITE = ('#b4b9cc', '#e6e9f1', '#ffffff')
GREEN = ('#1f6b45', '#36a55c', '#86dc7a'); TEAL = ('#1c5564', '#2f8b8d', '#74cfb8'); PLUM = ('#4a2259', '#7d3c8c', '#b96cbd')
BLACK = ('#17131f', '#2c2638', '#4b4260'); HAIR = ('#3a2018', '#5d3322', '#86502f'); BLUE = ('#1e5a9c', '#3591d4', '#8ed2f4')
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)

class Pic:
    def __init__(s, w, h): s.w, s.h, s.p = w, h, {}
    def dot(s, x, y, c):
        x, y = int(x), int(y)
        if 0 <= x < s.w and 0 <= y < s.h: s.p[x, y] = c
    def dots(s, c, *l):
        for x, y in l: s.dot(x, y, c)
    def row(s, y, a, b, c):
        for x in range(int(a), int(b) + 1): s.dot(x, y, c)
    def edge(s, c=INK):
        """An outline round everything drawn so far."""
        for (x, y) in list(s.p):
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if (x + dx, y + dy) not in s.p: s.dot(x + dx, y + dy, c)
    def shape(s, inside, box, tone, line=INK):
        """Fills what is inside, lighter to the top left, with a line round it that also covers what lies behind."""
        x0, y0, x1, y1 = box; pts = {(x, y) for y in range(int(y0), int(y1) + 1) for x in range(int(x0), int(x1) + 1) if inside(x, y)}
        if line:
            for x, y in pts:
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    if (x + dx, y + dy) not in pts: s.dot(x + dx, y + dy, line)
        w, h = max(1, x1 - x0), max(1, y1 - y0)
        for x, y in pts:
            k = (x - x0) / w * 0.55 + (y - y0) / h * 0.45
            s.dot(x, y, tone[2] if k < 0.3 else tone[1] if k < 0.68 else tone[0])
    def ball(s, cx, cy, rx, ry, tone, line=INK):
        s.shape(lambda x, y: ((x - cx) / (rx + 0.25)) ** 2 + ((y - cy) / (ry + 0.25)) ** 2 <= 1, (cx - rx, cy - ry, cx + rx, cy + ry), tone, line)
    def box(s, x0, y0, x1, y1, tone, line=INK, cut=0):
        s.shape(lambda x, y: x0 <= x <= x1 and y0 <= y <= y1 and not (cut and (x in (x0, x1)) and (y in (y0, y1))), (x0, y0, x1, y1), tone, line)
    def poly(s, pts, tone, line=INK):
        def inside(x, y):
            hit = False
            for (ax, ay), (bx, by) in zip(pts, pts[1:] + pts[:1]):
                if (ay > y + 0.01) != (by > y + 0.01) and x < (bx - ax) * (y + 0.01 - ay) / (by - ay) + ax + 0.5: hit = not hit
            return hit
        xs, ys = [p[0] for p in pts], [p[1] for p in pts]
        s.shape(inside, (min(xs), min(ys), max(xs), max(ys)), tone, line)
    def limb(s, pts, r, tone, line=INK):
        """A thick bent line; r may shrink from the first to the last point."""
        r0, r1 = r if isinstance(r, tuple) else (r, r); dense = []
        for i, ((ax, ay), (bx, by)) in enumerate(zip(pts, pts[1:])):
            for k in range(9): f = (i + k / 8) / (len(pts) - 1); dense.append((ax + (bx - ax) * k / 8, ay + (by - ay) * k / 8, r0 + (r1 - r0) * f))
        xs, ys, m = [p[0] for p in pts], [p[1] for p in pts], max(r0, r1)
        s.shape(lambda x, y: any((x - a) ** 2 + (y - b) ** 2 <= (q + 0.2) ** 2 for a, b, q in dense), (min(xs) - m, min(ys) - m, max(xs) + m, max(ys) + m), tone, line)
    def image(s):
        im = Image.new('RGBA', (s.w, s.h))
        for (x, y), c in s.p.items(): im.putpixel((x, y), rgb(c))
        return im

def eyes(p, x, y, gap, c=INK, shut=False):
    for ex in (x, x + gap):
        p.dot(ex, y, c)
        if not shut: p.dot(ex, y - 1, c)

def captain(f):
    """The boss: a big coat, a big hat, a hook and a sabre. He breathes, and the sabre comes up."""
    p, b = Pic(64, 64), f
    p.limb([(47, 38 + b), (53, 34 - b)], 3, RED); p.poly([(53, 33 - 2 * b), (56, 34 - 2 * b), (61, 14 - 2 * b), (59, 8 - 2 * b), (56, 14 - 2 * b)], WHITE)  # the arm with the sabre
    p.box(50, 32 - 2 * b, 58, 34 - 2 * b, GOLD); p.ball(54, 36 - 2 * b, 2, 2, SKIN)
    p.box(24, 50, 29, 58, BLACK); p.box(22, 58, 29, 61, BLACK); p.box(36, 50, 38, 61, WOOD)  # a boot and a wooden leg
    p.poly([(16, 30 + b), (47, 30 + b), (51, 55), (40, 53), (32, 56), (23, 53), (12, 55)], RED)  # the coat
    p.poly([(26, 30 + b), (37, 30 + b), (36, 53), (32, 54), (27, 53)], WHITE)  # the shirt
    p.box(22, 43 + b, 41, 46 + b, BLACK); p.box(29, 42 + b, 34, 47 + b, GOLD); p.box(31, 44 + b, 32, 45 + b, BLACK, None)
    for y in (34, 39, 50): p.dots(GOLD[1], (23, y + b), (40, y + b)); p.dots(GOLD[2], (22, y + b), (39, y + b))
    p.limb([(15, 34 + b), (9, 40 + b), (11, 46 + b)], 3, RED); p.box(8, 46 + b, 14, 48 + b, GOLD)  # the arm with the hook
    p.dots(INK, *[(x, y + b) for x, y in ((10, 50), (12, 50), (10, 51), (12, 51), (13, 52), (14, 53), (15, 53), (16, 52), (17, 51), (16, 50), (12, 53), (13, 54), (14, 55), (15, 55), (16, 54), (17, 53), (18, 52), (18, 51))])
    p.dots(WHITE[1], *[(x, y + b) for x, y in ((11, 50), (11, 51), (11, 52), (12, 52), (13, 53), (14, 54), (15, 54), (16, 53), (17, 52))])
    p.box(13, 28 + b, 21, 31 + b, GOLD, cut=1); p.box(42, 28 + b, 50, 31 + b, GOLD, cut=1)  # shoulders
    p.ball(32, 21 + b, 9, 8, SKIN)
    p.poly([(22, 22 + b), (26, 25 + b), (38, 25 + b), (42, 22 + b), (41, 33 + b), (36, 37 + b), (32, 41 + b), (28, 37 + b), (23, 33 + b)], HAIR)  # the beard
    p.row(27 + b, 29, 35, '#7a1f2c'); p.dots(WHITE[2], (30, 27 + b), (33, 27 + b)); p.dot(34, 27 + b, GOLD[1])
    p.dots(HAIR[2], (27, 30 + b), (28, 32 + b), (30, 34 + b), (33, 32 + b))
    p.ball(32, 22 + b, 2, 2, ('#c06a4a', '#e58c66', '#f6b48c'), None)  # the nose
    p.box(26, 18 + b, 29, 21 + b, BLACK, None); p.row(16 + b, 23, 41, BLACK[1]); p.box(35, 18 + b, 38, 20 + b, WHITE, None); p.box(36, 19 + b, 37, 20 + b, BLACK, None); p.row(17 + b, 34, 39, HAIR[0])
    p.poly([(12, 13 + b), (17, 8 + b), (23, 3 + b), (32, 1 + b), (41, 3 + b), (47, 8 + b), (52, 13 + b), (44, 16 + b), (32, 14 + b), (20, 16 + b)], BLACK)  # the hat
    p.row(13 + b, 21, 26, GOLD[1]); p.row(12 + b, 27, 37, GOLD[1]); p.row(13 + b, 38, 43, GOLD[1]); p.dots(GOLD[1], (19, 14 + b), (45, 14 + b), (20, 14 + b), (44, 14 + b))
    p.ball(32, 6 + b, 3, 2, BONE, None); p.dots(INK, (31, 6 + b), (33, 6 + b)); p.row(9 + b, 31, 33, BONE[1])
    p.limb([(46, 7 + b), (52, 3 + b - f), (57, 5 + b)], (2, 1), RED)  # a feather
    return p

def crew(f):
    p, b = Pic(32, 32), f
    p.limb([(22, 19 + b), (26, 16 + b)], 1.5, TAN); p.limb([(27, 14 + b), (29, 6 + b)], 1, WHITE); p.row(15 + b, 25, 28, GOLD[1])  # a short sabre
    p.box(11, 25, 13, 29, NAVY); p.box(17, 25, 19, 29, NAVY); p.box(9, 29, 13, 30, BLACK); p.box(17, 29, 21, 30, BLACK)
    p.box(10, 17 + b, 20, 25, WHITE, cut=1)
    for y in (19, 21, 23): p.row(y + b, 10, 20, NAVY[2])
    p.row(25, 10, 20, RED[1])
    p.limb([(9, 19 + b), (7, 23 + b)], 1.5, TAN)
    p.ball(15, 11 + b, 6, 5, TAN); eyes(p, 13, 12 + b, 5); p.row(15 + b, 14, 17, INK); p.dot(16, 15 + b, WHITE[2])
    p.shape(lambda x, y: ((x - 15) / 6.6) ** 2 + ((y - 9 - b) / 4.6) ** 2 <= 1 and y <= 8 + b, (8, 4 + b, 22, 8 + b), RED)  # the headscarf
    p.dots(WHITE[2], (11, 7 + b), (15, 6 + b), (19, 7 + b)); p.limb([(8, 9 + b), (5, 11 + b + f)], 1, RED); p.dots(GOLD[2], (21, 13 + b), (21, 14 + b))
    return p

def lookout(f):
    p, b = Pic(32, 32), 0
    p.box(12, 25, 14, 29, WOOD); p.box(17, 25, 19, 29, WOOD); p.box(10, 29, 14, 30, BLACK); p.box(17, 29, 21, 30, BLACK)
    p.box(10, 17, 20, 25, TEAL, cut=1); p.box(13, 17, 17, 25, WHITE, None); p.row(24, 10, 20, BLACK[1]); p.dot(15, 24, GOLD[2])
    p.ball(15, 11, 6, 5, SKIN); p.dots(INK, (13, 12), (13, 11)); p.row(15, 13, 16, INK)
    p.box(8, 5, 21, 7, NAVY, cut=1); p.box(10, 3, 19, 5, WHITE, cut=1); p.dot(15, 6, GOLD[1])
    up = -f
    p.limb([(20, 19), (23, 14 + up)], 1.5, TEAL); p.ball(23, 13 + up, 1, 1, SKIN)  # the arm that holds the telescope
    p.box(18, 10 + up, 22, 12 + up, GOLD); p.box(23, 9 + up, 26, 12 + up, WOOD); p.box(27, 8 + up, 30, 12 + up, GOLD)
    p.dot(30, 10 + up, BLUE[2]); p.dot(30, 9 + up, WHITE[2] if f else BLUE[1])
    p.limb([(9, 19), (7, 24)], 1.5, TEAL)
    return p

def skeleton(f):
    p, b = Pic(32, 32), f
    p.limb([(21, 19 + b), (25, 21 + b)], 0.8, BONE); p.limb([(26, 20 + b), (28, 9 + b)], 1, IRON); p.row(20 + b, 24, 28, GOLD[0])
    p.limb([(13, 25), (12, 29)], 0.8, BONE); p.limb([(18, 25), (19, 29)], 0.8, BONE); p.box(10, 29, 13, 30, BONE); p.box(18, 29, 21, 30, BONE)
    p.box(11, 17 + b, 20, 23 + b, BLACK, cut=1)  # the ribs
    for y in (18, 20, 22): p.row(y + b, 12, 14, BONE[1]); p.row(y + b, 16, 19, BONE[1])
    p.box(15, 17 + b, 15, 24, BONE, None); p.box(12, 24, 19, 25, RED)
    p.limb([(10, 19 + b), (7, 22 + b), (8, 25 + b)], 0.8, BONE)
    p.ball(15, 11 + b, 6, 5, BONE); p.box(12, 15 + b, 18, 17 + b, BONE); p.dots(INK, (13, 17 + b), (15, 17 + b), (17, 17 + b)); p.row(15 + b, 12, 18, INK)
    p.box(11, 10 + b, 13, 12 + b, BLACK, None); p.box(17, 10 + b, 19, 12 + b, BLACK, None); p.dots('#7ff0c0', (12, 11 + b), (18, 11 + b)); p.dots(INK, (15, 13 + b))
    p.poly([(5, 8 + b), (10, 3 + b), (15, 1 + b), (21, 3 + b), (25, 8 + b), (15, 7 + b)], NAVY); p.dots(BONE[2], (14, 4 + b), (16, 4 + b), (15, 5 + b), (15, 3 + b))
    return p

def chest(f):
    """Closed, then open: with teeth for a surprise."""
    p = Pic(32, 28)
    lift = 6 * f
    if f:
        p.box(4, 9, 27, 15, BLACK)
        for x in range(6, 27, 4): p.poly([(x, 11), (x + 3, 11), (x + 1.5, 14)], WHITE, None)
        p.dots(GOLD[2], (9, 15), (14, 15), (20, 15), (24, 15)); p.dots('#ff5d5d', (11, 9), (12, 9), (20, 9), (21, 9))
    p.box(3, 15, 28, 25, WOOD)
    for y in (18, 22): p.row(y, 3, 28, WOOD[0])
    p.box(6, 15, 8, 25, GOLD); p.box(23, 15, 25, 25, GOLD)
    p.shape(lambda x, y: 3 <= x <= 28 and ((x - 15.5) / 14) ** 2 + ((y - 14 + lift) / 8.4) ** 2 <= 1 and y <= 13 - lift, (3, 6 - lift, 28, 13 - lift), WOOD)
    for a in (6, 23): p.box(a, 8 - lift, a + 2, 13 - lift, GOLD)
    if f:
        for x in range(8, 24, 4): p.poly([(x, 9), (x + 3, 9), (x + 1.5, 12)], WHITE, None)
    else: p.box(13, 12, 18, 18, GOLD); p.box(15, 14, 16, 16, BLACK, None)
    return p

def cannon(f):
    p, k = Pic(32, 28), -2 * f
    if f:
        p.ball(4, 11, 3, 4, ('#ff8c2e', '#ffc23d', '#fff3a6'), '#c93a1e'); p.dots('#e8ecf4', (1, 5), (2, 4), (0, 17), (3, 18)); p.dots('#ffe58a', (0, 9), (0, 13))
    x = 2 if f else 0
    p.poly([(12 + x, 16), (27 + x, 14), (29 + x, 23), (11 + x, 23)], WOOD); p.row(20, 13 + x, 27 + x, WOOD[0])
    p.poly([(7 + x, 8), (26 + x, 6), (28 + x, 9), (28 + x, 14), (26 + x, 17), (7 + x, 14)], IRON)
    p.box(5 + x, 7, 8 + x, 15, IRON); p.box(16 + x, 7, 17 + x, 15, GOLD); p.box(5 + x, 9, 5 + x, 13, BLACK, None); p.ball(29 + x, 11, 1, 1, IRON)
    for c in (15, 25): p.ball(c + x, 23, 3, 3, WOOD); p.dot(c + x, 23, GOLD[1])
    if not f: p.dots('#c9a36a', (24, 4), (25, 3), (26, 3)); p.dots('#ffc23d', (27, 2)); p.dots('#fff3a6', (28, 1))
    return p

def parrot(f):
    p = Pic(24, 24)
    p.poly([(12, 16), (16, 16), (19, 23), (15, 23)], BLUE); p.dots(RED[1], (15, 19), (16, 21))
    p.ball(11, 13, 4, 5, GREEN); p.ball(10, 7, 4, 4, RED); p.ball(9, 15, 2, 3, GOLD, None)
    p.ball(9, 7, 2, 2, WHITE, None); p.box(9, 6, 9, 7, BLACK, None)
    p.poly([(4, 6), (7, 6), (7, 10), (5, 10)], GOLD); p.dots(INK, (6, 8)); p.limb([(12, 3), (14, 1 + f)], 0.6, GOLD)
    if f: p.poly([(13, 11), (22, 4), (21, 9), (22, 12), (18, 14), (14, 16)], GREEN); p.dots(BLUE[1], (20, 9), (21, 11), (19, 12), (20, 12)); p.dots(GOLD[1], (17, 10), (16, 12), (18, 9))
    else: p.poly([(13, 10), (16, 12), (17, 17), (14, 18), (12, 15)], GREEN); p.dots(BLUE[1], (15, 15), (16, 16), (15, 17)); p.dots(GOLD[1], (14, 13), (14, 14))
    p.dots(GOLD[0], (10, 20), (12, 20), (9, 20), (13, 20))
    return p

def cook(f):
    """Somebody to talk to: the ship's cook, with a ladle."""
    p, b = Pic(24, 24), f
    p.box(8, 20, 10, 22, NAVY); p.box(14, 20, 16, 22, NAVY)
    p.ball(12, 16 + b * 0, 5, 4, TEAL); p.box(9, 14, 15, 19, WHITE, None); p.row(17, 9, 15, WHITE[0])
    p.ball(12, 9 + b, 5, 4, SKIN); eyes(p, 10, 9 + b, 4, shut=bool(f)); p.dots('#e58c66', (12, 10 + b)); p.row(12 + b, 10, 14, HAIR[1]); p.dots(HAIR[2], (9, 11 + b), (15, 11 + b))
    p.box(8, 4 + b, 16, 5 + b, WHITE); p.ball(9, 2 + b, 2, 1, WHITE); p.ball(15, 2 + b, 2, 1, WHITE); p.ball(12, 2 + b, 2, 1, WHITE, None)
    p.limb([(18, 15), (20, 12 - 2 * f)], 1, TEAL); p.limb([(21, 11 - 2 * f), (21, 6 - 2 * f + f)], 0.5, IRON); p.ball(21, 5 - f, 1, 1, IRON)
    p.limb([(6, 15), (5, 18)], 1, TEAL)
    return p

def kraken(f):
    """Another world boss, for the sea: eight arms that take turns, and a crown somebody lost."""
    p = Pic(64, 64); s = (1, -1)[f]
    arm = lambda pts, r=(4, 1): p.limb(pts, r, PLUM)
    arm([(18, 40), (8, 34), (5, 22 + 2 * s), (10, 14 + 2 * s), (13, 18 + 2 * s)]); arm([(46, 40), (56, 34), (59, 22 - 2 * s), (54, 14 - 2 * s), (51, 18 - 2 * s)])
    arm([(17, 45), (6, 46), (3, 54 - s), (9, 57 - s)]); arm([(47, 45), (58, 46), (61, 54 + s), (55, 57 + s)])
    p.shape(lambda x, y: ((x - 32) / 16.4) ** 2 + ((y - 27) / (19.4 if y < 27 else 17)) ** 2 <= 1, (16, 8, 48, 44), PLUM)
    arm([(22, 42), (17, 52), (20, 59 + s), (14, 61)], (4, 1)); arm([(42, 42), (47, 52), (44, 59 - s), (50, 61)], (4, 1)); arm([(28, 43), (28, 54), (31, 61 - max(0, s))], (4, 1)); arm([(37, 43), (38, 53), (36, 61 - max(0, -s))], (4, 1))
    for x, y in ((7, 32), (5, 26 + 2 * s), (6, 19 + 2 * s), (57, 32), (59, 26 - 2 * s), (58, 19 - 2 * s), (18, 50), (19, 55), (46, 50), (45, 55), (28, 50), (29, 55), (38, 49), (37, 55), (9, 46), (5, 50), (55, 46), (59, 50)):
        p.dots('#f3b7d8', (x, y), (x + 1, y)); p.dot(x, y + 1, '#c77db3')
    for x in (24, 40): p.ball(x, 29, 5, 5, GOLD); p.box(x - 1, 26, x + 1, 32, BLACK, None); p.dot(x - 2, 27, WHITE[2])
    p.poly([(17, 21), (28, 25), (28, 27), (18, 24)], PLUM); p.poly([(47, 21), (36, 25), (36, 27), (46, 24)], PLUM)  # angry brows
    p.poly([(28, 37), (36, 37), (32, 42 + f)], WOOD); p.row(38, 29, 35, INK)
    p.dots('#d99adf', (25, 14), (28, 12), (24, 17), (36, 13), (41, 18), (22, 20)); p.dots(PLUM[0], (44, 24), (45, 30), (43, 34), (38, 16))
    p.poly([(23, 9), (24, 2), (28, 6), (32, 0), (36, 6), (40, 2), (41, 9)], GOLD); p.dots(RED[1], (32, 6), (27, 7), (37, 7)); p.dots(RED[2], (32, 5))
    return p

ALL = [('captain', captain, 'boss of the pirate world'), ('kraken', kraken, 'boss for the underwater world'), ('crew', crew, 'enemy'), ('lookout', lookout, 'enemy or signpost'), ('skeleton', skeleton, 'enemy'),
       ('chest', chest, 'encounter: closed, open'), ('cannon', cannon, 'encounter: waits, fires'), ('parrot', parrot, 'companion'), ('cook', cook, 'somebody to talk to')]

def main():
    os.makedirs(os.path.join(OUT, 'png'), exist_ok=True)
    data, strips = {}, []
    for name, draw, use in ALL:
        ims = [draw(f).image() for f in (0, 1)]; w, h = ims[0].size
        strip = Image.new('RGBA', (w * 2, h))
        for i, im in enumerate(ims): strip.paste(im, (w * i, 0))
        strip.save(os.path.join(OUT, 'png', f'{name}.png')); strips.append(strip)
        colours = sorted({im.getpixel((x, y))[:3] for im in ims for x in range(w) for y in range(h) if im.getpixel((x, y))[3]})
        sign = {c: chr(48 + i) if i < 10 else chr(87 + i) if i < 36 else chr(29 + i) for i, c in enumerate(colours)}
        data[name] = {'use': use, 'w': w, 'h': h, 'ms': 400, 'palette': {sign[c]: '#%02x%02x%02x' % c for c in colours},
                      'frames': [[''.join(sign[im.getpixel((x, y))[:3]] if im.getpixel((x, y))[3] else '.' for x in range(w)) for y in range(h)] for im in ims]}
    json.dump(data, open(os.path.join(OUT, 'sprites.json'), 'w'), indent=1)
    k = 4; rows = [strips[:2], strips[2:5], strips[5:8] + strips[8:]]
    W = max(sum(s.width + 6 for s in r) for r in rows) * k + 24; H = sum(max(s.height for s in r) + 6 for r in rows) * k + 24
    sheet, y = Image.new('RGBA', (W, H), (110, 170, 190, 255)), 24
    for r in rows:
        x, hh = 24, max(s.height for s in r)
        for s in r:
            big = s.resize((s.width * k, s.height * k), Image.NEAREST); sheet.alpha_composite(big, (x, y + (hh - s.height) * k)); x += (s.width + 6) * k
        y += (hh + 6) * k
    sheet.save(os.path.join(OUT, 'sheet.png'))

main()
