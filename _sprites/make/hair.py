"""his and her hair as it is without a hat, in locks, and a face that stays sharp however the head is turned. Both for every outfit that is drawn on the rig"""
from hero_rig import *
C=dict(man={'#':'060203','a':'24120d','b':'3a2016','c':'4e2d1c','d':'6b3f26','e':'8a5430'},woman={'#':'060203','a':'74421f','b':'98602c','c':'c08643','d':'eec963','e':'fbe39a'})
# locks from the root over a bend to the tip, and how thick; the later ones lie on the earlier. His are short and messy, round the whorl; hers are combed back to the low tail
LOCKS=dict(man=(((57,47),(52,46),(45.5,49),2.6),((57,50),(51,51),(46,55),2.6),((56,53),(51,55),(47.5,60),2.6),((57,44),(51,41),(46,43.5),2.8),((58,43),(54,37.5),(49.5,38),2.8),((69,45),(72,45),(72.4,50),2.4),
        ((60,44),(58,38),(55.5,35.2),3),((62,45),(63,38),(62,35),3),((64,45),(67,40),(68.5,36.8),2.8),((66,46),(71,42.5),(73.4,43.5),2.6),((59,42.5),(66,40.5),(71,47.5),3),((57.5,43.5),(62,43),(66.5,49),2.8),((56.5,44.5),(57.5,47),(61,50.5),2.6),((57,43.5),(53,45),(52,50.5),2.6)),
    woman=(((70,51),(71,41),(59,40.6),2.8),((66,41.6),(54,37.6),(49.6,52),3),((69,49),(65,40),(51,53),2.6),((66.5,48.5),(60.5,43),(51,54),2.4),((63.5,49),(57,44),(50.4,55),2.3),((60,49.6),(55,47.6),(51,56),2)))
def lock(a,who,p0,p1,p2,w):
    h,wd=a.shape[:2];Y,X=np.mgrid[0:h,0:wd]+.5;best=np.full((h,wd),99.);U=np.zeros((h,wd));side=np.zeros((h,wd));messy=who=='man'
    for n in range(41):
        u=n/40;x,y=((1-u)**2*p+2*u*(1-u)*q+u*u*r for p,q,r in zip(p0,p1,p2));dx,dy=(2*(1-u)*(q-p)+2*u*(r-q) for p,q,r in zip(p0,p1,p2));m=math.hypot(dx,dy) or 1
        d=np.hypot(X-x,Y-y);k=d<best;best[k]=d[k];U[k]=u;c=((X-x)*dy-(Y-y)*dx)/m;c=c if dx>0 or dx==0 and dy<0 else -c;side[k]=c[k]          # above nought: the side the light comes from
    r=w*np.minimum(1,.55+U*1.4)*(np.clip((1-U)/.62,0,1)**.7 if messy else np.clip((1-U)/.3,.45,1));m=best<=r;s=side/np.maximum(r,.4)
    lv=np.where(s<-.62,0,np.where(s<-.2,1,np.where(s<.35,2,3)));lv=np.where((lv==3)&(U>.3)&(U<.62)&(s>.45),4,lv)
    if not messy:lv=np.where((lv<2)&(s>-.8),lv+1,np.maximum(lv,1))          # fair hair has light shadows
    for i,q in enumerate('abcde'):a[m&(lv==i)]=hexa(C[who][q])+(255,)
def crown(a,who):
    """the upper part of the head without a hat, over what is there; fringe and face stay those of his picture"""
    h,w=a.shape[:2];Y,X=np.mgrid[0:h,0:w];face=(Y>=(49 if who=='man' else 49))&(X>=(55 if who=='man' else 52))|(Y>=52)&(X>=52);keep=a.copy();o=np.zeros_like(a)
    base=((X+.5-59.6)/12.2)**2+((Y+.5-49.5)/12)**2<1;o[base&(Y<54)]=hexa(C[who]['b' if who=='man' else 'c'])+(255,)
    for q in LOCKS[who]:lock(o,who,*q)
    if who=='woman':o[~base&(Y<49)]=0          # smooth outside
    on=o[...,3]>0;o[grow(on)&~on]=K+(255,);z=face&(keep[...,3]>0);o[z]=keep[z]
    low=(Y>=50)&(o[...,3]==0);o[low]=keep[low]          # ear, nape and what hangs there
    return o
def face(a,src):
    """the face the knight was painted with, as it is: every head without his hat has the same one. src: his head with the hat on and the same expression"""
    m=np.zeros(a.shape[:2],bool);m[50:60,57:70]=True;m&=(a[...,3]>0)&(src[...,3]>0);a[m]=src[m];return a
