"""arms in one piece, as on the painted knight. One line runs from the shoulder through the elbow to the wrist, one outline goes round it, and the clothes lie on it by their own size and not
by the length of the bones: what covers the shoulder, the sleeve, which is over the elbow and carries the bend, and a cuff that keeps its length at the wrist. The hand is hands.py's"""
from drawn import *

def smooth(x,a,b):x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)
class Line:
    """the middle of the arm, bent softly. An arm that hangs by the hip and looks too short comes a little towards us: then the elbow goes out less than the bones would want"""
    def __init__(s,a,e,h,rest=.8,soft=.62,drop=1):
        d=math.dist(a,h) or .1;down=(h[1]-a[1])/d;hang=smooth(down,.72,.95)*drop;k=1-rest*hang;a=(a[0]+(h[0]-a[0])*.55*hang*(h[0]<a[0]),a[1]+2.2*hang);d=math.dist(a,h) or .1          # it hangs from under the shoulder
        u=((h[0]-a[0])/d,(h[1]-a[1])/d);t=(e[0]-a[0])*u[0]+(e[1]-a[1])*u[1];f=(a[0]+u[0]*t,a[1]+u[1]*t)          # f: beside the elbow, on the straight line
        s.e=e=(f[0]+(e[0]-f[0])*k,f[1]+(e[1]-f[1])*k);P=[]
        r=min(math.dist(a,e),math.dist(e,h))*soft;p,q=between(e,a,r/(math.dist(a,e) or 1)),between(e,h,r/(math.dist(e,h) or 1))          # round the corner from p to q
        P=[between(a,p,i/8) for i in range(8)]+[tuple((1-t)**2*x+2*t*(1-t)*y+t*t*z for x,y,z in zip(p,e,q)) for t in(i/16 for i in range(17))]+[between(q,h,i/8) for i in range(1,9)]
        s.P=np.array(P);s.D=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(s.P,axis=0).T))]);s.len=s.D[-1]
        a1,a2=(math.atan2(y1-y0,x1-x0) for (x0,y0),(x1,y1) in((a,e),(e,h)));s.turn=(math.degrees(a2-a1)+180)%360-180;s.mid=s.D[16]          # turn: above 0 the hand goes to the right of the upper arm, seen along it
    def at(s,X,Y):
        """for every pixel: how far along the line, and how far beside it (below 0: the left edge of an arm that hangs down)"""
        if s.memo is not None and s.memo[0]==X.shape:return s.memo[1]
        x0,y0=np.maximum(0,s.P.min(0)-14).astype(int);x1,y1=np.maximum(0,s.P.max(0)+15).astype(int);T_=np.zeros(X.shape);N_=np.full(X.shape,99.);b=np.s_[y0:y1,x0:x1]          # only round the limb: it is quicker
        if X[b].size:T_[b],N_[b]=s.near(X[b],Y[b])
        s.memo=(X.shape,(T_,N_));return T_,N_
    memo=None
    def near(s,X,Y):
        best=np.full(X.shape,1e9);T=np.zeros(X.shape);N=np.zeros(X.shape);x,y=X+.5,Y+.5;n=len(s.P)-1
        for i in range(n):
            (x0,y0),(x1,y1)=s.P[i],s.P[i+1];l=s.D[i+1]-s.D[i]
            if l<1e-6:continue
            ux,uy=(x1-x0)/l,(y1-y0)/l;t=(x-x0)*ux+(y-y0)*uy;v=np.clip(t,-99 if i==0 else 0,99+l if i==n-1 else l);d=np.hypot(x-x0-ux*v,y-y0-uy*v);k=d<best-1e-6;best[k]=d[k];T[k]=(s.D[i]+v)[k];N[k]=((x-x0)*uy-(y-y0)*ux)[k]
        return T,np.where(N<0,-best,best)
