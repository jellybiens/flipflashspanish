"""what changes in the scenery from place to place on the map: the village, the river, the castle in its moat, the great tree, the mountains, the waterfall, the mine
and the land of the dragon. Every place only has the layers in which it differs from scenery.py. Run in _sprites, after scenery.py: python3 make/places.py"""
from PIL import Image,ImageDraw
import json,math,os,random,sys
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from scenery import *
from scenery import U
OUT='scenery/places';flip=lambda im:im.transpose(Image.FLIP_LEFT_RIGHT)
def key(name,box=None,at=None,whole=False):
    """cut, also where the ground is green or nearly white: only what hangs together with the edge, and what is just that colour; whole: snow and foam are as white as the ground and stay, only what hangs together with the edge goes"""
    im=Image.open(f'source/scene/{name}.png').convert('RGBA');p=im.load();bg=p[at or (im.width//2,1)]
    if whole:
        t=[(x,y) for x in range(im.width) for y in range(im.height) if (x in(0,im.width-1) or y==0) and p[x,y]==bg]
        for z in t:p[z]=none
        while t:
            x,y=t.pop()
            for z in((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
                if 0<=z[0]<im.width and 0<=z[1]<im.height and p[z]==bg:p[z]=none;t.append(z)
        im=im.crop(box);return im.crop(im.getbbox())
    for y in range(im.height):
        for x in range(im.width):
            v=p[x,y];pink=bg[0]>bg[1]+90 and v[0]>v[1]+45 and v[2]>v[1]+30 and sum(abs(v[i]-bg[i]) for i in range(3))<150;green=bg[1]>bg[0]+90 and v[1]>v[0]+50 and v[1]>v[2]+40
            if v==bg or pink or green:p[x,y]=none
    im=im.crop(box) if box else im;return im.crop(im.getbbox())
def small(im,k):
    """smaller, in its own colours"""
    C=[c for _,c in im.getcolors(9999) if c[3]];s=im.resize((round(im.width*k),round(im.height*k)),Image.BOX);p=s.load()
    for y in range(s.height):
        for x in range(s.width):
            v=p[x,y];p[x,y]=none if v[3]<128 else near(v,C)
    return tidy(s)
def tidy(im,least=12):
    """no loose pixels"""
    p=im.load();left={(x,y) for x in range(im.width) for y in range(im.height) if p[x,y][3]}
    while left:
        g={left.pop()};t=list(g)
        while t:
            x,y=t.pop()
            for q in [(x+i,y+j) for i in(-1,0,1) for j in(-1,0,1)]:
                if q in left:left.remove(q);g.add(q);t.append(q)
        if len(g)<least:
            for q in g:p[q]=none
    return im
air=lambda im,c,t:colours(im.copy(),lambda v:mix(v,hx(c),t))
def strip(W,H,base,items,C=GRASS,seed=3,wave=3):
    """things on grass, whose edge is at about base"""
    o=Image.new('RGBA',(W,H),none);top=lambda x:round(base+wave*math.sin(x/W*math.tau*2)+wave*.6*math.sin(x/W*math.tau*5))
    for t,x,*d in items:put(o,t,x,top((x+t.width//2)%W)-t.height+(d[0] if d else 3))
    return bank(o,top,C,seed),top
WATER=[hx(k) for k in('1d4f8f','2f78c4','4b9be0','8ccbf4','e8f7ff')]
def water(o,y0,y1,seed,inside=lambda x,y:True):
    """a river seen from the side: darker at the far bank, with glints that lie flat"""
    p=o.load();r=random.Random(seed);W=o.width
    for y in range(y0,y1):
        for x in range(W):
            if inside(x,y):p[x,y]=WATER[0] if y==y0 else WATER[1] if y<y0+4 else WATER[2]
    for _ in range(W//4):
        x,y,w=r.randrange(W),r.randrange(y0+2,y1-1),r.randint(4,14);c=WATER[r.choice((1,1,3,3,4))]
        for i in range(w):
            if inside((x+i)%W,y) and p[(x+i)%W,y] in WATER:p[(x+i)%W,y]=c
    return o
# ---- small things, drawn here
def sheep(n=0):
    im=Image.new('RGBA',(34,26),none);d=ImageDraw.Draw(im);ink,w,l,g,f=[hx(k) for k in('241c20','f4efe2','ffffff','cfc6b8','3a3038')]
    for x in(10,14,23,27):d.rectangle((x-1,17,x+1,25),fill=ink);d.line((x,18,x,24),fill=f)
    B=[(12,9,6),(18,8,7),(24,9,6),(28,12,5),(9,13,5),(17,14,7),(25,14,6)]
    for x,y,r in B:d.ellipse((x-r-1,y-r-1,x+r+1,y+r+1),fill=ink)
    for x,y,r in B:d.ellipse((x-r,y-r,x+r,y+r),fill=g if y>11 else w)
    for x,y,r in B[:4]:d.ellipse((x-r+1,y-r,x+r-2,y+r-3),fill=w)
    for x,y in((12,5),(18,3),(24,5),(20,9),(14,11),(26,11)):d.line((x,y,x+3,y),fill=l)
    h=8*n;d.ellipse((0,6+h,9,14+h),fill=ink);d.rectangle((1,8+h,7,12+h),fill=f);d.rectangle((3,9+h,3,9+h),fill=l);d.line((7,6+h,11,8+h),fill=ink);d.line((8,5+h,10,6+h),fill=w);return im
def garden():
    """cabbages and carrots behind a low fence"""
    im=Image.new('RGBA',(104,30),none);d=ImageDraw.Draw(im);ink,e,e2,a,b,c,o,o2,wd,wl=[hx(k) for k in('1c2a1c','5a3a26','7a5234','2f7a34','57a83e','a6d86a','d8641e','f49a3a','6b4426','a87442')]
    d.rectangle((3,22,100,29),fill=ink);d.rectangle((4,23,99,29),fill=e);[d.line((x,24,x+5,24),fill=e2) for x in range(6,96,11)]
    for i,x in enumerate(range(8,96,15)):
        if i%2:
            for q in(-4,0,4):d.line((x+4,22,x+4+q,10+abs(q)//2),fill=ink,width=3);d.line((x+4,21,x+4+q,11+abs(q)//2),fill=b)
            d.rectangle((x+2,20,x+6,24),fill=ink);d.rectangle((x+3,21,x+5,24),fill=o);d.point((x+3,21),fill=o2)
        else:d.ellipse((x-3,11,x+11,25),fill=ink);d.ellipse((x-2,12,x+10,24),fill=a);d.ellipse((x,13,x+8,21),fill=b);d.arc((x+1,14,x+7,20),180,320,fill=c);d.line((x+4,15,x+4,22),fill=c)
    for x in(0,33,66,99):d.rectangle((x,8,x+4,29),fill=ink);d.rectangle((x+1,9,x+3,29),fill=wd);d.line((x+1,9,x+1,28),fill=wl)
    for x in(5,38,71):d.rectangle((x,25,x+27,28),fill=ink);d.rectangle((x,26,x+27,27),fill=wl)
    return im
def pennant():
    im=Image.new('RGBA',(26,58),none);d=ImageDraw.Draw(im);ink=hx('1b1a2c')
    d.rectangle((2,2,5,57),fill=ink);d.line((3,4,3,57),fill=hx('b98a52'));d.line((4,4,4,57),fill=hx('7a5432'));d.ellipse((1,0,6,5),fill=ink);d.ellipse((2,1,5,4),fill=hx('f4c848'))
    d.polygon([(6,7),(25,7),(19,17),(25,27),(6,27)],fill=ink);d.polygon([(6,8),(23,8),(18,17),(23,26),(6,26)],fill=hx('2a62c8'));d.polygon([(6,8),(23,8),(21,12),(6,12)],fill=hx('5a94ea'));d.rectangle((9,14,13,21),fill=hx('f4c848'));d.rectangle((10,13,12,22),fill=hx('f4c848'));return im
def cart():
    """a mine cart with gold in it"""
    im=Image.new('RGBA',(46,34),none);d=ImageDraw.Draw(im);ink,s,l,g,g2,b=[hx(k) for k in('17181f','5b6472','8d99a8','e0a02c','ffdc6a','2f333d')]
    for x,y,r in((12,9,5),(21,6,6),(31,8,6),(26,10,6)):d.ellipse((x-r-1,y-r-1,x+r+1,y+r+1),fill=ink)
    for x,y,r in((12,9,5),(21,6,6),(31,8,6),(26,10,6)):d.ellipse((x-r,y-r,x+r,y+r),fill=g);d.line((x-2,y-3,x+1,y-3),fill=g2)
    d.polygon([(2,10),(43,10),(37,27),(8,27)],fill=ink);d.polygon([(4,12),(41,12),(36,25),(9,25)],fill=s);d.rectangle((3,10,42,13),fill=ink);d.rectangle((4,11,41,12),fill=l)
    for x in(13,22,31):d.line((x,14,x,24),fill=b)
    for x in(13,31):d.ellipse((x-5,22,x+5,32),fill=ink);d.ellipse((x-3,24,x+3,30),fill=b);d.rectangle((x-1,26,x+1,28),fill=l)
    return im
def fire(n):
    """a camp fire, one of 6 pictures"""
    im=Image.new('RGBA',(34,40),none);d=ImageDraw.Draw(im);a=n/6*math.tau;ink=hx('1f1512')
    for k,(w,h,c) in enumerate(((10,27,'d8401c'),(7,20,'ff8a24'),(4,12,'ffd65a'))):
        for y in range(h):
            u=y/h;half=w*math.sin(math.pi*min(1,.28+u*.75))**.8*(1-u*.25);sway=2.6*u*u*math.sin(a+u*4+k)+1.4*u*math.sin(2*a+u*7)
            d.line((round(17+sway-half),33-y,round(17+sway+half),33-y),fill=hx(c))
    for i,(x,p) in enumerate(((11,0),(22,2),(16,4))):
        u=((n+p)%6)/6;q=round(9-u*8);d.point((x+round(2*math.sin(a+i)),q),fill=hx('ffb03a')) if u<.8 else 0;d.point((x+1+round(2*math.sin(a+i)),q),fill=hx('ff8a24')) if u<.6 else 0
    d.line((4,37,29,32),fill=ink,width=5);d.line((29,37,4,32),fill=ink,width=5);d.line((5,37,28,32),fill=hx('7a4c2a'),width=2);d.line((28,37,5,32),fill=hx('9c6438'),width=2);return im
def flying(n,N=8):
    """the dragon far away, as a shadow: one of N beats"""
    im=Image.new('RGBA',(84,76),none);d=ImageDraw.Draw(im);c=hx('3a1a34');a=n/N*math.tau;up=math.cos(a);by=40-round(2.2*math.sin(a+.6))
    # it flies to the left: head, neck, body, and the tail with its point
    pts=[(10,-3),(15,-5),(21,-3),(28,1),(36,2),(44,1),(52,-1+math.sin(a)),(60,-3+1.6*math.sin(a-.6)),(67,-3+2.4*math.sin(a-1.2))];th=[2,2,2.6,4.2,4.6,3.4,2.2,1.4,.8]
    P=[]
    for i in range(len(pts)-1):
        for k in range(8):u=k/8;P.append((pts[i][0]+(pts[i+1][0]-pts[i][0])*u,by+pts[i][1]+(pts[i+1][1]-pts[i][1])*u,th[i]+(th[i+1]-th[i])*u))
    for x,y,r in P:d.ellipse((x-r,y-r,x+r,y+r),fill=c)
    hy=by-3;d.polygon([(3,hy+2),(9,hy-3),(13,hy-2),(13,hy+3),(8,hy+3)],fill=c);d.line((11,hy-2,16,hy-7),fill=c);d.line((9,hy-3,13,hy-7),fill=c)
    tx,ty=pts[-1];d.polygon([(tx-1,by+ty),(tx+3,by+ty-3),(tx+6,by+ty),(tx+3,by+ty+3)],fill=c);d.polygon([(40,by+4),(47,by+8),(42,by+1)],fill=c)
    for dx,k in((0,1),(5,.8)):          # the wings: an arm, and skin between long fingers
        s=(28+dx,by-1);wy=-33*up*k;e=(s[0]-5,s[1]+wy*.5-(1-abs(up))*4);t=(s[0]+5,s[1]+wy);f=(s[0]+19,s[1]+wy*.86+1);g=(s[0]+28,s[1]+wy*.5+1)
        m=lambda p,q:((p[0]+q[0])/2-3,(p[1]+q[1])/2-wy*.2)
        d.polygon([s,e,t,m(t,f),f,m(f,g),g,m(g,(s[0]+15,s[1]+1)),(s[0]+15,s[1]+1)],fill=c);d.line((*s,*e),fill=c,width=2)
    return im
def row(l):
    o=Image.new('RGBA',(sum(i.width for i in l),l[0].height),none);x=0
    for i in l:o.paste(i,(x,0));x+=i.width
    return o
# ---- parts of the pictures
V=things(cut('village'),0,128);print('village',[t.size for t in V])
R=things(cut('river'),0,128);print('river',[t.size for t in R])
T=trees();S=things(cut('roadside'),0,64);sign,fence,rock,grass,poppy,flower,stone,fern,hay=S
W0=key('woods',(0,0,480,192),(478,1));Q=lambda x0,x1,y0=112:max_part(W0.crop((x0,y0,x1,W0.height)))
shroom=max_part(W0.crop((86,112,150,W0.height)));log=Q(150,232);stump=Q(230,293);ferns=[Q(280,342),Q(336,406),Q(402,480)]
G0=R[0];bridge=G0.crop((28,0,166,122));bridge=max_part(bridge);willow=G0.crop((166,0,287,122));willow=willow.crop(willow.getbbox());reeds=G0.crop((246,0,287,122));reeds=max_part(reeds);boat=max_part(G0.crop((284,60,342,122)));mill=max_part(G0.crop((341,0,468,122)))
house,stall,windmill,well,baskets=V;cottage=house.crop((92,0,154,89));cottage=cottage.crop(cottage.getbbox())
castle=key('castle');keep=key('keep');oak=key('oak')
K=key('crags',(0,0,130,176),(200,2),True);CR=key('crags',(140,0,300,176),(200,2),True);M=key('crags',(340,0,480,176),(200,2),True)
def crags():        # to its tip, and the other side of it in the shadow
    t=min(range(CR.width),key=lambda x:next((y for y in range(CR.height) if CR.getpixel((x,y))[3]),999));l=CR.crop((0,0,t+1,CR.height));r=colours(flip(l),lambda v:mix(v,hx('6f8fb8'),.42) if min(v[:3])>200 else mix(v,hx('1e2a44'),.5))
    o=Image.new('RGBA',(l.width*2-1,CR.height),none);o.paste(r,(l.width-1,0));o.alpha_composite(l,(0,0));return o
crag=crags()
P={};SP={}
def add(place,layer,im,y=None,speed=None,sprites=None):P.setdefault(place,{})[layer]=(im,y,speed,sprites or [])
def side(items,W=1040,H=70):
    o=Image.new('RGBA',(W,H),none)
    for t,x,*d in items:put(o,t,x,H-8-t.height+(d[0] if d else 0))
    return o
SIDE=120-62*U        # where the row along the road begins
FOREST=lambda H:24+(132-H)*U
def LIVE(place,layer,name,im,n,ms,at):
    """something that moves, on a layer: n pictures side by side, ms for each, where its corner is on the layer"""
    SP[name]=im;P[place][layer][3].append(dict(id=name,n=n,ms=ms,x=at[0],y=at[1]))
def house_at(x,h):      # the smoke stands on the chimney
    c=next(i for i in range(h.width) if h.getpixel((i,1))[3]);im=P['village']['forest'][0];y=next(y for y in range(im.height) if im.getpixel((x+c+6,y))[3]);return x+c-1,y-22
# ---- the hills without their castle, for where another one stands
def bare():
    h=hills();p=h.load();G=[hx(k) for k in('96bdae','7394a3','739b9d')];wall=[hx(k) for k in('b0acc0','8289a7','77819e','737187','67798d')]
    for x in range(188,300):
        for y in range(0,59):
            if p[x,y][3]:p[x,y]=none
        # the top of the hill, round, without the foot of the walls
        y0=round(59+5*((x-244)/56)**2)
        for y in range(y0,74):
            if not p[x,y][3] or p[x,y] in wall or y<66 and p[x,y] not in G:p[x,y]=G[0] if x<250 else G[1]
        for y in range(59,y0):p[x,y]=none
        p[x,y0]=hx('586c7b')
    return h
# ---- the village
v,_=strip(760,132,112,[(T[1],0),(house,30,4),(T[4],180),(T[3],236),(windmill,300,4),(T[4],372),(cottage,452,4),(T[0],506),(T[5],600),(flip(house),618,4)])
add('village','forest',v)
SMOKE=Image.open('../docs/map-references/medieval-kingdom/sprites/smoke.png').convert('RGBA')
LIVE('village','forest','smoke',SMOKE,12,180,house_at(30,house))
add('village','roadside',side([(garden(),16,2),(sheep(1),150),(sheep(),196),(hay,260),(stall,350),(flower,450),(sign,530),(well,610),(poppy,694),(fence,760),(fence,794),(sheep(1),842),(flip(sheep()),890),(baskets,944,2),(flower,990)]),SIDE)
# ---- the river: the far bank, water, and tongues of land where the bridge stands
def river():
    W,H=760,150;far=lambda x:round(104+2*math.sin(x/W*math.tau*3));o=Image.new('RGBA',(W,H),none)
    for t,x in((T[0],-30),(T[5],70),(T[4],300),(T[2],430),(T[3],690)):put(o,t,x,far(x%W)-t.height+3)
    bank(o,far,GRASS,4);water(o,112,H,6)
    L=[(150,34),(296,40),(560,96)]                          # middle and half the width of the land in the water
    land=lambda x:min((116+max(0,(abs((x-m+W/2)%W-W/2)/w)**4*34) for m,w in L))
    p=o.load();r=random.Random(9)
    for x in range(W):
        y0=round(land(x))+r.choice((0,0,1))
        for y in range(y0,H):p[x,y]=GRASS[0] if y==y0 else GRASS[3] if y<y0+3 else GRASS[2] if y<y0+8 else GRASS[1]
    put(o,bridge,154,122-bridge.height);put(o,willow,492,122-willow.height);put(o,mill,572,126-mill.height);put(o,boat,376,142-boat.height);put(o,reeds,30,146-reeds.height);return o
add('river','forest',river(),FOREST(150)-5)
add('river','roadside',side([(reeds,10),(flower,110),(stone,170),(reeds,300),(grass,344),(sign,430),(fence,560),(fence,594),(flower,650),(fern,730),(reeds,840),(rock,892),(poppy,960)],H=78),120-70*U)
# ---- the castle in its moat
def moat():
    W,H=640,190;c=air(castle,'b4dcf0',.10);far=lambda x:round(136+2*math.sin(x/W*math.tau*3));C=[hx(k) for k in('3f7470','548a7c','6ba088','86b698')]
    o=Image.new('RGBA',(W,H),none);w=wood();q=w.crop((0,0,560,54));put(o,q,0,far(0)-52);put(o,w.crop((0,0,80,54)),560,far(0)-52);bank(o,far,C,8);water(o,143,H,12)
    x0,y0=300-c.width//2,166-c.height;p=o.load()        # its light on the water
    for y in range(166,H):
        for x in range(x0+8,x0+c.width-8):
            if (y*7+x//9)%3 and p[x,y]==WATER[2]:p[x,y]=hx('5f9fd2')
    put(o,c,x0,y0);return o
add('castle','hills',bare());add('castle','wood',moat(),118-190*U,.36)
f,_=strip(760,132,116,[(T[4],20),(T[5],70),(T[3],330),(T[4],590),(T[1],640),(T[5],676)]);add('castle','forest',f)
add('castle','roadside',side([(pennant(),24),(flower,60),(fence,170),(fence,204),(pennant(),250),(poppy,330),(stone,410),(sign,500),(pennant(),600),(flower,634),(hay,720),(fern,810),(pennant(),900),(fence,930)]),SIDE)
# ---- the great tree
def deep():
    a=wood();b=Image.new('RGBA',(560,84),none);b.paste(a,(0,12));t=wood();q=Image.new('RGBA',(560,84),none);put(q,t.crop((0,0,560,50)),37,0);q=air(q,'8fc0ac',.35);q.alpha_composite(b);return q
add('tree','wood',deep(),72-12*U)
H=196;o=Image.new('RGBA',(760,H),none);f,_=strip(760,H,176,[(T[2],250),(T[0],300),(T[1],372),(T[5],420),(T[4],452),(T[3],500),(T[2],540),(T[0],590),(T[5],-40),(T[4],700),(oak,14,8)]);add('tree','forest',f,FOREST(196))
add('tree','roadside',side([(shroom,20),(ferns[0],110),(log,210),(ferns[1],330),(poppy,420),(stump,490,2),(ferns[2],590),(shroom,700),(sign,800),(flip(log),860,1),(ferns[0],970)],H=80),120-72*U)
# ---- the mountains; far away, very small, the castle of the dragon
def behind(h,q,y):
    """it stands behind the top of the hill, so that its rock grows out of it"""
    o=Image.new('RGBA',h.size,none);put(o,q,245-q.width//2,y-q.height);o.alpha_composite(h);return o
def farkeep(k,t,y=61):
    return behind(bare(),air(small(keep,k),'8aa6c4',t),y+9)
def rocks(W=700,H=170):
    o=Image.new('RGBA',(W,H),none);a=air(crag,'b4d2e4',.34);b=air(flip(small(crag,.74)),'b4d2e4',.46);top=lambda x:round(148+3*math.sin(x/W*math.tau*2));C=[hx(k) for k in('3f7470','548a7c','6ba088','86b698')]
    for t,x in((b,210),(b,-90),(small(b,.8),560)):put(o,t,x,148-t.height+10)
    put(o,a,20,148-a.height+12);put(o,a,390,148-a.height+26)
    o=tidy(o,30);w=wood();w=w.crop((0,0,560,60));put(o,w,0,96);put(o,w.crop((0,0,140,60)),560,96);return bank(o,top,C,8)
add('mountains','hills',farkeep(.26,.5));add('mountains','wood',rocks(),72+(72-170)*U+4,.36)
f,_=strip(760,132,112,[(T[2],10),(T[5],60),(T[0],210),(T[5],262),(T[4],420),(T[2],560),(T[0],610),(T[5],664)]);add('mountains','forest',f)
big=Image.new('RGBA',(76,44),none);put(big,flip(rock),0,44-rock.height);put(big,rock,30,44-rock.height);put(big,stone,20,44-stone.height)
add('mountains','roadside',side([(big,10),(fern,130),(grass,240),(rock,330),(sign,440),(stone,520),(flower,600),(big,690),(fern,800),(fence,880),(fence,914),(rock,980)]),SIDE)
# ---- the waterfall, which really falls
CLIFF=Image.new('RGBA',(45+121,167),none);CLIFF.paste(flip(K.crop((76,0,121,167))),(0,0));CLIFF.paste(K,(45,0))
def fall():
    H=196;f,_=strip(760,H,176,[(CLIFF,20,14),(T[2],-26),(T[0],182),(T[5],232),(T[4],330),(small(CLIFF,.62),470,8),(T[3],440),(T[0],566),(T[5],614),(T[2],690)]);return f
f=fall()
add('waterfall','hills',farkeep(.34,.42));add('waterfall','wood',rocks(),72+(72-170)*U+4,.36);add('waterfall','forest',f,FOREST(196))
def kpos():         # where the cliff came to stand on its layer
    for y in range(-5,60):
        if all(0<=y+j<196 and f.getpixel((20+45+50+i,y+j))==K.getpixel((50+i,j)) for i in range(0,20,3) for j in range(70,110,7)):return y
    raise SystemExit('where is the waterfall?')
y=kpos();c=K.load();top0=next(j for j in range(30,80) if c[60,j][3] and c[60,j][2]>170)
def falling(n,N=6):
    h=128-top0;o=Image.new('RGBA',(34,h),none);p=o.load();r=random.Random(4)
    for _ in range(40):
        x,j,l,k=r.randrange(34),r.randrange(h),r.randint(5,13),r.choice((0,1,1,2))
        for i in range(l):
            q=(j+i+n*h//N)%h;v=c[44+x,top0+q]
            if v[3] and v[2]>150 and v[2]>v[0]+18:p[x,q]=hx(('f2fbff','c4e6fa','7db4dc')[k])
    return o
LIVE('waterfall','forest','water',row([falling(n) for n in range(6)]),6,90,(20+45+44,y+top0))
add('waterfall','roadside',side([(big,10),(reeds,120),(flower,180),(rock,260),(fern,340),(sign,440),(stone,520),(reeds,600),(poppy,690),(big,780),(fence,880),(fence,914),(grass,980)],H=78),120-70*U)
# ---- the mine
f,_=strip(760,176,156,[(T[2],420),(T[0],470),(small(crag,.72),60,14),(small(crag,.55),560,12),(M,96,44),(T[0],206),(T[5],246),(T[5],70),(T[4],330),(T[5],520),(T[1],660),(T[0],-10)])
add('mine','hills',farkeep(.30,.46));add('mine','wood',rocks(),72+(72-170)*U+4,.36);add('mine','forest',f,FOREST(176))
def logs():
    o=Image.new('RGBA',(108,64),none);a=small(log,.62)
    for x,y in((0,64),(54,64),(27,64-a.height+9)):put(o,a,x,y-a.height)
    return o
Y=78-8-40
add('mine','roadside',side([(cart(),30),(rock,96),(logs(),200,1),(stump,330,2),(sign,440),(stone,520),(cart(),640),(big,720),(fern,820),(fence,900),(rock,980)],H=78),120-70*U)
LIVE('mine','roadside','fire',row([fire(n) for n in range(6)]),6,110,(570,Y));LIVE('mine','roadside','fire',SP['fire'],6,110,(150,Y))
# ---- the land of the dragon, in the evening
dusk1=lambda v:dusk(Image.new('RGBA',(1,1),v[:3]+(255,)),0).getpixel((0,0))
def dusk(im,far):
    """the evening sun: warm and dark, and the further away the more of the colour of the sky"""
    def f(v):
        l=(v[0]*.3+v[1]*.55+v[2]*.15)/255;a=mix(v,(*[round(x*(.35+.8*l)) for x in(210,128,150)],255),.62);a=tuple(round(k*.74) for k in a[:3])+(255,);return mix(a,hx('8e3f56'),far)
    return colours(im.copy(),f)
def evening():
    o=sky();p=o.load();S=[(0,'2b1d49'),(.3,'54285c'),(.5,'8f3459'),(.66,'cf4e4a'),(.8,'ee7d42'),(1,'ffc268')];n=0
    M=[(0,0),(2,1)];B=((0,8,2,10),(12,4,14,6),(3,11,1,9),(15,7,13,5))
    for y in range(o.height):
        for x in range(o.width):
            u=(y+(B[y%4][x%4]-7.5)*.9)/o.height*10;u=max(0,min(10,round(u)))/10;i=next(i for i in range(len(S)-1) if u<=S[i+1][0]);a,b=S[i],S[i+1];p[x,y]=mix(hx(a[1]),hx(b[1]),(u-a[0])/(b[0]-a[0]))
    return o
hi,lo=clouds();Cc=dict(sky=evening(),high=dusk(hi,.42),clouds=dusk(lo,.34),peaks=dusk(peaks(),.42))
def tall(k,up):         # with room above it, for the castle that comes near
    b=dusk(bare(),.26);q=colours(small(keep,k),lambda v:v if v[0]>v[2]+60 else mix(v,hx('3c1c3c'),.3));o=Image.new('RGBA',(480,128+up),none);o.paste(b,(0,up));return behind(o,q,up+(86 if k>.7 else 78))
def dead():         # old trees without a leaf
    im=Image.new('RGBA',(70,104),none);d=ImageDraw.Draw(im);r=random.Random(11)
    def arm(x,y,a,l,w):
        if l<6:return
        x2,y2=x+math.cos(a)*l,y+math.sin(a)*l;L.append((x,y,x2,y2,w))
        for k in((-.5,.42) if w>1.6 else (-.45,.5)):arm(x2,y2,a+k*r.uniform(.7,1.3),l*r.uniform(.6,.78),w*.62)
    L=[];arm(35,104,-1.62,32,8)
    for g,c in((2,'150f1c'),(0,'43303f')):
        for x,y,x2,y2,w in L:
            for i in range(41):u=i/40;q=(w*(1-.3*u)+g)/2;X,Yy=x+(x2-x)*u,y+(y2-y)*u;d.ellipse((X-q,Yy-q,X+q,Yy+q),fill=hx(c))
    for x,y,x2,y2,w in L:
        if w>3:d.line((x-w*.22,y,x2-w*.15,y2),fill=hx('7a5560'))
    return tidy(im.crop(im.getbbox()))
dim=lambda im:colours(im.copy(),lambda v:mix(mix(v,dusk1(v),.55),hx('2a1a2c'),.22))
D=dead();DD=flip(D);dw=dusk(wood(),.12);df,_=strip(760,132,112,[(T[2],16),(T[5],64),(D,150),(T[0],282),(small(crag,.36),390,8),(DD,500),(T[5],560),(T[2],640),(T[0],690)])
torch=Image.new('RGBA',(12,60),none);d_=ImageDraw.Draw(torch);d_.rectangle((3,18,8,59),fill=hx('17101a'));d_.rectangle((4,19,7,58),fill=hx('5a3a2c'));d_.line((4,19,4,58),fill=hx('8a5c40'));d_.rectangle((1,14,10,21),fill=hx('17101a'));d_.rectangle((2,15,9,20),fill=hx('4a4552'));d_.line((2,16,9,16),fill=hx('8a8296'))
flame=lambda n:fire(n).crop((6,4,28,31))
db=[(torch,40),(dusk(rock,0),110),(dusk(grass,0),200),(torch,300),(dusk(big,0),360),(dim(sign),450),(torch,560),(dusk(fern,0),640),(dusk(stone,0),720),(torch,820),(dusk(grass,0),880),(dusk(rock,0),960)]
for place,k,up in(('dragon-far',.5,12),('dragon',.86,84)):
    for n,im in Cc.items():add(place,n,im)
    add(place,'hills',tall(k,up),17-up*U);add(place,'wood',dw);add(place,'forest',colours(dusk(df,0),lambda v:mix(v,hx('1c1226'),.38)));add(place,'road',dim(ground()));add(place,'soil',dim(soil()));add(place,'roadside',side(db,H=90),120-82*U)
    for x in(40,300,560,820):LIVE(place,'roadside','flame',row([flame(n) for n in range(6)]),6,110,(x-5,90-8-60-9))
SP['flying']=row([flying(n) for n in range(8)])
if __name__=='__main__':
    import shutil,hashlib
    shutil.rmtree(OUT,ignore_errors=True);os.makedirs(OUT);base={m['id']:m for m in json.load(open('scenery/meta.json'))['layers']};files={};M={}
    for place,L in P.items():
        for n,(im,y,speed,live) in L.items():
            h=hashlib.md5(im.tobytes()).hexdigest()
            if h not in files:
                files[h]=f'{place}-{n}';(im.convert('RGB').quantize(255,dither=0) if n in('sky','soil') else im).save(f'{OUT}/{files[h]}.png',optimize=True)
            b=base[n];M.setdefault(place,{})[n]=dict(file=files[h],w=im.width,h=im.height,y=round(b['y'] if y is None else y,2),speed=speed or b['speed'],drift=b['drift'],live=live)
    live={}
    for n,im in SP.items():
        im.save(f'{OUT}/live-{n}.png',optimize=True);k={'flying':8,'smoke':12}.get(n,6);live[n]=dict(file=f'live-{n}',w=im.width//k,h=im.height,n=k)
    json.dump(dict(skies={'dragon':'#2b1d49','dragon-far':'#2b1d49'},places=M,live=live),open(f'{OUT}/meta.json','w'),indent=1);print(len(files),'layers',{k:list(v) for k,v in M.items()})
