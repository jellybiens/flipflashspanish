"""The skeleton of the two big bosses. Their pixels are those of the drawings (turnaround: from the front, and turned by 45 degrees); the bones only carry them.
Every cell of a frame shows the colour that most of the drawing under it has, so nothing is blurred and no new colour comes in."""
import numpy as np, math, os
from PIL import Image, ImageDraw
from scipy import ndimage as nd
HERE=os.path.dirname(os.path.abspath(__file__))
SS=5; CELL=2.5; OW,OH=460,340; OX,OY=230,330; W,H=570,640      # a frame in cells; where the ground between the feet is
gy,gx=np.mgrid[:OH*SS,:OW*SS]; GX=(gx+.5)/SS-OX; GY=(gy+.5)/SS-OY
sm=lambda x:np.clip(x,0,1)**2*(3-2*np.clip(x,0,1))
def T(px,py,ang=0,sx=1,sy=1,dx=0,dy=0):
    c,s=math.cos(math.radians(ang)),math.sin(math.radians(ang))
    return np.array([[c*sx,-s*sy,px+dx-c*sx*px+s*sy*py],[s*sx,c*sy,py+dy-s*sx*px-c*sy*py],[0,0,1.]])
def along(px,py,k,ang=0):                       # longer or shorter along the limb
    a=T(px,py,ang); return a@T(px,py,0,k,1)@np.linalg.inv(a)
def poly(*ps):
    m=Image.new('L',(W,H)); d=ImageDraw.Draw(m)
    for p in ps: d.polygon(p,fill=1)
    return np.asarray(m)>0
class View:
    def __init__(s,im,pal,cfg):
        a=np.asarray(im.convert('RGB')); on=np.asarray(im)[...,3]>0
        q=np.zeros((H,W,3),np.uint8); q[:a.shape[0],:a.shape[1]]=a; o=np.zeros((H,W),bool); o[:on.shape[0],:on.shape[1]]=on
        for x0,y0,x1,y1 in cfg.get('paper',()): o[y0:y1,x0:x1]&=~(q[y0:y1,x0:x1].min(-1)>150)
        s.idx=np.where(o,np.asarray(Image.fromarray(q).quantize(palette=pal,dither=0)).astype(int),-1); s.J=cfg['J']; s.o=cfg['o']; s.cfg=cfg
        used=np.zeros((H,W),bool); s.S={}
        for k,p in cfg['parts']: m=(p if isinstance(p,np.ndarray) else poly(*p))&~used; used|=m; s.S[k]=np.where(m,s.idx,-1)
        s.S['body']=np.where(~used,s.idx,-1)
    def fill(s,part,ps,c,ring=5,ink=None):
        t=s.S[part]; m=poly(ps)&(t<0); t[m]=c
        if ring: e=nd.distance_transform_edt(np.pad(t>=0,1))[1:-1,1:-1]; t[m&(e<=ring)]=ink
    def ball(s,part,x,y,r,c):
        yy,xx=np.mgrid[:H,:W]; t=s.S[part]; t[(np.hypot(xx-x,yy-y)<r)&(t<0)]=c
