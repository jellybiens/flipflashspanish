"""the pirate, man and woman, for the rig (hero_rig.py). The standing pictures (drafts/pirates/) are cut into head, body, coat tails and feathers; arms, legs, sword,
pistol and the small round shield are drawn at every place"""
from hero_rig import *
OFF=dict(man=0,woman=-1)          # she stands one pixel further to the left in her picture
NAVY=('1a1c3c','262a56','3e4886');CREAM='cdb698'
BREECH=(('24130f','38201c','4a2a22'),('1a0d0b','2a1714','38201c'));BOOT=(('38201c','543226','764830'),('28160f','402519','5a3626'))
GLOVE=(('38201c','543226','764830'),('28160f','38201c','543226'));SKIN=dict(man='f6c89c',woman='f8c99d')
L1,L2=13.2,13.2
ABOUT=dict(name=('Pirate','Pirata'),after='w1',gear=dict(melee='cutlass',block='small round shield, only seen when it is needed',ranged='pistol, in the belt'),
    loose=('feather','tail','coat','coat2'),own='lies flat, as there is no pack on his back; swings the pistol round his finger',
    swaps=('coat: two tails that turn by themselves','head: a face for every mood; the other way round when he looks behind him'),back=False)
BLADE=38;TOWARD=HILT_FIRST=False;SHIELD_AT=(4,1,0,1)
JOINTS=dict(hip=(43,72),near=(33.5,51.5),far=(53.5,51.5),neck=(45,45),fleg=(48,73),nleg=(36.5,73),arm=(12,11.5))
def joints(who):return dict(JOINTS,hat=(44+OFF[who],27))
has_shield=lambda q:q['block']
def pieces(who):
    a=load(f'drafts/pirates/{who}.png');h,w=a.shape[:2];o=OFF[who];Y,X=np.mgrid[0:h,0:w];X=X-o;P={};on=a[...,3]>0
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
def leg(c,hip,ank,turn,far):
    """breeches, boot with a turned-down top and a strap with a gold buckle"""
    br,bt=BREECH[far],BOOT[far];(HX,HY),(ax,ay)=hip,ank;dx,dy=ax-HX,ay-HY;d=math.hypot(dx,dy) or .1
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
def arm(c,s,e,h,far):
    nv=(NAVY[0],NAVY[0],NAVY[1]) if far else NAVY;gd=(GOLD[0],GOLD[0]) if far else (GOLD[1],CREAM)
    c.limb([s,e],[5.2,4.7],nv);d=math.dist(e,h) or 1;ux,uy=(h[0]-e[0])/d,(h[1]-e[1])/d;nx,ny=-uy,ux
    if ny>0:nx,ny=-nx,-ny
    P=lambda t,w:((e[0]+ux*t+nx*w)*S,(e[1]+uy*t+ny*w)*S);r=4.9
    def fn(D,k):
        D.ellipse([(e[0]-4.4)*S,(e[1]-4.4)*S,(e[0]+4.4)*S,(e[1]+4.4)*S],fill=k(nv[1]));D.polygon([P(0,-r),P(d-3.2,-r-.3),P(d-3.2,r+.3),P(0,r)],fill=k(nv[1]));D.polygon([P(0,.4),P(d-3.2,.4),P(d-3.2,3.6),P(0,3.4)],fill=k(nv[2]))
        D.polygon([P(0,-r),P(1.3,-r),P(1.3,r),P(0,r)],fill=k(gd[0]));D.polygon([P(d-4.4,-r-.4),P(d-3,-r-.4),P(d-3,r+.4),P(d-4.4,r+.4)],fill=k(gd[1]))
    c.draw(fn)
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
def ranged(c,h,v,P=None,loaded=True):
    """as the captain's, smaller: v the way it points"""
    ux,uy=math.cos(math.radians(v)),math.sin(math.radians(v));n=1 if ux>=0 else -1;nx,ny=-uy*n,ux*n;P=lambda s,w:((h[0]+ux*s+nx*w)*S,(h[1]+uy*s+ny*w)*S)
    def fn(D,k):
        D.polygon([P(-3.4,2.6),P(-1.8,-2.6),P(8,-3.4),P(12,-3),P(12,-.6),P(5,.4),P(1.8,3.4)],fill=k('764830'));D.polygon([P(-3.4,2.6),P(-2.6,.4),P(1.6,.6),P(1.8,3.4)],fill=k('543226'))
        D.polygon([P(2,-6),P(19,-6),P(19,-3.1),P(2,-3.1)],fill=k('a0a8b8'));D.polygon([P(2,-6),P(19,-6),P(19,-4.9),P(2,-4.9)],fill=k('e2e8f0'));D.polygon([P(17.4,-6.6),P(20,-6.6),P(20,-2.4),P(17.4,-2.4)],fill=k(GOLD[1]))
        D.polygon([P(-.6,-7),P(1.4,-8),P(3,-5.6),P(1,-4.6)],fill=k('6a7286'));D.polygon([P(6.4,-3.6),P(8,-3.6),P(8,-.6),P(6.4,-.6)],fill=k(GOLD[1]))
    c.draw(fn)
def shield(c,P,at,turn,flat):
    """a small round shield of dark wood with an iron rim and boss; flat: seen from the side it is narrower"""
    r=9.6;k=max(.35,flat*.86);cs,sn=math.cos(math.radians(turn)),math.sin(math.radians(turn))
    def oval(D,rx,ry,col,ox=0,oy=0):D.polygon([((at[0]+(ox+rx*math.cos(a))*cs-(oy+ry*math.sin(a))*sn)*S,(at[1]+(ox+rx*math.cos(a))*sn+(oy+ry*math.sin(a))*cs)*S) for a in(math.tau*i/40 for i in range(40))],fill=col)
    def fn(D,q):
        oval(D,r*k,r,q('6a7286'));oval(D,r*k-.4,r-.4,q('a0a8b8'),-.5,-.6);oval(D,r*k-1.9,r-1.9,q('543226'));oval(D,r*k-2.6,r-2.6,q('764830'),-.5,-.5)
        for x in(-3.2,.4,3.8):
            y=math.sqrt(max(0,1-(x*k/(r*k-2.2))**2))*(r-2.4);D.line([((at[0]+x*k*cs+y*sn)*S,(at[1]+x*k*sn-y*cs)*S),((at[0]+x*k*cs-y*sn)*S,(at[1]+x*k*sn+y*cs)*S)],fill=q('38201c'),width=int(S*.9))
        oval(D,3.2*k,3.2,q('6a7286'));oval(D,2.3*k,2.3,q('e2e8f0'),-.4,-.5)
    c.draw(fn)
def behind(c,part,p):part('coat2',p.r+p.q['co2'],(54+OFF[p.who],64),p.at(54,64))
def trunk(part,p,sunk):
    q,o,r,he,man=p.q,OFF[p.who],p.r,p.he,p.who=='man';hs=(43+o,72);sunk('b',lambda:part('coat',r+q['co'],(34+o,64),p.at(34,64)))
    part('tail',he+q['ta'],(32+o,34) if man else (33+o,35),p.on(32,34) if man else p.on(33,35));sunk('b',lambda:part('body',r,hs,p.hip))
    if q['belt']:sunk('b',lambda:part('pistol_belt',r,hs,p.hip))
    if q['hat']:part('feather',he+q['fe'],(32+o,20),p.on(32,20))
    n='head' if q['hat'] else 'bare';part(n+('-'+q['face'] if q['face'] else ''),he,(45+o,45),p.neck)
    if q['hup'] is not None:z=p.on(44+o,27);part('hat',he,(44+o,27),(z[0],z[1]-q['hup']))
