"""what flies, rolls, bursts and splashes on the pirate ship, and the deck to try the moves on. Run in _sprites: python3 make/pirate_props.py
Writes pirates/props.png, props.json, sky.png and deck.png (the rail and the planks)"""
from rig import *
from hero_rig import bottle,cracker
from outfit_pirate import pieces
from rig import *
import outfit_knight as knight,outfit_caveman as caveman,outfit_scifi as scifi,outfit_snow as snow,outfit_desert as desert,outfit_candy as candy,outfit_mystic as mystic,outfit_diver as diver,outfit_ki as ki
from back_wear import NOW,Pen
import pirate_enemies_move as en
import json,os,random
R={}
P=lambda *q:[(x*S,y*S) for x,y in q]
def frames(name,w,h,n,ms,fn,loop=False,line=True,x=None,foot=None,clean=True):
    o=[]
    for i in range(n):
        c=Canvas(w,h,h);fn(c,i,i/n)
        if clean:c.clean(ground=False,edge=line,loose=1)
        o.append(c.image())
    R[name]=dict(im=o,w=w,h=h,ms=ms if isinstance(ms,list) else [ms]*n,loop=loop,x=x if x is not None else w//2,foot=foot if foot is not None else h//2)
def blob(D,k,x,y,r,cols,seed=0,n=9,wob=.18):
    rnd=random.Random(seed);a=[1+rnd.uniform(-wob,wob) for _ in range(n)]
    for f,c in cols:D.polygon([((x+math.cos(math.tau*i/n)*r*f*a[i])*S,(y+math.sin(math.tau*i/n)*r*f*a[i])*S) for i in range(n)],fill=k(c))
FIRE=[('e8501c',1),('f8942c',.78),('fcd848',.55),('fff6c8',.3)];SMOKE=[('4a4650',1),('6c6874',.82),('8e8a94',.5)];WHITE=[('b8b4c0',1),('dedce4',.84),('ffffff',.5)]
FL=lambda c:[(b,a) for a,b in c]
def boom(big):
    m=big if big>1 else 1 if big else .62
    def fn(c,i,u):
        w=c.w/2;h=c.h*.62
        if i<5:
            r=(12,24,32,34,30)[i]*m;c.draw(lambda D,k:blob(D,k,w,h,r,FL(FIRE if i<3 else FIRE[:3]),i,24 if m>1 else 13,.13 if m>1 else .2),line=i>0,col=hexa('8c2010'))
        if i>=2:
            t=(i-2)/7
            for n in range(13):
                a=math.tau*n/8+.3 if n<8 else math.tau*n/5;d=(16+24*t)*m*(1 if n<8 else .42);r=(13-10*max(0,t-.25)*1.2-(n>7)*2)*m
                if r>1.5:c.draw(lambda D,k:blob(D,k,w+math.cos(a)*d,h+math.sin(a)*d*.8-14*t*m,r,FL(SMOKE if i>3 else [('8c2010',1),('e8501c',.8),('f8942c',.5)]),n*7,16 if m>1 else 8,.1 if m>1 else .18),under=i<4)
        if 1<=i<7:
            for n in range(9):
                a=math.tau*n/9+.1;d=(20+i*7)*m;x,y=w+math.cos(a)*d,h+math.sin(a)*d*.8+i*i*.5;c.draw(lambda D,k:D.rectangle([(x-1.4)*S,(y-1.4)*S,(x+1.4)*S,(y+1.4)*S],fill=k('fcd848' if i<4 else 'e8501c')),line=False)
    return fn
def ooze(c,i,u):
    """the chest melts: black slime wells up over it, it sinks into a puddle, and the puddle into the ground. Foot at row 62"""
    rnd=random.Random(11);mid=c.w/2;t=i/14;up=min(1,t/.2);down=max(0,(t-.2)/.42);down=min(1,down);d2=down*down*(3-2*down);gone=max(0,(t-.68)/.32)
    top=(1-d2)*56*(.35+.65*up)+4.5*(1-gone);half=(36+26*d2)*(1-gone)**.7;B=61
    if half<3:return
    cols=('0a0810','16121f','2c2440','55487a','9a8cc8');edge={}
    for x in range(int(mid-half),int(mid+half)+1):
        e=(x-mid)/half;shape=max(0,1-abs(e)**(3.4-1.4*d2))**(.5+.1*d2);lump=1+.07*math.sin(x*.16+i*.7)+.05*math.sin(x*.29-i*.5);edge[x]=B-top*shape*lump
    front={x:B+2.6*(1-gone)*math.sqrt(max(0,1-((x-mid)/half)**2)) for x in edge}
    for x,y0 in edge.items():
        for y in range(int(round(y0)),int(round(front[x]))+1):
            if not 0<=y<c.h:continue
            dy=y-y0;l=edge.get(x-1,99);r=edge.get(x+1,99);q=0 if dy<1 or y>=front[x]-1 or x-1 not in edge or x+1 not in edge else 1
            run=math.sin(x*.55+rnd.random()*.0+2.1)
            if q and dy>2 and run>.35 and dy<8+10*run*(1-d2):q=2
            if q and 2<=dy<4 and l>y0-.2 and (x*7+i)%9<5:q=3
            c.a[y,x]=hexa(cols[q])+(255,)
    if top>9:                      # it shines, and it bubbles
        for n in range(4):
            x=int(mid-half*.55+n*half*.36);y=int(edge.get(x,B)+4+n%2*3)
            for a,b in((0,0),(1,0),(2,0),(0,1)):
                if y+b<front.get(x,0)-2:c.a[y+b,x+a]=hexa(cols[4])+(255,)
    for n in range(5):
        k=(i*1.0+n*2.7)%5;x=mid+(rnd.random()-.5)*half*1.5;y=edge.get(int(x),B)-1
        if k<2.4 and gone<.6:
            r=1.4+k
            c.draw(lambda D,q:(D.ellipse([(x-r)*S,(y-r)*S,(x+r)*S,(y+r)*S],fill=q(cols[1])),D.ellipse([(x-r*.5)*S,(y-r*.7)*S,(x+r*.1)*S,(y-r*.1)*S],fill=q(cols[4]))),col=hexa(cols[0]))
def build():
    frames('bang',210,196,10,[55,55,65,80,90,90,90,100,100,100],boom(1.65),foot=122);frames('boom',128,120,10,[50,50,60,70,80,80,80,90,90,90],boom(True),foot=76);frames('blast',84,80,10,[45,45,50,60,60,70,70,70,70,80],boom(False),foot=50)
    def muzzle(c,i,u):
        if i<2:
            L=(18,26)[i];c.draw(lambda D,k:(D.polygon(P((2,16),(8,8),(L*.6,11),(L+4,16),(L*.6,21),(8,24)),fill=k('f8942c')),D.polygon(P((2,16),(7,11),(L*.8,16),(7,21)),fill=k('fff6c8'))),col=hexa('8c2010'))
        for n in range(3):
            r=(3,5,6.5,6,4.5,2.5)[i];c.draw(lambda D,k:blob(D,k,12+n*7+i*2.4,16-n%2*4-i*1.6,r-n*.6,FL(WHITE),n),under=True)
    frames('muzzle',52,32,6,[45,45,70,80,80,90],muzzle,x=2,foot=16)
    def bolt(c,i,u):
        c.draw(lambda D,k:(D.line([4*S,5*S,21*S,5*S],fill=k('e0b375'),width=int(1.5*S)),D.polygon(P((20,2.8),(25,5),(20,7.2)),fill=k('e1e7ee')),D.polygon(P((2,2.6),(6,4.4),(6,5.6),(2,7.4)),fill=k('c73f30'))))
    frames('bolt',28,10,1,100,bolt,x=14,foot=5)
    # what flies from the hero who has neither gun nor crossbow; light has its beat (hero_rig.beats)
    for who in('man','woman'):
        for n,o in(('desert',desert),('mystic',mystic),('ki',ki),('diver',diver),('candy',candy)):
            def shot(c,i,u):
                o.now=NOW(who);pen=Pen(c)
                if n=='ki':o.beat=u;o.ranged(c,(9,16),0);o.light(c)
                elif n=='mystic':o.ranged(c,(9,16),0)
                elif n=='desert':o.ranged(c,(12,16),0)
                elif n=='diver':pen.limb((4,16),(26,16),1.3,1.3,o.STEEL);pen.shape([(25,11.6),(35,16),(25,20.4),(27.4,16)],o.STEEL);pen.limb((4,16),(8,16),1.9,1.9,o.BRASS)
                else:
                    d=np.hypot(pen.X+.5-20,pen.Y+.5-16);a=(np.degrees(np.arctan2(pen.Y+.5-16,pen.X+.5-20))+d*34+u*180)%180;pen.fill(d<5.6,np.where(a<90,2,1),o.PINK);c.a[(d<5.6)&(a>=90)]=hexa(o.ICE[3])+(255,)
            frames(f'fly-{n}-{who}',42,32,4 if n in('ki','candy') else 1,50,shot,n in('ki','candy'),foot=16,clean=False)
    def twang(c,i,u):          # what is seen of the string of a crossbow that is let go
        for n in range(3):
            a=math.radians((-38,0,38)[n]);r0,r1=4+i*3,9+i*4;c.draw(lambda D,k:D.line([(6+math.cos(a)*r0)*S,(16+math.sin(a)*r0)*S,(6+math.cos(a)*r1)*S,(16+math.sin(a)*r1)*S],fill=k('fffae1'),width=int((1.8-.4*i)*S)),line=False)
    frames('twang',30,32,3,[40,50,60],twang,x=2,foot=16,clean=False)
    def puff(cols,n0,spread):
        def fn(c,i,u):
            for n in range(n0):
                a=math.pi*(n+.5)/n0;d=spread*(1-(1-u)**2);r=(5.5+2*(n%2))*(1-u*.72)*(.6+min(1,i/1.5)*.4)
                if r>1:c.draw(lambda D,k:blob(D,k,c.w/2+math.cos(a)*d,c.h-7-math.sin(a)*d*.45-6*u,r,FL(cols),n,8,.12))
        return fn
    DUST=[('8a6a48',1),('b89468',.84),('dcc094',.5)]
    frames('puff',64,34,7,65,puff(DUST,5,20),foot=33)
    def poof(c,i,u):       # where an enemy was: as the goblins vanish
        for n in range(11):
            a=math.tau*n/11+.2;q=(n%3)/3;d=(10+30*(1-(1-u)**2))*(.6+q*.5);r=(11-3*q)*(1-u*.85)*(.55+min(1,i/2)*.45)
            if r>1.2:c.draw(lambda D,k:blob(D,k,c.w/2+math.cos(a)*d,c.h*.58+math.sin(a)*d*.75-10*u,r,FL(WHITE),n,8,.14))
        if 1<=i<6:
            for n in range(6):
                a=math.tau*n/6+.6;d=16+i*7;x,y=c.w/2+math.cos(a)*d,c.h*.55+math.sin(a)*d*.8
                for dx,dy in((0,0),(1,0),(-1,0),(0,1),(0,-1)):c.a[int(y)+dy,int(x)+dx]=hexa('fcd848')+(255,)
    frames('poof',110,96,9,[55,55,60,60,65,65,70,70,70],poof,foot=88)
    def splash(c,i,u):
        w=c.w/2;H0=c.h-4;h=(16,34,44,40,26,12,5,2)[i]
        for n in range(7):
            a=(n-3)*.24;x=w+math.sin(a)*(10+i*4.5)*1.4;y=H0-h*math.cos(a)*(1 if n%2 else .72);b=w+(n-3)*(3+i*.9)
            if i<6:c.draw(lambda D,k:(D.polygon(P((b-4,H0),(x-1.6,y),(x+1.6,y),(b+4,H0)),fill=k('4fa8d0')),D.polygon(P((b-1.6,H0),(x-.6,y+2),(x+.8,y+2),(b+1.4,H0)),fill=k('d8f4fc'))),col=hexa('1c4a78'))
        for n in range(9):
            a=(n-4)*.3;d=h*1.12+2;x=w+math.sin(a)*(14+i*6);y=H0-d*math.cos(a)+max(0,i-2)**2*1.6
            if y<H0-2 and i<7:c.draw(lambda D,k:D.ellipse([(x-1.6)*S,(y-1.9)*S,(x+1.6)*S,(y+1.9)*S],fill=k('d8f4fc')),col=hexa('1c4a78'))
        if False:c.draw(lambda D,k:(D.ellipse([(w-14-i*4)*S,(H0-3)*S,(w+14+i*4)*S,(H0+3)*S],fill=k('8cd0ec')),D.ellipse([(w-9-i*4)*S,(H0-1.6)*S,(w+9+i*4)*S,(H0+1.6)*S],fill=k('4fa8d0'))),col=hexa('1c4a78'))
    frames('splash',104,72,8,[50,55,65,75,75,75,80,90],splash,foot=67)
    frames('bottle',40,40,8,45,lambda c,i,u:bottle(c,(20,20),360*u,5.5),True)
    def smash(c,i,u):
        rnd=random.Random(4)
        for n in range(11):
            a=-math.pi*rnd.random();v=rnd.uniform(9,24);x=c.w/2+math.cos(a)*v*(i+1)*.42;y=c.h-8+math.sin(a)*v*(i+1)*.42+(i+1)**2*1.3;y=min(y,c.h-4);q=rnd.random()*6+i;s=rnd.uniform(1.6,3)
            c.draw(lambda D,k:D.polygon(P(*[(x+math.cos(q+t)*s,y+math.sin(q+t)*s) for t in(0,2,4.3)]),fill=k(('4c9a52','2c6a3a','a8dca0')[n%3])))
        c.draw(lambda D,k:D.ellipse([(c.w/2-4-i*3)*S,(c.h-5)*S,(c.w/2+4+i*3)*S,(c.h-1.5)*S],fill=k('8a4a20')),under=True)
    frames('smash',72,48,7,[45,50,55,60,70,90,200],smash,foot=45)
    def barrel(c,i,u):          # darker than the boards it rolls over, with bright iron round it
        w=c.w/2;t=math.tau*u
        def fn(D,k):
            D.ellipse([(w-14)*S,(w-14)*S,(w+14)*S,(w+14)*S],fill=k('8e94a8'));D.ellipse([(w-12.4)*S,(w-12.4)*S,(w+12.4)*S,(w+12.4)*S],fill=k('24110c'));D.ellipse([(w-11)*S,(w-11)*S,(w+11)*S,(w+11)*S],fill=k('5a3020'))
            D.chord([(w-11)*S,(w-11)*S,(w+11)*S,(w+11)*S],180,300,fill=k('784630'))
            for n in(-6.4,-2.1,2.1,6.4):
                e=math.sqrt(max(0,121-n*n));a,b=spin(n,-e,math.degrees(-t)),spin(n,e,math.degrees(-t));D.line(P((w+a[0],w+a[1]),(w+b[0],w+b[1])),fill=k('24110c'),width=int(1.2*S))
            a=spin(0,-5,math.degrees(-t));D.ellipse([(w+a[0]-1.8)*S,(w+a[1]-1.8)*S,(w+a[0]+1.8)*S,(w+a[1]+1.8)*S],fill=k('120806'))
        c.draw(fn)
    frames('barrel',32,32,8,60,barrel,True,foot=31)
    def keg(c,i,u):
        def fn(D,k):
            D.polygon(P((6,2),(30,2),(34,12),(34,26),(30,36),(6,36),(2,26),(2,12)),fill=k('9a6238'))
            for x,y in((9,13),(18,18),(27,23)):D.line(P((x,2),(x-(1.6 if x<18 else 0 if x==18 else -1.6),19),(x,36)),fill=k('5a3420'),width=S)
            D.polygon(P((6,2),(13,2),(11,18),(13,36),(6,36),(2,26),(2,12)),fill=k('b87c48'))
            for y in(6.5,29):D.rectangle([2*S,y*S,34*S,(y+3)*S],fill=k('6a6e80'));D.rectangle([4*S,y*S,16*S,(y+1)*S],fill=k('a0a8b8'))
        c.draw(fn)
    frames('keg',37,38,1,100,keg,foot=37)
    def bomb(c,i,u):
        a=360*u;w=c.w/2;o=lambda x,y:tuple(w+v for v in spin(x,y,a));q=[o(0,-10),o(1,-13),o(4,-15),o(7,-15)]
        c.draw(lambda D,k:D.line(P(*q),fill=k('c89a50'),width=int(1.8*S)));c.draw(lambda D,k:(D.polygon(P(o(-3,-11.500),o(3,-11.500),o(3,-8),o(-3,-8)),fill=k('4c4c54')),D.ellipse([(w-10)*S,(w-10)*S,(w+10)*S,(w+10)*S],fill=k('17171d')),D.ellipse([(w-9)*S,(w-9.6)*S,(w+6)*S,(w+5)*S],fill=k('2c2c34')),D.ellipse([(w-6)*S,(w-7)*S,(w-1.500)*S,(w-2.500)*S],fill=k('8e8e98'))))
        e=o(8,-15.5);c.draw(lambda D,k:(blob(D,k,*e,4.4 if i%2 else 3.2,[(1,'f8942c')],i,8,.4),blob(D,k,*e,2,[(1,'fff6c8')],i)),line=False)
    frames('bomb',44,44,8,55,bomb,True)
    frames('ball',16,16,1,100,lambda c,i,u:c.draw(lambda D,k:(D.ellipse([2*S,2*S,14*S,14*S],fill=k('17171d')),D.ellipse([3*S,2.4*S,11*S,10*S],fill=k('2f2f38')),D.ellipse([4.6*S,4*S,7.4*S,6.8*S],fill=k('8e8e98')))),foot=8)
    frames('egg',14,16,1,100,lambda c,i,u:c.draw(lambda D,k:(D.ellipse([2*S,1.4*S,12*S,14.6*S],fill=k('cdb698')),D.ellipse([2.4*S,1.4*S,10.4*S,12.6*S],fill=k('f8f0dc')))),foot=8)
    def splat(c,i,u):
        d=(0,2,5,9,13)[i];c.draw(lambda D,k:(blob(D,k,22,12,(9,12,12,11,10)[i],[(1,'f8f4e8')],3,11,.28),[D.ellipse([(x-2.200)*S,(12)*S,(x+2.200)*S,(16+d*m)*S],fill=k('f8f4e8')) for x,m in((14,1),(21,.6),(30,1.2))],D.ellipse([17*S,8*S,27*S,15*S],fill=k('f8c030')),D.ellipse([18.500*S,8.800*S,22*S,11*S],fill=k('fff0a0'))))
    frames('splat',44,36,5,[60,90,140,180,260],splat,foot=12)
    frames('cracker',20,20,4,60,lambda c,i,u:c.turn(CR,90*u,(10,10),(10,10)),True)
    def coin(c,i,u):
        w=(6.5,5,2.6,1,2.6,5)[i];c.draw(lambda D,k:(D.ellipse([(9-w)*S,2.500*S,(9+w)*S,15.500*S],fill=k('c07818')),D.ellipse([(9-w*.84)*S,3*S,(9+w*.7)*S,14.600*S],fill=k('fad268')),D.rectangle([(9-w*.2)*S,6*S,(9+w*.12)*S,12*S],fill=k('fff6c8'))))
    frames('coin',18,18,6,65,coin,True)
    def spark(c,i,u):
        L=(8,13,15,11)[i];a0=(0,0,4,9)[i]
        for n in range(8):
            a=math.tau*n/8+.2;l=L*(1 if n%2 else .66);c.draw(lambda D,k:D.line(P((20+math.cos(a)*a0,20+math.sin(a)*a0),(20+math.cos(a)*l,20+math.sin(a)*l)),fill=k('fff6c8' if n%2 else 'f8942c'),width=int(1.8*S)),line=False)
        if i<2:c.draw(lambda D,k:D.ellipse([(20-4)*S,16*S,24*S,24*S],fill=k('ffffff')),line=False)
    frames('spark',40,40,4,[40,45,55,60],spark,line=False,clean=False)
    HEART=['.##.##.','#rr#rr#','#rwrrr#','#rrrrr#','.#rrr#.','..#r#..','...#...'];NOTE=['..####.','..#cc##','..#c#c#','..#c###','###c#..','#ccc#..','#ccc#..','.###...']
    def pix(rows,pal):
        def fn(c,i,u):
            for y,r in enumerate(rows):
                for x,v in enumerate(r):
                    if v!='.':c.a[y+1,x+1]=hexa(pal[v])+(255,)
        return fn
    frames('heart',10,10,1,100,pix(HEART,{'#':'5a0c1c','r':'f04860','w':'ffd0d8'}),clean=False)
    for n,col in(('note1','f8c848'),('note2','f07898'),('note3','70e0c8')):frames(n,10,11,1,100,pix(NOTE,{'#':'14202c','c':col}),clean=False)
    HUH=['.#####.','##www##','#wwwww#','#ww#ww#','###.#ww#'[:7],'...#ww#','..#ww#.','..#ww#.','..####.','..#ww#.','..#ww#.','..####.']
    def huh(c,i,u):          # what a puzzled head thinks
        d=(0,1,2,1)[i]
        for y,r in enumerate(HUH):
            for x,v in enumerate(r):
                if v!='.':
                    for a in(0,1):
                        for b in(0,1):c.a[y*2+a+2+d,x*2+b+2]=hexa({'#':'20120e','w':'ffe066' if y<7 else 'ffc230'}[v])+(255,)
    frames('huh',18,32,4,[260,120,260,120],huh,True,foot=31,clean=False)
    frames('ooze',150,66,15,[70,70,80,80,80,80,80,80,90,90,90,100,110,120,140],ooze,foot=62,clean=False)
    def drip(c,i,u):c.draw(lambda D,k:D.polygon(P((4,1),(6.4,6),(4,8.500),(1.600,6)),fill=k('8cd0ec')),col=hexa('1c4a78'))
    frames('drop',9,10,1,100,drip)
    for who in('man','woman'):
        h=pieces(who)['hat'];frames('hat-'+who,76,76,8,70,lambda c,i,u:c.turn(h,360*u,(43,22),(38,38)),True)
        g=knight.pieces(who)['hat'];frames('hat-knight-'+who,76,76,8,70,lambda c,i,u:c.turn(g,360*u,(57,42),(38,38)),True)
    for who in('man','woman'):
        for n,o,mid in(('caveman',caveman,(60,41)),('scifi',scifi,(60,43)),('snow',snow,(58,44)),('desert',desert,None),('candy',candy,None),('mystic',mystic,None),('diver',diver,None),('ki',ki,None)):
            g=o.pieces(who)['hat']
            if not mid:ys,xs=np.nonzero(g.a[...,3]);mid=((xs.min()+xs.max()+1)/2,(ys.min()+ys.max()+1)/2)
            frames(f'hat-{n}-{who}',76,76,8,70,lambda c,i,u:c.turn(g,360*u,mid,(38,38)),True)
    cap=en.parts('captain','captain')['hat'];frames('hat-captain',104,104,8,75,lambda c,i,u:c.turn(cap,360*u,(78,20),(52,52)),True)
    a=load(en.D+'hammerhead-clumsy.png');m=inside([(12,50),(30,50),(34,59),(49,63),(50,72),(33,69),(26,72),(16,71)],a.shape[1],a.shape[0]);g=a[...,:3].astype(int);grey=(a[...,3]>0)&(g.max(-1)-g.min(-1)<34)&(g.max(-1)<150);sw=cut(a,m&grey)
    def blade(D,k):D.polygon(P((28,60),(29,65),(66,79),(70,79),(68,75)),fill=k('55555c'));D.polygon(P((28,60),(66,75),(68,75),(66,73)),fill=k('8e8e98'))
    b=Canvas(a.shape[1],a.shape[0],a.shape[0]);b.draw(blade);b.over(sw);b.clean(ground=False,loose=20);sw=Part(b.a);frames('sword',80,80,8,60,lambda c,i,u:c.turn(sw,360*u,(40,63),(40,40)),True)
c=Canvas(20,20,20);cracker(c,(10,10));c.clean(ground=False);CR=Part(c.a)
def deck():
    """sky, clouds, sea, rail and planks: 640 wide, goes on without a seam; the deck's edge, on which they stand, at row 196"""
    W,H=640,248;im=Image.new('RGB',(W,H));p=im.load();rnd=random.Random(3);sky=['5aa8d8','6cb4de','80c0e4','98cee8','b4dcec','d0e8ec']
    for y in range(H):
        for x in range(W):
            v=y/118*len(sky);k=int(v);d=v-k
            if d>.72 and (x+y)%2==0 or d>.88 and (x+y)%2:k+=1
            p[x,y]=hexa(sky[max(0,min(len(sky)-1,k))])
    def cloud(cx,cy,s):
        for col,dy,f in(('a8cce0',2,1),('e8f4f8',0,1),('ffffff',-2,.8)):
            for bx,by,r in((-22,2,9),(-10,-3,13),(4,-5,15),(17,0,11),(28,3,7)):
                R0=r*s*f
                for y in range(int(cy+by*s-R0),int(min(cy+7*s+dy,cy+by*s+R0))+1):
                    for x in range(int(cx+bx*s-R0),int(cx+bx*s+R0)+1):
                        if (x-cx-bx*s)**2+(y-cy-by*s-dy)**2<=R0*R0 and 0<=y<H:p[x%W,y]=hexa(col)
    for q in((70,30,1.1),(230,52,.8),(395,26,1.3),(560,48,.9)):cloud(*q)
    for cx,hw,hh in((150,46,16),(470,62,22)):         # islands far off
        for x in range(-hw,hw+1):
            t=int(hh*(1-(x/hw)**2)*(.8+.2*math.sin(x*.35)))
            for y in range(t):p[(cx+x)%W,117-y]=hexa('6aa48c' if y>t*.55 else '4c8878')
    for y in range(118,196):
        for x in range(W):
            t=min(.99,(y-118)/54);b=['2f86b4','2878a8','216a9a'][min(2,int(t*3))];w=math.sin(math.tau*(x/W*(18-int(t*3)*4))+y*1.7)
            p[x,y]=hexa('8cd0e4' if w>.965-.05*t else '4aa0c8' if w>.8 else b)
    im.save('pirates/sky.png',optimize=True);im=Image.new('RGBA',(W,H),(0,0,0,0));p=im.load();O=lambda c:c+(255,)
    wood=['6a4024','7c4c2c','8c5834','a06c42'];K0=O(hexa('20120e'))
    for y in range(150,196):              # the rail and its posts
        for x in range(W):
            post=x%64<12
            if 150<=y<160:p[x,y]=K0 if y in(150,159) else O(hexa(wood[3] if y<153 else wood[2] if y<156 else wood[1]))
            elif post and y<196:q=x%64;p[x,y]=K0 if q in(0,11) else O(hexa(wood[2] if q<4 else wood[1] if q<8 else wood[0]))
            elif 184<=y:p[x,y]=K0 if y==184 else O(hexa(wood[1] if y<189 else wood[0]))
    for y in range(196,H):                # planks: the edge one walks on, seen a little from above
        t=y-196;row=[0,7,16,27,40,99];k=next(i for i in range(5) if row[i]<=t<row[i+1])
        for x in range(W):
            seam=(x+k*53)%107==0;g=rnd.random();p[x,y]=K0 if t==row[k] and t or t==0 else O(hexa('4a2c1a')) if seam else O(hexa(('a8744a','9a683f','8c5c36','7c5030','6c4428')[k] if g>.05 else ('8e5e38','84562f','764a2a','683f24','5a361e')[k]))
        for x in range(0,W,107):
            q=(x-k*53)%W
            for d in(-4,4):
                if t-row[k]==3:p[(q+d)%W,y]=O(hexa('3a3a44'))
    im.save('pirates/deck.png',optimize=True)
if __name__=='__main__':
    os.makedirs('pirates',exist_ok=True);build();w=max(r['w'] for r in R.values());rows=[];meta={};X=Y=rowh=0;W=1024;place=[]
    for n,r in sorted(R.items(),key=lambda v:-v[1]['h']):
        f=[]
        for im in r['im']:
            if X+r['w']>W:X=0;Y+=rowh;rowh=0
            place.append((im,X,Y));f.append([X,Y]);X+=r['w'];rowh=max(rowh,r['h'])
        meta[n]=dict(w=r['w'],h=r['h'],x=r['x'],foot=r['foot'],f=f,ms=r['ms'],loop=r['loop'])
    o=Image.new('RGBA',(W,Y+rowh),(0,0,0,0))
    for im,x,y in place:o.paste(im,(x,y))
    o.save('pirates/props.png',optimize=True);json.dump(meta,open('pirates/props.json','w'));deck();print(len(place),'pictures',o.size)
