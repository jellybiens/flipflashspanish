"""what the outfits from desert on share: a head with something on it that comes off, limbs, skirts with a plain or a dripping hem, capes, round shields. Each outfit says
what it is made of; the pencil is that of drawn.py, head, hair and jaw are those of outfit_caveman.py"""
from drawn import *
import outfit_caveman as cave,outfit_knight as knight
GOLD=('80501a','bb7b27','e5ad46','ffe080');BROWN=('3b2116','67402a','94613b','bd8753')
joints=cave.joints
def rows(R,cols,at,h,w):
    """a small drawing as a picture of its own; its upper left corner is at `at`"""
    a=np.zeros((h,w,4),np.uint8);C={k:(K if v is None else hexa(v)) for k,v in {'#':None,**cols}.items()}
    for j,r in enumerate(R):
        for i,q in enumerate(r):
            if q!='.':a[at[1]+j,at[0]+i]=C[q]+(255,)
    return a
def heads(who,hat,gone=None):
    """his own head, bare and with `hat` on it (a function of height and width); gone: which hair is under it"""
    P=cave.pieces(who);h,w=P['bare'].a.shape[:2];t=hat(h,w);m=t[...,3]>0;Y,X=np.mgrid[0:h,0:w];g=gone(X,Y) if gone else np.zeros((h,w),bool)
    for k in [k for k in P if k.startswith('bare')]:a=P[k].a.copy();a[g]=0;a[m]=t[m];P['head'+k[4:]]=Part(a)
    P['hat']=Part(t);return P
def begin(o,p):o.now=cave.now=p;p.knees={}
def tail(part,p):part('tail',p.he+p.q['ta'],(47,55),p.on(47,55 if p.who=='man' else 56.2))
def head(part,p):
    n='head' if p.q['hat'] else 'bare';part(n+('-'+p.q['face'] if p.q['face'] else ''),p.he,(59,61),p.neck)
def lifted(part,p):
    if p.q['hup'] is not None:z=p.on(59,45);part('hat',p.he,(59,45),(z[0],z[1]-p.q['hup']))
def paper(part):return next(x.cell_contents for x in part.__closure__ if isinstance(x.cell_contents,Canvas))
def T_(p):return lambda l:[p.at(x+16,y-19) for x,y in l]
def tilt(p):return max(-.17,min(.17,math.tan(math.radians(p.r))*.9))
def frame(at,v,k=1):
    """x along a thing that is held, y down its lower side"""
    u=(math.cos(math.radians(v)),math.sin(math.radians(v)));n=1 if u[0]>=0 else -1;return lambda t,x:(at[0]+u[0]*t*k-u[1]*x*n,at[1]+u[1]*t*k+u[0]*x*n)
def laid(c,h,v,vk,L,thick=7):
    """who lies on the ground has it beside him, and in the picture"""
    ux,uy=math.cos(math.radians(v)),math.sin(math.radians(v));x,y=h;k=max(.22,vk)
    if abs(uy)<.4 and ux<0:y=min(y,c.foot-thick-max(0,uy)*L*k);k=min(k,max(.45,(x-6)/(-ux*L)))
    return (x,y),k
def thigh_shin(pen,now,hip,ank,far,r,ramp,low=None):
    """both in one cloth, without a line at the knee; gives knee, ankle and a frame: s across (below 0: his front), u down from the knee"""
    c=pen.c;kn,ank=knee(hip,ank);now.knees[far]=(hip,kn);t=pen.limb(hip,kn,r[0],r[1],ramp,far=far);old=c.a.copy();pen.limb(kn,ank,r[2],r[3],low or ramp,far=far);j=t&dark(c.a);c.a[j]=old[j]
    dx,dy=ank[0]-kn[0],ank[1]-kn[1];d=math.hypot(dx,dy) or 1;ux,uy=dx/d,dy/d;return kn,ank,lambda s,u:(kn[0]+ux*u-uy*s,kn[1]+uy*u+ux*s)
def foot_frame(ank,turn):return lambda l:[tuple(a+b for a,b in zip(ank,spin(x,y,turn))) for x,y in l]
def ankle(c,ank,turn,col,far):
    """no line between shaft and shoe"""
    j=inside(foot_frame(ank,turn)([(-3.2,-7),(3.2,-7),(3.1,-1.6),(-3.4,-1.6)]),c.w,c.h)&dark(c.a);c.a[j]=tuple(int(v*(.88 if far else 1)) for v in hexa(col))+(255,)
def sole(pen,ank,turn,m,col,y=4.6):
    a,b=foot_frame(ank,turn)([(-4.8,y),(8.2,y)]);n=int(math.dist(a,b)*2)
    for i in range(n+1):pen.dot(*map(math.floor,between(a,b,i/n)),col,m)
