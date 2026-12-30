"""sorcerers of candy, man and woman, after source/outfits/new-3.png and the spec of 30 December 2026: chocolate, icing that drips, strawberry pink, gold. A cap of cream (he) or a
strawberry in cream (she) that can come off, a lollipop, a cupcake on a stick, a round biscuit with a heart, a candy blaster. Drawn anew in every picture (drawn.py, wear.py)"""
import sys
from wear import *
CHOC=('3b1b20','5f2f2f','86483f','ad6a55');ICE=('a67b71','dcb5a4','f7e2cf','fff8ea');PINK=('8e234b','c63e70','ed75a1','ffb5cc');RED=('7d1928','b62d3e','e84d58','ff8490');COOK=('865025','b8793b','e1a65d','ffd18a');BOOT=('2a1316','46232a','6b3a34','90584a')
SPR=('ed75a1','48b9df','ffd050','80b05d')
BLADE=36;TOWARD=HILT_FIRST=True;SHIELD_AT=(4,1,0,1);has_shield=lambda q:q['block'];now=None
ABOUT=dict(name=('Candy Sorcerer','Hechicero de caramelo'),after=None,gear=dict(melee='he a lollipop, she a cupcake on a stick, only seen when it is needed',block='round biscuit with a heart, only seen when it is needed',ranged='candy blaster, only seen when it is needed'),
    loose=('tail',),own='the cape hangs behind',swaps=('head: a face for every mood','skirt: drawn round both thighs'),back=False)
CREAM=('.........####..........','.......##wwww##........','......#wwwwwwpp##......','....##wwbbwwwwwww#.....','...#wwwwwwwwwwwyyw#....','..#wwppwwwwgwwwwwww#...','..#wwwwwwwwwwwwwwwwi#..','.#wwwwwbwwwwwwppwwwi#..','.#iwwwwwwwiiwwwwwiwi#..','..#iww#iwi#.#iww#.#i#..','..#iw#.#i#...#i#...#...','...##...#.....#........')
BERRY=('......##.##............','.....#gg#gg#...........','......#gggg###.........','.....#rrrrrr#ww##......','....#rhrrrrrr#wwp#.....','....#rrrhrrrd#wwww#....','..##.#rrrrrd#wwwwww#...','.#wwwi#rrdd#wwbwwww#...','.#wwwwww##wwwwwwwwi#...','..#iwwwiwwwwiiwwwi#....','...###iw#iw#..#i#......','......##.##....#.......')
def hat(who):
    C=dict(w=ICE[3],i=ICE[1],p=SPR[0],b=SPR[1],y=SPR[2],g='80a75d',r=RED[2],h=RED[3],d=RED[1]);return lambda h,w:rows(CREAM if who=='man' else BERRY,C,(47,34) if who=='man' else (45,31),h,w)
def pieces(who):return heads(who,hat(who),(lambda X,Y:(Y<=39)) if who=='man' else None)
def leg(c,hip,ank,turn,far):
    pen=Pen(c);w=now.who=='woman';kn,ank,q=thigh_shin(pen,now,hip,ank,far,(5.7,5,4.6,4) if not w else (5.2,4.5,4.2,3.6),CHOC if not w else BOOT)
    if not w:pen.limb(between(kn,ank,.45),ank,4.5,4.2,BOOT,far=far)
    f=boot(pen,ank,turn,BOOT,far);ankle(c,ank,turn,BOOT[1],far);sole(pen,ank,turn,f,ICE[1])
    if not w:
        m=pen.limb(between(kn,ank,.62),between(kn,ank,.78),4.6,4.6,GOLD,far=far,ends=(0,0));pen.shape([q(5.6,-1.6),q(0,-3),q(-5.8,-1.6)]+drips(q(-5.8,3),q(5.4,3),3,(3,1.6,2.6),spin(0,1,math.degrees(math.atan2(kn[0]-ank[0],ank[1]-kn[1])))),ICE,far=far)
    else:
        x,y=foot_frame(ank,turn)([(1.4,-2.6)])[0];pen.stamp(x-3,y-1.5,('pp.pp','ppdpp','pp.pp'),dict(p=PINK[2],d=PINK[1]))
