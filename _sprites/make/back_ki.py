"""who fights with ki, from behind (outfit_ki.py): the hood lies on the back, a round sign under it"""
from back_wear import *
import outfit_ki as o
WHITE,COAL,YEL,KI,BROWN=o.WHITE,o.COAL,o.YEL,o.KI,o.BROWN;arm,_,shield=limb(o)
def hand(c,who,h):o.now=NOW(who);o.lit_(c,h,270)
def pieces(who,hair):
    P=dict(hair);w=who=='woman';M=KI[who];c,pen=new();trunk(pen,COAL,COAL,w);b=66 if w else 74
    m=pen.shape(both([(24.4,46.6),(21+w,52),(22.4+w,61),(23.6+w,b)]),WHITE);pen.fill(m&(pen.Y>=b-3),np.full(m.shape,2),YEL,line=False);belt(pen,BROWN,w);pouch(pen,BROWN[1],BROWN[2],BROWN[0],YEL[2])
    d=np.hypot(pen.X+.5-34,pen.Y+.5-(61.6 if w else 64));pen.fill(d<(2.9 if w else 4.4),np.where(d<(1.2 if w else 2),3,1),COAL,line=False);pen.fill(d<(1.7 if w else 2.6),np.where(d<1.2,3,2),M,line=False)
    pen.shape([(26,43),(42,43),(45.4,47),(44,53),(39,57),(34,58.6),(29,57),(24,53),(22.6,47)],WHITE);pen.shape([(28,43),(40,43),(41.4,47),(38,50),(34,51.2),(30,50),(26.6,47)],YEL);P['body']=Part(c.a);k=.9 if w else 1
    c,q=new();m=q.shape([(28,52.6),(30.6,49.6),(36.4,49.2),(39.8,52),(40.4,56.6),(38,59.6),(31,59.8),(27.6,57)],COAL if not w else WHITE);q.fill(m&(q.Y>=54)&(q.Y<56),np.full(m.shape,2),YEL,line=False);P['rp']=Part(c.a);P['lp']=Part(c.a[:,::-1])
    def more(pen):
        n=np.ones((pen.c.h,pen.c.w),bool)&~dark(pen.c.a)
        for y in range(92,109):x=25.4-(y-92)*.2;pen.dot(x,y,YEL[2],n);pen.dot(x+1,y,YEL[1],n)
    legs(P,k,COAL,WHITE,116,more,COAL)
    def band(pen):
        pen.shape([(21.4,25.4),(28,27),(40,27),(46.6,25.4),(46.8,29.4),(40,31.2),(28,31.2),(21.2,29.4)],COAL);pen.shape([(34,30),(37,30),(40.6,38),(37.4,40),(35,35)],COAL);pen.shape([(31,30),(34,30),(32.6,38),(29.4,37)],COAL);pen.stamp(31,27,('mhhm','mmmm'),dict(m=M[1],h=M[3]))
    P['head']=hat(hair,band);return P
