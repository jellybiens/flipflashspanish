"""the caveman and the cavewoman as the owner approved them: spotted fur, close to the body; he has fur on his shoulders, hers are bare, with one strap of fur and a band
on her arm; a skull on the head that can come off, a club with stones, the shell of a turtle, a sling. Every picture is drawn anew (drawn.py); head, face and hair are the
hero's own (outfit_knight.py), only the jaw is drawn here, as no scarf hides it"""
from drawn import *
import outfit_knight as knight
OR=('7d4217','a9601f','cf7e2c','e29a48');CR=('a07c55','cdaa78','eed9a6','f8edca');BR=('432417','5f3822','80502c','a06c3e');SPOT='6b3519';SEAM='3a1f14'
BLADE=35;TOWARD=HILT_FIRST=True;SHIELD_AT=(4,1,0,1);has_shield=lambda q:q['block'];now=None
BONE=('b79c6e','d8c49a','efe4c4','fbf3dc');STONE=('5d5968','8b8698','aeabb8','d9d6de');SHELL=('2f3a14','4f5c1d','6f7d29','929f3c');WOOD=('4a2816','6e3f22','955a30','b97a45')
ABOUT=dict(name=('Caveman','Cavernícola'),after=None,gear=dict(melee='club',block='shell of a turtle, only seen when it is needed',ranged='sling, only seen when it is needed'),
    loose=('tail',),own='lies flat, as there is no pack on his back',swaps=('head: a face for every mood','skirt: drawn round both thighs'),back=False)
SKULL=('.......#########..........','.....##lllllllmm##........','....#lllllllllllmm##......','...#lllllllllllllmmm#.....','...#llllleeeellllllmm#....','..#llllleeeeeelllleemm#...','..#lllmleeeeeellleeeemm#..',
    '..#llmmleeeeeellleeeemm#..','..#lmmmmleeeellllleelmm#..','..#dmmmmmllllllmlllllmd#..','...#ddmmmmmmemmmmmmmdd#...','...##ddd#ddmmd#dmmd#dd#...','....#ll##dl##ll##ll##ll#..','....#ll#.#l#.#l#.#l#.#l#..','.....#l#..#...#...#..#l#..','.....##...............##..')
def skull(w,h):
    a=np.zeros((h,w,4),np.uint8);C={'#':K,'l':hexa(BONE[3]),'m':hexa(BONE[2]),'d':hexa(BONE[1]),'e':hexa('2e1a12')}
    for j,row in enumerate(SKULL):
        for i,q in enumerate(row):
            if q!='.':a[33+j,48+i]=C[q]+(255,)
    return a
def joints(who):
    w=who=='woman';return dict(hip=(57,91),near=(47.6,66.5) if not w else (48.4,68.2),far=(66.4,69) if not w else (66,70),neck=(59,61 if not w else 62.2),fleg=(65.5,91),nleg=(53,91),arm=(12.4,12.2) if not w else (11.6,11.4),reach=1.04 if not w else .96,hat=(59,45))