def tidy(m):
    """no single pixel sticks out and none is missing"""
    for _ in range(2):n=sum(shift(m,i,j).astype(int) for i,j in((1,0),(-1,0),(0,1),(0,-1)));m=(m&(n>1))|(n==4)
    return m
def put(pen,m,cols,lv):
    pen.c.a[grow(m)&~m]=K+(255,)
    for i,q in enumerate(cols):pen.c.a[m&(lv==i)]=hexa(q)+(255,)
def stripes(u,S):
    """which stripe: S is ((colour, where it ends 0 to 1), …) from the left edge to the right edge"""
    lv=np.zeros(u.shape,int)
    for i,(_,to) in enumerate(S[:-1]):lv[(u+1)/2>to]=i+1
    return lv
def sleeve(pen,L,to,r,S,dark_,from_=0):
    """a full sleeve from from_ to `to` along the line, half so wide as r; S its stripes, dark_ the same colours in the shade. The stripes run on through the elbow"""
    T,N=L.at(pen.X,pen.Y);v=(T-from_)/(to-from_);w=r*np.where(v>.8,1-.2*((v-.8)/.2)**2,1)*np.where(v<.22,1-.22*((.22-v)/.22)**2,1);m=tidy((T>=from_)&(T<=to)&(abs(N)<=w));n=len(S);lv=stripes(N/r,S)
    bend=abs(L.turn);inner=N*(1 if L.turn<0 else -1)          # the inside of the bend: a small shadow, deeper the more it bends
    if bend>15:
        deep=1.2+2.2*smooth(bend,20,100);sh=(inner>r-deep)&(abs(T-L.mid)<deep*1.5+.5);lv[sh]+=n
    lv[(T>to-1)&(lv<n)&(N>-r*.3)]+=n          # it turns under above the cuff
    put(pen,m,[c for c,_ in S]+list(dark_),lv);return m
def cuff(pen,L,near,long,r,S,dark_):
    """something firm just above the wrist, as long in every pose"""
    T,N=L.at(pen.X,pen.Y);q=L.len-T;m=tidy((q>=near)&(q<=near+long)&(abs(N)<=r));lv=stripes(N/r,S);lv[(q>near+long-1)&(lv<len(S))]+=len(S);put(pen,m,[c for c,_ in S]+list(dark_),lv);return m
# ---- legs. On the painted knight the near leg is turned out: it goes from the hip a little outwards, the shin comes down straight, and the boot looks at us, short; the far one goes on being seen from
# the side, a pixel higher. How far the near leg is turned out (Pose.out, 0 to 1) comes from the pose: most when he stands on it, not at all when he runs or is in the air
def boots(who):
    """his and her boots as painted: near one from the front, far one from the side; with where the ankle is in the picture. Hers have a broad top"""
    a=np.asarray(Image.open(f'idle/{who}.png').convert('RGBA'));t,b=(84,96) if who=='man' else (81,95);x,u=(23,46) if who=='man' else (20,45);n=a[t:b,x:x+13].copy();f=a[84 if who=='man' else 81:95,u:u+17].copy()
    for z in(n,f):z[z[...,3]<128]=0;z[z[...,2]>z[...,0]]=0          # and without the sword and the cape
    if who=='man':f[0,9:]=0
    else:f[0,12:]=0;n[0,12:]=0
    return (n,5 if who=='man' else 6),(f,5 if who=='man' else 6)
BOOTS={}
def stamp(c,z,x,sole,tones):
    """z: the boot, x: where its left edge comes, sole: the row of the line below it; in the nearest of the tones that his legs have in every move"""
    T=np.array([v[:3] for v in tones],int);h,w=z.shape[:2]
    for j in range(h):
        y=sole-h+1+j
        for i in range(w):
            if z[j,i,3] and 0<=y<c.h and 0<=x+i<c.w:
                q=z[j,i,:3].astype(int);c.a[y,x+i]=(K if q.max()<34 else tuple(T[abs(T-q).sum(1).argmin()]))+(255,)
