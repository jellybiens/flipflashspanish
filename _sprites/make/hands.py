"""the hands of both heroes. A hand is never drawn by itself and put on a weapon: wrist, fist, handle, pommel and guard are one drawing, as on the standing knight. What makes it grip is
the shape (flat against the cuff, straight behind, cut off along the guard), what lies in front (the guard) and the shadows: of the guard on the hand, of the cuff, and under the curled
fingers. No lines between fingers. The light always comes from the upper left, however the hand turns. Pixels and angles are rounded, so that the hand does not flicker"""
from drawn import *
# half the length along the handle, half the height across it, half the width of the wrist
SIZE=dict(man=(3.6,4.0,3.8),woman=(3.2,3.4,3.2))
BARE=dict(light='f0cda1',mid='c99a73',cool='b98a78',cuff='955d31',under='b07f5c')
HERS=dict(BARE,cool='c69a86',cuff='7d4c2d',under='7d4c2d')
def tone(col,k):return '%02x%02x%02x'%tuple(int(v*k) for v in hexa(col))
def unit(a):a=math.radians(a);return math.cos(a),math.sin(a)
def step(a,n=15):return round(a/n)*n
def palm(e,h):
    """the middle of the hand on whole pixels, and which way the forearm goes"""
    return (math.floor(h[0])+.5,math.floor(h[1])+.5),step(math.degrees(math.atan2(h[1]-e[1],h[0]-e[0])))
OPEN=(('..2.2.2..','2.2.2.2..','2.2.2.2..','2222222.2','.22222222','.2222222.','.222222..','..22222..'),
      ('...22.....','...22..22.','...22.222.','..222222..','.222222...','.222222222','.222222222','..222.....'))
