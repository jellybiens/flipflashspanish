"""the knight, man and woman, for the rig (hero_rig.py). Parts, arm, hand, sword and legs are the ones his approved pictures were drawn with (attack.py, hurt.py,
jump.py), so that a move that is new to him looks like the others. The approved pictures themselves stay as they are: knight_moves.py"""
from hero_rig import *
import attack as a,jump as j,hurt as u
from tone import tone
import fall as fl,hair as locks,hands,limbs
def size(h):a.W=j.W=u.W=fl.W=W;a.H=j.H=u.H=fl.H=h          # they draw in pictures of this size
ABOUT=dict(name=('Knight','Caballero'),after=None,gear=dict(melee='sword',block='shield',ranged='small crossbow'),
    loose=('feather','tail','cape'),own='his moves in the first world are drawn, not made by the rig: attack.py, jump.py, run.py, hurt.py, fall.py, last.py, more.py, idle.py, walk.py',
    swaps=('hand: the blade is over it when it points at us','shield: narrower as it lies down','head: a face for every mood; the other way round when he looks behind him'),back=False)
now=None;BLADE=37;TOWARD=HILT_FIRST=True;SHIELD_AT=(5,2,0,1)
def joints(who):return dict(hip=(57,91),near=(a.HER['SHOULDER'] if who=='woman' else a.HIM['SHOULDER'],65.5),far=(68 if who=='woman' else 65,67),neck=(59,61),fleg=(63,91),nleg=(52,91),arm=(13,13),reach=1.08,hat=(59,45),back=(33,70))
has_shield=lambda q:bool(q['block'] or q['hold']=='sword' and not q['fhold'] and not q['rim'] or q['shield'])
ink=lambda who,l:(a.HER if who=='woman' else a.HIM)['C'][l]
SKIN=dict(man='f0cda1',woman='f0cda1');HAIR=dict(man=('2e1810','4e2d1c','6b3f26'),woman=('875430','c08643','f0cc66'))
def pieces(who):
    size(128);a.use(who);w,h=a.W0,128;full=Image.new('RGBA',(w,h),a.none);B,front=u.torso(who,5,False,False)
    for im in(B,front):im.load()
    B=B.crop((0,0,w,h));front=front.crop((0,0,w,h))
    if who=='man':
        # told apart by the whole figure, then the same colours in the parts
        old=np.asarray(B).copy();t=B.copy();tone(t);new=np.asarray(t);f=np.asarray(front).copy();m=(f==old).all(-1);f[m]=new[m];front=Image.fromarray(f).copy();B=t
    b=np.asarray(B).copy();f=np.asarray(front).copy();Y,X=np.mgrid[0:h,0:w];on=b[...,3]>0;r,g,l=(b[...,i].astype(int) for i in range(3));P={}
    if who=='woman':          # her far shoulder guard goes with the arm
        for q in(b,f):q[(X>=69)&(Y>=62)&(Y<=73)]=0;e=(X==68)&(Y>=64)&(Y<=73)&(q[...,3]>0);q[e]=K+(255,)
        on=b[...,3]>0
    head=on&((Y<=59)|(Y<=61)&(X>=(57 if who=='man' else 58)));tail=on&(X<=48)&(Y>=54)&(Y<=63)&(r>150)&(l<120)
    if who=='woman':tail=grow(tail)&on&(X<=49)&(Y>=53);head&=~tail
    else:tail[:]=False
    fz=inside([(18,24),(45,26),(51,36),(53,43),(50,46),(41,47.5),(34,52),(34,60),(18,60)],w,h)&head;P['tail']=cut(b,tail);
    if who=='woman':P['tail'][63,42:45]=a.C['D'];P['tail'][64,41]=a.C['m']          # the shade under its end
    P['feather']=cut(b,fz);hd=head&~fz
    # under the scarf the neck goes on, so that the head can be turned
    n=cut(b,hd);skin=np.array(hexa(SKIN[who])+(255,),np.uint8);hair=[np.array(hexa(c)+(255,),np.uint8) for c in HAIR[who]]
    m=(Y>=60)&(Y<=65)&(X>=57)&(X<=66)&(n[...,3]==0);n[m]=skin;n[(Y>=60)&(Y<=64)&(X>=50)&(X<57)&(n[...,3]==0)]=hair[1];P['head']=n
    # the body: what of it is before the legs
    t=f.copy();t[head|(Y<60)]=0;t[(Y==60)&(X>54)]=0;P['body']=t
    # behind: the cape; under the body it goes on, so that there is no gap when it swings
    purple=(l>g+14)&(l>=r-14);behind=on&~head&~tail&(X<=(49 if who=='man' else 47)) | on&(Y>=97);e=a.cp.edge(who);z=np.array([e.get(y,99) for y in range(h)])[:,None];behind&=X<z;m=(b[...,3]==0)|~behind;under=m&(X>=np.where(Y<86,44,40))&(X<=54)&(Y>=66)&(Y<=100);k=cut(b,behind);k[under]=np.array(a.C['D'],np.uint8);k[(Y>=93)&(Y<=96)&(X>=40)&(X<=54)]=np.array(a.C['D'],np.uint8);P['cape']=k
    # no hat: his own hair
    c=Canvas(w,h,h)
    def dome(D,q):
        D.chord([48.5*S,37*S,71.5*S,62*S],178,362,fill=q(HAIR[who][0]));D.chord([49.5*S,37.5*S,70.5*S,60*S],180,360,fill=q(HAIR[who][1]));D.chord([54*S,39*S,68*S,54*S],185,345,fill=q(HAIR[who][2]))
        D.polygon([(x*S,y*S) for x,y in((57,43),(63,40.5),(60,47),(56,50))],fill=q(HAIR[who][1]))
        if who=='woman':          # combed back from the parting to the tail
            D.chord([49.5*S,37.5*S,70.5*S,64*S],180,360,fill=q(HAIR[who][2]))
            for y0,y1,l in((40,50,0),(42,52,1),(44.5,53,0),(39.5,45,1)):D.line([(64*S,(y0-1)*S),(57*S,y0*S),(50.5*S,y1*S)],fill=q(HAIR[who][l]),width=int(1.1*S))
            D.line([(65*S,40*S),(68*S,45*S),(69*S,50*S)],fill=q(HAIR[who][1]),width=int(1.2*S))
    c.draw(dome);d=c.a;hh=P['head'].copy();hat=(Y<=(47 if who=='man' else 48))|((X<=48)&(Y<=53))|((X>=71 if who=='man' else X>=74)&(Y<=50));hat&=hd
    purp=hd&purple&(Y<=54);hat|=purp;hh[hat]=0;m=hh[...,3]>0;d[(Y>50)]=0
    if who=='woman':m&=~(dark(hh)&(Y<=52)&(d[...,3]>0)&~dark(d)|dark(hh)&(Y<=52)&(X>50)&(X<70))          # the line under the brim goes: it is all hair
    d[(d[...,3]==0)&dark(hh)&(Y<=52)&(X>50)&(X<70)&(who=='woman')]=hair[1];d[m]=hh[m]
    cc=Canvas(w,h,h);cc.a=d;cc.clean(ground=False);cc.a[(Y>=61)&(hh[...,3]==0)]=0;P['bare']=cc.a
    ht=cut(b,hat);m=P['feather'][...,3]>0;ht[m]=P['feather'][m];cc=Canvas(w,h,h);cc.a=ht;cc.clean(ground=False);P['hat']=cc.a
    ln=np.array(((74,38,28) if who=='man' else (101,53,39))+(255,),np.uint8)
    def face(src,kind):
        z=src.copy()
        if who=='man':boxes=((58,53,64,56),(66,52,67,54));lid=((59,63,55),(66,67,54));brow=((58,63,52),(65,67,51))
        else:boxes=((58,53,64,56),(68,52,68,55));lid=((60,64,55),(67,68,55));brow=()
        for x0,y0,x1,y1 in boxes:z[y0-(who=='woman'):y1+1,x0:x1+1]=skin
        for x0,x1,y in lid:
            z[y,x0:x1+1]=ln
            if kind=='glad' and x1-x0>2:z[y,x0+1:x1]=skin;z[y-1,x0+1:x1]=ln
        return z
    def mouth(z,kind):
        z=z.copy();x,y=(62,59) if who=='man' else (64,59);z[y-1:y+2,x-1:x+4][(z[y-1:y+2,x-1:x+4,3]>0)&~dark(z[y-1:y+2,x-1:x+4])]=skin
        if kind=='o':z[y-1:y+2,x:x+3]=(90,20,26,255);z[y-1,x:x+3]=(56,16,20,255)
        if kind=='smile':z[y-1,x-1]=z[y-1,x+3]=z[y,x:x+3]=(140,62,48,255)
        if kind=='grit':z[y-1,x:x+3]=(74,30,24,255);z[y,x:x+3]=(243,232,205,255);z[y+1,x:x+3]=(74,30,24,255)
        return z
    for n in('head','bare'):
        s=P[n];P[n+'-shut']=face(s,'shut');P[n+'-glad']=mouth(face(s,'glad'),'smile');P[n+'-smile']=mouth(s,'smile');P[n+'-o']=mouth(s,'o');P[n+'-ouch']=mouth(face(s,'shut'),'grit');P[n+'-grit']=mouth(s,'grit')
    for n in [n for n in P if n.startswith('bare')]:P[n]=locks.face(locks.crown(P[n],who),P['head'+n[4:]])          # his own hair and face, as in every outfit
    # the whole shield: hers for both, as in his own moves where it is seen from the front (fall.py)
    z=fl.shield((W/2,64),0,1,True);q=np.asarray(z);P['shield']=q.copy();size(H)
    return {k:Part(v) for k,v in P.items()}
