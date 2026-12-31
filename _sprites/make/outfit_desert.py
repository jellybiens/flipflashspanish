"""wanderers of the desert, man and woman, after source/outfits/new-1.png and the spec of 30 December 2026: cream cloth, blue panels with gold, brown leather, sandals. A band with
a gem on the head that can come off, a curved sword, a round shield with an ankh, throwing knives. Drawn anew in every picture (drawn.py, wear.py)"""
from wear import *
import limbs
CREAM=('8b704e','c7a77a','ead3a3','fff0c7');BLUE=('17243d','29466a','3e6790','658bb2');STEEL=('55545d','8b8b94','c9cbd1','f4f3e8');GEM=('12496d','247ca5','48b9df','a4efff');TR=('2e1a12','4c2d1e','6b4229','87573a')
SHOOTS='throw';FRONT=(3.4,7.4);BLADE=38;TOWARD=HILT_FIRST=True;SHIELD_AT=(4,1,0,1);has_shield=lambda q:q['block'];now=None
ABOUT=dict(name=('Desert Wanderer','Explorador del desierto'),after=None,gear=dict(melee='curved sword, only seen when it is needed',block='round shield with an ankh, only seen when it is needed',ranged='throwing knives, only seen when they are needed'),
    loose=('tail',),own='the shawl hangs behind him',swaps=('head: a face for every mood','skirt: drawn round both thighs'),back=False)
BAND=dict(man=('..............####...','.........#####ooog#..','....#####wwwwwogbbo#.','.####wwwwwwwmmogbco#.','#mwwwwwmmmmmdd#ogg#..','#dmmmmmdd######.##...','.#ddd###.............','..###................'),
    woman=('..............####...','.........#####ooog#..','....#####ububuogbbo#.','.####bububuooooogbco#','#ubububooooood#ogg#..','#oooooodd#####.##....','.#ddd###.............','..###................'))
def band(who):return lambda h,w:rows(BAND[who],dict(w=CREAM[3],m=CREAM[2],d=CREAM[1] if who=='man' else GOLD[1],o=GOLD[2],g=GOLD[3],b=GEM[2],c=GEM[3],u=BLUE[1]) if who=='man' else dict(d=GOLD[1],o=GOLD[2],g=GOLD[3],b=GEM[1],c=GEM[3],u=BLUE[2]),(49,41),h,w)
def pieces(who):return heads(who,band(who))
def leg(c,hip,ank,turn,far):
    w=now.who=='woman';l=limbs.Leg(c,now,hip,ank,turn,far);f=l.foot(SKIN);l.rows(0,2,BROWN,1);l.side or l.pen.fill(f&inside(limbs.foot_box(l.ank,turn,[(1.4,-.2),(4.4,-.6),(6,4),(3.4,4)]),c.w,c.h),np.full(f.shape,2),BROWN,far,line=False);l.shaft(9,SKIN,(-.4,-.6))
    m=l.shaft(6.4,BROWN,(-.3,-.3),4.6);l.cloth(TR,7.6 if not w else 9,more=.7 if not w else 0)
NEAR=(2.4,3)
def arm(c,s,e,h,far):
    w=now.who=='woman';n=getattr(now,'neck',(c.w/2,s[1]-5));a=limbs.Arm(c,limbs.closer(s,n,*NEAR) if w and not far else s,e,h,far,now.who,w);pen=a.pen
    if w:
        old=c.a.copy();a.skin(n,2.5,3.9,3.8,SKIN,3.4)
        if hasattr(now,'ruff') and not far:v=spin(e[0]-s[0],e[1]-s[1],-now.r);k=now.ruff&(a.L.at(pen.X,pen.Y)[0]<(7 if v[0]<.5*math.hypot(*v) else -9));c.a[k]=old[k]          # the ruff is over the shoulder, but an arm that goes across the chest is over the ruff
    else:a.on(0,2.5,4.4,3.9,SKIN,top=3)
    if w and not far:limbs.tube(pen,a.L,6,9,4,3.9,GOLD)
    m=a.cuff(3.7,6,4.5,4.2,BROWN if not w else GOLD)
    if not w:a.ring(4.6,GOLD[2],m);a.ring(8.8,GOLD[2],m)
    else:a.ring(6.8,GOLD[0],m)
    if not far:
        z=shoulder(now,s,e,.86 if w else 1)
        if not w:
            old=c.a.copy();m=pen.shape([z(-4.6,-3.4),z(-1,-5.4),z(5,-5.6),z(8.4,-3),z(7,2.4),z(3,4.4),z(-1.4,4.2),z(-5.4,1.6)],CREAM);b=m&~inside([z(-9,-9),z(12,-9),z(9,-.4),z(3.4,1.6),z(-1.2,1.4),z(-9,-1.6)],c.w,c.h);pen.fill(b,np.full(b.shape,1),BLUE,line=False)
            g=b&~inside([z(-9,-9),z(14,-9),z(10,1),z(3.4,3),z(-1.4,2.8),z(-9,0)],c.w,c.h);pen.fill(g,np.full(b.shape,2),GOLD,line=False)
            j=dark(c.a)&(old[...,3]>0)&~dark(old)&inside([z(1,-8),z(14,-8),z(14,-1.4),z(4,-1)],c.w,c.h);c.a[j]=old[j]          # no line where it goes over into the collar
