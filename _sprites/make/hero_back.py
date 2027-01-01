"""the hero from behind, for the bosses: man and woman in every outfit. Run in _sprites: python3 make/hero_back.py [knight|pirate|caveman|scifi|snow …] writes heroes/back-<outfit>-<who>.png/json.
The standing pictures (source/heroes/backs.png) are cut into head, hair, body with cape or coat, shoulders and legs; the arms are drawn at every place, sword, shield and what is
shot with come from the outfit, so they are those of the figure from the side. The same poses for all of them.

Right is his right. Pixels, y down, degrees clockwise; what a pose does not say is as in REST.
  x, y   the body from where it is at rest        b   turned about the hips       k   how wide: below 1 he turns to the side         sw   how far the hem swings
  h, hy  the head turned, and lower               t   the hair                    ll, rl   the feet (x, how high)
  r, l   the hands from the middle of the feet    rf, lf   the arm is before him, so the body hides it         rb, lb   which way the elbow goes
  hold   sword, cheer (nothing), shot: what is shot with, in his left hand        v   its angle, vk how much of its length is seen, sv the same for what is shot with
  shield side: at his arm (who always carries one); up: held against what comes   sx, sy  where, up         lift  off the ground        trail   the white trail of the blade"""
import hands,limbs,sys,json,importlib,os
from rig import *
import hero_rig as hr
from outfit_check import *
import back_drawn as cb          # the outfits that are drawn anew
W,H,OX,FOOT=208,184,104,162
REST=dict(x=0,y=0,b=0,k=1,sw=0,h=0,hy=0,t=0,ll=(0,0),rl=(0,0),r=(23,-41),l=(-23,-41),rf=0,lf=0,rb=0,lb=0,hold='sword',v=62,vk=.92,sv=-80,shield='side',sx=-19,sy=-92,lift=0,trail=0,fx=None,spent=0)
HANDS={'rf','lf','rb','lb','hold','shield','trail','spent','fx'};SWITCH.update(HANDS)
CX=dict(zip(('knight-man','knight-woman','pirate-man','pirate-woman'),(32,161,289,417)))
# his own colours for those of the picture
KNIGHT={'764682':'794880','50305f':'4e2d5a','6a3f67':'66457a','a2709d':'a878a6','d29e4f':'e0b375','e7b961':'e0b375','aa7240':'bd885c','a8a8a8':'aeb1bd','7d7d85':'8b8698','e0e0de':'e1e7ee','71412b':'854f2e','4c2b21':'4c281f','804b2e':'854f2e'}
PIRATE={'314363':'3e4886','222a44':'262a56','e7b961':'fad268','d29e4f':'fad268','b33f38':'de3430','7e2429':'b21e28','40151c':'841220','ecd5a0':'f3e4c4','be9d7b':'cdb698','71412b':'764830','4c2b21':'543226','804b2e':'764830'}
HAIR={'e7b961':'eec963','d29e4f':'d9a450','bf8447':'bd8342','aa7240':'966234'}          # hers stays fair where the hem is gold
BODY={'knight-man':([(24,42),(45,42),(50,57),(59,100),(9,100),(19,57)],43),'knight-woman':([(25,45),(44,45),(48,57),(58,100),(10,100),(21,57)],46),
    'pirate-man':([(24,41),(45,41),(49,48),(47,60),(46.5,68),(50,75),(56,88),(59,102),(9,102),(12,88),(18,75),(21.5,68),(21,60),(19,48)],41),'pirate-woman':([(25,43),(44,43),(47,49),(45,60),(44.5,68),(48,75),(55,88),(57,102),(11,102),(13,88),(20,75),(23.5,68),(23,60),(21,49)],44)}
TAIL={'knight-woman':[(27,45),(40,45),(39,72),(29,72)],'pirate-woman':[(28,40),(40,40),(39,68),(29,68)]}
SH=dict(knight=(17.5,-70),pirate=(14.5,-70),**cb.SHOULDER)
def recolour(a,m):
    o=a.copy()
    for k,v in m.items():o[(a[...,:3]==hexa(k)).all(-1)&(a[...,3]>0),:3]=hexa(v)
    return o
