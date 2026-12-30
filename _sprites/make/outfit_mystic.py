"""mages of the forest, man and woman, after source/outfits/new-2.png and the spec of 30 December 2026: he in cream with a green cape, she in purple with flowers. A wreath of golden
leaves or a flower that can come off, a staff of wood with a crystal, a pointed shield, magic from the bare hand. Drawn anew in every picture (drawn.py, wear.py)"""
import sys
from wear import *
CREAM=('8b755d','c4a982','e9d3a9','fff0ca');GREEN=('1d3a30','2f5a41','4b7d50','86a862');PURP=('3f2250','6a3b83','9258aa','bd86cf');ROSE=('9c386e','d35c91','ef92b9','ffd0e1');WOOD=('4a2a1a','7a4c2c','a8713c','d29c58');LEAF=('34502b','568044','83a65a','b8ce79')
MAGE=dict(man=('5c2c91','9854db','cf8dff','f8e8ff'),woman=('9d246d','e34ba8','ff89d3','fff0fa'));VEST=('151d2c','24324a','3a4c68','5b7090');TR=('2e1a14','4c2d20','6b4330','8a5b40')
BLADE=42;TOWARD=HILT_FIRST=True;SHIELD_AT=(4,1,0,1);has_shield=lambda q:q['block'];now=None
ABOUT=dict(name=('Mystic Mage','Mago místico'),after=None,gear=dict(melee='staff with a crystal, only seen when it is needed',block='pointed shield, only seen when it is needed',ranged='magic in the bare hand, only seen when it is needed'),
    loose=('tail',),own='the cape hangs behind',swaps=('head: a face for every mood','skirt: drawn round both thighs'),back=False)
WREATH=('..............###......','....###..###.#ggh#.....','...#ggh##ggh#ggho#.....','..#gggo#ggoo#goo##.....','.##ooo##ooo##o#ggh#....','#ggh##o##o#oo##goo#....','#gooo###o#..##.###.....','.#oo#..##..............','..##...................')
FLOWER=('...##..##..............','..#pp##pp#..##.........','.#phpppphp##gl#........','.#pppyyppp#ggl#........','..#pyyyyp##gg#.........','.#pppyyppp###..........','.#phpppphp#l#..........','..#pp##pp#gl#..........','...##..##.##...........')
def hat(who):
    if who=='man':return lambda h,w:rows(WREATH,dict(g=GOLD[2],h=GOLD[3],o=GOLD[1]),(47,39),h,w)
    return lambda h,w:rows(FLOWER,dict(p=ROSE[2],h=ROSE[3],y='ffe080',g=LEAF[1],l=LEAF[2]),(45,37),h,w)
def pieces(who):return heads(who,hat(who))
def leg(c,hip,ank,turn,far):
    pen=Pen(c);w=now.who=='woman';kn,ank,q=thigh_shin(pen,now,hip,ank,far,(5.6,4.9,4.5,3.9) if not w else (5.2,4.5,4.2,3.6),TR);k=1 if not w else .9
    pen.limb(between(kn,ank,.3),ank,4.9*k,4.3*k,BROWN,far=far);boot(pen,ank,turn,BROWN,far);ankle(c,ank,turn,BROWN[1],far);m=pen.limb(between(kn,ank,.2),between(kn,ank,.42),5.2*k,5.1*k,BROWN,far=far,ends=(0,0));pen.across(kn,ank,5*k,.24,GOLD[2],m)
def arm(c,s,e,h,far):
    pen=Pen(c);w=now.who=='woman';k=.84 if w else 1;pen.limb(s,e,(3.9 if far else 4.5)*k,4.7*k,CREAM,far=far);old=c.a.copy();pen.limb(e,between(e,h,.72),4.7*k,4.3*k,CREAM,far=far,ends=(1,0));m=pen.limb(between(e,h,.5),between(e,h,.82),4.6*k,4.4*k,BROWN if not w else GOLD,far=far,ends=(0,0))
    if not w:pen.across(e,h,4.5,.54,GOLD[2],m)
    if not far:          # the cape lies over the shoulder
        z=shoulder(now,s,e,.86 if w else 1);R=GREEN if not w else PURP;old=c.a.copy();m=pen.shape([z(-5.4,-3.4),z(-1,-5.8),z(5,-6),z(8.6,-3),z(6.4,3.4),z(2,7),z(-3,7.4),z(-6.4,4)],R);g=m&~inside([z(-12,-9),z(12,-9),z(6.6,.8),z(1.6,4.8),z(-2.8,5.2),z(-9,2)],c.w,c.h);pen.fill(g,np.where((pen.X-pen.Y)%7<2,3,2),GOLD,line=False)
