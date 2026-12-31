"""every move of every hero, as poses (hero_rig.py). What is added here can be done in every outfit. The knight's own moves come from the scripts that drew them
(knight_moves.py): he is the pattern. PIRATE and KNIGHT at the end: what an outfit does in its own way, and why."""
from hero_rig import *
def round_path(K,on,front,back):
    """a foot in one round: on the ground from front to back, then through the air by way of K"""
    def f(p):
        p%=1
        if p<=on:
            u=p/on;t=-14*(1-u/.15) if u<.15 else 40*((u-.55)/.45)**1.4 if u>.55 else 0;return (front+(back-front)*u,0,t)
        Q=[(on,back,0,40)]+K+[(1,front,0,-14)];Q=[(on*.7,back+(front-back)*.3,0,20)]+Q+[(1+on*.3,front+(back-front)*.3,0,0)]
        for i in range(1,len(Q)-2):
            (t0,*A),(t1,*B)=Q[i],Q[i+1]
            if t0<=p<=t1:
                u=(p-t0)/(t1-t0);r=[]
                for c in range(3):
                    m0=(Q[i+1][c+1]-Q[i-1][c+1])/(Q[i+1][0]-Q[i-1][0])*(t1-t0);m1=(Q[i+2][c+1]-Q[i][c+1])/(Q[i+2][0]-Q[i][0])*(t1-t0);r.append((2*u**3-3*u*u+1)*A[c]+(u**3-2*u*u+u)*m0+(3*u*u-2*u**3)*B[c]+(u**3-u*u)*m1)
                r[1]=max(0,r[1]);return tuple(r)
    return f
WALK=round_path([(.62,-11,3.4,50),(.76,-2,2.6,30),(.88,8,2,-6)],.5,10,-9);RUN=round_path([(.46,-19,11,74),(.58,-13,14,86),(.72,3,12,42),(.85,15,9,4),(.94,16,4,-12)],.34,11,-17)
def cycle(n,ms,fn):return [(fn(i/n),ms) for i in range(n)]
def walk(hold=None,**k):
    def f(t):
        s=math.cos(math.tau*(t-.03));n,fa=WALK(t),WALK(t+.5);y=1.2-1.2*math.cos(2*math.tau*(t-.02));y=1.4*abs(math.sin(math.tau*(t-.27)))
        d=dict(out=.2,nl=(n[0]-5,n[1],n[2]),fl=(fa[0]+6,fa[1]+1,fa[2]),y=1.6*math.cos(2*math.tau*(t-.04)),b=2,h=-2,arm=(-5-8*s,21.5),farm=(6+7*s,20),fe=3*math.sin(2*math.tau*t),ta=5*math.sin(2*math.tau*t+1),co=3+4*math.sin(2*math.tau*t+.5),co2=-3*s,hold=hold,v=24+8*s);d.update(k);return d
    return cycle(16,71,f)
def run(hold=None,**k):
    def f(t):
        s=math.cos(math.tau*(t-.05));n,fa=RUN(t),RUN(t+.5);d=dict(out=0,nl=(n[0]-4,n[1],n[2]),fl=(fa[0]+6,fa[1]+1,fa[2]),y=1.5+2.2*math.cos(2*math.tau*(t-.18)),x=3,b=15,h=-11,arm=(1-9*s,14+2.5*s),farm=(5+8*s,13-2.5*s),bend=1,fbend=1,fe=9+5*math.sin(2*math.tau*t),ta=22+8*math.sin(2*math.tau*t+1),co=24+7*math.sin(2*math.tau*t+.5),co2=16,hold=hold,v=10-14*s)
        if hold=='sword':d['arm']=(-1-5*s,16+s)
        d.update(k);return d
    return cycle(12,42,f)
