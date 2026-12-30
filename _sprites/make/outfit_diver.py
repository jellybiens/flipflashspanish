"""divers of the deep sea, man and woman alike, after source/outfits/new-2.png and the spec of 30 December 2026: a helmet of brass with a round window that can come off, two tanks, a navy
suit with cream sleeves, heavy boots; a harpoon that is swung, a round shield with an octopus, a harpoon gun. The hose is only there with the helmet. Hers has coral straps.
Drawn anew in every picture (drawn.py, wear.py)"""
import sys
from wear import *
NAVY=('182238','293953','40566f','647c91');BRASS=('714017','a96324','d7943d','ffd071');CREAM=('8a765e','bba486','dfc9a5','f5e4c2');RUB=('1d2130','343a4c','4f576a','737d90');STEEL=('555963','858d98','bcc4cb','f1f3ee');STRAP=dict(man=('16474c','24686c','37908f','62b8b2'),woman=('7c3d4c','b0566a','dc8090','f3b0b2'));BOOT=('2a1d1c','46322d','6a4c40','8d6a57')
BLADE=42;TOWARD=HILT_FIRST=True;SHIELD_AT=(4,1,0,1);has_shield=lambda q:q['block'];now=None
ABOUT=dict(name=('Deep Sea Diver','Buzo de aguas profundas'),after=None,gear=dict(melee='harpoon, only seen when it is needed',block='round shield with an octopus, only seen when it is needed',ranged='harpoon gun, only seen when it is needed'),
    loose=('tail',),own='two tanks on the back; the hose goes with the helmet',swaps=('head: a face for every mood',),back=False)
CX,CY,R=60.5,48.6,13.6;WX,WY,WR=65,51.4,8.6
def helmet(h,w,glass=False):
    """a ball of brass; the window is a hole, through which one sees the face"""
    c=Canvas(w,h,h);pen=Pen(c);d=np.hypot(pen.X+.5-CX,(pen.Y+.5-CY)*1.02);e=np.hypot((pen.X+.5-WX)*1.12,pen.Y+.5-WY)
    pen.limb((58,34.6),(62.5,34.4),2.4,2.4,BRASS);x,y=pen.X+.5-CX,pen.Y+.5-CY
    pen.shape([(52,58.6),(68,60),(69.4,63.6),(66,65.4),(52,64.4),(50,61.6)],BRASS)
    l=1.02-.0042*((x-1)**2+(y+6)**2);pen.fill(d<R,np.where(l<.2,0,np.where(l<.55,1,np.where(l<.93,2,3))),BRASS)
    pen.limb((50.4,49.4),(51,49.4),3.6,3.6,BRASS);q=np.hypot(pen.X+.5-50.6,pen.Y+.5-49.4);pen.fill(q<2,np.where(q<1.1,3,2),('a96324','ffd071','fff0b0','fffbe6'),line=False)
    m=e<WR+2.3;pen.fill(m,np.where(pen.Y<WY-3,3,np.where(pen.Y<WY+5,2,1)),BRASS)
    for g in range(0,360,60):x,y=WX+(WR+1)*math.cos(math.radians(g+30))/1.12,WY+(WR+1)*math.sin(math.radians(g+30));pen.dot(math.floor(x),math.floor(y),BRASS[0],m)
    c.a[(e<WR+.9)&(e>=WR)]=K+(255,);c.a[e<WR]=0
    if glass:c.a[e<WR]=hexa(NAVY[0])+(255,);c.a[(e<WR)&(np.abs((pen.X-WX)+(pen.Y-WY)+4)<1.4)&(e<WR-1.6)]=hexa(NAVY[3])+(255,)
    return c.a
def pieces(who):
    P=cave.pieces(who);h,w=P['bare'].a.shape[:2];t=helmet(h,w);Y,X=np.mgrid[0:h,0:w];e=np.hypot((X+.5-WX)*1.12,Y+.5-WY)
    for k in [k for k in P if k.startswith('bare')]:
        a=P[k].a.copy();a[e>=WR]=0;b=t.copy();m=(e<WR);b[m]=hexa(NAVY[0])+(255,);on=(a[...,3]>0)&m;b[on]=a[on];P['head'+k[4:]]=Part(b)
    P['hat']=Part(helmet(h,w,True));return P