# the jaw, from under the ear down to the chin, and the neck in its shadow: row, column, l line, n neck, s skin
JAW=dict(man=((59,57,'l'),(60,56,'nnnlssssss#'),(61,56,'nnnnllsss#..'),(62,56,'nnnnnnll#')),woman=((59,57,'lss'),(60,57,'nlssssssss##'),(61,57,'nnllsssss##.'),(62,57,'nnnnll###')))
def strands(P,who):
    """his own hair with a few loose tufts, now that no hat holds it down"""
    D_,M_,L_=knight.HAIR[who]
    T=[((52,41.5),(48.5,39),(56,39),M_),((57,39),(56,35.5),(62,38),L_),((63,38.5),(67,37),(68,41),L_)] if who=='woman' else [((50,47),(45.5,45.5),(50,42),M_),((49.5,52),(45,51.5),(49.5,47),D_),((52,41.5),(49,37.5),(56,39),M_),((57,39),(57,34.5),(62,38),L_),((62,38.5),(65.5,35.5),(67,40),M_),((50,58),(46,59.5),(50,54),D_)]
    for n in [k for k in P if k.startswith('bare')]:
        a=P[n].a;h,w=a.shape[:2];c=Canvas(w,h,h);c.draw(lambda D,k:[D.polygon([(x*S,y*S) for x,y in t[:3]],fill=k(t[3])) for t in T]);o=c.a;hard=(o[...,3]>0)&(a[...,:3].max(-1)<40);m=(a[...,3]>0)&~hard;o[m]=a[m]
        Y,X=np.mgrid[0:h,0:w];o[(Y>=61)|(Y>=60)&(X<56)&(o[...,:3].max(-1)>150)]=0
        C={'s':hexa(SKIN[2]),'l':hexa('b98460'),'n':hexa(SKIN[1]),'#':K}
        for y,x,row in JAW[who]:
            for k,q in enumerate(row):
                if q=='s' and x+k>62 and o[y,x+k,3] and o[y,x+k,:3].max()>=40:continue          # an open mouth stays
                o[y,x+k]=C[q]+(255,) if q!='.' else 0
        P[n]=Part(o)
def pieces(who):
    kn=knight.pieces(who);P={k:kn[k] for k in kn if k.startswith('bare') or k=='tail'};strands(P,who)
    for k,v in P.items():          # what is left of the purple of the knight
        a=v.a;b=a.astype(int);m=(a[...,3]>0)&(b[...,2]>b[...,1]+14)&(b[...,0]>b[...,1]+4)&(b[...,2]>b[...,0]-10);m[50:58,56:]=False;a[m]=hexa(knight.HAIR[who][0])+(255,);P[k]=Part(a)
    h,w=P['bare'].a.shape[:2];sk=skull(w,h);Y,X=np.mgrid[0:h,0:w];gone=(Y<=38)|(Y<=44)&(X>=52)
    for k in [k for k in P if k.startswith('bare')]:
        a=P[k].a.copy();a[gone]=0;m=sk[...,3]>0;a[m]=sk[m];P['head'+k[4:]]=Part(a)
    P['hat']=Part(sk);P['body']=Part(np.zeros((h,w,4),np.uint8));return P
def leg(c,hip,ank,turn,far):
    pen=Pen(c);w=now.who=='woman';kn,ank=knee(hip,ank);now.knees[far]=(hip,kn)
    t=pen.limb(hip,kn,5.5,4.9,SKIN,far=far);old=c.a.copy();pen.limb(kn,between(kn,ank,.5),4.9,4.6,SKIN,far=far);k=t&(c.a[...,:3].max(-1)<30);c.a[k]=old[k]          # no line across the knee
    top=between(kn,ank,.4);m=pen.limb(top,ank,4.2,3.9,BR,far=far)
    f=boot(pen,ank,turn,BR,far)
    joint=inside([tuple(a+b for a,b in zip(ank,spin(x,y,turn))) for x,y in((-3.4,-7),(3.2,-7),(3.2,-1.4),(-3.6,-1.4))],c.w,c.h);k=c.a[...,:3].max(-1)<30;c.a[joint&k]=tuple(int(v*(.84 if far else 1)) for v in hexa(BR[1]))+(255,)
    a,b=(tuple(p+q for p,q in zip(ank,spin(x,1.1,turn))) for x in(-4.8,7.2));n=int(math.dist(a,b)*2)
    for i in range(n+1):pen.dot(*map(math.floor,between(a,b,i/n)),SEAM,f)
    # the fur below the knee
    dx,dy=ank[0]-kn[0],ank[1]-kn[1];d=math.hypot(dx,dy) or 1;ux,uy=dx/d,dy/d;q=lambda s,t:(kn[0]+ux*t-uy*s,kn[1]+uy*t+ux*s);pen.shape([q(5.2,1.4),q(-5.2,1.4)]+ragged(q(-5.7,5),q(5.7,5),4,(2.6,1.2,2.4,1),(ux,uy)),CR,'fur',q(0,2),far)
