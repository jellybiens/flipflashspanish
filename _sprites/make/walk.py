"""the walk: 16 pictures, the legs drawn here. Run in _sprites: python3 make/walk.py man (or woman)"""
from body import *
S=6;TAU=math.pi*2
BLK=(4,1,2,255);T=[(55,27,22,255),(94,53,38,255),(120,72,44,255)];B=[(80,42,30,255),(119,72,42,255),(149,93,51,255)]
TF=[(43,20,18,255),(68,36,28,255),(86,50,34,255)];BF=[(62,33,26,255),(94,54,36,255),(119,72,42,255)]
CAPE=(78,45,90,255)
HIPIN=3.2;HIP=48.3;GAP=9;STEP=9;STANCE=.55;LIFT=2.6;HIPY=66.5;L1=13.1;L2=13.1;ANK=5.6
KEYS=[(.625,-10.8,9,58),(.75,-4,8.2,42),(.875,7.6,6.6,-6)]   # the man of the example, first to third picture after the push: ankle from the hip, its height, turn of the foot
SHIFT=4   # the picture of the upper body in which the sword arm is back, for the moment the near foot lands
if WHO=='woman':
    T=[(74,38,28,255),(112,68,42,255),(135,84,48,255)];B=[(60,31,24,255),(101,53,39,255),(135,84,48,255)]
    TF=[(56,28,22,255),(84,48,32,255),(104,62,38,255)];BF=[(48,24,20,255),(76,40,30,255),(101,60,37,255)]
    CAPE=(73,46,95,255);HIP=49;SHIFT=3
    KEYS=[(.625,-11.2,11,64),(.75,-4,9.6,46),(.875,7.6,7,-6)]   # as in the female example: the heel comes up higher behind
TOEX,HEELX=6,-4
def ankle_of(x,a):
    """the ankle of a foot on the ground whose sole's middle is at x: it turns about the toe when it leaves, about the heel when it lands"""
    px=TOEX if a>0 else HEELX
    X,Y=rot(-1-px,-ANK,a);return x+px+X,-Y
def stance(p):
    x=STEP*(1-4*p);a=0
    if p<.07:a=-15*(1-p/.07)
    if p>.32:a=27*((p-.32)/.18)**1.3
    X,Hh=ankle_of(x,a);return X,Hh,a
def foot(p):
    p%=1
    if p<=.5:return stance(p)
    e=stance(.5);s0=stance(1e-6);b=stance(.4375);n=stance(.0625)
    K=[(.4375,)+b,(.5,)+e]+KEYS+[(1.,)+s0,(1.0625,)+n]
    for i in range(1,len(K)-2):
        if K[i][0]<=p<=K[i+1][0]:
            t0,t1=K[i][0],K[i+1][0];u=(p-t0)/(t1-t0);r=[]
            for c in(1,2,3):
                m0=(K[i+1][c]-K[i-1][c])/(K[i+1][0]-K[i-1][0])*(t1-t0);m1=(K[i+2][c]-K[i][c])/(K[i+2][0]-K[i][0])*(t1-t0)
                r.append((2*u**3-3*u*u+1)*K[i][c]+(u**3-2*u*u+u)*m0+(-2*u**3+3*u*u)*K[i+1][c]+(u**3-u*u)*m1)
            return tuple(r)
def rot(x,y,a):
    c,s=math.cos(math.radians(a)),math.sin(math.radians(a));return x*c-y*s,x*s+y*c