def hand(c,h,far):fist(c,now,h,far,VEST if now.who=='man' else SKIN)
def sword(c,h,v,vk):
    at,k=laid(c,h,v,vk,42,8);pen=Pen(c);q=frame(at,v,k);M=MAGE[now.who];w=now.who=='woman'
    for a,b,ra,rb in(((-14,.6),(-4,-.6),1.7,1.9),((-4,-.6),(8,.8),1.9,2),((8,.8),(19,-.7),2,2.1),((19,-.7),(27,.4),2.1,2.5)):old=c.a.copy();pen.limb(q(*a),q(*b),ra,rb,WOOD)
    pen.limb(q(26,-1),q(31,-6),2.1,1.8,WOOD);pen.limb(q(31,-6),q(38,-6.4),1.8,1.2,WOOD);pen.limb(q(26,1),q(31,6),2.1,1.8,WOOD);pen.limb(q(31,6),q(37,6),1.8,1.2,WOOD)
    if w:x,y=q(34,0);d=np.hypot(pen.X+.5-x,pen.Y+.5-y);pen.fill(d<4.4*max(.7,k),np.where(d<1.9,3,np.where(d<3.2,2,1)),M)
    else:pen.shape([q(28,0),q(33,-4),q(40,-2.4),q(43,0),q(40,2.4),q(33,4)],M);pen.fill(inside([q(30,0),q(33.4,-2),q(40,0),q(33.4,.6)],c.w,c.h),np.full(pen.X.shape,3),M,line=False)
    for t,x_ in((22,4.4),(17,-4.2)):a=q(t,x_);pen.shape([q(t-3.4,x_*.4),q(t,x_-1.8),q(t+4,x_*1.25),q(t+.6,x_+1.6)],LEAF)
    if w:x,y=q(25,-3.6);pen.stamp(x-2.5,y-2.5,('.p.p.','pphpp','.hyh.','pphpp','.p.p.'),dict(p=ROSE[2],h=ROSE[3],y='ffe080'))
def ranged(c,h,v,P=None,loaded=True):
    if not loaded:return
    pen=Pen(c);q=frame(h,v);M=MAGE[now.who];old=grow(np.zeros((c.h,c.w),bool));m=inside([q(3,-1),q(1,-5),q(6,-4.6),q(9,-7.4),q(15,-6.4),q(19,-2.4),q(19,2),q(15,5.6),q(9,6),q(6,3.4),q(2,4)],c.w,c.h);c.a[grow(m)&~m]=hexa(M[0])+(255,);x,y=q(13,-.6);d=np.hypot(pen.X+.5-x,pen.Y+.5-y);pen.fill(m,np.where(d<2.8,3,np.where(d<4.8,2,1)),M,line=False)
STAR=('....g....','....g....','...ggg...','.ggghggg.','gggghhggg','.ggghggg.','...ggg...','....g....','....g....');BLOOM=('.pp.pp.','phpphpp','.pyyyp.','ppyyypp','php.php','.p.l.p.','...l...','.ll.ll.')
def shield_(c,at,turn,k,inner=False):
    pen=Pen(c);cs,sn=math.cos(math.radians(turn)),math.sin(math.radians(turn));T=lambda l,f=1:[(at[0]+x*f*k*cs-y*f*sn,at[1]+x*f*k*sn+y*f*cs) for x,y in l];O=[(0,-18),(6,-14.4),(14,-12.6),(14.4,-2),(12.4,6),(7,13),(0,18.4),(-7,13),(-12.4,6),(-14.4,-2),(-14,-12.6),(-6,-14.4)]
    pen.shape(T(O),GOLD);m=pen.shape(T(O,.78),PURP if not inner else TR)
    if inner:q=lambda x,y:tuple(a+b for a,b in zip(at,spin(x,y,turn)));pen.limb(q(-7,0),q(7,-1.6),1.7,1.7,BROWN,ends=(0,0));return
    if now.who=='man':sign(pen,at,turn,k,STAR,dict(g=GOLD[2],h=GOLD[3]),size=1.9)
    else:sign(pen,at,turn,k,BLOOM,dict(p=ROSE[2],h=ROSE[3],y='ffe080',l=LEAF[2]),size=2)
