"""all moves of the hero and the heroine of the pirate world. Their standing pictures (drafts/pirates/) are cut into head, body, coat tails and feathers;
arms, legs, sword, pistol and bottle are drawn at every place. Run in _sprites: python3 make/pirate_heroes_move.py [man|woman] [move ...]
Writes pirates/man.png, woman.png and their meta."""
from rig import *
import json,sys,os
from multiprocessing import Pool
W,H,OX,FOOT=208,168,92,142                # the picture; where the middle of the feet is; the row below the soles
RIM=14                                    # from the middle of the feet to the far edge of a hole, on which one hangs
MID=42                                    # the middle of the feet in the standing picture, and its floor
FL=dict(man=103,woman=102)
NAVY=('1a1c3c','262a56','3e4886');GOLD=('965c22','fad268','f3e4c4');CREAM='cdb698'
BREECH=(('24130f','38201c','4a2a22'),('1a0d0b','2a1714','38201c'));BOOT=(('38201c','543226','764830'),('28160f','402519','5a3626'))
GLOVE=(('38201c','543226','764830'),('28160f','38201c','543226'));SKIN=dict(man='f6c89c',woman='f8c99d')
L1,L2=13.2,13.2
def pieces(who):
    a=load(f'drafts/pirates/{who}.png');h,w=a.shape[:2];o=-1 if who=='woman' else 0;Y,X=np.mgrid[0:h,0:w];X=X-o;P={};on=a[...,3]>0
    # the head: all above the collar, with what hangs from it
    blue=on&(a[...,2].astype(int)>a[...,0].astype(int)+30)
    head=(Y<=43)&~((Y>=42)&(X>=54))
    if who=='woman':head|=(Y<=45)&(X>=26)&(X<=33)&~blue|((Y<=47)&(X>=53)&(X<=55))&~blue&(Y<=44);head&=~((Y==43)&(X>=41)&(X<=51)&dark(a))|(Y<=42)
    else:head|=(Y<=44)&(X<=32)&~blue
    feather=inside([(12,5),(31,5),(35,20),(31,22),(26,21),(19,26),(12,26)],w,h)&on&~blue
    f=shift(feather,o,0) if o else feather;keep=(X>=29)
    P['feather']=cut(a,f&head);P['head']=cut(a,head&(~f|keep))
    # what hangs behind: the ends of his kerchief, or her tail of hair
    t=(X<=(31 if who=='man' else 33))&(Y>=(33 if who=='man' else 35))&head
    P['tail']=cut(a,t);P['head'][t&(X<=(30 if who=='man' else 31))]=0
    for g in groups(P['head'][...,3]>0,True):
        if len(g[0])<40:P['head'][g]=0
    # the body without the near arm, the sword and the far sleeve
    body=(Y>=43)&(Y<=83)&(X>=36)&(X<=57)&~head
    grey=on&(a[...,:3].min(-1)>140)&(a[...,2]>=a[...,0]+6)
    blade=(Y>=74)&(Y>=74+(X-34)*.42)&(X<=49);body&=~blade;body&=~((Y>=70)&(X<=36))&~((X>=56)&(Y>=64))
    B=cut(a,body)
    pistol=(X>=36)&(X<=42)&(Y>=59)&(Y<=66)&body
    P['pistol_belt']=cut(a,pistol&~((X==42)&(Y<62)))
    c=Canvas(w,h,h);q=lambda x,y:((x+o)*S,y*S)
    def back(D,k):
        D.polygon([q(*v) for v in((29,47),(33,45),(41,45),(43,62),(57,60),(57,77),(46,81),(29,81),(27,62),(27,52))],fill=k(NAVY[1]))
        D.polygon([q(*v) for v in((36,70),(56,70),(56,79),(50,81),(36,81))],fill=k(BREECH[0][1]))
        D.polygon([q(*v) for v in((29,47),(32,46),(32,62),(29,64),(27,56))],fill=k(NAVY[2]))
    c.draw(back);b=c.a;m=B[...,3]>0;b[m]=B[m]
    # her own colours at the edge of the far lapel: a line where the sleeve was
    e=(X==57)&(Y>=46)&(Y<=68);b[e&(b[...,3]>0)]=K+(255,);P['body']=b
    c=Canvas(w,h,h)                      # the near tail of the coat
    def tail(D,k):
        D.polygon([q(*v) for v in((29,60),(40,60),(40,70),(36,78),(27,93),(22,95),(15,89),(16,82),(23,72))],fill=k(GOLD[1]))
        D.polygon([q(*v) for v in((29,60),(38.6,60),(38.4,70),(34.5,77.500),(25.4,91),(22,92.500),(15,87),(16,82),(23,72))],fill=k(NAVY[1]))
        D.polygon([q(*v) for v in((29,60),(34,60),(31,74),(23,88),(19,86),(19,81),(25,71))],fill=k(NAVY[2]))
    c.draw(tail);P['coat']=c.a
    c=Canvas(w,h,h)                      # the far one, behind the legs
    def far(D,k):
        D.polygon([q(*v) for v in((50,60),(57,60),(60,74),(64,90),(60,94),(55,88),(52,76))],fill=k(GOLD[0]))
        D.polygon([q(*v) for v in((50,60),(57,60),(59.5,74),(62.6,88),(60,91),(56,86),(53.5,75))],fill=k(NAVY[1]))
        D.polygon([q(*v) for v in((50,60),(54,60),(57,76),(59,88),(56,84),(53,74))],fill=k(NAVY[0]))
    c.draw(far);P['coat2']=c.a
    # without the hat: the kerchief goes over the head
    c=Canvas(w,h,h);cx=46+o;bt=29
    def dome(D,k):
        D.chord([(cx-11.5)*S,(bt-13)*S,(cx+10.5)*S,(bt+11)*S],180,360,fill=k('841220'));D.chord([(cx-9.5)*S,(bt-12.4)*S,(cx+9.5)*S,(bt+9)*S],180,360,fill=k('b21e28'));D.chord([(cx-6)*S,(bt-11)*S,(cx+5)*S,(bt+1)*S],180,360,fill=k('de3430'))
        for x,y in((cx-7,bt-5),(cx-1,bt-8),(cx+5,bt-4),(cx,bt-3)):D.ellipse([(x-.9)*S,(y-.9)*S,(x+.9)*S,(y+.9)*S],fill=k('f3e4c4'))
    c.draw(dome);d=c.a;hh=P['head'].copy();hat=((Y<=24)|((X<=37-(Y-24)*.6)&(Y<=31))|((X>=52)&(Y<=28)&blue)|((Y<=30)&(X>=56)))
    if who=='woman':hat=(Y<=26)|((X<=36-(Y-26)*.4)&(Y<=30))|((X>=52)&(Y<=29)&(blue|dark(a)))
    hh[hat]=0;m=hh[...,3]>0;d[m]=hh[m]
    z=(Y<=33)&(d[...,3]>0)&(d[...,2].astype(int)>d[...,0].astype(int)+30)&(d[...,1]<90)&((X<43)|(X>54));d[z]=K+(255,);z=(((X<=31+o)|(X>=58))&(Y<=33));d[z&dark(d)]=0;cc=Canvas(w,h,h);cc.a=d;cc.clean(ground=False,edge=True);cc.a[(Y>=43)&(d[...,3]==0)]=0;P['bare']=cc.a
    # the hat alone
    ht=P['head'].copy();ht[~hat]=0;m=(P['feather'][...,3]>0);ht[m]=P['feather'][m];cc=Canvas(w,h,h);cc.a=ht;cc.clean(ground=False);P['hat']=cc.a
    # faces
    sk=np.array(hexa(SKIN[who])+(255,),np.uint8)
    def face(src,kind):
        z=src.copy();n=o
        if who=='man':boxes=((42,34,47,36),(50,33,50,36));lid=((42,47,35),(50,51,35))
        else:boxes=((43,34,48,37),(51,34,51,37));lid=((44,48,36),(51,52,36))
        for x0,y0,x1,y1 in boxes:z[y0:y1+1,x0+n:x1+n+1]=sk
        for x0,x1,y in lid:
            z[y,x0+n:x1+n+1]=(56,32,28,255)
            if kind=='glad':z[y,x0+n:x1+n+1]=sk;z[y-1,x0+n+1:x1+n]=(56,32,28,255);z[y,x0+n]=(56,32,28,255);z[y,x1+n]=(56,32,28,255)
        return z
    def mouth(z,kind):
        z=z.copy();x,y=(47,40) if who=='man' else (47+o,41)
        z[39:43,43+o:52+o][(z[39:43,43+o:52+o,3]>0)&~dark(z[39:43,43+o:52+o])]=sk
        if kind=='o':z[y-1:y+2,x:x+3]=(90,20,26,255);z[y-1,x:x+3]=(56,16,20,255)
        if kind=='smile':z[y-1,x-2]=z[y-1,x+3]=z[y,x-1:x+3]=(110,34,34,255)
        if kind=='grit':z[y-1,x-1:x+3]=(56,16,20,255);z[y,x-1:x+3]=(243,228,196,255);z[y+1,x-1:x+3]=(56,16,20,255)
        return z
    for n in('head','bare'):
        s=P[n]
        P[n+'-shut']=face(s,'shut');P[n+'-glad']=mouth(face(s,'glad'),'smile');P[n+'-smile']=mouth(s,'smile');P[n+'-o']=mouth(s,'o');P[n+'-ouch']=mouth(face(s,'shut'),'grit');P[n+'-grit']=mouth(s,'grit')
    return {k:Part(v) for k,v in P.items()}