def leg(c,hip,ank,sole,far,out,who,tr,bt):
    """a leg on the ground. tr: trousers, bt: boots: shade, middle, light. out over .52: the boot from the front, else half turned"""
    if who not in BOOTS:BOOTS[who]=boots(who)
    from hands import Pen
    front=not far and out>.52;pen=Pen(c);x=ank[0];z,at=BOOTS[who][far];x0=round(x)-at;top=sole-(len(z)-1)
    o_=(2 if far else 1) if who=='man' else (1 if far else 0);on=np.nonzero(z[o_,:,3])[0];on=on[z[o_,on,:3].max(-1)>34];cx=x0+(on[0]+on[-1]+1)/2;half=(on[-1]-on[0]+1)/2          # the opening of the boot: the leg goes into its middle
    lo=(cx+(.3 if far else .6),top+1.5);hip=(hip[0]+(1.6 if far else 2.6),hip[1]);mid=((hip[0]+lo[0])/2+(.3 if far else .8),(hip[1]+lo[1])/2+1);L=Line(hip,mid,lo,0);T,N=L.at(pen.X,pen.Y);u=np.clip(T/L.len,0,1)
    r0=4.1 if far else 4.7;r1=min(half-.2,3.6 if far else 4.1);k=.96 if who=='woman' else 1;r=(r0*k+(r1-r0*k)*u);m=tidy((abs(N)<=r)&(pen.Y<top+(1 if who=='man' else -1))&(T>=1.5)&(T<=L.len+1));v=N/r
    lv=np.where(v>.5,0,np.where(v<-.8,0,1));lv[(abs(v+.1)<.27)&(abs(u-.5)<.23)]=2;lv[(pen.Y>=top-1)&(lv==1)&(v>.1)]=0          # light from the upper left; one spot of it on the knee, no line
    c.a[grow(m)&~m]=K+(255,)
    for i,q in enumerate(tr):c.a[m&(lv==i)]=tuple(q[:3])+(255,)
    tones=[tr[0],bt[0],tr[2] if not far else bt[1],bt[1],bt[2]] if who=='man' else [bt[0],bt[1],tr[1],bt[2]]
    if far or front:return stamp(c,z,round(x)-at,sole,tones)
    # half turned: the toe looks out a little to the front
    P=lambda l,q,ln=True:pen.shape([(x+i,sole+j) for i,j in l],[('%02x%02x%02x'%tuple(e[:3])) for e in(bt[0],bt[1],bt[1],bt[2])],line=ln)
    if who=='woman':P(((-3.6,-11),(4.4,-11),(4.4,-6),(-3.6,-6)),1);P(((-4.6,-14.4),(5.4,-14.4),(5,-10.4),(-4.2,-10.4)),1)          # hers are higher, with a broad top
    else:P(((-4,-11),(5,-11),(5,-7),(-4,-7)),1)
    P(((-4.6,0),(-4.4,-6),(4.2,-6),(6,-3.6),(6.2,0)),1)

# ---- what the other outfits are drawn with: a limb in one piece, of which each stuff covers a stretch
def tube(pen,L,t0,t1,r0,r1,ramp,stuff='',far=False,top=0,line=True,at=None,form=None):
    """the limb from t0 to t1 along the line, half so wide as r0 to r1; light from the upper left whatever way it goes, a small shadow inside the bend. top: its upper end is rounded"""
    X,Y=pen.X,pen.Y;T,N=L.at(X,Y);n=t1-t0;v=np.clip((T-t0)/n,0,1);w=r0+(r1-r0)*v+(form(T) if form else 0)
    if top:w=w*np.where(T-t0<top,1-.3*(np.clip(top-T+t0,0,top)/top)**2,1)
    m=tidy((T>=t0)&(T<=t1)&(abs(N)<=w));q=N/w;i=np.clip(np.searchsorted(L.D,np.clip(T,0,L.len-.01),'right')-1,0,len(L.D)-2);d=np.diff(L.P,axis=0);g=np.hypot(*d.T);g[g==0]=1;ux,uy=(d[:,0]/g)[i],(d[:,1]/g)[i]
    l=1.0-.62*q*q+.42*q*(.83*ux-.55*uy)-.2*v;bend=abs(L.turn);inner=N*(1 if L.turn<0 else -1)
    if bend>18:l=l-np.where((inner>w*.35)&(abs(T-L.mid)<2.4+bend/50),.38,0)
    if stuff=='fur':l=l+pen.tufts(at or tuple(L.P[0]))
    return pen.fill(m,pen.light(l),ramp,far,line)
