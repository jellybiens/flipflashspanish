"""what the figures from behind share from desert on (back_desert … back_ki.py), for hero_back.py by way of back_drawn.py: legs, trunk, skirt and cape; arms and hands are those of the
figure from the side. Pixels as in back_drawn.py: the middle is x 34, shoulders y 48, belt y 73, ground y 121"""
from drawn import *
SIZE=(68,128);SHOULDER=(15,-70)
def new():c=Canvas(*SIZE,SIZE[1]);return c,Pen(c)
def both(l):return l+[(68-x,y) for x,y in l[::-1]]
def legs(P,k,cloth,shoe,top,extra=None,toe=None):
    """top: where the shaft of the boot begins, 116 for a low shoe"""
    c,pen=new();pen.limb((29.6,88),(26.4,104),5.7*k,4.9*k,cloth);old=c.a.copy();t=old[...,3]>0;pen.limb((26.4,104),(25.4,115),4.7*k,4.1*k,cloth);j=dark(c.a)&t&~dark(old);c.a[j]=old[j]
    if top<114:pen.limb((26.4-(top-104)*.1,top),(25.4,115),4.8*k,4.4*k,shoe,ends=(0,1))
    f=pen.shape([(20.8,113),(29.6,113),(30.8,117),(30.8,120.6),(19.6,120.6),(19.6,117)],shoe);j=inside([(22,110),(29,110),(29,114.6),(22,114.6)],*SIZE)
    if top<114:c.a[j&dark(c.a)]=hexa(shoe[1])+(255,)
    pen.fill(f&(pen.Y>=118),np.full(f.shape,1),toe or shoe,line=False)
    if extra:extra(pen)
    c.a[121:]=0;P['ll']=Part(c.a);P['rl']=Part(c.a[:,::-1])
def trunk(pen,cloth,hips,k=0):
    """hips and chest; open below"""
    pen.shape(both([(24.6,74),(23,81),(23,96)]),hips);pen.c.a[88:]=0
    for y in range(81,88):pen.dot(34,y,hips[0])
    return pen.shape(both([(24.4,47),(21+k,52),(23+k,62),(25+k,73)]),cloth)
def skirt(pen,ramp,b,wide,trim=None,deep=2,icing=False,lines=(26,34,42)):
    E=[(34-wide+wide*2*i/10,b+1.4*math.sin(math.pi*i/10)) for i in range(11)];m=pen.shape([(24.6,73),(22.6,79)]+E+[(45.4,79),(43.4,73)],ramp)
    for x in lines:
        for y in range(80,int(b)):pen.dot(34+(x-34)*(1+(y-80)*.012),y,ramp[0],m)
    if trim:pen.shape([(x,y-deep) for x,y in E]+(drop(E[-1],E[0],6) if icing else [(x,y+.6) for x,y in E[::-1]]),trim,line=icing)
    return m
def drop(a,b,n,deep=(3.4,1.8,3,1.5)):
    p=[]
    for i in range(n):
        for u,f in((0,.1),(.25,.9),(.5,1),(.75,.9)):x,y=between(a,b,(i+u)/n);p.append((x,y+deep[i%len(deep)]*f))
    return p+[b]
def cape(pen,ramp,b,wide,trim=None,icing=False,rope=True,lines=(24,31,37,44)):
    E=[(34-wide+wide*2*i/12,b+1.5*math.sin(i*1.9)) for i in range(13)];o=[(27,45.4),(21.4,48),(18.6,54),(19,66),(34-wide*.9,82)];m=pen.shape(o+E+[(68-x,y) for x,y in o[::-1]],ramp)
    for x in lines:
        for y in range(58,int(b)):pen.dot(34+(x-34)*(.86+(y-58)*.006),y,ramp[0],m)
    if trim and icing:pen.shape([(x,y-4) for x,y in E]+drop(E[-1],E[0],7),trim)
    elif trim:
        e=m&(grow(grow(grow(~m)))) & (pen.Y>56);pen.fill(e,np.where((pen.X-pen.Y)%7<2,3,2) if rope else np.full(m.shape,2),trim,line=False)
    return m
def drape(P,ramp,trim,second=None,k=.88):
    """the cape over both shoulders"""
    c,q=new();m=q.shape([(34+(x-34)*k,54+(y-54)*k) for x,y in((27,51),(31,48),(37,48),(41,52),(41.6,58),(37,61.4),(30.6,61),(26.6,57))],ramp)
    for x in range(26,43):
        y=54+5.4*k-abs(x-34.6)*.34;q.dot(x,y,trim[2],m)
        if second:q.dot(x,y-1,second[2],m)
    P['rp']=Part(c.a);P['lp']=Part(c.a[:,::-1])
def belt(pen,ramp,k=0):return pen.shape([(24.2+k,71.8),(43.8-k,71.8),(44-k,75.6),(24+k,75.6)],ramp)
def pouch(pen,m,l,d,g,x=39,y=75):pen.stamp(x,y,('mmmmm','lllll','mmgmm','mmmmm','.ddd.'),dict(m=m,l=l,d=d,g=g))
def hat(hair,draw,gone=0):
    """what he has on his head, over his own hair"""
    c,pen=new();c.a=hair['bare'].a.copy()
    if gone:c.a[:gone]=0
    draw(pen);return Part(c.a)
def limb(o):
    def arm(c,who,s,e,h):o.now=NOW(who);o.arm(c,s,e,h,'back');o.now.q['hold']=None;o.hand(c,h,'back')
    def hand(c,who,h):o.now=NOW(who);o.hand(c,h,'back')
    return arm,hand,lambda c,at,turn:o.shield_(c,at,turn,1,True)
class NOW:
    def __init__(s,who):s.who=who;s.q=dict(hold=None,fhold=None,v=0);s.r=0;s.knees={}
