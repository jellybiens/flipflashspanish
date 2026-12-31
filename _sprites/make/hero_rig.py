"""the one rig of every hero: where the joints are, how a pose becomes a picture, and how poses follow each other. It knows nothing of clothes: an outfit
(outfit_knight.py, outfit_pirate.py) brings the parts, the arm, the leg, the hand and what is held. The poses are in hero_moves.py.

A pose is a dictionary; what it does not say is as in REST. Pixels, y down, degrees clockwise.
  x, y     the hips from where they are at rest           b    the body turned about the hips          h    the head turned about the neck, on top of b
  nl, fl   near and far foot: x from the middle, how high, turn of the foot (heel up is more)
  arm, farm  near and far hand, from their shoulder        na, fa   the same from the middle of the feet on the ground     ne, fl_e  where the elbows are
  bend, fbend  which way the elbow goes: 0 as it falls, 1 and -1 the two sides      front   1: near hand before the arm, 2: far arm before the body
  hold     what the near hand has: sword, pistol, bottle, cracker, hat; v its angle, vk how much of its length is seen; fhold, fv: the far hand
  shield   (x, y, turn, flat) of its middle from the far hand; block 1: every outfit shows its shield, not only who always carries one
  out      how far the near leg is turned out, 0 to 1; what is not said comes from the pose (Pose.turnout)
  spent    it has been fired: there is no bolt on it
  belt     what is shot with is in the belt      hat, hup   0: no hat; hup: so high above the head       face   shut, glad, smile, o, ouch, grit
  fe, ta, co, co2   feathers, hair or kerchief, near and far tail of the coat or the cape: they come after        lift, roll, flip (1 all of him, head only that), trail, fx, rim, low
"""
from rig import *
W,H,OX,FOOT=208,168,92,142                # the picture; where the middle of the feet is; the row below the soles
RIM=14                                    # from the middle of the feet to the far edge of a hole, on which one hangs
HIPX,HIPY=1,-32                           # the hips at rest, from the middle of the feet and the row below the soles
REST=dict(b=0,x=0,y=0,h=0,nl=(-12,0,0),fl=(12,0,0),arm=(-5.5,22),farm=(4.5,22),bend=0,fbend=0,hold=None,v=22,vk=1,belt=1,fe=0,ta=0,co=0,co2=0,face='',hat=1,roll=0,lift=0,trail=0,hup=None,fx=None,front=0,fhold=None,flip=0,fv=0,na=None,fa=None,ne=None,fl_e=None,rim='',low=10,shield=None,block=0,spent=0,out=None)
MAYBE=('hold','fx','fhold','na','fa','ne','fl_e','shield')
def elbow(s,h,bend,A1=12,A2=11.5):
    x,y=h[0]-s[0],h[1]-s[1];d=math.hypot(x,y) or .1
    if d>A1+A2-.3:k=(A1+A2-.3)/d;h=(s[0]+x*k,s[1]+y*k);x,y=h[0]-s[0],h[1]-s[1];d=A1+A2-.3
    a=max(-1,min(1,(A1*A1+d*d-A2*A2)/(2*A1*d)));e=A1*a;k=A1*math.sqrt(max(0,1-a*a));p=(s[0]+x/d*e-y/d*k,s[1]+y/d*e+x/d*k);q=(s[0]+x/d*e+y/d*k,s[1]+y/d*e-x/d*k)
    if bend:return (p if bend>0 else q),h
    return (max(p,q,key=lambda v:v[1]*1.2-v[0]),h)          # as a rule down and back
def beats(o,M):
    """what glows is alive: the poses with it get a beat, 0 to 1, which comes round with the move. Only for an outfit that has one"""
    if not hasattr(o,'beat'):return M
    def f(l):
        n=next((n for n in(5,4,3,2) if len(l)%n==0),4);return [(dict(q,beat=i%n/n) if q.get('hold')=='sword' or q.get('block') or 'pistol' in(q.get('hold'),q.get('fhold')) else q,ms) for i,(q,ms) in enumerate(l)]
    return {k:dict(m,f=f(m['f'])) for k,m in M.items()}
def arc(c,path,L=38,cols=('ffffff','c8d6ea')):
    """the white trail of the blade"""
    n=len(path)-1;Q=[]
    for i,(h,v,k) in enumerate(path):
        w=13*(i/n)**.8;u=(math.cos(math.radians(v))*k,math.sin(math.radians(v))*k);Q.append([((h[0]+u[0]*l)*S,(h[1]+u[1]*l)*S) for l in(L,L-w/2,L-w)])
    def fn(D,k):
        for a,b in zip(Q,Q[1:]):D.polygon([a[0],b[0],b[1],a[1]],fill=k(cols[0]));D.polygon([a[1],b[1],b[2],a[2]],fill=k(cols[1]))
    c.draw(fn,line=False)
