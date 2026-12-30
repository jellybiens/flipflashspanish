"""the hero for the snow from behind, man and woman, for hero_back.py, drawn like the figure from the side (outfit_snow.py, drawn.py); the hair is the hero's own"""
from drawn import *
import outfit_snow as o
FUR,WH,TR,BR=o.FUR,o.WH,o.TR,o.BR;SIZE=(68,128);SHOULDER=(15.5,-70)
def new():c=Canvas(*SIZE,SIZE[1]);return c,Pen(c)
def pieces(who,hair):
    P=dict(hair);w=who=='woman';c,pen=new()
    pen.shape([(23.4,74),(44.6,74),(47.6,83),(49.4,93),(18.6,93),(20.4,83)],FUR,'fur',(22,74));pen.shape([(18,91),(22,93),(26,91),(30,93.4),(34,91.4),(38,93.4),(42,91.2),(46,93),(50,91)]+ragged((51,96.4),(17,96.4),7,(3.4,2,3.6,2.4),(0,1)),WH,'fur',(18,91))
    pen.shape([(22,48),(46,48),(49,53),(47.6,63),(45,73),(23,73),(20.4,63),(19,53)],FUR,'fur',(20,48));pen.shape([(22.8,71),(45.2,71),(45.6,75.2),(22.4,75.2)],BR)
    pen.shape([(28,42.6),(40,42.6),(46,46.4),(49.6,51.6)]+ragged((50,56),(18,56),7,(3.6,2.2,4.4,3,3.8),(0,1))+[(18.4,51.6),(22,46.4)],WH,'fur',(20,46));P['body']=Part(c.a)
    d,q=new();q.shape([(25.6,51.4),(29,48.4),(34.6,48.2),(39.6,51.4),(42,56)]+ragged((41.6,61),(26,59.6),4,(3.6,2,3.8,2.4),(0,1)),FUR,'fur',(28,48));P['rp']=Part(d.a);P['lp']=Part(d.a[:,::-1])
    c,pen=new();pen.limb((29.6,88),(26.4,106),6,5.2,TR);pen.limb((26,106),(25.4,115),4.8,4.6,BR);f=pen.shape([(20,113),(30,113),(31.2,117),(31.2,120.6),(19,120.6),(19,117)],BR);j=inside([(21.6,110),(29.4,110),(29.4,114.6),(21.6,114.6)],*SIZE);c.a[j&dark(c.a)]=hexa(BR[1])+(255,)
    for x in range(19,32):pen.dot(x,117,BR[0],f)
    pen.shape([(20,103),(32.2,104)]+ragged((32.8,108),(19.4,107.4),4,(2.8,1.4,2.6,1.4),(0,1)),FUR,'fur',(20,103));c.a[121:]=0;P['ll']=Part(c.a);P['rl']=Part(c.a[:,::-1])
    # the hat, its band of fur
    c,pen=new();a=hair['bare'].a.copy();a[:26]=0;c.a=a;pen.shape([(22.4,29),(22.6,21),(26,16.4),(31,14.6),(37,14.6),(42,16.4),(45.4,21),(45.6,29)],BR);pen.shape([(20.4,24.6),(27,25.8),(34,26.2),(41,25.8),(47.6,24.6),(48,31)]+ragged((47.6,32.4),(20.4,32.4),7,(1.8,1,2,1.2),(0,1))+[(20,31)],WH,'fur',(20,24));P['head']=Part(c.a);return P
def arm(c,who,s,e,h):
    pen=Pen(c);k=.88 if who=='woman' else 1;pen.limb(s,e,5.4*k,5.4*k,FUR,'fur');pen.limb(e,between(e,h,.6),5.4*k,5*k,FUR,'fur',ends=(1,0))
    d=math.dist(e,h) or 1;ux,uy=(h[0]-e[0])/d,(h[1]-e[1])/d;q=lambda x,t:(e[0]+ux*t-uy*x,e[1]+uy*t+ux*x);pen.shape([q(5.4*k,d*.42),q(-5.4*k,d*.42)]+ragged(q(-5.8*k,d*.7),q(5.8*k,d*.7),3,(2.2,1,2),(ux,uy)),WH,'fur',e);hand(c,who,h)
def hand(c,who,h):
    pen=Pen(c);x,y=round(h[0]),round(h[1]);m=np.hypot(pen.X-x+.5,pen.Y-y)<(4.4 if who=='woman' else 4.9);l=1.02-.055*np.hypot(pen.X-x-.6,pen.Y-y+1)**1.75;pen.fill(m,np.minimum(2,pen.light(np.maximum(l,.2))),BR)
def shield(c,at,turn):o.shield_(c,at,turn,1,True)
