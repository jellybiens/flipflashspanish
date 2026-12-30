"""The icons of the things one owns: python3 _sprites/make/icons.py. Writes _sprites/icons/*.png and src/shared/icon-data.js.
Items are 24 x 24, the small ones for the bar 16 x 16. Every picture is drawn here, pixel by pixel; light comes from the top left."""
import base64, io, json, math, os
from PIL import Image

ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
INK = '#2b1a2f'
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5)) + (255,)

class Pic:
    def __init__(s, w, h): s.w, s.h, s.p = w, h, {}
    def dot(s, x, y, c):
        if 0 <= x < s.w and 0 <= y < s.h: s.p[int(x), int(y)] = c
    def row(s, y, x0, x1, c):
        for x in range(x0, x1 + 1): s.dot(x, y, c)
    def rows(s, y, spans, c):
        for i, (a, b) in enumerate(spans): s.row(y + i, a, b, c)
    def dots(s, c, *l):
        for x, y in l: s.dot(x, y, c)
    def art(s, x, y, text, pal):
        for j, line in enumerate(text.strip('\n').split('\n')):
            for i, ch in enumerate(line):
                if ch in pal: s.dot(x + i, y + j, pal[ch])
    def outline(s, c=INK):
        for (x, y) in list(s.p):
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if (x + dx, y + dy) not in s.p: s.dot(x + dx, y + dy, c)
    def image(s):
        im = Image.new('RGBA', (s.w, s.h))
        for (x, y), c in s.p.items(): im.putpixel((x, y), rgb(c))
        return im

def potion():
    p = Pic(24, 24)
    # the glass: a round belly and a neck
    belly = [(9, 14), (7, 16), (6, 17), (5, 18), (4, 19), (4, 19), (4, 19), (4, 19), (4, 19), (5, 18), (6, 17), (8, 15)]
    p.rows(10, belly, '#cfe8f2')
    p.rows(6, [(10, 13)] * 4, '#cfe8f2')
    # what is in it, darker to the right and below
    wet = [(5, 18), (5, 18), (5, 18), (5, 18), (5, 18), (6, 17), (7, 16), (8, 15)]
    p.rows(14, wet, '#d8263c')
    p.rows(15, [(14, 18), (15, 18), (15, 18), (14, 18), (13, 17), (12, 16), (9, 15)], '#a3153a')
    p.row(14, 5, 18, '#ff6a6a'); p.row(14, 5, 8, '#ffa08e')
    p.dots('#ff6a6a', (7, 16), (7, 17), (12, 17), (10, 19), (13, 16)); p.dots('#ffc2b0', (11, 16), (9, 18))
    # shine on the glass
    p.dots('#ffffff', (7, 12), (8, 11), (6, 13), (6, 15), (6, 16), (10, 6), (10, 7), (10, 8)); p.dots('#9cc4d8', (16, 12), (17, 13), (13, 7), (13, 8), (13, 9), (15, 11))
    # the lip and the cork
    p.row(5, 9, 14, '#e9f7fb'); p.row(5, 13, 14, '#9cc4d8')
    p.rows(2, [(10, 13)] * 3, '#b9783f'); p.dots('#e0a562', (10, 2), (11, 2), (10, 3)); p.dots('#8a5228', (13, 3), (13, 4), (12, 4))
    p.outline(); return p

def wand():
    p = Pic(24, 24)
    # the stick, from below left to above right
    for i in range(12):
        x, y = 3 + i, 20 - i
        col = ('#f7c948', '#fff0a8', '#c98a1c') if i in (0, 1, 4) else ('#6a3d8f', '#a06bd0', '#43235f') if i < 11 else ('#f7c948', '#fff0a8', '#c98a1c')
        p.dot(x, y, col[0]); p.dot(x, y - 1, col[1]); p.dot(x + 1, y, col[2]); p.dot(x + 1, y - 1, col[0])
    # the star on its tip
    star = '''
.....a.....
.....a.....
....aba....
....abb....
aaaabbbcccc
.abbbbbbcc.
..abbbbcc..
..abbbbbc..
..abbcbbc..
.abbc.cbbc.
.ac.....cc.
'''
    q = Pic(24, 24); q.art(11, 1, star, {'a': '#fff6c2', 'b': '#ffd23f', 'c': '#e39a1b'})
    p.outline()
    q.outline()
    p.p.update(q.p)
    # sparks round it
    for x, y in ((6, 5), (20, 16)):
        p.dot(x, y, '#ffffff'); p.dots('#8fe3ff', (x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1)); p.dots('#3f9fe0', (x - 2, y), (x + 2, y), (x, y - 2), (x, y + 2))
    p.dots('#ff8fd0', (3, 11), (15, 20)); p.dots('#ffffff', (9, 9))
    return p