def stars(c,at,f,far=None):
    for n in range(3):
        t=math.tau*(n/3+f/12);x,y=round(at[0]+16*math.cos(t)),round(at[1]+4*math.sin(t));b=1 if math.sin(t)<-.3 else 2
        for i,j,q in [(0,0,'fff0a0')]+[(i*k,j*k,'fad268') for k in range(1,b+1) for i,j in((1,0),(-1,0),(0,1),(0,-1))]:
            if 0<=y+j<c.h and 0<=x+i<c.w:c.a[y+j,x+i]=hexa(q)+(255,)
class Pose:
    """where everything is in one picture"""
    def __init__(s,o,who,q):
        J=s.J=o.joints(who);s.o,s.who=o,who;q=s.q={**REST,**{k:v for k,v in q.items() if v is not None or k in MAYBE}}
        s.r=q['b'];s.hip=(OX+HIPX+q['x'],FOOT+HIPY+q['y']);s.neck=s.at(*J['neck']);s.he=s.r+q['h']
        up=lambda p,a:(p[0],p[1]-3.5*max(0,min(1,-a[1]/18)))
        s.ns,s.fs=up(s.at(*J['near']),q['arm']),up(s.at(*J['far']),q['farm']);k=J.get('reach',1)
        s.nh=(s.ns[0]+q['arm'][0]*k,s.ns[1]+q['arm'][1]*k);s.fh=(s.fs[0]+q['farm'][0]*k,s.fs[1]+q['farm'][1]*k)
        if q['na']:s.nh=(OX+q['na'][0],FOOT+q['na'][1])
        if q['fa']:s.fh=(OX+q['fa'][0],FOOT+q['fa'][1])
        s.out=s.turnout() if q['out'] is None else q['out']
        s.ne,s.fe=((OX+v[0],FOOT+v[1]) if v else None for v in(q['ne'],q['fl_e']))
    def at(s,x,y):          # a point of the body, as it lies in the standing picture
        v=spin(x-s.J['hip'][0],y-s.J['hip'][1],s.r);return s.hip[0]+v[0],s.hip[1]+v[1]
    def on(s,x,y):          # a point of the head
        v=spin(x-s.J['neck'][0],y-s.J['neck'][1],s.he);return s.neck[0]+v[0],s.neck[1]+v[1]
    def turnout(s):
        """who stands on the near leg has it turned out; the more he leans, sinks or lifts the foot the less"""
        q=s.q;x,up,t=q['nl']
        if q['rim'] or q['roll']:return 0
        z=lambda v,a:max(0,1-abs(v)/a);return .95*z(up,3)*z(t,16)*min(1,1.25*z(q['b'],22))*min(1,1.5*z(q['y'],16))
    def foot(s,l,far=0):
        x,hh,t=l;hh=max(hh,far);low=max(spin(u+1,v+5.6,t)[1] for u,v in((-4.8,0),(7.8,0),(-4.8,-5)));return (OX+x,FOOT-1-low-hh),t
    def elbow(s,sh,h,bend,at):return (at,h) if at else elbow(sh,h,bend,*s.J['arm'])