def spread(shape,x,y,fa):
    """the open hand with its fingers apart, along the forearm: drawn upright and at 45 degrees, the other ways are quarter turns of these"""
    n=round((fa+90)/45)%8;R=OPEN[n%2];w=max(map(len,R));a=np.rot90(np.array([[q!='.' for q in r.ljust(w,'.')] for r in R]),-(n//2));fx,fy=unit(fa);h_,w_=a.shape;m=np.zeros(shape,bool);x0,y0=round(x+fx-w_/2),round(y+fy-h_/2)
    for j,i in zip(*np.nonzero(a)):
        if 0<=y0+j<shape[0] and 0<=x0+i<shape[1]:m[y0+j,x0+i]=True
    return m
def fist_(pen,e,h,v,who,cols,far=False,front='guard',limit=9):
    """the fist round a handle that goes the way v (None: nothing in it). front: what throws its shadow on it: 'guard', something broad before the hand; 'shaft', only the handle itself;
    None, nothing. limit: how far the hand may reach towards the guard, less when the thing points at us. 'open' for v: the open hand. Gives back its pixels"""
    (x,y),fa=palm(e,h);L,A,B=SIZE[who];fx,fy=unit(fa);px,py=pen.X+.5-x,pen.Y+.5-y;f=px*fx+py*fy;g=-px*fy+py*fx;free=v=='open';empty=v is None or free
    ux,uy=unit(step(v)) if not empty else (-fy,fx);t=px*ux+py*uy;nx,ny=-uy,ux
    if nx*fx+ny*fy<0:nx,ny=-nx,-ny
    s=px*nx+py*ny-.3;R=min(L,limit);m=(t>=-L)&(t<=R)&(abs(s)<=A)&(abs(t)+abs(s)<=L+A-(.7 if front=='shaft' else 1.3))
    if free:m=spread(m.shape,x,y,fa)
    crease=np.zeros(m.shape,bool)
    if v is None:          # nothing in it: a loose fist with the thumb before it; the more the arm hangs, the longer and narrower it is
        hang=max(0,fy)**2;z=-g;to=L+.2+1.3*hang;half=B+.1-np.maximum(0,f-.6)*(.22+.3*hang);m=(f<=to)&(abs(z)<=half)&(abs(z)+f<=B+to-1.2);thumb=(z>B-1)&(z<=B+1)&(f>=-1.3)&(f<=2.1+.5*hang);m|=thumb
        crease=m&(z>B-2.1)&(z<=B-1)&(f>=.1)&(f<=2.7+.5*hang)
    m|=(f>=-3.9)&(f<=(-1 if free else 0))&(abs(g)<=(B-.5 if free else B))&(t<=(99 if empty else R));m&=f>=-3.9
    if not free:
        for _ in range(2):n=sum(shift(m,i,j).astype(int) for i,j in((1,0),(-1,0),(0,1),(0,-1)));m&=n>1          # no single pixel sticks out
    if not m.any():return m
    lv=np.zeros(m.shape,np.uint8);out=~m
    under=m&(shift(out,0,-1)|(shift(out,-1,0)&~shift(out,1,0)&(pen.X+.5>x)))          # below, and on the side away from the light
    if free:under&=f<2.4
    lv[crease]=1
    back=m&shift(out,1,0)&(pen.Y+.5>y-2)&(not free);lv[back]=1;lv[under]=1;lv[m&shift(out,0,-1)&(pen.Y+.5>y)&(f<2.4 if free else True)]=2 if who=='woman' else 1
    if not empty and front=='guard':          # the shadow of the guard goes along it, all the way; under it a softer edge on the side away from the light
        low=s*ny+t*uy>-.5;lv[m&(t>R-2.1)&low&(lv==0)]=1;lv[m&(t>R-1.25)]=3
    elif not empty and front=='shaft':lv[m&(t>R-1.25)&(abs(s)<3)]=3;lv[m&(t>R-2.2)&(lv==0)&(s*ny+t*uy>-.5)]=1
    cuff=m&(f<-2.8);left=cuff&(px*(1 if abs(fy)>.5 else 0)+py*(1 if abs(fy)<=.5 else 0)<(0 if abs(fy)>.5 else 9));lv[cuff&(lv==0)]=1;lv[left&(g*(1 if fy>0 else -1)>=0)&(lv!=3)]=4
    k=.88 if far and far!='back' else 1;C_=[cols['light'],cols['mid'],cols['under'],cols['cool'],cols['cuff']];pen.c.a[grow(m)&~m]=K+(255,)
    if 'shine' in cols:C_.append(cols['shine']);lv[m&(lv==0)&(px+py<-.6)&~grow(out)]=5;lv[m&(lv==0)&(px+py>2.6)]=1          # leather and rubber: a flat light side and a flat dark one, not a ball
    for i,q in enumerate(C_):pen.c.a[m&(lv==i)]=hexa(tone(q,k))+(255,)
    return m
def tones(ramp,who):
    """the shades of a glove, darkest first, for the same places"""
    if ramp[2]=='f0cda1' or ramp is SKIN:return HERS if who=='woman' else BARE
    return dict(light=ramp[2],mid=ramp[1],under=ramp[0],cool=ramp[0],cuff=ramp[0],shine=ramp[3])
near=[None]          # the pixels of the last near hand
BEHIND=dict(elbow=None,v=None,vk=1,who='man',o=None)          # set by hero_back.py, where no pose tells: the elbow of this arm, the angle of what the hand holds
def reach(o,vk):
    """how near the guard comes to the middle of the hand. FRONT of an outfit: from where to where the part of its weapon lies that is before the hand (None: a plain shaft)"""
    F=getattr(o,'FRONT',None);return max(2.5,min(9,F[0]*max(vk,.35)-.4)) if F else 9
def fist(c,p,h,far,ramp):
    """for the outfits: the hand of the pose that is being drawn, round what it holds"""
    limit=9;front=None
    if hasattr(p,'nj'):
        q=p.q;o=p.o;who=p.who;k=q['fhold' if far else 'hold'];v=q['fv' if far else 'v'];e=(p.fj if far else p.nj)[0]
        if k=='sword':limit=reach(o,q['vk']);front='guard' if limit<9 else 'shaft'
        elif k=='pistol':
            way=getattr(o,'SHOOTS','gun')
            if way=='open':v='open'
            elif way=='throw':front='shaft'
            else:v+=-90 if math.cos(math.radians(v))>=0 else 90;front='guard' if way=='gun' else 'shaft'          # the handle hangs under it
        elif k in('bottle','cracker'):front='shaft';v=v if k=='bottle' else 0
        else:v=None
    else:
        e,v,who,o=BEHIND['elbow'] or (h[0],h[1]-10),BEHIND['v'],getattr(p,'who',BEHIND['who']),BEHIND['o']
        if v is not None:limit=reach(o,BEHIND['vk']);front='guard' if limit<9 else 'shaft'
    m=fist_(Pen(c),e,h,v,who,tones(ramp,who),far,front,limit)
    if not far or far=='back':near[0]=m
    return m
def before(o,c,z,h,v,vk,toward=False):
    """z: the weapon by itself. What of it is before the hand comes over the hand: the guard; the whole blade when it points at us"""
    F=getattr(o,'FRONT',None);k=max(vk,.35)
    if hasattr(o,'guard'):return o.guard(c,h,v,vk)
    if not F and not toward:          # a plain shaft: the fist throws its shadow on it, on both sides
        m=near[0]
        if m is None or m.shape!=(c.h,c.w) or getattr(o,'LIGHT_BLADE',0):return
        g=grow(m);s=grow(grow(g))&~g&(z.a[...,3]>0)&(c.a==z.a).all(-1)&~dark(c.a);c.a[s,:3]=(c.a[s,:3]*.7).astype(np.uint8);return
    Y,X=np.mgrid[0:c.h,0:c.w];u=unit(v);t=(X+.5-h[0])*u[0]+(Y+.5-h[1])*u[1];a=max(2.6,F[0]*k) if F else 3.4;m=(z.a[...,3]>0)&(t>=a-1)&(t<=(999 if toward else F[1]*k+1));c.a[m]=z.a[m]
def wield(o,c,arm,h,q,toward):
    """arm, hand and weapon in one: the weapon, the arm, the fist closed round the handle, and before it the guard"""
    z=Canvas(c.w,c.h,c.foot);o.sword(z,h,q['v'],q['vk'])
    if not o.HILT_FIRST and not q['front']&1:arm();c.over(z.a)
    else:c.over(z.a);arm()
    o.hand(c,h,0);before(o,c,z,h,q['v'],q['vk'],toward)
