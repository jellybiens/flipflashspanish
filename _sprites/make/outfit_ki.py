"""who fights with ki, man and woman, after source/outfits/new-1.png and the spec of 30 December 2026: a white jacket with yellow, charcoal trousers with a stripe, trainers; a padded band
on the head that can come off. No weapon: light grows out of the hand into a wild blade, stands before him as a ring, flies as a ball. His is blue, hers pink.
Drawn anew in every picture (drawn.py, wear.py)"""
import sys
from wear import *
WHITE=('77717e','b8b3bd','e8e4e6','ffffff');COAL=('1b1c28','343542','4d4d5c','72717f');YEL=('80521a','c98c24','f5c03e','ffe879');KI=dict(man=('075a9a','159ee0','64d9ff','f0ffff'),woman=('9b286f','e54da9','ff8ed8','fff4fc'));FIRE=KI
BLADE=39;TOWARD=HILT_FIRST=True;SHIELD_AT=(4,1,0,1);has_shield=lambda q:q['block'];now=None
ABOUT=dict(name=('Ki User','Guerrero de energía'),after=None,gear=dict(melee='a blade of light out of the hand, only seen when it is needed',block='ring of light, only seen when it is needed',ranged='a ball of light at the hand, only seen when it is needed'),
    loose=('tail',),own='the hood lies on the back',swaps=('head: a face for every mood',),back=False)
BAND=('..............####...','.........#####lklk#..','....#####wwwwwkhkm#..','.####wwwwwwwwwlkmd#..','#lwwwwwwllllll#dd#...','#dllllldd######.##...','.#ddd###.............','..###................')
def pieces(who):M=KI[who];return heads(who,lambda h,w:rows(BAND,dict(w=COAL[2],l=COAL[1],d=COAL[0],k=M[2],h=M[3],m=M[1]),(49,41),h,w))
def leg(c,hip,ank,turn,far):
    pen=Pen(c);w=now.who=='woman';k=.92 if w else 1;kn,ank,q=thigh_shin(pen,now,hip,ank,far,(6*k,5.6*k,5.4*k,4.6*k),COAL)
    if not far:
        m=np.ones((c.h,c.w),bool)&~dark(c.a);a,b=between(hip,kn,.5),kn;d=math.dist(a,b) or 1;n=[-(b[1]-a[1])/d,(b[0]-a[0])/d]
        for x,y,g in((a,b,1.6),(kn,between(kn,ank,.62),1.6)):
            z=math.dist(x,y) or 1;o=(-(y[1]-x[1])/z*-1*g,(y[0]-x[0])/z*-1*g)
            for i in range(int(z*2)+1):u,v=between(x,y,i/(z*2));[pen.dot(math.floor(u+o[0]+j),math.floor(v+o[1]),YEL[2-j],m) for j in(0,1)]
        g=between(hip,kn,.82);pen.shape([tuple(u+v for u,v in zip(g,spin(x,y,math.degrees(math.atan2(hip[0]-kn[0],kn[1]-hip[1]))))) for x,y in((-5.4,-4),(-.6,-4),(-.6,3.4),(-5.4,3.4))],COAL if not w else WHITE)
    pen.limb(between(kn,ank,.6),between(kn,ank,.8),4.7*k,4.4*k,COAL,far=far,ends=(0,0))
    f=boot(pen,ank,turn,WHITE,far);P=foot_frame(ank,turn);pen.fill(f&inside(P([(-6,3.6),(10,3.6),(10,7),(-6,7)]),c.w,c.h),np.full(f.shape,1),COAL,far,line=False);pen.fill(f&inside(P([(0,-1.6),(3,-1),(1.6,3),(-1.4,3)]),c.w,c.h),np.full(f.shape,2),YEL,far,line=False)
def arm(c,s,e,h,far):
    pen=Pen(c);w=now.who=='woman';k=.86 if w else 1;pen.limb(between(s,e,.6),h,3.7*k,3.5*k,SKIN,far=far);pen.limb(s,e,(4 if far else 4.8)*k,5.2*k,WHITE,far=far);old=c.a.copy();pen.limb(e,between(e,h,.34),5.2*k,4.7*k,WHITE,far=far,ends=(1,0));m=pen.limb(between(e,h,.3),between(e,h,.42),4.6*k,4.5*k,COAL,far=far,ends=(0,0))
    m=pen.limb(between(e,h,.62),between(e,h,.84),3.9*k,3.9*k,COAL,far=far,ends=(0,0));x,y=between(e,h,.73);pen.dot(x,y,KI[now.who][2]);pen.dot(x+1,y,KI[now.who][2])
    if not far:
        z=shoulder(now,s,e,k);m=pen.shape([z(-5.4,-2.8),z(-2,-5.6),z(3.8,-5.8),z(6.6,-3),z(6,2.6),z(2,4.6),z(-3,4.4),z(-5.8,2)],COAL if not w else WHITE);b=m&inside([z(-9,.4),z(9,.4),z(9,2.4),z(-9,2.4)],c.w,c.h);pen.fill(b,np.full(b.shape,2),YEL,line=False)
