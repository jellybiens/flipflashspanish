"""his and her head as the knight has it, for every outfit: the hair without a hat, from the side and from behind, and a face that stays sharp however the head is turned"""
from hero_rig import *
# the tones of the hair under the knight's hat, from dark to light, for the locks seen from behind
C=dict(man=dict(zip('#abcde',('060103','2d1812','2d1812','4f2f1b','4f2f1b','6b3f26'))),woman=dict(zip('#abcde',('040102','875430','bd8342','bd8342','eec963','eec963'))))
def lock(a,who,p0,p1,p2,w):
    h,wd=a.shape[:2];Y,X=np.mgrid[0:h,0:wd]+.5;best=np.full((h,wd),99.);U=np.zeros((h,wd));side=np.zeros((h,wd));messy=who=='man'
    for n in range(41):
        u=n/40;x,y=((1-u)**2*p+2*u*(1-u)*q+u*u*r for p,q,r in zip(p0,p1,p2));dx,dy=(2*(1-u)*(q-p)+2*u*(r-q) for p,q,r in zip(p0,p1,p2));m=math.hypot(dx,dy) or 1
        d=np.hypot(X-x,Y-y);k=d<best;best[k]=d[k];U[k]=u;c=((X-x)*dy-(Y-y)*dx)/m;c=c if dx>0 or dx==0 and dy<0 else -c;side[k]=c[k]          # above nought: the side the light comes from
    r=w*np.minimum(1,.55+U*1.4)*(np.clip((1-U)/.62,0,1)**.7 if messy else np.clip((1-U)/.3,.45,1));m=best<=r;s=side/np.maximum(r,.4)
    lv=np.where(s<-.62,0,np.where(s<-.2,1,np.where(s<.35,2,3)));lv=np.where((lv==3)&(U>.3)&(U<.62)&(s>.45),4,lv)
    if not messy:lv=np.where((lv<2)&(s>-.8),lv+1,np.maximum(lv,1))          # fair hair has light shadows
    for i,q in enumerate('abcde'):a[m&(lv==i)]=hexa(C[who][q])+(255,)
# the crown, which the knight's hat hides: drawn by hand in the tones of the hair one sees under it. column and row of its corner; # line, a dark, b middle, c light, _ nothing, . what is there already
TOP=dict(man=(45,35,"""
_____________##____###______
_________##_#bb####bb#______
________#bb#bbccbbbbbb##____
____###_#abbbcccbbbbbbbb#___
____#ab##abbccbbbbbbbbbbb#__
_____#aabbbbbbbbbaabbbbbb#__
___##aabbbbabbbbaabbbcccbb#_
__#aaabbbbaabbbbabbbcccbbb#_
___##abbbaabbbbaabbbccbbbbb#
___#aabbbabbbbbabbbbbbbabbb#
__#aabbbaabbbbaabbbbbbaabbb#
_#aaabbaabbbbaabbbbabbabbbb#
__##aabaabbbbabbbb.......bb#
__#aaaaabbbaab...............
__#aaaaabb..................
_#aaaaa.....................
_##aa.......................
"""),woman=(45,36,"""
__________########__________
________##cccccccc##________
______##cccccccccccc##______
_____#cccccccccccccbcc#_____
____#bcccccccccccbbcccc#____
___#bcccccccccbbbccccbcc#___
___#bccccccbbbccccccccbcc#__
__#bbccccbbccccccccccccbc#__
__#bbcccbbcccccccbbcccccbc#_
__#bbccbbcccccbbbbcccbccbc#_
__#bbcbbccccbbcccccccbcabcc#
__#bbbbbcccbbcccbb.........#
__#bbbbccccbb...............
__#bbbbcbb..................
__#bb.......................
__#.........................
__#.........................
__##........................
___##.......................
____#.......................
___#........................
"""))
TONES=dict(man=('060103','2d1812','4f2f1b','6b3f26'),woman=('040102','875430','bd8342','eec963'))
def crown(a,who):
    """the head without a hat: all that one sees under the knight's hat stays as it was painted - fringe, face, ear, nape - and only the crown is new. a: his head with the hat on"""
    o=a.copy();b=a[...,:3].astype(int);h,w=a.shape[:2];Y,X=np.mgrid[0:h,0:w];x0,y0,rows=TOP[who];rows=rows.split()
    o[(a[...,3]>0)&(b[...,2]>b[...,1]+14)&(b[...,0]>b[...,1]+4)&((X<60)|(X>71))|(Y<47)|(X<47)&(Y<56)|(X<48)&(Y<54)|(X>71)&(Y<48)|(X>73)&(Y<51)]=0          # the hat
    if who=='man':o[58,56]=hexa(TONES[who][2])+(255,)          # a dot of the cape at his jaw
    if who=='woman':o[48:54,72]=hexa(TONES[who][0])+(255,);o[48:54,73]=0          # the lock before her brow, which stood out under the brim
    for j,row in enumerate(rows):
        for i,q in enumerate(row):
            if q!='.':o[y0+j,x0+i]=0 if q=='_' else hexa(TONES[who]['#abc'.index(q)])+(255,)
    return o