def scroll():
    p = Pic(24, 24)
    p.rows(6, [(5, 18)] * 12, '#f3dfae')
    p.rows(6, [(16, 18)] * 12, '#dcbf83'); p.rows(6, [(5, 5)] * 12, '#fff3d0'); p.row(6, 5, 18, '#c9a566'); p.row(17, 5, 18, '#dcbf83')
    # writing
    for y, a, b in ((8, 7, 14), (10, 7, 15), (12, 7, 12), (14, 7, 11)):
        for x in range(a, b + 1):
            if (x * 5 + y) % 7: p.dot(x, y, '#8a6238')
    # a roll above and one below, with their ends
    for y in (2, 18):
        p.rows(y, [(3, 20)] * 4, '#eccf93'); p.row(y, 4, 19, '#fff3d0'); p.row(y + 1, 3, 20, '#f8e6bb'); p.row(y + 3, 4, 19, '#c9a566')
        for x in (2, 21): p.rows(y, [(x, x)] * 4, '#b98a4c')
        p.dots('#7d5429', (2, y + 1), (2, y + 2), (21, y + 1), (21, y + 2))
        p.dots('#c9a566', (4, y + 2), (19, y + 2), (18, y + 2))
    p.outline()
    # the seal, with its ribbon
    p.art(13, 12, '''
.iiii.
irssti
irstti
isttdi
idttdi
.iiii.
.i ii.
''', {'i': INK, 'r': '#ff9a8a', 's': '#e8384a', 't': '#c4213c', 'd': '#8d1533'})
    return p

def hourglass():
    p = Pic(24, 24)
    # the two plates
    for y in (2, 19):
        p.rows(y, [(4, 19)] * 3, '#b87333'); p.row(y, 4, 19, '#e8ad62'); p.row(y + 2, 4, 19, '#7d4a20'); p.dots('#f7c948', (6, y + 1), (17, y + 1))
    glass = [(7, 16), (7, 16), (7, 16), (7, 16), (8, 15), (9, 14), (10, 13), (10, 13), (9, 14), (8, 15), (7, 16), (7, 16), (7, 16), (7, 16)]
    p.rows(5, glass, '#d5edf6')
    # sand: some left above, a thread, a hill below
    p.rows(8, [(8, 15), (9, 14), (10, 13), (11, 12)], '#f2b632'); p.rows(8, [(8, 10), (9, 10), (10, 10)], '#ffdc73')
    p.rows(12, [(11, 11), (11, 11), (11, 12), (10, 13), (9, 14), (8, 15), (7, 16)], '#f2b632'); p.dots('#ffdc73', (11, 14), (10, 15), (9, 16), (8, 17), (10, 16), (9, 17)); p.dots('#c98a1c', (13, 16), (14, 17), (15, 17), (15, 18), (16, 18), (14, 18), (13, 9), (14, 9))
    p.dots('#ffffff', (8, 5), (8, 6), (8, 7), (8, 15), (8, 16)); p.dots('#9cc4d8', (16, 5), (16, 6), (16, 7), (15, 14), (16, 15), (16, 16))
    # posts
    for x in (5, 18): p.rows(5, [(x, x)] * 14, '#b87333')
    p.rows(5, [(5, 5)] * 14, '#d99a52')
    p.outline(); return p

HEART = '''
..ooo...ooo..
.oabboobbbbo.
oabbbbbbbbbco
oabwbbbbbbcco
oabbbbbbbbcco
oabbbbbbbbcdo
.obbbbbbbcdo.
..obbbbbcdo..
...obbbcdo...
....obcdo....
.....odo.....
......o......
'''
def heart(empty=False):
    p = Pic(16, 16)
    pal = {'o': INK, 'a': '#ff8f8a', 'w': '#ffffff', 'b': '#e8313f', 'c': '#bd1c3b', 'd': '#8a1233'}
    if empty: pal = {'o': INK, 'a': '#7f8aa0', 'w': '#9aa6ba', 'b': '#667188', 'c': '#535d74', 'd': '#434c61'}
    p.art(1, 2, HEART, pal)
    return p