def leg(p,hx,bob,tr,bt,up):
    FL=FLOOR-up
    X0,h,a=foot(p);SOLE=((-4.8,0),(7.4,0),(7.4,-2.6),(-4.8,-5))
    low=max(rot(lx+1,ly+ANK,a)[1] for lx,ly in SOLE)
    h=max(h,low) if p%1>.5 else h
    def F(lx,ly):
        X,Y=rot(lx+1,ly+ANK,a);return hx+X0+X,FL-1-h+Y
    ax,ay=F(-1,-ANK);HX,HY=hx+(HIPIN*min(1,max(0,-X0/9)) if not up else 0),HIPY+bob-up*.7
    dx,dy=ax-HX,ay-HY;d=min(math.hypot(dx,dy),L1+L2-.05);t=math.atan2(dy,dx);k=math.acos((L1*L1+d*d-L2*L2)/(2*L1*d))
    kx,ky=HX+L1*math.cos(t-k),HY+L1*math.sin(t-k)
    lx=HX+(ax-HX)*L1/(L1+L2);kx=lx+(kx-lx)*.72
    im=Image.new('L',(W*S,H*S),0);D=ImageDraw.Draw(im)
    def cap(x0,y0,r0,x1,y1,r1,v):
        n=24
        for i in range(n+1):
            u=i/n;X,Y,R=x0+(x1-x0)*u,y0+(y1-y0)*u,r0+(r1-r0)*u;D.ellipse([(X-R)*S,(Y-R)*S,(X+R)*S,(Y+R)*S],fill=v)
    cap(HX,HY,5,kx,ky,4.3,20);cap(kx,ky,4.3,ax,ay,3.6,20)
    # light down the front, dark behind
    cap(HX+.8,HY,1.7,kx+1,ky-.2,1.5,30);cap(kx+1,ky,1.5,ax+.8,ay,1,30)
    cap(HX-3.9,HY,1.1,kx-3.2,ky+.4,1.1,10);cap(kx-3.1,ky+.6,1.1,ax-2.6,ay,1,10)
    # the boot: the shaft goes with the shin, the foot with the ground
    ux,uy=(kx-ax)/L2,(ky-ay)/L2;nx,ny=-uy,ux
    P=lambda s,w:((ax+ux*s+nx*w)*S,(ay+uy*s+ny*w)*S)
    D.polygon([P(-2,-4),P(6,-4.8),P(6,4.8),P(-2,4)],fill=50);D.polygon([P(1,.2),P(5,.2),P(5,3.4),P(1,3)],fill=60)
    q=[F(*v) for v in((-4.8,-.6),(-4.8,-5),(-4,-6.5),(3.4,-6.5),(5,-5.4),(6.8,-4.6),(7.6,-3.2),(7.6,-.6),(6.6,0),(-4,0))]
    D.polygon([(X*S,Y*S) for X,Y in q],fill=50)
    D.polygon([(X*S,Y*S) for X,Y in[F(.6,-1.4),F(.6,-3.8),F(4.6,-4.4),F(6.4,-3.6),F(6.4,-1.4)]],fill=60)
    D.polygon([(X*S,Y*S) for X,Y in[F(-4.8,0),F(-4.8,-1.1),F(7.6,-1.1),F(7.6,0)]],fill=40)
    # line at the top of the boot and above the foot
    def line(a,b):D.line([a,b],fill=1,width=int(S*1.15))
    line(P(6.2,-5),P(6.2,5));e=[F(-4.6,-5.2),F(4.6,-5.4)];line((e[0][0]*S,e[0][1]*S),(e[1][0]*S,e[1][1]*S))
    pal={1:BLK,10:tr[0],20:tr[1],30:tr[2],40:bt[0],50:bt[1],60:bt[2]}
    o=Image.new('RGBA',(W,H),(0,0,0,0));src=im.load();fill={}
    for y in range(56,H):
        for xx in range(20,85):
            c={}
            for j in range(S):
                for i in range(S):
                    v=src[xx*S+i,y*S+j];c[v]=c.get(v,0)+1
            if c.get(0,0)<=S*S/2:
                c.pop(0,None);fill[xx,y]=pal[max(c,key=c.get)]
    for q0,v in fill.items():o.putpixel(q0,v)
    for (X,Y) in list(fill):
        for n in((X+1,Y),(X-1,Y),(X,Y+1),(X,Y-1)):
            if n not in fill and n[1]<FL and not (n[1]==Y==FL-1):o.putpixel(n,BLK)
    # the sole is dark: the lowest row is the outline
    for X in range(W):
        if (X,FL-1) in fill:o.putpixel((X,FL-1),BLK)
    return o