def picture(o,P,who,q):
    """o: the outfit; P: its parts"""
    p=Pose(o,who,q);p.P=P;q=p.q;c=Canvas(W,H,FOOT);w=q['hold']
    def sunk(flag,fn):       # what is in the hole is hidden behind its far edge, and below
        nonlocal c
        if flag not in q['rim']:return fn()
        old=c;c=Canvas(W,H,FOOT);fn();c.a[FOOT-1:,OX+RIM:]=0;c.a[FOOT+q['low']:]=0;old.over(c.a);c=old
    def part(n,deg,pin,to):
        if q['flip']=='head' and n.split('-')[0] in('head','bare','hat','feather','tail','mane'):       # he looks behind him: the head the other way round
            z=Part(P[n].a[:,::-1]) if hasattr(P[n],'a') else None;return c.turn(z,deg,(P[n].a.shape[1]-pin[0],pin[1]),(2*(p.neck[0])-to[0],to[1]))
        c.turn(P[n],deg,pin,to)
    e,h=p.elbow(p.ns,p.nh,q['bend'],p.ne);fe,fh=p.elbow(p.fs,p.fh,q['fbend'],p.fe);p.h,p.f=h,fh;p.nj,p.fj=(e,h),(fe,fh)          # where hand and elbow are, for the hands
    def held(k,at,v,far):
        if k=='sword':o.sword(c,at,v,q['vk'])
        elif k=='pistol':o.ranged(c,at,v,P,not q['spent'])
        elif k=='bottle':bottle(c,at,v)
        elif k=='cracker':cracker(c,(at[0]+3,at[1]-3))
        elif k=='hat':part('hat',v,p.J['hat'],(at[0]+(0 if far else 1),at[1]-3))
    def far():o.arm(c,p.fs,fe,fh,1);held(q['fhold'],fh,q['fv'],1);o.hand(c,fh,1)
    sunk('b',lambda:o.behind(c,part,p))
    if not q['front']&2:sunk('a',far)
    fa_,ft=p.foot(q['fl'],0 if q['rim'] else 1);sunk('f',lambda:o.leg(c,p.at(*p.J['fleg']),fa_,ft,1));na_,nt=p.foot(q['nl']);sunk('n',lambda:o.leg(c,p.at(*p.J['nleg']),na_,nt,0))
    o.trunk(part,p,sunk)
    if q['front']&2:far()
    if o.has_shield(q):
        x,y,t,flat=q['shield'] or o.SHIELD_AT;s=Canvas(W,H,FOOT);o.shield(s,P,(fh[0]+x,fh[1]+y),t,flat);c.over(s.a)
    near=lambda cv:(o.arm(cv,p.ns,e,h,0))
    toward=w=='sword' and o.TOWARD and q['vk']<.8 and h[0]<p.ns[0]+14        # the blade points at us: it is nearer than the hand
    import hands
    def front():
        if w=='sword' and hasattr(o,'grip'):o.grip(c,p.ns,e,h,q['v'],q['vk'])
        elif w=='sword':hands.wield(o,c,lambda:near(c),h,q,toward)
        elif q['front']&1:held(w,h,q['v'],0);near(c);o.hand(c,h,0)
        elif toward:near(c);o.hand(c,h,0);held(w,h,q['v'],0)
        elif o.HILT_FIRST and w=='sword':held(w,h,q['v'],0);near(c);o.hand(c,h,0)
        else:near(c);held(w,h,q['v'],0);o.hand(c,h,0)
    if 'a' in q['rim'] and not w:sunk('a',front)
    else:front()
    if q['roll']:k=Part(c.a);b=Canvas(W,H,FOOT);b.turn(k,q['roll'],p.hip,p.hip);c=b
    c.clean(ground=not q['rim'])
    if q['rim']:c.a[FOOT+q['low']:]=0
    if not hasattr(o,'beat'):          # no pin holes: one or two empty pixels with him all round (what glows has gaps of its own)
        hole=c.a[...,3]==0;count=lambda m:sum(shift(m,i,j).astype(int) for i,j in((1,0),(-1,0),(0,1),(0,-1)));n=count(hole);one=hole&(n==1);c.a[hole&(n==0)|one&(count(one)==1)]=K+(255,)
    if q['trail']:
        f=q['_from'];path=[];n0,h0=p.J['near'],p.J['hip'];k=p.J.get('reach',1)
        for i in range(25):
            u=i/24;b=f.get('b',0)+(p.r-f.get('b',0))*u;z={k:mix(f.get(k,REST[k]),q[k],u) for k in('x','y','arm','v','vk')};v=spin(n0[0]-h0[0],n0[1]-h0[1],b);path.append(((OX+HIPX+z['x']+v[0]+z['arm'][0]*k,FOOT+HIPY+z['y']+v[1]+z['arm'][1]*k),z['v'],z['vk']))
        t=Canvas(W,H,FOOT);arc(t,path,o.BLADE,**(dict(cols=o.trail()) if hasattr(o,'trail') else {}));m=t.a[...,3]>0;k=Canvas(W,H,FOOT);old=c;c=k;front();c=old;m&=~(k.a[...,3]>0);c.a[m]=t.a[m]
    if hasattr(o,'light'):o.light(c)
    fx=q['fx']
    if fx:
        if fx[0]=='stars':stars(c,(p.neck[0]-6,p.neck[1]-33),fx[1])
        if fx[0]=='spark':spark(c,(OX+fx[1][0],FOOT+fx[1][1]),fx[2])
        if fx[0]=='wind':wind(c,fx[1])
        if fx[0]=='bang':bang(c,p.neck[0]-4,int(p.neck[1]-54+fx[1]*.6))
        if fx[0]=='flash':c.flash()
        if fx[0]=='soot':c.soot()
    if q['lift']:
        z=np.zeros_like(c.a);n=round(q['lift']);z[:H-n]=c.a[n:];c.a=z
    if q['flip'] and q['flip']!='head':z=np.zeros_like(c.a);z[:]=c.a[:,::-1];z=np.roll(z,2*OX-W+1,1);c.a=z
    dx=round(q['lift']);return c.image(),[round(v) for v in(h[0]-OX,h[1]-FOOT-dx,fh[0]-OX,fh[1]-FOOT-dx,q['v'])]
