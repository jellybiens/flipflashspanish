import json
from make import *
from scipy import ndimage as nd
N=72;S=[small(b,N) for b in B]
W,H=96,112;GX,GY=48,100      # canvas; feet line at GY
RGB=np.zeros((16,H,W,3));BG=np.ones((16,H,W),bool);INK=np.zeros((16,H,W),bool)
E8=np.ones((3,3),bool)
for i,o in enumerate(S):
    h,w=o.shape[:2];g=(o[...,1]>o[...,0]+18)&(o[...,1]>o[...,2]+18)
    lum=o.sum(2)
    # centre: middle of the shorts
    r=~g[int(h*.55):int(h*.62)];xs=np.nonzero(r.any(0))[0];cx=(xs[0]+xs[-1]+1)/2;x=round(GX-cx);y=GY-h
    RGB[i,y:y+h,x:x+w]=o;BG[i,y:y+h,x:x+w]=g;INK[i,y:y+h,x:x+w]=(lum<165)&~g
body0=GY-72+24     # below the chin
LAB=[]
fin=np.zeros((16,H,W),bool);extra=np.zeros((16,H,W),bool)
for i in range(16):
    bg=BG[i];ink=INK[i];yy=np.mgrid[:H,:W][0]
    near=nd.binary_dilation(bg,E8);lum=RGB[i].sum(2)
    edge=(ink&near)|(near&(lum<330)&~bg)                     # the ring of the art
    near2=nd.binary_dilation(bg|edge,E8);edge|=ink&near2&(yy>=body0-1)
    dark=lum<(165 if 0 else 210);edge|=dark&(yy>=body0+1)&~bg   # on the body every black pixel is a line
    inn=~bg&~edge;l,n=nd.label(inn)
    if n>1:
        z=nd.sum(inn,l,range(1,n+1))
        for k in range(n):
            if z[k]<14:inn[l==k+1]=False
    b=yy>=body0+1                                         # notches in the arms and the body
    for st in(np.array([[1,1,1]]),np.array([[1]]*5)):
        for _ in range(2):
            c=nd.binary_closing(inn,st,border_value=0)&~inn&b&~bg
            lz=yy>GY-72+50; c&=~(lz&(nd.binary_dilation(~inn,np.ones((5,1)),1)&False))
            if st.shape[0]==1: c&=~lz
            for y,x in zip(*np.nonzero(c)):
                v=[RGB[i][y+p,x+q] for p,q in((0,1),(0,-1),(1,0),(-1,0)) if inn[y+p,x+q]];RGB[i][y,x]=v[0]
            if i in(6,7,8,9):c&=~((np.mgrid[:H,:W][1]>40)&(np.mgrid[:H,:W][1]<55))
            inn=inn|c
    xl=inn&np.roll(inn,1,1)|inn&np.roll(inn,-1,1);yl=inn&np.roll(inn,1,0)|inn&np.roll(inn,-1,0)
    inn=inn&~((yy>GY-72+50)&~yl)&~((yy>=51)&(yy<=61)&~xl)
    fin[i]=inn;ring=nd.binary_dilation(inn,E8)&~inn;r4=nd.binary_dilation(inn)&~inn
    a0=edge&~bg;
    xx=np.mgrid[:H,:W][1];left=np.maximum.accumulate(inn,1);right=np.maximum.accumulate(inn[:,::-1],1)[:,::-1];extra[i]=a0&~ring&left&right&(yy>GY-72+44)
    l,n=nd.label(extra[i],E8)
    for k in range(n):
        if (l==k+1).sum()<4:extra[i][l==k+1]=False
    print(i,'ink',a0.sum(),'ring8 hit',(ring&a0).sum(),'over',(ring&bg).sum(),'ring4 miss',(a0&~r4).sum(),'over4',(r4&bg).sum(),'extra',extra[i].sum())
