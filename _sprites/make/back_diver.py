"""the diver from behind (outfit_diver.py): helmet, hose and two tanks"""
from back_wear import *
import outfit_diver as o
NAVY,BRASS,CREAM,RUB,STRAP,BOOT=o.NAVY,o.BRASS,o.CREAM,o.RUB,o.STRAP,o.BOOT;arm,hand,shield=limb(o)
def pieces(who,hair):
    P=dict(hair);P.pop('tail',None);w=who=='woman';c,pen=new();m=trunk(pen,NAVY,CREAM,w);S=STRAP[who]
    for a,b in(((25,49),(42,71)),((43,49),(26,71))):
        for i in range(60):x,y=between(a,b,i/60);pen.dot(x,y,S[2],m);pen.dot(x+1,y,S[1],m)
    belt(pen,BOOT,w);pouch(pen,BOOT[2],BOOT[3],BOOT[1],BRASS[3],41,75)
    for x in(28.6,39.4):
        pen.limb((x,48),(x,50),1.8,1.8,BRASS);t=pen.limb((x,55.4),(x,75),4.7,4.7,BRASS)
        for y in(57,58,72,73):pen.across((x-5,y),(x+5,y),0,0,BRASS[0],t);[pen.dot(i,y,BRASS[1] if y%2 else BRASS[0],t) for i in range(int(x)-5,int(x)+6)]
    pen.shape([(24,63),(44,63),(44,66.4),(24,66.4)],S);pen.shape([(31.6,62),(36.4,62),(36.4,67.4),(31.6,67.4)],BRASS)
    pen.shape([(24,45.4),(28,43),(40,43),(44,45.4),(43,49),(25,49)],BRASS);P['body']=Part(c.a)
    c,q=new();q.limb((34,53.4),(34,55),5.2,5,NAVY);q.stamp(31,51,('...w...','..w.w..','.wwwww.','...w...','w..w..w','.wwwww.','...w...'),dict(w=CREAM[3]),False);P['rp']=Part(c.a);P['lp']=Part(c.a[:,::-1])
    legs(P,.93 if w else 1,CREAM,BOOT,106,lambda pen:pen.shape([(20.8,103.6),(31.6,103.6),(31.2,106.8),(20.8,106.8)],BRASS))
    c,pen=new();x,y=pen.X+.5-34,pen.Y+.5-30;d=np.hypot(x,y);pen.limb((32,16),(36,16),2.3,2.3,BRASS)
    for i in(-1,1):pen.limb((34+i*13.6,31),(34+i*14,31),3.4,3.4,BRASS)
    pen.shape([(25,42),(43,42),(44.6,46.4),(34,48.4),(23.4,46.4)],BRASS);l=1.02-.0042*((x-2)**2+(y+6)**2);pen.fill(d<14,np.where(l<.2,0,np.where(l<.55,1,np.where(l<.93,2,3))),BRASS)
    for g in range(-60,61,30):pen.dot(34+11.6*math.sin(math.radians(g)),30+11.6*math.cos(math.radians(g)),BRASS[0])
    # the hose goes from the right tank into the back of the helmet
    mk=np.zeros((c.h,c.w),bool);lv=np.ones((c.h,c.w),int)
    for j in range(40):
        u=j/39;X,Y=(1-u)**2*34+2*u*(1-u)*44+u*u*39.6,(1-u)**2*32+2*u*(1-u)*36+u*u*50;z=np.hypot(pen.X+.5-X,pen.Y+.5-Y)<2.2;mk|=z;lv[z]=2 if (j//4)%2 else 1
    pen.fill(mk,lv,RUB);e=np.hypot(pen.X+.5-34,pen.Y+.5-32);pen.fill(e<3.6,np.where(e<1.6,3,2),BRASS);P['head']=Part(c.a);return P