def _pil(c,fn):
    im=Image.fromarray(c.a).copy();fn(im);c.a=np.asarray(im).copy()
def leg(c,hip,ank,_t,far):
    """no leg looks out over the hem behind his tunic, when he draws it up"""
    was=c.a.copy();leg_(c,hip,ank,_t,far);o,u,v=(np.array(now.at(*z),float) for z in((57,91),(58,91),(57,92)));u-=o;v-=o;h,w=c.a.shape[:2];Y,X=np.mgrid[0:h,0:w]
    bx=(X-o[0])*u[0]+(Y-o[1])*u[1];by=(X-o[0])*v[0]+(Y-o[1])*v[1];over=(by<-2)&(bx<0);c.a=c.a.copy();c.a[over]=was[over]
def leg_(c,hip,ank,_t,far):
    who=a.WHO;up=ank[1]+5.6
    if up>FOOT-3 and abs(_t)<4 and now.out>.27 and (not far or abs(hip[0]-ank[0])<11):return limbs.leg(c,hip,ank,round(ank[1]+5.6),far,now.out,who,*j.TONE[who][far])
    _pil(c,lambda im:j.leg(im,hip,ank,_t,j.TONE[who][far],FOOT+(30 if ank[1]>FOOT-3 else 0)-1))
def arm(c,s,e,h,far):
    up=not far and h[0]<s[0] and h[1]<s[1]+5;_pil(c,lambda im:a.armour(im,s,e,h,bool(far) or up,bool(far)))