def coat(b,who):
    """the pirate's coat from behind, as from the side: one piece from the shoulders to the hem, a little closer at the waist, with the gold edge along the hem and the slit. b: the painted one, of
    which the collar stays"""
    from outfit_pirate import NAVY,BREECH
    k,t,neck=(1,0,49) if who=='man' else (.93,2.4,50);c=Canvas(68,128,128);X=lambda x:34+(x-34)*k;Y_=lambda y:y+t*max(0,min(1,(62-y)/14));P=lambda l:[(X(x)*S,Y_(y)*S) for x,y in l];both=lambda l:l+[(68-x,y) for x,y in l[::-1]]
    side=[(25,43.5),(19.5,46),(19.5,52),(21,60),(20.6,66),(18.4,74),(15.4,84),(11.6,96)];hem=[(12,98),(17,99.6),(22,98.6),(27,99.8),(31.2,99)];slit=[(32,92),(34,80)]
    e=lambda l,d:[(x+d,y) for x,y in l]
    def fn(D,z):
        D.polygon(P(both(side+hem+slit)),fill=z(GOLD[1]))
        inner=side[:-1]+[(12.2,94.6),(12.6,96.4),(17,98),(22,97),(27,98.2),(30,97.4),(31,91),(34,77.5)];D.polygon(P(both(inner)),fill=z(NAVY[1]))
        D.polygon(P(both([(25.5,45),(22,47),(22.4,53),(24.4,60),(24,66),(22.4,74),(20,84),(17.6,96.6),(20,96.8),(23,88),(26,78),(27,88),(26.4,97),(29.4,96.8),(30.2,90),(34,75.5)])),fill=z(NAVY[2]))
        D.polygon(P(both([(27,58),(34,60.6),(34,63),(26,63.4)])),fill=z(NAVY[1]))          # the small of his back
    c.draw(fn)
    def strap(D,z):D.polygon(P(both([(27.6,65),(27.6,69),(34,69)])),fill=z(NAVY[2]))
    c.draw(strap)
    for x in(29,38):c.a[int(Y_(67)),round(X(x))]=hexa(GOLD[1])+(255,)
    j,i=np.mgrid[0:128,0:68];gap=(c.a[...,3]==0)&(j>=78)&(j<=95)&(abs(i-33.5)<4);c.a[gap]=hexa(BREECH[0][0])+(255,)          # through the slit one sees the breeches
    y=slice(0,neck);m=(b[y,:,3]>0)&(abs(i[y]-33.5)<11);c.a[y][m]=b[y][m];return c.a
