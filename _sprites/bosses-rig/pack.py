"""All frames of a boss into one picture, with its wounds: run in this folder: python3 pack.py king|ogre ../bosses"""
import sys,json,importlib,copy; from multiprocessing import Pool
from bossrig import *; sys.path.append(f'{HERE}/../make'); import boss_hurt as bh
who,out=sys.argv[1],sys.argv[2]; R=importlib.import_module(who); M=importlib.import_module(f'{who}_moves').M; B=R.B
HEAD={'king':((280,125),(285,140)),'ogre':((290,120),(255,140))}[who]
# part, place in the front view, place in the turned view, angle, length; or 'break': what is above (or beside) the line is gone
SPOTS={'king':[('hat',(222,120),(225,112),-15,20),('head',(268,107),(272,128),62,13),('head',(240,185),(250,190),-50,20),('head',(320,185),(310,220),45,18),('ep',(165,203),(190,220),20,18),('epR',(402,205),(350,217),-20,16),
  ('body',(195,262),(215,320),-60,26),('body',(376,300),(330,340),60,24),('body',(284,312),(308,320),30,16),('body',(232,262),(262,280),-40,16),('body',(240,345),(270,355),-20,18),('body',(130,410),(150,420),-40,28),('body',(424,410),(332,430),50,26),('body',(258,430),(265,460),70,22),('body',(332,420),(328,420),75,22),
  ('bootL',(175,560),(210,590),-12,20),('bootR',(385,560),(345,590),14,20),('break','hat',(236,-5,256,38),(218,20,243,62)),('break','hat',(160,28,226,72),(140,50,214,96)),('break','epR',(382,140,446,178),(328,160,384,196))],
 'ogre':[('body',(315,300),(270,300),-35,28),('body',(222,232),(212,240),40,18),('ep',(150,178),(140,195),25,20),('epR',(420,178),(340,205),-25,20),('body',(372,290),(292,322),-60,18),('head',(292,95),(268,110),60,14),('head',(300,210),(275,225),70,18),('head',(262,146),(228,150),-60,14),('body',(262,310),(225,300),55,24),
  ('body',(192,440),(160,430),50,22),('body',(362,440),(306,440),-50,20),('body',(446,410),(40,400),65,28),('body',(294,400),(288,420),75,24),('upperR',(420,228),(338,240),-30,18),('foreR',(500,225),(400,235),30,18),('bootL',(165,560),(165,590),-12,20),('bootR',(400,560),(325,585),14,20),
  ('break','ep',(158,112,214,142),(134,122,166,158)),('break','epR',(396,112,424,145),(296,124,326,158)),('break','epR',(420,150,450,172),(318,158,346,182))]}[who]