# palette per group
d=RGB[fin];yy=np.broadcast_to(np.mgrid[:H,:W][0],fin.shape)[fin]
sat=d.max(1)-d.min(1);R=d[:,0]
grey=(sat<42)&(yy>GY-72+36)&(yy<GY-72+56);skin=~grey&(R>150)&~((sat<40)&(R>200));white=~grey&(sat<45)&(R>170);hair=~grey&~skin&~white
import warnings;warnings.filterwarnings('ignore');np.random.seed(3)
pal=[];grp=[]
for nme,m,k in(('skin',skin,6),('hair',hair,6),('grey',grey,4)):
    c,l=kmeans2(d[m],k,minit='++',seed=3,iter=60);o=np.argsort(-c.sum(1));print(nme,m.sum(),[('%02x%02x%02x'%tuple(c[j].round().astype(int)),int((l==j).sum())) for j in o])
    for j in o:pal.append(c[j]);grp.append(nme)
print('white',white.sum(),d[white].mean(0) if white.any() else '')
pal.append([246,240,236]);grp.append('white');pal.append([10,6,6]);grp.append('ink');P=np.array(pal).round().astype(int)
lab=np.full((16,H,W),-1);ink=len(P)-1
q=np.zeros(len(d),int)
G=np.array(grp)
for nme,m in(('skin',skin),('hair',hair),('grey',grey),('white',white)):
    ids=np.nonzero(G==nme)[0];q[m]=ids[np.abs(d[m][:,None]-P[ids][None]).sum(2).argmin(1)]
lab[fin]=q
for i in range(16):
    ring=nd.binary_dilation(fin[i],E8)&~fin[i];lab[i][ring|extra[i]]=ink
