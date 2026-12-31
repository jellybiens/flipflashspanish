"""the outfits that are drawn anew (drawn.py), from behind, for hero_back.py: his own hair, made from the knight's back, and which file draws the rest"""
from drawn import *
import hair
import back_caveman,back_scifi,back_snow,outfit_caveman,outfit_scifi,outfit_snow,back_desert,outfit_desert,back_candy,outfit_candy,back_mystic,outfit_mystic,back_diver,outfit_diver,back_ki,outfit_ki
from back_wear import NOW
OF=dict(caveman=back_caveman,scifi=back_scifi,snow=back_snow,desert=back_desert,candy=back_candy,mystic=back_mystic,diver=back_diver,ki=back_ki);SIDE=dict(caveman=outfit_caveman,scifi=outfit_scifi,snow=outfit_snow,desert=outfit_desert,candy=outfit_candy,mystic=outfit_mystic,diver=outfit_diver,ki=outfit_ki);SIZE=(68,128);SHOULDER={k:v.SHOULDER for k,v in OF.items()}
def pieces(n):
    import hero_back as hb
    outfit,who=n.split('-');P={};man=who=='man';kn=hb.pieces('knight-'+who);w,h=SIZE;Y,X=np.mgrid[0:h,0:w]
    # his own hair, all of it: what the knight shows under his hat, and a dome above that
    hat=38 if man else 41;H=kn['head'].a.copy();low=H.copy();low[Y<hat]=0;low[(low[...,2].astype(int)>low[...,1].astype(int)+12)&(low[...,2]>50)]=0;P['bare']=Part(hair.behind(low,who))
    if not man:P['tail']=Part(hair.braid(kn['tail'].a))
    return OF[outfit].pieces(who,P)
def ready(outfit,who,P):o=SIDE[outfit];o.now=NOW(who)
def arm(c,n,s,e,h):outfit,who=n.split('-');OF[outfit].arm(c,who,s,e,h)
def hand(c,n,h):outfit,who=n.split('-');OF[outfit].hand(c,who,h)
