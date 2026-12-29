"""the scenery of the pirate world, by where a lesson is on its map: the beach of the fort, the jetty, the town on the cliff, the lighthouse, the lagoon, the sand islands,
the two cliffs, the burning wreck, the ruins, the treasure island, the skull fortress and the dark water of the kraken. Far off stand the very islands of the map,
cut out of its picture, with what moves on them there; near by stand palms, houses and wrecks. Run in _sprites, after scenery.py and before pack.py: python3 make/pirate_places.py"""
from PIL import Image,ImageDraw
import json,math,os,random,shutil,sys,hashlib
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from scenery import *
from scenery import U
from places import small,tidy,air,key,flip,row,strip,house,stall,cottage,boat,crag,CLIFF,small,fire,fern,rock,stone,torch,dead,flying
OUT='scenery/pirate';MAP='../assets/maps/pirate/';base=Image.open(MAP+'base.webp').convert('RGBA');DEEP=hx('1a47ab')
anim=lambda n:Image.open(f'{MAP}animations/{n}.webp').convert('RGBA')
def isle(x0,y0,x1,y1,shore=True):
    """an island of the map with the shallow water round it, without the deep; shore=False: dry, only what is above the water"""
    im=base.crop((x0,y0,x1,y1));p=im.load();W,H=im.size
    wet=lambda v:v==DEEP or (v[2]>v[0]+(40 if v[0]<200 else 12) and v[2]>=v[1] and not(v[0]>90 and v[1]<90)) and (not shore)
    t=[(x,y) for x in range(W) for y in range(H) if (x in(0,W-1) or y in(0,H-1)) and (wet(p[x,y]) or p[x,y]==DEEP)];seen=set(t)
    while t:
        x,y=t.pop();p[x,y]=none
        for q in((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
            if 0<=q[0]<W and 0<=q[1]<H and q not in seen and (p[q]==DEEP or wet(p[q])):seen.add(q);t.append(q)
    for y in range(H):
        for x in range(W):
            if p[x,y]==DEEP:p[x,y]=none
    return max_part(im) if shore else tidy(im,20)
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
SEAY=62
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
NEARY=121-84*U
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
def shore(H,top0,items,C=SAND,seed=3,wave=3,W=760):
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
def landed(b,up,erase=()):
    """an island of the map as one sees it from the shore: the shallow water lies only on the sea, so many pixels up from the bottom"""
    k=base.crop(b);q=k.load()
    for x0,y0,x1,y1 in erase:
        for y in range(max(0,y0-b[1]),min(k.height,y1-b[1])):
            for x in range(max(0,x0-b[0]),min(k.width,x1-b[0])):q[x,y]=DEEP
    W,H=k.size;o=Image.new('RGBA',k.size,none);p=o.load();blue=lambda v:v==DEEP or v[2]>v[0]+34 and v[2]>=v[1]+6 and v[2]>150 or v[2]>v[0]+50 and v[2]>v[1]+36 and v[0]<=v[1] or min(v[:3])>205 and v[2]>=v[0];t=[(x,y) for x in range(W) for y in range(H) if x in(0,W-1) or y in(0,H-1)];seen=set()
    while t:
        z=t.pop()
        if z in seen or not(0<=z[0]<W and 0<=z[1]<H) or not blue(q[z]):continue
        seen.add(z);x,y=z;t+=[(x+1,y),(x-1,y),(x,y+1),(x,y-1)]
    dry={(x,y) for x in range(W) for y in range(H)}-seen;L=[]
    while dry:          # what hangs together, without the neighbours that reach into the picture
        g={dry.pop()};t=list(g)
        while t:
            x,y=t.pop()
            for z in((x+1,y),(x-1,y),(x,y+1),(x,y-1),(x+1,y+1),(x-1,y-1),(x+1,y-1),(x-1,y+1)):
                if z in dry:dry.remove(z);g.add(z);t.append(z)
        if len(g)>30:L.append(g)
    best=max(L,key=len);land=set().union(*[g for g in L if g is best or not any(x in(0,W-1) or y in(0,H-1) for x,y in g)])
    for x,y in land:p[x,y]=q[x,y]
    for x in range(W):
        for y in range(max(0,H-up),H):
            if (x,y) not in land and q[x,y]!=DEEP and any((x+i,y+j) in land for i in range(-7,8) for j in range(-5,6) if i*i+j*j*2<52):p[x,y]=q[x,y]
    return o
def far(place,items,W=640,moves=(),tint=HAZE,H=HILL,speed=.16,bottom=95):
    """the islands of the map in the sea. items: (box on the map, x here, how far below the usual line, what is taken out of it); moves: (picture, x and y on the map, w, h, n, every, ms, which island)"""
    o=Image.new('RGBA',(W,H),none);at=[];sky=round((bottom-SEAY)/U)-3
    for b,x,d,*e in items:dy=H-(b[3]-b[1])+d;put(o,colours(landed(b,min(sky+d,b[3]-b[1]),e),tint),x,dy);at.append((x-b[0],dy-b[1]))
    add(place,'hills',o,bottom-H*U,speed)
    for n,x,y,w,h,k,every,ms,i in moves:live(place,'hills',f'{place}-{n}',[ghosts(f,tint) for f in frames(n,w,h,k,every)],ms,(x+at[i][0],y+at[i][1]))
SIDEY=120-62*U
def side(items,W=1040,H=70,ground=8):
    o=Image.new('RGBA',(W,H),none)
    for t,x,*d in items:put(o,t,x,H-ground-t.height+(d[0] if d else 0))
    return o
FORT=(176,446,384,588);TOWN=(308,388,480,500);LIGHT=(458,360,548,438);LAGOON=(106,292,208,372);LONG=(232,300,318,385);CLIFFL=(208,185,292,262);CLIFFR=(288,172,362,252);RUINS=(66,170,176,252);SKULL=(440,160,590,294);WRECK=(84,448,176,508)
SAND1=(386,212,434,236);MOON=(378,244,440,294);SAND2=(316,302,362,326);SAND3=(350,322,396,350);ROCK1=(192,424,252,466);ROCK2=(208,344,236,370);ROCK3=(410,292,444,318);SPIKE=(189,23,221,55);SPIKES=(186,44,242,85);SPIKE2=(194,83,226,113);SHIP=(452,38,504,76);TREASURE=(416,150,478,190)
tiny=lambda b,k,t=.4:air(max_part(small(isle(*b,False),k)),'a8d4ea',t)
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
RIG=190
def rigging(W=780):
    """rope ladders up to the masts, and lanterns on the rail"""
    o=Image.new('RGBA',(W,RIG),none);p=o.load()
    for x in(70,470):
        a=[(x+i*22,x+46+i*6) for i in range(4)];at=lambda k,y:round(a[k][0]+(a[k][1]-a[k][0])*(RIG-y)/(RIG+60))
        for y in range(RIG-14,-6,-13):rope(p,W,at(0,y),y,at(3,y),y,1)
        for b,t in a:rope(p,W,b,RIG,t,-60)
    for x in(250,660):        # a lantern on a short post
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
add('pirate','peaks',sea([(tiny(TOWN,.34),40),(tiny(SAND2,.5,.5),180),(tiny(LAGOON,.34),300),(tiny(CLIFFR,.36,.5),420),(tiny(ROCK1,.4,.5),540)]),SEAY-26*U,.05)
far('pirate',[(SAND2,60,-10),(ROCK2,250,-14),(SAND1,400,-6)])
add('pirate','wood',near(things=[(boulder,330,6)]),NEARY,.4)
add('ship','forest',rigging(),RIGY,1);add('ship','road',deck(),120-17*U);add('ship','soil',hold())
add('ship','roadside',aboard([(barrel,24),(crates,96),(barrel,330),(barrel,362),(anchor,470,2),(crates,620),(barrel,800),(drift,930)]),120-82*U)
# the beach under the fort
far('beach',[(FORT,40,2),(ROCK1,400,-14)],moves=[('flag-fort',261,447,20,26,16,1,125,0)])
for k in('beach','wreck','treasure','lagoon','cliffs','ruins'):add(k,'road',beach());add(k,'soil',soil())
add('beach','roadside',side([(shell,30),(reed,120),(drift,220),(boulder,330),(skiff,430),(reed,540),(barrel,640),(shell,740),(anchor,820),(reed,900),(drift,970)]),SIDEY)
add('beach','forest',shore(160,140,[(flip(tall),10),(hibiscus,96),(low,170),(pair,350),(banana,470),(low,560),(tall,650)]),FOREST(160))
# the jetty: planks over the water, the red roofs of the town behind it
add('jetty','road',planks(),120-(9+8)*U);add('jetty','soil',under())
far('jetty',[(FORT,300,2),(ROCK3,120,-16)],moves=[('flag-fort',261,447,20,26,16,1,125,0)])
def quay(H=177):
    """the harbour wall with its houses, seen over the water"""
    W=760;o=Image.new('RGBA',(W,H),none);p=o.load();top=136
    for t,x in((house,6),(low,166),(stall,226),(crates,308),(cottage,372),(tall,440),(flip(house),540),(barrel,700),(barrel,728)):put(o,t,x,top-t.height+2)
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
far('town',[(TOWN,60,4),(LIGHT,420,-10)],moves=[('flag-town',356,388,16,15,16,1,125,0)])
# the lighthouse, whose light goes round
far('lighthouse',[(LIGHT,150,2),(SAND3,30,-16),(SAND1,420,-6)],moves=[('lighthouse',440,343,137,59,32,2,250,0)],H=160)
# the lagoon with its waterfall
G=lambda H,items,seed=3:shore(H,H-20,items,LIME,seed)
grass=lambda:ground2(lambda v,x,y:mix(v,hx('a4c93e') if v[1]>120 else hx('47822f'),.6),lambda v,y:mix(v,hx('c98a4a'),.18))
far('lagoon',[(LAGOON,330,2),(SAND2,80,-8)],moves=[('waterfall',143,323,49,34,32,2,200,0)])
W1=warm(CLIFF)
def jungle(im):        # palms instead of its firs
    p=im.load()
    for y in range(0,46):
        for x in range(im.width):p[x,y]=none
    return im.crop(im.getbbox())
W1=jungle(W1);half=W1.crop((0,0,68,W1.height));WALL=Image.new('RGBA',(135,W1.height),none);WALL.paste(half,(0,0));WALL.paste(flip(half),(67,0));WALL=colours(tidy(WALL),lambda v:mix(v,LIME[2 if sum(v[:3])>330 else 1],.6) if v[1]>=v[0]+5 and v[1]>v[2]+12 else v);wf=Image.new('RGBA',(W1.width,W1.height+74),none);put(wf,small(low,.8),2,80-round(low.height*.8));put(wf,small(tall,.5),92,80-round(tall.height*.5));put(wf,W1,0,74)
wf=colours(wf,lambda v:mix(v,LIME[2 if sum(v[:3])>330 else 1],.6) if v[1]>=v[0]+5 and v[1]>v[2]+12 else v)
def lagoon():
    o=G(236,[(wf,60,16),(banana,14),(pair,250),(hibiscus,350),(tall,430),(banana,540),(low,590),(hibiscus,690)]);return o
add('lagoon','forest',lagoon(),FOREST(236))
def pour(n,N=6):
    o=Image.new('RGBA',(wf.width,wf.height),none);p=o.load();c=wf.load();r=random.Random(4);T,B=92,wf.height-26;h=B-T
    for _ in range(46):
        x,j,l,k=r.randrange(88,126),r.randrange(h),r.randint(5,13),r.choice((0,1,1,2))
        for i in range(l):
            q=T+(j+i+n*h//N)%h;v=c[x,q]
            if v[3] and v[2]>140 and v[2]>v[0]+18:p[x,q]=hx(('f2fbff','c4e6fa','7db4dc')[k])
    return o.crop((86,0,128,wf.height))
def found(o,t,x):
    a=t.crop((40,60,80,90)).tobytes()
    return next(y for y in range(-20,140) if o.crop((x+40,y+60,x+80,y+90)).tobytes()==a)
live('lagoon','forest','p-water',[pour(n) for n in range(6)],90,(60+86,found(P['lagoon']['forest'][0],wf,60)))
add('lagoon','road',grass())
JUNGLE=[(hibiscus,10,3),(fern,110),(boulder,190),(small(banana,.62),280),(board,380),(fern,470),(rocks,560),(hibiscus,690,3),(reed,800),(fern,890),(boulder,960)]
add('lagoon','roadside',side(JUNGLE),SIDEY)
# low islands in the open sea
far('isles',[(MOON,40,2),(SAND1,180,-16),(TREASURE,300,0),(SAND3,440,-16),(SAND2,540,-2)])
# the two cliffs with their wrecks
far('cliffs',[(CLIFFL,70,2,(236,180,295,204)),(CLIFFR,300,-2),(ROCK2,480,-14)])
add('cliffs','forest',G(176,[(WALL,20,18),(low,170),(hibiscus,250),(tall,320),(banana,420),(small(WALL,.7),500,14),(pair,610),(low,710)],6),FOREST(176));add('cliffs','road',grass())
add('cliffs','roadside',side([(rocks,10),(fern,120),(hibiscus,230,3),(boulder,350),(board,450),(rocks,560),(drift,690),(fern,800),(boulder,900),(fern,970)]),SIDEY)
# the burning wreck
far('wreck',[(WRECK,120,0),(ROCK1,380,-12)])
add('wreck','forest',shore(160,140,[(wreck(),30,8),(low,250),(boulder,330,4),(tall,420),(wreck().crop((116,0,190,120)),540,10),(reed,630),(low,680)],seed=8),FOREST(160))
FL=[fire(n).crop((0,0,34,31)) for n in range(6)]
live('wreck','forest','p-fire',FL,110,(118,82));live('wreck','forest','p-fire',FL,110,(74,66))
add('wreck','roadside',side([(barrel,20),(drift,90),(crates,200),(anchor,310),(coins(),400,1),(drift,500),(barrel,600),(shell,680),(crates,760),(reed,870),(drift,950)]),SIDEY)
# the ruins and the glow of their cave
far('ruins',[(RUINS,120,2),(ROCK2,340,-14),(LAGOON,440,-6)],moves=[('cave-glow',95,205,35,20,32,2,250,0)])
add('ruins','forest',G(160,[(arch(),30,3),(column(50,True),136,3),(low,180),(hibiscus,270),(column(),370,3),(column(70,True),420,3),(tall,470),(banana,590),(arch(),660,3)],4),FOREST(160));add('ruins','road',grass())
add('ruins','roadside',side([(column(46,True),20,2),(fern,90),(boulder,190),(flip(column(40,True)),300,2),(hibiscus,370,3),(board,480),(fern,570),(column(38,True),670,2),(rocks,750),(fern,870),(reed,960)]),SIDEY)
# the island of the treasure
far('treasure',[(TREASURE,90,-4),(SKULL,330,-6)],tint=HAZE)
add('treasure','forest',shore(160,140,[(pair,10),(boulder,120),(tall,250),(skullpost(),350,2),(low,420),(rocks,520,4),(tall,620)],seed=11),FOREST(160))
add('treasure','roadside',side([(coins(),30,1),(reed,120),(skullpost(),230,2),(shell,300),(barrel,390),(coins(),480,1),(drift,590),(board,690),(crates,780),(shell,880),(reed,960)]),SIDEY)
# ---- the evening: the skull fortress in its mist, and the dark water of the kraken
def night(S,seed=0):
    o=Image.new('RGBA',(16,256),none);p=o.load()
    for y in range(256):
        for x in range(16):
            u=(y+(BAYER[y%4][x%4]-7.5)*.9)/256*10;u=max(0,min(10,round(u)))/10;i=next(i for i in range(len(S)-1) if u<=S[i+1][0]);a,b=S[i],S[i+1];p[x,y]=mix(hx(a[1]),hx(b[1]),(u-a[0])/(b[0]-a[0]))
    return o
def gloom(im,t=.5,c='2a2250',k=.8):return colours(im.copy(),lambda v:mix(tuple(round(q*k) for q in v[:3])+(255,),hx(c),t))
hi,lo=clouds()
def dark(place,S,air_,cloud,C,glint,wc,items,moves,tint,forest=None,roadside=None,ground_=.34,under_='1c1630',H=HILL):
    SKY[place]=air_;add(place,'sky',night(S));add(place,'high',gloom(hi,.62,cloud,.6));add(place,'clouds',gloom(lo,.5,cloud,.6));add(place,'peaks',sea([(gloom(tiny(SPIKES,.5),.6,cloud),90),(gloom(tiny(SPIKE,.6),.6,cloud),330),(gloom(tiny(ROCK1,.4),.6,cloud),520)],C=C,glint=glint),SEAY-26*U,.05)
    far(place,items,moves=moves,tint=tint,H=H);add(place,'wood',near(C=wc,things=[(gloom(boulder,.4),300,6)]),NEARY,.4)
    if not forest:
        g=lambda t:gloom(t,.3,'121a40',.7);add(place,'forest',g(rigging()),RIGY,1);add(place,'road',g(deck()),120-17*U);add(place,'soil',gloom(hold(),.3,'121a40',.6));return
    add(place,'forest',forest,FOREST(forest.height));add(place,'road',gloom(beach(),ground_,under_,.72));add(place,'soil',gloom(soil(),.45,under_,.8));add(place,'roadside',roadside,120-82*U)
g=lambda t:gloom(t,.34,'1c1630',.78)
D=dead();dg=lambda t:colours(t.copy(),lambda v:mix(v,hx('241c38'),.3))
big1,big2=[double(landed(b,0)) for b in(SPIKE,SPIKE2)]
f=shore(160,140,[(dg(D),20),(g(rocks),110,4),(big1,190,8),(big2,232,10),(skullpost(),330,2),(dg(flip(D)),400),(g(low),490),(g(boulder),580,4),(dg(D),640)],DARK,7)
s=side([(torch,40),(g(boulder),110),(skullpost(),220,2),(g(drift),290),(torch,400),(g(rocks),450),(g(barrel),570),(skullpost(),650,2),(torch,740),(g(coins()),800,1),(g(boulder),900),(torch,990)],H=90)
VT=lambda v:mix(v,hx('6a5cc0'),.62) if v[2]>v[0]+50 and v[2]>v[1]+8 or min(v[:3])>215 else mix(v,hx('3a2468'),.16)
dark('skull',[(0,'1c1440'),(.3,'35205f'),(.5,'5c2f86'),(.68,'8f48a4'),(.84,'c274b4'),(1,'eab0c4')],'#1c1440','3a2468',('d8a8d0','8a62b4','6a4ca4','50409a','3e3890','323284','282c78','20286c'),'a88ae0',('322f80','44409a','5c58b4','8a80d0','d8ccf4'),[(SKULL,150,0),(ROCK3,420,-14)],[('skull-glow',443,174,104,105,16,1,250,0),('flag-skull',486,181,18,22,16,1,125,0),('flag-tower',517,162,23,24,16,1,125,0)],VT,f,s,H=150)
KT=lambda v:mix(v,hx('3c6ca0'),.62) if v[2]>v[0]+50 and v[2]>v[1]+8 or min(v[:3])>215 else mix(v,hx('16204a'),.3)
dark('kraken',[(0,'0c1230'),(.35,'16244e'),(.55,'234070'),(.75,'3a6690'),(.9,'6a98ae'),(1,'a8ccc8')],'#0c1230','16244e',('88b4c0','3a6690','2c5484','234574','1c3866','162e5a','12264e','0e1e44'),'6a9cc0',('12265a','1a366e','284e88','4c80b0','b8dcec'),[(SPIKES,20,-4),(SPIKE,90,-14),(SHIP,330,-8),(SPIKE2,400,-2),(SPIKES,500,-10)],[],KT,H=150)
add('kraken','roadside',aboard([(barrel,190),(anchor,300,2),(crates,560),(barrel,820),(barrel,852)],f=lambda t:gloom(t,.3,'121a40',.7),lights=(40,400,700)),120-82*U)
def dread(n,k=frames('kraken',163,103,32,2)):
    """not the kraken itself: a great shadow under the water that sways, two eyes in it that open and shut, a ship that is being pulled down, and one arm far off in the haze"""
    W,H=230,96;o=Image.new('RGBA',(W,H),none);p=o.load();q=k[n%16];r=q.load();ink=hx('0a1330');deep=hx('0e1a40')
    solid=lambda v:v[3] and not(v[2]>v[0]+20 or min(v[:3])>150)
    for y in range(52):        # upside down and flat, as one sees it from above, with a soft edge
        for x in range(200):
            u,v=x*163//200,y*76//52
            if v>=76:continue
            i=round(1.6*math.sin((y+n*3)/48*math.tau*3+n/16*math.tau));u=min(162,max(0,u+i))
            if u>104 and v>52 or not solid(r[u,v]):continue
            e=min(1,(min(y,51-y)+2)/9);d=(BAYER[y%4][x%4]+.5)/16
            if d<e:p[x+4,y+38]=ink if solid(r[max(0,u-5),v]) and solid(r[min(162,u+5),v]) else deep
    lid=(0,0,1,3,4,4,4,4,4,4,3,4,4,4,2,0)[n%16]        # and in it two eyes
    for side in(-1,1):
        X,Y=93+side*13,68
        for i in range(-7,8):
            t=i*side;up=round((1-(i/7.5)**2)*lid*.9-(max(0,-t)*.18 if lid else 0));dn=round((1-(i/7.5)**2)*lid*.6)
            for j in range(-up,dn+1):
                if lid and dn>=0:p[X+i,Y+j]=hx('1a1420') if abs(i-side*-1)<1 and lid>1 else hx('f4e27a') if abs(j)<=1 and abs(i)<4 else hx('c89a34') if abs(i)<6 else hx('7a5a34')
        if lid>2:
            for i in range(-11,12):
                for j in range(-6,7):
                    if 1<(i/10)**2+(j/5.5)**2*1.0<1.5 and (i+j)%2==0 and p[X+i,Y+j] in(ink,deep):p[X+i,Y+j]=hx('3a3a4c')
    night_=lambda v:mix(mix(v,hx('101a3c'),.62),hx('2c5484'),.12)
    ship=q.crop((108,56,163,103))
    for y in range(8):                  # without the arm behind it
        for x in range(ship.width):
            if x<16 or y<4:ship.putpixel((x,y),none)
    ship=tidy(ship,12);put(o,ghosts(ship,night_),172,49)
    arm=q.crop((100,4,128,46));arm=tidy(colours(arm,lambda v:v if solid(v) or v[0]>150 else none),30);put(o,ghosts(arm,lambda v:mix(mix(v,hx('101a3c'),.7),hx('3a6690'),.3)),18,12)
    for x in range(10,52):              # the haze it stands in
        for y in range(44,54):
            if (x*3+y*5+n//4)%7<(y-42)//2 and p[x,y][3]:p[x,y]=hx('3a6690')
    return o
live('kraken','hills','kraken-kraken',[dread(n) for n in range(16)],320,(118,150-96+9))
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