def hand(c,h,far):
    hands.fist(c,now,h,far,RAMP)
FRONT=(4,6.2)
def grip(c,s,e,h,v,vk):
    """arm, hand and sword in one: pommel and blade, the arm, the fist closed round the handle, and before it the guard, unbroken. vk<.8: the blade points at us, and is before the hand"""
    d=hands.unit(v);k=max(.12,vk);x,y=h;_,fa=hands.palm(e,h);toward=vk<.8 and h[0]<s[0]+14;at=(x,y);pen=hands.Pen(c)
    P=lambda t,w:((x+d[0]*t-d[1]*w)*S,(y+d[1]*t+d[0]*w)*S);G,T=('e6b972','c99a73') if a.WHO=='man' else ('eec963','bd8342');low=1 if d[0]>=0 else -1
    def pommel(D,q):
        D.polygon([P(-6.4*k,-1),P(4,-1),P(4,1),P(-6.4*k,1)],fill=q('4c281f'));r=1.75;X_,Y_=x-d[0]*6.9*k,y-d[1]*6.9*k;D.ellipse([(X_-r)*S,(Y_-r)*S,(X_+r)*S,(Y_+r)*S],fill=q(T));D.rectangle([(X_-r*.8)*S,(Y_-r*.8)*S,X_*S,Y_*S],fill=q(G))
    def blade():_pil(c,lambda im:a.sword(im,at,(d[0]*k,d[1]*k),grip=False,start=4.6))
    def guard(D,q):
        D.polygon([P(4.1,-5.4),P(5.9,-5.4),P(5.9,5.4),P(4.1,5.4)],fill=q(G));w=low*1.8;D.polygon([P(4.1,w),P(5.9,w),P(5.9,low*5.4),P(4.1,low*5.4)],fill=q(T))
    if not toward:blade()
    c.draw(pommel);arm(c,s,e,h,0);hands.fist(c,now,h,0,RAMP)
    if toward:blade()
    c.draw(guard)
RAMP=('c08a63','d9ab7f','f0cda1','f7dcb8')
def sword(c,h,v,vk):
    k=max(.12,vk);d=(math.cos(math.radians(v))*k,math.sin(math.radians(v))*k);_pil(c,lambda im:a.sword(im,h,d))