def leg(c,hip,ank,turn,far):
    pen=Pen(c);w=now.who=='woman';k=.93 if w else 1;kn,ank,q=thigh_shin(pen,now,hip,ank,far,(5.8*k,5*k,4.7*k,4.2*k),CREAM);pen.limb(between(kn,ank,.42),ank,5*k,4.6*k,BOOT,far=far);f=boot(pen,ank,turn,BOOT,far,8.8,-5.2);ankle(c,ank,turn,BOOT[1],far)
    P=foot_frame(ank,turn);b=inside(P([(4.4,.4),(9.6,1),(9.6,7),(4.4,7)]),c.w,c.h)&f;pen.fill(b,np.where(pen.Y%4==0,3,2),BRASS,far,line=False);sole(pen,ank,turn,f,NAVY[0])
    m=pen.limb(between(kn,ank,.36),between(kn,ank,.5),5.2*k,5.1*k,BRASS,far=far,ends=(0,0))
def arm(c,s,e,h,far):
    pen=Pen(c);w=now.who=='woman';k=.86 if w else 1;pen.limb(s,e,(4 if far else 4.7)*k,4.9*k,CREAM,far=far);pen.limb(e,between(e,h,.6),4.8*k,4.4*k,CREAM,far=far,ends=(1,0));pen.limb(between(e,h,.46),h,4.5*k,4.3*k,RUB,far=far,ends=(0,1));pen.limb(between(e,h,.42),between(e,h,.6),4.8*k,4.8*k,BRASS,far=far,ends=(0,0))
    if not far:
        z=shoulder(now,s,e,k);m=pen.shape([z(-5.6,-3),z(-2,-5.8),z(3.6,-6),z(6.6,-3.2),z(6.6,2.6),z(4,5.4),z(-3,5.6),z(-6,3)],NAVY);q=z(.4,-.2);pen.stamp(q[0]-3.5,q[1]-3.5,('...w...','..w.w..','.wwwww.','...w...','w..w..w','.wwwww.','...w...'),dict(w=CREAM[3]),False,only=m)
def hand(c,h,far):fist(c,now,h,far,RUB)
def sword(c,h,v,vk):
    at,k=laid(c,h,v,vk,42,8);pen=Pen(c);q=frame(at,v,k);pen.limb(q(-11,0),q(28,0),1.8,1.8,BOOT)
    for a,b in((-12,-9.6),(6,8.6),(18,20)):pen.limb(q(a,0),q(b,0),2.3,2.3,BRASS)
    pen.limb(q(26,0),q(30,0),2.6,2.6,BRASS)
    pen.shape([q(30,-1.6),q(33,-2),q(31.4,-7.4),q(37,-4.4),q(43,0),q(37,4.4),q(31.4,7.4),q(33,2),q(30,1.6)],STEEL);pen.fill(inside([q(32,-.2),q(36,-3),q(42,0),q(35,.4)],c.w,c.h),np.full(pen.X.shape,3),STEEL,line=False)
def ranged(c,h,v,P=None,loaded=True):
    pen=Pen(c);q=frame(h,v);pen.shape([q(-2.6,-3),q(2,-3),q(.6,6),q(-4.2,6)],BOOT);x,y=q(7,-1.6);d=np.hypot(pen.X+.5-x,pen.Y+.5-y);pen.fill(d<4.3,np.where(d<1.4,0,np.where(d<2.6,3,1)),BRASS)
    if loaded:pen.limb(q(14,-6.4),q(21,-6.4),1.1,1.1,STEEL);pen.shape([q(20,-10),q(27.4,-6.4),q(20,-2.8),q(21.6,-6.4)],STEEL)
    pen.shape([q(-6,-9),q(14,-9),q(14,-4),q(-6,-4)],BRASS);pen.shape([q(13,-9.8),q(16,-9.8),q(16,-3.2),q(13,-3.2)],STEEL);pen.shape([q(-8,-9.6),q(-4.6,-9.6),q(-4.6,-3.4),q(-8,-3.4)],BOOT)
OCTO=('.....wwwww.....','....wwwwwww....','...wwwwwwwww...','...wwwwwwwww...','...wddwwwddw...','...wddwwwddw...','....wwwwwww....','.w...wwwww...w.','w...wwwwwww...w','ww.wwwwwwwww.ww','.wwww.www.wwww.','.....ww.ww.....','.wwwww...wwwww.','ww.............ww'[:15],'.w..ww...ww..w.','..www.....www..')
def shield_(c,at,turn,k,inner=False):
    pen,x,y,d=disc(c,at,turn,k,16);pen.fill(d<16.2,sheen(x,y),BRASS);w=(np.degrees(np.arctan2(y,x))+360)%45;n=(np.abs(w-22)<5)&(d>13.2)&(d<15.4);c.a[n]=hexa(BRASS[0])+(255,);c.a[n&(np.abs(w-24)<3)&(d<14.8)]=hexa(BRASS[3])+(255,);c.a[(d<12.6)&(d>=11.6)]=K+(255,);pen.fill(d<11.6,np.where(sheen(x,y,5,-6)==3,2,1),NAVY if not inner else BOOT,line=False)
    if inner:q=lambda x,y:tuple(a+b for a,b in zip(at,spin(x,y,turn)));pen.limb(q(-9,0),q(9,-1.6),1.7,1.7,BRASS,ends=(0,0));return
    sign(pen,at,turn,k,OCTO,dict(w=CREAM[3],d=NAVY[0]),size=1.3)
