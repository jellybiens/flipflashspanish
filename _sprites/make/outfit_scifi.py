"""the space hero, man and woman: a navy suit, close to the body, with a few large white plates (shoulders, chest, forearms, shins) and a cool light in the chest and
under the soles; his mark is orange, hers purple. Goggles that can come off, a sword of light, a shield, a blaster. Every picture is drawn anew (drawn.py), like the
caveman's; the head is the hero's own, with the jaw and the loose hair of outfit_caveman.py"""
from drawn import *
import outfit_knight as knight,outfit_caveman as cave
NAVY=('1a2044','2a3566','3d4c85','5566a4');WHITE=('8a87a4','c2c4d6','e9ebf2','ffffff');LIGHT=('0d6ea8','16b4ea','7feaff','f0ffff');GREY=('33364e','565a76','8488a2','b4b8cc');MARK=dict(man=('8a4412','c9661a','f28f22','ffbb55'),woman=('42207a','6a32a8','9a50d6','c58af2'))
BLADE=37;TOWARD=HILT_FIRST=True;SHIELD_AT=(4,1,0,1);has_shield=lambda q:q['block'];joints=cave.joints;now=None
ABOUT=dict(name=('Sci-fi','Ciencia ficción'),after=None,gear=dict(melee='sword of light; only its hilt hangs at the belt',block='shield, only seen when it is needed',ranged='blaster, only seen when it is needed'),
    loose=('tail',),own='lies flat, as there is no pack on his back',swaps=('head: a face for every mood',),back=False)
GOGGLES=('..........#####..####..','.###.....#wwwwm##wwm##.','#sgg#####wcccwm#wccwm#.','#sggggggmwcbccwm#cbcw#.','.###ggggmwcccbwm#ccbw#.','....#####wccccm##ccwm#.','........##mwwm#.#wwm#..','..........####...###...')
def goggles(w,h):
    a=np.zeros((h,w,4),np.uint8);C={'#':K,'w':hexa(WHITE[1]),'m':hexa(GREY[1]),'g':hexa(GREY[0]),'s':hexa(GREY[2]),'c':hexa(LIGHT[1]),'b':hexa(LIGHT[3])}
    for j,row in enumerate(GOGGLES):
        for i,q in enumerate(row):
            if q!='.':a[39+j,48+i]=C[q]+(255,)
    return a
def pieces(who):
    P=cave.pieces(who);h,w=P['bare'].a.shape[:2];g=goggles(w,h);m=g[...,3]>0
    for k in [k for k in P if k.startswith('bare')]:a=P[k].a.copy();a[m]=g[m];P['head'+k[4:]]=Part(a)
    P['hat']=Part(g);return P
def leg(c,hip,ank,turn,far):
    pen=Pen(c);w=now.who=='woman';kn,ank=knee(hip,ank);k=.92 if w else 1;t=pen.limb(hip,kn,5.7*k,4.7*k,NAVY,far=far);old=c.a.copy();pen.limb(kn,ank,4.5*k,3.7*k,NAVY,far=far);j=t&dark(c.a);c.a[j]=old[j]
    dx,dy=ank[0]-kn[0],ank[1]-kn[1];d=math.hypot(dx,dy) or 1;ux,uy=dx/d,dy/d;q=lambda s,u:(kn[0]+ux*u-uy*s,kn[1]+uy*u+ux*s)          # s below 0: his front
    boot_(pen,ank,turn,far)
    m=pen.shape([q(-5.4,-3.4),q(-1,-4.6),q(2.6,-2.4),q(2.4,2),q(1.4,d-3),q(-4.4,d-3),q(-5.6,2)],WHITE,far=far);pen.across(q(-1.6,0),q(-1.6,d),3.4,2.6/d,WHITE[0],m)
def boot_(pen,ank,turn,far):
    P=lambda l:[tuple(a+b for a,b in zip(ank,spin(x,y,turn))) for x,y in l]
    f=boot(pen,ank,turn,WHITE,far);s=inside(P([(-5.4,3),(9.2,3),(9.2,6),(-5.4,6)]),pen.c.w,pen.c.h)&f;pen.fill(s,np.where((pen.X+pen.Y)%7==0,2,1),LIGHT,far,line=False)
    a,b=P([(-4.8,2.3),(8.4,2.3)]);n=int(math.dist(a,b)*2)
    for i in range(n+1):pen.dot(*map(math.floor,between(a,b,i/n)),NAVY[0],f)
