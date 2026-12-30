"""the wanderer of the desert from behind (outfit_desert.py)"""
from back_wear import *
import outfit_desert as o
CREAM,BLUE,GOLD,BROWN,TR=o.CREAM,o.BLUE,o.GOLD,o.BROWN,o.TR;arm,hand,shield=limb(o)
def pieces(who,hair):
    P=dict(hair);w=who=='woman';c,pen=new();trunk(pen,CREAM,TR,w)
    if w:skirt(pen,CREAM,104,15.5,GOLD);pen.shape([(30,75),(38,75),(39.4,101),(34,104),(28.6,101)],BLUE);belt(pen,BROWN,1)
    else:
        skirt(pen,BLUE,92,13,GOLD);belt(pen,BROWN);m=cape(pen,CREAM,84,12.4,GOLD,rope=False);drape(P,CREAM,GOLD,BLUE,.76);m=pen.shape([(27,44),(41,44),(48,48.6),(50,54),(43,58),(34,60.4),(25,58),(18,54),(20,48.6)],CREAM)
        for x in range(19,50):y=57.4-abs(x-34)*.27;pen.dot(x,y,BLUE[2],m);pen.dot(x,y+1,GOLD[2],m)
    if w:
        m=pen.shape([(27.4,44.4),(40.6,44.4),(45.4,48.4),(43,53),(34,55.4),(25,53),(22.6,48.4)],BLUE)
        for x in range(24,45):pen.dot(x,52.6-abs(x-34)*.18,GOLD[2],m)
    if w:pouch(pen,BROWN[1],BROWN[2],BROWN[0],GOLD[2])
    P['body']=Part(c.a);legs(P,.9 if w else .98,TR,BROWN,116,lambda pen:pen.stamp(22,115,('ssssss','bbbbbb'),dict(s=SKIN[1],b=BROWN[1]),False))
    def band(pen):
        pen.shape([(21.4,25.4),(28,27),(40,27),(46.6,25.4),(46.8,29),(40,30.6),(28,30.6),(21.2,29)],CREAM if not w else BLUE)
        if w:[pen.dot(x,28.6-abs(x-34)*.05,GOLD[2]) for x in range(22,47)]
        else:pen.shape([(42,29),(45,29),(48.6,38),(45.4,39.6),(43,34)],CREAM);pen.shape([(39.6,29),(43,30),(43,39.6),(39.6,40)],CREAM);pen.stamp(40,26,('mwwm','dmmd'),dict(m=CREAM[1],w=CREAM[3],d=CREAM[0]))
    P['head']=hat(hair,band);return P
