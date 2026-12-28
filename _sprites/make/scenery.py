"""the scenery of the medieval world, in layers that repeat, each with its own speed. The pictures in source/scene/ come from Retro Diffusion; here they are cut out,
sorted, joined to strips without a seam and put at their depth. One pixel is 68/94 of a unit, like the figures. Run in _sprites: python3 make/scenery.py"""
from PIL import Image
import json,math,random
none=(0,0,0,0);hx=lambda h:tuple(int(h[i:i+2],16) for i in(0,2,4))+(255,);U=68/94
def cut(name):
    """a picture without its background, which is one colour, also where it shines through"""
    im=Image.open(f'source/scene/{name}.png').convert('RGBA');p=im.load();bg=p[0,0];W,H=im.size
    for y in range(H):
        for x in range(W):
            r,g,b,_=p[x,y];pink=bg[0]>bg[1]+90 and r>g+45 and b>g+30
            if p[x,y]==bg or pink:p[x,y]=none
    return im
def things(im,top,bottom,gap=3):
    """what stands in a row, by itself, from left to right"""
    p=im.load();cols=[any(p[x,y][3] for y in range(top,bottom)) for x in range(im.width)];o=[];x=0
    while x<im.width:
        if cols[x]:
            e=x
            while e<im.width and any(cols[e:e+gap]):e+=1
            if e-x>4:c=im.crop((x,0,e,bottom));o.append(c.crop(c.getbbox()))
            x=e
        x+=1
    return o
def put(o,im,x,y):
    """also over the edge, on the other side"""
    for k in(-o.width,0,o.width):
        if x+k<o.width and x+k+im.width>0:o.alpha_composite(im,(max(0,x+k),max(0,y)),(max(0,-x-k),max(0,-y)))
def max_part(im):
    """only the biggest thing in the picture"""
    p=im.load();left={(x,y) for x in range(im.width) for y in range(im.height) if p[x,y][3]};best=set()
    while left:
        g={left.pop()};t=list(g)
        while t:
            x,y=t.pop()
            for q in [(x+i,y+j) for i in(-1,0,1) for j in(-1,0,1)]:
                if q in left:left.remove(q);g.add(q);t.append(q)
        if len(g)>len(best):best=g
    for x in range(im.width):
        for y in range(im.height):
            if (x,y) not in best:p[x,y]=none
    return im.crop(im.getbbox())
def near(c,L):return min(L,key=lambda k:sum((k[i]-c[i])**2 for i in range(3)))
def colours(im,f):
    p=im.load();done={}
    for y in range(im.height):
        for x in range(im.width):
            v=p[x,y]
            if v[3]:
                if v not in done:done[v]=f(v)
                p[x,y]=done[v]
    return im
mix=lambda a,b,t:tuple(round(a[i]+(b[i]-a[i])*t) for i in range(3))+(255,)
def join(im,over):
    """so that the end goes on into the beginning: both lie over each other, and are cut where they differ least"""
    W,H=im.size;w=W-over;p=im.load();o=im.crop((0,0,w,H));q=o.load();INF=1e9
    d=lambda x,y:sum(abs(p[x,y][i]-p[w+x,y][i]) for i in range(4))
    C=[[d(x,0) for x in range(over)]];B=[]
    for y in range(1,H):
        row=[];b=[]
        for x in range(over):
            k=min((k for k in(x-1,x,x+1) if 0<=k<over),key=lambda k:C[-1][k]);row.append(C[-1][k]+d(x,y));b.append(k)
        C.append(row);B.append(b)
    x=min(range(over),key=lambda k:C[-1][k])
    for y in range(H-1,-1,-1):
        for i in range(x):q[i,y]=p[w+i,y]
        if y:x=B[y-1][x]
    return o
# ---- the sky: bands that go into each other in a pattern of dots
BAYER=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]]
SKY=[hx(k) for k in('63b4ee','72bff2','84caf4','98d5f6','addff6','c3e8f3','d8f0e8','e9f4de')]
def sky():
    W,H=16,256;o=Image.new('RGBA',(W,H));p=o.load()
    for y in range(H):
        t=y/(H-1)*(len(SKY)-1);n=int(t);f=max(0,min(1,(t-n-.3)/.4))         # plain, and dots only between two bands
        for x in range(W):p[x,y]=SKY[min(len(SKY)-1,n+(f*16>BAYER[y%4][x%4]+.5))]
    return o