def fist(c,now,h,far,ramp,r=0):
    pen=Pen(c);x,y=round(h[0]),round(h[1]);m=np.hypot(pen.X-x+.5,pen.Y-y)<(4.75 if now.who=='man' else 4.2)+r;l=1.02-.055*np.hypot(pen.X-x-.6,pen.Y-y+1)**1.75;pen.fill(m,np.minimum(2,pen.light(np.maximum(l,.2))),ramp,far)
    if not far:cave.soften(c)
    return m
def shoulder(now,s,e,k=1,lean=.3):
    """points on the near shoulder: they go with the body, and a little with the arm"""
    a=now.r*.7+math.degrees(math.atan2(e[0]-s[0],e[1]-s[1]))*-lean;return lambda x,y:tuple(u+v for u,v in zip(s,spin(x*k,y*k,a)))
def drips(a,b,n,deep,out):
    """the lower edge of icing from a to b: round drops of different length"""
    p=[]
    for i in range(n):
        g=deep[i%len(deep)]
        for u,f in((.0,.15),(.22,.9),(.5,1),(.78,.9)):x,y=between(a,b,(i+u)/n);p.append((x+out[0]*g*f,y+out[1]*g*f))
    return p+[b]
def skirt(pen,p,ramp,L,wide=0,k=None,trim=None,deep=2,style='band',front=.66,lines=()):
    """a skirt that hangs L below the belt, on both thighs. style: band, a straight trim; icing, drops. Gives its mask, the hem's, and at(u,v): u from back to front, v from belt to hem"""
    k=(1 if p.who=='woman' else 0) if k is None else k;A=lambda x,y:p.at(x+16,y-19)
    r0=p.r*max(0,min(1,(abs(p.r)-20)/40));hx,hy=p.hip;I=lambda a:tuple(u+v for u,v in zip((hx,hy),spin(a[0]-hx,a[1]-hy,-r0)));F=lambda l:[tuple(u+v for u,v in zip((hx,hy),spin(a[0]-hx,a[1]-hy,r0))) for a in l]
    th=[[I(a) for a in p.knees[0]],[I(a) for a in p.knees[1]]];ang=[math.atan2(b[0]-a[0],b[1]-a[1]) for a,b in th];lo,hi=min(ang),max(ang);sway=math.radians(max(-8,min(8,(p.q['co'] or 0)*.12)));back=th[ang.index(lo)][0]
    lo=max(min(lo,0)*.9-sway,-.95);hi=min(max(hi,.02)*front,.8);wl,wr=I(A(35+k,102.5)),I(A(50-k,102.5));dl,dr=(math.sin(lo),math.cos(lo)),(math.sin(hi),math.cos(hi));out=(-dl[1],dl[0]);R=7+wide
    hl=(min(wl[0]-2.6+dl[0]*L,back[0]+dl[0]*(L-1)+out[0]*R),min(wl[1]+dl[1]*L,back[1]+dl[1]*(L-1)+out[1]*R));hr=(wr[0]+1.8+wide*.6+dr[0]*L,wr[1]+dr[1]*L);mid=((wl[0]+wr[0])/2,(wl[1]+wr[1])/2+L+1.6)
    def curve(u):return tuple((1-u)**2*a+2*u*(1-u)*((b*2-(a+d)/2)*.55+((a+d)/2)*.45)+u*u*d for a,b,d in zip(hl,mid,hr))
    at=lambda u,v:F([between(between(wl,wr,u),curve(u),v)])[0]
    hipl=(min(wl[0]-2.2+dl[0]*3,back[0]+out[0]*R),min(wl[1]+3.6,back[1]+out[1]*R+.5));hipr=(wr[0]+1.4+dr[0]*3,wr[1]+3.4);E=[curve(i/10) for i in range(11)]
    m=pen.shape(F([wl,hipl]+E+[hipr,wr]),ramp);hem=None
    for u in lines:
        a,b=at(u,.25),at(u*1.04-.02,1);n=int(math.dist(a,b)*2)+1
        for i in range(n):pen.dot(*map(math.floor,between(a,b,i/n)),ramp[0],m&~dark(pen.c.a))
    if trim:
        up=[(x,y-deep) for x,y in E];lowr=[(x,y+.6) for x,y in E]
        if style=='icing':
            lowr=[]
            for i in range(5):
                g=(3.6,2,3.2,1.6,3)[i]
                for u,f in((0,.1),(.25,.9),(.5,1),(.75,.9)):x,y=curve((i+u)/5);lowr.append((x,y+g*f))
            lowr.append(curve(1))
        hem=pen.shape(F(up+lowr[::-1]),trim,line=style=='icing')
    return m,hem,at
