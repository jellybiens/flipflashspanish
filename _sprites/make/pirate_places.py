"""the scenery of the pirate world, by where a lesson is on its map: the beach of the fort, the jetty, the town on the cliff, the lighthouse, the lagoon, the sand islands,
the two cliffs, the wreck, the ruins, the treasure island, the skull fortress and the dark water of the kraken. Everything is seen from the road: the islands stand on the sea at the
height of the eye, with a straight line of water at their foot (pirate_cut.py). Run in _sprites, after scenery.py and before pack.py: python3 make/pirate_places.py"""
from PIL import Image,ImageDraw
import json,math,os,random,shutil,sys,hashlib
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from scenery import *
from scenery import U
from pirate_cut import get
from places import small,tidy,air,key,flip,row,strip,house,stall,cottage,boat,crag,CLIFF,small,fire,fern,rock,stone,torch,dead,flying
OUT='scenery/pirate';MAP='../assets/maps/pirate/'
anim=lambda n:Image.open(f'{MAP}animations/{n}.webp').convert('RGBA')
def double(im):
    """twice as big, with round corners instead of steps (EPX)"""
    W,H=im.size;p=im.load();o=Image.new('RGBA',(W*2,H*2),none);q=o.load();g=lambda x,y:p[x,y] if 0<=x<W and 0<=y<H else none
    for y in range(H):
        for x in range(W):
            e,b,d,f,h=p[x,y],g(x,y-1),g(x-1,y),g(x+1,y),g(x,y+1);s=[e]*4
            if b!=h and d!=f:s=[d if d==b else e,f if b==f else e,d if d==h else e,f if h==f else e]
            q[x*2,y*2],q[x*2+1,y*2],q[x*2,y*2+1],q[x*2+1,y*2+1]=s
    return o
grade=lambda im,f:colours(im.copy(),f)
warm=lambda im:grade(im,lambda v:mix(v,(round(v[0]*.95+26),round(v[1]*.82+6),round(v[2]*.9+18),255),.75) if abs(v[0]-v[1])<26 and v[2]>=v[1]-14 else v)       # our grey rock in the purple of these islands
# ---- the sea, from the horizon to the shore
def sea(far=(),W=640,H=100,up=26,C=('e4f6f6','9ad8ea','74c0e4','52a0dc','3a82d0','2a66c0','1f53b4','1a47ab'),glint='8ccbf4',seed=2):
    o=Image.new('RGBA',(W,H+up),none);p=o.load();r=random.Random(seed);S=[hx(c) for c in C];at=[0,1,5,11,19,29,41,55]
    for y in range(H):
        n=max(i for i in range(8) if at[i]<=y)
        for x in range(W):
            m=n+1 if n<7 and n>0 and y>=at[n+1]-2 and (x+y)%2 else n;p[x,y+up]=S[m]
    for _ in range(150):
        y=int(3+(H-4)*r.random()**1.5);w=2+y//9+r.randint(0,3);x=r.randrange(W);c=hx(glint) if y<40 else mix(S[7],hx(glint),.45)
        for i in range(w):p[(x+i)%W,y+up]=c
        if w>7:p[(x+w)%W,y+up-1]=c
    for t,x in far:put(o,t,x,up+2-t.height)
    return o
