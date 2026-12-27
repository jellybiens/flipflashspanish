"""the eight pictures of the upper body, laid on one place"""
from PIL import Image,ImageDraw
import math,json,sys
W,H=96,104;N=16
WHO=sys.argv[1] if len(sys.argv)>1 else 'man'
sh=Image.open(f'source/walk-{WHO}.png').convert('RGBA')
F=[sh.crop((i*W,0,i*W+W,H)) for i in range(8)]
lum=lambda p:sum(p[:3])
# where the face and chest are in each picture, so that the body can be held still
def match(f):
    best=None
    for dx in range(-5,6):
        for dy in range(-5,6):
            e=0
            for y in range(24,60,2):
                for x in range(42,62,2):
                    a=F[0].getpixel((x,y));b=f.getpixel((min(95,max(0,x+dx)),y+dy));e+=sum(abs(a[c]-b[c]) for c in range(3))
            if best is None or e<best[0]:best=(e,dx,dy)
    return best
M=[match(f) for f in F];print(M)
def is_leg(p):  # browns of trousers and boots
    r,g,b=p[:3];return p[3] and r>g>b and r<160 and r-b>18 and lum(p)<330
def dark(p):return p[3] and max(p[:3])<30
FLOOR=98
def split(f,dx,dy):
    """what is behind the legs, and what is in front of them, with the body on its fixed place"""
    g=Image.new('RGBA',(W,H),(0,0,0,0));g.paste(f,(-dx,-dy))
    return g
G=[split(f,dx,dy) for f,(e,dx,dy) in zip(F,M)]