def hand(c,h,far):fist(c,now,h,far,SKIN)
def sword(c,h,v,vk):
    at,k=laid(c,h,v,vk,38);pen=Pen(c);q=frame(at,v,k)
    m=pen.shape([q(5,-2.6),q(14,-3),q(23,-5.6),q(31,-9.4),q(38,-14.6),q(38.4,-8),q(34,-.6),q(27,4),q(18,5),q(5,3)],STEEL);e=m&inside([q(5,1),q(18,2.6),q(26,1.8),q(33,-3),q(38,-11),q(40,-6),q(34,3),q(26,7),q(16,8),q(5,6)],c.w,c.h);pen.fill(e,np.full(e.shape,3),STEEL,line=False)
    pen.limb(q(-6,0),q(4,0),1.9,1.9,BROWN);pen.limb(q(-7.4,0),q(-7,0),2.3,2.3,GOLD);pen.shape([q(3,-5.4),q(6.4,-4.4),q(7,0),q(6.4,4.4),q(3,5.4),q(2.6,0)],GOLD);x,y=q(4.6,0);pen.stamp(x-1,y-1,('bb','bc'),dict(b=GEM[1],c=GEM[3]),False)
def knife(pen,q):
    pen.shape([q(3,-1.6),q(9,-2.6),q(15,-6),q(15,-1),q(11,2.4),q(3,2)],STEEL);pen.limb(q(-4.4,0),q(2,0),1.6,1.6,GOLD);x,y=q(3,0);pen.stamp(x-.5,y-.5,('b',),dict(b=GEM[2]),False)
def ranged(c,h,v,P=None,loaded=True):
    if loaded:knife(Pen(c),frame(h,v-14))
ANKH=('...ggg...','..gg.gg..','..g...g..','..gg.gg..','...ggg...','ggggggggg','ggggggggg','...ggg...','...ggg...','...ggg...','...ggg...')
def shield_(c,at,turn,k,inner=False):
    pen,x,y,d=disc(c,at,turn,k,16);pen.fill(d<16.2,sheen(x,y),GOLD);w=(np.degrees(np.arctan2(y,x))+360)%45;c.a[(np.abs(w-22)<4)&(d>13.6)&(d<15.4)]=hexa(GOLD[3])+(255,);c.a[(d<13)&(d>=12)]=K+(255,);pen.fill(d<12,np.where(sheen(x,y,5,-6)==3,2,1),BROWN,line=False)
    if inner:q=lambda x,y:tuple(a+b for a,b in zip(at,spin(x,y,turn)));pen.limb(q(-9,0),q(9,-1.6),1.7,1.7,TR,ends=(0,0));return
    sign(pen,at,turn,k,ANKH,dict(g=GOLD[2]),size=1.6)
def shield(c,P,at,turn,flat):shield_(c,at,turn,max(.35,flat*.9))
def behind(c,part,p):
    global now
    now=p;begin(sys.modules[__name__],p)
    if p.who=='man':cape(c,p,CREAM,33,.72,trim=GOLD,deep=1.5)
    tail(part,p)
def trunk(part,p,sunk):
    sunk('b',lambda:body(paper(part),p));head(part,p);sunk('b',lambda:collar(paper(part),p));lifted(part,p)