def arm(c,s,e,h,far):
    pen=Pen(c);old=c.a.copy();w=now.who=='woman';pen.limb(s,e,(3.7 if far else 4.5) if not w else 3.4,4.3 if not w else 3.1,SKIN,far=far)
    if w and not far:
        n=(c.a[...,:3].max(-1)<30)&(old[...,:3].max(-1)>=30)&(old[...,3]>0)&(np.hypot(pen.X-s[0],pen.Y-s[1])<8);c.a[n]=hexa('b98460')+(255,)          # bare shoulder on bare neck: a shadow, not a line
        a,b=between(s,e,.42),between(s,e,.8);pen.limb(a,b,3.7,3.6,BR,ends=(0,0))
    d=math.dist(e,h) or 1;ux,uy=(h[0]-e[0])/d,(h[1]-e[1])/d;q=lambda x,t:(e[0]+ux*t-uy*x,e[1]+uy*t+ux*x);g=1 if not w else .82;m=pen.limb(between(e,h,.15),between(e,h,.86),4.4 if not w else 3.6,4.1 if not w else 3.3,BR,far=far,ends=(0,1));pen.across(e,h,4.6,.66,SEAM,m)
    pen.shape([q(5*g,-.8),q(-5*g,-.8)]+ragged(q(-5.4*g,2.4),q(5.4*g,2.4),3,(2.4,1.2,2.2),(ux,uy)),CR,'fur',e,far)
    if not w and not far:
        r=now.r;z=lambda x,y:tuple(a+b for a,b in zip(s,spin(x,y,r)));lean=math.degrees(math.atan2(e[0]-s[0],e[1]-s[1]))*-.25;z=lambda x,y,k=0:tuple(a+b for a,b in zip(s,spin(x,y,r*.7+lean)))
        pen.shape([z(-2,-6),z(4.5,-6.6),z(8,-4)]+ragged(z(7.4,3),z(-6.6,3.4),4,(3.6,2.2,3.8,2.4),spin(0,1,r*.7+lean))+[z(-5.4,-2.6)],CR,'fur',s)
def soften(c):
    """behind the neck the lines of hair, tail and shoulder meet: what is thicker than a line there takes the colour of the hair"""
    p=now;x0,y0=p.on(48,57);col=hexa(knight.HAIR[p.who][0])+(255,);Y,X=np.mgrid[0:c.h,0:c.w];near=(abs(X-x0)<9)&(abs(Y-y0)<8)
    for _ in range(4):
        a=c.a;dk=dark(a);air=grow(a[...,3]==0,True);sq=dk&shift(dk,-1,0)&shift(dk,0,-1)&shift(dk,-1,-1);m=near&~air&(sq|shift(sq,1,0)|shift(sq,0,1)|shift(sq,1,1))&grow((a[...,3]>0)&~dk)
        if not m.any():break
        c.a[m]=col
def hand(c,h,far):
    pen=Pen(c);x,y=round(h[0]),round(h[1]);m=np.hypot(pen.X-x+.5,pen.Y-y)<(4.75 if now.who=='man' else 4.2);l=1.02-.055*np.hypot(pen.X-x-.6,pen.Y-y+1)**1.75*1.0;pen.fill(m,np.minimum(2,pen.light(np.maximum(l,.2))),SKIN,far)
    if not far:soften(c)
