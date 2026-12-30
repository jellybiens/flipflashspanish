"""the caveman and the cavewoman from behind, for hero_back.py, drawn like the figure from the side (outfit_caveman.py, drawn.py); the hair is the hero's own"""
from drawn import *
import outfit_caveman as o
CR,BR,OR,BONE=o.CR,o.BR,o.OR,o.BONE;SIZE=(68,128);SHOULDER=(15,-70)
B4,B3=('.##.','####','###.','.#..'),('##.','###','.#.')
def new():c=Canvas(*SIZE,SIZE[1]);return c,Pen(c)
def pieces(who,hair):
    """hair: his own, all of it, and her tail"""
    P=dict(hair);w=who=='woman';c,pen=new()
    s=pen.shape([(25.5,74),(42.5,74),(45.6,83),(47.4,92),(20.6,92),(22.4,83)],OR)
    hem=pen.shape([(20,90),(22,92),(25,90),(28,92.4),(31,90.4),(34,92.4),(37,90.2),(40,92.4),(43,90),(46,92),(48,90)]+ragged((49,95),(19,95),7,(3.4,2,3.6,2.4),(0,1)),CR,'fur',(20,90))
    m=pen.shape([(24.5,47),(43.5,47),(46,52),(44.6,62),(42.4,72.5),(25.6,72.5),(23.4,62),(22,52)],OR)
    for x,y,b in((27,61,B4),(37,64,B4),(32,55,B3),(40,56,B3),(31,68,B3)):pen.stamp(x,y,b,{'#':o.SPOT},False,only=m)
    for x,y,b in((27,79,B4),(37,78,B4),(32,85,B3),(24,86,B3),(41,85,B4)):pen.stamp(x,y,b,{'#':o.SPOT},False,only=s&~hem)
    pen.shape([(25,71.5),(43,71.5),(43.4,75.4),(24.6,75.4)],BR)
    if w:          # bare shoulders, one strap over the left one
        pen.shape([(27,43),(41,43),(43,47.4),(47,50.6),(46,60),(38,58),(22.6,54),(21,50.6),(25,47.4)],SKIN);pen.shape([(20.6,49.4),(24.6,47),(34,52),(46,58)]+ragged((46,61),(21.6,53.6),7,(1.6,.4,1.4,.6),(0,1)),CR,'fur',(21,49))
        for x in(33,34):pen.dot(x,50,'d9ab7f')
    else:
        pen.shape([(29,42),(39,42),(39,48),(29,48)],SKIN);pen.shape([(25,45.4),(30,47.4),(38,47.4),(43,45.4),(48,48.6),(49.6,53)]+ragged((49,57),(19,57),7,(3.6,2.2,4.4,3,3.8),(0,1))+[(18.4,53),(20,48.6)],CR,'fur',(20,46))
        d,q=new();q.shape([(25.6,51.4),(29,49),(34,49),(38.8,51.6),(41,56)]+ragged((40.6,60.6),(26.6,59),4,(3.4,2,3.6,2.2),(0,1)),CR,'fur',(28,48));P['rp']=Part(d.a);P['lp']=Part(d.a[:,::-1])
    P['body']=Part(c.a);c,pen=new();pen.limb((29.6,88),(26.6,104),5.4,4.8,SKIN);pen.limb((26,108),(25.4,115),4.2,4.2,BR)
    f=pen.shape([(20.6,113),(29.4,113),(30.6,117),(30.6,120.6),(19.6,120.6),(19.6,117)],BR);k=inside([(21.6,110),(28.8,110),(28.8,114.6),(21.6,114.6)],*SIZE);c.a[k&dark(c.a)]=hexa(BR[1])+(255,)
    for x in range(20,30):pen.dot(x,117,o.SEAM,f)
    pen.shape([(20.8,103),(31.6,104)]+ragged((32,107),(20.2,106.4),4,(2.8,1.4,2.6,1.4),(0,1)),CR,'fur',(20,103));c.a[121:]=0;P['ll']=Part(c.a);P['rl']=Part(c.a[:,::-1])
    # the skull from behind: smooth, with its seams
    c,pen=new();a=hair['bare'].a.copy();a[:24]=0;c.a=a;m=pen.shape([(22,30),(21,25),(22.4,19.6),(26,16),(31,14.6),(37,14.6),(42,16),(45.6,19.6),(47,25),(46,30),(44.6,33.4),(42,31),(39.4,33.6),(36.6,31),(34,33.6),(31.4,31),(28.6,33.6),(26,31),(23.4,33.4)],BONE)
    for x,y in((34,17),(33,18),(34,19),(34,20),(33,21),(32,22),(35,21),(36,22),(31,23),(37,23)):pen.dot(x,y,BONE[0],m)
    P['head']=Part(c.a);return P
def arm(c,who,s,e,h):
    pen=Pen(c);w=who=='woman';g=.84 if w else 1;pen.limb(s,e,3.9 if w else 5,3.5 if w else 4.6,SKIN)
    if w and s[0]>c.w/2:pen.limb(between(s,e,.42),between(s,e,.72),4.1,4,BR,ends=(0,0))
    d=math.dist(e,h) or 1;ux,uy=(h[0]-e[0])/d,(h[1]-e[1])/d;q=lambda x,t:(e[0]+ux*t-uy*x,e[1]+uy*t+ux*x);m=pen.limb(between(e,h,.15),between(e,h,.86),4.6*g,4.3*g,BR,ends=(0,1));pen.across(e,h,4.6*g,.66,o.SEAM,m)
    pen.shape([q(5.2*g,-1),q(-5.2*g,-1)]+ragged(q(-5.7*g,3),q(5.7*g,3),3,(2.6,1.4,2.4),(ux,uy)),CR,'fur',e);hand(c,who,h)
def hand(c,who,h):
    pen=Pen(c);x,y=round(h[0]),round(h[1]);m=np.hypot(pen.X-x+.5,pen.Y-y)<(4.2 if who=='woman' else 4.75);l=1.02-.055*np.hypot(pen.X-x-.6,pen.Y-y+1)**1.75;pen.fill(m,np.minimum(2,pen.light(np.maximum(l,.2))),SKIN)
def shield(c,at,turn):
    """the hollow of the shell, in its ring of bones, with a strap for the arm"""
    pen=Pen(c);d=np.hypot(pen.X+.5-at[0],pen.Y+.5-at[1]);w=np.degrees(np.arctan2(pen.Y+.5-at[1],pen.X+.5-at[0]))-turn;ring=d<=14
    for g in range(0,360,60):
        for z in(-7,7):a=math.radians(g+30+z+turn);ring|=np.hypot(pen.X+.5-at[0]-14.2*math.cos(a),pen.Y+.5-at[1]-14.2*math.sin(a))<2.1
    pen.fill(ring,np.where(pen.Y<at[1]-6,3,2),BONE);seam=ring&(d>11.6)&(np.abs(w%60-30)<4)&(d<14);c.a[seam]=hexa(BONE[0])+(255,);pen.fill(d<=11,np.where(d>8.6,0,np.where(pen.Y<at[1]-2,0,1)),BR,line=True)
    q=lambda x,y:tuple(a+b for a,b in zip(at,spin(x,y,turn)));pen.limb(q(-8,0),q(8,-1.6),1.7,1.7,CR,ends=(0,0))