NEAR=dict(man=(51,55,58,64),woman=(51,55,58,64));MOUTH=dict(man=(58,60,61,65),woman=(58,60,62,66))
def shown(part,p,n,c):
    """the head as it lies in the pose. A small tilt is left away, as it would only blur the face; at a bigger one the eye and the mouth are set in again as they are drawn"""
    deg=p.he;pin=(59,61)
    if abs(deg)<=5:deg=0
    part(n,deg,pin,p.neck)
    if not deg or abs(deg)>45 or p.q['flip']=='head':return
    a=p.P[n].a
    for y0,y1,x0,x1 in(NEAR[p.who],MOUTH[p.who]):
        m=((x0+x1+1)/2,(y0+y1+1)/2);v=spin(m[0]-pin[0],m[1]-pin[1],deg);x,y=round(p.neck[0]+v[0]-(x1-x0+1)/2),round(p.neck[1]+v[1]-(y1-y0+1)/2);b=a[y0:y1+1,x0:x1+1]
        if y<0 or x<0 or y+b.shape[0]>c.h or x+b.shape[1]>c.w:continue
        k=b[...,3]>0;c.a[y:y+b.shape[0],x:x+b.shape[1]][k]=b[k]
# from behind: the middle is x 34, the whorl a little to the left; hers parted and gathered into the braid
BACK=dict(man=(((34,20),(27,15),(22,17.5),2.8),((35,20),(40,14),(45.6,17),2.8),((33,19),(29,13),(29.4,10.6),2.6),((35,19),(35,13),(36.8,10.4),2.6),((37,20),(41,13),(42.4,12),2.4),
        ((31,22),(21,23),(19,29),3),((37,22),(47,23),(49,28.4),3),((29,27),(20,31),(19,38),3),((39,27),(48,30),(49.2,37.4),3),((27,34),(22,39),(21.6,44),2.8),((41,34),(46,39),(46.8,43.6),2.8),((36,33),(41,39),(41,46),3),((31,33),(26,40),(28,46.4),3),((33.6,34),(33,40),(35,47),3),
        ((36.6,22),(43,28),(43.6,37),3),((31.6,22),(24.6,28),(25,37),3),((35.4,22.6),(39.6,29),(37.6,38.4),3),((33,22.6),(29.4,30),(31.4,38.6),3),((34.4,21),(35.6,27),(33.6,33),2.4)),
    woman=(((33,16),(22,20),(24,37),3.2),((35,16),(46,20),(44,37),3.2),((33,17),(25.4,24),(28,40),3),((35,17),(42.6,24),(40,40),3),((33.4,18),(29,27),(31.6,43),2.7),((34.6,18),(39,27),(36.4,43),2.7),((23.6,33),(25,41),(33,45),2.6),((44.4,33),(43,41),(35,45),2.6)))
def behind(low,who):
    """his own hair from behind, over ears and neck (low)"""
    h,w=low.shape[:2];Y,X=np.mgrid[0:h,0:w];o=np.zeros_like(low);man=who=='man'
    dome=((X+.5-34)/(11.8 if man else 12))**2+((Y+.5-(27.4 if man else 28))/(13 if man else 13.4))**2<1;dome|=(abs(X+.5-34)<(11.4 if man else 12-np.maximum(0,Y-38)*1.1))&(Y>=27)&(Y<=(40 if man else 46));o[dome]=hexa(C[who]['b'])+(255,)
    for q in BACK[who]:lock(o,who,*q)
    if not man:o[~dome]=0;z=(low[...,3]>0)&(Y>=41);o[Y>=41]=0;o[z]=low[z]          # below the crown: as it was painted, drawn together into the braid
    on=o[...,3]>0;o[grow(on)&~on]=K+(255,);k=(o[...,3]==0)&(low[...,3]>0);o[k]=low[k];return o
def braid(a):
    """her braid as it was painted on the knight's back: the band round it is brown instead of purple, and the edge of the cape beside it goes"""
    a=a.copy();h,w=a.shape[:2];Y,X=np.mgrid[0:h,0:w];p=(a[...,3]>0)&(a[...,2].astype(int)>a[...,1].astype(int)+12);band=p&(abs(X-33.5)<3.6)&(Y>=56);a[p&~band]=0;a[band]=hexa('7a4526')+(255,)
    c=Canvas(w,h,h);c.a=a;c.clean(ground=False,loose=6);return c.a