def club(c,at,v,k):
    """wood that gets thicker, with stones in it; the grip is wound with cord. k: how much of its length is seen"""
    pen=Pen(c);u=(math.cos(math.radians(v)),math.sin(math.radians(v)));n=1 if u[0]>=0 else -1;q=lambda t,x:(at[0]+u[0]*t*k-u[1]*x*n,at[1]+u[1]*t*k+u[0]*x*n)
    for t,x in((15,-3.6),(27,-5)):pen.limb(q(t,x),q(t+.1,x),2.5,2.5,STONE)
    pen.limb(q(-6,0),q(33,0),2,5.2,WOOD)
    pen.limb(q(-5,0),q(6,0),2.3,2.5,CR);a,b=q(-5,0),q(6,0)
    for t in(.2,.5,.8):pen.across(a,b,1.8,t,CR[0],np.ones((c.h,c.w),bool)&~dark(c.a)&(c.a[...,3]>0))
    for t,x,r in((19,2.6,2.4),(31,3,2.6),(24,-.8,1.9),(34.5,-2,2.2))[:4 if k>.5 else 2]:pen.limb(q(t,x),q(t+.1,x),r,r,STONE)
def sword(c,h,v,vk):
    ux,uy=math.cos(math.radians(v)),math.sin(math.radians(v));x,y=h;k=max(.2,vk)
    if abs(uy)<.4 and ux<0:          # who lies on the ground has it beside him, not in the ground, and in the picture
        y=min(y,c.foot-8-max(0,uy)*36*k);room=x-10
        if -ux*36*k>room:k=max(.5,room/(-ux*36))
    club(c,(x,y),v,k)
def ranged(c,h,v,P=None,loaded=True,ball=STONE):
    """a sling: the fork stands up in his fist, the band is drawn back to the stone; there is no hand to spare for it, as the other one keeps the club"""
    pen=Pen(c);n=1 if math.cos(math.radians(v))>=0 else -1;t=v if n>0 else v-180;q=lambda x,y:tuple(a+b for a,b in zip(h,spin(x*n,y,t)))
    def band(a,b,col):          # one pixel, without a line round it
        k=max(1,int(max(abs(b[0]-a[0]),abs(b[1]-a[1]))))
        for i in range(k+1):pen.dot(*map(round,between(a,b,i/k)),col)
    one,two=q(7,-17),q(-5,-18);back=q(-14,-11) if loaded else q(-2,-12)
    for a,b in((q(1,-7),one),(q(1,-7),two),(q(0,6),q(1,-7))):pen.limb(a,b,1.7,1.5,WOOD)
    m=np.ones((c.h,c.w),bool)&~dark(c.a)&(c.a[...,3]>0)
    for a in(one,two):
        for u in(.72,.9):pen.across(q(1,-7),a,1.4,u,CR[2],m)
    band(two,back,'6e3f22')
    if loaded:pen.limb(back,(back[0]+.1,back[1]),2.5,2.5,ball)
def shield(c,P,at,turn,flat):
    """green plates in a ring of bones"""
    pen=Pen(c);k=max(.35,flat*.9);t=math.radians(-turn);dx,dy=pen.X+.5-at[0],pen.Y+.5-at[1];x,y=(dx*math.cos(t)-dy*math.sin(t))/k,dx*math.sin(t)+dy*math.cos(t);d=np.hypot(x,y);w=np.degrees(np.arctan2(y,x))
    knob=np.zeros_like(d,bool)
    for g in range(0,360,60):
        for s_ in(-7,7):a=math.radians(g+30+s_);knob|=np.hypot(x-14.2*math.cos(a),y-14.2*math.sin(a))<2.1
    ring=(d<=14)|knob;pen.fill(ring,np.where((x*.3-y)>4,3,np.where((x*.3-y)<-9,1,2)),BONE);seam=ring&(d>11.6)&(np.abs((w+360)%60-30)<4)&~knob;c.a[seam]=hexa(BONE[0])+(255,)
    g=d<=10.6;c.a[(d<=11.6)&ring&~g]=K+(255,)
    best=np.full(d.shape,99.);nxt=best.copy();cx=np.zeros_like(best);cy=cx.copy()
    for i in range(-2,3):
        for j in range(-2,3):
            u,v=i*8+(j%2)*4,j*7;e=np.hypot(x-u,y-v);m=e<best;nxt=np.where(m,best,np.minimum(nxt,e));cx,cy=np.where(m,u,cx),np.where(m,v,cy);best=np.where(m,e,best)
    lv=np.where((x-cx)*.3-(y-cy)>1.4,3,np.where((x-cx)*.3-(y-cy)<-2,1,2));lv=np.where(nxt-best<1.15,0,lv);pen.fill(g,np.where(y>7,np.minimum(lv,1),lv),SHELL,line=False)