def clouds():
    a=cut('clouds');P=[]
    top,low=things(a.crop((0,0,384,64)),0,64),things(a.crop((0,84,384,128)),0,40)
    mid=a.crop((178,58,262,86));mid=mid.crop(mid.getbbox())
    big=[c for c in top if c.width>80];thin=[c for c in low if c.width>40]
    near=Image.new('RGBA',(620,96),none);put(near,big[0],24,8);put(near,mid,236,52);put(near,big[1],400,22)
    high=Image.new('RGBA',(520,80),none);put(high,thin[0],30,46);put(high,mid,190,8);put(high,thin[-1],372,34)
    return colours(high,lambda c:mix(c,hx('98d5f6'),.35)),near
def peaks():
    a=cut('peaks');p=a.load();W=506;o=Image.new('RGBA',(W,112),none);q=o.load();t=min(y for y in range(112) if p[479,y][3])
    for x in range(480,W):                    # the last slope goes on to the ground
        y0=t+round((x-479)*.8)
        for y in range(y0,112):q[x,y]=hx('84a4bc') if y==y0 else hx('ccdfe2')
    o.alpha_composite(a);return colours(o,lambda c:mix(c,hx('b4dcf0'),.3))
def hills():
    a=cut('hills');W,H=a.size;o=a.copy();q=o.load()
    # the church moves to the hill over the joint: out of its walls, without what is round it
    c=a.crop((429,49,449,75));k=c.load();air=[hx(v) for v in('8bb7ba','79a0a4','8db6a2','638596','638e8e','547b81')];air.append(hx('b5c7c1'))
    out={(x,y) for x in range(20) for y in range(26) if (x in(0,19) or y==0) and (k[x,y] in air or not k[x,y][3])};t=list(out)
    while t:            # from the edge of the picture inwards, so that what is light in the walls stays
        x,y=t.pop()
        for z in((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
            if z not in out and 0<=z[0]<20 and 0<=z[1]<26 and (k[z] in air or not k[z][3]):out.add(z);t.append(z)
    for x,y in out:k[x,y]=none
    for x in range(20):
        for y in range(8,26):
            if (x,y) not in out and not k[x,y][3]:k[x,y]=hx('aca2b8')
    c=max_part(c)
    for x in range(422,452):
        for y in range(44,77):q[x,y]=a.getpixel((420,min(H-1,y+round((x-420)/32*3))))
    # that hill: it begins and ends in the lines that are there
    LEFT,RIGHT,TOP=(-64,90),(98,100),50;ease=lambda u:(1-math.cos(math.pi*min(1,u)))/2;edge={}
    for x in range(LEFT[0],RIGHT[0]+1):
        e=LEFT if x<0 else RIGHT;y0=edge[x]=round(TOP+(e[1]-TOP)*ease(max(0,abs(x+4)-17)/(abs(e[0]+4)-17)))        # level where the church stands
        for y in range(y0,H):
            sun=x<6-(y-TOP)*.35+3*math.sin(y/5);v='384c5a' if y==y0 else '8db6a2' if sun else '79a0a4' if y<y0+16-x*.10+2*math.sin(x/13) else '638596'
            if x<0 and y>112-(x+64)*.2:v='638596'
            q[x%W,y]=hx(v)
    for n,(x0,x1) in enumerate(((-44,-14),(-36,2))):        # field paths on it
        for x in range(x0,x1):
            y=edge[x]+9+n*13+(x-x0)//4
            if q[x%W,y]==hx('8db6a2'):q[x%W,y]=hx('79a0a4')
    x0=-c.width//2-4;put(o,c,x0,TOP+2-c.height)
    for x,w,t in((x0-4,6,4),(x0+c.width-3,8,5)):        # bushes at its walls, down into the grass
        for i in range(w):
            for y in range(TOP+1-round(t*math.sin((i+.7)/(w+.4)*math.pi)),TOP+2):q[(x+i)%W,y]=hx('547b81' if (i*3+y)%5==0 or y==TOP+1 else '638e8e')
    ink=[hx(k) for k in('26303e','2d3845','1b202a','384c5a','394358','4d546b')]
    # far away nothing is black; and the air makes it lighter towards the horizon
    return colours(o,lambda c:mix(c,hx('7c97a8'),.55) if c in ink else mix(c,hx('c4e2ea'),.16))
TREES=None
def trees():
    """tall pine, oak, pine, birch, bush, small pine: without the roots"""
    global TREES
    TREES=TREES or [t for t in things(cut('trees').crop((0,0,480,107)),0,107) if t.height>20];return TREES
GRASS=[hx(k) for k in('1f4a3a','2f6b3b','3f8443','57a048')]
def bank(o,top,C,seed):
    """grass that the trees stand in: blades at its edge, light above, darker below"""
    r=random.Random(seed);W=o.width;p=o.load();hi=[r.choice((0,0,1,1,2,3)) for _ in range(W)]
    for x in range(W):
        y0=top(x)-hi[x]
        for y in range(y0,o.height):
            e=y-top(x);p[x,y]=C[0] if y==y0 else C[3] if e<4+hi[(x*7)%W]%3 else C[2] if e<9+hi[(x*5)%W] else C[1]
    for _ in range(W//5):
        x,y=r.randrange(W),r.randrange(o.height)
        if y>top(x)+3 and y<o.height-3:p[x,y]=p[x,y-1]=C[2 if y>top(x)+9 else 1]
    return o
def forest():
    T=trees();W,H=760,132;o=Image.new('RGBA',(W,H),none);top=lambda x:round(112+3*math.sin(x/W*math.tau*2)+2*math.sin(x/W*math.tau*5))
    for n,x in((2,16),(5,66),(4,112),(1,262),(3,372),(4,404),(0,520),(5,574),(2,600)):put(o,T[n],x,top((x+T[n].width//2)%W)-T[n].height+3)
    return bank(o,top,GRASS,3)
def wood():
    """the wood behind: the same trees, smaller, and in the few colours of the distance"""
    T=trees();W,H=560,72;o=Image.new('RGBA',(W,H),none);r=random.Random(5);top=lambda x:round(55+2*math.sin(x/W*math.tau*3))
    C=[hx(k) for k in('3f7470','548a7c','6ba088','86b698')]
    def small(t,k):
        s=t.resize((max(1,round(t.width*k)),max(1,round(t.height*k))),Image.BOX);p=s.load()
        for y in range(s.height):
            for x in range(s.width):
                v=p[x,y];l=sum(v[:3])/3;p[x,y]=none if v[3]<128 else C[0 if l<42 else 1 if l<66 else 2 if l<98 else 3]
        return s
    x=0
    while x<W-6:
        n=r.choice((0,2,2,5,0,1,4));s=small(T[n],{0:.42,2:.42,5:.6,1:.44,4:.4}[n]*r.uniform(.8,1.1));put(o,s,x,top(x%W)-s.height+3);x+=round(s.width*r.uniform(.62,1.25))
    return bank(o,top,C,8)
def ground():
    a=Image.open('source/scene/ground.png').convert('RGBA');p=a.load();bg=p[0,0]
    for y in range(a.height):
        for x in range(a.width):
            v=p[x,y]
            if v==bg or v[2]>v[1]+8 and y<70:p[x,y]=none        # the sky, also between the blades
    return join(a.crop((0,46,384,128)),64)
def soil():
    """the earth below, where the words lie: quiet, seamless to all sides"""
    g=ground();c=g.load();base=c[0,g.height-1];W,H=192,96;o=Image.new('RGBA',(W,H),base);p=o.load();r=random.Random(11)
    dark,light,lit=mix(base,hx('000000'),.22),mix(base,hx('8a5a3a'),.3),mix(base,hx('b98a5e'),.42)
    for _ in range(44):
        x,y,w=r.randrange(W),r.randrange(H),r.randint(4,13);big=w>9
        for j in range(3 if big else 2):
            for i in range(j%2,w-j%2):p[(x+i)%W,(y+j)%H]=dark if j==(2 if big else 1) else light
        if big:
            for i in range(2,w-4):p[(x+i)%W,y%H]=lit
    return o
def roadside():
    T=things(cut('roadside'),0,64);print('roadside',[t.size for t in T]);sign,fence,rock,grass,poppy,flower,stone,fern,hay=T
    o=Image.new('RGBA',(1040,60),none);F=52
    for t,x in((poppy,20),(fern,118),(rock,236),(flower,300),(sign,420),(grass,474),(fence,600),(fence,634),(fence,668),(poppy,700),(hay,806),(flower,868),(fern,968)):put(o,t,x,F-t.height)
    return o
def layers():
    high,near=clouds();G=74+46*U
    return [('sky',sky(),-122,0,0,0),('high',high,-112,.04,260,0),('clouds',near,-62,.08,190,0),('peaks',peaks(),-3,.12,0,0),('hills',hills(),17,.24,0,0),('wood',wood(),72,.42,0,0),
            ('forest',forest(),24,.68,0,0),('soil',soil(),150,1,0,1),('road',ground(),G,1,0,0),('roadside',roadside(),120-52*U,1,0,0)]
if __name__=='__main__':
    M=[]
    for n,im,y,speed,drift,deep in layers():
        c=im.convert('RGB').quantize(255,dither=0) if n in('sky','soil') else im
        c.save(f'scenery/{n}.png',optimize=True);M.append(dict(id=n,w=im.width,h=im.height,y=round(y,2),speed=speed,drift=drift,deep=bool(deep)))
    json.dump(dict(px=[68,94],sky='#63b4ee',layers=M),open('scenery/meta.json','w'),indent=1);print([(m['id'],m['w'],m['h'],m['y']) for m in M])