def pieces(n):
    outfit,who=n.split('-')
    if outfit in cb.OF:return cb.pieces(n)
    src=load('source/heroes/backs.png');cx=CX[n];a=np.zeros((128,68,4),np.uint8);x0=max(0,cx-34);s=src[:,x0:cx+34];a[:,x0-cx+34:x0-cx+34+s.shape[1]]=s
    Y,X=np.mgrid[0:128,0:68];on=a[...,3]>0;raw=a;poly,neck=BODY[n];P={}
    a=recolour(raw,KNIGHT if outfit=='knight' else PIRATE);fair=recolour(raw,HAIR) if who=='woman' else a
    if outfit=='knight':          # one of his two feathers is cream
        d=0 if who=='man' else 4;f=on&(((Y>=16+d)&(Y<=18+d)&(X>=49))|((Y>=19+d)&(Y<=21+d)&(X>=51)))
        for k,v in(('a2709d','ead6a7'),('764682','c9b083'),('50305f','a88f63')):a[f&(raw[...,:3]==hexa(k)).all(-1),:3]=hexa(v)
    tail=inside(TAIL[n],68,128)&on if n in TAIL else np.zeros_like(on)
    hair=(raw[...,0].astype(int)>raw[...,2].astype(int)+60) if n in TAIL else tail
    blue=(raw[...,2].astype(int)>=raw[...,0].astype(int))&(raw[...,2]>40)
    under=tail&(Y>neck);
    if n in TAIL:under&=~blue|grow(hair&tail)
    hat=33 if who=='man' else 36
    P['head']=cut(np.where((Y>=hat)[...,None],fair,a),on&(Y<=neck)&(X>=(20 if Y is not None else 0))&(X<=48)|on&(Y<=hat));P['head'][(Y>neck-3)&((X<=22)|(X>=47))]=0
    if who=='man':          # his hair in the tones it has from the side
        q=P['head'];r,g,l=(q[...,i].astype(int) for i in range(3));m=(q[...,3]>0)&(Y>=32)&(Y<=42)&(X>=24)&(X<=43)&(r<160)&(r>36)&(l<=r+8)&(r<g*2.1);q[m]=hexa('2d1812')+(255,);q[m&(r+g+l>150)]=hexa('4f2f1b')+(255,)
    body=inside(poly,68,128)&on;legs=on&(Y>=94)&(X>=13)&(X<=55)&~((Y<100)&((raw[...,2]>raw[...,0]+8)&(raw[...,2]>60)|(raw[...,0]>150)|(outfit=='knight')&(raw[...,2]>80)))
    if outfit=='knight':legs=on&(Y>=95)&(X>=17)&(X<=51)&((raw[...,:3]==hexa('2f2b31')).all(-1)|(raw[...,:3]==hexa('1c1823')).all(-1)|(Y>=99))
    else:legs=on&(Y>=97)&(X>=18)&(X<=50)&((raw[...,:3]==hexa('2f2b31')).all(-1)|(raw[...,:3]==hexa('1c1823')).all(-1)|(raw[...,:3]==hexa('101022')).all(-1)|(Y>=101))
    b=cut(a,body&~legs&(Y>=neck-1))
    if n in TAIL:
        P['tail']=cut(fair,under);b=heal(np.where(((Y>neck)&body)[...,None],b,0),under&body)
    if outfit=='pirate':          # through the slit one sees the breeches
        slit=body&(Y>=80)&(X>=29)&(X<=38)&(raw[...,:3].max(-1)<36);b[slit]=hexa('2a1714')+(255,);b[body&(Y>=94)&(X>=29)&(X<=38)&(raw[...,:3].max(-1)<36)]=0
    if outfit=='pirate':          # what is left of the old hands and cuffs
        for k in('f2b084','c47b5a','926142','ecd5a0','be9d7b'):b[(raw[...,:3]==hexa(k)).all(-1)&(Y>60)&(Y<90)]=0
    P['body']=coat(b,who) if outfit=='pirate' else b
    for k,m in(('ll',X<34),('rl',X>=34)):
        g=cut(a,legs&m);r=g[100].copy();cols=np.nonzero(r[:,3])[0]
        for y in range(84,100):
            for x in range(cols[0]+1,cols[-1]):
                if g[y,x,3]==0:g[y,x]=hexa('2a1a1c' if outfit=='knight' else '2a1714')+(255,)
        if outfit=='pirate':          # breeches as from the side, and boots without the red of the old picture
            from outfit_pirate import BREECH
            up=(Y<101)&(g[...,3]>0);g[up]=hexa(BREECH[0][1])+(255,);lit=up&(X-cols[0]>1)&(X-cols[0]<6);g[lit]=hexa(BREECH[0][2])+(255,);red=(g[...,0]>100)&(g[...,1]<50)&(g[...,3]>0);g[red]=hexa('543226')+(255,)
        P[k]=g
    if outfit=='knight':
        t=42 if who=='man' else 45
        for k,m in(('lp',(X<=(23 if who=='man' else 25))),('rp',(X>=(45 if who=='man' else 43)))):
            P[k]=cut(a,on&m&(Y>=t-1)&(Y<=t+(16 if who=='man' else 13))&(np.abs(raw[...,0].astype(int)-raw[...,2])<22)&(X>=8)&(X<=60))
    return {k:Part(v) for k,v in P.items()}
def arm(c,o,n,s,h,bend,sleeve=True):
    outfit,who=n.split('-');e,h=hr.elbow(s,h,0,15,14.5) if not bend else hr.elbow(s,h,bend,15,14.5)
    if not bend:          # as it falls: away from the body
        a,_=hr.elbow(s,h,1,15,14.5);b,_=hr.elbow(s,h,-1,15,14.5);out=1 if s[0]>OX else -1;e=max(a,b,key=lambda v:v[0]*out)
    hands.BEHIND.update(elbow=e,v=hands.BEHIND.get('held'),who=who)
    if outfit in cb.OF:cb.arm(c,n,s,e,h);return h
    if outfit=='pirate':o.now=cb.NOW(who);o.arm(c,s,e,h,'back');glove(c,n,h);return h
    knight_arm(c,who,s,e,h);glove(c,n,h)
    return h