def flame():
    p = Pic(16, 16)
    p.art(2, 0, '''
......a.....
.....aa.....
.....abaa...
....abbba.a.
.a..abbbaaa.
.aa.abbbbba.
.abaabcbbba.
aabbbccbbbba
abbbcccbcbba
abbccccccbba
abbcddccccba
abccdddddcba
.abcdwwddbb.
.abbcwwdcba.
..aabccbba..
....aaaa....
''', {'a': '#c42a1e', 'b': '#f0581f', 'c': '#ff9a1f', 'd': '#ffd23f', 'w': '#fff6c2'})
    # its own dark red is the edge: an inked fire looks cold
    return p

def coin():
    p = Pic(16, 16)
    p.art(1, 1, '''
....oooooo....
..oohhhhggoo..
.ohhggggggddo.
.ohggddddggdo.
ohggdhhggdgddo
ohgdhhooggdgdo
ohgdhgooggdgdo
ohgdhgooggdgdo
ohgdhgooggdgdo
oggdhgooggdgdo
oggddggggddgdo
.oggddddddgdo.
.odggggggggdo.
..ooddddddoo..
....oooooo....
''', {'o': '#5a3410', 'h': '#fff0a0', 'g': '#fbc531', 'd': '#cf8a18'})
    return p

def back():
    # plain on purpose: it has to suit every world, on a light button and on a dark one
    p = Pic(16, 16)
    p.art(1, 1, '''
......oo......
.....oao......
....oaao......
...oaaaoooooo.
..oaaaaaaaaaao
.oaaaaaaaaaaao
oaaaaaaaaaaaao
.obaaaaaaaaaao
..obaabbbbbbbo
...obaaoooooo.
....obao......
.....obo......
......oo......
''', {'o': INK, 'a': '#ffffff', 'b': '#b9c4d6'})
    return p

def speaker():
    p = Pic(24, 24)
    p.art(2, 3, '''
.......bb...........
......bab.......g...
.....baab........g..
....baaab....g....g.
bbbbbaaab.....g...g.
bccccaaab..g...g...g
bcaaaaaab...g..g...g
bcaaaaaab...g..g...g
bcaaaaaab...g..g...g
bcaaaaaab...g..g...g
bdaaaaddb..g...g...g
bbbbbaddb.....g...g.
....baddb....g....g.
.....badb........g..
......bdb.......g...
.......bb...........
''', {'a': '#dfe6f2', 'b': '#dfe6f2', 'c': '#ffffff', 'd': '#9aa6bd', 'g': '#fbc531'})
    p.outline(); return p

def turtle():
    p = Pic(24, 24)
    p.art(1, 5, '''
......ssssss..........
....ssSSssdsss........
...sSSsssdsssds...ggg.
..sSsssddddsssds.gGGgg
..sssddsssddssds.gGkgg
.sssdssssssdssdd.ggggg
.ssdsssssssdsddd.gggg.
.dddddddddddddddgggg..
.yyyyyyyyyyyyyyyggg...
gggggggggggggggggg....
..ggg.......ggg.......
..ggG.......ggG.......
..GGG.......GGG.......
''', {'s': '#b9783f', 'S': '#e0a562', 'd': '#7a4a22', 'y': '#f3dfa8', 'g': '#6fbf4f', 'G': '#a7e07c', 'k': INK})
    p.outline(); return p

def stop():
    p = Pic(16, 16)
    p.rows(3, [(3, 12)] * 10, '#ff6a5a'); p.row(3, 3, 12, '#ffa08e'); p.row(12, 3, 12, '#c23a34')
    p.outline(); return p

