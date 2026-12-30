"""cuts what stands on the pictures in source/scene/sea (made with Retro Diffusion, one sheet for each place) out of them: everything is seen from the water or from the road,
with a straight line at its foot. Used by pirate_places.py. By itself it lays everything side by side on one picture: python3 make/pirate_cut.py out.png"""
from PIL import Image
import sys,os
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from places import tidy
none=(0,0,0,0);cache={}
def sheet(name):
    """a sheet without its background: what hangs together with its edge, in the same colour"""
    if name in cache:return cache[name]
    im=Image.open(f'source/scene/sea/{name}.png').convert('RGBA');p=im.load();W,H=im.size;bg=p[0,0];bare=lambda v:sum(abs(v[i]-bg[i]) for i in range(3))<14
    t=[(x,y) for x in range(W) for y in range(H) if (x in(0,W-1) or y in(0,H-1)) and bare(p[x,y])];seen=set(t)
    while t:
        x,y=t.pop();p[x,y]=none
        for q in((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
            if 0<=q[0]<W and 0<=q[1]<H and q not in seen and bare(p[q]):seen.add(q);t.append(q)
    cache[name]=im;return im
def cut(name,x0,x1,base,holes=(),least=12):
    """from column to column, down to the row `base` where it stands; holes: a point in each gap one can see through"""
    im=sheet(name).crop((x0,0,x1,base)).copy();p=im.load();bg=Image.open(f'source/scene/sea/{name}.png').convert('RGBA').getpixel((0,0))
    if holes:           # every spot of the bare background, but for these boxes, where white is white
        for y in range(im.height):
            for x in range(im.width):
                v=p[x,y]
                if v[3] and sum(abs(v[i]-bg[i]) for i in range(3))<14 and not any(a<=x+x0<c and b<=y<d for a,b,c,d in (holes if holes is not True else ())):p[x,y]=none
    im=tidy(im,least);return im.crop(im.getbbox()[:1]+(im.getbbox()[1],im.getbbox()[2],im.height))
CUTS=dict(fort=('fort-1',0,320,127,True),town=('town-0',0,320,158),light=('light-1',0,146,153),stack=('light-1',164,230,153,True),stack2=('light-1',282,336,153,True),palmisle=('light-1',355,480,153,True),lagoon=('lagoon-0',0,384,143),
    arch=('cliffs-0',0,190,150,True),tower=('cliffs-0',196,302,150,True),stranded=('cliffs-1',345,475,155,True),bank=('isles-0',0,43,71,True),hutisle=('isles-1',78,192,79,True),green=('isles-1',222,288,79,True),crossed=('isles-1',289,381,79,True),grave=('isles-1',390,432,79,True),boatisle=('isles-0',420,512,71,True),
    ruins=('ruins-1',0,320,143,True),treasure=('treasure-0',0,320,126,True),skull=('skull-0',0,320,174,True),needles=('dread-1',0,103,146,True),sinking=('dread-1',98,285,146,True),nest=('dread-1',293,378,146,True),claw=('dread-1',379,470,146,True),
    huts=('village-1',0,226,120,True),lookout=('village-1',226,278,120,True),boats=('village-1',298,502,120,True),harbour=('harbour-0',8,502,147,((14,20,100,140),(321,60,440,147))),
    gate=('temple-0',0,130,123,True),idol=('temple-1',176,250,119,True),pillars=('temple-1',254,378,119,True),steps=('temple-0',352,470,123,True),falls=('jungle-0',0,344,170,((70,50,170,170),)),pillar=('jungle-0',344,480,170,True),
    stern=('shipwreck-1',20,184,132,True),ribs=('shipwreck-1',200,328,132,True),sail=('shipwreck-1',355,468,132,True),galleon=('ships-1',20,143,114,True),black=('ships-1',160,280,114,True),sloop=('ships-1',298,358,114,True),brig=('ships-1',375,495,114,True),
    hanging=('skullland-1',0,104,143,True),bones=('skullland-1',108,196,143,True),crystals=('skullland-1',214,294,143,True),watch=('skullland-1',318,412,143,True),bare=('skullland-1',432,500,143,True))
get=lambda n:cut(*CUTS[n])
if __name__=='__main__':
    L=[(n,get(n)) for n in CUTS];o=Image.new('RGBA',(1500,1300),(90,160,210,255));x=y=h=0
    for n,i in L:
        if x+i.width>1500:x=0;y+=h+4;h=0
        o.alpha_composite(i,(x,y));x+=i.width+8;h=max(h,i.height)
    o.crop((0,0,1500,y+h)).save(sys.argv[1])