def knight_arm(c,who,s,e,h):
    """sleeve and cuff as from the side (attack.armour), in one piece; the guard on the shoulder is painted"""
    import attack as a
    pen=hands.Pen(c);man=who=='man';R,r,n=a.ARM[who];L=limbs.Line(s,e,h,0,drop=0);I={k:'%02x%02x%02x'%v[:3] for k,v in a.C.items()};dim=dict(P='D',c='t',S='s' if man else 'k',s='s' if man else 'k',w='S',k='k')
    ink=lambda S_:([(I[k],t) for k,t in S_],[I[dim[k]] for k,_ in S_]);limbs.sleeve(pen,L,max(2,L.len-5-n),R-.5,*ink(a.SLEEVE));limbs.cuff(pen,L,3.9,n,r,*ink(a.STEEL if man else a.CUFF))
def shield_up(c,outfit,at,turn):
    """the inside of the shield, held against what comes: boards, the rim, and the straps for the arm"""
    cs,sn=math.cos(math.radians(turn)),math.sin(math.radians(turn));T=lambda x,y:((at[0]+x*cs-y*sn)*S,(at[1]+x*sn+y*cs)*S)
    if outfit in cb.OF:return cb.OF[outfit].shield(c,at,turn)
    if outfit=='pirate':shape=lambda g:[T((15.5-g)*math.cos(a),(15.5-g)*math.sin(a)) for a in(math.tau*i/48 for i in range(48))];rim,w=('6a7286','a0a8b8'),('38201c','543226','764830')
    else:
        f=[(-17,-19),(-9,-20.5),(0,-22),(9,-20.5),(17,-19),(17.5,-4),(14.5,9),(8,18),(0,24),(-8,18),(-14.5,9),(-17.5,-4)];shape=lambda g:[T(x*(1-g/17),y*(1-g/22)) for x,y in f];rim,w=('bd885c','e0b375'),('2d1812','5e3526','77462a')
    def fn(D,k):
        D.polygon(shape(0),fill=k(rim[0]));D.polygon(shape(.8),fill=k(rim[1]));D.polygon(shape(2.4),fill=k(w[1]))
        for x0,x1 in((-11,-6),(0,5.6)):
            q=[(x,y) for x,y in(((x0,-30),(x1,-30),(x1,30),(x0,30)))];L=Image.new('L',(c.w*S,c.h*S),0);ImageDraw.Draw(L).polygon(shape(2.4),fill=1);M=Image.new('L',L.size,0);ImageDraw.Draw(M).polygon([T(*p) for p in q],fill=1);m=Image.fromarray((np.asarray(L)&np.asarray(M))*255);D.bitmap((0,0),m,fill=k(w[2]))
    c.draw(fn)
    c.draw(lambda D,k:[D.line([T(-9,y),T(7,y-1.6)],fill=k(w[0]),width=int(2.6*S)) for y in(-5,5)],line=False)