def shield(c,P,at,turn,flat):shield_(c,at,turn,max(.35,flat*.9))
def marks(pen,q,m):
    if now.who=='woman':x,y=q(-5,29);pen.stamp(x-3,y-3,('.pp.pp','pphhpp','.hyyh.','.hyyh.','pphhpp','.pp.pp'),dict(p=ROSE[2],h=ROSE[3],y='ffe080'),False,only=m)
    else:x,y=q(-5,29);pen.stamp(x-3,y-3,('..gg..','.gggg.','g.gg.g','gg..gg','.gggg.','..gg..'),dict(g=GOLD[2]),False,only=m)
def behind(c,part,p):
    global now
    now=p;begin(sys.modules[__name__],p);w=p.who=='woman';cape(c,p,PURP if w else GREEN,42,1 if not w else .95,trim=GOLD,deep=2,lining=PURP if not w else None,marks=marks);tail(part,p)
def trunk(part,p,sunk):
    sunk('b',lambda:body(paper(part),p));head(part,p);sunk('b',lambda:collar(paper(part),p));lifted(part,p)
def body(c,p):
    pen=Pen(c);w=p.who=='woman';k=1 if w else 0;T=T_(p)
    if w:m,hem,at=skirt(pen,p,PURP,17,2.4,trim=GOLD,deep=2,lines=(.3,));panel(pen,at,.62,.9,.98,CREAM);x,y=at(.4,.66);pen.stamp(x-2,y-2,('.p.p','phyp','.yp.','p.p.'),dict(p=ROSE[2],h=ROSE[3],y='ffe080'),False,only=m)
    else:m,hem,at=skirt(pen,p,CREAM,13,1,lines=(.34,.66))
    m=pen.shape(T([(32,88),(33.4,85.6),(39,84.6),(47,86),(53,87.4),(53.4,89),(52.4,93),(51-k,97),(50-k,103.5),(35+k,103.5),(35+k,99),(33,93)]),PURP if w else VEST)
    if w:pen.shape(T([(34,88),(35,84.6),(39,81),(46.6,81),(51.6,85.6),(52.6,87.4),(45.6,89.4),(36.6,90)]),SKIN,line=False);pen.fill(m&inside(T([(43.6,90),(49,90),(47.6,100),(45,100)]),c.w,c.h),np.where(pen.Y%3==0,0,2),GOLD,line=False)
    else:pen.fill(m&inside(T([(43.6,86),(51,87),(48.6,100),(45,100)]),c.w,c.h),np.full(m.shape,2),CREAM,line=False)
    pen.shape(T([(34.4+k,99.8),(50.6-k,99.8),(50.9-k,103.8),(34.2+k,103.8)]),BROWN);q=T([(45.8,101.8)])[0];pen.stamp(q[0]-2.5,q[1]-2,('ggggg','g...g','g...g','ggggg'),dict(g=GOLD[2]))
    q=T([(37.6,106)])[0]
    if w:pen.stamp(q[0]-3,q[1]-2.5,('mmmmmm','llllll','mmggmm','mmmmmm','.dddd.'),dict(m=BROWN[1],l=BROWN[2],d=BROWN[0],g=GOLD[2]))
    else:pen.stamp(q[0]-1.5,q[1]-3,('.gg.','.ww.','pppp','phpp','pppp','.dd.'),dict(g=GOLD[2],w='e9d3a9',p=MAGE['man'][1],h=MAGE['man'][3],d=MAGE['man'][0]))
def collar(c,p):
    pen=Pen(c);T=T_(p);R=PURP if p.who=='woman' else GREEN
    if p.who=='man':m=pen.shape(T([(33,87),(36.4,82.6),(41,82.2),(45.6,85),(49.6,82.6),(53,84),(55.6,88),(52,90),(47.4,89.6),(43,91.4),(35.4,90.4)]),R);b=m&~inside(T([(30,70),(58,70),(58,86.6),(52,88),(47.2,87.6),(42.6,89.4),(34,88.4)]),c.w,c.h);pen.fill(b,np.full(b.shape,2),GOLD,line=False);q=T([(46.6,88.6)])[0];pen.stamp(q[0]-1.5,q[1]-1.5,('.b.','bcb','.b.'),dict(b='247ca5',c='a4efff'))
    else:
        pen.shape(T([(33.4,87.4),(36.6,84),(40,84.4),(42.6,89),(40,91),(35,90.4)]),CREAM);pen.shape(T([(48.6,86.6),(51.4,84),(54.6,86.4),(54,89.6),(50.4,89.6)]),CREAM,far=True);q=T([(46.4,89.6)])[0];pen.stamp(q[0]-1.5,q[1]-1.5,('.b.','bcb','.b.'),dict(b=MAGE['woman'][1],c=MAGE['woman'][3]))