class Boss:
    def __init__(s,name,cfgs,colours=56):
        s.name=name; ims=[Image.open(f'{HERE}/{name}-v{v}.png').convert('RGBA') for v in range(2)]
        px=np.concatenate([np.asarray(i)[np.asarray(i)[...,3]>0][:,:3] for i in ims])
        s.pal=Image.fromarray(px[None].astype(np.uint8)).quantize(colours,Image.Quantize.MEDIANCUT,kmeans=4); s.P=np.array(s.pal.getpalette()[:colours*3]).reshape(-1,3); s.K=colours
        s.INK=int(s.P.sum(1).argmin()); s.V=[View(i,s.pal,c) for i,c in zip(ims,cfgs)]
    def near(s,c): return int(np.abs(s.P-np.array(c)).sum(1).argmin())
    # ---- one frame ----
    def begin(s,p):
        s.p=p; s.v=s.V[p.get('v',0)]; k=p.get('k',1)*1.; ox,oy=s.v.o
        s.wx=GX/k*CELL+ox; s.wy=GY/k*CELL+oy; s.out=np.full(GX.shape,-1,np.int16); s.lab=np.zeros(GX.shape,np.int16); s.at={}; s.names=['']
        s.k=k; s.sx=np.zeros(GX.shape,np.float32); s.sy=np.zeros(GX.shape,np.float32)
    def put(s,x,y,src,name):
        xi,yi=np.floor(x).astype(int),np.floor(y).astype(int); ok=(xi>=0)&(xi<W)&(yi>=0)&(yi<H); v=np.full(s.out.shape,-1,np.int16); v[ok]=src[yi[ok],xi[ok]]
        if name not in s.names: s.names.append(name)
        m=v>=0; s.out[m]=v[m]; s.lab[m]=s.names.index(name); s.sx[m]=x[m]; s.sy[m]=y[m]
    def lay(s,name,m,warp=None,src=None):
        i=np.linalg.inv(m); x=i[0,0]*s.wx+i[0,1]*s.wy+i[0,2]; y=i[1,0]*s.wx+i[1,1]*s.wy+i[1,2]
        if warp: x,y=warp(x,y)
        s.put(x,y,s.v.S[name] if src is None else src,name); s.at[name]=m
    def body(s,warp):
        """the trunk bends: the hem stays over the feet, the chest leans and sinks"""
        p=s.p; g=lambda k,d=0:p.get(k,d); hx,hy=s.v.J['hip']; B,lean,dx=g('bob'),g('lean'),g('dx'); hem=s.v.J['hem']; ys=np.arange(-200,H+200,1.)
        w=sm((hem-ys)/(hem-hy+90)); keep=g('hem',.35 if B>0 else .5); D=B*(keep+(1-keep)*np.clip((hem-ys)/(hem-hy),0,1)); f=ys+D; f=np.maximum.accumulate(f+np.arange(len(f))*1e-6)
        y=np.interp(s.wy,f,ys); w2=np.interp(y,ys,w); x=s.wx-dx*(.3+.7*w2); a=-np.radians(lean)*w2; X,Y=x-hx,y-hy
        # the rotation, a little less the lower one gets
        x=hx+X*np.cos(a)-Y*np.sin(a); y=hy+X*np.sin(a)+Y*np.cos(a); br=g('breath'); cx=s.v.J['chest'][0]; q=1+br*np.exp(-((y-s.v.J['chest'][1])/80)**2); x=cx+(x-cx)/q
        x,y=warp(x,y); s.put(x,y,s.v.S['body'],'body'); s.hips=T(hx,hy,lean,1,1,dx,B); s.at['body']=s.hips; return s.hips
    def arc(s,c,a0,a1,R,cols,thick=.34):
        X,Y=s.wx-c[0],s.wy-c[1]; r=np.hypot(X,Y); an=np.degrees(np.arctan2(X,-Y))%360; k=((an-a0)%360)/((a1-a0)%360); inn=k<1; k=np.where(inn,k,0)
        wob=np.sin(np.radians(an)*9)*4+np.sin(np.radians(an)*23)*2.5
        for c_,o_,i_ in((cols[0],0,thick),(cols[1],.03,thick*.82),(cols[2],.09,thick*.55)):
            m=inn&(r<R*(1-o_)+wob*(1-k)*1.3)&(r>R*(1-i_*k**1.3)+wob*.6)&(k>.08+o_); s.out[m]=c_; s.lab[m]=0
    def blob(s,x,y,rx,ry,c,ang=0,name=None):
        a=math.radians(ang); X,Y=s.wx-x,s.wy-y; u,v=X*math.cos(a)+Y*math.sin(a),-X*math.sin(a)+Y*math.cos(a); m=(u/rx)**2+(v/ry)**2<1; s.out[m]=c; s.lab[m]=0
    def star(s,x,y,r,cols,n=9,seed=0):
        X,Y=s.wx-x,s.wy-y; d=np.hypot(X,Y); an=np.arctan2(Y,X); q=.62+.38*np.abs(((an*n/(2*math.pi)+seed)%1)*2-1)+.1*np.sin(an*3+seed)
        for c,f in zip(cols,(1,.78,.5)): m=d<r*q*f; s.out[m]=c; s.lab[m]=0
    def cells(s):
        """most of the votes; an ink line round what the bones have laid bare"""
        n=np.zeros((OH*OW,s.K+1),np.int16); v=s.out.reshape(OH,SS,OW,SS).transpose(0,2,1,3).reshape(OH*OW,-1).astype(int)+1; r=np.arange(OH*OW)[:,None]; np.add.at(n,(r,v),1)
        solid=(n[:,0]<SS*SS*.5).reshape(OH,OW); c=n[:,1:].astype(float); c[:,s.INK]*=1.2; best=c.argmax(1).reshape(OH,OW)
        mid=lambda a:a.reshape(OH,SS,OW,SS)[:,SS//2,:,SS//2]
        lab=mid(s.lab).copy(); lb,m=nd.label(solid,np.ones((3,3))); sz=nd.sum(solid,lb,range(m+1)); solid&=sz[lb]>45
        rimmed=[i for i,q in enumerate(s.names) if q in('upper','fore','upperR','foreR','body','bootL','bootR','head','jaw')]
        e=np.pad(~solid,1,constant_values=True); e=(e[:-2,1:-1]|e[2:,1:-1]|e[1:-1,:-2]|e[1:-1,2:])&solid; dark=s.P[best].sum(-1)<190; best[e&~dark&np.isin(lab,rimmed)]=s.INK
        o=np.zeros((OH,OW,4),np.uint8); o[solid,:3]=s.P[best[solid]]; o[solid,3]=255
        s.clab=np.where(solid,lab,0); s.cx,s.cy=mid(s.sx),mid(s.sy); return o
    def where(s,part,x,y):
        """where a place of the drawing is now, in cells from the ground between the feet; and how far it has been turned"""
        m=s.at[part]; X,Y,_=m@np.array([x,y,1.]); return (X-s.v.o[0])/CELL*s.k,(Y-s.v.o[1])/CELL*s.k,math.degrees(math.atan2(m[1,0],m[0,0]))
