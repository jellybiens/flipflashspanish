"""the space hero from behind, man and woman, for hero_back.py, drawn like the figure from the side (outfit_scifi.py, drawn.py); the hair is the hero's own"""
from drawn import *
from back_wear import NOW
import outfit_scifi as o
NAVY,WHITE,LIGHT,GREY,MARK=o.NAVY,o.WHITE,o.LIGHT,o.GREY,o.MARK;SIZE=(68,128);SHOULDER=(15,-70)
def new():c=Canvas(*SIZE,SIZE[1]);return c,Pen(c)
def pieces(who,hair):
    P=dict(hair);w=who=='woman';M=MARK[who];c,pen=new()
    pen.shape([(24.6,74),(43.4,74),(45,81),(45,96),(23,96),(23,81)],NAVY);c.a[88:]=0          # open below: suit and legs are one
    for y in range(81,88):pen.dot(34,y,NAVY[0])
    pen.shape([(24.4,47),(43.6,47),(47,52),(45,62),(42.4,73),(25.6,73),(23,62),(21,52)],NAVY)
    pen.shape([(29,42),(39,42),(40,48),(28,48)],M)
    b=pen.shape([(22,49),(28,46.4),(40,46.4),(46,49),(47,54),(44.4,61),(38,65.6),(30,65.6),(23.6,61),(21,54)],WHITE)
    for x,y in((27,52),(41,52)):pen.fill(b&(abs(pen.X-x)<1)&(abs(pen.Y-y-1)<3),np.full(b.shape,1),LIGHT,line=False)
    for x in range(30,39):pen.dot(x,57,WHITE[0],b)
    pen.fill(b&(abs(pen.X+.5-34)<2)&(abs(pen.Y-61)<1),np.full(b.shape,2),LIGHT,line=False)
    pen.shape([(24.6,71.6),(43.4,71.6),(43.8,75.4),(24.2,75.4)],WHITE);pen.stamp(40,75,('mmmm','llll','mmmm','dddd'),dict(m=M[2],l=M[3],d=M[1]))
    P['body']=Part(c.a);k=.9 if w else 1
    d,q=new();m=q.shape([(27.4*1,52),(30,49),(36,48.6),(40,51),(41,56),(39,60),(31,60.4),(27.4,58)] if not w else [(28.6,52.6),(31,50),(36,49.8),(39,52),(39.8,56),(38,59.4),(31.6,59.6),(28.6,57.6)],WHITE);q.fill(m&(np.hypot(q.X+.5-34.6,q.Y+.5-54.6)<2.5),np.where(q.Y<55,2,1),M,line=False);P['rp']=Part(d.a);P['lp']=Part(d.a[:,::-1])
    # the strap of the goggles, over his hair
    c,pen=new();c.a=hair['bare'].a.copy();s=pen.shape([(21.6,25.4),(28,27),(40,27),(46.4,25.4),(46.8,29.6),(40,31.4),(28,31.4),(21.2,29.6)],GREY)
    pen.stamp(31,27,('wwwwww','wgwwgw','wwwwww'),dict(w=GREY[3],g=GREY[0]));P['head']=Part(c.a);return P
def arm(c,who,s,e,h):o.now=NOW(who);o.arm(c,s,e,h,'back');hand(c,who,h)          # as from the side
def hand(c,who,h):
    pen=Pen(c);x,y=round(h[0]),round(h[1]);m=np.hypot(pen.X-x+.5,pen.Y-y)<(4.15 if who=='woman' else 4.7);l=1-.055*np.hypot(pen.X-x-.6,pen.Y-y+1)**1.75;pen.fill(m,np.minimum(2,pen.light(np.maximum(l,.2))),NAVY)
def shield(c,at,turn):o.shield_(c,at,turn,1,True)