def closer(s,neck,a,b):
    """a bare shoulder is drawn so much nearer to the neck (a) and lower (b) than the joint, as the body leans; the hand stays where the joint wants it"""
    x,y=neck[0]-s[0],neck[1]-s[1];d=math.hypot(x,y) or 1;x,y=x/d,y/d;n=1 if x>=0 else -1;return s[0]+x*a-y*b*n,s[1]+y*a+x*b*n
class Arm:
    """an arm of an outfit. w(q): the place q pixels before the middle of the hand; what is firm at the wrist begins at 3.9 and keeps its length"""
    def __init__(s,c,sh,e,h,far,who,bare=False):          # bare: nothing covers the shoulder, so the arm begins at the joint itself
        s.pen,s.far,s.sh=Pen(c),far,sh;s.L=Line(sh,e,h,drop=0 if bare else 1);s.len=s.L.len;s.k=(.87 if who=='woman' else 1)*(.92 if far and far!='back' else 1)
    def on(s,t0,q1,r0,r1,ramp,stuff='',top=0):return tube(s.pen,s.L,t0,max(t0+1.5,s.len-q1),r0*s.k,r1*s.k,ramp,stuff,s.far,top)
    def skin(s,neck,q1,r0,r1,ramp,r=3.9):
        """a bare shoulder and the arm below it as one shape: from inside the body, on the way to the neck, over a small round shoulder into the arm. The line goes round the outside, along the
        clothes and up to the armpit; on bare skin there is only a shadow"""
        pen=s.pen;c=pen.c;X,Y=pen.X+.5,pen.Y+.5;x,y=s.sh;old=c.a.copy();T,N=s.L.at(pen.X,pen.Y);to=s.len-q1;v=np.clip(T/to,0,1);r=r*(.9 if s.far is True or s.far==1 else 1);wide=(r0+(r1-r0)*v)*s.k+.35*np.exp(-((T-3)/3)**2)
        i=(x+(neck[0]-x)*.5,y+(neck[1]-y)*.5);dx,dy=i[0]-x,i[1]-y;u=np.clip(((X-x)*dx+(Y-y)*dy)/(dx*dx+dy*dy),0,1);way=np.hypot(X-x-dx*u,Y-y-dy*u)<=r-.8*u          # on the way to the neck
        rgb=old[...,:3].astype(int);bare=np.zeros(way.shape,bool)
        for q in ramp:
            for f in(1,.88):bare|=abs(rgb-np.array([int(z*f) for z in hexa(q)])).sum(-1)<6
        bare&=old[...,3]>0;cloth=(old[...,3]>0)&~bare&~dark(old);arm=(T>=0)&(T<=to)&(abs(N)<=wide);ball=np.hypot(X-x,Y-y)<=r;m=tidy(arm|ball|(way&(bare|(dark(old)&grow(bare)&~grow(cloth)))))
        l=1.04-.034*((X-x+1.5)**2+(Y-y+1.6)**2);L=s.L;n=np.clip(np.searchsorted(L.D,np.clip(T,0,L.len-.01),'right')-1,0,len(L.D)-2);d=np.diff(L.P,axis=0);g=np.hypot(*d.T);g[g==0]=1;ux,uy=(d[:,0]/g)[n],(d[:,1]/g)[n]
        q=N/wide;b=1.0-.62*q*q+.42*q*(.83*ux-.55*uy)-.2*v;turn=abs(L.turn);b=b-np.where((turn>18)&(N*(1 if L.turn<0 else -1)>wide*.35)&(abs(T-L.mid)<2.4+turn/50),.38,0);w=smooth_((T-1)/5);l=np.maximum(l,.3)*(1-w)+b*w
        away=1 if (neck[0]-x)*L.P[3][1]-(neck[0]-x)*L.P[0][1]>=0 else -1;near=(N*away>wide*.45)&(T>2.5)&(T<8);l=l-np.where(near,.3,0)          # below the shoulder, towards the armpit
        edge=grow(m)&~m;pen.fill(m,pen.light(l),ramp,s.far);soft=edge&bare&(T<5.5)&(np.hypot(X-x,Y-y)<11);c.a[soft]=tuple(int(z*(.88 if s.far and s.far!='back' else 1)) for z in hexa(ramp[1]))+(255,)
        keep=edge&(old[...,3]>0)&~soft&(T<=0)&~ball&bare;c.a[keep]=old[keep];return m
    def cuff(s,q0,long,r0,r1,ramp,stuff='',line=True):return tube(s.pen,s.L,max(0,s.len-q0-long),s.len-q0,r0*s.k,r1*s.k,ramp,stuff,s.far,0,line)
    def ring(s,q,col,m,t=None,long=1):
        """a thin line round it, q before the hand or t from the shoulder"""
        T,N=s.L.at(s.pen.X,s.pen.Y);t=s.len-q if t is None else t;s.pen.c.a[m&(abs(T-t)<=long/2)&~dark(s.pen.c.a)]=tuple(int(v*(.88 if s.far and s.far!='back' else 1)) for v in hexa(col))+(255,)
    def at(s,n,q):
        """the point n beside the line (above 0: to the right of a hanging arm), q before the hand"""
        t=max(0,min(s.len-.01,s.len-q));i=min(len(s.L.D)-2,int(np.searchsorted(s.L.D,t,'right'))-1);(x0,y0),(x1,y1)=s.L.P[i],s.L.P[i+1];d=s.L.D[i+1]-s.L.D[i] or 1;ux,uy=(x1-x0)/d,(y1-y0)/d;t-=s.L.D[i];n*=s.k;return x0+ux*t+uy*n,y0+uy*t-ux*n
    def way(s,q):a,b=s.at(0,q+1),s.at(0,q-1);d=math.dist(a,b) or 1;return (b[0]-a[0])/d,(b[1]-a[1])/d