def parts(g):
    back=Image.new('RGBA',(W,H),(0,0,0,0));front=back.copy();p=g.load();TOP=69
    metal=lambda q:q[3] and min(q[:3])>120 and max(q[:3])-min(q[:3])<40
    gold=lambda q:q[3] and q[0]>170 and not metal(q)
    cape=lambda q:q[3] and q[2]>=q[0]+4 and lum(q)<240
    purple=lambda q:q[3] and q[2]>q[1]+30 and not cape(q);HEM=71
    keep=set()
    for y in range(TOP,H):
        for x in range(28,W):
            q=p[x,y]
            if metal(q) or gold(q) or purple(q) or (cape(q) and x>48 and (WHO=='man' or y<=HEM)):keep.add((x,y))
    # the end of the cape: what is gold or purple and hangs together on the left
    tail={(x,y) for y in range(60,H) for x in range(0,40) if (gold(p[x,y]) or purple(p[x,y]) or cape(p[x,y]) and x<28)}
    st=[q for q in tail if q[0]<26];seen=set(st)
    while st:
        x,y=st.pop()
        for n in((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
            if n in tail and n not in seen and n[0]<31:seen.add(n);st.append(n)
    tail={q for q in seen if q[1]>=TOP};keep-=tail
    left=set(keep)
    while left:   # stray specks
        st=[left.pop()];gr=list(st)
        while st:
            x,y=st.pop()
            for n in[(x+i,y+j) for i in(-1,0,1) for j in(-1,0,1)]:
                if n in left:left.remove(n);st.append(n);gr.append(n)
        if len(gr)<9 and max(y for x,y in gr)>71:keep-=set(gr)
    for (x,y) in keep:
        front.putpixel((x,y),p[x,y])
        for i in(-1,0,1):
            for j in(-1,0,1):
                n=(x+i,y+j)
                if 0<=n[0]<W and n[1]<H and n not in keep and dark(p[n]):front.putpixel(n,p[n])
    # the shield and its edge
    for y in range(H):
        for x in range(W):
            if y<TOP or x>=63 and y<76:
                if y>=TOP and x<68 and not any(gold(p[x+i,y+j]) for i in range(-1,3) for j in range(-2,3)):continue
                if p[x,y][3]:front.putpixel((x,y),p[x,y])
    low={}
    for y in range(TOP,H):
        for x in range(0,49):
            q=p[x,y]
            if x<28 and q[3] and not is_leg(q):back.putpixel((x,y),q)
            elif cape(q):back.putpixel((x,y),q)
            if cape(q) and x>=27:low.setdefault(y,x)
    for q in tail:back.putpixel(q,p[q])
    end=max((y for y in low if y<82),default=78)
    right=0
    for y in range(66,end+1):
        if y not in low:
            if WHO=='man' or y-1 not in low:continue
            low[y]=low[y-1]
        a=low[y]
        for x in range(a,50):back.putpixel((x,y),CAPE)
        if WHO=='woman':
            e=[x for x in range(56,72) if cape(p[x,y])];right=max(e) if e else right
            if right:
                for x in range(50,right+1):back.putpixel((x,y),CAPE)
                back.putpixel((right+1,y),BLK)
    b=back.load()
    for y in range(TOP,H-1):
        for x in range(1,40):
            if not b[x,y][3] and dark(p[x,y]) and any(cape(b[x+i,y+j]) for i in(-1,0,1) for j in(-1,0,1)):b[x,y]=p[x,y]
    for x in range(20,51 if WHO=='man' else 72):
        for y in range(H-1,64,-1):
            if b[x,y][3] and not dark(b[x,y]):
                if y+1<H and not b[x,y+1][3]:b[x,y+1]=BLK
                break
    if WHO=='man':
        for y in range(66,end+2):b[50,y]=BLK
    return back,front
def tidy(im):
    p=im.load();N4=((1,0),(-1,0),(0,1),(0,-1));ins=lambda q:0<=q[0]<W and 0<=q[1]<H
    def groups(ok):
        left={(x,y) for x in range(W) for y in range(H) if ok(p[x,y])}
        while left:
            st=[left.pop()];g=list(st)
            while st:
                x,y=st.pop()
                for i,j in N4:
                    n=(x+i,y+j)
                    if n in left:left.remove(n);st.append(n);g.append(n)
            yield g
    for g in list(groups(lambda q:q[3])):
        if len(g)<40:
            for q in g:p[q]=(0,0,0,0);LOG['loose']+=1
    # one or two coloured pixels on their own at the edge: rubbish left by the drawing
    for g in list(groups(lambda q:q[3] and max(q[:3])>=30)):
        if len(g)<=2 and any(ins((x+i,y+j)) and not p[x+i,y+j][3] for x,y in g for i in(-1,0,1) for j in(-1,0,1)):
            for q in g:p[q]=(0,0,0,0);LOG['loose']+=1
    for _ in range(2):   # line that no longer goes round anything
        for q in [(x,y) for y in range(1,H-1) for x in range(1,W-1) if p[x,y][3] and dark(p[x,y]) and not any(p[x+i,y+j][3] and max(p[x+i,y+j][:3])>=30 for i in(-1,0,1) for j in(-1,0,1))]:
            if any(not p[q[0]+i,q[1]+j][3] for i,j in N4):p[q]=(0,0,0,0);LOG['spur']+=1
    # notches
    for q in [(x,y) for y in range(1,H-1) for x in range(1,W-1) if not p[x,y][3] and sum(1 for i,j in N4 if p[x+i,y+j][3])>=3]:p[q]=BLK;LOG['holes']+=1
    # small holes: filled with what is round them, from the edge inwards
    for g in list(groups(lambda q:not q[3])):
        if len(g)<=HOLE and not any(x in(0,W-1) or y in(0,H-1) for x,y in g):
            for q in g:p[q]=BLK;LOG['holes']+=1
    # a coloured pixel at the open air: the line round the figure is missing there
    add=set()
    for y in range(H):
        for x in range(W):
            if p[x,y][3] and max(p[x,y][:3])>=40:
                for i,j in N4:
                    n=(x+i,y+j)
                    if ins(n) and not p[n][3]:add.add(n)
    for q in add:p[q]=BLK;LOG['line']+=1
    # and pixels of line that stick out alone
    for y in range(1,H-1):
        for x in range(1,W-1):
            if p[x,y][3] and dark(p[x,y]):
                nb=[p[x+i,y+j] for i in(-1,0,1) for j in(-1,0,1) if i or j]
                if sum(1 for q in nb if q[3])<=1:p[x,y]=(0,0,0,0);LOG['spur']+=1
HOLE=8;LOG=dict(loose=0,holes=0,line=0,spur=0)
def touch(im,i):
    """last pixels by hand: the tip of the sword and the ends of the feather, where the drawing had crumbled"""
    p=im.load();C=(0,0,0,0);L=(225,231,238,255);V=(118,72,128,255)
    near=lambda q,c:q[3] and sum(abs(q[k]-c[k]) for k in range(3))<60
    for d in range(-3,4):
        if i in(0,1) and near(p[62,82+d],L) and dark(p[61,82+d]) and dark(p[62,81+d]):
            p[62,81+d]=C;p[62,82+d]=BLK;p[63,82+d]=BLK;p[62,83+d]=L;LOG['hand']=LOG.get('hand',0)+1;break
    for d in range(-3,4):
        if i in(2,3) and dark(p[18,14+d]) and p[18,15+d][3] and not dark(p[18,15+d]) and not near(p[18,15+d],V):
            p[18,14+d]=C;p[17,15+d]=C;p[18,15+d]=BLK;p[18,16+d]=V;LOG['hand']=LOG.get('hand',0)+1;break
_t=touch
def touch(im,i):
    _t(im,i);p=im.load()
    for d in range(-3,4):
        if i in(10,11) and dark(p[21,8+d]) and near2(p[20,8+d]) and dark(p[20,7+d]) and not p[21,7+d][3]:
            p[20,7+d]=(0,0,0,0);p[20,8+d]=BLK;p[21,8+d]=BLK;p[19,8+d]=(0,0,0,0);LOG['hand']=LOG.get('hand',0)+1;break
near2=lambda q:q[3] and min(q[:3])>110
def pack(g):
    return {(x,y):g.getpixel((x,y)) for x in range(18,34) for y in range(38,68) if g.getpixel((x,y))[3]}
def shorter(g,k,dx,dy):
    """turns the sword a little towards us: a piece of the blade is left out, so that its tip stays off the ground"""
    metal=lambda q:q[3] and min(q[:3])>140 and max(q[:3])-min(q[:3])<40
    p=g.load();m={(x,y) for x in range(30,72) for y in range(66,H) if metal(p[x,y])}
    n=math.hypot(dx,dy);S0=lambda q:(q[0]*dx+q[1]*dy)/n
    blade=m|{(x+i,y+j) for x,y in m for i in(-1,0,1) for j in(-1,0,1) if dark(p[x+i,y+j])}
    end=max(map(S0,m));tip={q:p[q] for q in blade if S0(q)>end-11}
    for q in blade:
        if S0(q)>end-11-n:p[q]=(0,0,0,0)
    for (x,y),c in tip.items():p[x-dx,y-dy]=c
def hers(g):
    """small faults in her drawing: flecks in the feathers, purple on the blanket roll, a crumbled edge"""
    p=g.load();hx=lambda q:'%02x%02x%02x'%q[:3];h=lambda c:tuple(int(c[i:i+2],16) for i in(0,2,4))+(255,)
    for y in range(0,46):
        for x in range(0,46):
            q=p[x,y]
            if not q[3]:continue
            c=hx(q)
            if x<31 and 15<y<34 and c=='eec963':p[x,y]=h('f0cda1')
            elif x<39 and y<20 and c in('653527','301816','875430'):p[x,y]=h('845a92')
            elif 24<x<34 and 36<y<46 and c in('845a92','492e5f') and any(is_leg(p[x+i,y+j]) for i,j in((-1,0),(0,1),(-1,1))):p[x,y]=h('875430')
    for y in range(1,20):   # single dark dots in the purple feather
        for x in range(1,38):
            if hx(p[x,y])=='492e5f' and p[x,y][3] and not any(hx(p[x+i,y+j])=='492e5f' for i,j in((1,0),(-1,0),(0,1),(0,-1))):p[x,y]=h('845a92')
    for y in range(36,H):   # grey and white specks where there is no metal
        for x in range(1,26):
            q=p[x,y]
            if q[3] and min(q[:3])>150 and hx(q)!='f0cda1' :p[x,y]=BLK if y>68 else h('875430')
    edge=[(x,y) for x in range(1,40) for y in range(1,24) if p[x,y][3] and not dark(p[x,y]) and any(not p[x+i,y+j][3] for i,j in((1,0),(-1,0),(0,1),(0,-1)))]
    for q in edge:p[q]=BLK
if WHO=='woman':
    for g in G:hers(g)
    for k,v in {1:(3,3),2:(5,7),3:(5,8),4:(5,7),5:(3,3)}.items():shorter(G[k],k,*v)
def nopin(im):   # white dots on the brown of the blanket roll
    p=im.load()
    for x in range(16,32):
        for y in range(36,60):
            if p[x,y][3] and min(p[x,y][:3])>170:p[x,y]=(135,84,48,255)
PP=[parts(g) for g in G]
if WHO=='woman':   # the backpack, which the drawing forgets while the arm is back
    P7={**pack(G[0]),**pack(G[7])}
    for g,(bk,fr) in zip(G,PP):
        for q,c in P7.items():
            if not(is_leg(c) or dark(c)):continue
            x,y=q;o=fr.getpixel(q)
            arm=any((n:=g.getpixel((x+i,y+j)))[3] and not is_leg(n) and not dark(n) for i in(-1,0,1) for j in(-1,0,1))
            if not o[3] or (x<31 and (is_leg(o) or dark(o)) and not arm):fr.putpixel(q,c)
        for x in range(16,31):   # what was left of the pack as it was first drawn
            for y in range(38,64):
                o=fr.getpixel((x,y))
                if o[3] and (x,y) not in P7 and (is_leg(o) or dark(o)) and not any((n:=g.getpixel((x+i,y+j)))[3] and not is_leg(n) and not dark(n) for i in(-1,0,1) for j in(-1,0,1)) and not any((x+i,y+j) in P7 for i in(-1,0,1) for j in(-1,0,1)):fr.putpixel((x,y),(0,0,0,0))

out=Image.new('RGBA',(W*N,H),(0,0,0,0));info=[]
for i in range(N):
    t=i/N
    bob=round(1.0*math.cos(TAU*2*(t-.045)))+0  # lowest as a foot lands
    bk,fr=PP[(i//2+SHIFT)%8];im=Image.new('RGBA',(W,H),(0,0,0,0))
    im.alpha_composite(Image.new('RGBA',(W,H),(0,0,0,0)))
    def put(l,dy):
        s=Image.new('RGBA',(W,H),(0,0,0,0));s.paste(l,(0,dy));im.alpha_composite(s)
    put(bk,bob);im.alpha_composite(leg(t+.5,HIP+GAP/2,bob,TF,BF,2));im.alpha_composite(leg(t,HIP-GAP/2,bob,T,B,0));put(fr,bob);tidy(im);touch(im,i) if WHO=='man' else nopin(im);out.paste(im,(i*W,0))
out.save(f'walk/{WHO}.png');json.dump(dict(w=W,h=H,n=N,foot=FLOOR,step=4*STEP/N*68/94),open('walk/meta.json','w'))
print(WHO,LOG)