names=[(k,i) for k in M for i in range(len(M[k]))]; TY=R.yy if who=='ogre' else np.mgrid[:H,:W][0]; TX=np.mgrid[:H,:W][1]
JAG=np.array([0,0,1,2,3,3,2,1])*2.5
def broken(s):
    """the drawing with one point broken off"""
    old=[dict(v.S) for v in B.V]
    for v,box in zip(B.V,s[2:]):
        t=v.S[s[1]].copy(); x0,y0,x1,y1=box; line=y0+(y1-y0)*.72+JAG[(TX//5)%8]; box_=(TX>=x0)&(TX<x1)&(TY>=y0-6); gone=box_&(TY<line); edge=box_&(TY>=line)&(TY<line+5)&(t>=0); t[gone]=-1; t[edge]=B.INK; v.S[s[1]]=t
    return old
def one(q):
    k,i=q; p,t=M[k][i]; im=R.frame(p,t); v=p.get('v',0); lab,cx,cy=B.clab.copy(),B.cx.copy(),B.cy.copy(); nm=list(B.names); hd=B.where('head',*HEAD[v]); at=dict(B.at); spots=[]; o=B.v.o; kk=B.k
    for s in SPOTS:
        brk=s[0]=='break'; part=s[1] if brk else s[0]
        if brk: b=s[2+v]; X,Y=(b[0]+b[2])/2,b[1]+(b[3]-b[1])*.75
        else: X,Y=s[1+v]
        m=lab==(nm.index(part) if part in nm else -1); d=np.where(m,np.hypot(cx-X,cy-Y),1e9); seen=d.min()<9; mat=at[part]
        if seen: y,x=np.unravel_index(d.argmin(),d.shape)
        else: q=mat@np.array([X,Y,1]); x,y=int((q[0]-o[0])/CELL*kk+OX),int((q[1]-o[1])/CELL*kk+OY)
        rec=[x-OX,y-OY,int(seen),None,None]
        if seen or brk:
            a=im.copy(); a[~m,3]=0; ang=math.degrees(math.atan2(mat[1,0],mat[0,0]))
            for lv,deep in((3,False),(4,True)):
                if brk and deep:
                    old=broken(s); im2=R.frame(p,t)
                    for w_,z in zip(B.V,old): w_.S=z
                    df=(im2!=im).any(-1); c={(int(X_),int(Y_)):(tuple(int(q) for q in im2[Y_,X_,:3]) if im2[Y_,X_,3] else bh.GONE) for Y_,X_ in zip(*np.nonzero(df))}
                elif seen: c=bh.cut(a,(0,0,OW,OH),who,x,y,(s[3] if not brk else 30)+ang,s[4] if not brk else 13,deep)
                else: c=None
                if c: xs=[z[0] for z in c]; ys=[z[1] for z in c]; x0,y0=min(xs),min(ys); t_=np.zeros((max(ys)-y0+1,max(xs)-x0+1,4),np.uint8); [t_.__setitem__((Y_-y0,X_-x0),(*z,255)) for (X_,Y_),z in c.items()]; rec[lv]=(t_,x0-OX,y0-OY)
        spots.append(rec)
    b=Image.fromarray(im).getbbox(); return k,i,im[b[1]:b[3],b[0]:b[2]],(b[0]-OX,b[1]-OY),(round(hd[0]),round(hd[1])),spots
def shelf(tiles,width):
    order=sorted(range(len(tiles)),key=lambda i:-tiles[i].shape[0]); x=y=h=0; pos={}
    for i in order:
        th,tw=tiles[i].shape[:2]
        if x+tw>width: x=0; y+=h; h=0
        pos[i]=(x,y); x+=tw; h=max(h,th)
    S=np.zeros((y+h,width,4),np.uint8)
    for i,(x,y) in pos.items(): t=tiles[i]; S[y:y+t.shape[0],x:x+t.shape[1]]=t
    return S,pos
if __name__=='__main__':
    with Pool(4) as q: F=q.map(one,names,chunksize=1)
    S,pos=shelf([f[2] for f in F],2048); P=np.vstack([B.P,[[255,0,255]]]); a=S; key={tuple(c):i for i,c in list(enumerate(B.P.tolist()))[::-1]}; code=np.full(1<<24,B.K,np.uint8)
    for c,i in key.items(): code[(c[0]<<16)|(c[1]<<8)|c[2]]=i
    ix=np.where(a[...,3]>0,code[(a[...,0].astype(int)<<16)|(a[...,1].astype(int)<<8)|a[...,2]],B.K).astype(np.uint8); im=Image.fromarray(ix,'P'); im.putpalette(P.astype(np.uint8).ravel().tolist()); im.save(f'{out}/{who}-moves.png',optimize=True,transparency=B.K)
    T_=[]; 
    for f in F:
        for s in f[5]:
            for l in(3,4):
                if s[l]: t,x,y=s[l]; s[l]=[len(T_),t.shape[1],t.shape[0],x,y]; T_.append(t)
    S2,p2=shelf(T_,1024); Image.fromarray(S2).save(f'{out}/{who}-moves-hurt.png',optimize=True); fr={}
    for i,f in enumerate(F):
        for s in f[5]:
            for l in(3,4):
                if s[l]: s[l]=[*p2[s[l][0]],*s[l][1:]]
                else: s[l]=0
        fr.setdefault(f[0],[]).append(dict(at=[*pos[i],f[2].shape[1],f[2].shape[0],*f[3]],head=f[4],spots=f[5]))
    json.dump(dict(frames=fr,hurt=[dict(part='body') for _ in SPOTS]),open(f'{out}/{who}-moves.json','w'),separators=(',',':'),default=int); print(who,len(F),'frames',S.shape,S2.shape)