def arm(c,s,e,h,far):
    pen=Pen(c);w=now.who=='woman';k=.8 if w else 1;pen.limb(s,e,(3.8 if far else 4.5)*k,4.2*k,NAVY,far=far);M=MARK[now.who]
    a,b=between(s,e,.5),between(s,e,.92);old=np.ones((c.h,c.w),bool)&~dark(c.a);pen.across(a,b,2.2*k,.2,M[1 if far else 2],old);pen.across(a,b,2.2*k,.45,M[1 if far else 2],old)
    pen.limb(between(e,h,-.02),between(e,h,.3),3.9*k,3.9*k,NAVY,far=far,ends=(1,0));m=pen.limb(between(e,h,.12),between(e,h,.8),4.7*k,4.3*k,WHITE,far=far,ends=(0,0));pen.across(e,h,4.7*k,.68,WHITE[0],m)
    if not far:
        x,y=s;r=now.r;lean=math.degrees(math.atan2(e[0]-s[0],e[1]-s[1]))*-.3;z=lambda x,y:tuple(a+b for a,b in zip(s,spin(x*(.86 if w else 1),y*(.86 if w else 1),r*.7+lean)))
        m=pen.shape([z(-5.6,-3),z(-2.4,-6),z(3.4,-6.2),z(6.6,-3.4),z(6.8,1.4),z(4.6,4.2),z(-4,4),z(-6.4,1)],WHITE);q=z(.6,-.8);pen.fill(m&(np.hypot(pen.X+.5-q[0],pen.Y+.5-q[1])<2.7),np.where(pen.Y+.5<q[1],2,1),M,line=False)
def hand(c,h,far):
    pen=Pen(c);x,y=round(h[0]),round(h[1]);m=np.hypot(pen.X-x+.5,pen.Y-y)<(4.7 if now.who=='man' else 4.15);l=1-.055*np.hypot(pen.X-x-.6,pen.Y-y+1)**1.75;pen.fill(m,np.minimum(2,pen.light(np.maximum(l,.2))),NAVY,far)
    if not far:cave.soften(c)
def frame(at,v,k=1):
    """x along a thing that is held, y down its lower side"""
    u=(math.cos(math.radians(v)),math.sin(math.radians(v)));n=1 if u[0]>=0 else -1;return lambda t,x:(at[0]+u[0]*t*k-u[1]*x*n,at[1]+u[1]*t*k+u[0]*x*n)
def hilt(c,at,v,k):
    pen=Pen(c);q=frame(at,v,k);M=MARK[now.who];pen.limb(q(-7,0),q(5,0),1.9,1.9,GREY);pen.limb(q(-8,0),q(-7.6,0),2.4,2.4,M);pen.shape([q(4,-5),q(7,-5.6),q(9.4,-2.4),q(9.4,2.4),q(7,5.6),q(4,5),q(3,0)],WHITE);x,y=q(6.4,0);pen.stamp(x-1,y-1,('cb','cc'),dict(c=LIGHT[1],b=LIGHT[3]),False)
def sword(c,h,v,vk):
    ux,uy=math.cos(math.radians(v)),math.sin(math.radians(v));x,y=h;k=max(.2,vk);L=44
    if abs(uy)<.4 and ux<0:          # who lies on the ground has it beside him, and in the picture
        y=min(y,c.foot-7-max(0,uy)*L*k);k=min(k,max(.45,(x-6)/(-ux*L)))
    pen=Pen(c);q=frame((x,y),v,k);g=inside([q(8,-3.4),q(34,-4.4),q(L,0),q(34,4.4),q(8,3.4)],c.w,c.h);a=c.a;e=grow(g)&~g;a[e]=hexa(LIGHT[0])+(255,);pen.fill(g,np.full(g.shape,1),LIGHT,line=False);i=inside([q(8,-1.9),q(33,-2.7),q(L-4,0),q(33,2.7),q(8,1.9)],c.w,c.h)&g;pen.fill(i,np.where(inside([q(8,-.8),q(33,-1.2),q(38,0),q(33,1.2),q(8,.8)],c.w,c.h),3,2),LIGHT,line=False);hilt(c,(x,y),v,k)
def ranged(c,h,v,P=None,loaded=True):
    pen=Pen(c);q=frame(h,v);M=MARK[now.who];pen.shape([q(-2.6,-3),q(2.4,-3),q(1,6.4),q(-4.4,6.4)],WHITE);pen.shape([q(6,-4),q(13,-4),q(12.4,-1),q(7,-1)],GREY)          # grip, and what is under the barrel
    pen.shape([q(10,-8.6),q(21,-8.6),q(21,-4),q(10,-4)],GREY);pen.shape([q(18.4,-9.6),q(21.6,-9.6),q(21.6,-3.2),q(18.4,-3.2)],M);pen.shape([q(-1,-13),q(6,-13),q(7,-10),q(-2,-10)],GREY)
    pen.shape([q(-6,-10.6),q(9,-10.6),q(14,-9),q(14,-4.6),q(8,-2.6),q(-4,-2.6),q(-6.6,-4.6)],WHITE);pen.shape([q(4,-8),q(12,-8),q(12,-5.6),q(4,-5.6)],LIGHT if loaded else GREY,line=False)
    x,y=q(-1,-6.6);d=np.hypot(pen.X+.5-x,pen.Y+.5-y);pen.fill(d<2.3,np.where(d<1.3,3,1),LIGHT,line=False)