# ---- one picture
HIP=(43,72);REST=dict(b=0,x=0,y=0,h=0,nl=(-12,0,0),fl=(10,0,0),arm=(-5.5,22),farm=(4.5,22),bend=0,fbend=0,hold=None,v=22,vk=1,belt=1,fe=0,ta=0,co=0,co2=0,face='',hat=1,roll=0,lift=0,trail=0,hup=None,fx=None,front=0,fhold=None,flip=0,fv=0,na=None,fa=None,ne=None,fl_e=None,rim='',low=10)
def leg(c,hip,ank,turn,tone):
    """breeches, boot with a turned-down top and a strap with a gold buckle"""
    br,bt=tone;(HX,HY),(ax,ay)=hip,ank;dx,dy=ax-HX,ay-HY;d=math.hypot(dx,dy) or .1
    if d>L1+L2-.05:k=(L1+L2-.05)/d;ax,ay=HX+dx*k,HY+dy*k;dx,dy=ax-HX,ay-HY;d=L1+L2-.05
    t=math.atan2(dy,dx);k=math.acos(max(-1,min(1,(L1*L1+d*d-L2*L2)/(2*L1*d))));kx,ky=HX+L1*math.cos(t-k),HY+L1*math.sin(t-k);mx=HX+(ax-HX)*.5;kx=mx+(kx-mx)*.85
    c.limb([(HX,HY),(kx,ky)],[5.4,5],br,light=(.3,-.5));l=math.hypot(kx-ax,ky-ay) or 1;ux,uy=(kx-ax)/l,(ky-ay)/l;nx,ny=-uy,ux
    B=lambda s,w:((ax+ux*s+nx*w)*S,(ay+uy*s+ny*w)*S)
    def F(x,y):q=spin(x+1,y+5.6,turn);return (ax+q[0])*S,(ay+q[1])*S
    top=min(l+1.5,12.5)
    def boot(D,k):
        D.polygon([F(*v) for v in((-4.8,-.4),(-4.8,-5),(-4,-7),(3.4,-7),(5,-5.4),(6.8,-4.6),(7.8,-3),(7.8,-.6),(6.6,0),(-4,0))],fill=k(bt[1]));D.polygon([B(-2,-4.2),B(top,-4.6),B(top,4.6),B(-2,4.2)],fill=k(bt[1]))
        D.polygon([B(1,.4),B(top,.4),B(top,2.6),B(1,2.4)],fill=k(bt[2]));D.polygon([F(1,-1.4),F(1,-4),F(4.6,-4.4),F(6.4,-3.4),F(6.4,-1.4)],fill=k(bt[2]));D.polygon([F(-4.8,0),F(-4.8,-1.2),F(7.8,-1.2),F(7.8,0)],fill=k(bt[0]))
        D.polygon([B(1.6,-4.4),B(1.6,4.4),B(.2,4.4),B(.2,-4.4)],fill=k(bt[0]))
    c.draw(boot)
    def cuff(D,k):D.polygon([B(top-4.6,-5.2),B(top+.4,-5.8),B(top+.4,5.8),B(top-4.6,5.2)],fill=k(bt[1]));D.polygon([B(top-4,0),B(top,0),B(top,3.6),B(top-4,3.2)],fill=k(bt[2]));D.polygon([B(top-4.6,-5.2),B(top+.4,-5.8),B(top+.4,-3),B(top-4.6,-2.8)],fill=k(bt[0]))
    c.draw(cuff)
    c.draw(lambda D,k:D.polygon([B(-.4,.6),B(-.4,3.8),B(2.2,3.8),B(2.2,.6)],fill=k(GOLD[1])),line=False)
A1,A2=12,11.5
def elbow(s,h,bend):
    x,y=h[0]-s[0],h[1]-s[1];d=math.hypot(x,y) or .1
    if d>A1+A2-.3:k=(A1+A2-.3)/d;h=(s[0]+x*k,s[1]+y*k);x,y=h[0]-s[0],h[1]-s[1];d=A1+A2-.3
    a=max(-1,min(1,(A1*A1+d*d-A2*A2)/(2*A1*d)));e=A1*a;k=A1*math.sqrt(max(0,1-a*a));p=(s[0]+x/d*e-y/d*k,s[1]+y/d*e+x/d*k);q=(s[0]+x/d*e+y/d*k,s[1]+y/d*e-x/d*k)
    if bend:return (p if bend>0 else q),h
    return (max(p,q,key=lambda v:v[1]*1.2-v[0]),h)          # as a rule down and back
def arm(c,s,h,bend,far,at=None):
    e,h=(at,h) if at else elbow(s,h,bend)          # at: where the elbow is, when the arm follows the knight's
    nv=(NAVY[0],NAVY[0],NAVY[1]) if far else NAVY;gd=(GOLD[0],GOLD[0]) if far else (GOLD[1],CREAM)
    c.limb([s,e],[5.2,4.7],nv);d=math.dist(e,h) or 1;ux,uy=(h[0]-e[0])/d,(h[1]-e[1])/d;nx,ny=-uy,ux
    if ny>0:nx,ny=-nx,-ny
    P=lambda t,w:((e[0]+ux*t+nx*w)*S,(e[1]+uy*t+ny*w)*S);r=4.9
    def fn(D,k):
        D.ellipse([(e[0]-4.4)*S,(e[1]-4.4)*S,(e[0]+4.4)*S,(e[1]+4.4)*S],fill=k(nv[1]));D.polygon([P(0,-r),P(d-3.2,-r-.3),P(d-3.2,r+.3),P(0,r)],fill=k(nv[1]));D.polygon([P(0,.4),P(d-3.2,.4),P(d-3.2,3.6),P(0,3.4)],fill=k(nv[2]))
        D.polygon([P(0,-r),P(1.3,-r),P(1.3,r),P(0,r)],fill=k(gd[0]));D.polygon([P(d-4.4,-r-.4),P(d-3,-r-.4),P(d-3,r+.4),P(d-4.4,r+.4)],fill=k(gd[1]))
    c.draw(fn);return h
def hand(c,h,far):
    g=GLOVE[far];c.draw(lambda D,k:(D.ellipse([(h[0]-3.9)*S,(h[1]-3.9)*S,(h[0]+3.9)*S,(h[1]+3.9)*S],fill=k(g[0] if far else g[1])),D.ellipse([(h[0]-2.6)*S,(h[1]-3)*S,(h[0]+2.4)*S,(h[1]+1.6)*S],fill=k(g[1] if far else g[2]))))
