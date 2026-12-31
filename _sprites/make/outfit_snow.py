"""the hero for the snow, man and woman: a thick coat of pale fur, after the suits the owner chose to keep (source/outfits/snow-1.png), dark trousers, mittens; a fur hat that
can come off, an axe, a round shield, a sling with snowballs. Drawn anew in every picture (drawn.py), with head and skirt of outfit_caveman.py"""
from drawn import *
import limbs
import hands
import outfit_knight as knight,outfit_caveman as cave
FUR=('8d6f52','bd9d75','e3cda3','f5e8c8');WH=('9c93a0','cdc6cc','ece8e8','ffffff');TR=('2a1914','432820','5d3a2d','78503e');BR=('432417','6a3e24','8a5530','ac7544');IRON=('4a4d60','7b8094','aab0c0','dfe4ec');WOOD=cave.WOOD
SHOOTS='stick';BLADE=36;TOWARD=HILT_FIRST=True;SHIELD_AT=(4,1,0,1);has_shield=lambda q:q['block'];joints=cave.joints;now=None
ABOUT=dict(name=('Snow','Nieve'),after=None,gear=dict(melee='axe with two blades, only seen when it is needed',block='round shield, only seen when it is needed',ranged='sling with snowballs, only seen when it is needed'),
    loose=('tail',),own='lies flat, as there is no pack on his back',swaps=('head: a face for every mood','coat: drawn round both thighs'),back=False)
HAT=('.......##########.......','.....##llllllmmmd##.....','....#lllllllmmmmmdd#....','...#lllllllmmmmmmmdd#...','...#llllllmmmmmmmddd#...','..##w##w##ww##w##w###...','..#wwwfwwwfwwwfwwwffw#..','..#wwffwwffwwffwwffwf#..',
    '..#wfwwfwwwfwwwfwwffg#..','..#gfgffgffgffgffggfg#..','..#gg###g##g##g##g###...','..#wfg#.#..#..#..#......','..#wwf#.................','..#fwg#.................','..#gfg#.................','...#g#..................','....#...................')
def hat(w,h):
    a=np.zeros((h,w,4),np.uint8);C={'#':K,'l':hexa(BR[3]),'m':hexa(BR[2]),'d':hexa(BR[1]),'w':hexa(WH[3]),'f':hexa(WH[2]),'g':hexa(WH[1])}
    for j,row in enumerate(HAT):
        for i,q in enumerate(row):
            if q!='.':a[36+j,47+i]=C[q]+(255,)
    return a
def pieces(who):
    P=cave.pieces(who);h,w=P['bare'].a.shape[:2];t=hat(w,h);m=t[...,3]>0;Y,X=np.mgrid[0:h,0:w];gone=(Y<=41)|(Y<=46)&(X>=50)
    for k in [k for k in P if k.startswith('bare')]:a=P[k].a.copy();a[gone]=0;a[m]=t[m];P['head'+k[4:]]=Part(a)
    P['hat']=Part(t);return P
def leg(c,hip,ank,turn,far):
    l=limbs.Leg(c,now,hip,ank,turn,far);l.cloth(TR,9,more=.4);l.foot(BR,8.8,-5.2);l.shaft(11,BR,(.4,.4))
    a=l.wide(12)+1.4;l.pen.shape([l.at(-a+.4,15),l.at(a-.4,15)]+ragged(l.at(a+.2,11.2),l.at(-a-.2,11.2),4,(2.8,1.4,2.6,1.2),l.way(11)),FUR,'fur',l.at(0,12),far)
def arm(c,s,e,h,far):
    w=now.who=='woman';k=.88 if w else 1;a=limbs.Arm(c,s,e,h,far,now.who);pen=a.pen;a.on(0,6,5.2,5.3,FUR,'fur',top=3);pen.shape([a.at(5.6,8.4),a.at(-5.6,8.4)]+ragged(a.at(-6,5.4),a.at(6,5.4),3,(2.2,1,2),a.way(6)),WH,'fur',a.at(0,7),far)
    if not far:
        r=now.r;lean=math.degrees(math.atan2(e[0]-s[0],e[1]-s[1]))*-.25;z=lambda x,y:tuple(a+b for a,b in zip(s,spin(x*k,y*k,r*.7+lean)));pen.shape([z(-3,-6.6),z(4.5,-7),z(8.4,-4)]+ragged(z(8,3.6),z(-7.4,4),4,(3.8,2.2,4,2.6),spin(0,1,r*.7+lean))+[z(-6.2,-2.6)],FUR,'fur',s)
def hand(c,h,far):
    hands.fist(c,now,h,far,BR)
    if not far:cave.soften(c)