# ---- things that everybody holds alike
def spark(c,at,late):
    """where something hits a shield"""
    for n in range(7):
        t=math.radians(-100+n*33)
        for r in(range(5,10) if late else range(0,7)):
            x,y=int(at[0]+r*math.cos(t)),int(at[1]+r*math.sin(t))
            if 0<=x<c.w and 0<=y<c.h:c.a[y,x]=hexa('e27a22' if r==(9 if late else 6) else 'ffd65a' if r>2 else 'fffae1')+(255,)
def wind(c,n):
    """behind who dashes, in the blue of the game"""
    on=c.a[...,3]>0
    for y,b,g in((-64,.75,0),(-56,1,6),(-47,.6,0),(-39,.9,8),(-30,.7,2),(-21,1,5),(-13,.55,0)):
        y+=FOOT;xs=np.nonzero(on[y-1:y+3].any(0))[0];x0=(xs[0] if len(xs) else OX)-3-g
        for x in range(max(0,int(x0-n*b)),x0):c.a[y,x]=(226,240,255,255) if x>x0-n*b*.5 else (120,180,255,255)
def bang(c,x,top):
    """! over the head"""
    C={'w':'ffffff','r':'cf342c','d':'9d2a22','#':'060102'}
    for y,row in enumerate(('..####..','.#rrrr#.','#rrrrdd#','#rrrrdd#','#rrrrdd#','#rrrrdd#','.#rrrd#.','.#rrdd#.','..#rd#..','..#rd#..','...##...','..####..','.#rrdd#.','.#rrdd#.','..####..')):
        for i,q in enumerate(row):
            if q!='.':c.a[max(0,top+y),int(x)+i]=hexa(C[q])+(255,)
GOLD=('965c22','fad268','f3e4c4')
def bottle(c,h,v,at=-1):
    ux,uy=math.cos(math.radians(v)),math.sin(math.radians(v));nx,ny=-uy,ux;P=lambda s,w:((h[0]+ux*(s-at)+nx*w)*S,(h[1]+uy*(s-at)+ny*w)*S)
    def fn(D,k):
        D.polygon([P(-4,-1.7),P(2,-1.7),P(5,-4),P(15,-4),P(15,4),P(5,4),P(2,1.7),P(-4,1.7)],fill=k('2c6a3a'));D.polygon([P(-4,-1.7),P(2,-1.7),P(5,-4),P(15,-4),P(15,-1.6),P(5,-1.6),P(2,-.4),P(-4,-.4)],fill=k('4c9a52'))
        D.polygon([P(8.6,-3),P(12.4,-3),P(12.4,3),P(8.6,3)],fill=k('f3e4c4'));D.polygon([P(9.8,-1),P(11.2,-1),P(11.2,1.2),P(9.8,1.2)],fill=k('841220'));D.polygon([P(-6,-1.7),P(-3.6,-1.7),P(-3.6,1.7),P(-6,1.7)],fill=k('965c22'))
    c.draw(fn)
def cracker(c,h):
    def fn(D,k):
        D.rounded_rectangle([(h[0]-4)*S,(h[1]-4)*S,(h[0]+4.2)*S,(h[1]+4.2)*S],S*2,fill=k('d8a05a'));D.rectangle([(h[0]-3)*S,(h[1]-3)*S,(h[0]+3)*S,(h[1]-.5)*S],fill=k('f0c888'))
        for x,y in((-2,-1),(1.4,-1),(-2,2),(1.4,2)):D.rectangle([(h[0]+x)*S,(h[1]+y)*S,(h[0]+x+1)*S,(h[1]+y+1)*S],fill=k('965c22'))
    c.draw(fn)