NEAR=dict(man=(51,55,58,64),woman=(51,55,58,64));MOUTH=dict(man=(58,60,61,65),woman=(58,60,62,66))
def shown(part,p,n,c,deg=None,pin=(59,61),off=(0,0)):
    """the head as it lies in the pose. A small tilt is left away, as it would only blur the face; at a bigger one the eye and the mouth are set in again as they are drawn"""
    deg=p.he if deg is None else deg
    if abs(deg)<=5:deg=0
    part(n,deg,pin,p.neck)
    if not deg or abs(deg)>45 or p.q['flip']=='head':return
    a=p.P[n].a
    for y0,y1,x0,x1 in(NEAR[p.who],MOUTH[p.who]):
        y0,y1,x0,x1=y0+off[1],y1+off[1],x0+off[0],x1+off[0]
        m=((x0+x1+1)/2,(y0+y1+1)/2);v=spin(m[0]-pin[0],m[1]-pin[1],deg);x,y=round(p.neck[0]+v[0]-(x1-x0+1)/2),round(p.neck[1]+v[1]-(y1-y0+1)/2);b=a[y0:y1+1,x0:x1+1]
        if y<0 or x<0 or y+b.shape[0]>c.h or x+b.shape[1]>c.w:continue
        k=b[...,3]>0;c.a[y:y+b.shape[0],x:x+b.shape[1]][k]=b[k]
# from behind: the middle is x 34, the whorl a little to the left; hers parted and gathered into the braid
BACK=dict(man=(((30,24),(24,29),(24.6,41),3.4),((38,24),(44,29),(43.4,41),3.4),((31,30),(27,37),(29,46),3.2),((37,30),(41,37),(39,46),3.2),((34.4,30),(33.4,38),(34.4,47),3.2),((34,20),(26,16),(23.4,24),3),((35,20),(42,16),(44.6,24),3),((33,21),(28,26),(28,36),3),((36,21),(41,26),(40,36),3),((34.6,21),(36,28),(33.6,37),3)),
    woman=(((33,16),(22,20),(24,37),3.2),((35,16),(46,20),(44,37),3.2),((33,17),(25.4,24),(28,40),3),((35,17),(42.6,24),(40,40),3),((33.4,18),(29,27),(31.6,43),2.7),((34.6,18),(39,27),(36.4,43),2.7),((23.6,33),(25,41),(33,45),2.6),((44.4,33),(43,41),(35,45),2.6)))
def behind(low,who):
    """his own hair from behind, over ears and neck (low)"""
    h,w=low.shape[:2];Y,X=np.mgrid[0:h,0:w];o=np.zeros_like(low);man=who=='man'
    dome=((X+.5-34)/(11.6 if man else 12))**2+((Y+.5-(28 if man else 28))/(12.6 if man else 13.4))**2<1;dome|=(abs(X+.5-34)<(11.4 if man else 12-np.maximum(0,Y-38)*1.1))&(Y>=27)&(Y<=(37 if man else 46));o[dome]=hexa(C[who]['b'])+(255,)
    if man:          # short: the ears are free, and it ends in a round nape
        short=(Y<33)&dome|(Y>=33)&(Y<=41)&(abs(X+.5-34)<9.4-np.maximum(0,Y-38)*.9);o[:]=0;o[short]=hexa(C[who]['b'])+(255,)
    low=low.copy();low[(Y>=(41 if man else 44))&(abs(X+.5-34)>(8 if man else 10))]=0          # the straps of the pack he had
    for q in BACK[who]:lock(o,who,*q)
    if man:o[~short&(Y>=31)]=0
    if not man:o[~dome]=0;z=(low[...,3]>0)&(Y>=41);o[Y>=41]=0;o[z]=low[z]          # below the crown: as it was painted, drawn together into the braid
    on=o[...,3]>0;o[grow(on)&~on]=K+(255,);k=(o[...,3]==0)&(low[...,3]>0);o[k]=low[k];return o
def braid(a):
    """her braid as it was painted on the knight's back: the band round it is brown instead of purple, and the edge of the cape beside it goes"""
    a=a.copy();h,w=a.shape[:2];Y,X=np.mgrid[0:h,0:w];p=(a[...,3]>0)&(a[...,2].astype(int)>a[...,1].astype(int)+12);band=p&(abs(X-33.5)<3.6)&(Y>=56);a[p&~band]=0;a[band]=hexa('7a4526')+(255,)
    c=Canvas(w,h,h);c.a=a;c.clean(ground=False,loose=6);return c.a
