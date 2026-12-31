"""the hero for the snow from behind, man and woman, for hero_back.py, drawn like the figure from the side (outfit_snow.py, drawn.py); the hair is the hero's own"""
from drawn import *
from back_wear import NOW
import outfit_snow as o
FUR,WH,TR,BR=o.FUR,o.WH,o.TR,o.BR;SIZE=(68,128);SHOULDER=(15.5,-70)
def new():c=Canvas(*SIZE,SIZE[1]);return c,Pen(c)
def pieces(who,hair):
    P=dict(hair);w=who=='woman';c,pen=new()
    pen.shape([(23.4,74),(44.6,74),(47.6,83),(49.4,93),(18.6,93),(20.4,83)],FUR,'fur',(22,74));pen.shape([(18,91),(22,93),(26,91),(30,93.4),(34,91.4),(38,93.4),(42,91.2),(46,93),(50,91)]+ragged((51,96.4),(17,96.4),7,(3.4,2,3.6,2.4),(0,1)),WH,'fur',(18,91))
    pen.shape([(22,48),(46,48),(49,53),(47.6,63),(45,73),(23,73),(20.4,63),(19,53)],FUR,'fur',(20,48));pen.shape([(22.8,71),(45.2,71),(45.6,75.2),(22.4,75.2)],BR)
    pen.shape([(28,42.6),(40,42.6),(46,46.4),(49.6,51.6)]+ragged((50,56),(18,56),7,(3.6,2.2,4.4,3,3.8),(0,1))+[(18.4,51.6),(22,46.4)],WH,'fur',(20,46));P['body']=Part(c.a)
    d,q=new();q.shape([(25.6,51.4),(29,48.4),(34.6,48.2),(39.6,51.4),(42,56)]+ragged((41.6,61),(26,59.6),4,(3.6,2,3.8,2.4),(0,1)),FUR,'fur',(28,48));P['rp']=Part(d.a);P['lp']=Part(d.a[:,::-1])
    # the hat, its band of fur
    c,pen=new();a=hair['bare'].a.copy();a[:26]=0;c.a=a;pen.shape([(22.4,29),(22.6,21),(26,16.4),(31,14.6),(37,14.6),(42,16.4),(45.4,21),(45.6,29)],BR);pen.shape([(20.4,24.6),(27,25.8),(34,26.2),(41,25.8),(47.6,24.6),(48,31)]+ragged((47.6,32.4),(20.4,32.4),7,(1.8,1,2,1.2),(0,1))+[(20,31)],WH,'fur',(20,24));P['head']=Part(c.a);return P
def arm(c,who,s,e,h):o.now=NOW(who);o.arm(c,s,e,h,'back');hand(c,who,h)          # as from the side
def hand(c,who,h):
    pen=Pen(c);x,y=round(h[0]),round(h[1]);m=np.hypot(pen.X-x+.5,pen.Y-y)<(4.4 if who=='woman' else 4.9);l=1.02-.055*np.hypot(pen.X-x-.6,pen.Y-y+1)**1.75;pen.fill(m,np.minimum(2,pen.light(np.maximum(l,.2))),BR)
def shield(c,at,turn):o.shield_(c,at,turn,1,True)
