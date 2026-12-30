"""the mage of the forest from behind (outfit_mystic.py)"""
from back_wear import *
import outfit_mystic as o
CREAM,GREEN,PURP,ROSE,LEAF,VEST,TR,GOLD,BROWN=o.CREAM,o.GREEN,o.PURP,o.ROSE,o.LEAF,o.VEST,o.TR,o.GOLD,o.BROWN;arm,hand,shield=limb(o)
def pieces(who,hair):
    P=dict(hair);w=who=='woman';R=PURP if w else GREEN;c,pen=new();trunk(pen,VEST,TR,w);skirt(pen,PURP if w else CREAM,97 if w else 93,14.6 if w else 13.4,GOLD if w else None);cape(pen,R,101,15.8,GOLD)
    drape(P,R,GOLD)
    if w:pen.stamp(27,72,('...ppp...ppp...','..pphppppphpp..','..ppphpppphppp.','..pppprrrpppp..','...pprrrrrpp...','.ppphrrrrrhppp.','pphhprrrrrphhpp','ppppp.rrr.ppppp','.ppp.phhhp.ppp.','.....phhhp.....','.....ppppp.....','......ppp......'),dict(p=ROSE[2],h=ROSE[3],r='ffe080'),False)
    else:pen.stamp(28,70,('......g......','.....ggg.....','....ggggg....','....gghgg....','.gg.gghgg.gg.','ggggghghggggg','.ggghghghggg.','..ggggggggg..','....gghgg....','.....ghg.....','......g......','......g......'),dict(g=GOLD[2],h=GOLD[0]),False)
    m=pen.shape([(27,43.4),(41,43.4),(47.4,47.4),(49.6,53),(43,56.6),(34,58.6),(25,56.6),(18.4,53),(20.6,47.4)],R)
    for x in range(19,50):y=56.4-abs(x-34)*.24;pen.dot(x,y,GOLD[2],m);pen.dot(x,y+1,GOLD[2],m)
    P['body']=Part(c.a);legs(P,.9 if w else .98,TR,BROWN,107,lambda pen:pen.shape([(20.6,103),(31.6,103),(31.2,107.6),(20.8,107.6)],BROWN))
    def top(pen):
        if w:pen.stamp(15,24,('..pp..pp...','.phpppphp..','.pppyyppp.g','..pyyyyp.gl','.pppyyppplg','.phpppphpg.','..pp..pp...'),dict(p=ROSE[2],h=ROSE[3],y='ffe080',g=LEAF[1],l=LEAF[2]))
        else:
            for x,y,s in((20,26,1),(24.6,27.4,1),(29,28.2,1),(33,28.2,-1),(37.6,27.4,-1),(42,26,-1)):pen.stamp(x,y-3,('..gh','.ggh','ggg.','oo..') if s>0 else ('hg..','hgg.','.ggg','..oo'),dict(g=GOLD[2],h=GOLD[3],o=GOLD[1]))
    P['head']=hat(hair,top);return P