def axe(c,at,v,k):
    pen=Pen(c);u=(math.cos(math.radians(v)),math.sin(math.radians(v)));n=1 if u[0]>=0 else -1;q=lambda t,x:(at[0]+u[0]*t*k-u[1]*x*n,at[1]+u[1]*t*k+u[0]*x*n)
    pen.limb(q(-8,0),q(35,0),1.9,1.9,WOOD);pen.limb(q(-4,0),q(6,0),2.2,2.2,FUR);m=np.ones((c.h,c.w),bool)&~dark(c.a)
    for t in(.2,.5,.8):pen.across(q(-4,0),q(6,0),1.7,t,FUR[0],m)
    for s in(-1,1):         # a blade on both sides
        b=[(24,0),(24,3),(20.4,9),(23,12.6),(28,14),(33,12.6),(35.6,9),(31.6,3),(31.6,0)];m=pen.shape([q(t,x*s) for t,x in b],IRON);e=inside([q(t,x*s) for t,x in((35.8,8.4),(33.4,13),(28,14.6),(22.6,13),(20,8.4),(23,10.6),(28,11.6),(33,10.6))],c.w,c.h)&m;pen.fill(e,np.full(e.shape,3),IRON,line=False)
    pen.limb(q(23.4,0),q(33,0),2.4,2.4,IRON)          # the socket on the wood
def sword(c,h,v,vk):
    ux,uy=math.cos(math.radians(v)),math.sin(math.radians(v));x,y=h;k=max(.24,vk)
    if abs(uy)<.4 and ux<0:          # who lies on the ground has it beside him, and in the picture
        y=min(y,c.foot-15-max(0,uy)*36*k);k=min(k,max(.5,(x-8)/(-ux*37)))
    axe(c,(x,y),v,k)
def ranged(c,h,v,P=None,loaded=True):cave.ranged(c,h,v,P,loaded,WH)
def shield_(c,at,turn,k,inner=False):
    """boards in a rim of iron; before, the boss"""
    pen=Pen(c);t=math.radians(-turn);dx,dy=pen.X+.5-at[0],pen.Y+.5-at[1];x,y=(dx*math.cos(t)-dy*math.sin(t))/k,dx*math.sin(t)+dy*math.cos(t);d=np.hypot(x,y);w=np.degrees(np.arctan2(y,x))
    m=pen.fill(d<16.2,np.where((x*.3-y)>5,3,np.where((x*.3-y)<-9,1,2)),IRON);nail=m&(np.abs((w+360)%45-22)<4)&(d>14)&(d<15.4);c.a[nail]=hexa(IRON[0])+(255,);c.a[(d<13.4)&m]=K+(255,)
    b=d<12.5;lv=np.where((np.floor(x+30)%6)<1,0,np.where(((x+30)//6)%2<1,2,1));lv=np.where((lv>0)&(y<-6),np.minimum(lv+1,3),lv);pen.fill(b,np.where(y>8,np.minimum(lv,1),lv),TR if inner else WOOD,line=False)
    if inner:q=lambda x,y:tuple(a+b for a,b in zip(at,spin(x,y,turn)));pen.limb(q(-9,0),q(9,-1.6),1.7,1.7,BR,ends=(0,0));return
    pen.fill(d<5,np.where((x*.3-y)>1.6,3,np.where((x*.3-y)<-2.4,1,2)),IRON)
def shield(c,P,at,turn,flat):shield_(c,at,turn,max(.35,flat*.9))
def behind(c,part,p):
    global now
    now=cave.now=p;p.knees={}
    part('tail',p.he+p.q['ta'],(47,55),p.on(47,55 if p.who=='man' else 56.2))
def trunk(part,p,sunk):
    cv=lambda:next(x.cell_contents for x in part.__closure__ if isinstance(x.cell_contents,Canvas));sunk('b',lambda:body(cv(),p))
    n='head' if p.q['hat'] else 'bare';part(n+('-'+p.q['face'] if p.q['face'] else ''),p.he,(59,61),p.neck)
    if p.q['hup'] is not None:z=p.on(59,45);part('hat',p.he,(59,45),(z[0],z[1]-p.q['hup']))
def body(c,p):
    pen=Pen(c);A=lambda x,y:p.at(x+16,y-19);T=lambda l:[A(*q) for q in l];down=spin(0,1,p.r)
    s,hem,curve,wl,wr,F=cave.skirt(pen,p,-1,FUR,WH,9,'fur',.8)
    pen.shape(T([(31,88),(33,85.4),(39,84),(47,85),(53.6,86.6),(55,90),(54.6,95),(52.6,99.6),(51.4,103.5),(33.6,103.5),(33,99),(31,93)]),FUR,'fur',A(31,88))
    pen.shape(T([(33.4,100.4),(51.4,100.4),(51.8,104),(33.2,104)]),BR);q=A(46,102.3);pen.stamp(q[0]-2.5,q[1]-2.5,('mmmm','m..m','m..m','mmmm'),dict(m='e0b04a'),False)
    # the neck in its opening, a cord with teeth
    pen.shape(T([(39.5,79),(47.8,79),(47.2,82.4),(48.4,85.4),(46.4,90),(43,86.6)]),SKIN);pen.shape(T([(48.4,84.6),(51,82.4),(54.4,83),(56.6,86.4),(55.6,91.4),(52.8,90),(50.4,91)]),FUR,'fur',A(50,85),far=True)
    pen.shape(T([(36.4,84.6),(38.8,82.4),(41,84.6),(44,88),(46.6,90.4),(48,87.6),(49.4,84.2),(51.4,85),(50.6,89.6),(47.4,95.4),(44.6,94.6),(40,90)]),BR)
    for x,y in((41.8,89.2),(46.2,93),(49.8,88.4)):q=A(x,y);pen.stamp(q[0]-1,q[1]-1,('ww','ww','w.'),{'w':'fbf3dc'})