def panel(pen,at,u0,u1,v,ramp,trim=None,within=None):
    """a strip of cloth that hangs before the skirt"""
    m=pen.shape([at(u0,-.02),at(u1,-.02),at(u1,v*.55),at(u1+.01,v),at((u0+u1)/2,v+.06),at(u0-.01,v),at(u0,v*.55)],ramp)
    if trim is not None:pen.fill(m&inside([at(u0-.1,v-.17),at(u1+.1,v-.17),at(u1+.1,v+.3),at(u0-.1,v+.3)],pen.c.w,pen.c.h),np.full(m.shape,2),trim,line=False)
    return m
def cape(c,p,ramp,L,wide=1,trim=None,deep=2,lining=None,style='band',top=((40,83.5),(33.4,85)),marks=None):
    """what hangs from his shoulders behind him, L long; it comes after (co). marks: a drawing on it, given the frame"""
    pen=Pen(c);sw=max(-14,min(24,(p.q['co'] or 0)*.42));o=p.at(top[1][0]+20,top[1][1]-19);a=p.r+sw+(14 if abs(p.r)<30 else 0)
    q=lambda x,y:tuple(u+v for u,v in zip(o,spin(x,y,a)));up=p.at(top[0][0]+16,top[0][1]-19);bend=max(-3,min(5,sw*.2))
    E=[q(-(14*wide)-bend+(21*wide)*i/8,L+1.6*math.sin(i*1.3)) for i in range(9)];side=[q(-4.4,3),q(-8.4*wide-.3,L*.38),q(-12*wide-bend*.4,L*.72)]
    m=pen.shape([up,p.at(top[1][0]+16,top[1][1]-19)]+side+E+[q(7*wide,L*.6),q(8,L*.2)],ramp)
    for x0,x1 in((-3,-6),(2.4,1)):
        a_,b_=q(x0,L*.3),q(x1*wide-bend*.7,L-1);n=int(math.dist(a_,b_)*2)+1
        for i in range(n):pen.dot(*map(math.floor,between(a_,b_,i/n)),ramp[0],m&~dark(c.a))
    if lining:pen.fill(m&inside([q(1.5*wide,L*.45),q(12,L*.3),q(12*wide,L+4),q(-1*wide-bend,L+4)],c.w,c.h),np.where((pen.X+pen.Y//2)%9<2,0,1),lining,line=False)
    if marks:marks(pen,q,m)
    if trim:
        if style=='icing':pen.shape([(x,y) for x,y in[q(-(14*wide)-bend+(21*wide)*i/8,L-4+1.6*math.sin(i*1.3)) for i in range(9)]]+drips(E[-1],E[0],5,(3.4,1.8,3,1.4,3),spin(0,1,a)),trim)
        else:
            s=[up]+side+E;w=np.zeros_like(m)
            for a_,b_ in zip(side+E,(side+E)[1:]):
                dx,dy=b_[0]-a_[0],b_[1]-a_[1];d=dx*dx+dy*dy or 1;t=np.clip(((pen.X+.5-a_[0])*dx+(pen.Y+.5-a_[1])*dy)/d,0,1);w|=np.hypot(pen.X+.5-a_[0]-t*dx,pen.Y+.5-a_[1]-t*dy)<deep
            pen.fill(m&w,np.where((pen.X-pen.Y)%7<2,3,2),trim,line=False)
    return m
def boots(pen,ank,turn,ramp,far,front=8.4,back=-4.8):return boot(pen,ank,turn,ramp,far,front,back)
def disc(c,at,turn,k,R):
    """a round thing seen from the front: x and y on it, the distance from its middle"""
    pen=Pen(c);t=math.radians(-turn);dx,dy=pen.X+.5-at[0],pen.Y+.5-at[1];x,y=(dx*math.cos(t)-dy*math.sin(t))/k,dx*math.sin(t)+dy*math.cos(t);return pen,x,y,np.hypot(x,y)
def sheen(x,y,a=4,b=-9):z=x*.3-y;return np.where(z>a,3,np.where(z<b,1,2))
def sign(pen,at,turn,k,R,cols,line=False,size=1):
    """a drawing in letters on a shield, however it is turned; the middle of R is the middle of the shield"""
    h,w=len(R),max(map(len,R));t=math.radians(-turn);dx,dy=pen.X+.5-at[0],pen.Y+.5-at[1];x,y=(dx*math.cos(t)-dy*math.sin(t))/k/size+w/2,(dx*math.sin(t)+dy*math.cos(t))/size+h/2
    for j,r in enumerate(R):
        for i,q in enumerate(r):
            if q!='.':pen.c.a[(np.floor(x)==i)&(np.floor(y)==j)]=(K if q=='#' else hexa(cols[q]))+(255,)