def sword(c,h,v,vk):
    ux,uy=math.cos(math.radians(v)),math.sin(math.radians(v));n=1 if ux>=0 else -1;nx,ny=-uy*n,ux*n;X=vk
    P=lambda s,w:((h[0]+ux*s*X+nx*w)*S,(h[1]+uy*s*X+ny*w)*S);L=38
    # the back of the blade is nearly straight, the edge swells and curves up to the point
    back=[(4,-2.2),(14,-2.4),(24,-2.4),(32,-3),(L,-4.4)];edge=[(L-2,-1),(33,1.6),(26,2.7),(16,2.6),(4,2)]
    def fn(D,k):D.polygon([P(*q) for q in back+edge],fill=k('a0a8b8'));D.polygon([P(*q) for q in back]+[P(L-3,-2.4),P(31,-1.1),P(24,-.7),P(14,-.7),P(4,-.7)],fill=k('e2e8f0'))
    c.draw(fn)
    def bow(D,k):          # the gold guard round the hand
        q=[P(-6/max(X,.45),2),P(-4/max(X,.45),6.2),P(1,6.6),P(4.6,4)]
        for a,b in zip(q,q[1:]):D.line([a,b],fill=k(GOLD[1]),width=int(1.9*S))
        D.polygon([P(2.6,-4.4),P(4.8,-4.4),P(4.8,5),P(2.6,5)],fill=k(GOLD[1]));D.polygon([P(-7.4/max(X,.45),-1.6),P(-4.6,-1.6),P(-4.6,1.8),P(-7.4/max(X,.45),1.8)],fill=k(GOLD[1]))
    c.draw(bow)
def pistol(c,h,v):
    """as the captain's, smaller: v the way it points"""
    ux,uy=math.cos(math.radians(v)),math.sin(math.radians(v));n=1 if ux>=0 else -1;nx,ny=-uy*n,ux*n;P=lambda s,w:((h[0]+ux*s+nx*w)*S,(h[1]+uy*s+ny*w)*S)
    def fn(D,k):
        D.polygon([P(-3.4,2.6),P(-1.8,-2.6),P(8,-3.4),P(12,-3),P(12,-.6),P(5,.4),P(1.8,3.4)],fill=k('764830'));D.polygon([P(-3.4,2.6),P(-2.6,.4),P(1.6,.6),P(1.8,3.4)],fill=k('543226'))
        D.polygon([P(2,-6),P(19,-6),P(19,-3.1),P(2,-3.1)],fill=k('a0a8b8'));D.polygon([P(2,-6),P(19,-6),P(19,-4.9),P(2,-4.9)],fill=k('e2e8f0'));D.polygon([P(17.4,-6.6),P(20,-6.6),P(20,-2.4),P(17.4,-2.4)],fill=k(GOLD[1]))
        D.polygon([P(-.6,-7),P(1.4,-8),P(3,-5.6),P(1,-4.6)],fill=k('6a7286'));D.polygon([P(6.4,-3.6),P(8,-3.6),P(8,-.6),P(6.4,-.6)],fill=k(GOLD[1]))
    c.draw(fn)
def bottle(c,h,v,at=-1):
    ux,uy=math.cos(math.radians(v)),math.sin(math.radians(v));nx,ny=-uy,ux;P=lambda s,w:((h[0]+ux*(s-at)+nx*w)*S,(h[1]+uy*(s-at)+ny*w)*S)
    def fn(D,k):
        D.polygon([P(-4,-1.7),P(2,-1.7),P(5,-4),P(15,-4),P(15,4),P(5,4),P(2,1.7),P(-4,1.7)],fill=k('2c6a3a'));D.polygon([P(-4,-1.7),P(2,-1.7),P(5,-4),P(15,-4),P(15,-1.6),P(5,-1.6),P(2,-.4),P(-4,-.4)],fill=k('4c9a52'))
        D.polygon([P(8.6,-3),P(12.4,-3),P(12.4,3),P(8.6,3)],fill=k('f3e4c4'));D.polygon([P(9.8,-1),P(11.2,-1),P(11.2,1.2),P(9.8,1.2)],fill=k('841220'));D.polygon([P(-6,-1.7),P(-3.6,-1.7),P(-3.6,1.7),P(-6,1.7)],fill=k('965c22'))
    c.draw(fn)
def cracker(c,h):
    def fn(D,k):
        D.rounded_rectangle([(h[0]-4)*S,(h[1]-4)*S,(h[0]+4.2)*S,(h[1]+4.2)*S],S*2,fill=k('d8a05a'));D.rectangle([(h[0]-3)*S,(h[1]-3)*S,(h[0]+3)*S,(h[1]-.5)*S],fill=k('f0c888'))
        for x,y in((-2,-1),(1.4,-1),(-2,2),(1.4,2)):D.rectangle([(h[0]+x)*S,(h[1]+y)*S,(h[0]+x+1)*S,(h[1]+y+1)*S],fill=k('965c22'))
    c.draw(fn)
def arc(c,path,L=38):
    """the white trail of the blade"""
    n=len(path)-1;Q=[]
    for i,(h,v,k) in enumerate(path):
        w=13*(i/n)**.8;u=(math.cos(math.radians(v))*k,math.sin(math.radians(v))*k);Q.append([((h[0]+u[0]*l)*S,(h[1]+u[1]*l)*S) for l in(L,L-w/2,L-w)])
    def fn(D,k):
        for a,b in zip(Q,Q[1:]):D.polygon([a[0],b[0],b[1],a[1]],fill=k('ffffff'));D.polygon([a[1],b[1],b[2],a[2]],fill=k('c8d6ea'))
    c.draw(fn,line=False)
def stars(c,at,f,far=None):
    for n in range(3):
        t=math.tau*(n/3+f/12);x,y=round(at[0]+16*math.cos(t)),round(at[1]+4*math.sin(t));b=1 if math.sin(t)<-.3 else 2
        for i,j,q in [(0,0,'fff0a0')]+[(i*k,j*k,'fad268') for k in range(1,b+1) for i,j in((1,0),(-1,0),(0,1),(0,-1))]:
            if 0<=y+j<c.h and 0<=x+i<c.w:c.a[y+j,x+i]=hexa(q)+(255,)