FRONT=('.0122110.','012233210','012333210','011222110');HALF=('0111222110','01112233210','01112233210','00111222110');SIDE=('0111122210','011111222321','011111222321','000111111110')
# from behind: the heel looks at us, the toe looks out a little; lifted, one sees the sole
BACK={-1:('...1222110.','.1122221110','11222221110','01111111000'),1:('.1222110...','.1222221100','.12222211110','.00111111000')}
LIFT={-1:('...1222110.','.1122221110','.0111111100','.0000000000','..00000000.'),1:('.1222211100','.1222221110','.0111111100','.0000000000','..00000000.')}
def smooth_(x):x=np.clip(x,0,1);return x*x*(3-2*x)
class Leg:
    """a leg of an outfit, in one piece from the hip into the boot. Heights h are pixels above the sole. As on the knight: who stands has the near leg turned out, in a boot that looks at us"""
    def __init__(s,c,now,hip,ank,turn,far,r=(4.6,4.2),fr=(4.2,3.6)):
        s.pen,s.c,s.far,s.turn=Pen(c),c,far,turn;w=now.who=='woman';kn,a=knee(hip,ank);now.knees[far]=(hip,kn);s.k=.94 if w else 1;s.r=fr if far else r
        s.stand=now.out>.27 and ank[1]+5.6>c.foot-3 and abs(turn)<4 and (not far or abs(hip[0]-ank[0])<11)
        s.side=getattr(now,'side',0)          # from behind: -1 his left leg, 1 his right one
        if s.side:s.behind(hip,ank)
        elif s.stand:
            s.sole=round(ank[1]+5.6);s.x0=round(ank[0])-4;s.Z=SIDE if far else FRONT if now.out>.52 else HALF;x=s.x0+(3.6 if far else 4.2 if now.out>.52 else 4);s.low=4;s.ank=(ank[0],s.sole-5.6)
            H=(hip[0]+(-2.8 if far else 3),hip[1]);y=s.sole-14.5-max(0,(s.sole-32-H[1])*.4);u=(y-H[1])/(s.sole-4-H[1]);s.L=Line(H,(H[0]+(x-H[0])*u+(1.5 if far else 1.3),y),(x,s.sole-4),0,.45,0);s.t0=0          # (drop 0: a leg begins at the hip, only an arm hangs from beside it) both thighs come from the middle, the knee is bent a little to the front
        else:hip=(hip[0]+(-1.4 if far else 2.4),hip[1]);kn,a=knee(hip,ank);s.L=Line(hip,kn,a,0,.5,0);s.low=5.6;s.ank=a;s.t0=0
        s.len=s.L.len;s.shoe=None;K_=s.L.mid;s.form=lambda T:s.k*(.75*np.clip(1-T/(K_*.8),0,1)-.55*np.exp(-((T-K_)/2.6)**2)+.4*np.exp(-((T-K_-6)/3)**2)-.35*smooth_((T-s.len+6)/6))          # full thigh, narrow knee, calf, ankle
    def behind(s,hip,ank):
        d=s.side;up=s.c.foot-1-(ank[1]+5.6);s.stand=True;s.sole=round(ank[1]+5.6);s.Z=(LIFT if up>4 else BACK)[d];s.r=(5.2,4.1);s.x0=round(ank[0])-6;x=s.x0+(6 if d<0 else 5.5);s.low=4;s.ank=(x,s.sole-5.6)
        y=min(hip[1],s.sole-15);u=.52;s.L=Line((hip[0],y),(hip[0]+(x-hip[0])*u+d*.9,y+(s.sole-4-y)*u),(x,s.sole-4),0,.5,0);s.t0=0          # the knee a little out
    def T(s,h):return s.len-(h-s.low)
    def wide(s,h):u=max(0,min(1,s.T(h)/s.len));return (s.r[0]+(s.r[1]-s.r[0])*u)*s.k
    def cloth(s,ramp,to=4,stuff='',more=0,up=0):
        """from the hip down to the height `to`; up: so far into the hips, when both are one cloth"""
        (x0,y0),(x1,y1)=s.L.P[0],s.L.P[4];up*=max(0,1-2.2*max(0,(x1-x0)/(math.hypot(x1-x0,y1-y0) or 1))) if not s.side else 1          # a thigh that goes forward does not stick out behind the belt
        return tube(s.pen,s.L,s.t0-up,s.T(to),s.wide(99)+more,s.wide(to)+more,ramp,stuff,s.far,3,form=s.form)
    def shaft(s,h,ramp,more=(.2,.2),to=None,stuff=''):
        """what covers the shin from the height h down, into the shoe without a line when it goes so far"""
        old=s.c.a.copy();turned=s.stand and not s.far and not s.side and to is None;m=tube(s.pen,s.L,s.T(h),s.len+(1 if to is None else 0)-(0 if to is None else to-s.low),s.wide(h)+more[0],s.wide(4)+more[1]-(.8 if turned else 0),ramp,stuff,s.far,form=s.form)
        if to is None and s.shoe is not None:j=s.shoe&dark(s.c.a)&~dark(old);s.c.a[j]=old[j]
        if turned:Y=s.pen.Y;j=m&(Y==s.sole-5)&~s.shoe;s.c.a[j]=hexa(ramp[0])+(255,)          # the fold where the boot bends
        return m
    def foot(s,ramp,front=8.4,back=-4.8):
        if not s.stand:s.shoe=boot(s.pen,s.ank,s.turn,ramp,s.far,front,back);return s.shoe
        m=np.zeros((s.c.h,s.c.w),bool);lv=np.zeros(m.shape,int)
        for j,r in enumerate(s.Z):
            for i,q in enumerate(r):
                if q=='.':continue
                y,x=s.sole-4+j,s.x0+i
                if 0<=y<s.c.h and 0<=x<s.c.w:m[y,x]=True;lv[y,x]=int(q)
        s.shoe=s.pen.fill(m,lv,ramp,s.far);return m
    def rows(s,a,b,ramp,lv,m=None):
        """of the shoe the rows from a to b above the ground"""
        y=5.6;P=foot_box(s.ank,s.turn,[(-7,y-b-.02),(12,y-b-.02),(12,y-a+(.4 if a==0 else -.1)),(-7,y-a+(.4 if a==0 else -.1))]);m=(s.shoe if m is None else m)&inside(P,s.c.w,s.c.h);s.pen.fill(m,lv if isinstance(lv,np.ndarray) else np.full(m.shape,lv),ramp,s.far,line=False);return m
    def ring(s,h,col,m,long=1):
        T,N=s.L.at(s.pen.X,s.pen.Y);s.c.a[m&(abs(T-s.T(h))<=long/2)&~dark(s.c.a)]=tuple(int(v*(.88 if s.far and s.far!='back' else 1)) for v in hexa(col))+(255,)
    def at(s,n,h):
        """the point n before (above 0) or behind the middle of the leg, at the height h"""
        t=max(0,min(s.len-.01,s.T(h)));i=min(len(s.L.D)-2,int(np.searchsorted(s.L.D,t,'right'))-1);(x0,y0),(x1,y1)=s.L.P[i],s.L.P[i+1];d=s.L.D[i+1]-s.L.D[i] or 1;ux,uy=(x1-x0)/d,(y1-y0)/d;t-=s.L.D[i];return x0+ux*t+uy*n,y0+uy*t-ux*n
    def way(s,h):a,b=s.at(0,h+1),s.at(0,h-1);d=math.dist(a,b) or 1;return (b[0]-a[0])/d,(b[1]-a[1])/d