def behind(c,part,p):
    global now
    now=p;p.knees={};q=p.q
    if q['hold']!='sword' and p.at(65,84)[1]<c.foot-4:x,y=p.at(65,84);club(c,(x,y),p.r+146+max(-10,min(16,(q['co'] or 0)*.3)),1)          # on his far side, as the knight's sword
    part('tail',p.he+p.q['ta'],(47,55),p.on(47,55 if p.who=='man' else 56.2))
def trunk(part,p,sunk):
    cv=lambda:next(x.cell_contents for x in part.__closure__ if isinstance(x.cell_contents,Canvas));sunk('b',lambda:body(cv(),p))
    n='head' if p.q['hat'] else 'bare';part(n+('-'+p.q['face'] if p.q['face'] else ''),p.he,(59,61),p.neck)
    if p.q['hup'] is not None:z=p.on(59,45);part('hat',p.he,(59,45),(z[0],z[1]-p.q['hup']))
def skirt(pen,p,k,ramp,trim,L=8.2,stuff='',wide=0):
    """it hangs so far (L) below the belt; gives its mask, its hem, and what is needed to put marks on it"""
    A=lambda x,y:p.at(x+16,y-19)
    # the skirt lies on both thighs: its hem goes from the one that is behind to the one before
    r0=p.r*max(0,min(1,(abs(p.r)-20)/40));hx,hy=p.hip;I=lambda a:tuple(u+v for u,v in zip((hx,hy),spin(a[0]-hx,a[1]-hy,-r0)));F=lambda l:[tuple(u+v for u,v in zip((hx,hy),spin(a[0]-hx,a[1]-hy,r0))) for a in l]          # when he lies, his skirt lies too
    th=[[I(a) for a in p.knees[0]],[I(a) for a in p.knees[1]]];ang=[math.atan2(b[0]-a[0],b[1]-a[1]) for a,b in th];lo,hi=min(ang),max(ang);sway=math.radians(max(-8,min(8,(p.q['co'] or 0)*.12)));back=th[ang.index(lo)][0];lo=max(min(lo,0)*.9-sway,-.95);hi=min(max(hi,.02)*.66,.8)
    wl,wr=I(A(35+k,102.5)),I(A(50-k,102.5));dl,dr=(math.sin(lo),math.cos(lo)),(math.sin(hi),math.cos(hi));out=(-dl[1],dl[0]);R=7+wide;hl=(min(wl[0]-2.6+dl[0]*L,back[0]+dl[0]*(L-1)+out[0]*R),min(wl[1]+dl[1]*L,back[1]+dl[1]*(L-1)+out[1]*R));hr=(wr[0]+1.8+dr[0]*L,wr[1]+dr[1]*L);mid=((wl[0]+wr[0])/2,(wl[1]+wr[1])/2+L+1.6)
    curve=lambda u,f=1:tuple((1-u)**2*a+2*u*(1-u)*((b*2-(a+d)/2)*.55+((a+d)/2)*.45)+u*u*d for a,b,d in zip(hl,mid,hr))
    def edge(n,deep,off):
        o=[]
        for i in range(n):a,b=curve(i/n),curve((i+.5)/n);o+=[(a[0],a[1]+off),(b[0],b[1]+off+deep[i%len(deep)])]
        e=curve(1);return o+[(e[0],e[1]+off)]
    hipl=(min(wl[0]-2.2+dl[0]*3,back[0]+out[0]*R),min(wl[1]+3.6,back[1]+out[1]*R+.5));hipr=(wr[0]+1.4+dr[0]*3,wr[1]+3.4)
    s=pen.shape(F([wl,hipl]+edge(5,(0,),1)+[hipr,wr]),ramp,stuff,F([wl])[0]);hem=pen.shape(F(edge(5,(-1.2,.8,-1.4,.6,-.8),0)+edge(5,(3.2,1.8,3,1.6,2.8),3.4)[::-1]),trim,'fur',F([hl])[0]);return s,hem,curve,wl,wr,F