def picture(o,P,n,q,path=None):
    outfit,who=n.split('-');q={**REST,**q};c=Canvas(W,H,FOOT);hip=(OX+q['x'],FOOT-31+q['y']);pin=(34,90);f=.94 if who=='woman' else 1
    def body(x,y):v=spin((x)*q['k'],y+31,q['b']);return hip[0]+v[0],hip[1]+v[1]
    sx,sy=SH[outfit];sx*=f;sy*=(.97 if who=='woman' else 1);rs,ls=body(sx,sy),body(-sx,sy);T=lambda p:(OX+q['x']+p[0],FOOT+q['y']+p[1])
    rh,lh=T(q['r']),T(q['l']);left_hand=None
    hands.BEHIND.update(o=o,who=who,vk=q['vk'],v=None,held=None)          # nothing is left of the picture before
    def pauldron(k,s):
        if k in P:m=P[k].a[...,3]>0;ys,xs=np.nonzero(m);c.turn(P[k],q['b'],((xs.min()+xs.max()+1)/2,(ys.min()+ys.max()+1)/2),(s[0]+(1.4 if k=='rp' else -1.4),s[1]+.5),kx=min(1,q['k']+.1))
    def right():
        h=arm(Canvas(W,H,FOOT),o,n,rs,rh,q['rb'])
        if q['hold']=='torch':torch(c,h);arm(c,o,n,rs,rh,q['rb'])
        elif q['hold']=='sword':
            hands.BEHIND.update(o=o,who=who,vk=q['vk'])
            if q['rf']:z=Canvas(W,H,FOOT);o.sword(z,h,q['v'],q['vk']);c.over(z.a);hands.BEHIND['held']=q['v'];arm(c,o,n,rs,rh,q['rb']);hands.BEHIND['held']=None;hands.before(o,c,z,h,q['v'],q['vk'])
            else:arm(c,o,n,rs,rh,q['rb']);z=Canvas(W,H,FOOT);o.sword(z,h,q['v'],q['vk']);c.over(z.a);hands.BEHIND['v']=q['v'];grip(c,n,h);hands.BEHIND['v']=None;hands.before(o,c,z,h,q['v'],q['vk'])
        else:arm(c,o,n,rs,rh,q['rb'])
        pauldron('rp',rs);return h
    def left():
        h=arm(Canvas(W,H,FOOT),o,n,ls,lh,q['lb'])
        if q['shield']=='side' and outfit=='knight' and q['hold']!='shot':o.shield(c,Pside,(h[0]-1,h[1]-7),-6+q['b'],.62)
        if q['hold']=='shot':o.ranged(c,h,q['sv'],None,not q['spent'])
        arm(c,o,n,ls,lh,q['lb']);pauldron('lp',ls)
    if q['shield']=='up':shield_up(c,outfit,T((q['sx'],q['sy'])),-8+q['b'])
    if q['rf']:right()
    if q['lf']:left()
    for k,s in(('ll',-1),('rl',1)):
        if k in P:c.turn(P[k],0,(34,121),(OX+q[k][0],FOOT-q[k][1]));continue          # the painted ones
        limbs.behind(c,cb.SIDE[outfit],who,s,body(s*4.6*f,-33),(OX+s*8.4+q[k][0],FOOT-6.6-q[k][1]))
    b=P['body'];sway=q['sw']
    if sway:
        z=np.zeros_like(b.a)
        for y in range(128):d=round(sway*max(0,(y-55)/45)**1.5);z[y]=np.roll(b.a[y],d,0)
        b=Part(z)
    c.turn(b,q['b'],pin,hip,kx=q['k']);c.a[FOOT:]=0
    if not q['lf']:left()
    if not q['rf']:right()
    nk=body(0,-(121-44)*(1 if who=='man' else .97));nk=(nk[0],nk[1]+q['hy']);np_=(34,44 if who=='man' else 46);he=q['b']+q['h']
    if 'tail' in P:c.turn(P['tail'],he+q['t'],(34,46),nk)
    c.turn(P['head'],he,np_,nk,kx=min(1,q['k']+.05))
    if q['trail'] and path:
        t=Canvas(W,H,FOOT);hr.arc(t,path,o.BLADE*.95,**(dict(cols=o.trail()) if hasattr(o,'trail') else {}));on=c.a[...,3]>0;m=(t.a[...,3]>0)&~on;c.a[m]=t.a[m]
    c.clean(ground=True)
    if hasattr(o,'light'):o.light(c)
    if q['fx']=='flash':c.flash()
    if q['fx']=='soot':c.soot()
    if q['lift']:z=np.zeros_like(c.a);m=round(q['lift']);z[:H-m]=c.a[m:];c.a=z
    return c.image()
def torch(c,h):
    """a burning match on a stick, for the cannon"""
    c.draw(lambda D,k:D.line([((h[0])*S,(h[1]+4)*S),((h[0]+2)*S,(h[1]-15)*S)],fill=k('764830'),width=int(2.4*S)));c.draw(lambda D,k:(D.polygon([((h[0]+x)*S,(h[1]+y)*S) for x,y in((-1.6,-15),(-2,-19),(2,-26),(5.6,-19),(5,-15))],fill=k('e27a22')),D.polygon([((h[0]+x)*S,(h[1]+y)*S) for x,y in((0,-15.5),(0,-18),(2,-22),(4,-18),(3.6,-15.5))],fill=k('ffd65a'))))
def glove(c,n,h):hands.fist(c,None,h,False,('38201c','4c2d22','543226','764830') if n.startswith('pirate') else ('c08a63','d9ab7f','f0cda1','f7dcb8'))
def grip(c,n,h):
    if n.split('-')[0] in cb.OF:return cb.hand(c,n,h)
    glove(c,n,h)