def foot_box(ank,turn,l):return [tuple(a+b for a,b in zip(ank,spin(x,y,turn))) for x,y in l]
def knight(im,hip,ank,turn,tone,floor,her):
    """the legs of the knight in the moves: as wide as when he stands, in his short boots or hers with the broad top"""
    from types import SimpleNamespace as NS
    c=Canvas(im.width,im.height,floor);c.a=np.array(im);f=lambda r:[('%02x%02x%02x'%tuple(v[:3])) for v in(r[0],r[1],r[2],r[2])];tr,bt=map(f,tone);l=Leg(c,NS(out=0,who='woman' if her else 'man',knees={}),hip,ank,turn,0,(4.7,4.1),(4.7,4.1))
    tr=(tr[0],tr[1],tr[1],tr[2]);l.cloth(tr,11 if not her else 13);l.foot(bt,7.8,-4.8);l.rows(0,1,bt,0);b=(bt[0],bt[1],bt[1],bt[2])
    if her:l.shaft(12,b);l.shaft(14.2,b,(.9,.7),10.4)
    else:l.shaft(10.6,b,(.5,.3),6.6)
    im.paste(Image.fromarray(c.a),(0,0))
def behind(c,o,who,d,hip,ank):
    """a leg of an outfit seen from behind: d -1 his left one, 1 his right one"""
    from back_wear import NOW
    old=o.now;o.now=NOW(who);o.now.side,o.now.out=d,1;o.leg(c,hip,ank,0,0);o.now=old
