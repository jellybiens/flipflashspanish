"""the three goblins: breathe, strike, are struck, fall, run away. Their standing pictures are taken apart (weapon arm, near arm, two legs, body) and turned at
the joints. Run in _sprites: python3 make/goblins.py"""
from PIL import Image
import math,json
from multiprocessing import Pool
none=(0,0,0,0);K=(0,0,0,255);N4=((1,0),(-1,0),(0,1),(0,-1));N8=N4+((1,1),(1,-1),(-1,1),(-1,-1))
def upto(*r):      # rows up to y: columns up to x
    return lambda x,y:next((x<=m for t,m in r if y<=t),False)
def frm(*r):       # rows up to y: columns from x
    return lambda x,y:next((x>=m for t,m in r if y<=t),False)
# where the parts lie in the standing picture and where they turn; eyes: boxes, the row of the closed lid, the colour of the lid
G=dict(
 small=dict(file='goblin-small',w=136,h=84,x=34,y=27,foot=55,hip=(29,45),back=17,
  arm=upto((18,-1),(32,13),(41,21),(44,17)),armp=(23,37),near=frm((30,99),(34,34),(35,35),(36,38),(42,39),(44,40)),nearp=(36,33),keep=lambda x,y:x<=36 and y<=35,
  left=upto((45,-1),(54,25)),leftp=(24,46),right=frm((45,99),(54,32)),rightp=(35,46),eyes=(((19,17,24,22),20),((29,17,35,22),20)),lid=(101,145,49,255),k=.8,cut=32,grip=(31,8,40,12,5),mid=(8,31),up=(-3,-13)),
 middle=dict(file='goblin',w=176,h=108,x=44,y=35,foot=71,hip=(42,52),back=17,
  arm=upto((12,-1),(34,22),(46,31),(53,27)),armp=(33,41),near=frm((29,99),(38,51),(41,55),(43,57),(54,58)),nearp=(56,36),keep=lambda x,y:x<=57 and y<=39,
  left=upto((52,-1),(54,33),(56,35),(57,36),(70,38)),leftp=(34,55),right=lambda x,y:y>=53 and(x>=48 if y>=55 else 50<=x<=53),rightp=(52,55),eyes=(((28,18,30,21),20),((36,19,40,22),21)),lid=(108,119,73,255),k=1,cut=37,grip=(37,15,47,20,6),mid=(14,31),up=(-5,-15)),
 big=dict(file='goblin-big',w=248,h=156,x=60,y=53,foot=101,hip=(58,74),back=22,
  arm=upto((19,-1),(50,33),(53,43),(62,41),(66,39),(74,38),(76,37)),armp=(42,54),near=frm((27,99),(42,76),(55,79),(68,80),(77,79),(78,81),(79,84)),nearp=(84,42),keep=lambda x,y:x<=84 and 33<=y<=52,
  left=upto((74,-1),(82,46),(83,47),(84,49),(87,52),(98,54)),leftp=(44,77),right=lambda x,y:y>=75 and(x>=66 if y>=78 else 68<=x<=73),rightp=(73,78),eyes=(((48,21,51,25),23),((61,21,65,25),23)),lid=(117,80,119,255),k=1.4,cut=50,grip=(50,23,69,32,7),mid=(21,42),up=(-7,-15),cloth=[(40,66),(79,69),(80,76),(81,80),(78,79),(75,82),(72,80),(69,83),(66,80),(62,83),(56,82),(51,82),(48,79),(45,81),(42,78),(40,79),(39,72)],
  leather=('442b23','50372a','664936','7f6045'),upper=((47,43),(40,54),5.6,((68,43,73),(100,66,109),(117,80,119)))))
def bigger(im):
    w,h=im.size;o=Image.new('RGBA',(w*2,h*2));p=im.load();q=o.load();g=lambda x,y:p[min(w-1,max(0,x)),min(h-1,max(0,y))]
    for y in range(h):
        for x in range(w):
            e=p[x,y];b,d,f,k=g(x,y-1),g(x-1,y),g(x+1,y),g(x,y+1);r=[e]*4
            if b!=k and d!=f:r=[d if d==b else e,f if b==f else e,d if d==k else e,f if k==f else e]
            q[2*x,2*y],q[2*x+1,2*y],q[2*x,2*y+1],q[2*x+1,2*y+1]=r
    return o