def body(c,p):
    pen=Pen(c);w=p.who=='woman';k=1 if w else 0;T=T_(p)
    if w:
        m,hem,at=skirt(pen,p,CREAM,24,2,trim=GOLD,deep=2,lines=(.3,.55));panel(pen,at,.68,.96,.9,BLUE,GOLD);x,y=at(.82,.56);pen.stamp(x-2.5,y-2,('..g..','g.g.g','ggggg','.ggg.'),dict(g=GOLD[2]),False)
    else:
        m,hem,at=skirt(pen,p,BLUE,15,1.4,trim=GOLD,deep=2);panel(pen,at,.62,.96,1.12,CREAM,GOLD)
    m=pen.shape(T([(32,88),(33.4,85.6),(39,84.6),(47,86),(53,87.4),(53.4,89),(52.4,93),(51-k,97),(50-k,103.5),(35+k,103.5),(35+k,99),(33,93)]),CREAM)
    if w:
        z=pen.shape(T([(33,88),(34,84.6),(39,81),(47,81),(52.6,85.6),(53,88),(46,90.4),(36,91)]),SKIN,line=False);c.a[grow(z)&~z&m]=K+(255,)          # the edge of the dress: seen when the ruff is pushed aside
    pen.shape(T([(34.4+k,99.6),(50.6-k,99.6),(50.9-k,103.8),(34.2+k,103.8)]),BROWN);q=T([(46.4,101.8)])[0];pen.stamp(q[0]-2,q[1]-2,('.gg.','gwog','good','.dd.'),dict(g=GOLD[2],w=GOLD[3],o=GOLD[2],d=GOLD[1]))
    q=T([(37.4,106.6)])[0];pen.stamp(q[0]-3,q[1]-3,('mmmmmm','mlllmm','mmggmm','mmmmmm','dmmmmd','.dddd.'),dict(m=BROWN[1],l=BROWN[2],d=BROWN[0],g=GOLD[2]))
def collar(c,p):
    pen=Pen(c);T=T_(p)
    if p.who=='woman':
        # the ruff lies on her shoulder while the arm hangs; the higher the arm, the more it is pushed towards the neck
        a,b=p.ns,p.nj[0];v=spin(b[0]-a[0],b[1]-a[1],-p.r);u=float(limbs.smooth_((.3-v[1]/(math.hypot(*v) or 1))/.8));q=lambda z,w:between(z,w,u)
        m=pen.shape(T([q((34,85.4),(37.6,84.8)),q((38,83),(39,83)),(44,84.4),(48.6,83.6),(52.6,84.4),(53.4,87.4),(49,90.4),q((43,91.4),(45,91.4)),q((36.6,89.6),(41,89.4))]),BLUE);p.ruff=grow(m);b=m&~inside(T([(33,84),(38,81),(44,82),(52,81),(54,86),(49,88.6),q((43,89.6),(45,89.6)),q((36,87.6),(39.6,87))]),c.w,c.h);pen.fill(b,np.full(b.shape,2),GOLD,line=False)
        for x in(39,43,47):
            if x>39 or u<.4:z=T([(x,86.6)])[0];pen.stamp(z[0],z[1],('g','g'),dict(g=GOLD[2]),False)
    else:
        m=pen.shape(T([(33,87),(35.6,83),(40,81.6),(44.6,83.8),(49.4,82.4),(53,83.4),(55.4,87),(53.6,91.4),(48,93),(41,92),(35,90)]),CREAM);b=m&~inside(T([(30,87),(35,79),(56,79),(57,86),(52.4,89),(47.6,90.4),(41,89.6),(34,87)]),c.w,c.h);pen.fill(b,np.full(b.shape,1),BLUE,line=False);g=b&inside(T([(30,88.6),(35,88.8),(41,90.8),(47.8,91.6),(53,90),(57,87),(57,80),(30,80)]),c.w,c.h);pen.fill(g,np.full(b.shape,2),GOLD,line=False)
        a,b_=T([(38,86.4)])[0],T([(49.4,86.8)])[0];n=30
        for i in range(n):x,y=between(a,b_,i/n);pen.dot(x,y+math.sin(i/n*math.pi)*1.6,CREAM[1],m)
import sys