def picture(P,who,q):
    o=-1 if who=='woman' else 0;q={**REST,**{k:v for k,v in q.items() if v is not None or k in('hold','fx','fhold','na','fa','ne','fl_e')}};c=Canvas(W,H,FOOT);r=q['b'];hip=(OX+HIP[0]-MID+q['x'],FOOT-1-(103-HIP[1])+q['y']);hs=(HIP[0]+o,HIP[1])
    at=lambda x,y:(lambda v:(hip[0]+v[0],hip[1]+v[1]))(spin(x-HIP[0],y-HIP[1],r));sq=at
    fl=FOOT-1
    def ank(l,h):
        x,hh,t=l;low=max(spin(u+1,v+5.6,t)[1] for u,v in((-4.8,0),(7.8,0),(-4.8,-5)));return (OX+x,fl-low-hh),t
    ns,fs=at(33.5,51.5),at(53.5,51.5);up=lambda s,a:(s[0],s[1]-3.5*max(0,min(1,-a[1]/18)));ns,fs=up(ns,q['arm']),up(fs,q['farm']);nh=(ns[0]+q['arm'][0],ns[1]+q['arm'][1]);fh=(fs[0]+q['farm'][0],fs[1]+q['farm'][1])
    if q['na']:nh=(OX+q['na'][0],FOOT+q['na'][1])
    if q['fa']:fh=(OX+q['fa'][0],FOOT+q['fa'][1])
    ne,fle=((OX+v[0],FOOT+v[1]) if v else None for v in(q['ne'],q['fl_e']))
    def sunk(flag,fn):       # what is in the hole is hidden behind its far edge, and below
        nonlocal c
        if flag not in q['rim']:return fn()
        old=c;c=Canvas(W,H,FOOT);fn();c.a[FOOT-1:,OX+RIM:]=0;c.a[FOOT+q['low']:]=0;old.over(c.a);c=old
    sunk('b',lambda:c.turn(P['coat2'],r+q['co2'],(54+o,64),at(54,64)))
    def far():
        h=arm(c,fs,fh,q['fbend'],1,fle)
        if q['fhold']=='hat':c.turn(P['hat'],q['v'],(44+o,27),(h[0],h[1]-3))
        if q['fhold']=='pistol':pistol(c,h,q['fv'])
        hand(c,h,1)
    if not q['front']&2:sunk('a',far)
    fa_,ft=ank(q['fl'],hip);sunk('f',lambda:leg(c,at(48,73),fa_,ft,(BREECH[1],BOOT[1])));na_,nt=ank(q['nl'],hip);sunk('n',lambda:leg(c,at(36.5,73),na_,nt,(BREECH[0],BOOT[0])))
    sunk('b',lambda:c.turn(P['coat'],r+q['co'],(34+o,64),at(34,64)));he=r+q['h'];hp=at(45,45);hat=lambda x,y:(lambda v:(hp[0]+v[0],hp[1]+v[1]))(spin(x-45,y-45,he))
    c.turn(P['tail'],he+q['ta'],(32+o,34) if who=='man' else (33+o,35),hat(32,34) if who=='man' else hat(33,35))
    sunk('b',lambda:c.turn(P['body'],r,hs,hip))
    if q['belt']:sunk('b',lambda:c.turn(P['pistol_belt'],r,hs,hip))
    if q['hat']:c.turn(P['feather'],he+q['fe'],(32+o,20),hat(32,20))
    n='head' if q['hat'] else 'bare';c.turn(P[n+('-'+q['face'] if q['face'] else '')],he,(45+o,45),hp)
    if q['hup'] is not None:
        z=hat(44+o,27);c.turn(P['hat'],he+q['v']*.0,(44+o,27),(z[0],z[1]-q['hup']))
    if q['front']&2:far()
    e,h=(ne,nh) if ne else elbow(ns,nh,q['bend']);w=q['hold']
    def held():
        if w=='sword':sword(c,h,q['v'],q['vk'])
        elif w=='pistol':pistol(c,h,q['v'])
        elif w=='bottle':bottle(c,h,q['v'])
        elif w=='cracker':cracker(c,(h[0]+3,h[1]-3))
        elif w=='hat':c.turn(P['hat'],q['v'],(44+o,27),(h[0]+1,h[1]-3))
    if q['front']&1:held();arm(c,ns,nh,q['bend'],0,ne);hand(c,h,0)
    elif 'a' in q['rim']:sunk('a',lambda:(arm(c,ns,nh,q['bend'],0,ne),hand(c,h,0)))
    else:arm(c,ns,nh,q['bend'],0,ne);held();hand(c,h,0)
    if q['roll']:c.over(np.zeros_like(c.a));p=Part(c.a);b=Canvas(W,H,FOOT);b.turn(p,q['roll'],hip,hip);c=b
    c.clean(ground=not q['rim'])
    if q['rim']:c.a[FOOT+q['low']:]=0
    if q['trail']:
        f=q['_from'];path=[]
        for i in range(25):
            u=i/24;b=f.get('b',0)+(r-f.get('b',0))*u;z={k:mix(f.get(k,REST[k]),q[k],u) for k in('x','y','arm','v','vk')};hh=(OX+HIP[0]-MID+z['x'],FOOT-1-(103-HIP[1])+z['y']);v=spin(33.5-HIP[0],51.5-HIP[1],b);path.append(((hh[0]+v[0]+z['arm'][0],hh[1]+v[1]+z['arm'][1]),z['v'],z['vk']))
        t=Canvas(W,H,FOOT);arc(t,path);m=t.a[...,3]>0;own=np.zeros_like(m)
        k=Canvas(W,H,FOOT);arm(k,ns,nh,q['bend'],0)
        if w=='sword':sword(k,h,q['v'],q['vk'])
        hand(k,h,0);m&=~(k.a[...,3]>0);c.a[m]=t.a[m]
    fx=q['fx']
    if fx:
        if fx[0]=='stars':stars(c,(hp[0]-6,hp[1]-33),fx[1])
        if fx[0]=='flash':c.flash()
        if fx[0]=='soot':c.soot()
        if fx[0]=='ring':p=(h[0]+fx[1],h[1]+fx[2])
    if q['lift']:
        z=np.zeros_like(c.a);n=round(q['lift']);z[:H-n]=c.a[n:];c.a=z
    if q['flip']:z=np.zeros_like(c.a);z[:]=c.a[:,::-1];z=np.roll(z,2*OX-W+1,1);c.a=z
    dx=round(q['lift']);return c.image(),[round(v) for v in(h[0]-OX,h[1]-FOOT-dx,fh[0]-OX,fh[1]-FOOT-dx,q['v'])]
# ---- the moves
def round_path(K,on,front,back):
    """a foot in one round: on the ground from front to back, then through the air by way of K"""
    def f(p):
        p%=1
        if p<=on:
            u=p/on;t=-14*(1-u/.15) if u<.15 else 40*((u-.55)/.45)**1.4 if u>.55 else 0;return (front+(back-front)*u,0,t)
        Q=[(on,back,0,40)]+K+[(1,front,0,-14)];Q=[(on*.7,back+(front-back)*.3,0,20)]+Q+[(1+on*.3,front+(back-front)*.3,0,0)]
        for i in range(1,len(Q)-2):
            (t0,*A),(t1,*B)=Q[i],Q[i+1]
            if t0<=p<=t1:
                u=(p-t0)/(t1-t0);r=[]
                for c in range(3):
                    m0=(Q[i+1][c+1]-Q[i-1][c+1])/(Q[i+1][0]-Q[i-1][0])*(t1-t0);m1=(Q[i+2][c+1]-Q[i][c+1])/(Q[i+2][0]-Q[i][0])*(t1-t0);r.append((2*u**3-3*u*u+1)*A[c]+(u**3-2*u*u+u)*m0+(3*u*u-2*u**3)*B[c]+(u**3-u*u)*m1)
                r[1]=max(0,r[1]);return tuple(r)
    return f
WALK=round_path([(.62,-11,3.4,50),(.76,-2,2.6,30),(.88,8,2,-6)],.5,10,-9);RUN=round_path([(.46,-19,11,74),(.58,-13,14,86),(.72,3,12,42),(.85,15,9,4),(.94,16,4,-12)],.34,11,-17)
def cycle(n,ms,fn):return [(fn(i/n),ms) for i in range(n)]
def walk(hold=None,**k):
    def f(t):
        s=math.cos(math.tau*(t-.03));n,fa=WALK(t),WALK(t+.5);y=1.2-1.2*math.cos(2*math.tau*(t-.02));y=1.4*abs(math.sin(math.tau*(t-.27)))
        d=dict(nl=(n[0]-5,n[1],n[2]),fl=(fa[0]+6,fa[1]+1,fa[2]),y=1.6*math.cos(2*math.tau*(t-.04)),b=2,h=-2,arm=(-5-8*s,21.5),farm=(6+7*s,20),fe=3*math.sin(2*math.tau*t),ta=5*math.sin(2*math.tau*t+1),co=3+4*math.sin(2*math.tau*t+.5),co2=-3*s,hold=hold,v=24+8*s);d.update(k);return d
    return cycle(16,71,f)
def run(hold=None,**k):
    def f(t):
        s=math.cos(math.tau*(t-.05));n,fa=RUN(t),RUN(t+.5);d=dict(nl=(n[0]-4,n[1],n[2]),fl=(fa[0]+6,fa[1]+1,fa[2]),y=1.5+2.2*math.cos(2*math.tau*(t-.18)),x=3,b=15,h=-11,arm=(1-9*s,14+2.5*s),farm=(5+8*s,13-2.5*s),bend=1,fbend=1,fe=9+5*math.sin(2*math.tau*t),ta=22+8*math.sin(2*math.tau*t+1),co=24+7*math.sin(2*math.tau*t+.5),co2=16,hold=hold,v=10-14*s)
        if hold=='sword':d['arm']=(-1-5*s,16+s)
        d.update(k);return d
    return cycle(12,42,f)
