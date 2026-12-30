"""the sorcerer of candy from behind (outfit_candy.py)"""
from back_wear import *
import outfit_candy as o
CHOC,ICE,PINK,RED,COOK,BOOT,GOLD,SPR=o.CHOC,o.ICE,o.PINK,o.RED,o.COOK,o.BOOT,o.GOLD,o.SPR;arm,hand,shield=limb(o)
def pieces(who,hair):
    P=dict(hair);w=who=='woman';c,pen=new();trunk(pen,CHOC,BOOT if w else CHOC,w)
    if w:
        skirt(pen,PINK,95,15.6,ICE,icing=True);skirt(pen,CHOC,85,13,ICE,icing=True);m=pen.shape([(25,46),(43,46),(46,50),(44.6,55),(34,56.4),(23.4,55),(22,50)],PINK);pen.shape([(27,43),(41,43),(43.6,48),(34,49.4),(24.4,48)],SKIN,line=False);belt(pen,COOK,1)
        pen.stamp(28,69,('.ppp...ppp.','pphpp.pphpp','ppppdddpppp','pppddpddppp','.pp.ppp.pp.','...pp.pp...','..ppp.ppp..','..pp...pp..'),dict(p=PINK[2],h=PINK[3],d=PINK[1]));pouch(pen,BOOT[2],BOOT[3],BOOT[0],GOLD[2],40,75)
    else:
        m=cape(pen,CHOC,97,15.6,ICE,True);pen.stamp(28,70,('g...g...g','gg.ggg.gg','ggggggggg','ghgghgghg','ggggggggg'),dict(g=GOLD[2],h=GOLD[3]),False);pen.shape([(25,44),(43,44),(45,48.6),(39,51.4),(29,51.4),(23,48.6)],RED);pen.shape([(36,49),(40.4,49),(42.6,60),(41,65),(37.4,64)],RED)
        for x in range(25,44):pen.dot(x,48.6-abs(x-34)*.08,RED[1])
    P['body']=Part(c.a);c,q=new();y0=48.6;q.shape([(27,51),(30,y0),(36,y0-.4),(40.6,51),(41.4,55)]+drop((41.4,56),(26.4,56),4),ICE)
    for (x,y),t in zip(((30.4,52),(35.4,51),(37.4,55),(32,56)),SPR):q.stamp(x,y,('aa',),dict(a=t),False)
    P['rp']=Part(c.a);P['lp']=Part(c.a[:,::-1])
    def more(pen):
        if w:pen.stamp(22,109,('pp.pp','ppdpp','pp.pp'),dict(p=PINK[2],d=PINK[1]))
        else:pen.shape([(21.4,101),(32,101)]+drop((32,104),(20.8,104),3),ICE);pen.shape([(20.8,109),(30.4,109),(30.2,112),(20.8,112)],GOLD)
    legs(P,.9 if w else 1,BOOT if w else CHOC,BOOT,106,more,ICE)
    def top(pen):
        if w:pen.shape([(24.6,21),(28,17),(40,17),(43.6,21),(42,25)]+drop((42,25),(26,25),4,(2.4,1.2)),ICE);pen.stamp(30,8,('..ggg...','.ggggg..','rrrgrrrr','rhrrrhrr','rrrrrrrd','.rrhrrd.','..rrrd..','...rd...'),dict(g='80a75d',r=RED[2],h=RED[3],d=RED[1]));P_=((27,20),(40,21))
        else:pen.shape([(21,24.6),(22,19.6),(25.6,15.6),(30,14),(34,12.4),(38,14),(42.4,15.6),(46,19.6),(47,24.6)]+drop((47,25),(21,25),6,(4,1.8,3,1.4)),ICE);P_=((26,19),(32,16),(40,18),(43,23),(35,22),(28,24),(38,25),(24,23))
        for n,(x,y) in enumerate(P_):pen.stamp(x,y,('aa',) if n%2 else ('a','a'),dict(a=SPR[n%4]),False)
    P['head']=hat(hair,top,0 if w else 18);return P
