"""The icon of the app: the parrot in the pirate hat, large. Writes icons/. python3 make/app_icon.py (in _sprites)"""
import json
from pathlib import Path
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent.parent
OUT = HERE.parent / 'icons'
SKY = ['#0e8f8a', '#18aaa0', '#3cc6b4', '#7be0c6']

def parrot():
    d = json.loads((HERE / 'pirates/parrot.json').read_text())
    sheet = Image.open(HERE / 'pirates/parrot.png').convert('RGBA')
    f, c, w, h = d['moves']['sit']['f'][0], d['cols'], d['w'], d['h']
    a = sheet.crop((f % c * w, f // c * h, (f % c + 1) * w, (f // c + 1) * h))
    a = a.crop(a.getbbox())
    # a light edge, so that it stands out on any home screen
    b = Image.new('RGBA', (a.width + 2, a.height + 2))
    mask = a.getchannel('A').point(lambda v: 255 if v > 90 else 0)
    for x, y in ((0, 1), (2, 1), (1, 0), (1, 2)):
        b.paste(Image.new('RGBA', a.size, '#ffffff'), (x, y), mask)
    b.alpha_composite(a, (1, 1))
    return b

def icon(n, x, y):
    """n: how many pixels of the drawing it is wide"""
    im = Image.new('RGBA', (n, n))
    p, colours = im.load(), [tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)) + (255,) for c in SKY]
    for v in range(n):
        for u in range(n):
            at = v / n * len(SKY)
            i = int(at)
            if at - i > 0.72 and (u + v) % 2 == 0:
                i = min(i + 1, len(SKY) - 1)
            p[u, v] = colours[i]
    im.paste(bird, (x, y), bird)
    return im.convert('RGB')

bird = parrot()
def save(im, size, name):
    im.resize((im.width * 16, im.height * 16), Image.NEAREST).resize((size, size), Image.BOX).quantize(128).save(OUT / name, optimize=True)

N, M = 46, 62
big = icon(N, (N - bird.width) // 2, 3)
safe = icon(M, (M - bird.width) // 2 - 2, 11)  # maskable: Android cuts off all that is outside a circle of 80%
if __name__ == '__main__':
    print(bird.size)
    save(big, 512, 'icon-512.png'); save(big, 192, 'icon-192.png'); save(big, 180, 'apple-touch-icon.png'); save(safe, 512, 'icon-maskable-512.png')
