"""the wooden sign the question of an arcade lesson stands on, one for each world, in nine pieces (the corners stay as they are, the rest repeats: border-image in
arcade.css), and what it hangs from. Drawn by hand, pixel by pixel. Run in _sprites: python3 make/signs.py"""
from PIL import Image
import random,os
OUT='../assets/arcade/';hexa=lambda c:tuple(int(c[i:i+2],16) for i in(0,2,4))+(255,)
W,H,E=72,54,9          # the whole picture, and how wide a corner is
def sign(name,line,plank,seam,frame,nail,iron,seed):
    rnd=random.Random(seed);grain={r:[(gt,rnd.randrange(0,40),rnd.randrange(6,15)) for gt in(3,5,8)] for r in range(-1,5)};o=Image.new('RGBA',(W,H),(0,0,0,0));p=o.load()
    for y in range(H):
        for x in range(W):
            cut=(x in(0,W-1) and y in(0,H-1))
            if cut:continue
            if x in(0,W-1) or y in(0,H-1):c=line
            else:
                row=(y-E)//12;t=(y-E)%12;base=plank[(row%3+3)%3]
                c=seam if t==11 else base[2] if t==0 else base[1]
                # the grain, long and thin; within the middle, so that it repeats
                if any(t==gt and gx<=(x-E)%54<gx+gl for gt,gx,gl in grain.get(row,())):c=base[0]
            p[x,y]=hexa(c)
    # the frame round it, lit from above
    for x in range(1,W-1):
        for y,c in((1,frame[2]),(2,frame[1]),(3,frame[1]),(4,line),(H-5,line),(H-4,frame[1]),(H-3,frame[1]),(H-2,frame[0])):p[x,y]=hexa(c)
    for y in range(1,H-1):
        for x,c in((1,frame[2]),(2,frame[1]),(3,frame[1]),(4,line),(W-5,line),(W-4,frame[1]),(W-3,frame[1]),(W-2,frame[0])):
            if not(4<y<H-5 and x in(4,W-5)) and x in(4,W-5):continue
            p[x,y]=hexa(c)
    for cx in(0,W-8):          # what holds the corners
        for cy in(0,H-8):
            if iron:
                for y in range(8):
                    for x in range(8):
                        if (x in(0,7) and y in(0,7)):continue
                        p[cx+x,cy+y]=hexa(line if x in(0,7) or y in(0,7) else iron[2] if y==1 else iron[1])
            for x,y,c in((3,3,nail[1]),(4,3,nail[1]),(3,4,nail[1]),(4,4,nail[0])):p[cx+x,cy+y]=hexa(c)
    o.save(OUT+f'sign-{name}.webp',lossless=True,quality=100,method=6);return o
def hung(name,rows,pal):
    o=Image.new('RGBA',(len(rows[0]),len(rows)),(0,0,0,0))
    for y,r in enumerate(rows):
        for x,v in enumerate(r):
            if v!='.':o.putpixel((x,y),hexa(pal[v]))
    o.save(OUT+f'hung-{name}.webp',lossless=True,quality=100,method=6);return o
if __name__=='__main__':
    sign('pirate','24120a',[('6a4024','7c4c2c','8f5b36'),('623a20','734628','85532f'),('704629','81512f','94603a')],'3a2114',('4a2a16','5e381e','7a4c2a'),('965c22','fad268'),None,4)
    sign('medieval','17141c',[('4c3a2c','5a4635','6b5441'),('46352a','534031','634d3b'),('503e2f','5f4a38','705844')],'2c2119',('34303c','4c4858','767286'),('8e8a9c','f2f0f8'),('34303c','5c586a','8e8a9c'),7)
    hung('pirate',['#aab#','#bba#','#baa#','#abb#'],{'#':'2c1a10','a':'d8ac68','b':'a87840'})
    hung('medieval',['.###.','#a.b#','#a.b#','#a.b#','.###.','..#..','..#..'],{'#':'17141c','a':'b4b0c2','b':'6e6a7e'})