def cloth(g,size,sway=0,lift=0):
    """the loincloth goes all the way round, also where arm, leg and belly lie over it. sway: how far the hem swings to the side; lift: how far it is lifted at the back"""
    im=Image.new('RGBA',size,none);q=im.load();C=[tuple(int(k[i:i+2],16) for i in(0,2,4))+(255,) for k in g['leather']]
    S=[(x+sway*max(0,y-71)/9,y-lift*max(0,x-60)/20*(y>75)) for x,y in g['cloth']]
    inside=lambda x,y:sum((y1>y)!=(y2>y) and x<(x2-x1)*(y-y1)/(y2-y1)+x1 for (x1,y1),(x2,y2) in zip(S,S[1:]+S[:1]))%2
    In={(x,y) for x in range(size[0]) for y in range(size[1]) if inside(x+.5,y+.5)}
    for x,y in In:
        X=x-round(sway*max(0,y-71)/9);f=(X+(y-66)//5)%8;q[x,y]=K if any((x+i,y+j) not in In for i,j in N4) else C[0] if f==0 else C[1] if f<3 else C[3] if f==5 and y%7<4 else C[2]
    return im
def parts(g,shut):
    a=Image.open(f"enemies/{g['file']}.png").convert('RGBA');p=a.load();P={k:Image.new('RGBA',a.size,none) for k in('arm','near','left','right','body')};L={k:v.load() for k,v in P.items()}
    if shut:
        for (x0,y0,x1,y1),row in g['eyes']:
            for y in range(y0,y1+1):
                for x in range(x0,x1+1):
                    if p[x,y][3] and max(p[x,y][:3])>24:p[x,y]=K if y==row else g['lid']
    for y in range(a.height):
        for x in range(a.width):
            if not p[x,y][3]:continue
            k=next((k for k in('arm','near','left','right') if g[k](x,y)),'body');L[k][x,y]=p[x,y]
            if k=='near' and g['keep'](x,y):L['body'][x,y]=p[x,y]
    # the weapon by itself, with the handle where the hand was, and the hand without it
    A=P['arm'];w,e=Image.new('RGBA',a.size,none),A.copy();q,h=w.load(),e.load();c=g['cut'];y0,x0,y1,x1,n=g['grip'];o=A.load()
    brown=lambda v:v[3] and v[0]>v[1]>=v[2] and max(v[:3])>24
    for y in range(a.height):
        for x in range(a.width):
            if y<=c or brown(o[x,y]):q[x,y]=o[x,y];h[x,y]=none
    for y in range(y0+1,y1):
        for i in range(n):q[x0+i+round((x1-x0)*(y-y0)/(y1-y0)),y]=o[x0+i,y0]
    for y in range(c+1,a.height):
        full=[x for x in range(a.width) if h[x,y][3] and max(h[x,y][:3])>24]
        for x in range(min(full),max(full)) if full else ():
            if not h[x,y][3]:h[x,y]=h[min(full,key=lambda f:abs(f-x)),y]
    for q0 in [(x,y) for x in range(a.width) for y in range(a.height) if h[x,y][3] and max(h[x,y][:3])<=24]:      # the line of the handle goes with it
        x,y=q0
        if not any(0<=x+i<a.width and 0<=y+j<a.height and h[x+i,y+j][3] and max(h[x+i,y+j][:3])>24 for i,j in N8):h[x,y]=none
    P['hand'],P['weapon']=e,w
    if 'cloth' in g:P['cloth']=cloth(g,a.size)
    return {k:(v,bigger(bigger(v))) for k,v in P.items()}
class Rig:
    def __init__(s,who,g=None,P=None):
        s.who=who;s.g=g or G[who];s.W,s.H=s.g['w'],s.g['h'];s.FOOT=s.g['y']+s.g['foot'];s.open,s.shut=(P,P) if P else(parts(s.g,0),parts(s.g,1))
    def turn(s,part,deg,pin,to):
        """a part, turned clockwise by deg about pin, which comes to lie at `to`; no new colours"""
        small,big=part;W,H=s.W,s.H;o=Image.new('RGBA',(W,H),none)
        if deg==0:o.alpha_composite(small,(round(to[0]-pin[0]),round(to[1]-pin[1])));return o
        q=big.load();p=o.load();c,z=math.cos(math.radians(deg)),math.sin(math.radians(deg));bw,bh=big.size
        for y in range(H):
            for x in range(W):
                dx,dy=x+.5-to[0],y+.5-to[1];u,v=(dx*c+dy*z+pin[0])*4,(-dx*z+dy*c+pin[1])*4
                if not(-4<u<bw+4 and -4<v<bh+4):continue
                n={}
                for i in(-1.2,0,1.2):
                    for k in(-1.2,0,1.2):
                        a,b=int(u+i*c+k*z),int(v-i*z+k*c);t=q[a,b] if 0<=a<bw and 0<=b<bh and u+i>=0 and v+k>=0 else none;n[t]=n.get(t,0)+1
                t=max(n,key=n.get)
                if t[3]:p[x,y]=t
        return o
    def pose(s,body=0,dx=0,dy=0,arm=0,near=0,left=0,right=0,shut=False,lift=0,hips=False,y=None,flash=False,flip=False,up=0,wp=None):
        """body, arm, near, left, right: how far each is turned (the arms with the body, the legs by themselves). dx, dy: of the body; hips: the legs go with it.
        y: the row of the hip, else the feet are on the ground (or lift above it). up: how far the weapon is lifted over the head; wp: the weapon by itself:
        to the side, up (None: on the ground), turned by"""
        g=s.g;dx,dy=round(dx*g['k']),dy;lift=round(lift*g['k']);P=s.shut if shut else s.open;H0=(g['x']+g['hip'][0]+dx,g['y']+g['hip'][1]+dy);r=math.radians(body);c,z=math.cos(r),math.sin(r)
        at=lambda q,o:(o[0]+(q[0]-g['hip'][0])*c-(q[1]-g['hip'][1])*z,o[1]+(q[0]-g['hip'][0])*z+(q[1]-g['hip'][1])*c)
        def legs(o):
            if hips:return [s.turn(P[k],t,g[k+'p'],at(g[k+'p'],o)) for k,t in(('left',left),('right',right))]
            l=[]
            for k in('left','right'):      # the feet stay, the hips go with the body
                b=P[k][0].getbbox();n=b[3]-g[k+'p'][1];h=at(g[k+'p'],o);x=h[0]-g['x']-g[k+'p'][0];t=math.degrees(math.atan2(x,n)) if abs(x)>=1 else 0
                foot=(g['x']+g[k+'p'][0],g['y']+b[3]);im=s.turn(P[k],t,(g[k+'p'][0],b[3]),foot)
                low=s.turn(P[k],t,g[k+'p'],h) if t else im;low.alpha_composite(im);l.append(low)
            return l
        if hips:
            if y is None:
                b=max(i.getbbox()[3] for i in legs((H0[0],g['y']+g['hip'][1]-20)));y=g['hip'][1]-20+s.FOOT-b-lift
            H0=(H0[0],g['y']+y)
        im=Image.new('RGBA',(s.W,s.H),none);A=at(g['armp'],H0)
        if up and 'upper' in g:            # his upper arm comes up as well
            a,b,R,cs=g['upper'];a=at(a,H0);b=at(b,H0);b=(b[0]+g['up'][0]*up,b[1]+g['up'][1]*up);q=im.load();L=(b[0]-a[0])**2+(b[1]-a[1])**2
            for Y in range(s.H):
                for X in range(s.W):
                    t=max(0,min(1,((X+.5-a[0])*(b[0]-a[0])+(Y+.5-a[1])*(b[1]-a[1]))/L));e=math.hypot(X+.5-a[0]-t*(b[0]-a[0]),Y+.5-a[1]-t*(b[1]-a[1]))
                    if e<R+1:q[X,Y]=K if e>=R else (cs[0] if Y+.5>a[1]+t*(b[1]-a[1])+R*.35 else cs[2] if Y+.5<a[1]+t*(b[1]-a[1])-R*.3 else cs[1])+(255,)
        im.alpha_composite(s.turn(P['hand' if wp else 'arm'],body+arm,g['armp'],(A[0]+g['up'][0]*up,A[1]+g['up'][1]*up)))
        if 'cloth' in P:im.alpha_composite(s.turn(P['cloth'],body,g['hip'],H0))
        for i in legs(H0):im.alpha_composite(i)
        im.alpha_composite(s.turn(P['body'],body,g['hip'],H0));im.alpha_composite(s.turn(P['near'],body+near,g['nearp'],at(g['nearp'],H0)))
        s.clean(im)
        if wp:
            X,Y,t=wp;X=g['x']+g['mid'][0]+round(X*g['k']);o=s.turn(P['weapon'],t,g['mid'],(X,g['y']+g['mid'][1]-(Y or 0)*g['k']))
            if Y is None:b=o.getbbox();m=Image.new('RGBA',o.size,none);m.paste(o,(0,s.FOOT-b[3]));o=m
            s.clean(o);o.alpha_composite(im);im=o
            p=im.load()
        if flash:
            p=im.load()
            for Y in range(s.H):
                for X in range(s.W):
                    v=p[X,Y]
                    if v[3] and max(v[:3])>=40:p[X,Y]=tuple(min(255,v[i]+round((255-v[i])*.68)) for i in(0,1,2))+(255,)
        return im.transpose(0) if flip else im
    def clean(s,im):
        p=im.load();W,H=s.W,s.H
        for y in range(s.FOOT,H):
            for x in range(W):p[x,y]=none
        for x in range(W):
            if p[x,s.FOOT-1][3]:p[x,s.FOOT-1]=K
        def groups(ok,near):
            left={(x,y) for x in range(W) for y in range(H) if ok(p[x,y][3])}
            while left:
                st=[left.pop()];g=list(st)
                while st:
                    x,y=st.pop()
                    for i,j in near:
                        if (x+i,y+j) in left:left.remove((x+i,y+j));st.append((x+i,y+j));g.append((x+i,y+j))
                yield g
        for g in sorted(groups(bool,N8),key=len)[:-1]:
            for q in g:p[q]=none
        add=[(x+i,y+j) for x in range(1,W-1) for y in range(1,s.FOOT-1) if p[x,y][3] and max(p[x,y][:3])>=40 and p[x,y][:3]!=(232,226,207) for i,j in N4 if not p[x+i,y+j][3]]
        for q in add:p[q]=K
        for _ in range(3):          # threads: black at the edge that goes round nothing
            loose=[(x,y) for x in range(1,W-1) for y in range(1,s.FOOT-1) if p[x,y][3] and max(p[x,y][:3])<=24 and any(not p[x+i,y+j][3] for i,j in N4) and not any(p[x+i,y+j][3] and max(p[x+i,y+j][:3])>24 for i,j in N8)]
            for q in loose:p[q]=none
        for g in list(groups(lambda v:not v,N4)):
            if len(g)<4:
                for q in g:p[q]=K
# running: thigh, shin, how thick at the hip, the knee and the ankle, how high the ankle is; the foot in the standing picture (box, ankle);
# as long and as thick as when they stand. How far apart the hips are, and how far they lie behind the middle of the body, under the seat; the colours of the leg, dark to light, and of the far one; the milliseconds of a whole round
RUN=dict(small=dict(t=4.6,s=4.6,r=(2.4,2.1,1.8),a=3,foot=(16,50,27,55),ankle=(22.5,51.5),hips=3,c=('659131','7faf38','9ad142'),far=('3f6120','527a28','659131'),ms=320),
 middle=dict(t=8,s=8,r=(4.2,3.7,3.1),a=5,foot=(23,64,39,70),ankle=(34,65),hips=5,seat=5,c=('5d633e','6c7749','93a75c'),far=('494930','5d633e','6c7749'),ms=420),
 big=dict(t=11.5,s=11.5,r=(7,6.3,5.4),a=8,foot=(29,91,54,99),ankle=(45,91),hips=8,seat=8,c=('64426d','906683','a87993'),far=('452d49','64426d','755077'),ms=620))
# the way of a foot in one round: when, how far in front of the hip, how high (parts of the leg), how much the heel is up. On the ground till GROUND
PATH=[(0,.62,0,-12),(.12,.22,0,0),(.24,-.18,0,4),(.36,-.58,.04,30),(.48,-.78,.36,68),(.6,-.5,.62,80),(.72,.08,.56,52),(.84,.6,.36,10),(.93,.78,.14,-16),(1,.62,0,-12)]
GROUND=.36
def foot(u):
    u%=1;k=next(i for i in range(1,len(PATH)) if u<=PATH[i][0]);a,b=PATH[k-1],PATH[k];t=(u-a[0])/(b[0]-a[0]);return[x+(y-x)*t for x,y in zip(a[1:],b[1:])]
def running(s,u,R=None):
    """one picture of the run, u: how much of the round is done. Drawn running to the left and turned round at the end"""
    g=s.g;R=R or RUN[s.who];LEN=R['t']+R['s'];hexa=lambda h:tuple(int(h[i:i+2],16) for i in(0,2,4))+(255,);S=5
    bob=math.cos((u-.12)*4*math.pi);hip=(g['x']+g['hip'][0],s.FOOT-R['a']-LEN*(.88-.07*bob));im=Image.new('RGBA',(s.W,s.H),none)
    body=-13-2*bob;t=math.radians(body);c,z=math.cos(t),math.sin(t);at=lambda q:(hip[0]+(q[0]-g['hip'][0])*c-(q[1]-g['hip'][1])*z,hip[1]+(q[0]-g['hip'][0])*z+(q[1]-g['hip'][1])*c)
    swing=math.sin((u-.12)*2*math.pi)
    im.alpha_composite(s.turn(s.open['arm'],body+8+14*swing,g['armp'],at(g['armp'])))
    def leg(v,cs,x,far):
        f,h,heel=foot(v);H0=(hip[0]+x+R.get('seat',0),hip[1]);A=(H0[0]-f*LEN,s.FOOT-R['a']-h*LEN);dx,dy=A[0]-H0[0],A[1]-H0[1];d=math.hypot(dx,dy);m=LEN*.995
        if d>m:A=(H0[0]+dx*m/d,H0[1]+dy*m/d);dx,dy=A[0]-H0[0],A[1]-H0[1];d=m
        e=(R['t']**2-R['s']**2+d*d)/(2*d);k=math.sqrt(max(0,R['t']**2-e*e));Kn=(H0[0]+dx/d*e-dy/d*k,H0[1]+dy/d*e+dx/d*k)     # the knee points forward, to the left
        r0,r1,r2=R['r'];o=Image.new('RGBA',(s.W,s.H),none);p=o.load();cs=[hexa(q) for q in cs]
        def near(x,y):
            best=None
            for n,(a,b,ra,rb) in enumerate(((H0,Kn,r0,r1),(Kn,A,r1,r2))):
                L=(b[0]-a[0])**2+(b[1]-a[1])**2;t=max(0,min(1,((x-a[0])*(b[0]-a[0])+(y-a[1])*(b[1]-a[1]))/L));q=(a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]));rr=ra+(rb-ra)*t;e=math.hypot(x-q[0],y-q[1])-rr
                if best is None or e<best[0]:best=(e,(x-q[0])/rr,(y-q[1])/rr,n and t)
            return best
        for Y in range(s.H):
            for X in range(s.W):
                if abs(X-H0[0])>LEN*1.5 or Y<hip[1]-10:continue
                e,nx,ny,sh=near(X+.5,Y+.5)
                if e<=0:l=-nx*.8-ny*.45;p[X,Y]=cs[2] if l>.12 else cs[1] if l>-.42 else cs[0]
                elif e<=1:p[X,Y]=K
                if e<=0 and 'cuff' in R:              # the top of a boot
                    if .1<sh<.5:p[X,Y]=hexa(R['cuff'][far][l<-.1])
                    elif .5<=sh<.72:p[X,Y]=K
        # the foot, from the standing picture; its top joins the shin
        x0,y0,x1,y1=R['foot'];F=Image.new('RGBA',s.open['left'][0].size,none);F.paste(s.open['left'][0].crop((x0,y0,x1,y1)),(x0,y0));q=F.load()
        for x in range(x0,x1):
            for y in range(y0,y1):
                v=q[x,y]
                if far and v[3]:q[x,y]=tuple(int(n*.72) for n in v[:3])+(255,)
        ft=s.turn((F,bigger(bigger(F))),-heel,R['ankle'],A);b=o.copy();b.alpha_composite(ft);q=b.load();w=ft.load()
        for X in range(1,s.W-1):          # no line where shin and foot meet
            for Y in range(1,s.H-1):
                if p[X,Y][3] and max(p[X,Y][:3])>24 and w[X,Y][3] and max(w[X,Y][:3])<=24 and math.hypot(X+.5-A[0],Y+.5-A[1])<r2+.6:q[X,Y]=p[X,Y]
        return b
    im.alpha_composite(leg(u+.5,R['far'],-R['hips']/2,True));im.alpha_composite(leg(u,R['c'],R['hips']/2,False))
    B=s.open['body']
    if 'cloth' in g:                   # it swings with the near thigh, the flap in front as well, only later
        sway=.6-2*math.cos((u-.06)*2*math.pi);c1=cloth(g,B[0].size,sway,1-math.cos((u-.5)*2*math.pi));im.alpha_composite(s.turn((c1,bigger(bigger(c1))),body,g['hip'],hip))
        b=B[0].copy();w=.4-1.8*math.cos((u-.16)*2*math.pi)
        for y in range(78,b.height):
            row=b.crop((0,y,b.width,y+1));b.paste(none,(0,y,b.width,y+1));b.paste(row,(round(w*min(1,(y-77)/8)),y))
        B=(b,bigger(bigger(b)))
    im.alpha_composite(s.turn(B,body,g['hip'],hip));im.alpha_composite(s.turn(s.open['near'],body+4-38*swing,g['nearp'],at(g['nearp'])))
    if 'after' in R:R['after'](im,at,swing)      # an arm drawn elsewhere
    s.clean(im);o=Image.new('RGBA',im.size,none);im=im.transpose(0);o.paste(im,(2*(g['x']+g['hip'][0])-s.W,0));return o      # the hip where it is in the other pictures