SEAY=73         # the horizon
def near(C=('2a6cc8','3f92dc','62bfe8','9be4ee','effcff'),W=560,H=44,seed=4,things=()):
    """the shallow water before the shore, in long bands with foam"""
    o=Image.new('RGBA',(W,H+40),none);r=random.Random(seed);S=[hx(c) for c in C];p=o.load();w=lambda x,k,a,s:a*math.sin(x/W*math.tau*k+s)
    for t,x,d in things:
        put(o,t,x,46+d-t.height)
        for i in range(-4,t.width+4):
            if (i*3)%7<5:p[(x+i)%W,46+d]=S[4];p[(x+i)%W,46+d-1]=S[3] if i%4 and not p[(x+i)%W,46+d-1][3] else p[(x+i)%W,46+d-1]
    for x in range(W):
        e=[40+w(x,3,1.6,0)+w(x,7,1,1),49+w(x,4,1.8,2)+w(x,9,.8,0),58+w(x,3,2,4)+w(x,8,1,2)]
        for y in range(round(e[0]),H+40):
            if p[x,y][3] and y<e[1]:continue
            n=sum(y>=round(k) for k in e)-1;f=[y==round(k) for k in e];p[x,y]=S[3 if n<2 else 4] if any(f) and (x*7//5+y)%9<6 else S[n]
    for _ in range(46):
        x,y,l=r.randrange(W),r.randrange(44,H+38),r.randint(4,16);c=S[3 if y>56 else 2]
        for i in range(l):
            if p[(x+i)%W,y] in S[:3]:p[(x+i)%W,y]=c
    return o
NEARY=121-78*U
# ---- the shore: sand in soft waves, or grass
SAND=[hx(k) for k in('a8743c','e2b268','f0cc84','fbe3a8')];LIME=[hx(k) for k in('27502c','47822f','6ba636','a4c93e')]
def dune(o,top,C,seed):
    r=random.Random(seed);W=o.width;p=o.load()
    for x in range(W):
        y0=top(x);b=5+2*math.sin(x/W*math.tau*4+1);c=11+3*math.sin(x/W*math.tau*3+2)
        for y in range(y0,o.height):e=y-y0;p[x,y]=C[0] if e==0 else C[3] if e<b else C[2] if e<c else C[1]
    for _ in range(W//9):
        x,y,l=r.randrange(W),r.randrange(o.height),r.randint(2,9)
        if y>top(x)+3 and y<o.height:
            for i in range(l):
                if p[(x+i)%W,y] in C[1:]:p[(x+i)%W,y]=C[max(1,C.index(p[(x+i)%W,y])-1)]
    return o
LOW=8        # the sea comes close to the road: whoever is beaten leaps into it
def shore(H,top0,items,C=SAND,seed=3,wave=3,W=1184):
    items=[(t,round(x*W/760),*d) for t,x,*d in items]        # with open sea in between, for who leaps into it
    top0+=5 if C is LIME else LOW;wave=min(wave,2.4);o=Image.new('RGBA',(W,H),none);top=lambda x:round(top0+wave*math.sin(x/W*math.tau*2)+wave*.6*math.sin(x/W*math.tau*5))
    for t,x,*d in items:put(o,t,x,top((x+t.width//2)%W)-t.height+(d[0] if d else 3))
    return dune(o,top,C,seed) if C is not LIME else bank(o,top,C,seed)
DARK=[hx(k) for k in('17141f','3a3644','4a4656','615c6e')]
FOREST=lambda H:24+(132-H)*U
# ---- the ground
def ground2(grass,sand):
    """our road: other blades, other sand"""
    g=ground();p=g.load();G={}
    for y in range(g.height):
        for x in range(g.width):
            v=p[x,y]
            if v[3]:
                if v[1]>v[0]+12 and v[1]>v[2]:p[x,y]=grass(v,x,y)
                elif v[0]>v[2]+18:p[x,y]=sand(v,y)
    return g
def beach():
    g=ground2(lambda v,x,y:none if y<8 else SAND[0] if y==8 else SAND[3],lambda v,y:mix(v,hx('ffd98c'),.5 if y<42 else .16));p=g.load()
    for x in range(g.width):
        y0=9+round(1.2*math.sin(x/320*math.tau*3)+.8*math.sin(x/320*math.tau*7))
        for y in range(0,22):p[x,y]=none if y<y0 else SAND[0] if y==y0 else SAND[3] if y<y0+7 else SAND[2] if y<y0+9+x%3//2 else p[x,y] if p[x,y][3] and p[x,y][0]>p[x,y][1]+8 else SAND[2]
    return g
WOOD=[hx(k) for k in('20120e','5a361e','6c4428','7c5030','8c5c36','9a683f','a8744a','bd8a5a')]
def planks(W=320,H=82,top=9):
    """the jetty: boards seen a little from above, the beam at its edge, and the posts that go down into the water"""
    o=Image.new('RGBA',(W,H),none);p=o.load();r=random.Random(3);rows=[0,6,14,24,34];S=[hx(k) for k in('1a47ab','163c94','12327e','0f2a6c')]
    for y in range(top,H):
        t=y-top
        for x in range(W):
            if t<34:
                k=max(i for i in range(4) if rows[i]<=t);seam=(x+k*37)%80==0;p[x,y]=WOOD[0] if t==0 or t==rows[k] and k else WOOD[1] if seam else WOOD[7] if t==1 else WOOD[6-k] if r.random()>.05 else WOOD[5-k]
                if (x+k*37)%80 in(3,77) and t==rows[k]+3:p[x,y]=WOOD[0]
            elif t<43:p[x,y]=WOOD[0] if t in(34,42) else WOOD[4] if t<37 else WOOD[2]
            else:p[x,y]=S[0] if t<50 else S[1] if t<60 else S[2]
    for x0 in(20,180):
        for y in range(top+43,H):
            for x in range(18):p[x0+x,y]=WOOD[0] if x in(0,17) else mix(WOOD[4 if x<6 else 3 if x<12 else 2],S[1],min(.8,max(0,(y-top-46)/30)))
        for x in range(-6,24):
            if (x*5)%7<5:p[(x0+x)%W,top+51]=hx('bfe6f6')
    for x in range(W):
        if p[x,top+43]!=WOOD[0]:p[x,top+43]=mix(S[3],hx('000000'),.3);p[x,top+44]=S[3]
    return o
def under():
    """the water under the jetty, where the words lie"""
    W,H=192,96;o=Image.new('RGBA',(W,H),hx('12327e'));p=o.load();r=random.Random(8)
    for _ in range(46):
        x,y,w=r.randrange(W),r.randrange(H),r.randint(4,15);c=hx(r.choice(('0f2a6c','0f2a6c','1a429a','2355b4')))
        for i in range(w):p[(x+i)%W,y]=c
        if w>10:
            for i in range(3,w-3):p[(x+i)%W,(y+1)%H]=c
    return o
# ---- things near by, drawn here
INK=hx('10181c')
W3=[hx(c) for c in('24140e','5a361e','7c5030','a06c42','c08c58')]
def column(h=70,broken=False):
    im=Image.new('RGBA',(30,h),none);d=ImageDraw.Draw(im);k,a,b,c,e=[hx(x) for x in('2a2430','9a8468','cdb48c','ecd8ae','fbefd0')]
    d.rectangle((6,6,23,h-7),fill=k);d.rectangle((7,6,22,h-7),fill=b);d.rectangle((7,6,10,h-7),fill=e);d.rectangle((19,6,22,h-7),fill=a)
    for x in(12,16):d.line((x,8,x,h-9),fill=a)
    for y in range(24,h-10,19):d.line((7,y,22,y),fill=a)
    for y in(0,h-8):d.rectangle((1,y,28,y+7),fill=k);d.rectangle((2,y+1,27,y+6),fill=c);d.line((2,y+1,27,y+1),fill=e);d.line((2,y+6,27,y+6),fill=a)
    p=im.load()
    if broken:
        for x in range(30):
            for y in range(0,12+(x*7)%5+x//4):p[x,y]=none
            y=12+(x*7)%5+x//4
            if p[x,y][3]:p[x,y]=k
    for x,l in((8,16),(9,22),(14,10),(21,14),(25,7)):      # what grows on it
        y0=next((y for y in range(h) if p[x,y][3]),0)
        for y in range(y0,min(h,y0+l)):p[x,y]=LIME[2 if (x+y)%3 else 1]
    return im
def arch():
    a=column(76);im=Image.new('RGBA',(92,92),none);im.alpha_composite(a,(4,16));im.alpha_composite(a,(58,16));d=ImageDraw.Draw(im);k,s,b,c,e=[hx(x) for x in('2a2430','9a8468','cdb48c','ecd8ae','fbefd0')]
    d.rectangle((0,4,91,18),fill=k);d.rectangle((1,5,90,17),fill=b);d.rectangle((1,5,90,8),fill=e);d.rectangle((1,14,90,17),fill=s)
    for x in range(12,90,20):d.line((x,9,x,13),fill=s)
    p=im.load()
    for x in range(0,92):
        l=[0,3,8,2,0,5,11,4,1,0,2,6][x%12]+(x//17)%3
        for y in range(4,5+l):p[x,y]=LIME[2 if (x+y)%3 else 1]
        if l>1:p[x,3]=LIME[0]
    return im
def skullpost():
    im=Image.new('RGBA',(24,58),none);d=ImageDraw.Draw(im);d.rectangle((9,18,14,57),fill=INK);d.rectangle((10,18,13,57),fill=W3[1]);d.line((10,18,10,57),fill=W3[3]);k,b,s=hx('17141f'),hx('e6dcc0'),hx('a89c84')
    d.ellipse((1,0,22,18),fill=k);d.rectangle((6,14,17,23),fill=k);d.ellipse((2,1,21,17),fill=b);d.rectangle((7,14,16,22),fill=b);d.chord((2,1,21,17),-60,80,fill=s);d.ellipse((5,7,10,13),fill=k);d.ellipse((13,7,18,13),fill=k);d.rectangle((11,13,12,15),fill=k)
    for x in(8,11,14):d.line((x,18,x,22),fill=k)
    d.point([(7,10),(15,10)],fill=hx('c840ff'));return im
def coins():
    im=Image.new('RGBA',(54,24),none);d=ImageDraw.Draw(im);r=random.Random(2);k=hx('5a2e0c')
    P=sorted([(r.gauss(27,11),21-abs(r.gauss(0,1))*0-max(0,14-abs(i-13))*r.random()) for i in range(34)],key=lambda q:q[1])
    P=[(max(5,min(48,x)),max(5,20-(1-abs(x-27)/27)*14*r.random())) for x,_ in P];P.sort(key=lambda q:q[1])
    for x,y in P:d.ellipse((x-5,y-3,x+5,y+3),fill=k);d.ellipse((x-4,y-2,x+4,y+2),fill=hx('f0a828'));d.line((x-3,y-1,x+1,y-1),fill=hx('ffe27a'))
    d.ellipse((24,2,31,9),fill=hx('5a0c20'));d.ellipse((25,3,30,8),fill=hx('e8284c'));d.point((26,4),fill=hx('ffc0c8'));return im
def wreck():
    """half a ship's hull in the sand, its ribs in the air"""
    im=Image.new('RGBA',(190,120),none);d=ImageDraw.Draw(im);p=im.load();r=random.Random(5)
    d.line((118,112,132,6),fill=W3[0],width=9);d.line((118,112,132,6),fill=W3[2],width=6);d.line((116,112,130,6),fill=W3[3],width=2);d.line((104,34,158,46),fill=W3[0],width=7);d.line((104,34,158,46),fill=W3[2],width=4)
    d.polygon([(108,40),(154,50),(150,74),(143,66),(137,82),(128,70),(120,84),(112,72)],fill=W3[0]);d.polygon([(110,42),(152,51),(149,70),(143,63),(137,78),(128,67),(120,80),(113,70)],fill=hx('cfc4a4'));d.polygon([(110,42),(128,46),(126,66),(120,80),(113,70)],fill=hx('e8dfc4'))
    for x in(130,146,160,172):             # ribs
        P=[(x,118),(x+7,92),(x+6,72-(x-130)//5+(x%3)*4),(x+1,58-(x-130)//9+(x%3)*4)];d.line(P,fill=W3[0],width=8);d.line(P,fill=W3[2],width=5);d.line([(a-1,b) for a,b in P],fill=W3[3],width=1)
    top=lambda x:round(40+30*(x/140)**.8 if x<120 else 70+(x-120)*.8)+[0,2,1,4,0,3][x//5%6]*(x>90)
    for x in range(4,152):
        l=4+((118-0)-0)*0
        for y in range(top(x),119):
            if x<4+(y-40)*.32:continue
            b=(y+round(8*math.sin(x/90)))//9;e=(y+round(8*math.sin(x/90)))%9;hole=((x-84)/15)**2+((y-92)/12)**2+.25*math.sin(x*1.3)+.2*math.sin(y*1.7)<1
            if x>146-(b*13)%19:continue
            p[x,y]=none if False else W3[0] if y-top(x)<1 or e==0 or (x+b*31)%46==0 else hx('140c0c') if hole else W3[4] if e==1 and x<70 else W3[3] if (e<5 and x<96) else W3[2] if x<120 else W3[1]
    for y in range(40,119):
        x=round(4+(y-40)*.32);[im.putpixel((x+i,y),W3[0] if i in(0,5) else W3[3]) for i in range(6)]
    return tidy(im,10)
sun=lambda im:colours(im.copy(),lambda v:tuple(min(255,round(c*1.16+4)) for c in v[:3])+(255,) if v[1]>v[0]+8 else v)
def lift(name):
    """a picture off its pink, and only that: the flowers and the shell stay red"""
    im=Image.open(f'source/scene/{name}.png').convert('RGBA');p=im.load();bg=p[0,0]
    for y in range(im.height):
        for x in range(im.width):
            v=p[x,y]
            if sum(abs(v[i]-bg[i]) for i in range(3))<70:p[x,y]=none
    return im
tall,low,pair,banana,hibiscus=[sun(t) for t in things(lift('palms'),0,144)]
barrel,crates,post,anchor,shell,skiff,drift,boulder,reed,board=things(lift('jetty'),0,72)
for t in(anchor,board):        # without the sand they came in
    p=t.load()
    for y in range(t.height-6,t.height):
        for x in range(t.width):
            if p[x,y][0]>p[x,y][2]+38 and (t is anchor or p[x,y][1]>130):p[x,y]=none
def nopink(t):
    p=t.load()
    for y in range(t.height):
        for x in range(t.width):
            v=p[x,y]
            if v[3] and v[0]>v[1]+38 and v[2]>v[1]+22:p[x,y]=none
    return tidy(t,5)
tall,low,pair,banana=[nopink(t) for t in(tall,low,pair,banana)];post,reed,board,anchor,skiff,drift=[nopink(t) for t in(post,reed,board,anchor,skiff,drift)];reed=colours(reed,lambda v:mix(v,hx('b9b24a'),.38) if sum(v[:3])>150 else mix(v,hx('3a4420'),.4))
anchor,board,shell=[tidy(t.crop(t.getbbox()),6) for t in(anchor,board,shell)]
rocks=Image.new('RGBA',(72,44),none);put(rocks,flip(small(boulder,1.25)),26,44-round(boulder.height*1.25));put(rocks,boulder,0,44-boulder.height)
# ---- the places
P={};SP={};SKY={}
def add(place,layer,im,y=None,speed=None):P.setdefault(place,{})[layer]=(im,y,speed,[])
def live(place,layer,name,frames,ms,at):
    SP[name]=(row(frames),len(frames));P[place][layer][3].append(dict(id=name,n=len(frames),ms=ms,x=at[0],y=at[1]))
def frames(name,w,h,n=None,every=1):
    im=anim(name);c=im.width//w;n=n or c*(im.height//h);return [im.crop((i%c*w,i//c*h,i%c*w+w,i//c*h+h)) for i in range(0,n,every)]
HILL,HAZE=140,lambda v:mix(v,hx('b4dcf0'),.13)
haze=lambda im:colours(im.copy(),HAZE)
def ghosts(im,f):        # what shines through keeps doing so
    p=im.load()
    for y in range(im.height):
        for x in range(im.width):
            if p[x,y][3]:p[x,y]=f(p[x,y])[:3]+(p[x,y][3],)
    return im
def taper(im,n=46):
    """an island that the picture cuts off slopes down into the sea at both ends"""
    p=im.load();W,H=im.size
    for x in list(range(n))+list(range(W-n,W)):
        u=min(x,W-1-x)/n;top=round((H-4)*(1-u**.62*(1+.06*math.sin(x*.9))));e=True
        for y in range(0,max(0,top)):p[x,y]=none
        for y in range(max(0,top),H):
            if p[x,y][3]:
                if e:p[x,y]=hx('1c2c2c')
                e=False
    return im
WET=14
def far(place,items,W=1000,tint=HAZE,H=HILL,speed=.16,foam=('e4f6f6','9ad8ea'),water='3a82d0',dn=8):
    """what stands in the sea, on the line of its water. items: (picture, x, how far below the usual line, how big)"""
    o=Image.new('RGBA',(W,H+WET),none);p=o.load();S=[hx(c) for c in foam];sea_=hx(water)
    for t,x,d,*k in items:
        t=small(t,k[0]) if k else t;t=colours(t.copy(),tint);foot=H-WET+d;put(o,t,x,foot-t.height);q=t.load();h=t.height
        for i in range(t.width):            # its picture in the water, broken by the waves, and the foam at its foot
            if not any(q[i,h-1-j][3] for j in range(3)):continue
            X=(x+i)%W
            for j in range(9):
                y=foot+1+j
                v=q[i,max(0,h-2-j*2)]
                if y<H+WET and v[3] and (i*3+j*7)%11>j and (j+i//9)%4:p[X,y]=mix(v,sea_,.62)
            p[X,foot]=S[0] if (i*5+x)%13<9 else S[1]
            if (i*7+x)%17<5 and foot+1<H+WET:p[X,foot+1]=S[1]
        for i in(-4,-3,-2,t.width+1,t.width+2,t.width+3):p[(x+i)%W,foot]=S[1]
    add(place,'hills',o,SEAY+dn*U-(H-WET)*U,speed)
T={}
def big(n,k=1):
    if (n,k) not in T:T[n,k]=small(get(n),k) if k!=1 else get(n)
    return T[n,k]
SIDEY=120-62*U
def side(items,W=1040,H=70,ground=8):
    o=Image.new('RGBA',(W,H),none)
    for t,x,*d in items:put(o,t,x,H-ground-t.height+(d[0] if d else 0))
    return o
tiny=lambda n,k,t=.4:air(big(n,k),'a8d4ea',t)
# ---- the ship: most lessons of this world lie in the open sea, so one is on board there, and the islands go by behind
WALLH=26        # the bulwark, from the deck up
def hull(p,W,y0,y1,at=0):
    """the boards of her side, under the deck; at: how far down the first row is"""
    H4=[hx(k) for k in('180d0c','3a2218','462a1c','523322','5e3b28')]
    for y in range(y0,y1):
        t=y-y0+at;k=t//12;e=t%12
        for x in range(W):
            seam=(x+k*53)%96;p[x,y]=H4[0] if e==0 or seam==0 else H4[4] if e==1 else H4[3-k%2] if (x*7+y*13+k)%29 else H4[1]
            if e==6 and seam in(5,91):p[x,y]=H4[0]
def deck(W=384,H=82,top=9):
    o=planks(320,H,top).crop((0,0,320,top+43));q=Image.new('RGBA',(W,H),none)
    for x in range(0,W,80):q.paste(o.crop((60,0,140,top+43)),(x,0))        # its seams come round every 80
    hull(q.load(),W,top+43,H);return q
def hold():
    o=Image.new('RGBA',(192,96),hx('3a2218'));hull(o.load(),192,0,96);return o
def bulwark(W=1040,H=70):
    """the wall of the ship at the edge of the deck, with its rail, its ribs and two gun ports"""
    o=Image.new('RGBA',(W,H),none);p=o.load();foot=H-8-8;top=foot-WALLH        # the deck begins 8 above the feet of what stands there
    for y in range(top,H-6):
        t=y-top
        for x in range(W):
            rib=x%65
            p[x,y]=WOOD[0] if t in(0,6) or t==WALLH else WOOD[7] if t<3 else WOOD[5] if t<6 else WOOD[2] if t>WALLH else WOOD[0] if rib in(0,9) else WOOD[5] if rib in(1,2) else WOOD[3] if rib<9 else WOOD[0] if (t-6)%7==0 else WOOD[4] if (t-6)%7==1 else WOOD[3] if (x*5+t*11)%31 else WOOD[2]
    return o
def rope(p,W,x0,y0,x1,y1,w=2):
    n=max(abs(x1-x0),abs(y1-y0));C=[hx(k) for k in('2c1a10','8a6238','b98a52')]
    for i in range(n+1):
        u=i/n;x=round(x0+(x1-x0)*u);y=round(y0+(y1-y0)*u)
        for a in range(w+2):
            for b in range(2 if abs(y1-y0)<abs(x1-x0) else 1):
                X,Y=((x+a-1)%W,y+b) if abs(y1-y0)>=abs(x1-x0) else (x%W,y+a-1)
                if 0<=Y<RIG:p[X,Y]=C[0] if a in(0,w+1) else C[2] if (i//2)%3 else C[1]
RIG=372         # up to where no phone sees any further
def rigging(W=780):
    """two masts behind the rail. Each has a top, a platform with a rim, where the rope ladders from both rails are tied, a yard with its sail rolled up, and the ropes that hold it"""
    o=Image.new('RGBA',(W,RIG),none);p=o.load();T=[hx(k) for k in('20120e','4a2b1a','6c4428','8c5c36','a8744a','c08a5a')]
    SAIL=[hx(k) for k in('5a4a3c','a89878','d4c6a0','ece2c4','fbf5e0')]
    def pole(x,w,y0,y1):
        for y in range(max(0,y0),min(RIG,y1)):
            for i in range(-1,w+1):p[(x+i)%W,y]=T[0] if i in(-1,w) else T[5 if i<w*.22 else 4 if i<w*.45 else 3 if i<w*.7 else 2 if i<w*.88 else 1] if (y*7+i*3)%41 else T[2]
    def band(x,w,y):
        for i in range(-2,w+2):
            for k in range(5):p[(x+i)%W,y+k]=T[0] if k in(0,4) or i in(-2,w+1) else hx('d8b878') if k==1 else hx('9a7440')
    for m,top,up,half in((210,216,310,92),(596,190,286,74)):        # where, how high its top is, its yard, and how far that reaches
        Y=RIG-top;c=m+7
        for s in(-1,1):         # the ladder: its ropes run from the rail together to the top
            foot=[c+s*(38+k*17) for k in range(4)];head=[c+s*(13+k*4) for k in range(4)];at=lambda k,y:round(head[k]+(foot[k]-head[k])*(y-Y)/(RIG-Y))
            for y in range(RIG-13,Y+8,-12):rope(p,W,min(at(0,y),at(3,y)),y,max(at(0,y),at(3,y)),y,1)
            for a,b in zip(foot,head):
                rope(p,W,a,RIG,b,Y)
                for y in range(RIG-9,RIG):      # the block it is made fast with
                    for i in range(-3,4):p[(a+i)%W,y]=T[0] if abs(i)==3 or y in(RIG-9,RIG-1) else T[3]
        pole(m,14,Y-6,RIG);pole(m+2,10,-1,Y)
        for y in(RIG-30,RIG-96,Y+22):band(m,14,y)
        for y in range(Y-2,Y+9):        # the platform, seen a little from below
            t=y-Y+2;w=31-max(0,t-4)*2
            for x in range(c-w,c+w):p[x%W,y]=T[0] if t in(0,10) or x in(c-w,c+w-1) else T[5] if t==1 else T[4] if t<4 else T[2] if (x-c)%9 else T[1]
        for x in range(c-29,c+29):      # its rim
            for y in(Y-15,Y-14,Y-13):p[x%W,y]=T[0] if y!=Y-14 else T[4]
        for x in(c-29,c-15,c+13,c+27):
            for y in range(Y-13,Y-2):
                for i in range(3):p[(x+i)%W,y]=T[0] if i!=1 else T[4]
        y=RIG-up                        # the yard and the sail on it
        for s in(-1,1):rope(p,W,c+s*(half-6),y,c+s*5,max(0,y-62),1);rope(p,W,c+s*(half-14),y+4,c+s*27,Y-14,1)
        for x in range(c-half,c+half):
            e=abs(x-c)/half;h=round(3+3*(1-e))
            for k in range(-h,h+1):p[x%W,y+k]=T[0] if abs(k)==h else T[5 if k<-h//2 else 3 if k<h//2 else 2]
            if e>.93:continue
            b=round((9+3*math.sin(x/9.5)+1.5*math.sin(x/4.1))*(1-e**4)+2)
            for k in range(b+1):
                v=p[x%W,y+h-1+k];p[x%W,y+h-1+k]=SAIL[0] if k==b else SAIL[4 if k<b*.3 else 3 if k<b*.55 else 2 if k<b*.8 else 1]
            if (x-c)%23 in(0,1,2,3):
                for k in range(-h-1,b+h+1):
                    if 0<=y+k<RIG:p[x%W,y+k]=T[0] if (x-c)%23 in(0,3) else hx('b98a52') if k%3 else hx('8a6238')
        band(m+2,10,y-2)
    for x in(20,400,728):        # a lantern on a short post
        for y in range(RIG-26,RIG):
            for i in range(4):p[x+i,y]=WOOD[0] if i in(0,3) else WOOD[5]
        for i in range(-4,8):
            for y in range(RIG-44,RIG-26):
                e=i in(-4,7) or y in(RIG-44,RIG-27) or y==RIG-41;p[x+i,y]=INK if e else hx('fff2b0') if abs(i-1.5)<2 and y>RIG-38 else hx('f2b83c')
        for i in range(-2,6):p[x+i,RIG-45]=INK
        for i in range(0,4):p[x+i,RIG-46]=INK
    return o
RIGY=120-(8+WALLH-5)*U-RIG*U        # its ropes end behind the rail
def aboard(items,W=1040,f=lambda t:t,lights=()):
    """what stands on the deck, before the bulwark"""
    o=Image.new('RGBA',(W,90),none);o.alpha_composite(f(bulwark(W)),(0,20))
    for t,x,*d in items:put(o,f(t),x,82-t.height+(d[0] if d else 0))
    for x in lights:put(o,torch,x,82-torch.height)
    return o
# everywhere, unless a place has its own
add('pirate','peaks',sea([(tiny('green',.5),40),(tiny('black',.3,.3),150),(tiny('stack',.4,.5),260),(tiny('town',.2,.5),360),(tiny('galleon',.28,.35),470),(tiny('crossed',.5),560)]),SEAY-26*U,.05)
far('pirate',[(big('hutisle'),60,0),(big('galleon',.75),260,2),(big('green'),470,-1),(big('stack',.8),620,0),(big('bank'),780,1)])
add('ship','forest',rigging(),RIGY,1);add('ship','road',deck(),120-17*U);add('ship','soil',hold())
add('ship','roadside',aboard([(barrel,24),(crates,96),(barrel,330),(barrel,362),(anchor,470,2),(crates,620),(barrel,800),(drift,930)]),120-82*U)
add('pirate','wood',near(things=[(big('stack2',.7),330,6)]),NEARY,.4)
# the beach under the fort, and its village
far('beach',[(big('fort',.72),50,1),(big('sloop'),310,3),(big('stack2',.8),440,-1),(big('black',.7),560,2),(big('crossed'),780,0)])
for k in('beach','wreck','treasure','lagoon','cliffs','ruins'):add(k,'road',beach());add(k,'soil',soil())
add('beach','roadside',side([(shell,30),(reed,120),(drift,220),(boulder,330),(skiff,430),(reed,540),(barrel,640),(shell,740),(anchor,820),(reed,900),(drift,970)]),SIDEY)
HUTS=nopink(big('huts').copy())
add('beach','forest',shore(160,140,[(flip(tall),4),(HUTS,86,5),(hibiscus,322),(big('lookout'),392,4),(pair,462),(big('boats'),548,6)]),FOREST(160))
# the jetty: planks over the water, the red roofs of the town behind it
add('jetty','road',planks(),120-(9+8)*U);add('jetty','soil',under())
far('jetty',[(big('brig',.8),30,2),(big('fort',.72),200,0),(big('palmisle',.7),470,1),(big('galleon',.8),640,3),(big('stack'),840,0)])
def quay(H=177):
    """the harbour wall with its houses, seen over the water"""
    W=760;o=Image.new('RGBA',(W,H),none);p=o.load();top=136
    for t,x in((big('harbour'),4),(crates,506),(tall,560),(stall,612),(low,690),(barrel,712)):put(o,t,x,top-t.height+2)
    k=[hx(c) for c in('2a2430','6c5a50','94806c','b8a488')];r=random.Random(5)
    for x in range(W):
        for y in range(top,H):
            b=(y-top-4)//9;e=(y-top-4)%9;p[x,y]=k[0] if y==top or y==top+4 else k[3] if y<top+4 else k[0] if e==8 or (x+b*11)%23==0 else k[2] if e<3 else k[1]
        if H-18+round(1.4*math.sin(x/760*math.tau*9))<=H:
            for y in range(H-18+round(1.4*math.sin(x/760*math.tau*9)),H):p[x,y]=hx('9be4ee') if (x*3)%11<6 and y<H-14 else hx('2f78c4')
    return o
add('jetty','forest',quay(),114-177*U,.6)
add('jetty','roadside',side([(post,20),(barrel,120),(barrel,152),(crates,250),(post,380),(anchor,470),(board,560),(post,700),(crates,790),(barrel,850),(post,950)],ground=8),SIDEY)
# the town on its cliff
far('town',[(big('town',.74),40,1),(big('brig',.8),250,3),(big('light',.7),420,0),(big('sloop'),560,2),(big('green'),680,-1),(big('galleon',.8),810,3)])
# the lighthouse, with its lamp
far('lighthouse',[(big('light',.86),50,1),(big('stack'),210,-1),(big('hutisle'),330,1),(big('sloop'),500,3),(big('stack2'),620,0),(big('black',.8),760,3)])
def lamp(n):        # it turns: the light in the glass grows and goes, and at its brightest it flashes
    o=Image.new('RGBA',(60,24),none);p=o.load();g=(0,1,2,3,2,1,0,0)[n]
    for y in range(24):
        for x in range(60):
            u,v=abs(x-30),abs(y-12)
            if g and u<=2+g*2 and v<=3 and u+v<=3+g*2:p[x,y]=hx('fff8d8') if u+v<g*2 else hx('ffdf7a')
            elif g==3 and (v==0 and u<20 or u==0 and v<11):p[x,y]=hx('ffe99a')
    return o
_l=big('light',.86);_t=next(y for y in range(_l.height) if any(_l.getpixel((x,y))[3] for x in range(_l.width)))
live('lighthouse','hills','p-lamp',[lamp(n) for n in range(8)],240,(50+round(37*.86)-30,HILL-WET+1-_l.height+_t+round(17*.86)-12))
# the lagoon with its waterfall
G=lambda H,items,seed=3:shore(H,H-20,items,LIME,seed)
grass=lambda:ground2(lambda v,x,y:mix(v,hx('a4c93e') if v[1]>120 else hx('47822f'),.6),lambda v,y:mix(v,hx('c98a4a'),.18))
far('lagoon',[(taper(big('lagoon',.8).copy()),330,1),(big('bank'),20,3),(big('crossed'),120,0),(big('sloop'),240,2),(big('palmisle',.7),790,1),(big('green'),900,0)])
wf=big('falls')
add('lagoon','forest',G(214,[(wf,24,22),(banana,372),(pair,440),(hibiscus,540),(tall,600),(low,690)]),FOREST(214))
def pour(n,N=6):
    o=Image.new('RGBA',(60,wf.height),none);p=o.load();c=wf.load();r=random.Random(4);X=90;T,B=62,wf.height-14;h=B-T
    for _ in range(54):
        x,j,l,k=r.randrange(4,54),r.randrange(h),r.randint(5,13),r.choice((0,1,1,2))
        for i in range(l):
            q=T+(j+i+n*h//N)%h;v=c[X+x,q]
            if v[3] and v[2]>170 and v[2]>v[0]+12:p[x,q]=hx(('f2fbff','c4d8fa','8fa4dc')[k])
    return o
def found(o,t,x):
    a=t.crop((40,60,80,90)).tobytes()
    return next(y for y in range(-20,140) if o.crop((x+40,y+60,x+80,y+90)).tobytes()==a)
live('lagoon','forest','p-water',[pour(n) for n in range(6)],90,(37+90,found(P['lagoon']['forest'][0],wf,37)))
add('lagoon','road',grass())
JUNGLE=[(hibiscus,10,3),(fern,110),(boulder,190),(small(banana,.62),280),(board,380),(fern,470),(rocks,560),(hibiscus,690,3),(reed,800),(fern,890),(boulder,960)]
add('lagoon','roadside',side(JUNGLE),SIDEY)
# low islands in the open sea
far('isles',[(big('hutisle'),30,1),(big('bank'),190,-2),(big('palmisle',.9),290,2),(big('grave'),430,-1),(big('green'),520,0),(big('sloop'),640,3),(big('crossed'),740,1),(big('boatisle'),880,-1)])
# the two cliffs with their wrecks
far('cliffs',[(big('arch',.84),30,1),(big('tower',.84),205,0),(big('stranded',.9),330,2),(big('stack'),500,-1),(big('green'),620,0),(big('brig',.8),760,3)])
add('cliffs','forest',G(190,[(big('pillar'),10,20),(low,140),(hibiscus,220),(wf.crop((190,40,344,wf.height)),300,20),(tall,470),(banana,560),(pair,640)],6),FOREST(190));add('cliffs','road',grass())
add('cliffs','roadside',side([(rocks,10),(fern,120),(hibiscus,230,3),(boulder,350),(board,450),(rocks,560),(drift,690),(fern,800),(boulder,900),(fern,970)]),SIDEY)
# the burning wreck
far('wreck',[(big('stack'),40,-1),(big('stranded',.9),160,2),(big('bank'),330,1),(big('black',.8),470,3),(big('stack2'),640,0),(big('hutisle'),760,0)])
STERN=big('stern')
add('wreck','forest',shore(160,140,[(STERN,20,7),(low,200),(big('ribs'),280,6),(tall,420),(big('sail'),510,7),(low,650)],seed=8),FOREST(160))
FL=[fire(n).crop((0,0,34,31)) for n in range(6)]
live('wreck','forest','p-fire',FL,110,(103,48));live('wreck','forest','p-fire',FL,110,(143,62))
add('wreck','roadside',side([(barrel,20),(drift,90),(crates,200),(anchor,310),(coins(),400,1),(drift,500),(barrel,600),(shell,680),(crates,760),(reed,870),(drift,950)]),SIDEY)
# the ruins and the glow of their cave
far('ruins',[(big('ruins',.76),50,1),(big('stack2'),260,-1),(big('green'),360,1),(big('sloop'),500,3),(big('lagoon',.45),600,-2),(big('crossed'),850,1)])
add('ruins','forest',G(160,[(big('gate'),14,6),(low,150),(big('idol'),214,6),(hibiscus,300),(big('pillars'),370,6),(tall,500),(big('steps'),590,6),(banana,700)],4),FOREST(160));add('ruins','road',grass())
add('ruins','roadside',side([(column(46,True),20,2),(fern,90),(boulder,190),(flip(column(40,True)),300,2),(hibiscus,370,3),(board,480),(fern,570),(column(38,True),670,2),(rocks,750),(fern,870),(reed,960)]),SIDEY)
# the island of the treasure
far('treasure',[(big('treasure',.86),40,1),(big('black',.8),250,3),(big('bank'),400,-1),(tiny('skull',.4,.45),520,-3),(big('grave'),680,1),(big('hutisle'),780,0)])
add('treasure','forest',shore(160,140,[(pair,10),(boulder,120),(tall,250),(skullpost(),350,2),(low,420),(big('pillar',.8),510,14),(tall,630)],seed=11),FOREST(160))
add('treasure','roadside',side([(coins(),30,1),(reed,120),(skullpost(),230,2),(shell,300),(barrel,390),(coins(),480,1),(drift,590),(board,690),(crates,780),(shell,880),(reed,960)]),SIDEY)
# ---- the evening: the skull fortress in its mist, and the dark water of the kraken
def night(S,seed=0):
    o=Image.new('RGBA',(16,296),none);p=o.load()
    for y in range(296):
        for x in range(16):
            u=(y+(BAYER[y%4][x%4]-7.5)*.9)/256*10;u=max(0,min(10,round(u)))/10;i=next(i for i in range(len(S)-1) if u<=S[i+1][0]);a,b=S[i],S[i+1];p[x,y]=mix(hx(a[1]),hx(b[1]),(u-a[0])/(b[0]-a[0]))
    return o
def gloom(im,t=.5,c='2a2250',k=.8):return colours(im.copy(),lambda v:mix(tuple(round(q*k) for q in v[:3])+(255,),hx(c),t))
hi,lo=clouds()
def dark(place,S,air_,cloud,C,glint,wc,items,moves,tint,forest=None,roadside=None,ground_=.34,under_='1c1630',H=HILL):
    SKY[place]=air_;add(place,'sky',night(S));add(place,'high',gloom(hi,.62,cloud,.6));add(place,'clouds',gloom(lo,.5,cloud,.6));add(place,'peaks',sea([(gloom(tiny('needles',.35),.6,cloud),90),(gloom(tiny('claw',.35),.6,cloud),330),(gloom(tiny('stack',.4),.6,cloud),520)],C=C,glint=glint),SEAY-26*U,.05)
    far(place,items,tint=tint,H=H,foam=(glint,wc[2]),water=C[4]);add(place,'wood',near(C=wc,things=[(gloom(big('stack2',.7),.4),300,6)]),NEARY,.4)
    if not forest:
        g=lambda t:gloom(t,.3,'121a40',.7);add(place,'forest',g(rigging()),RIGY,1);add(place,'road',g(deck()),120-17*U);add(place,'soil',gloom(hold(),.3,'121a40',.6));return
    add(place,'forest',forest,FOREST(forest.height));add(place,'road',gloom(beach(),ground_,under_,.72));add(place,'soil',gloom(soil(),.45,under_,.8));add(place,'roadside',roadside,120-82*U)
g=lambda t:gloom(t,.34,'1c1630',.78)
D=dead();dg=lambda t:colours(t.copy(),lambda v:mix(v,hx('241c38'),.3))
f=shore(160,140,[(dg(D),20),(g(rocks),110,4),(big('hanging'),150,7),(big('bones'),276,7),(big('crystals'),390,8),(big('watch'),486,7),(big('bare'),600,7),(dg(flip(D)),670)],DARK,7)
s=side([(torch,40),(g(boulder),110),(skullpost(),220,2),(g(drift),290),(torch,400),(g(rocks),450),(g(barrel),570),(skullpost(),650,2),(torch,740),(g(coins()),800,1),(g(boulder),900),(torch,990)],H=90)
VT=lambda v:mix(v,hx('5a3a86'),.18)
dark('skull',[(0,'1c1440'),(.3,'35205f'),(.5,'5c2f86'),(.68,'8f48a4'),(.84,'c274b4'),(1,'eab0c4')],'#1c1440','3a2468',('d8a8d0','8a62b4','6a4ca4','50409a','3e3890','323284','282c78','20286c'),'a88ae0',('322f80','44409a','5c58b4','8a80d0','d8ccf4'),[(big('skull',.86),60,1),(big('needles',.7),380,0),(big('black',.8),520,3),(big('claw',.8),700,1),(big('nest',.8),830,2)],[],VT,f,s,H=150)
KT=lambda v:mix(v,hx('16204a'),.3)
dark('kraken',[(0,'0c1230'),(.35,'16244e'),(.55,'234070'),(.75,'3a6690'),(.9,'6a98ae'),(1,'a8ccc8')],'#0c1230','16244e',('88b4c0','3a6690','2c5484','234574','1c3866','162e5a','12264e','0e1e44'),'6a9cc0',('12265a','1a366e','284e88','4c80b0','b8dcec'),[(big('needles',.8),10,0),(big('sinking',.84),250,2),(big('claw'),500,1),(big('nest',.9),650,3),(big('needles',.6),820,-2)],[],KT,H=150)
add('kraken','roadside',aboard([(barrel,190),(anchor,300,2),(crates,560),(barrel,820),(barrel,852)],f=lambda t:gloom(t,.3,'121a40',.7),lights=(40,400,700)),120-82*U)
def dread(n,k=frames('kraken',163,103,32,2)):
    """not the kraken itself: a great shadow that sways under the water, and two eyes in it that open and shut"""
    W,H,D=250,30,26;o=Image.new('RGBA',(W,H),none);p=o.load();r=k[n%16].load();ink=hx('0a1330');deep=hx('0e1a40')
    solid=lambda v:v[3] and not(v[2]>v[0]+20 or min(v[:3])>150)
    for y in range(D):        # upside down and flat, as one sees it across the water, with a soft edge
        for x in range(236):
            u,v=x*163//236,y*76//D;i=round(2*math.sin((y*2+n*3)/48*math.tau*3+n/16*math.tau));u=min(162,max(0,u+i))
            if u>104 and v>52 or not solid(r[u,v]):continue
            if min(1,(min(y,D-1-y)+2)/6)>(BAYER[y%4][x%4]+.5)/16:p[x+6,y+3]=ink if solid(r[max(0,u-5),v]) and solid(r[min(162,u+5),v]) else deep
    lid=(0,0,1,2,3,3,3,3,3,3,2,3,3,3,1,0)[n%16]        # and in it two eyes
    for side in(-1,1):
        X,Y=112+side*14,14
        for i in range(-8,9):
            t=i*side;up=round((1-(i/8.5)**2)*lid-(max(0,-t)*.16 if lid else 0));dn=round((1-(i/8.5)**2)*lid*.6)
            for j in range(-up,dn+1):
                if lid and dn>=0:p[X+i,Y+j]=hx('1a1420') if abs(i+side)<1 and lid>1 else hx('f4e27a') if abs(j)<=1 and abs(i)<5 else hx('c89a34') if abs(i)<7 else hx('7a5a34')
    return o
live('kraken','hills','kraken-kraken',[dread(n) for n in range(16)],320,(430,150-WET+5))
def gulls(n,N=20):        # three gulls that circle over the sea
    o=Image.new('RGBA',(96,38),none);p=o.load();W=hx('fbfdff');G=hx('7f93ac');K=hx('2c3a4e')
    for k,(cx,cy,rx,ry,ph) in enumerate(((44,14,34,8,0),(56,20,28,10,.4),(40,24,26,7,.7))):
        a=(n/N+ph)*math.tau;x,y=round(cx+rx*math.cos(a)),round(cy+ry*math.sin(a));up=(3,2,0,-1,0)[(n+k*2)%5] if (n+k*7)%20<12 else 1        # they beat their wings, then glide
        for i in range(-5,6):
            if not i:p[x,y]=W;p[x,y+1]=G;continue
            d=abs(i);j=y-round(up*min(d,3)/3)+(d-3 if d>3 else 0)
            p[x+i,j]=K if d==5 else W
            if d<4:p[x+i,j+1]=G
    return o
FLOCK=[gulls(n) for n in range(20)]
for pl,x in dict(beach=300,jetty=560,town=600,lighthouse=290,lagoon=180,isles=330,cliffs=410,wreck=400,ruins=420,treasure=430).items():live(pl,'hills','p-gulls',FLOCK,130,(x,24))
for pl in('skull','kraken'):
    for x in{'skull':(40,400,740,990),'kraken':(40,400,700)}[pl]:live(pl,'roadside','p-flame',[fire(n).crop((6,4,28,31)) for n in range(6)],110,(x-5,90-8-60-9))
if __name__=='__main__':
    shutil.rmtree(OUT,ignore_errors=True);os.makedirs(OUT);B={m['id']:m for m in json.load(open('scenery/meta.json'))['layers']};files={};M={}
    for place,L in P.items():
        for n,(im,y,speed,lv) in L.items():
            h=hashlib.md5(im.tobytes()).hexdigest()
            if h not in files:files[h]=f'{place}-{n}';(im.convert('RGB').quantize(255,dither=0) if n in('sky','soil') else im).save(f'{OUT}/{files[h]}.png',optimize=True)
            b=B[n];M.setdefault(place,{})[n]=dict(file=files[h],w=im.width,h=im.height,y=round(b['y'] if y is None else y,2),speed=speed or b['speed'],drift=b['drift'],live=lv)
    V={}
    for n,(im,k) in SP.items():im.save(f'{OUT}/live-{n}.png',optimize=True);V[n]=dict(file=f'live-{n}',w=im.width//k,h=im.height,n=k)
    json.dump(dict(skies=SKY,places=M,live=V),open(f'{OUT}/meta.json','w'),indent=1);print(len(files),'layers',{k:list(v) for k,v in M.items()})
