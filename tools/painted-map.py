#!/usr/bin/env python3
"""Lays a painted picture over the places of a world and traces its paths. See docs/medieval.md.

  python3 tools/painted-map.py map.png first.png edges.json out-folder

map.png     the painted map, 1024 x 1536
first.png   an earlier version of it, from which one missing clearing is copied
edges.json  the planned roads, written in the browser console on the open app:
            JSON.stringify(chAtlas().regions[0].edges.map((e) => ({ k: `${e.a.id || e.a.type}>${e.b.id || e.b.type}`,
              kind: e.kind, p: chAlong(e, 16).map((q) => [q.x, q.y]) })))
Writes base.webp, reg.json (corner and scale) and routes.json (for CH_ART).
Needs numpy, scipy, opencv-python and Pillow. The points below belong to the Medieval Kingdom.
"""
import json,sys,cv2,numpy as np
SRC,FIRST,EDGES,OUT=sys.argv[1:5]
from scipy.interpolate import RBFInterpolator
from scipy import ndimage as nd
PLACES={"cut:1a": [540.0, -720.0], "cut:1b": [410.0, -1510.0], "words:people": [-80.0, -390.0], "pres-irr": [1040.0, -1440.0], "words:age": [50.0, -1100.0], "words:subject": [500.0, 0.0], "verbs:1": [310.0, -190.0], "words:articles": [560.0, -400.0], "words:family": [160.0, -510.0], "words:connectors": [-40.0, -760.0], "verbs:2": [890.0, -440.0], "words:basic": [1180.0, -750.0], "mix:1a": [560.0, -1070.0], "words:food": [240.0, -1250.0], "words:greetings": [-60.0, -1370.0], "words:numbers": [-160.0, -1640.0], "verbs:3": [1000.0, -1220.0], "verbs:4": [750.0, -1440.0], "pres-reg": [1060.0, -1650.0], "prog-reg": [620.0, -1870.0], "mix:1b": [310.0, -2030.0], "chest:1a": [-310.0, -470.0], "chest:1b": [-220.0, -1120.0], "cp3:w1": [1290.0, -1440.0], "wb3:w1": [590.0, -2340.0], "rm3:2": [865.3, -41.9]}
P=PLACES
S,OX,OY=2.94,-958.0,-2848.0        # units per picture pixel and the corner of the picture
im=cv2.imread(SRC);H,W=im.shape[:2]
# where a place is painted, for every place whose painted spot is off
A={'wb3:w1':(521,183),'mix:1b':(455,277),'prog-reg':(531,325),'words:numbers':(263,414),'words:greetings':(310,492),'words:food':(401,537),'words:age':(330,588),'verbs:3':(660,546),'verbs:4':(588,478),'pres-irr':(676,482),'cp3:w1':(741,484),'pres-reg':(686,410),'cut:1b':(462,452),'mix:1a':(515,592),'cut:1a':(490,718),'words:connectors':(312,704),'words:family':(372,795),'words:people':(286,838),'chest:1a':(210,817),'words:articles':(511,838),'verbs:2':(640,828),'words:basic':(752,714),'verbs:1':(444,893),'words:subject':(503,966)}
P=dict(P);dst=[];src=[]
for k,v in A.items(): dst.append(((P[k][0]-OX)/S,(P[k][1]-OY)/S));src.append(v)
rm=[k for k in P if 'rm3' in k];
if rm: dst.append(((P[rm[0]][0]-OX)/S,(P[rm[0]][1]-OY)/S));src.append((640,946))
# places that must stay as they are
for q in [(x,y) for x in range(-60,1100,120) for y in (-60,1596)]+[(x,y) for y in range(-60,1600,120) for x in (-60,1084)]+[(515,1290),(515,1200),(100,300),(80,600),(60,760),(150,920),(900,700),(960,740),(620,700),(625,640),(850,410),(200,300),(720,1030),(300,1130),(720,1160),(420,1160),(560,1060),(480,1090),(880,560),(130,720)]: dst.append(q);src.append(q)
dst.append((509,14));src.append((520,14))
dst=np.array(dst,float);src=np.array(src,float)
print('largest nudge px',np.hypot(*(src-dst).T).max().round(1))
f=RBFInterpolator(dst,src-dst,kernel='thin_plate_spline',smoothing=6)
gy,gx=np.mgrid[0:H:8,0:W:8];d=f(np.c_[gx.ravel(),gy.ravel()].astype(float)).reshape(*gx.shape,2).astype(np.float32)
d=cv2.resize(d,(W,H),interpolation=cv2.INTER_CUBIC)
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
jx=np.gradient(d[...,0],axis=1);jy=np.gradient(d[...,1],axis=0);print('stretch',jx.min().round(2),jx.max().round(2),jy.min().round(2),jy.max().round(2))
out=cv2.remap(im,(xx+d[...,0]).round(),(yy+d[...,1]).round(),cv2.INTER_NEAREST,borderMode=cv2.BORDER_REPLICATE)
rng=np.random.default_rng(3)
def tan(a): b,g,r=[a[...,i].astype(int) for i in range(3)];return (r>175)&(g>130)&(r-b>60)&(r>=g+15)
# the clearing for the second chest, from the first drawing of the same map
n1=cv2.imread(FIRST);x0,x1,y0,y1=200,326,560,628;pt=n1[y0:y1,x0:x1];m=cv2.morphologyEx(tan(pt).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
_,l,st,_=cv2.connectedComponentsWithStats(m);m=(l==1+st[1:,4].argmax()).astype(np.uint8)
m=cv2.dilate(m,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(9,9)))>0;m[:, -9:]=False
t=out[y0-3:y1-3,x0+19:x1+19];t[m]=pt[m]
# a cap of land at the top, so the coast closes behind the castle instead of ending at the edge of the picture
T=56;big=np.zeros((H+T,W,3),np.uint8);big[T:]=out
big[:T]=out[1400:1400+T]
# grass, sand, foam and shallow water, as elsewhere on this coast
yy,xx=np.mgrid[0:T,0:W].astype(float);xx=(xx//2)*2;yy=(yy//2)*2
e=(np.hypot((xx-508)/92,(yy-(T+30))/40)-1)*40
wob=np.kron(rng.random((T//2,W//2)),np.ones((2,2)))*2
e=e+wob*.8
cap=big[:T]
def paint(lo,hi,cs):
    q=(e>=lo)&(e<hi);c=np.array(cs)[np.kron(rng.integers(0,len(cs),(T//2,W//2)),np.ones((2,2),int))];cap[q]=c[q]
e2=T-yy+((xx-508)/60)**2*3+wob*2
for lo,hi,cs in ((9,16,[(150,72,4),(140,64,0)]),(0,9,[(232,120,12),(214,108,8),(240,140,30)])):
    q=(e2>=lo)&(e2<hi)&(abs(xx-508)<130-(e2*3));c=np.array(cs)[np.kron(rng.integers(0,len(cs),(T//2,W//8)),np.ones((2,8),int))];cap[q]=c[q]
px0=[x for x in range(500,545) if tan(out[1:2,x:x+1])[0,0]];a,b_=min(px0),max(px0)
w=b_-a+5;strip=out[0:12,a-2:b_+3]
for y in range(T-12,T): cap[y,a-2:b_+3]=strip[(T-1-y)%12]
for cx,h in ((453,8),(491,7),(552,7),(548,5)):      # the tips of the trees that touched the edge
    for k in range(h):
        hw=int((h-1-k)*.4);y=T-1-k;big[y,cx-hw-2:cx+hw+3]=(6,30,10);big[y,cx-hw:cx+hw+1]=(10,84,14) if k%3 else (18,130,40)
# the open sea fades out towards the edges, so that the game's own sea carries on; land and its surf stay as they are
cv2.imwrite(OUT+'/warp2.png',big)
B,G,Rr=[big[...,i].astype(int) for i in range(3)]
blue=(B>Rr+70)&(B>G+25);solid=nd.binary_opening(~blue,np.ones((3,3)))
lab,n=nd.label(solid);sz=nd.sum(solid,lab,range(1,n+1));solid=np.isin(lab,[i+1 for i,v in enumerate(sz) if v>150])
dist=nd.distance_transform_edt(~solid)
sm=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
HH=H+T;Y,X=np.mgrid[0:HH,0:W]
edge=sm(np.minimum(X,W-1-X)/80)*sm((HH-1-Y)/190)*sm((Y-0)/420)
alpha=np.maximum(edge,1-sm((dist-10)/80))
rim=np.minimum.reduce([X/14,(W-1-X)/14,(HH-1-Y)/14,Y/10]);alpha=alpha*np.where(solid,1,np.clip(rim,0,1))
deep=np.median(big[(dist>60)],axis=0);print('sea',deep[::-1])
rgba=np.dstack([big[...,::-1],(alpha*255).round().astype(np.uint8)])
from PIL import Image
im2=Image.fromarray(rgba,'RGBA'); 
im2.save(OUT+'/base.webp',quality=93,method=6,alpha_quality=90,use_sharp_yuv=True)
json.dump({'S':S,'OX':OX,'OY':OY-T*S,'W':W,'H':HH},open(OUT+'/reg.json','w'))

# ---- the paths ----
G=json.load(open(OUT+'/reg.json'));S,OX,OY=G['S'],G['OX'],G['OY'];T=56
im=cv2.imread(OUT+'/warp2.png');b,g,r=[im[...,i].astype(int) for i in range(3)]
m=((r>175)&(g>130)&(r-b>60)&(r>=g+15));grey=(abs(r-g)<30)&(abs(g-b)<40)&(r>110)
m=cv2.morphologyEx((m).astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
D=nd.gaussian_filter(np.minimum(nd.distance_transform_edt(m),13),1.5)
E=json.load(open(EDGES));hand={'start>words:subject':[(512,1268),(502,1235),(480,1200),(486,1165),(508,1132),(494,1100),(458,1070),(442,1040),(466,1005),(496,968)],'words:articles>words:family':[(516,833),(482,826),(450,815),(420,797),(396,793),(380,796)]}
out={}
for e in E:
    k=e['k']
    if k.endswith('>pass'): out[k]=[];continue
    p=(np.array(e['p'])-[OX,OY])/S
    if k in hand:
        h=np.array(hand[k],float)+[0,T];t=np.r_[0,np.cumsum(np.hypot(*np.diff(h,axis=0).T))];q=np.linspace(0,t[-1],int(t[-1]/6));p=np.c_[np.interp(q,t,h[:,0]),np.interp(q,t,h[:,1])]
    a,z=p[0].copy(),p[-1].copy()
    if k in hand: z=(np.array(e['p'][-1])-[OX,OY])/S
    for it in range(0 if k=='words:articles>words:family' else 60):
        n=np.gradient(p,axis=0);n=np.c_[-n[:,1],n[:,0]];n/=np.hypot(*n.T)[:,None]+1e-9
        rad=20*(1-it/60)+3;off=np.arange(-rad,rad+.1,1.)
        v=np.stack([nd.map_coordinates(D,[(p+n*o)[:,1],(p+n*o)[:,0]],order=1) - .012*abs(o)*1. for o in off])
        w=np.exp(v*1.8);best=(w*off[:,None]).sum(0)/w.sum(0)
        w0=np.sin(np.linspace(0,np.pi,len(p)))**.5
        p=p+n*(best*.5*w0)[:,None];p=np.c_[nd.gaussian_filter1d(p[:,0],1.3,mode='nearest'),nd.gaussian_filter1d(p[:,1],1.3,mode='nearest')];p[0]=a;p[-1]=z
    t=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];n=max(3,round(t[-1]*S/70)+1);q=np.linspace(0,t[-1],n)
    p=np.c_[np.interp(q,t,p[:,0]),np.interp(q,t,p[:,1])]
    on=[m[min(m.shape[0]-1,int(y)),int(x)] for x,y in p[1:-1]];print(k,e['kind'],'on path',sum(map(int,on)),'/',len(on))
    out[k]=[[round(x*S+OX),round(y*S+OY)] for x,y in p]
json.dump(out,open(OUT+'/routes.json','w'),separators=(',',':'))
