"""the outfits that are drawn anew (drawn.py), from behind, for hero_back.py: his own hair, made from the knight's back, and which file draws the rest"""
from drawn import *
import back_caveman,back_scifi,back_snow,outfit_caveman,outfit_scifi,outfit_snow,back_desert,outfit_desert,back_candy,outfit_candy,back_mystic,outfit_mystic,back_diver,outfit_diver,back_ki,outfit_ki
from back_wear import NOW
OF=dict(caveman=back_caveman,scifi=back_scifi,snow=back_snow,desert=back_desert,candy=back_candy,mystic=back_mystic,diver=back_diver,ki=back_ki);SIDE=dict(caveman=outfit_caveman,scifi=outfit_scifi,snow=outfit_snow,desert=outfit_desert,candy=outfit_candy,mystic=outfit_mystic,diver=outfit_diver,ki=outfit_ki);SIZE=(68,128);SHOULDER={k:v.SHOULDER for k,v in OF.items()}
HAIRS=dict(man=('2e1810','4e2d1c','6b3f26'),woman=('875430','c08643','f0cc66'))
def pieces(n):
    import hero_back as hb
    outfit,who=n.split('-');P={};man=who=='man';kn=hb.pieces('knight-'+who);w,h=SIZE;Y,X=np.mgrid[0:h,0:w]
    # his own hair, all of it: what the knight shows under his hat, and a dome above that
    hat=38 if man else 41;H=kn['head'].a.copy();low=H.copy();low[Y<hat]=0;low[(low[...,2].astype(int)>low[...,1].astype(int)+12)&(low[...,2]>50)]=0;d,m,l=HAIRS[who];d,m=(d,m) if man else (m,l);c=Canvas(w,h,h)
    def dome(D,k):
        D.chord([21.5*S,14*S,46.5*S,52*S],178,362,fill=k(d));D.chord([22.5*S,14.5*S,45*S,50*S],180,360,fill=k(m));D.chord([26*S,16*S,39*S,36*S],190,330,fill=k(l))
        D.rectangle([22.5*S,31*S,45*S,(hat+1)*S],fill=k(m));D.rectangle([22.5*S,31*S,24.5*S,(hat+1)*S],fill=k(d));D.rectangle([43*S,31*S,45*S,(hat+1)*S],fill=k(d))
        for x in(27.5,31,36.5,40):D.line([(x*S,30*S),((x+(34-x)*.12)*S,(hat+2)*S)],fill=k(d),width=S)
        for x0,x1 in((30,25),(33,30),(35,38),(38,43)):D.line([(x0*S,18*S),((x0+x1)/2*S,25*S),(x1*S,33*S)],fill=k(d if (x0+x1)%2 else m),width=int(1.2*S))
    c.draw(dome);b=c.a;b[Y>hat]=0;q=low[...,3]>0;b[q]=low[q];cc=Canvas(w,h,h);cc.a=b;cc.clean(ground=False);P['bare']=Part(cc.a)
    if 'tail' in kn:
        a=kn['tail'].a.copy();a[(a[...,2].astype(int)>a[...,1].astype(int)+12)]=0;c=Canvas(w,h,h);c.a=a;c.clean(ground=False,loose=6);P['tail']=Part(c.a)          # without the edge of the knight's cape
    # and loose tufts, as no hat holds it down
    a=P['bare'].a;d,m,l=HAIRS[who];T=[((24,23),(20,19),(28,18),m),((27,18),(27,12.4),(33,16),l),((33,16),(36.6,11),(39,16.4),m),((39,17),(44,14),(43.6,21),l),((44,24),(48.4,22),(45,29),d),((23.6,29),(19.4,28),(23,24),d)]
    if man:T+=[((23,38),(18.6,39.4),(23,33),d),((45,38),(49,40),(45,33),d),((28,41),(26,46),(32,42),d),((36,42),(38,46.4),(41,41),d)]
    c=Canvas(w,h,h);c.draw(lambda D,k:[D.polygon([(x*S,y*S) for x,y in t[:3]],fill=k(t[3])) for t in T]);o=c.a;air=grow(a[...,3]==0);keep=(a[...,3]>0)&~(dark(a)&air&(Y<44));o[keep]=a[keep];P['bare']=Part(o)
    return OF[outfit].pieces(who,P)
def ready(outfit,who,P):o=SIDE[outfit];o.now=NOW(who)
def arm(c,n,s,e,h):outfit,who=n.split('-');OF[outfit].arm(c,who,s,e,h)
def hand(c,n,h):outfit,who=n.split('-');OF[outfit].hand(c,who,h)