def pace(R):return round(.8*(R['t']+R['s'])/(.24*R['ms']),4)      # how fast the ground goes by under the foot, pixels in a millisecond
P=dict
# the pictures, and how long each stays. The big one is slower.
MOVES=dict(idle=[(P(),190),(P(dy=1,arm=5,near=-3),190),(P(dy=1,arm=9,near=-5),190),(P(arm=4,near=-2),190)],
 strike=[(P(body=5,arm=18,near=-10,up=.3),90),(P(body=10,dx=2,arm=28,near=-22,up=.8),110),(P(body=13,dx=3,arm=38,near=-28,up=1),190),(P(body=-6,dx=-3,arm=-22,near=16),40),
  (P(body=-17,dx=-7,dy=1,arm=-62,near=34),60),(P(body=-19,dx=-8,dy=2,arm=-70,near=38),190),(P(body=-9,dx=-4,dy=1,arm=-34,near=18),90)],
 ouch=[(P(body=13,dx=4,arm=16,near=-24,shut=1,flash=1),70),(P(body=15,dx=5,arm=20,near=-30,shut=1),100),(P(body=6,dx=2,arm=8,near=-12,shut=1),80)],
 fall=[(P(body=14,dx=4,arm=16,near=-26,shut=1,flash=1,wp=(-3,3,-10)),70),(P(body=30,dx=10,arm=26,near=-50,left=26,right=8,shut=1,hips=1,lift=5,wp=(-7,14,-80)),90),(P(body=60,dx=17,arm=40,near=-60,left=62,right=44,shut=1,hips=1,lift=4,wp=(-10,16,-190)),90),
  (P(body=88,dx=23,arm=44,near=-30,left=92,right=74,shut=1,hips=1,y=0,wp=(-11,-2,-310)),90),(P(body=80,dx=24,arm=40,near=-44,left=98,right=84,shut=1,hips=1,y=-4,wp=(-11,None,-405)),110),(P(body=88,dx=24,arm=47,near=-22,left=70,right=84,shut=1,hips=1,y=0,wp=(-10,None,-425)),700)],
 run=[(P(run=i/10),0) for i in range(10)])
SLOW=dict(small=1,middle=1.12,big=1.35)
def pictures(who):
    r=Rig(who);o=[]
    for m,l in MOVES.items():
        for q,_ in l:
            q=dict(q)
            if 'run' in q:o.append(running(r,q['run']));continue
            if q.get('y') is not None:q['y']+=r.g['foot']-r.g['back']
            o.append(r.pose(**q))
    return o
def make(who):
    L=pictures(who);W,H=L[0].size;o=Image.new('RGBA',(W*len(L),H),none);g=G[who]
    for i,im in enumerate(L):o.paste(im,(i*W,0))
    o.save(f'enemies/goblins/{who}.png');mv={};n=0
    for m,l in MOVES.items():mv[m]=list(range(n,n+len(l)));n+=len(l)
    return who,dict(w=W,h=H,n=n,foot=g['y']+g['foot'],x=g['x']+g['hip'][0],ms=[round(t*SLOW[who]) or RUN[who]['ms']//10 for l in MOVES.values() for _,t in l],
        speed=pace(RUN[who]),moves=mv)
if __name__=='__main__':
    with Pool(3) as p:json.dump(dict(p.map(make,G)),open('enemies/goblins/meta.json','w'))