np.savez(X+'views.npz',lab=lab,inn=fin,extra=extra,P=P);json.dump(grp,open(X+'grp.json','w'))
def show(f,Z=5):
    im=np.full((2*80,9*60,3),(143,180,196),np.uint8)
    for i in range(16):
        L=lab[i][GY-74:GY+4,GX-30:GX+30];y=(i//9)*80;x=i%9*60;t=im[y:y+78,x:x+60];t[L>=0]=P[L[L>=0]]
    Image.fromarray(im).resize((im.shape[1]*Z,im.shape[0]*Z),0).save(f)
show(X+'v.png')
# ---- joints and export
J=[]
runs=lambda r:[(int(k[0]),int(k[-1])+1) for k in np.split(np.nonzero(r)[0],np.nonzero(np.diff(np.nonzero(r)[0])>1)[0]+1) if len(k)]
split=[]
for i in range(16):
    I=fin[i];th=np.radians(11.25*i if i!=7 else 90);co=np.cos(th);front=i<7
    cx=np.mean([np.mean([runs(I[y])[0][0],runs(I[y])[-1][1]]) for y in range(60,67)]);hx=np.mean([runs(I[70])[0][0],runs(I[70])[-1][1]])
    arm=I[53:58].any(0);e=np.nonzero(arm)[0];l,r=int(e[0]),int(e[-1])+1
    def cy(x):
        q=np.nonzero(I[50:62,int(x)])[0]+50;return float(q[0]+q[-1]+1)/2
    sR=cx-6.5*co;sL=cx+6.5*co;tR,tL=(l,r) if front else (r,l)
    j=dict(neck=[cx,51],chest=[cx,59],waist=[(cx+hx)/2,67],pelvis=[hx,71])
    for s,sx,tx in(('R',sR,tR),('L',sL,tL)):
        good=abs(tx-sx)>12;yy=cy((sx+tx)/2) if good else 55.5;ty=cy(tx+(2.5 if tx<sx else -2.5)) if good else 55.5
        j['sh'+s]=[sx,55.5 if not good else yy];
        for k,f in(('el',.42),('wr',.75),('ti',1)):j[k+s]=[sx+(tx-sx)*f,j['sh'+s][1]+(ty-j['sh'+s][1])*f]
    # the line between the legs, row by row
    sp={};g=None
    for y in range(79,90):
        q=runs(I[y])
        if len(q)>=2:g=(q[0][1]+q[1][0])/2;break
    for y in range(72,99):
        q=runs(I[y])
        if i in(7,8):sp[y]=None;continue
        if y<78:
            a,b=q[0][0],q[-1][1];lo=[x for x in range(a,b)];c=hx if i in(0,15,14,13) else None
            sp[y]=-1;continue
        if len(q)>=2 and (g is None or y<94):
            c=(q[0][1]+q[1][0])/2
        else:
            a=int(g)-2;ds=[(P[lab[i][y,x]].sum() if lab[i][y,x]>=0 else -50)+abs(x+.5-g-.6)*25 for x in range(a,a+6)];c=a+int(np.argmin(ds))+.5
        sp[y]=c;g=c
    f=sp.get(78)
    for y in sp:
        if sp[y]==-1:sp[y]=f
    split.append([sp[y] if sp[y] is not None else -1 for y in range(72,99)])
    def leg(y,near):
        q=runs(I[y]);c=sp[y]
        if c is None:return np.mean(q[0]) if near else np.mean(q[0])+(1.2 if front else -1.2)
        xs=np.nonzero(I[y])[0];m=xs[xs+.5<c] if (near==front) else xs[xs+.5>c]
        if not len(m):return None
        a,b=m[0],m[-1]+1
        if not near and b-a<5:return b-3 if front else a+3
        return (a+b)/2
    for s,n in(('R',True),('L',False)):
        v={y:leg(y,n) for y in(79,80,81,85,86,91,92)};A=np.mean([v[y] for y in(79,80,81) if v[y]]);K=np.mean([v[y] for y in(85,86) if v[y]]);N_=np.mean([v[y] for y in(91,92) if v[y]])
        j['hi'+s]=[A-(K-A)*.6,70];j['kn'+s]=[K,84.5];j['an'+s]=[N_,94]
        c=sp[97] if sp[97] is not None else -1;xs=np.nonzero(I[97])[0]
        if c>0:xs=xs[xs+.5<c] if (n==front) else xs[xs+.5>c]
        j['to'+s]=[float(xs[-1]+1 if (s=='L' or i in(3,4,5,6,7,8,9,10,11)) and not(i==15 and s=='R') else xs[0]) if len(xs) else N_,97]
        if i>=12:j['to'+s][0]=float(xs[-1]+1 if s=='R' else xs[0])
    J.append({k:[round(float(a)*2)/2,round(float(b)*2)/2] for k,(a,b) in j.items()})
ch='.0123456789abcdefghijklmnop'
# on the body no colours of the hair: dark skin, or the line
for i in range(16):
    yy,xx=np.mgrid[:H,:W];L=lab[i];bd=fin[i]&(yy>=51)&(L>=6)&(L<=11);arm=(np.abs(xx-48)>8)&(yy<62)
    L[bd&((L<=8)|arm)]=5;L[bd&(L>=9)&(L<=11)]=17
# the back itself: the clean half of the last picture, mirrored. Of the two side views (the same drawing twice) one is kept, at 90 degrees.
def half(M,empty=-1):
    o=M.copy();c=48
    for x in range(c+1,W):
        k=2*c-x;o[:,x]=M[:,k] if k>=0 else empty
    return o
lab=np.concatenate([lab,half(lab[15])[None]]);fin=np.concatenate([fin,half(fin[15],False)[None]]);extra=np.concatenate([extra,half(extra[15],False)[None]])
j=dict(J[15])
for k in('neck','chest','waist','pelvis'):j[k]=[48.5,j[k][1]]
for k in('sh','el','wr','ti','hi','kn','an','to'):j[k+'R']=[97-j[k+'L'][0],j[k+'L'][1]]
J.append(j);split.append([48.5]*27)
for A in(lab,fin,extra):A[8]=A[7]
J[8]=J[7];split[8]=split[7]
out=dict(step=11.25,w=W,h=H,foot=GY,pal=['#%02x%02x%02x'%tuple(p) for p in P],grp=grp,views=[dict(deg=11.25*i,px=[''.join(ch[v+1] for v in np.where(fin[i],lab[i],-1)[y]) for y in range(H)],extra=[[int(x),int(y)] for y,x in zip(*np.nonzero(extra[i]))],split=split[i],j=J[i]) for i in range(17)])
out['views'][7]=None
json.dump(out,open(X+'body.json','w'))
for i in range(17):print(i,{k:v for k,v in J[i].items() if k[:2] in('ne','sh','ti','hi','an','to')})
