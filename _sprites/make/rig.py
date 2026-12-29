"""what all the moves of the pirates are made with: a picture is cut into parts, the parts are turned at their joints without new colours, limbs and weapons
are drawn large and counted down to pixels, and at the end the line round the figure is put right. Used by pirate_heroes_move.py and pirate_enemies_move.py"""
from PIL import Image,ImageDraw
import numpy as np,math
K=(6,2,3);S=5
hexa=lambda h:tuple(int(h[i:i+2],16) for i in(0,2,4))
lerp=lambda a,b,u:a+(b-a)*u
def spin(x,y,d):
    c,s=math.cos(math.radians(d)),math.sin(math.radians(d));return x*c-y*s,x*s+y*c
def inside(poly,w,h):
    """which pixels lie in a polygon (corners in pixels), or in several"""
    if poly and isinstance(poly[0][0],(tuple,list)):
        m=np.zeros((h,w),bool)
        for q in poly:m|=inside(q,w,h)
        return m
    im=Image.new('L',(w*4,h*4),0);ImageDraw.Draw(im).polygon([(x*4,y*4) for x,y in poly],fill=1);a=np.asarray(im).reshape(h,4,w,4).sum((1,3));return a>=8
def bigger(a):
    """twice the size, the corners of the shapes kept (Scale2x)"""
    v=a.view(np.uint32).reshape(a.shape[:2]);p=np.pad(v,1,mode='edge');e=v;b,k,d,f=p[:-2,1:-1],p[2:,1:-1],p[1:-1,:-2],p[1:-1,2:];ok=(b!=k)&(d!=f)
    o=np.empty((v.shape[0]*2,v.shape[1]*2),np.uint32);o[::2,::2]=np.where(ok&(d==b),d,e);o[::2,1::2]=np.where(ok&(b==f),f,e);o[1::2,::2]=np.where(ok&(d==k),d,e);o[1::2,1::2]=np.where(ok&(k==f),f,e)
    return np.ascontiguousarray(o).view(np.uint8).reshape(o.shape+(4,))
class Part:
    """a cut-out piece and its enlargement"""
    def __init__(s,a):
        a=np.ascontiguousarray(a).copy();a[a[...,3]<128]=0;a[...,3][a[...,3]>=128]=255;s.a=a;s.big=bigger(bigger(a))
def load(f):return np.asarray(Image.open(f).convert('RGBA')).copy()
def cut(a,mask):
    o=np.zeros_like(a);o[mask]=a[mask];return o
def dark(a,m=30):return (a[...,3]>0)&(a[...,:3].max(-1)<m)
def shift(m,x,y):
    o=np.zeros_like(m);h,w=m.shape[:2];o[max(0,y):h+min(0,y),max(0,x):w+min(0,x)]=m[max(0,-y):h+min(0,-y),max(0,-x):w+min(0,-x)];return o
def grow(m,eight=False):
    o=m|shift(m,1,0)|shift(m,-1,0)|shift(m,0,1)|shift(m,0,-1)
    return o|shift(m,1,1)|shift(m,-1,1)|shift(m,1,-1)|shift(m,-1,-1) if eight else o
def heal(a,mask,frm=None):
    """what lay under a limb: the colours next to it grow into the place"""
    a=a.copy();have=(a[...,3]>0)&~dark(a)&~mask
    if frm is not None:have&=frm
    left=mask.copy();a[left]=0
    while left.any():
        new=left&grow(have)
        if not new.any():break
        for dx,dy in((0,-1),(0,1),(1,0),(-1,0)):
            t=new&shift(have,dx,dy);src=shift(a,dx,dy);a[t]=src[t];new&=~t;have|=t;left&=~t
    return a
def closing(m,r):
    """the mask with its clefts filled that are narrower than 2r"""
    p=np.pad(m,r+1)
    for i in range(r):p=grow(p,i%2==0)
    q=~p
    for i in range(r):q=grow(q,i%2==0)
    return ~q[r+1:-r-1,r+1:-r-1]|m