def body(c,p):
    pen=Pen(c);w=p.who=='woman';k=1 if w else 0;A=lambda x,y:p.at(x+16,y-19);T=lambda l:[A(*q) for q in l]
    s,hem,curve,wl,wr,F=skirt(pen,p,k,OR,CR)
    # the body, narrow at the waist
    m=pen.shape(T([(32,88),(33.4,85.6),(39,84.6),(47,86),(53,87.4),(53.4,88.5),(52.6,92),(51-k,97),(50-k,101),(50-k,103.5),(35+k,103.5),(35+k,99),(33,93)]),OR)
    B4,B3=('.##.','####','###.','.#..'),('##.','###','.#.')
    for x,y,b in((41,93,B4),(47,96.5,B3),(36.5,96,B3)):q=A(x+1.5,y+1.5);pen.stamp(q[0]-1.5,q[1]-1.5,b,{'#':SPOT},False,only=m)
    for u,v,b in((.3,.42,B4),(.72,.4,B4)):x,y=curve(u);z=between(wl,wr,u);x,y=F([(z[0]+(x-z[0])*v*1.15,z[1]+(y-z[1])*v*1.15+1)])[0];pen.stamp(x-1.5,y-1,b,{'#':SPOT},False,only=s&~hem)
    belt=pen.shape(T([(34.6+k,100.6),(50.4-k,100.6),(50.6-k,103.8),(34.4+k,103.8)]),BR)
    if not w:q=A(36.8,106.4);pen.stamp(q[0]-2.5,q[1]-2.5,('mmmmd','mlmmd','mmmmd','mmmdd','ddddd'),dict(m=BR[2],l=BR[3],d=BR[1]))
    q=A(45.5,102.3);pen.stamp(q[0]-3,q[1]-2.5,('ww...ww','wwwwwww','.wwwww.','wwwwwww','bb...bb'),dict(w='fffaf0',b='e4d3a6'),tilt=max(-.17,min(.17,math.tan(math.radians(p.r))*.9)))
    # chest and neck
    if w:
        pen.shape(T([(32.5,88.5),(33.4,85),(36.6,82.6),(39.4,80),(46.8,80),(46.2,82.4),(46.6,83.8),(49,84.8),(53,85.6),(52.6,88),(45,91),(35,92.5)]),SKIN);u=spin(0,1,p.r);a,b=A(37,92),A(55,85);pen.shape([A(36.4,91),A(45,89),A(50.5,87),A(53,85.2)]+ragged(A(55,88.5),A(37,95),6,(1,.2,.9,.3),u),CR,'fur',a)
        teeth=((41,86.4),(44.2,87.8),(47.4,86.8))
    else:
        pen.shape(T([(39.5,79),(47.6,79),(46.8,82),(46.8,84.4),(48.6,86),(52,87),(51,88.4),(47.5,90.6),(43,88)]),SKIN);pen.shape(T([(48.8,84.6),(51,83.2),(53.8,83.6),(55.8,86.6),(54.8,90.8),(52.4,89.4),(50.4,90.4)]),CR,'fur',A(50,85));teeth=((42.4,87.4),(45.6,89.4),(48.8,88))
    for x,y in teeth:q=A(x,y);pen.stamp(q[0]-1,q[1]-1,('ww','ww','ww','w.'),{'w':'fbf3dc'})