def shield_(c,at,turn,k,inner=False):
    """white edge, navy, a round light; his mark above and below"""
    pen=Pen(c);cs,sn=math.cos(math.radians(turn)),math.sin(math.radians(turn));T=lambda l:[(at[0]+x*k*cs-y*sn,at[1]+x*k*sn+y*cs) for x,y in l];M=MARK[now.who]
    pen.shape(T([(-7,-17),(7,-17),(11,-15.4),(15,-11),(14.6,-3),(11,8),(4,17.6),(-4,17.6),(-11,8),(-14.6,-3),(-15,-11),(-11,-15.4)]),WHITE);pen.shape(T([(-6,-12.6),(6,-12.6),(10.6,-8.6),(10,-2),(7,7),(2,13.6),(-2,13.6),(-7,7),(-10,-2),(-10.6,-8.6)]),NAVY)
    if inner:return
    pen.shape(T([(-5,-18),(5,-18),(3.6,-13),(-3.6,-13)]),M);pen.shape(T([(-3,14),(3,14),(2.6,18.6),(-2.6,18.6)]),M);x,y=T([(0,-3)])[0];d=np.hypot((pen.X+.5-x)/max(k,.5),pen.Y+.5-y);pen.fill(d<5.2,np.full(d.shape,2),WHITE);pen.fill(d<3.3,np.where(d<1.8,3,1),LIGHT,line=False)
    pen.shape(T([(-.9,4),(.9,4),(.9,10),(-.9,10)]),LIGHT,line=False)
def shield(c,P,at,turn,flat):shield_(c,at,turn,max(.35,flat*.9))
def behind(c,part,p):
    global now
    now=cave.now=p;p.knees={};q=p.q;low=p.at(65,84)[1]<c.foot-4
    if q['hold']!='sword' and low:hilt(c,p.at(59,87),p.r+100,1)
    part('tail',p.he+q['ta'],(47,55),p.on(47,55 if p.who=='man' else 56.2))
def trunk(part,p,sunk):
    cv=lambda:next(x.cell_contents for x in part.__closure__ if isinstance(x.cell_contents,Canvas));sunk('b',lambda:body(cv(),p))
    n='head' if p.q['hat'] else 'bare';part(n+('-'+p.q['face'] if p.q['face'] else ''),p.he,(59,61),p.neck);sunk('b',lambda:collar(cv(),p))
    if p.q['hup'] is not None:z=p.on(59,45);part('hat',p.he,(59,45),(z[0],z[1]-p.q['hup']))
def at_(p):return lambda l:[p.at(x+16,y-19) for x,y in l]
def collar(c,p):
    T=at_(p);Pen(c).shape(T([(48.6,84.8),(51,83),(54,83.6),(55.6,86.4),(54.6,89.6),(51.6,89),(49.4,88)]),WHITE,far=True);Pen(c).shape(T([(38,83.4),(42,85.2),(47.4,85),(49.6,83.6),(50.4,86.4),(47.6,88.6),(42,88.6),(37.6,86.6)]),MARK[p.who])
def body(c,p):
    pen=Pen(c);w=p.who=='woman';k=1 if w else 0;T=at_(p);M=MARK[p.who]
    old=c.a.copy();pen.shape(T([(34.6+k,101),(50.4-k,101),(51,106),(50,110),(46,112.6),(39,112.6),(34.4,110.6),(33.4,106)]),NAVY);j=dark(c.a)&(old[...,3]>0)&~dark(old);c.a[j]=old[j]          # hips and legs are one suit: no line between them
    pen.shape(T([(32,88),(33.4,85.6),(39,84.6),(47,86),(53,87.4),(53.4,90),(52,95),(50.6-k,99),(50-k,103.5),(35+k,103.5),(35+k,98),(33,93)]),NAVY)
    pen.shape(T([(39,82),(48,82),(48.6,87),(38,87)]),NAVY)
    if w:b=pen.shape(T([(33,86.4),(38,85.4),(46,87),(51.6,86.4),(54,89),(54.2,92),(51,94.8),(45.6,95),(40,96),(34.6,94.6)]),WHITE)
    else:b=pen.shape(T([(32.6,87),(38,85.4),(46,87),(52.4,86),(54.6,88.6),(54.4,93),(50.4,96.6),(42,97.4),(35,95.6)]),WHITE)
    x,y=T([(47.4,91.6 if w else 92.2)])[0];tilt=max(-.17,min(.17,math.tan(math.radians(p.r))*.9));pen.stamp(x-2.5,y-1,('cbbbc','cbbbc') if not w else ('.cb.','cbbc','.cc.'),dict(c=LIGHT[1],b=LIGHT[2]),False,tilt=tilt)
    pen.shape(T([(34.6+k,100.8),(50.4-k,100.8),(50.8-k,104),(34.4+k,104)]),WHITE);q=T([(45.6,102.4)])[0];pen.stamp(q[0]-1.5,q[1]-1.5,('ggg','gcg','ggg'),dict(g=GREY[1],c=LIGHT[1]),False)
    q=T([(37.4,106.4)])[0];pen.stamp(q[0]-2.5,q[1]-2.5,('mmmmd','lllld','mmmmd','mmmmd','ddddd'),dict(m=M[2],l=M[3],d=M[1]))