class Canvas:
    def __init__(s,w,h,foot):s.w,s.h,s.foot=w,h,foot;s.a=np.zeros((h,w,4),np.uint8)
    def over(s,b):m=b[...,3]>0;s.a[m]=b[m]
    def under(s,b):m=(b[...,3]>0)&(s.a[...,3]==0);s.a[m]=b[m]
    def turn(s,part,deg,pin,to,kx=1,ky=1,under=False,give=False):
        """a part turned clockwise about pin, which comes to lie at `to`; kx, ky: narrower, lower, or the other way round (below nought)"""
        if deg==0 and kx==1 and ky==1:
            o=np.zeros_like(s.a);dx,dy=round(to[0]-pin[0]),round(to[1]-pin[1]);h,w=part.a.shape[:2];x0,y0=max(0,dx),max(0,dy);x1,y1=min(s.w,dx+w),min(s.h,dy+h)
            if x1>x0 and y1>y0:o[y0:y1,x0:x1]=part.a[y0-dy:y1-dy,x0-dx:x1-dx]
        else:
            c,z=math.cos(math.radians(deg)),math.sin(math.radians(deg));Y,X=np.mgrid[0:s.h,0:s.w];big=part.big.view(np.uint32).reshape(part.big.shape[:2]);bh,bw=big.shape;V=[]
            for i in(-.32,0,.32):
                for j in(-.32,0,.32):
                    dx,dy=X+.5+i-to[0],Y+.5+j-to[1];u=np.floor(((dx*c+dy*z)/kx+pin[0])*4).astype(int);v=np.floor(((-dx*z+dy*c)/ky+pin[1])*4).astype(int);ok=(u>=0)&(u<bw)&(v>=0)&(v<bh)
                    V.append(np.where(ok,big[np.clip(v,0,bh-1),np.clip(u,0,bw-1)],0))
            V=np.stack(V);n=np.stack([(V==q).sum(0) for q in V]);o=np.take_along_axis(V,n.argmax(0)[None],0)[0];o=np.ascontiguousarray(o).view(np.uint8).reshape(s.h,s.w,4)
        if give:return o
        (s.under if under else s.over)(o)
    def draw(s,fn,line=True,under=False,col=K,clip=None):
        """fn(D, c) draws in pixels times S; c(colour) gives the ink. Then it is counted down, with a line round it"""
        L=Image.new('L',(s.w*S,s.h*S),0);cs=[]
        def c(k):
            k=hexa(k) if isinstance(k,str) else tuple(k[:3])
            if k not in cs:cs.append(k)
            return cs.index(k)+1
        fn(ImageDraw.Draw(L),c);bx=L.getbbox()
        if not bx:return
        x0,y0,x1,y1=bx[0]//S,bx[1]//S,min(s.w,bx[2]//S+1),min(s.h,bx[3]//S+1);A=np.asarray(L)[y0*S:y1*S,x0*S:x1*S].reshape(y1-y0,S,x1-x0,S);n=np.stack([(A==k).sum((1,3)) for k in range(len(cs)+1)])
        on=n[0]<=S*S/2;k=n[1:].argmax(0);C=np.array([q+(255,) for q in cs],np.uint8);o=np.zeros_like(s.a);p=np.zeros((s.h,s.w),bool);p[y0:y1,x0:x1]=on;t=o[y0:y1,x0:x1];t[on]=C[k][on]
        if clip is not None:p&=clip;o[~p]=0
        if line:o[grow(p)&~p]=col+(255,)
        (s.under if under else s.over)(o)
    def limb(s,pts,rs,tones,line=True,under=False,light=(-.55,-.83)):
        """a round limb through points; tones dark, middle, light, lit from above on the left"""
        d,m,l=tones
        def fn(D,c):
            for k,(R,ox,oy) in ((d,(1,0,0)),(m,(.80,.2,.2)),(l,(.34,.42,.42))):
                for (a,b),(r0,r1) in zip(zip(pts,pts[1:]),zip(rs,rs[1:])):
                    n=max(2,int(math.dist(a,b)*2))
                    for i in range(n+1):
                        u=i/n;r=lerp(r0,r1,u);x,y=lerp(a[0],b[0],u)+light[0]*r*ox,lerp(a[1],b[1],u)+light[1]*r*oy;r*=R;D.ellipse([(x-r)*S,(y-r)*S,(x+r)*S,(y+r)*S],fill=c(k))
        s.draw(fn,line,under)
    def clean(s,loose=14,ground=True,edge=True):
        """no loose pixels, no gaps in the line, no pin holes, no threads"""
        a=s.a
        if ground:a[s.foot:]=0
        on=a[...,3]>0;lab=groups(on,True)
        if lab:
            big=max(len(g[0]) for g in lab)
            for g in lab:
                if len(g[0])<min(loose,big):a[g]=0
        on=a[...,3]>0;dk=dark(a)
        if edge:
            col=on&~dk&(a[...,:3].max(-1)>=40);add=grow(col)&~on
            if ground:add[s.foot-1:]=False
            a[add]=K+(255,)
            if ground:
                r=a[s.foot-1];r[r[:,3]>0]=K+(255,)
        for _ in range(2):
            on=a[...,3]>0;dk=dark(a);bright=on&~dk;t=dk&~grow(bright,True)&grow(~on);a[t]=0
        on=a[...,3]>0;n=sum(shift(on,*q).astype(int) for q in((1,0),(-1,0),(0,1),(0,-1)));a[~on&(n>=4)]=K+(255,)
        for g in groups(a[...,3]==0,False):
            if len(g[0])<4:a[g]=K+(255,)
        return s
    def flash(s,k=.7):
        m=(s.a[...,3]>0)&~dark(s.a,40);s.a[m,:3]=(s.a[m,:3]+(255-s.a[m,:3])*k).astype(np.uint8);return s
    def soot(s,k=.62):
        """black with smoke, the eyes stay"""
        m=s.a[...,3]>0;v=s.a[...,:3].astype(float);l=v.mean(-1,keepdims=True);w=(v.min(-1)>195)&m;o=l*.36+v*.24+12;s.a[m&~w,:3]=o[m&~w].clip(0,255).astype(np.uint8);return s
    def image(s):return Image.fromarray(s.a)