def arm(c,s,e,h,far):
    pen=Pen(c);w=now.who=='woman';k=.82 if w else 1
    if w:pen.limb(s,e,3.4,3.2,SKIN,far=far);pen.limb(between(s,e,.3),between(s,e,.8),3.9,3.7,CHOC,far=far,ends=(0,0));pen.limb(e,h,3.4,3.1,PINK,far=far)
    else:
        pen.limb(s,e,(3.8 if far else 4.5),4.2,CHOC,far=far);old=c.a.copy();pen.limb(e,h,4.2,3.8,CHOC,far=far)
    d=math.dist(e,h) or 1;ux,uy=(h[0]-e[0])/d,(h[1]-e[1])/d;q=lambda x,t:(e[0]+ux*t-uy*x,e[1]+uy*t+ux*x);pen.shape([q(5.2*k,d*.3),q(-5.2*k,d*.3)]+drips(q(-5.6*k,d*.52),q(5.6*k,d*.52),3,(2.8,1.4,2.4),(ux,uy)),ICE,far=far)
    if not far:
        z=shoulder(now,s,e,.84 if w else 1);o=spin(0,1,now.r*.7);m=pen.shape([z(-5,-3),z(-1.6,-6),z(4,-6.2),z(7.4,-3.4)]+drips(z(7.4,1),z(-6,1.2),4,(3,1.6,3.4,1.8),o),ICE)
        for (x,y),t in zip((z(-2,-2.6),z(2.6,-3.4),z(4.6,0)),SPR):pen.stamp(x-.5,y-.5,('aa',),dict(a=t),False)
def hand(c,h,far):fist(c,now,h,far,BOOT if now.who=='man' else ICE)
def sword(c,h,v,vk):
    at,k=laid(c,h,v,vk,37,10);pen=Pen(c);q=frame(at,v,k);s=pen.limb(q(-8,0),q(24,0),1.8,1.8,ICE)
    for t in(.08,.25,.42,.59,.76,.93):
        for g in(0,.05):pen.across(q(-8,0),q(24,0),1.6,t+g,PINK[1],s&~dark(c.a))
    pen.limb(q(-8.4,0),q(-8,0),2.4,2.4,GOLD)
    if now.who=='man':
        x,y=q(30,0);d=np.hypot((pen.X+.5-x),(pen.Y+.5-y));g=np.degrees(np.arctan2(pen.Y+.5-y,pen.X+.5-x))-v;R=8.4*max(.62,k);pen.fill(d<R,np.where(((g+d/R*330)%180)<82,3,1),PINK)
        hi=(d<R)&(np.hypot(pen.X+.5-x+R*.4,pen.Y+.5-y+R*.45)<1.3);c.a[hi]=(255,255,255,255);a,b=q(20,0),q(21,0);pen.shape([q(19,-1),q(17.4,-6),q(23,-5),q(21.4,0),q(23,5),q(17.4,6),q(19,1)],PINK)
    else:
        pen.shape([q(20,-2.4),q(28,-6),q(28,6),q(20,2.4)],GOLD);pen.shape([q(26,-6.6),q(29,-7.8),q(33,-6),q(36,-2.8),q(37,0),q(36,2.8),q(33,6),q(29,7.8),q(26,6.6),q(27.6,3),q(26.4,0),q(27.6,-3)],ICE)
        for t,x_,a in((30,-4,0),(32,2.6,1),(29,4.6,2),(33.6,-1.4,3)):x,y=q(t,x_);pen.stamp(x-.5,y-.5,('aa',),dict(a=SPR[a]),False)
        pen.limb(q(38.4,0),q(38.6,0),2.4,2.4,RED);pen.shape([q(17,-1),q(15.4,-5.4),q(20.6,-4.6),q(19.2,0),q(20.6,4.6),q(15.4,5.4),q(17,1)],PINK)
def ranged(c,h,v,P=None,loaded=True):
    pen=Pen(c);q=frame(h,v);pen.shape([q(-2.6,-3),q(2.4,-3),q(1,5.4),q(-3.8,5.4)],PINK);pen.shape([q(-3.8,4.4),q(1.4,4.4),q(1,6.6),q(-4.4,6.6)],GOLD)
    pen.shape([q(13,-10),q(18,-10),q(18,-3),q(13,-3)],PINK);pen.shape([q(17,-11),q(20.6,-11),q(20.6,-2),q(17,-2)],GOLD);pen.shape([q(-6,-8.6),q(-3,-11),q(10,-11),q(14,-9.6),q(14,-3.6),q(9,-2.4),q(-3.6,-2.4),q(-6.4,-4.6)],PINK);pen.shape([q(8,-11.6),q(10.6,-11.6),q(10.6,-2),q(8,-2)],GOLD,line=False)
    x,y=q(1.4,-6.8);pen.stamp(x-2,y-2,('.www','ww.w','w.ww','www.'),dict(w=ICE[3] if loaded else PINK[1]),False);x,y=q(1,-12);pen.stamp(x-1.5,y-1,('gg','gg'),dict(g=GOLD[2]))