beat=0          # how far the light is through its pulse, 0 to 1 (hero_rig.beats)
swell=lambda:.5-.5*math.cos(math.tau*beat)
def trail():return KI[now.who][3],KI[now.who][2]
def glow(pen,m,lv,ramp):
    """light: its own dark tone goes round it instead of black, but not between two lights"""
    a=pen.c.a;lit=np.zeros(m.shape,bool)
    for q in ramp[1:]:lit|=(a[...,:3]==hexa(q)).all(-1)&(a[...,3]>0)
    a[grow(m)&~m&~lit]=hexa(ramp[0])+(255,);pen.fill(m,lv,ramp,line=False)
def light(c):
    """when all is drawn: no black round what shines, and a shimmer in the air about it that swells with the beat"""
    M=KI[now.who];on=c.a[...,3]>0;lit=np.zeros(on.shape,bool)
    for q in M:lit|=(c.a[...,:3]==hexa(q)).all(-1)&on
    big=np.zeros_like(lit)
    for g in groups(lit,True):
        if len(g[0])>45:big[g]=True
    if not big.any():return
    air=~on;edge=grow(big)&dark(c.a)&grow(air);c.a[edge]=hexa(M[0])+(255,);Y,X=np.mgrid[0:c.h,0:c.w];ground=Y<c.foot
    one=grow(big|edge)&air&ground;two=grow(one|big|edge)&air&ground&~one;three=grow(two|one|big|edge)&air&ground&~one&~two;s=swell()
    c.a[one&((X+Y)%2==0)]=hexa(M[1])+(255,)
    if s>.3:c.a[two&((X+Y)%2==0)]=hexa(M[1] if s>.8 else M[0])+(255,)
    if s>.8:c.a[three&((X+Y)%2==0)&((X//2+Y)%2==0)]=hexa(M[0])+(255,)
def hand(c,h,far):
    """the light wraps the fist out of which the blade grows"""
    if now.q['hold']!='sword' or far:return fist(c,now,h,far,SKIN)
    lit_(c,h,now.q['v'])
def lit_(c,h,v):
    pen=Pen(c);x,y=round(h[0]),round(h[1]);u=math.radians(v);d=np.hypot(pen.X-x+.5,pen.Y-y);r=(5.2 if now.who=='man' else 4.7)+swell()*.9;e=np.hypot(pen.X-x+.5-2.6*math.cos(u),pen.Y-y-2.6*math.sin(u));glow(pen,d<r,np.where(e<2.9+swell(),3,np.where(e<5.2,2,1)),KI[now.who])
def flame(L,r):
    """half the outline of the blade, from the hand to the tip: tongues that run outwards with the beat. r: how thick"""
    def side(o):
        p=[]
        for i in range(int(L)+1):
            t=((i/11-beat+o)%1);e=min(1,.72+i/18)*(1 if i<L*.55 else max(0,1-(i-L*.55)/(L*.45))**.75);p.append((i,r*e*(.62+.62*(t if t<.78 else (1-t)*3.5))))
        return p
    return side(0),side(.5)
def sword(c,h,v,vk):
    at,k=laid(c,h,v,vk,41);pen=Pen(c);q=frame(at,v,k);s=swell();a,b=flame(38.5+2.5*s,6.2+1.3*s);f=lambda g:inside([q(t*(1 if g==1 else .9+.05*g),-x*g) for t,x in a]+[q(t*(1 if g==1 else .9+.05*g),x*g) for t,x in b[::-1]],c.w,c.h)
    glow(pen,f(1),np.where(f(.3+.2*s),3,np.where(f(.66+.08*s),2,1)),KI[now.who])
def ranged(c,h,v,P=None,loaded=True):
    if not loaded:return
    pen=Pen(c);q=frame(h,v);s=swell();R=6.8+1.2*s;x,y=q(13,0);d=np.hypot(pen.X+.5-x,pen.Y+.5-y);w=np.arctan2(pen.Y+.5-y,pen.X+.5-x)-math.radians(v)
    m=d<R+1.1*np.cos(w*5-math.tau*beat);tail_=inside([q(12,-R+.6),q(3,-R-1.4+s),q(5,-3.6),q(-2,-3.4-s),q(2,0),q(-2.6,3.8),q(5,4),q(2,R+1-s),q(12,R-.6)],c.w,c.h);glow(pen,m|tail_,np.where(d<3+s,3,np.where(d<5.3+s*.7,2,1)),KI[now.who])
def shield_(c,at,turn,k,inner=False):
    pen,x,y,d=disc(c,at,turn,k,16);M=KI[now.who];s=swell();w=(np.degrees(np.arctan2(y,x))+360+beat*60)%60;ring=(d<16)&(d>=13);wheel=(d<11.4)&(d>=5.6);gap=wheel&(np.abs(w-30)<7)&(d>8.6);core=d<3.2+s;m=(ring|wheel|core)&~gap;e=(d<17)&~m;c.a[e]=hexa(M[0])+(255,);pen.fill(m,np.where(core|(ring&(d<14.2+s)),3,np.where(wheel&(d<7+s),3,2)),M,line=False)
def shield(c,P,at,turn,flat):shield_(c,at,turn,max(.35,flat*.9))
def behind(c,part,p):
    global now,beat
    now=p;beat=p.q.get('beat',0);begin(sys.modules[__name__],p);T=T_(p);pen=Pen(c);tail(part,p) if p.who=='man' else None
    pen.shape(T([(38,82),(33.6,81.6),(29.6,84),(28.4,88.6),(30.4,92),(36,92.4)]),WHITE);pen.shape(T([(38,82.6),(34,82.4),(31.4,84.4),(35,86.4)]),YEL,line=False)
    if p.who=='woman':tail(part,p)
def trunk(part,p,sunk):
    sunk('b',lambda:body(paper(part),p));head(part,p);sunk('b',lambda:collar(paper(part),p));lifted(part,p)
def body(c,p):
    pen=Pen(c);w=p.who=='woman';k=1 if w else 0;T=T_(p);old=c.a.copy();pen.shape(T([(34.6+k,101),(50.4-k,101),(51,106),(50,110),(46,112.6),(39,112.6),(34.4,110.6),(33.4,106)]),COAL);j=dark(c.a)&(old[...,3]>0)&~dark(old);c.a[j]=old[j]
    pen.shape(T([(34,86),(39,84.6),(47,86),(52.4,87.4),(53,90),(52,95),(50.4-k,99),(50-k,103.5),(35.4+k,103.5),(35.4+k,98),(34,93)]),COAL);pen.shape(T([(39.4,81),(47.8,81),(48.6,86.6),(39,86.6)]),COAL)
    if w:m=pen.shape(T([(32,88),(33.4,85.6),(39,84.6),(44,86),(43.4,92),(42.4,96.6),(35.4,97.4),(33,93)]),WHITE);f=pen.shape(T([(50.4,86.4),(53.4,87.4),(54,90),(53,95.4),(50.6,96),(50.4,90)]),WHITE,far=True)
    else:m=pen.shape(T([(32,88),(33.4,85.6),(39,84.6),(44,86),(44.6,93),(44,102.6),(34.6,102.6),(35,98),(33,93)]),WHITE);f=pen.shape(T([(50.4,86.4),(53.4,87.4),(54,90),(52.6,96),(51.4,102.6),(48.6,102.6),(49,94)]),WHITE,far=True)
    if not w:
        a,b=T([(51.4,87.6),(36,100.4)]);n=int(math.dist(a,b)*2);on=(c.a[...,3]>0)&~dark(c.a)
        for i in range(n+1):
            x,y=between(a,b,i/n)
            for g in(-1,0,1):pen.dot(math.floor(x),math.floor(y)+g,COAL[1] if g else COAL[2],on)
    pen.shape(T([(34.6+k,101),(50.4-k,101),(50.7-k,104),(34.4+k,104)]),BROWN);q=T([(46,102.6)])[0];pen.stamp(q[0]-1.5,q[1]-1,('ggg','g.g','ggg'),dict(g=WHITE[1]),False)
    q=T([(37.4,106.6)])[0];pen.stamp(q[0]-3,q[1]-3,('mmmmmm','llllll','mmggmm','mmmmmm','mmmmmm','.dddd.'),dict(m=BROWN[1],l=BROWN[2],d=BROWN[0],g=YEL[2]))
def collar(c,p):
    pen=Pen(c);T=T_(p);pen.shape(T([(34,86.6),(36.4,82),(39.4,82.6),(41.6,86),(43.4,90),(39,90.6)]),WHITE);pen.shape(T([(38.4,83.6),(40.6,85),(43,89.4),(40.4,87.4)]),YEL,line=False);pen.shape(T([(49.4,86.4),(51.4,83.4),(54.4,85.6),(54,89),(50.4,90)]),WHITE,far=True)