READY=dict(b=3,h=-3,y=3,x=1,nl=(-15,0,0),fl=(14,0,0),arm=(7,18),hold='sword',v=-24,farm=(9,15),co=3)
AIR=dict(y=0,nl=(-10,14,34),fl=(14,12,4),arm=(6,14),farm=(12,8),co=26,ta=20,fe=12,b=8,h=-6)
def blink(b,k=0):return [({**b},300,3,'io',150),({**b,'face':'shut'},90),({**b},420)]
B1=dict(y=1,arm=(-5.5,22),fe=3,ta=3);LIE=dict(b=-44,h=2,x=-17,y=20.5,nl=(5.5,0,-46),fl=(1.5,1,0),arm=(-11,14.5),farm=(6,14),face='shut',co=50,co2=30,fe=-10,ta=-10)          # propped up on his hand, as the knight in the first world (hurt.py)
PULL=dict(farm=(20,-4),fhold='pistol',fv=0,belt=0,front=0,arm=(-6,19),hold='sword',v=34,vk=1,nl=(-15,0,0),fl=(15,0,0),y=3,x=0,b=-2,h=0,co=6,face='grit')
CHEER=dict(arm=(-13,-16),bend=-1,face='glad',y=-1,b=-3,h=-5)
def moves():
    M={}
    m=lambda n,k,base=REST,loop=False,**a:M.__setitem__(n,dict(f=tween(base,k,REST),loop=loop,**a))
    raw=lambda n,k,loop=True,**a:M.__setitem__(n,dict(f=k,loop=loop,**a))
    brea=lambda b,**up:[({**b},260),({**b,'y':b.get('y',0)+1,'fe':3,'ta':3,**up},260,2,'io',170),({**b,'fe':-1},200,2,'io',170),({**b,'face':b.get('face') or 'shut'},100),({**b,'y':b.get('y',0)+1,'fe':3,'ta':3,**up},260,2,'io',170),({**b},150,2,'io',170)]
    m('idle',brea({}),loop=True);m('ready',brea(READY,arm=(7,19),v=-21),READY,True);m('bare',brea(dict(hat=0)),dict(REST,hat=0),True)
    raw('walk',walk(),step=38/16);raw('run',run(),step=28/.34/12);raw('runsword',run('sword'),step=28/.34/12)
    JUMP=[(dict(y=8,b=14,h=-8,arm=(-3,20),farm=(5,18),nl=(-12,0,0),fl=(11,0,0),co=-8),90,2,'out',45),(dict(y=-3,b=8,h=-6,nl=(-15,3,48),fl=(13,14,-4),arm=(4,16),farm=(12,7),co=10,fe=-10,ta=-10),80),({**AIR,'fe':-6,'ta':-4},120),(dict(fe=8,ta=14,co=34,arm=(7,13)),130),(dict(nl=(-7,9,18),fl=(12,6,-12),fe=20,ta=30,co=40,arm=(6,15),farm=(12,9)),130)]
    LAND=[(dict(fresh=1,y=10,b=16,h=-8,arm=(2,19),farm=(9,16),nl=(-11,0,0),fl=(14,0,0),fe=-16,ta=-16,co=-8),90),(dict(y=5,b=7,h=-4,fe=-6,co=0,ta=-6),70),(dict(fresh=1),80)]
    m('jump',JUMP+LAND,air=(2,6),up=38)
    # the sword: out to the side, diagonally up, and stop; back down from the other side; and once with all his weight from above
    WIND=(dict(b=-4,h=2,x=-3,y=3,arm=(-13,13),v=150,vk=.6,nl=(-15,0,0),fl=(12,0,0),co=-6,face='grit',farm=(8,16)),90,2,'out',40)
    m('slash1',[WIND,(dict(b=6,x=2,arm=(5,18),v=62,vk=.85,trail=1),35),(dict(b=12,x=6,h=-6,y=4,arm=(20,2),v=-28,vk=1,fl=(21,0,0),nl=(-16,0,18),trail=1,co=12,farm=(-4,18)),45),(dict(arm=(21,-8),v=-58,trail=1),45),(dict(trail=0,arm=(21,-9),v=-60),140),({**READY,'face':''},60,3)],READY)
    m('slash2',[(dict(b=2,h=0,x=3,arm=(-9,-17),v=-140,vk=.9,trail=0,face='grit',fl=(16,0,0)),90,2,'out',40),(dict(b=10,x=6,arm=(20,-3),v=-20,vk=1,fl=(21,0,0),nl=(-16,0,18),trail=1,co=10),40),(dict(b=17,h=-9,x=8,y=6,arm=(13,15),v=48,trail=1,co=16),45),(dict(arm=(2,20),v=105,vk=.8,trail=1),45),(dict(trail=0,arm=(0,20),v=108),130),({**READY,'face':''},60,3)],READY)
    m('slash3',[(dict(b=-8,h=4,x=-3,y=5,arm=(-4,-18),v=-160,vk=.9,nl=(-16,0,0),fl=(10,0,0),face='grit',farm=(2,-15),co=-8),150,3,'out',45),(dict(b=2,y=-3,x=4,arm=(9,-20),v=-70,vk=1,lift=6,nl=(-14,0,30),fl=(16,3,-6)),50),(dict(b=20,h=-10,x=9,y=9,lift=0,arm=(20,4),farm=(3,10),v=14,fl=(24,0,0),nl=(-17,0,24),trail=1,co=22),45),(dict(b=24,arm=(13,14),v=52,trail=1),45),(dict(trail=0),220),({**READY,'face':''},70,3)],READY)
    m('parry',[(dict(b=-6,h=4,x=-4,y=5,arm=(20,-6),v=-112,farm=(5,17),fl=(13,0,0),nl=(-18,0,0),face='grit'),160,2,'out',40),(dict(b=-9,x=-7,arm=(18,-8),v=-118),60),(dict(b=8,x=3,arm=(20,-6),v=-38,fl=(18,0,0)),90,2,'out',40),({**READY,'face':''},60,2)],READY)
    m('miss',[WIND,(dict(b=16,h=-6,x=8,y=6,arm=(20,8),v=20,vk=1,fl=(22,0,0),nl=(-16,0,20),trail=1,co=14,face='o'),60),(dict(b=20,arm=(12,16),v=60,trail=1),60),(dict(trail=0,b=12,x=6,h=-14,arm=(8,19),v=50),220)],READY)
    KNOCK=[(dict(b=-16,h=14,x=-5,y=0,nl=(-13,1,8),fl=(9,4,-24),arm=(10,-6),farm=(14,-4),face='ouch',fx=('flash',),fe=16,ta=16,co=-10,belt=1),70),(dict(b=-38,h=16,x=-9,y=-3,nl=(-2,8,-18),fl=(13,15,-38),arm=(6,-14),farm=(12,-12),fx=None,co=-26),90),(dict(b=-46,h=10,x=-13,y=9,nl=(3,12,-42),fl=(11,19,-54),arm=(-13,-6),farm=(9,-12),co=10,fe=22),80),({**LIE,'b':-52,'y':20,'nl':(3,5,-60),'fl':(10,17,-70),'arm':(-15,8),'farm':(8,4),'face':'ouch'},90),({**LIE},110)]
    m('hurt',KNOCK);m('lie',[({**LIE,'b':-44+1.5*(i in(3,4,5)),'fx':('stars',i)},110) for i in range(8)],{**REST,**LIE},True)
    UP=[({**LIE},60),(dict(b=-24,h=4,x=-13,y=18,nl=(2,0,0),fl=(6,0,0),arm=(-2,22),farm=(7,14),co=36,co2=20),140,2),(dict(b=24,h=-14,x=-4,y=17,nl=(-10,0,20),fl=(12,0,0),arm=(4,19),farm=(5,18),co=10,co2=0,fe=0,ta=0),130,2),(dict(b=10,h=-10,x=-1,y=6,nl=(-12,0,0),face=''),90),(dict(fresh=1),100,2)]
    m('getup',UP,{**REST,**LIE})
    HV=[-66,-104,-150,-174,-188];SW=dict(hold='sword',v=-188,vk=1)
    m('hurtsword',[({**k[0],'hold':'sword','v':v},*k[1:]) for k,v in zip(KNOCK,HV)],READY);m('liesword',[({**LIE,**SW,'b':-44+1.5*(i in(3,4,5)),'fx':('stars',i)},110) for i in range(8)],{**REST,**LIE,**SW},True)
    m('upsword',[({**k[0],'v':v},*k[1:]) for k,v in zip(UP[:4],(-188,-120,-20,-16))]+[({**READY,'face':''},110,2)],{**REST,**LIE,**SW})
    m('dodgesword',[(dict(b=-22,h=14,x=-8,y=4,arm=(2,17),v=-66,farm=(-2,18),nl=(-18,0,0),fl=(10,2,-18),face='o',co=-14),240,2,'out',40),({**READY,'face':''},110,3)],READY)
    m('parrymiss',[(dict(b=-6,h=4,x=-4,y=5,arm=(20,-6),v=-112,farm=(5,17),fl=(13,0,0),nl=(-18,0,0),face='grit'),120,2,'out',40),(dict(arm=(-2,-20),v=-168,vk=.9,b=-14,h=8,x=-8,face='o',farm=(14,-2),fl=(12,3,-16),co=-12),60),(dict(arm=(-10,-14),v=-190,b=-16),70)],READY,hit=2)
    m('dodgemiss',[(dict(b=-10,h=8,x=-4,y=5,arm=(4,17),v=-50,farm=(4,16),nl=(-17,0,0),fl=(11,1,-10),face='o',co=-8),130,2,'out',40),(dict(b=-13,h=12,x=-6,y=8,arm=(8,2),v=-96,farm=(12,-6),face='ouch'),90)],READY)
    # the hole, and the sea: short, down, up at the far side
    m('fall',[({**AIR,'face':'o','arm':(-9,-20),'farm':(13,-17),'b':-6,'h':8,'ta':-30,'fe':-26,'co':30,'co2':-20,'nl':(-11,12,20),'fl':(13,9,-10)},80),(dict(arm=(-14,-17),farm=(9,-20),nl=(-6,9,-10),fl=(15,14,20),h=12),80),(dict(arm=(-7,-21),farm=(15,-14),nl=(-14,14,30),fl=(9,8,0)),80),(dict(arm=(-13,-18),farm=(11,-18),nl=(-9,8,0),fl=(14,12,-14)),80)],REST,True)
    # too short: the chest against the far edge, both arms on the deck; hangs there dazed; pulls himself up. The edge stays where it is in the picture
    # the same climb as the knights' (make/fall.py), picture by picture: where his shoulders, elbows, hands and feet are, there are the pirate's
    def as_knight(hip,b,ne,na,fe,fa,near=None,far=None,**k):
        v=spin(-.25,-4.25,b);x,y=hip[0]+v[0],hip[1]+v[1]          # the pirate's shoulders are a little lower than the knight's
        def reach(at,h,e):          # where nothing is said of the elbow, his own arm, never longer than it is
            if e:return e,h
            q=spin(at-43,51.5-72,b);return elbow((x+q[0],y+q[1]),h,0)
        ne,na=reach(33.5,na,ne);fe,fa=reach(53.5,fa,fe)
        def foot(p,side):
            if p is None:return (2,-46,10)
            if len(p)==2:return (p[0]-122,0,0)
            t=p[2];low=max(spin(u+1,w+5.6,t)[1] for u,w in((-4.8,0),(7.8,0),(-4.8,-5)));return (hip[0]+side*math.cos(math.radians(b))+p[0],-1-low-(hip[1]+side*.5*math.sin(math.radians(b))+p[1]),t)
        return dict(x=x-1,y=y+32,b=b,h=-.4*b,ne=ne,na=na,fl_e=fe,fa=fa,nl=foot(near,-5),fl=foot(far,6),front=0,low=10,co=4,co2=0,fe=0,ta=0,**{**dict(rim='bnf',face=''),**k})
    HANG=as_knight((-1.4,17.6),13,(11,-4.5),(22,-1),(24.4,-8.7),(35,-7),face='shut')
    OUT=[(as_knight((.6,14.4),9,(11.1,-5.8),(22,-1),(25.1,-10.5),(35,-7)),150),(as_knight((1.3,3.2),19,(13.4,-12),(22,-3),(28.2,-14.6),(35,-8),face='grit'),130,2),(as_knight((4.6,-8.500),46,(22,-17.500),(25,-4),(33,-17),(36,-8),(-10,16,40),(-6,20,30),face='grit'),130,2),
      (as_knight((11,-20),34,None,(27,-17),None,(41,-16),(-9,17,46),(148,0),rim='bn'),140,2),(as_knight((20,-22),18,None,(27,-23),None,(43,-22),(142.500,0),(158,0),rim=''),120),
      (dict(REST,x=30,y=2,b=5,h=-3,ne=(18.500,-39),na=(22,-29),fl_e=(43,-39),fa=(45,-28),nl=(20,0,0),fl=(40,0,0)),100),({**REST,'x':32,'nl':(20,0,0),'fl':(42,0,0)},110)]
    m('edge',[(as_knight((1.9,15.3),4,(10.4,-9.9),(21,-6),(21.7,-13.7),(31,-13),face='ouch'),70),(as_knight((-1.8,16.1),15,(11.4,-8.7),(21,-3),(24,-9.6),(34,-8),face='shut'),110)],{**REST,**HANG})
    m('hang',[({**HANG,'y':HANG['y']+d,'b':13-e,'fx':('stars',i*2)},210) for i,(d,e) in enumerate(((0,0),(.2,1),(-.8,2),(.2,1)))],{**REST,**HANG},True)
    m('climb',OUT,{**REST,**HANG},ends=32)
    SEA=dict(low=26);m('climbsea',[({**HANG,**SEA,'rim':'bnfa','y':HANG['y']+46,'b':0,'h':0,'ne':(3,36),'na':(8,26),'fl_e':(12,32),'fa':(12,20)},60),({**HANG,**SEA,'rim':'bnfa','y':HANG['y']+24,'b':4,'h':0,'ne':(6,12),'na':(14,2),'fl_e':(16,4),'fa':(25,-5),'face':''},120,2),({**HANG,**SEA,'y':HANG['y']+10,'rim':'bnfa','ne':(10,-1),'na':(21,-2),'fl_e':(23,-5),'fa':(35,-7)},200,2),({**HANG,**SEA},170)]+[({**k[0],**({} if k[0].get('rim','b')=='' else SEA)},*k[1:]) for k in OUT],{**REST,**HANG,**SEA},ends=32)
    WET=dict(b=8,h=10,y=2,arm=(-4,22),farm=(6,21),face='shut',fe=-30,ta=-12)
    m('soaked',[({**WET},300),(dict(h=0,b=2,fe=14,ta=20,x=-2),60),(dict(h=12,b=8,fe=-24,ta=-24,x=2),60),(dict(h=0,b=2,fe=14,ta=20,x=-2),60),(dict(h=12,b=8,fe=-24,ta=-24,x=2),60),(dict(h=4,b=4,fe=0,ta=0,x=0),200,2),(dict(fresh=1),200,2)],{**REST,**WET})
    # the rope
    R=dict(b=-14,h=10,y=-2,arm=(22,-5),farm=(9,-19),nl=(4,10,-8),fl=(16,14,-20),co=8,co2=4,ta=4,fe=4)
    m('grab',JUMP[:2]+[(dict(b=2,arm=(20,-9),farm=(8,-20),nl=(-12,12,40),fl=(12,14,0)),80),({**R},90,2,'out')],hands=1)
    m('swing',[({**R,'b':-14+8*math.sin(math.tau*i/8),'nl':(4-7*math.sin(math.tau*i/8),10,-8+16*math.sin(math.tau*i/8)),'fl':(16-7*math.sin(math.tau*i/8),14,-20+16*math.sin(math.tau*i/8)),'co':8+12*math.sin(math.tau*i/8-1),'ta':10*math.sin(math.tau*i/8-1),'fe':8*math.sin(math.tau*i/8-1)},90) for i in range(8)],{**REST,**R},True,hands=1)
    m('letgo',[({**R,'b':4,'nl':(-10,14,30),'fl':(14,16,-10)},70),({**AIR,'front':0,'face':'glad'},120),(dict(nl=(-7,9,18),fl=(12,6,-12),fe=20,ta=30,co=40),110)]+LAND,{**REST,**R},air=(0,2))
    # the cutlass: the hand goes over to the left hip, draws, and brings it round to the front; and back again
    REACH=dict(b=5,h=-4,y=3,x=0,arm=(15,15),nl=(-14,0,0),fl=(12,0,0),farm=(3,20),co=-3)
    m('drawsword',[(REACH,90,2,'out',40),(dict(hold='sword',v=132,vk=.45,arm=(15,12)),45),(dict(arm=(15,0),v=122,vk=.8,b=1),45),(dict(arm=(9,-15),v=84,vk=.9,b=-4,h=2,face='grit',co=6),55),(dict(arm=(14,-14),v=-62,vk=1,b=2),50),(dict(arm=(20,4),v=0,trail=1,b=8,x=3,y=4,fl=(15,0,0)),45),(dict(trail=0,arm=(17,12),v=8),90),({**READY,'face':''},70,3)])
    m('sheathe',[(dict(b=0,h=0,y=1,x=0,arm=(13,-4),v=-88,nl=(-13,0,0),fl=(11,0,0)),100,2),(dict(arm=(13,-9),v=60,vk=.9),55),(dict(arm=(15,0),v=122,vk=.8,b=3,h=-4),60),(dict(arm=(15,12),v=132,vk=.45),60),(dict(hold=None,arm=(15,14)),90),(dict(fresh=1),110,3)],READY)
    # the pistol: out in one jump, in the left hand, and with the right hand the cutlass; and back into the belt with a turn round the finger
    m('draw',[(dict(PULL,arm=(15,14),hold=None,farm=(-9,13),fhold=None,belt=1,front=2,face=''),45),(dict(PULL,arm=(13,2),v=118,vk=.8,farm=(9,4),fv=-46,x=-2),45),(dict(PULL),160)]);m('aim',[({**PULL},260),(dict(y=4,farm=(20,-3.4)),260,2,'io',150),(dict(y=3,farm=(20,-4)),200,2,'io',150)],{**REST,**PULL},True)
    m('shoot',[({**PULL},30),(dict(spent=1,b=-9,x=-4,h=4,farm=(15,-10),fv=-34,fe=14,ta=12,co=-8,v=44),60),(dict(b=-6,x=-3,farm=(16,-8),fv=-22),90),(dict(b=-2,x=0,h=0,farm=(20,-4),fv=0,fe=0,ta=0,co=6,v=34),220,3)],{**REST,**PULL},muzzle=(20,-5))
    m('holster',[(dict(farm=(14,2),fv=-60,face='smile'),60),(dict(fv=-180),50),(dict(fv=-300),50),(dict(fv=-420),50),(dict(farm=(9,5),fv=-540),50),(dict(farm=(0,11),front=2,fv=-630,b=0,y=2),70),(dict(farm=(-9,13),fhold=None,belt=1),110),({**READY,'front':0,'face':'smile'},160,3)],{**REST,**PULL})
    for q,_ in M['holster']['f']:q['spent']=1
    m('shot',[(dict(fresh=1,face='o',b=-4),40)]+KNOCK)
    # the bottle and the cracker
    def thrown(w):
        t=dict(arm=(-14,-13),hold=w,v=-120,b=-13,h=8,x=-5,y=3,nl=(-14,0,0),fl=(13,2,-14),farm=(15,-2),co=-8,face='grit')
        return [(dict(arm=(6,14),hold=w,v=-70),160,2),(t,200,3,'out',50),(dict(b=4,x=2,arm=(4,-20),v=-60,fl=(18,0,0),nl=(-15,0,20),farm=(4,12)),40),(dict(b=16,h=-8,x=6,arm=(20,-6),hold=None,fl=(20,0,0),nl=(-17,0,34),farm=(-9,16),co=16,fe=-8),60),(dict(b=22,y=5,arm=(15,12)),180),(dict(fresh=1),120,3)]
    m('bottle',thrown('bottle'),release=5);m('cracker',[({**k[0],'hat':0},*k[1:]) for k in thrown('cracker')],dict(REST,hat=0),release=5);m('toss',thrown('cracker'),release=5)
    D=dict(b=34,h=8,y=17,x=-3,nl=(-13,0,24),fl=(13,0,0),arm=(9,-9),farm=(2,-12),face='shut',front=2,co=-14,bend=1)
    m('duck',[(D,90,2,'out'),(dict(y=18),130),(dict(y=17),130),(dict(y=18),130)],back=1);m('ducked',[(dict(D),130),(dict(D,y=18,x=-2),130)],{**REST,**D},True)
    m('cheer',[(dict(y=6,b=6,arm=(-6,16),farm=(6,16),face='glad'),80,2),({**CHEER,'lift':10,'farm':(12,-17),'nl':(-12,6,30),'fl':(12,8,10),'co':16,'ta':-14,'fe':-10},120,2,'out'),(dict(lift=11),70),(dict(CHEER,lift=0,y=5,nl=(-12,0,0),fl=(10,0,0),farm=(9,-14),co=-6,fe=10,ta=10),80),(dict(CHEER,y=0,farm=(7,14),co=0,fe=0,ta=0),130),(dict(arm=(-16,-12)),130),(dict(arm=(-11,-17)),130),(dict(arm=(-16,-12)),160),(dict(fresh=1),160,3)])
    m('cheersword',[(dict(y=6,b=6,arm=(2,18),face='glad'),80,2),({**CHEER,'hold':'sword','v':-84,'lift':9,'farm':(12,-12),'nl':(-12,6,30),'fl':(12,8,10),'co':16},120,2,'out'),(dict(CHEER,lift=0,y=4,nl=(-13,0,0),fl=(11,0,0),farm=(8,15),v=-80,co=0),90),(dict(y=0,arm=(-11,-17),v=-70),140),(dict(arm=(-15,-13),v=-104),140),(dict(arm=(-11,-17),v=-70),140),(dict(arm=(-4,18),v=60,b=0,bend=0,face='smile'),140,3),({**READY,'face':''},120,2)],READY)
    # the hat, the parrot, the egg
    U=dict(hat=0,arm=(-7,-16),farm=(8,-15),face='o',b=-6,h=-4)
    m('robbed',[(dict(hat=0,h=10,y=4,face='shut'),90),(U,120,2,'out'),(dict(arm=(-13,-15),farm=(14,-13)),110),(dict(arm=(-7,-17),farm=(8,-16)),110),(dict(arm=(-13,-15),farm=(14,-13)),110),(dict(fresh=1,hat=0),130,3)])
    m('catch',[(dict(hat=0,y=6,b=6,arm=(-4,16),farm=(6,15),h=-14),110,2),(dict(U,lift=12,b=2,nl=(-12,7,34),fl=(12,8,10),arm=(-7,-21),farm=(12,-19),face='glad',h=-10),90,2,'out'),(dict(lift=14,hup=14),90),(dict(lift=0,y=5,nl=(-12,0,0),fl=(10,0,0),b=4,hup=13),90),(dict(y=0,b=0,hup=9,h=4,arm=(-6,-19),farm=(9,-18)),110),(dict(hup=2,arm=(-5,-14),farm=(6,-13),y=2),80,2),(dict(hat=1,hup=None,face='smile',h=8,y=2),160),(dict(h=0),160),(dict(fresh=1,face='smile'),160,3)],dict(REST,hat=0),grabs=4)
    m('pickup',[(dict(hat=0,b=40,h=-6,y=13,x=-4,arm=(9,20),farm=(4,18),nl=(-13,0,18),fl=(12,0,0)),170,3),(dict(hold='hat',v=170),120),(dict(b=14,y=5,arm=(18,2),v=60),70),(dict(hold=None,v=0,b=0,h=0,y=0,x=0,hup=12,arm=(-6,-18),farm=(9,-17),nl=(-12,0,0),fl=(10,0,0)),130),(dict(hup=2,arm=(-5,-14),farm=(6,-13)),70,2),(dict(hat=1,hup=None,h=8,y=2),160),(dict(fresh=1),160,3)],dict(REST,hat=0),grabs=3)
    m('egged',[(dict(hat=0,y=7,b=6,h=14,face='ouch',arm=(-10,14),farm=(10,14)),90),(dict(y=3,h=8),140),(dict(arm=(14,-10),farm=(3,12),h=2),180,2),(dict(arm=(17,-12),h=8),130),(dict(arm=(13,-8),h=0),130),(dict(fresh=1,hat=0,face='shut'),200,3)],dict(REST,hat=0))
    # the mermaid's song
    E=dict(arm=(0,-13),farm=(1,-13),bend=-1,fbend=1,face='ouch',b=8,h=8,y=5,nl=(-13,0,0),fl=(12,0,0))
    m('ears',[(dict(E,h=8+5*math.sin(math.tau*i/6),x=1.6*math.sin(math.tau*i/6)),110) for i in range(6)],{**REST,**E},True)
    m('love',[(dict(b=5*math.sin(math.tau*i/8),h=8*math.sin(math.tau*i/8-.6),x=2*math.sin(math.tau*i/8),arm=(5,11),farm=(-6,11),bend=0,front=2,face='glad',ta=6*math.sin(math.tau*i/8),fe=6*math.sin(math.tau*i/8)),130) for i in range(8)],REST,True)
    raw('lovewalk',walk(arm=(5,11),farm=(-6,11),front=2,face='glad',h=8),step=38/16)
    m('kick',[(dict(y=8,b=10,h=-6,arm=(-12,14),farm=(6,17),face='grit',co=-6),90,2,'out'),(dict(y=2,b=0,flip=1,arm=(-12,8),farm=(12,8),nl=(-9,3,20),fl=(9,9,20),co=36,co2=30,ta=40,lift=5),55),(dict(b=-4,flip=0,lift=10,arm=(-13,3),farm=(12,3),nl=(-4,8,10),fl=(16,18,-30)),50),(dict(b=-26,h=22,x=-5,lift=10,nl=(-9,2,14),fl=(28,21,-66),arm=(-14,8),farm=(4,18),co=20),55),(dict(b=-28,fl=(30,23,-72)),170),(dict(b=-4,h=0,x=0,y=5,lift=0,nl=(-12,0,0),fl=(14,0,0),co=0,co2=0,ta=0),90,2),(dict(fresh=1),120,2)],hit=5)
    # the chest
    m('stomp',[(dict(y=4,arm=(-15,4),farm=(14,4),face='grit',b=2),70),(dict(y=-2,lift=5,arm=(-13,-6),farm=(13,-7),nl=(-9,6,0),fl=(9,2,0)),80,2,'out'),(dict(y=7,lift=0,arm=(-14,10),farm=(14,9),nl=(-9,0,0),fl=(9,0,0),b=6),70)],{**REST,'nl':(-9,0,0),'fl':(9,0,0)},True)
    m('reach',[(dict(b=6,face='smile'),140),(dict(b=26,h=-16,y=6,x=3,nl=(-14,0,16),fl=(17,0,0),farm=(17,6),arm=(-9,17),face='o'),400,4)],hold=1)
    X=dict(out=0,b=22,h=-10,y=6,x=3,nl=(-14,0,16),fl=(17,0,0),farm=(18,9),arm=(-12,2),face='ouch')
    m('bitten',[(X,60),(dict(x=6,b=30,h=-20,y=3,nl=(-12,3,20),arm=(-14,-6)),60),(dict(x=-2,b=12,h=4,y=8,fl=(14,2,-10),nl=(-15,0,0),arm=(-8,8)),60),(dict(x=5,b=28,h=-16,y=4,fl=(17,0,0),arm=(-13,-8)),60)],{**REST,**X},True)
    # hit by the ball, by the bomb: black with smoke
    m('blasted',[({**k[0],**({'fx':('soot',)} if i else {})},*k[1:]) for i,k in enumerate(KNOCK)])
    m('sootyup',[({**k[0],'fx':('soot',)},*k[1:]) for k in UP],{**REST,**LIE,'fx':('soot',)})
    m('sooty',[(dict(fx=('soot',),out=.9,h=12,b=10,y=3,face='shut'),160),(dict(h=2,b=2),90),(dict(h=14,b=12),90),(dict(h=2,b=2),90),(dict(h=14,b=12),200),(dict(h=0,b=0,y=0,face=''),260,2)],{**REST,'fx':('soot',)})
    KN=dict(b=14,h=14,y=18,x=-1,nl=(-15,0,52),fl=(12,0,0),arm=(15,8),hold='sword',v=88,farm=(8,15),face='shut',co=-10)
    m('beaten',[(dict(b=-8,h=12,y=4,arm=(-4,20),v=60,face='ouch'),140,2),(KN,300,4)],READY);m('breath',[(KN,300),(dict(y=19,h=17,b=16),300,3,'io',120),(dict(y=18,h=14,b=14),200,3,'io',120)],{**REST,**KN},True)
    m('look',[(dict(flip=0,h=-6),160),(dict(flip=1,h=0,face='o',y=3),420),(dict(flip=0,face=''),200)])
    # what was that? He scratches his head, looks one way and the other, and shrugs
    Q=dict(arm=(-2,-20),bend=-1,h=9,b=2,face='o',fe=4,ta=4)
    up,down=dict(arm=(0,-22)),dict(arm=(-4,-19));m('confused',[(Q,130,2,'out'),(up,90),(down,90),(up,90),({**down,'h':-4,'b':-2,'face':'shut','fe':-4,'ta':-4},130,2),({**up,'face':'o'},110),(down,110),(up,110),({**down,'h':9,'b':2,'fe':4,'ta':4},150,2)],REST,True)
    m('duckball',[(D,60,2,'out'),(dict(y=19),300),(dict(fresh=1),110,3)])
    m('dodge',[(dict(b=-22,h=14,x=-8,y=4,arm=(-14,8),farm=(-2,18),nl=(-18,0,0),fl=(10,2,-18),face='o',co=-14),240,2,'out',40),(dict(fresh=1),110,3)])
    # from standing to running, before the run comes round (`into`: with which of its pictures). The near foot is already where the run has it a quarter of a step further on, so it stays on the
    # ground and nothing slides; it turns from the front by way of half to the side. The feet go with the way, as in the run: it takes no time of its own
    def start(stand,go):
        L=[]
        for i,(w,out) in enumerate(((.2,.45),(.5,0),(.78,0),(.94,0)),3):
            a,b={**REST,**stand},{**REST,**go[i][0]};q={k:(a[k] if w<.4 else b[k]) if k in SWITCH or a[k] is None or b[k] is None or isinstance(a[k],(str,bool)) else mix(a[k],b[k],w) for k in REST};n=b['nl'];t=n[2]*(0 if i==3 else .6 if i==4 else 1);q.update(nl=(n[0],n[1],t),out=out,bend=b['bend'] if w>.6 else 0,fbend=b['fbend'] if w>.6 else 0);L.append((q,go[i][1]))
        return dict(f=L,loop=False,step=28/.34/12,into=7)
    M['start']=start({},M['run']['f']);M['startsword']=start(dict(hold='sword',v=33,arm=(-3.5,22.5),farm=(7,14)),M['runsword']['f'])
    # what he does to pass the time while he stands there (rests in the game); each begins and ends as he stands
    G=dict(b=5,h=-5,x=2,farm=(13,-12.5),fbend=-1,arm=(-7,20),nl=(-13,0,0),fl=(12,0,0))
    m('gaze',[(dict(flip='head',b=-2),130),(dict(face='shut'),90),(dict(face='',y=1),460),(dict(face='shut'),80),(dict(flip=0,face='',b=0,y=0),90),(G,170,2,'io'),(dict(b=8,x=3,y=1),320,2,'io'),(dict(face='shut'),90),(dict(face=''),380),(dict(fresh=1),180,3,'io')])
    A=dict(arm=(-6,-21),farm=(7,-20),b=-7,h=-8,y=-3,face='shut',nl=(-12,0,16),fl=(10,0,8),co=8,ta=-8)
    m('stretch',[(dict(y=3,b=5,h=4,arm=(-3,15),farm=(4,15),face='shut'),170,2,'io'),({**A,'face':'o'},260,4,'io'),(dict(b=-9,arm=(-9,-20),farm=(4,-21)),220,2,'io'),(dict(b=-5,arm=(-4,-22),farm=(9,-19)),240,2,'io'),(dict(face='shut',b=-7),150),(dict(y=4,b=4,h=4,arm=(-9,19),farm=(8,19),nl=(-12,0,0),fl=(10,0,0),co=-5,ta=6,fe=6),190,3,'io'),(dict(y=2,face='glad'),260),(dict(fresh=1),170,3,'io')])
    K=dict(arm=(-2,14),bend=1,farm=(3,14),fbend=-1,b=-3,h=2,y=1);up,dn=dict(fl=(11,0,-20)),dict(fl=(11,0,0))
    m('tap',[({**K,**dn},200,3,'io'),(up,110),(dn,130),(up,110),(dn,130),(up,110),(dn,130),({**up,'h':-7,'face':'shut'},120),({**dn,'face':''},150),(up,110),(dn,130),(up,110),(dn,220),(dict(fresh=1),190,3,'io')])
    # the weapon: out, once round in the hand, a look along it, and away again
    T=dict(arm=(15,2),x=1,y=2,b=0,h=0,nl=(-13,0,0),fl=(12,0,0),farm=(5,19))
    m('twirl',[(dict(REACH,face=''),110,2,'out',45),(dict(hold='sword',v=132,vk=.45,arm=(15,12)),60),(dict(T,v=100,vk=.8,face=''),60),(dict(v=20,vk=1),60)]+[(dict(v=20-45*k,arm=(15+math.sin(k*.8),1-1.5*math.sin(k*.8))),55) for k in range(1,11)]+[(dict(v=-70-360,arm=(14,4),h=-4,face='smile'),420,2)]
      +[(dict(arm=(13,-9),v=60-360,vk=.9,face='',h=0),70),(dict(arm=(15,0),v=122-360,vk=.8,b=3,h=-4),70),(dict(arm=(15,12),v=132-360,vk=.45),70),(dict(hold=None,arm=(15,14)),90),(dict(fresh=1),170,3)])
    # the same for the knight of the first world, who stands there with his sword and shield in his hands (k-: only made for him)
    I=dict(hold='sword',v=33,vk=1,block=1,arm=(-3.5,22.5),farm=(7,14),shield=(4,3,0,1),nl=(-12,0,0),fl=(12,0,0));IB={**REST,**I};n=lambda name,k:m('k-'+name,k,IB)
    M['k-idle']=dict(f=tween(IB,brea(I),REST),loop=True)
    n('gaze',[(dict(I),90),(dict(flip='head',b=-2,v=50),130),(dict(face='shut'),90),(dict(face='',y=1),460),(dict(face='shut'),80),(dict(flip=0,face='',b=0,y=0,v=40),90),(dict(b=8,h=-5,x=3,y=1,v=64,arm=(-6,17),farm=(10,12),nl=(-13,0,0),fl=(12,0,0)),240,3,'io'),(dict(face='shut'),90),(dict(face=''),420),(dict(fresh=1,**I),180,3,'io')])
    n('stretch',[(dict(I,y=3,b=5,h=4,face='shut'),170,2,'io'),(dict(I,b=-7,h=-8,y=-3,arm=(-7,-20),v=-112,farm=(12,-17),shield=(3,-2,20,1),face='o',nl=(-12,0,16),fl=(10,0,8),co=8,ta=-8),260,4,'io'),(dict(b=-9,arm=(-9,-19),v=-124),220,2,'io'),(dict(b=-5,arm=(-5,-21),v=-104),240,2,'io'),(dict(face='shut',b=-7),150),(dict(I,y=4,b=4,h=4,v=20,arm=(-7,17),co=-5,ta=6,fe=6),190,3,'io'),(dict(y=2,face='glad'),260),(dict(fresh=1,**I),170,3,'io')])
    TI=dict(I,b=-3,h=2,y=1,v=68,arm=(-6,17));up,dn=dict(fl=(11,0,-20)),dict(fl=(11,0,0))
    n('tap',[({**TI,**dn},200,3,'io'),(up,110),(dn,130),(up,110),(dn,130),(up,110),(dn,130),({**up,'h':-7,'face':'shut'},120),({**dn,'face':''},150),(up,110),(dn,130),(up,110),(dn,220),(dict(fresh=1,**I),190,3,'io')])
    n('twirl',[(dict(I,arm=(14,3),v=20,b=2,fl=(12,0,0)),130,2,'io')]+[(dict(v=20-45*k,arm=(14+math.sin(k*.8),1-1.5*math.sin(k*.8))),55) for k in range(1,11)]+[(dict(v=-70-360,arm=(13,3),h=-4,face='smile'),420,2),(dict(I,v=33-360,face=''),170,3,'io')])
    return M