HEART=('.pp.pp.','phppppp','ppppppd','ppppppd','.ppppd.','..ppd..','...d...')
def shield_(c,at,turn,k,inner=False):
    pen,x,y,d=disc(c,at,turn,k,16);g=np.arctan2(y,x);R=15.4+1.3*np.cos(g*12);pen.fill(d<R,sheen(x,y),COOK);r=11.6+.9*np.cos(g*9+1)
    if inner:pen.fill(d<12,np.where(sheen(x,y)==3,2,1),COOK,line=False);q=lambda x,y:tuple(a+b for a,b in zip(at,spin(x,y,turn)));pen.limb(q(-9,0),q(9,-1.6),1.7,1.7,CHOC,ends=(0,0));return
    i=d<r;c.a[(d<r+.9)&~i]=hexa(COOK[0])+(255,);pen.fill(i,np.where(sheen(x,y,2,-8)==1,1,np.where(sheen(x,y,2,-8)==3,3,2)),ICE,line=False)
    for n in range(8):a=math.radians(n*45+20);c.a[(np.abs(x-9.4*math.cos(a))<1.1)&(np.abs(y-9.4*math.sin(a))<.9)]=hexa(SPR[n%4])+(255,)
    sign(pen,at,turn,k,HEART,dict(p=PINK[2],h=PINK[3],d=PINK[1]),size=1.7)
def shield(c,P,at,turn,flat):shield_(c,at,turn,max(.35,flat*.9))
def behind(c,part,p):
    global now
    now=p;begin(sys.modules[__name__],p)
    if p.who=='man':
        cape(c,p,CHOC,38,.92,trim=ICE,style='icing');pen=Pen(c);o=p.at(50,66);a=p.r+24+max(-10,min(50,p.q['ta']*1.4));q=lambda x,y:tuple(u+v for u,v in zip(o,spin(x,y,a)));pen.shape([q(-2,-1),q(2.6,-1),q(3.6,8),q(4.6,16),q(1,14.6),q(-2.6,17),q(-3,8)],RED)
    tail(part,p)
def trunk(part,p,sunk):
    sunk('b',lambda:body(paper(part),p));head(part,p);sunk('b',lambda:collar(paper(part),p));lifted(part,p)
def body(c,p):
    pen=Pen(c);w=p.who=='woman';k=1 if w else 0;T=T_(p)
    if w:skirt(pen,p,PINK,17,3.4,trim=ICE,style='icing',lines=(.35,.62));m,hem,at=skirt(pen,p,CHOC,9,2,trim=ICE,style='icing')
    else:m,hem,at=skirt(pen,p,CHOC,10,1,trim=GOLD,deep=1.6);panel(pen,at,.6,.86,1.05,ICE)
    m=pen.shape(T([(32,88),(33.4,85.6),(39,84.6),(47,86),(53,87.4),(53.4,89),(52.4,93),(51-k,97),(50-k,103.5),(35+k,103.5),(35+k,99),(33,93)]),CHOC)
    if w:
        pen.shape(T([(34,88),(35,84.6),(39,81),(46.6,81),(51.6,85.6),(52.6,88),(45.6,90),(36.6,90.4)]),SKIN,line=False);pen.shape(T([(33,88.4),(37,90.4),(45.6,90.2),(53.4,87.4),(53.6,90),(51.6,93.6),(45,94),(38,94),(33.6,92)]),PINK);pen.fill(m&inside(T([(44,94),(48.6,94),(48,101),(44.4,101)]),c.w,c.h),np.full(m.shape,2),GOLD,line=False)
    else:pen.fill(m&inside(T([(43,86),(48.6,87),(48.2,101),(43.6,101)]),c.w,c.h),np.where(pen.X%2==0,2,3),ICE,line=False)
    pen.shape(T([(34.4+k,99.8),(50.6-k,99.8),(50.9-k,103.8),(34.2+k,103.8)]),COOK if w else BOOT);q=T([(45.8,101.8)])[0]
    if w:pen.stamp(q[0]-2.5,q[1]-2,('pp.pp','ppppp','.ppp.','..p..'),dict(p=PINK[2]))
    else:pen.stamp(q[0]-2.5,q[1]-2,('ggggg','g...g','g...g','ggggg'),dict(g=GOLD[2]))
    q=T([(37.2,106)])[0];pen.stamp(q[0]-3,q[1]-2.5,('mmmmmm','llllll','mmggmm','mmmmmm','.dddd.'),dict(m=COOK[0],l=COOK[1],d=BOOT[1],g=GOLD[3]))
def collar(c,p):
    pen=Pen(c);T=T_(p)
    if p.who=='man':pen.shape(T([(35.6,87),(37.6,82.4),(42,82.6),(47,84),(50.6,82),(53,84.6),(52.6,88.4),(48,90.4),(41,90.6)]),RED);a,b=T([(37.6,85.6),(50.8,86.4)]);[pen.dot(*map(math.floor,between(a,b,i/26)),RED[1]) for i in range(27)]
    else:pen.shape(T([(40.6,82.4),(47.8,82.8),(48,85),(41,85)]),PINK)