def shield(c,P,at,turn,flat):shield_(c,at,turn,max(.35,flat*.9))
def behind(c,part,p):
    global now
    now=p;begin(sys.modules[__name__],p);pen=Pen(c);B=lambda x,y:p.at(x+16,y-19)
    if p.q['hat']:          # the hose, from the tank up to the back of the helmet
        a,b=B(27.5,84),p.on(49,52);m=((a[0]+b[0])/2,(a[1]+b[1])/2);n=spin(0,1,(p.r+p.he)/2);l=spin(-11,-9,(p.r+p.he)/2);t=(m[0]+l[0],m[1]+l[1]);N=26;pts=[tuple((1-u)**2*a[i]+2*u*(1-u)*t[i]+u*u*b[i] for i in(0,1)) for u in[j/N for j in range(N+1)]];mk=np.zeros((c.h,c.w),bool);lv=np.ones((c.h,c.w),int)
        for j,(x,y) in enumerate(pts):d=np.hypot(pen.X+.5-x,pen.Y+.5-y)<2.1;mk|=d;lv[d]=2 if (j//2)%2 else 1
        pen.fill(mk,lv,RUB)
    for x0,far in((31.4,True),(27.4,False)):pen.limb(B(x0,88),B(x0+.6,101.4),4.2,4.2,BRASS,far=far);a,b=B(x0,88),B(x0+.6,101.4);n=np.ones((c.h,c.w),bool)&~dark(c.a);pen.across(a,b,4,.2,BRASS[0],n);pen.across(a,b,4,.78,BRASS[0],n);pen.limb(B(x0,83),B(x0,84),1.7,1.7,BRASS,far=far)
    if not p.q['hat']:tail(part,p)
def trunk(part,p,sunk):
    sunk('b',lambda:body(paper(part),p));head(part,p);lifted(part,p)
def body(c,p):
    pen=Pen(c);w=p.who=='woman';k=1 if w else 0;T=T_(p);old=c.a.copy();pen.shape(T([(34.6+k,101),(50.4-k,101),(51,106),(50,110),(46,112.6),(39,112.6),(34.4,110.6),(33.4,106)]),CREAM);j=dark(c.a)&(old[...,3]>0)&~dark(old);c.a[j]=old[j]
    m=pen.shape(T([(32,88),(33.4,85.6),(39,84.6),(47,86),(53,87.4),(53.6,90),(52.6,95),(51-k,99),(50.6-k,104.6),(35+k,104.6),(35+k,99),(33,93)]),NAVY)
    S=STRAP[p.who]
    for a,b in(((37.4,86),(49.6,99.6)),((50.4,87.4),(38,99.6))):
        a,b=T([a,b]);n=int(math.dist(a,b)*2)
        for i in range(n):x,y=between(a,b,i/n);pen.dot(math.floor(x),math.floor(y),S[2],m);pen.dot(math.floor(x)+1,math.floor(y),S[1],m)
    q=T([(44.4,93)])[0];pen.stamp(q[0]-1.5,q[1]-1.5,('ggg','gog','ggg'),dict(g=BRASS[2],o=BRASS[3]))
    pen.shape(T([(34.2+k,100),(50.8-k,100),(51.2-k,104.4),(34+k,104.4)]),BOOT);q=T([(45.6,102.2)])[0];pen.stamp(q[0]-3,q[1]-2.5,('gggggg','g....g','g....g','g....g','gggggg'),dict(g=BRASS[2]));q=T([(37.4,106.8)])[0];pen.stamp(q[0]-3,q[1]-3,('mmmmmm','llllll','mmggmm','mmmmmm','mmmmmm','.dddd.'),dict(m=BOOT[2],l=BOOT[3],d=BOOT[1],g=BRASS[3]))
    # the ring on which the helmet sits
    pen.shape(T([(39.5,79.6),(47.6,79.6),(48.4,84),(39,84)]),SKIN);pen.shape(T([(34.4,86.4),(36.4,83.4),(43,84.6),(50.6,83.2),(54.2,85),(54,88),(50,89.4),(43,89.6),(36,89)]),BRASS)