# the logos of the outfits, and the shirt that opens the wardrobe
def shirt():
    p = Pic(24, 24)
    p.art(0, 2, '''
........................
.....llmm......mmdd.....
....lllmmm....mmmddd....
...llllmmmmmmmmmmdddd...
..lllllmmmmmmmmmmddddd..
.llllllmmmmmmmmmmdddddd.
.lllllmmmmmmmmmmmmddddd.
..lllymmmmmmmmmmmmydddd.
...yy.lmmmmmmmmmmd.yy...
......lmmmmmmmmmmd......
......lmmmmmmmmmmd......
......lmmmmmmmmmmd......
......bbbbbyybbbbb......
......lmmmmyymmmmd......
......lmmmmmmmmmdd......
......lmmmmmmmmmdd......
......lmmmmmmmmmdd......
......yyyyyyyyyyyy......
''', {'l': '#b48ad0', 'm': '#8a58ae', 'd': '#623a86', 'y': '#f0c860', 'b': '#6b3f22'})
    p.outline(); return p

def logo_knight():
    p = Pic(24, 24)
    p.art(-1, 1, '''
....r..............r....
....rr.....r.......rr...
....rrr....rr......rrr..
....p......rrr.....p....
....p......p.......p....
..l.l.d....p.....l.l.d..
..lllmd..l.l.l.d.lllmd..
..lmmmd..lllllld.lmmmd..
..lmmmd..lmmmmmd.lmmmd..
..lmkmdl.lmmkmmdllmkmd..
..lmkmdlllmmkmmdlllmkmd.
..lmmmdmmmmmkmmdmmlmmmd.
..lmmmdmmmmmmmmdmmlmmmd.
..lmmmdmmmmkkmmmmmlmmmd.
..lmmmdmmmkwwkmmmmlmmmd.
..lmmmdmmkwwwwkmmmlmmmd.
..lmmmdmmkwwwwkmmmlmmmd.
..lmmmdmmkwwwwkmmmlmmmd.
..lmmddmmkwwwwkmmdlmmdd.
..ldddddddwwwwddddlddddd
''', {'l': '#e4e8f0', 'm': '#aab2c4', 'd': '#747c94', 'k': '#3a3450', 'w': '#8a5a30', 'r': '#a864d0', 'p': '#d8b060'})
    p.outline(); return p

def logo_pirate():
    p = Pic(24, 24)
    p.art(0, 1, '''
........................
........lllllllm........
......lllllllllmmm......
.....llllllllllmmmm.....
.....llllllllllmmmm.....
.....lkkkllllkkkmmm.....
.....lkkkkllkkkkmmm.....
.....lkkkkllkkkkmmd.....
.....llkkllllkkmmmd.....
......lllllkllmmmd......
.ll....lllkkklmmd....mm.
lllm....llllllmd....lmmm
.lllm...lklklkmd...lmmd.
..mllmm.lklklkmd.mlmmd..
....mlllm......mlmmd....
......mlllmmmlmmmd......
........mlllmmmd........
......llmmdmlllmmd......
....llmmd.....mlllmd....
.lllmmd.........mlllmmd.
lllmd..............mlmmd
.mm.................mmd.
''', {'l': '#fbf4e2', 'm': '#dccfb4', 'd': '#a8977c', 'k': '#33202c'})
    p.outline(); return p

def logo_caveman():
    p = Pic(24, 24)
    # the skull of a T. rex, from the side
    p.art(-1, 2, '''
........llllll..........
.....lllllllllllll......
....lllllllllllllllll...
...lllkkkllllllllllllll.
..lllkkkkklllkklllllkkll
..llmkkkkkllkkkklllllkll
..lmmkkkkmllkkkkmlllllll
..lmmmkkmmmllkkmmmmlllll
..dmmmmmmmmmmmmmmmmmmmmm
..dmmkkmmmmmmmmmmmmmmmm.
..dmmkkkmwmwmwmwmwmwmw..
..dmmkkk.w.w.w.w.w.w.w..
...dmmkk................
...dmmmk..w.w.w.w.w.w...
....dmmmmwmwmwmwmwmwmm..
....ddmmmmmmmmmmmmmmmm..
.....dddmmmmmmmmmmmmd...
........ddddddddddd.....
''', {'l': '#fbf0d2', 'm': '#e0c894', 'd': '#ab8c58', 'k': '#402818', 'w': '#ffffff'})
    p.outline(); return p