def ranged(c,h,v,P=None,loaded=True):
    """a small crossbow: wooden stock, steel bow, a bolt on it. It is held where the pistol is"""
    ux,uy=math.cos(math.radians(v)),math.sin(math.radians(v));n=1 if ux>=0 else -1;nx,ny=-uy*n,ux*n;P_=lambda s,w:((h[0]+ux*s+nx*w)*S,(h[1]+uy*s+ny*w)*S)
    def stock(D,k):
        D.polygon([P_(-8,2.6),P_(-7,-1.6),P_(0,-3.6),P_(17,-3.6),P_(17,-.8),P_(3,-.4),P_(-2,2.2),P_(-6,4.6)],fill=k('6a3a28'));D.polygon([P_(-7,-1.4),P_(0,-3.6),P_(17,-3.6),P_(17,-2.3),P_(1,-2.1),P_(-6.6,.4)],fill=k('9a6038'))
        D.polygon([P_(1,-.4),P_(3,-.4),P_(2.4,2.6),P_(.6,2.6)],fill=k('8b8698'))
    c.draw(stock)
    bow=[(11.5,-12.5),(14.6,-10),(16.4,-6),(17,-2.2),(16.4,1.8),(14.6,5.6),(11.5,8)]
    c.draw(lambda D,k:[D.line([P_(*p),P_(*q)],fill=k('aeb1bd'),width=int(2.3*S)) for p,q in zip(bow,bow[1:])]+[D.line([P_(p[0]+.5,p[1]),P_(q[0]+.5,q[1])],fill=k('e1e7ee'),width=int(.9*S)) for p,q in zip(bow[:3],bow[1:4])])
    c.draw(lambda D,k:(D.line([P_(11.5,-12.5),P_(5 if loaded else 11,-3.6),P_(11.5,8)],fill=k('ead6a7'),width=int(.9*S))),line=False)
    if loaded:c.draw(lambda D,k:(D.line([P_(5,-4.6),P_(20,-4.6)],fill=k('e0b375'),width=int(1.4*S)),D.polygon([P_(19,-6.4),P_(23.4,-4.6),P_(19,-2.8)],fill=k('e1e7ee'))))
def shield(c,P,at,turn,flat):c.turn(P['shield'],turn,(W/2,64),at,kx=max(.4,flat*(.92 if a.WHO=='man' else .86)))
def scabbard(c,p):
    """on his left hip, behind him: the hilt looks out before the belt, the end below the cape"""
    q=p.q
    x,y=p.at(66,80);v=math.radians(p.r+122+q['co']*.35);ux,uy=math.cos(v),math.sin(v);nx,ny=-uy,ux;P=lambda s,w:((x+ux*s+nx*w)*S,(y+uy*s+ny*w)*S)
    def fn(D,k):
        D.polygon([P(1,-2),P(24,-1.7),P(26.5,0),P(24,1.7),P(1,2)],fill=k('4c281f'));D.polygon([P(1,-2),P(24,-1.7),P(24,-.3),P(1,-.3)],fill=k('854f2e'));D.polygon([P(21,-2),P(26.5,-1),P(26.5,1),P(21,2)],fill=k('e0b375'))
    def hilt(D,k):D.polygon([P(-.6,-4.6),P(1.4,-4.6),P(1.4,4.6),P(-.6,4.6)],fill=k('e0b375'));D.polygon([P(-7,-1.2),P(-.6,-1.2),P(-.6,1.2),P(-7,1.2)],fill=k('854f2e'));D.ellipse([P(-7,0)[0]-1.7*S,P(-7,0)[1]-1.7*S,P(-7,0)[0]+1.7*S,P(-7,0)[1]+1.7*S],fill=k('e0b375'))
    c.draw(fn);c.draw(hilt)
def behind(c,part,p):
    """what is on his back and at his side: the sword in its sheath, and the cape"""
    global now
    now=p;q=p.q;a.use(p.who)
    if q['hold']!='sword':scabbard(c,p)
    if p.out>.4:          # who stands has the inside of the cape between his legs
        z=min(1,(p.out-.4)*4);x,y=p.hip;c.draw(lambda D,k:D.polygon([(u*S,v*S) for u,v in((x-9,y),(x+8,y),(x+8,y+1+13*z),(x-1,y+14*z),(x-9,y+13*z))],fill=k('%02x%02x%02x'%a.C['D'][:3])))
    part('cape',p.r+max(-16,min(20,q['co']*.4))-3*p.out,(46,64),p.at(46,64))
def trunk(part,p,sunk):
    q,r,he=p.q,p.r,p.he
    part('tail',he+q['ta'],(47,55),p.on(47,55))
    if q['hat']:part('feather',he+q['fe']*.8,(51,43),p.on(51,43))
    n='head' if q['hat'] else 'bare';part(n+('-'+q['face'] if q['face'] else ''),he,(59,61),p.neck)
    if q['hup'] is not None:z=p.on(59,45);part('hat',he,(59,45),(z[0],z[1]-q['hup']))
    sunk('b',lambda:part('body',r,(57,91),p.hip))