def groups(m,eight):
    """connected pieces, as index arrays"""
    left=set(zip(*[v.tolist() for v in np.nonzero(m)]));N=[(1,0),(-1,0),(0,1),(0,-1)]+([(1,1),(1,-1),(-1,1),(-1,-1)] if eight else []);out=[]
    while left:
        st=[left.pop()];g=list(st)
        while st:
            y,x=st.pop()
            for i,j in N:
                q=(y+i,x+j)
                if q in left:left.remove(q);st.append(q);g.append(q)
        out.append((np.array([q[0] for q in g]),np.array([q[1] for q in g])))
    return out
def mix(a,b,u):
    """between two poses"""
    if isinstance(a,(int,float)) and isinstance(b,(int,float)) and not isinstance(a,bool):return lerp(a,b,u)
    if isinstance(a,tuple) and isinstance(b,tuple) and len(a)==len(b):return tuple(mix(x,y,u) for x,y in zip(a,b))
    return a if u<.5 else b
EASE=dict(io=lambda u:u*u*(3-2*u),out=lambda u:1-(1-u)**2,**{'in':lambda u:u*u},lin=lambda u:u)
SWITCH={'rim','low','fhold','hold','face','hat','belt','front','bend','fbend','trail','flip'}      # one or the other, nothing between
def tween(base,keys,rest=None):
    """keys: (pose, ms, pictures, way): how to come to the pose; pictures on the way, the last is the pose itself, which stays for ms. All that a pose
    does not say it takes from the pose before it. fresh: back to `rest`, the plain stand."""
    out=[];now=dict(base)
    for k in keys:
        q,ms=k[0],k[1];n=k[2] if len(k)>2 else 1;way=EASE[k[3] if len(k)>3 else 'io'];new=dict(rest or base) if q.get('fresh') else dict(now);new.update({a:b for a,b in q.items() if a!='fresh'})
        for i in range(1,n+1):
            u=way(i/n);p={a:(new[a] if u>=.5 else now.get(a,base.get(a))) if a in SWITCH else mix(now.get(a,base.get(a)),new[a],u) if now.get(a,base.get(a)) is not None and new[a] is not None else (new[a] if u>=.5 else now.get(a)) for a in new};p['_from']=now if i==1 else out[-1][0];out.append((p,(k[4] if len(k)>4 else 45) if i<n else ms))
        now=new
    return out
def sheet(frames,cols=12):
    w,h=frames[0].size;r=-(-len(frames)//cols);o=Image.new('RGBA',(w*min(cols,len(frames)),h*r),(0,0,0,0))
    for i,f in enumerate(frames):o.paste(f,(i%cols*w,i//cols*h))
    return o