def moves():
    """name: ([(pose, ms, pictures, way)], loops). hit, release: the picture in which it happens"""
    up=dict(shield='up',lf=1,lb=-1,l=(-18,-66),sx=-14,sy=-66,y=6,hy=3,b=2,k=.95,r=(27,-40),v=66,sw=0,ll=(-3,0),rl=(3,0));shot=dict(hold='shot',shield='off',r=(23,-41))
    aim=dict(shot,l=(-27,-86),lf=0,sv=-84,k=.95,b=-2);M={}
    def m(n,keys,loop=False,**k):M[n]=(keys,loop,k)
    m('idle',[(dict(),420),(dict(y=.6,sw=1,t=1),300),(dict(y=1,sw=1.6,t=2,r=(23,-40),l=(-23,-40)),420),(dict(y=.6,sw=0,t=0),300)],True)
    # the arm goes forward: the elbow at the side, the hand before it, and the blade away from us and up
    fw=dict(y=3,ll=(-4,0),rl=(4,0),r=(25,-60),v=-70,vk=.75,rb=1,b=1);m('ready',[(fw,260),(dict(fw,y=4,sw=2,t=2,r=(25,-59),v=-67),260),(dict(fw,y=3.6,sw=1,t=1),260)],True)
    step=[]
    for i in range(8):
        a=math.tau*i/8;s=math.sin(a);step.append((dict(y=1.5-abs(s)*2.2,b=s*1.6,ll=(1.5,max(0,s)*9),rl=(-1.5,max(0,-s)*9),r=(23-s*2,-42+s*5),l=(-23-s*2,-42-s*5),v=66+s*8,sw=-s*4,t=-s*7,k=.98),95))
    m('run',step,True)
    # from the right over to the left, and back; both begin with a clear wind-up
    wind=dict(r=(37,-88),v=-28,b=5,k=.93,y=1,sw=3,t=4,rl=(5,0),ll=(-3,0),l=(-24,-46));over=dict(r=(-7,-62),rf=1,v=196,vk=.95,b=-9,k=.9,y=5,sw=-7,t=-9,rl=(5,0),ll=(-7,0),trail=1)
    m('swipe1',[(wind,95,2),(dict(wind,r=(39,-90),v=-38,b=6),70),(dict(wind,r=(20,-84),rf=1,v=-88,b=-2,y=3,trail=1,sw=0),45),(over,80),(dict(over,trail=0,sw=-5,r=(-9,-60),v=202),90),(dict(fresh=1),80,2)],hit=3)
    m('swipe2',[(dict(over,trail=0,r=(-10,-74),v=214,b=-7,y=2,sw=-3),95,2),(dict(over,trail=0,r=(-11,-78),v=226,b=-8,y=2),70),(dict(over,r=(12,-80),v=286,b=0,trail=1),45),(dict(over,r=(38,-62),rf=0,v=366,b=8,sw=8,t=9,ll=(-4,0),rl=(8,0),trail=1),80),(dict(over,r=(39,-58),rf=0,v=374,b=7,sw=5,trail=0,rl=(8,0)),90),(dict(fresh=1,v=422),80,2)],hit=3)
    m('heavy',[(dict(r=(27,-98),v=-60,y=-1,b=3,sw=1,l=(-26,-60)),90,2),(dict(r=(13,-108),v=-112,y=-2,b=2,l=(12,-104),rf=0,lf=0,sw=2,t=4,shield='off'),150),(dict(r=(12,-88),v=-90,vk=.8,rf=1,lf=1,l=(4,-86),y=4,b=0,trail=0,lift=5),50),(dict(r=(5,-70),v=-84,vk=.55,rf=1,lf=1,l=(-2,-68),y=9,hy=4,b=-1,sw=-3,t=-6,lift=0,ll=(-7,0),rl=(7,0)),120),(dict(y=6,hy=2,sw=0),110),(dict(fresh=1),80,2)],hit=5)
    m('guard',[(up,50,3)]);m('held',[(dict(up,sw=1),220),(dict(up,sw=3,t=2,y=5.6),220),(dict(up,sw=2,t=1),220)],True)
    m('blocked',[(dict(up,x=4,y=8,hy=3,b=4,sx=-11,sy=-63,l=(-15,-63),sw=6,t=8),60),(dict(up,x=3,y=7,b=3,sx=-12,sy=-65,sw=4,t=4),90),(up,70)]);m('lower',[(dict(up),40),(dict(fresh=1),60,2)])
    M['guard'][2]['base']=dict();M['blocked'][2]['base']=up;M['lower'][2]['base']=up;M['held'][2]['base']=up
    m('parry',[(dict(r=(8,-88),rf=1,v=192,vk=.95,b=-2,y=2,k=.95),55,2),(dict(r=(4,-94),v=200,b=-4,sw=3,trail=1),100),(dict(r=(30,-90),rf=0,v=290,b=3,trail=1,sw=-3),70),(dict(fresh=1,v=422),80,2)],hit=2)
    m('hurt',[(dict(x=-3,y=2,b=-9,h=-8,r=(33,-62),l=(-36,-60),v=20,sw=6,t=-14,lift=3,shield='off' ),70),(dict(x=-5,y=7,b=-12,h=-10,r=(34,-52),l=(-37,-48),v=30,sw=9,t=-10,ll=(-8,0),rl=(2,0),lift=0),110),(dict(x=-4,y=9,b=-6,h=4,hy=4,r=(25,-40),l=(-27,-38),v=64,sw=3,t=4,ll=(-6,0)),130),(dict(x=-1,y=4,b=-2,h=2,sw=0,t=0),90),(dict(fresh=1),90)])
    down=dict(y=22,hy=6,h=9,b=2,r=(22,-26),v=93,vk=1,l=(-20,-32),sw=2,ll=(-5,0),rl=(5,0),shield='side')
    m('beaten',[(dict(x=-3,y=4,b=-8,h=-8,r=(32,-60),l=(-35,-58),v=20,sw=6,shield='off'),110),(dict(x=-2,y=12,b=-4,h=2,r=(28,-44),l=(-28,-42),v=60,sw=8,t=5),110),(dict(down,y=20,sw=4,t=6),130),(dict(down,y=23,hy=8),160),(down,400)])
    m('rise',[(dict(down,y=14,hy=3,h=3),120),(dict(y=6,hy=1,h=0,b=0,r=(23,-38),v=74),110),(dict(fresh=1),100)]);M['rise'][2]['base']=down
    m('jump',[(dict(y=9,hy=3,ll=(-4,0),rl=(4,0),r=(27,-34),l=(-27,-34),sw=2),80),(dict(y=-1,lift=14,ll=(1,3),rl=(-1,3),r=(32,-62),l=(-32,-62),v=30,sw=-4,t=8),70),(dict(y=0,lift=26,ll=(3,9),rl=(-3,6),r=(35,-70),l=(-35,-70),v=14,sw=-2,t=4),130),(dict(y=0,lift=13,ll=(2,2),rl=(-2,2),r=(33,-72),l=(-33,-72),v=10,sw=5,t=-8),70),(dict(y=10,hy=4,lift=0,ll=(-5,0),rl=(5,0),r=(26,-34),l=(-26,-34),v=70,sw=3,t=6),90),(dict(fresh=1),90)])
    for n,s in(('left',-1),('right',1)):m('dodge-'+n,[(dict(y=6,b=-3*s,ll=(-3,0),rl=(3,0),sw=-2*s),55),(dict(x=9*s,y=3,b=13*s,lift=6,ll=(8*s-2,4 if s<0 else 0),rl=(8*s+2,0 if s<0 else 4),r=(27,-52),l=(-27,-52),v=36,sw=-8*s,t=-14*s,h=-5*s),75),(dict(x=10*s,y=11,b=7*s,lift=0,ll=(14*s-(4 if s<0 else 1),0),rl=(14*s+(4 if s>0 else 1),0),r=(28,-34),l=(-28,-36),v=62,sw=5*s,t=8*s),130),(dict(x=5*s,y=4,b=2*s,ll=(5*s-2,0),rl=(5*s+2,0),sw=0,t=0),70),(dict(fresh=1),70)])
    m('aim',[(dict(shot,l=(-21,-48),sv=60),60),(dict(shot,l=(-31,-64),sv=-30),60),(aim,70),(dict(aim,l=(-26.5,-85.5),sw=1),260)]);m('shoot',[(dict(aim,spent=1,l=(-28,-78),sv=-96,b=-5,y=2,h=-3,sw=3,t=-5),70),(dict(aim,spent=1,l=(-28,-81),sv=-92,b=-3,y=1),90),(dict(aim,spent=1),160)],hit=0);m('holster',[(dict(shot,spent=1,l=(-31,-64),sv=-30),60),(dict(shot,spent=1,l=(-21,-48),sv=60),70),(dict(fresh=1),80)])
    M['shoot'][2]['base']=M['holster'][2]['base']=aim
    light=dict(r=(16,-58),rf=1,v=0,hold='torch',b=3,y=6,k=.94,l=(-25,-48),shield='off')
    m('light',[(dict(hold='torch',r=(30,-70),y=1,shield='off'),90,2),(light,140,2),(dict(light,r=(15,-54),y=8),220),(dict(light,r=(31,-66),rf=0,y=2,b=-4,x=-2,h=-6),90),(dict(x=-3,y=8,hy=4,l=(-15,-90),r=(15,-90),hold='none',b=-3,h=0,rf=0,lf=0),260),(dict(fresh=1),90,2)],hit=5)
    m('look-left',[(dict(h=-3,k=.97,hy=.5),90),(dict(h=-5,b=-2,k=.93,t=6),420),(dict(fresh=1),90)]);m('look-right',[(dict(h=3,k=.97,hy=.5),90),(dict(h=5,b=2,k=.93,t=-6),420),(dict(fresh=1),90)])
    ch=dict(r=(26,-108),v=-84,l=(-25,-46));m('cheer',[(dict(y=6,hy=2,r=(27,-42),v=30),90),(dict(ch,y=-2,lift=9,sw=-3,t=7,ll=(1,3),rl=(-1,3)),110),(dict(ch,y=4,lift=0,sw=3,t=-3,r=(26,-102)),100),(dict(ch,y=0,v=-90),160),(dict(ch,y=.8,v=-80,sw=1),200)])
    return M