def logo_scifi():
    p = Pic(24, 24)
    # a planet with a ring that goes behind it above and before it below, and a star
    ring = {}
    for y in range(24):
        for x in range(24):
            u, v = x - 11, y - 12
            a, b = u * 0.9 + v * -0.42, u * 0.42 + v * 0.9
            d = math.hypot(a / 11, b / 3.6)
            if 0.68 < d < 1.04: ring[x, y] = b
    for (x, y), b in ring.items():
        if b < 0: p.dot(x, y, '#d8741a')
    for y in range(24):
        for x in range(24):
            u, v = x - 11, y - 12
            if u * u + v * v < 50: p.dot(x, y, '#a6f4ff' if u + v < -6.4 else '#1468a8' if u + v > 5 else '#24b4e8')
    for (x, y), b in ring.items():
        if b >= 0: p.dot(x, y, '#ffa53a' if b < 2.4 else '#d8741a')
    p.outline(); p.dots('#fff2a0', (20, 2), (20, 3), (20, 4), (19, 3), (21, 3)); return p

def logo_snow():
    p = Pic(24, 24)
    # a flake: six arms, each with one pair of twigs
    line = lambda x0, y0, x1, y1: p.dots('#4aa8e0', *[(round(x0 + (x1 - x0) * t / 20), round(y0 + (y1 - y0) * t / 20)) for t in range(21)])
    for k in range(6):
        a = math.radians(60 * k - 90); at = lambda r, w=0: (11.5 + r * math.cos(a + w), 11.5 + r * math.sin(a + w))
        line(11.5, 11.5, *at(9.6))
        for w in (0.42, -0.42): line(*at(5.4), *at(9, w))
    p.dots('#bfeaff', (11, 11), (12, 11), (11, 12), (12, 12)); return p

def logo_desert():
    p = Pic(24, 24)
    # the ankh of the shield, in gold, with a blue stone
    p.art(0, 1, """
.........llmm...........
.......llmmmmmm.........
......llmmmmmmmd........
......lmmd..mmmd........
......lmm....mmd........
......lmm....mmd........
......lmmm..mmmd........
.......lmmmmmmd.........
........lmmmmd..........
...ll....lbbm....ld.....
...llmmmmbcbbmmmmmd.....
...lmmmmmbbbemmmmmd.....
...lmmmmmmbemmmmmmd.....
...ld....lmmd....dd.....
.........lmmd...........
.........lmmd...........
.........lmmd...........
.........lmmd...........
.........lmmmd..........
........lmmmmd..........
........ldddddd.........
""", {'l': '#ffe88c', 'm': '#f0b43c', 'd': '#b0701c', 'b': '#2f9ed8', 'c': '#b8f0ff', 'e': '#1c5f94'})
    p.p = {(x + 1, y): c for (x, y), c in p.p.items()}
    p.outline(); return p

def logo_candy():
    p = Pic(24, 24)
    # a lollipop with a swirl, its stick and a bow
    for t in range(0, 40): p.dot(12 + t * .17, 13 + t * .24, '#fff4e0'); p.dot(13 + t * .17, 13 + t * .24, '#e0b89a')
    for y in range(24):
        for x in range(24):
            dx, dy = x + .5 - 10, y + .5 - 9; d = math.hypot(dx, dy)
            if d < 8.2:
                a = (math.degrees(math.atan2(dy, dx)) + d * 34) % 180
                light = '#ff8fc0' if dx + dy < 2 else '#ee5f9e'; pale = '#fffaf4' if dx + dy < 4 else '#ffd3e2'
                p.dot(x, y, light if a < 92 else pale)
    p.dots('#ffffff', (6, 4), (5, 5), (5, 6))
    p.art(12, 15, """
rr..rr
rRrrRr
.rwwr.
rRrrRr
rr..rr
""", {'r': '#d02c58', 'R': '#f06a88', 'w': '#ffd0dc'})
    p.outline(); return p

def logo_mystic():
    p = Pic(24, 24)
    # a crystal held by the twigs of a staff, with leaves
    p.art(0, 1, """
...........v............
..........vcv...........
...bb....vcwvp...bb.....
..bB....vcwvvpp...Bb....
..bB....vcwvvpp...Bb....
..bB....vcvvvpp...Bb....
..bBB...vcvvvpp..BBb....
...bB....vvvpp...Bb.....
...bBB....vpp...BBb.....
....bBB....p...BBb......
.....bBBB.....BBb..gg...
......bbBBBBBBBb.ggGg...
........bbBBBb.ggGGg....
.gg.......BBb.gGGgg.....
.gGgg.....BBbbbgg.......
..gGGgg...BBb...........
...ggGGg..BBb...........
.....gg.bbBBb...........
..........BBb...........
..........BBb...........
..........BBb...........
..........BBb...........
""", {'b': '#6e4026', 'B': '#b87a42', 'v': '#a456e4', 'c': '#d8a0ff', 'w': '#ffffff', 'p': '#6a2ea8', 'g': '#4f8a40', 'G': '#9ccc62'})
    p.outline(); return p