READY=dict(b=3,h=-3,y=3,x=1,nl=(-15,0,0),fl=(14,0,0),arm=(7,18),hold='sword',v=-24,farm=(9,15),co=3)
AIR=dict(y=0,nl=(-10,14,34),fl=(14,12,4),arm=(6,14),farm=(12,8),co=26,ta=20,fe=12,b=8,h=-6)
def blink(b,k=0):return [({**b},300,3,'io',150),({**b,'face':'shut'},90),({**b},420)]
B1=dict(y=1,arm=(-5.5,22),fe=3,ta=3);LIE=dict(b=-78,h=16,x=-14,y=23,nl=(26,0,-58),fl=(18,0,0),arm=(-13,10),farm=(-3,14),face='shut',co=60,co2=60,fe=-22,ta=-20)
PULL=dict(farm=(20,-4),fhold='pistol',fv=0,belt=0,front=0,arm=(-6,19),hold='sword',v=34,vk=1,nl=(-15,0,0),fl=(15,0,0),y=3,x=0,b=-2,h=0,co=6,face='grit')
CHEER=dict(arm=(-9,-20),face='glad',y=-1,b=-3,h=-5)
def moves():
    M={}
    m=lambda n,k,base=REST,loop=False,**a:M.__setitem__(n,dict(f=tween(base,k,REST),loop=loop,**a))
    raw=lambda n,k,loop=True,**a:M.__setitem__(n,dict(f=k,loop=loop,**a))
    brea=lambda b,**up:[({**b},260),({**b,'y':b.get('y',0)+1,'fe':3,'ta':3,**up},260,2,'io',170),({**b,'fe':-1},200,2,'io',170),({**b,'face':b.get('face') or 'shut'},100),({**b,'y':b.get('y',0)+1,'fe':3,'ta':3,**up},260,2,'io',170),({**b},150,2,'io',170)]
    m('idle',brea({}),loop=True);m('ready',brea(READY,arm=(7,19),v=-21),READY,True);m('bare',brea(dict(hat=0)),dict(REST,hat=0),True)
    raw('walk',walk(),step=38/16);raw('run',run(),step=28/.34/12);raw('runsword',run('sword'),step=28/.34/12)
    JUMP=[(dict(y=8,b=14,h=-8,arm=(-3,20),farm=(5,18),nl=(-12,0,0),fl=(11,0,0),co=-8),90,2,'out',45),(dict(y=-3,b=8,h=-6,nl=(-15,3,48),fl=(13,14,-4),arm=(4,16),farm=(12,7),co=10,fe=-10,ta=-10),80),({**AIR,'fe':-6,'ta':-4},120),(dict(fe=8,ta=14,co=34,arm=(7,13)),130),(dict(nl=(-7,9,18),fl=(12,6,-12),fe=20,ta=30,co=40,arm=(6,15),farm=(12,9)),130)]
    LAND=[(dict(fresh=1,y=10,b=16,h=-8,arm=(2,19),farm=(9,16),nl=(-11,0,0),fl=(14,0,0),fe=-16,ta=-16,co=-8),90),(dict(y=5,b=7,h=-4,fe=-6,co=0,ta=-6),70),(dict(fresh=1),80)]
    m('jump',JUMP+LAND,air=(2,6),up=38)
    # the sword: out to the side, diagonally up, and stop; back down from the other side; and once with all his weight from above
    WIND=(dict(b=-4,h=2,x=-3,y=3,arm=(-13,13),v=150,vk=.6,nl=(-15,0,0),fl=(12,0,0),co=-6,face='grit',farm=(8,16)),90,2,'out',40)
    m('slash1',[WIND,(dict(b=6,x=2,arm=(5,18),v=62,vk=.85,trail=1),35),(dict(b=12,x=6,h=-6,y=4,arm=(20,2),v=-28,vk=1,fl=(21,0,0),nl=(-16,0,18),trail=1,co=12,farm=(-4,18)),45),(dict(arm=(21,-8),v=-58,trail=1),45),(dict(trail=0,arm=(21,-9),v=-60),140),({**READY,'face':''},60,3)],READY)
    m('slash2',[(dict(b=2,h=0,x=3,arm=(-9,-17),v=-140,vk=.9,trail=0,face='grit',fl=(16,0,0)),90,2,'out',40),(dict(b=10,x=6,arm=(20,-3),v=-20,vk=1,fl=(21,0,0),nl=(-16,0,18),trail=1,co=10),40),(dict(b=17,h=-9,x=8,y=6,arm=(13,15),v=48,trail=1,co=16),45),(dict(arm=(2,20),v=105,vk=.8,trail=1),45),(dict(trail=0,arm=(0,20),v=108),130),({**READY,'face':''},60,3)],READY)
    m('slash3',[(dict(b=-8,h=4,x=-3,y=5,arm=(-4,-18),v=-160,vk=.9,nl=(-16,0,0),fl=(10,0,0),face='grit',farm=(2,-15),co=-8),150,3,'out',45),(dict(b=2,y=-3,x=4,arm=(9,-20),v=-70,vk=1,lift=6,nl=(-14,0,30),fl=(16,3,-6)),50),(dict(b=20,h=-10,x=9,y=9,lift=0,arm=(20,4),farm=(3,10),v=14,fl=(24,0,0),nl=(-17,0,24),trail=1,co=22),45),(dict(b=24,arm=(13,14),v=52,trail=1),45),(dict(trail=0),220),({**READY,'face':''},70,3)],READY)
    m('parry',[(dict(b=-6,h=4,x=-4,y=5,arm=(20,-6),v=-112,farm=(5,17),fl=(13,0,0),nl=(-18,0,0),face='grit'),160,2,'out',40),(dict(b=-9,x=-7,arm=(18,-8),v=-118),60),(dict(b=8,x=3,arm=(20,-6),v=-38,fl=(18,0,0)),90,2,'out',40),({**READY,'face':''},60,2)],READY)
    m('miss',[WIND,(dict(b=16,h=-6,x=8,y=6,arm=(20,8),v=20,vk=1,fl=(22,0,0),nl=(-16,0,20),trail=1,co=14,face='o'),60),(dict(b=20,arm=(12,16),v=60,trail=1),60),(dict(trail=0,b=12,x=6,h=-14,arm=(8,19),v=50),220)],READY)
    KNOCK=[(dict(b=-16,h=14,x=-5,y=0,nl=(-13,1,8),fl=(9,4,-24),arm=(10,-6),farm=(14,-4),face='ouch',fx=('flash',),fe=16,ta=16,co=-10,belt=1),70),(dict(b=-38,h=16,x=-9,y=-3,nl=(-2,8,-18),fl=(13,15,-38),arm=(6,-14),farm=(12,-12),fx=None,co=-26),90),(dict(b=-64,h=14,x=-12,y=12,nl=(14,14,-50),fl=(20,20,-60),arm=(-4,-16),farm=(6,-16),co=10,fe=26),80),({**LIE,'y':22,'nl':(24,12,-66),'fl':(20,17,-62),'arm':(-15,2),'face':'ouch'},90),({**LIE},110)]
    m('hurt',KNOCK);m('lie',[({**LIE,'y':23+(i in(3,4,5)),'fx':('stars',i)},110) for i in range(8)],{**REST,**LIE},True)
    UP=[({**LIE},60),(dict(b=-40,h=20,x=-10,y=21,nl=(14,0,0),fl=(20,0,0),arm=(-12,14),farm=(6,14),co=50,co2=30),140,2),(dict(b=24,h=-14,x=-4,y=17,nl=(-10,0,20),fl=(12,0,0),arm=(4,19),farm=(5,18),co=10,co2=0,fe=0,ta=0),130,2),(dict(b=10,h=-10,x=-1,y=6,nl=(-12,0,0),face=''),90),(dict(fresh=1),100,2)]
    m('getup',UP,{**REST,**LIE})
    HV=[-66,-104,-150,-172,-174];SW=dict(hold='sword',v=-174,vk=1,arm=(-14,2))
    m('hurtsword',[({**k[0],'hold':'sword','v':v,**({'arm':(-14,2)} if v==-174 else {})},*k[1:]) for k,v in zip(KNOCK,HV)],READY);m('liesword',[({**LIE,**SW,'y':23+(i in(3,4,5)),'fx':('stars',i)},110) for i in range(8)],{**REST,**LIE,**SW},True)
    m('upsword',[({**k[0],'v':v},*k[1:]) for k,v in zip(UP[:4],(-174,-120,-20,-16))]+[({**READY,'face':''},110,2)],{**REST,**LIE,**SW})
    m('dodgesword',[(dict(b=-22,h=14,x=-8,y=4,arm=(2,17),v=-66,farm=(-2,18),nl=(-18,0,0),fl=(10,2,-18),face='o',co=-14),240,2,'out',40),({**READY,'face':''},110,3)],READY)
    m('parrymiss',[(dict(b=-6,h=4,x=-4,y=5,arm=(20,-6),v=-112,farm=(5,17),fl=(13,0,0),nl=(-18,0,0),face='grit'),120,2,'out',40),(dict(arm=(-2,-20),v=-168,vk=.9,b=-14,h=8,x=-8,face='o',farm=(14,-2),fl=(12,3,-16),co=-12),60),(dict(arm=(-10,-14),v=-190,b=-16),70)],READY,hit=2)
    m('dodgemiss',[(dict(b=-10,h=8,x=-4,y=5,arm=(4,17),v=-50,farm=(4,16),nl=(-17,0,0),fl=(11,1,-10),face='o',co=-8),130,2,'out',40),(dict(b=-13,h=12,x=-6,y=8,arm=(8,2),v=-96,farm=(12,-6),face='ouch'),90)],READY)
    # the hole, and the sea: short, down, up at the far side
    m('fall',[({**AIR,'face':'o','arm':(-9,-20),'farm':(13,-17),'b':-6,'h':8,'ta':-30,'fe':-26,'co':30,'co2':-20,'nl':(-11,12,20),'fl':(13,9,-10)},80),(dict(arm=(-14,-17),farm=(9,-20),nl=(-6,9,-10),fl=(15,14,20),h=12),80),(dict(arm=(-7,-21),farm=(15,-14),nl=(-14,14,30),fl=(9,8,0)),80),(dict(arm=(-13,-18),farm=(11,-18),nl=(-9,8,0),fl=(14,12,-14)),80)],REST,True)
    # too short: the chest against the far edge, both arms on the deck; hangs there dazed; pulls himself up. The edge stays where it is in the picture
    # the same climb as the knights' (make/fall.py), picture by picture: where his shoulders, elbows, hands and feet are, there are the pirate's
    def as_knight(hip,b,ne,na,fe,fa,near=None,far=None,**k):
        v=spin(-.25,-4.25,b);x,y=hip[0]+v[0],hip[1]+v[1]          # the pirate's shoulders are a little lower than the knight's
        def reach(at,h,e):          # where nothing is said of the elbow, his own arm, never longer than it is
            if e:return e,h
            q=spin(at-HIP[0],51.5-HIP[1],b);return elbow((HIP[0]-MID+x-1+q[0],-1-(103-HIP[1])+y+32+q[1]),h,0)
        ne,na=reach(33.5,na,ne);fe,fa=reach(53.5,fa,fe)
        def foot(p,side):
            if p is None:return (2,-46,10)
            if len(p)==2:return (p[0]-122,0,0)
            t=p[2];low=max(spin(u+1,w+5.6,t)[1] for u,w in((-4.8,0),(7.8,0),(-4.8,-5)));return (hip[0]+side*math.cos(math.radians(b))+p[0],-1-low-(hip[1]+side*.5*math.sin(math.radians(b))+p[1]),t)
        return dict(x=x-1,y=y+32,b=b,h=-.4*b,ne=ne,na=na,fl_e=fe,fa=fa,nl=foot(near,-5),fl=foot(far,6),front=0,low=10,co=4,co2=0,fe=0,ta=0,**{**dict(rim='bnf',face=''),**k})
    HANG=as_knight((-1.4,17.6),13,(11,-4.5),(22,-1),(24.4,-8.7),(35,-7),face='shut')
    OUT=[(as_knight((.6,14.4),9,(11.1,-5.8),(22,-1),(25.1,-10.5),(35,-7)),150),(as_knight((1.3,3.2),19,(13.4,-12),(22,-3),(28.2,-14.6),(35,-8),face='grit'),130,2),(as_knight((4.6,-8.500),46,(22,-17.500),(25,-4),(33,-17),(36,-8),(-10,16,40),(-6,20,30),face='grit'),130,2),
      (as_knight((11,-20),34,None,(27,-17),None,(41,-16),(-9,17,46),(148,0),rim='bn'),140,2),(as_knight((20,-22),18,None,(27,-23),None,(43,-22),(142.500,0),(158,0),rim=''),120),
      (dict(REST,x=30,y=2,b=5,h=-3,ne=(18.500,-39),na=(22,-29),fl_e=(43,-39),fa=(45,-28),nl=(20,0,0),fl=(40,0,0)),100),({**REST,'x':32,'nl':(20,0,0),'fl':(42,0,0)},110)]
    m('edge',[(as_knight((1.9,15.3),4,(10.4,-9.9),(21,-6),(21.7,-13.7),(31,-13),face='ouch'),70),(as_knight((-1.8,16.1),15,(11.4,-8.7),(21,-3),(24,-9.6),(34,-8),face='shut'),110)],{**REST,**HANG})
    m('hang',[({**HANG,'y':HANG['y']+d,'b':13-e,'fx':('stars',i*2)},210) for i,(d,e) in enumerate(((0,0),(.2,1),(-.8,2),(.2,1)))],{**REST,**HANG},True)
    m('climb',OUT,{**REST,**HANG},ends=32)
    SEA=dict(low=26);m('climbsea',[({**HANG,**SEA,'rim':'bnfa','y':HANG['y']+46,'b':0,'h':0,'ne':(3,36),'na':(8,26),'fl_e':(12,32),'fa':(12,20)},60),({**HANG,**SEA,'rim':'bnfa','y':HANG['y']+24,'b':4,'h':0,'ne':(6,12),'na':(14,2),'fl_e':(16,4),'fa':(25,-5),'face':''},120,2),({**HANG,**SEA,'y':HANG['y']+10,'rim':'bnfa','ne':(10,-1),'na':(21,-2),'fl_e':(23,-5),'fa':(35,-7)},200,2),({**HANG,**SEA},170)]+[({**k[0],**({} if k[0].get('rim','b')=='' else SEA)},*k[1:]) for k in OUT],{**REST,**HANG,**SEA},ends=32)
    WET=dict(b=8,h=10,y=2,arm=(-4,22),farm=(6,21),face='shut',fe=-30,ta=-12)
    m('soaked',[({**WET},300),(dict(h=0,b=2,fe=14,ta=20,x=-2),60),(dict(h=12,b=8,fe=-24,ta=-24,x=2),60),(dict(h=0,b=2,fe=14,ta=20,x=-2),60),(dict(h=12,b=8,fe=-24,ta=-24,x=2),60),(dict(h=4,b=4,fe=0,ta=0,x=0),200,2),(dict(fresh=1),200,2)],{**REST,**WET})
    # the rope
    R=dict(b=-14,h=10,y=-2,arm=(22,-5),farm=(9,-19),nl=(4,10,-8),fl=(16,14,-20),co=8,co2=4,ta=4,fe=4)
    m('grab',JUMP[:2]+[(dict(b=2,arm=(20,-9),farm=(8,-20),nl=(-12,12,40),fl=(12,14,0)),80),({**R},90,2,'out')],hands=1)
    m('swing',[({**R,'b':-14+8*math.sin(math.tau*i/8),'nl':(4-7*math.sin(math.tau*i/8),10,-8+16*math.sin(math.tau*i/8)),'fl':(16-7*math.sin(math.tau*i/8),14,-20+16*math.sin(math.tau*i/8)),'co':8+12*math.sin(math.tau*i/8-1),'ta':10*math.sin(math.tau*i/8-1),'fe':8*math.sin(math.tau*i/8-1)},90) for i in range(8)],{**REST,**R},True,hands=1)
    m('letgo',[({**R,'b':4,'nl':(-10,14,30),'fl':(14,16,-10)},70),({**AIR,'front':0,'face':'glad'},120),(dict(nl=(-7,9,18),fl=(12,6,-12),fe=20,ta=30,co=40),110)]+LAND,{**REST,**R},air=(0,2))
    # the cutlass: the hand goes over to the left hip, draws, and brings it round to the front; and back again
    REACH=dict(b=5,h=-4,y=3,x=0,arm=(15,15),nl=(-14,0,0),fl=(12,0,0),farm=(3,20),co=-3)
    m('drawsword',[(REACH,90,2,'out',40),(dict(hold='sword',v=132,vk=.45,arm=(15,12)),45),(dict(arm=(15,0),v=122,vk=.8,b=1),45),(dict(arm=(9,-15),v=84,vk=.9,b=-4,h=2,face='grit',co=6),55),(dict(arm=(14,-14),v=-62,vk=1,b=2),50),(dict(arm=(20,4),v=0,trail=1,b=8,x=3,y=4,fl=(15,0,0)),45),(dict(trail=0,arm=(17,12),v=8),90),({**READY,'face':''},70,3)])
    m('sheathe',[(dict(b=0,h=0,y=1,x=0,arm=(13,-4),v=-88,nl=(-13,0,0),fl=(11,0,0)),100,2),(dict(arm=(13,-9),v=60,vk=.9),55),(dict(arm=(15,0),v=122,vk=.8,b=3,h=-4),60),(dict(arm=(15,12),v=132,vk=.45),60),(dict(hold=None,arm=(15,14)),90),(dict(fresh=1),110,3)],READY)
    # the pistol: out in one jump, in the left hand, and with the right hand the cutlass; and back into the belt with a turn round the finger
    m('draw',[(dict(PULL,arm=(15,14),hold=None,farm=(-9,13),fhold=None,belt=1,front=2,face=''),45),(dict(PULL,arm=(13,2),v=118,vk=.8,farm=(9,4),fv=-46,x=-2),45),(dict(PULL),160)]);m('aim',[({**PULL},260),(dict(y=4,farm=(20,-3.4)),260,2,'io',150),(dict(y=3,farm=(20,-4)),200,2,'io',150)],{**REST,**PULL},True)
    m('shoot',[({**PULL},30),(dict(b=-9,x=-4,h=4,farm=(15,-10),fv=-34,fe=14,ta=12,co=-8,v=44),60),(dict(b=-6,x=-3,farm=(16,-8),fv=-22),90),(dict(b=-2,x=0,h=0,farm=(20,-4),fv=0,fe=0,ta=0,co=6,v=34),220,3)],{**REST,**PULL},muzzle=(20,-5))
    m('holster',[(dict(farm=(14,2),fv=-60,face='smile'),60),(dict(fv=-180),50),(dict(fv=-300),50),(dict(fv=-420),50),(dict(farm=(9,5),fv=-540),50),(dict(farm=(0,11),front=2,fv=-630,b=0,y=2),70),(dict(farm=(-9,13),fhold=None,belt=1),110),({**READY,'front':0,'face':'smile'},160,3)],{**REST,**PULL})
    m('shot',[(dict(fresh=1,face='o',b=-4),40)]+KNOCK)
    # the bottle and the cracker
    def thrown(w):
        t=dict(arm=(-14,-13),hold=w,v=-120,b=-13,h=8,x=-5,y=3,nl=(-14,0,0),fl=(13,2,-14),farm=(15,-2),co=-8,face='grit')
        return [(dict(arm=(6,14),hold=w,v=-70),160,2),(t,200,3,'out',50),(dict(b=4,x=2,arm=(4,-20),v=-60,fl=(18,0,0),nl=(-15,0,20),farm=(4,12)),40),(dict(b=16,h=-8,x=6,arm=(20,-6),hold=None,fl=(20,0,0),nl=(-17,0,34),farm=(-9,16),co=16,fe=-8),60),(dict(b=22,y=5,arm=(15,12)),180),(dict(fresh=1),120,3)]
    m('bottle',thrown('bottle'),release=5);m('cracker',[({**k[0],'hat':0},*k[1:]) for k in thrown('cracker')],dict(REST,hat=0),release=5);m('toss',thrown('cracker'),release=5)
    D=dict(b=34,h=8,y=17,x=-3,nl=(-13,0,24),fl=(13,0,0),arm=(9,-9),farm=(2,-12),face='shut',front=2,co=-14,bend=1)
    m('duck',[(D,90,2,'out'),(dict(y=18),130),(dict(y=17),130),(dict(y=18),130)],back=1);m('ducked',[(dict(D),130),(dict(D,y=18,x=-2),130)],{**REST,**D},True)
    m('cheer',[(dict(y=6,b=6,arm=(-6,16),farm=(6,16),face='glad'),80,2),({**CHEER,'lift':10,'farm':(12,-17),'nl':(-12,6,30),'fl':(12,8,10),'co':16,'ta':-14,'fe':-10},120,2,'out'),(dict(lift=11),70),(dict(CHEER,lift=0,y=5,nl=(-12,0,0),fl=(10,0,0),farm=(9,-14),co=-6,fe=10,ta=10),80),(dict(CHEER,y=0,farm=(7,14),co=0,fe=0,ta=0),130),(dict(arm=(-14,-17)),130),(dict(arm=(-6,-21)),130),(dict(arm=(-14,-17)),160),(dict(fresh=1),160,3)])
    m('cheersword',[(dict(y=6,b=6,arm=(2,18),face='glad'),80,2),({**CHEER,'hold':'sword','v':-84,'lift':9,'farm':(12,-12),'nl':(-12,6,30),'fl':(12,8,10),'co':16},120,2,'out'),(dict(CHEER,lift=0,y=4,nl=(-13,0,0),fl=(11,0,0),farm=(8,15),v=-80,co=0),90),(dict(y=0,arm=(-6,-21),v=-70),140),(dict(arm=(-12,-18),v=-104),140),(dict(arm=(-6,-21),v=-70),140),(dict(arm=(-4,18),v=60,b=0,face='smile'),140,3),({**READY,'face':''},120,2)],READY)
    # the hat, the parrot, the egg
    U=dict(hat=0,arm=(-7,-16),farm=(8,-15),face='o',b=-6,h=-4)
    m('robbed',[(dict(hat=0,h=10,y=4,face='shut'),90),(U,120,2,'out'),(dict(arm=(-13,-15),farm=(14,-13)),110),(dict(arm=(-7,-17),farm=(8,-16)),110),(dict(arm=(-13,-15),farm=(14,-13)),110),(dict(fresh=1,hat=0),130,3)])
    m('catch',[(dict(hat=0,y=6,b=6,arm=(-4,16),farm=(6,15),h=-14),110,2),(dict(U,lift=12,b=2,nl=(-12,7,34),fl=(12,8,10),arm=(-7,-21),farm=(12,-19),face='glad',h=-10),90,2,'out'),(dict(lift=14,hup=14),90),(dict(lift=0,y=5,nl=(-12,0,0),fl=(10,0,0),b=4,hup=13),90),(dict(y=0,b=0,hup=9,h=4,arm=(-6,-19),farm=(9,-18)),110),(dict(hup=2,arm=(-5,-14),farm=(6,-13),y=2),80,2),(dict(hat=1,hup=None,face='smile',h=8,y=2),160),(dict(h=0),160),(dict(fresh=1,face='smile'),160,3)],dict(REST,hat=0),grabs=4)
    m('pickup',[(dict(hat=0,b=40,h=-6,y=13,x=-4,arm=(9,20),farm=(4,18),nl=(-13,0,18),fl=(12,0,0)),170,3),(dict(hold='hat',v=170),120),(dict(b=14,y=5,arm=(18,2),v=60),70),(dict(hold=None,v=0,b=0,h=0,y=0,x=0,hup=12,arm=(-6,-18),farm=(9,-17),nl=(-12,0,0),fl=(10,0,0)),130),(dict(hup=2,arm=(-5,-14),farm=(6,-13)),70,2),(dict(hat=1,hup=None,h=8,y=2),160),(dict(fresh=1),160,3)],dict(REST,hat=0),grabs=3)
    m('egged',[(dict(hat=0,y=7,b=6,h=14,face='ouch',arm=(-10,14),farm=(10,14)),90),(dict(y=3,h=8),140),(dict(arm=(14,-10),farm=(3,12),h=2),180,2),(dict(arm=(17,-12),h=8),130),(dict(arm=(13,-8),h=0),130),(dict(fresh=1,hat=0,face='shut'),200,3)],dict(REST,hat=0))
    # the mermaid's song
    E=dict(arm=(0,-13),farm=(1,-13),bend=-1,fbend=1,face='ouch',b=8,h=8,y=5,nl=(-13,0,0),fl=(12,0,0))
    m('ears',[(dict(E,h=8+5*math.sin(math.tau*i/6),x=1.6*math.sin(math.tau*i/6)),110) for i in range(6)],{**REST,**E},True)
    m('love',[(dict(b=5*math.sin(math.tau*i/8),h=8*math.sin(math.tau*i/8-.6),x=2*math.sin(math.tau*i/8),arm=(5,11),farm=(-6,11),bend=0,front=2,face='glad',ta=6*math.sin(math.tau*i/8),fe=6*math.sin(math.tau*i/8)),130) for i in range(8)],REST,True)
    raw('lovewalk',walk(arm=(5,11),farm=(-6,11),front=2,face='glad',h=8),step=38/16)
    m('kick',[(dict(y=8,b=10,h=-6,arm=(-12,14),farm=(6,17),face='grit',co=-6),90,2,'out'),(dict(y=2,b=0,flip=1,arm=(-12,8),farm=(12,8),nl=(-9,3,20),fl=(9,9,20),co=36,co2=30,ta=40,lift=5),55),(dict(b=-4,flip=0,lift=10,arm=(-13,3),farm=(12,3),nl=(-4,8,10),fl=(16,18,-30)),50),(dict(b=-26,h=22,x=-5,lift=10,nl=(-9,2,14),fl=(28,21,-66),arm=(-14,8),farm=(4,18),co=20),55),(dict(b=-28,fl=(30,23,-72)),170),(dict(b=-4,h=0,x=0,y=5,lift=0,nl=(-12,0,0),fl=(14,0,0),co=0,co2=0,ta=0),90,2),(dict(fresh=1),120,2)],hit=5)
    # the chest
    m('stomp',[(dict(y=4,arm=(-15,4),farm=(14,4),face='grit',b=2),70),(dict(y=-2,lift=5,arm=(-13,-6),farm=(13,-7),nl=(-9,6,0),fl=(9,2,0)),80,2,'out'),(dict(y=7,lift=0,arm=(-14,10),farm=(14,9),nl=(-9,0,0),fl=(9,0,0),b=6),70)],{**REST,'nl':(-9,0,0),'fl':(9,0,0)},True)
    m('reach',[(dict(b=6,face='smile'),140),(dict(b=26,h=-16,y=6,x=3,nl=(-14,0,16),fl=(17,0,0),farm=(17,6),arm=(-9,17),face='o'),400,4)],hold=1)
    X=dict(b=22,h=-10,y=6,x=3,nl=(-14,0,16),fl=(17,0,0),farm=(18,9),arm=(-12,2),face='ouch')
    m('bitten',[(X,60),(dict(x=6,b=30,h=-20,y=3,nl=(-12,3,20),arm=(-14,-6)),60),(dict(x=-2,b=12,h=4,y=8,fl=(14,2,-10),nl=(-15,0,0),arm=(-8,8)),60),(dict(x=5,b=28,h=-16,y=4,fl=(17,0,0),arm=(-13,-8)),60)],{**REST,**X},True)
    # hit by the ball, by the bomb: black with smoke
    m('blasted',[({**k[0],**({'fx':('soot',)} if i else {})},*k[1:]) for i,k in enumerate(KNOCK)])
    m('sootyup',[({**k[0],'fx':('soot',)},*k[1:]) for k in UP],{**REST,**LIE,'fx':('soot',)})
    m('sooty',[(dict(fx=('soot',),h=12,b=10,y=3,face='shut'),160),(dict(h=2,b=2),90),(dict(h=14,b=12),90),(dict(h=2,b=2),90),(dict(h=14,b=12),200),(dict(h=0,b=0,y=0,face=''),260,2)],{**REST,'fx':('soot',)})
    KN=dict(b=14,h=14,y=18,x=-1,nl=(-15,0,52),fl=(12,0,0),arm=(15,8),hold='sword',v=88,farm=(8,15),face='shut',co=-10)
    m('beaten',[(dict(b=-8,h=12,y=4,arm=(-4,20),v=60,face='ouch'),140,2),(KN,300,4)],READY);m('breath',[(KN,300),(dict(y=19,h=17,b=16),300,3,'io',120),(dict(y=18,h=14,b=14),200,3,'io',120)],{**REST,**KN},True)
    m('look',[(dict(flip=0,h=-6),160),(dict(flip=1,h=0,face='o',y=3),420),(dict(flip=0,face=''),200)])
    # what was that? He scratches his head, looks one way and the other, and shrugs
    Q=dict(arm=(-2,-20),bend=-1,h=9,b=2,face='o',fe=4,ta=4)
    up,down=dict(arm=(0,-22)),dict(arm=(-4,-19));m('confused',[(Q,130,2,'out'),(up,90),(down,90),(up,90),({**down,'h':-4,'b':-2,'face':'shut','fe':-4,'ta':-4},130,2),({**up,'face':'o'},110),(down,110),(up,110),({**down,'h':9,'b':2,'fe':4,'ta':4},150,2)],REST,True)
    m('duckball',[(D,60,2,'out'),(dict(y=19),300),(dict(fresh=1),110,3)])
    m('dodge',[(dict(b=-22,h=14,x=-8,y=4,arm=(-14,8),farm=(-2,18),nl=(-18,0,0),fl=(10,2,-18),face='o',co=-14),240,2,'out',40),(dict(fresh=1),110,3)])
    return M