Pside=None
def make(n):
    global Pside
    outfit,who=n.split('-');o=importlib.import_module('outfit_'+outfit);Pside=o.pieces(who);P=pieces(n);
    if n=='pirate-woman':P['tail']=Part(cb.hair.braid(pieces('knight-woman')['tail'].a))          # the same braid in every outfit
    fr=[];data={};box=None
    if outfit=='knight':o.size(H)
    if outfit in cb.OF:cb.ready(outfit,who,Pside)
    for k,(keys,loop,info) in moves().items():
        base=info.get('base') or {};ps=tween({**REST,**base},keys,REST);f=[];ms=[t for _,t in ps]
        for j,(q,_) in enumerate(ps):
            if hasattr(o,'beat'):t=next((t for t in(5,4,3,2) if len(ps)%t==0),4);o.beat=j%t/t
            old=q.pop('_from');path=None
            if q['trail']:
                path=[]
                for i in range(25):
                    u=i/24;z={a:mix(old[a],q[a],u) for a in('r','v','vk','x','y')};path.append(((OX+z['x']+z['r'][0],FOOT+z['y']+z['r'][1]),z['v'],z['vk']))
            f.append(len(fr));fr.append(picture(o,P,n,q,path))
        data[k]=dict(f=f,ms=ms,loop=loop,**{a:b for a,b in info.items() if a!='base'})
    return fr,data
if __name__=='__main__':
    out=os.environ.get('OUT') or 'heroes';os.makedirs(out,exist_ok=True)
    names=[a for a in sys.argv[1:]] or ['knight','pirate','caveman','scifi','snow','desert','candy','mystic','diver','ki']
    for outfit in names:
        for who in('man','woman'):
            n=f'{outfit}-{who}';fr,data=make(n);A=np.max([np.asarray(f)[...,3] for f in fr],0);ys,xs=np.nonzero(A);l=int(min(xs.min(),2*OX-xs.max()-1));t=int(ys.min());b=(l,t,2*OX-l,FOOT);im=[f.crop(b) for f in fr]
            sheet(im,14).save(f'{out}/back-{n}.png',optimize=True);json.dump(dict(cols=14,n=len(im),w=b[2]-b[0],h=b[3]-b[1],x=OX-l,foot=FOOT-t,moves=data),open(f'{out}/back-{n}.json','w'),separators=(',',':'));print(n,len(im),im[0].size)