def logo_diver():
    p = Pic(24, 24)
    # the helmet from the front: a round window with bars, bolts and the ring it sits on
    G = ('#ffe08a', '#e8a848', '#b87028', '#7c481c')
    p.rows(0, [(10, 13), (9, 14)], G[1])
    for y in range(24):
        for x in range(24):
            dx, dy = x + .5 - 12, y + .5 - 10.5; d = math.hypot(dx, dy)
            if d < 9: k = (dx + dy) / 6; p.dot(x, y, G[0] if k < -1.1 else G[1] if k < .7 else G[2])
    for x0 in (1, 20): p.rows(8, [(x0, x0 + 2)] * 5, G[1] if x0 == 1 else G[2])
    p.rows(18, [(4, 19), (3, 20), (3, 20), (4, 19)], G[1]); p.row(21, 4, 19, G[2]); p.row(18, 5, 12, G[0])
    p.dots(G[3], (5, 20), (9, 20), (14, 20), (18, 20))
    for y in range(24):
        for x in range(24):
            dx, dy = x + .5 - 12, y + .5 - 10.5; d = math.hypot(dx, dy)
            if d < 6.4: p.dot(x, y, G[3])
            if d < 5.4: p.dot(x, y, '#2f7fae' if dx + dy > -1 else '#5cb8dc')
    p.dots('#e0fbff', (8, 9), (9, 8), (10, 7), (9, 9), (10, 8)); p.row(10, 7, 16, G[2]); p.rows(6, [(12, 12)] * 9, G[2])
    p.outline(); return p

def logo_ki():
    p = Pic(24, 24)
    # a ball of light that flames, as it leaves the hand
    M = ('#ffffff', '#b8f4ff', '#48c8ff', '#1478d8')
    for y in range(24):
        for x in range(24):
            dx, dy = x + .5 - 14.5, y + .5 - 14.5; d = math.hypot(dx, dy); a = math.atan2(dy, dx)
            back = max(0, math.cos(a - math.radians(225))); tongue = back ** 2 * (6.2 + 3 * math.cos((a - math.radians(225)) * 9)); r = 7.2 + tongue
            if d < r: k = d / r * (1 if d > 6 else .92); p.dot(x, y, M[0] if d < 3 else M[1] if d < 4.6 else M[2] if k < .74 else M[3])
    p.outline(); return p

ICONS = {'speaker': speaker(), 'turtle': turtle(), 'stop': stop(), 'back': back(), 'potion': potion(), 'elimination': wand(), 'skip': scroll(), 'time': hourglass(), 'heart': heart(), 'heart-lost': heart(True), 'flame': flame(), 'coin': coin(),
    'clothes': shirt(), 'outfit-knight': logo_knight(), 'outfit-pirate': logo_pirate(), 'outfit-caveman': logo_caveman(), 'outfit-scifi': logo_scifi(), 'outfit-snow': logo_snow(), 'outfit-desert': logo_desert(), 'outfit-candy': logo_candy(), 'outfit-mystic': logo_mystic(), 'outfit-diver': logo_diver(), 'outfit-ki': logo_ki()}

if __name__ == '__main__':
    out = ["// Made by _sprites/make/icons.py: the pictures of the items, the hearts, the flame, the coins, and the buttons to listen.", 'export const CH_ICONS = {']
    for name, pic in ICONS.items():
        im = pic.image(); im.save(os.path.join(ROOT, '_sprites', 'icons', name + '.png'), optimize=True)
        few = io.BytesIO(); im.quantize(255).save(few, 'PNG', optimize=True)
        out.append(f"  {json.dumps(name) if '-' in name else name}: 'data:image/png;base64,{base64.b64encode(few.getvalue()).decode()}',".replace('"', "'"))
    open(os.path.join(ROOT, 'src', 'shared', 'icon-data.js'), 'w').write('\n'.join(out + ['};']) + '\n')