if __name__=='__main__' and len(sys.argv)>1 and sys.argv[1]=='parts':
    for who in('man','woman'):
        P=pieces(who);k=[Image.fromarray(p.a) for p in P.values()];sheet(k,8).save(f'{sys.argv[2]}/parts-{who}.png');print(list(P))
    sys.exit()
_P={}
def job(a):
    who,q=a
    if who not in _P:_P[who]=pieces(who)
    return picture(_P[who],who,q)
def key(q):return repr(sorted((k,v if not isinstance(v,dict) else {a:b for a,b in v.items() if a!='_from'}) for k,v in q.items() if k!='_from' or q.get('trail')))
def make(who,only=None):
    M=moves();todo=[];idx={};meta={}
    for n,m in M.items():
        if only and n not in only:continue
        fr=[]
        for q,ms in m['f']:
            k=key(q)
            if k not in idx:idx[k]=len(todo);todo.append((who,q))
            fr.append(idx[k])
        meta[n]={**{k:v for k,v in m.items() if k!='f'},'f':fr,'ms':[round(t) for _,t in m['f']]}
    with Pool() as p:im=p.map(job,todo,chunksize=4)
    return im,meta
if __name__=='__main__':
    a=sys.argv[1:];who=[w for w in('man','woman') if w in a] or ['man','woman'];only=[x for x in a if x not in('man','woman')]
    os.makedirs('pirates',exist_ok=True)
    for w in who:
        im,meta=make(w,only or None);out=os.environ.get('OUT') or 'pirates'
        pts=[p for _,p in im];im=[i for i,_ in im];sheet(im,16).save(f'{out}/{w}.png',optimize=True);json.dump(dict(w=W,h=H,cols=16,x=OX,foot=FOOT,n=len(im),hands=pts,moves=meta),open(f'{out}/{w}.json','w'));print(w,len(im),'pictures',len(meta),'moves')
