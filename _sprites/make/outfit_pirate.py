"""the pirate, man and woman, for the rig (hero_rig.py). The standing pictures (drafts/pirates/) are cut into head, body, coat tails and feathers; arms, legs, sword,
pistol and the small round shield are drawn at every place"""
from hero_rig import *
import limbs,cape,hair as locks
from drawn import Pen as Pen_
import hands
tone_=hands.tone
OFF=dict(man=0,woman=-1)          # she stands one pixel further to the left in her picture
NAVY=('1a1c3c','262a56','3e4886');CREAM='cdb698'
BREECH=(('43342a','62503f','7e6950'),('2d231c','43342a','574637'));BOOT=(('38201c','543226','764830'),('28160f','402519','5a3626'))
GLOVE=(('38201c','543226','764830'),('28160f','38201c','543226'));SKIN=dict(man='f6c89c',woman='f8c99d')
L1,L2=13.2,13.2
ABOUT=dict(name=('Pirate','Pirata'),after='w1',gear=dict(melee='cutlass',block='small round shield, only seen when it is needed',ranged='pistol, in the belt'),
    loose=('feather','tail','coat2'),own='swings the pistol round his finger',
    swaps=('coat: its near side is drawn at its place, from the shoulder to the hem; the far tail turns by itself','head: a face for every mood; the other way round when he looks behind him'),back=False)
now=None;BLADE=38;TOWARD=HILT_FIRST=False;SHIELD_AT=(4,1,0,1)
JOINTS=dict(hip=(43,72),near=(33.5,51.5),far=(53.5,51.5),neck=(45,45),fleg=(48,73),nleg=(36.5,73),arm=(12,11.5))
def joints(who):return dict(JOINTS,hat=(44+OFF[who],27))
has_shield=lambda q:q['block']
TAN=(('f6c89c','f0cda1'),('f8c99d','f0cda1'),('dea076','c99a73'))          # the skin of his picture: that of the knight
def same_face(a,k,who):
    """the knight's face, from the ear to the line of the cheek, in the place of the one in the pirate's picture, which was broader: what is before it moves up to it"""
    x,y,x0,x1,y0,y1=(-17,-19,57,69,52,62) if who=='man' else (-18,-18,59,70,50,62);gone=2 if who=='man' else 1;w=a.shape[1];e=x1+x
    for j in range(y0,y1):
        r=a[j+y];s=k[j,x0:x1];m=s[:,3]>0;r[x0+x+gone:e+gone][m]=s[m]
def same_hair(a,k,who):
    """what one sees of the hair under hat or kerchief: the knight's own. a: the pirate's head, k: the knight's without a hat"""
    dx,dy=(-15,-19) if who=='man' else (-17,-18);b=a[...,:3].astype(int);r,g,l=(b[...,i] for i in range(3));h,w=a.shape[:2]
    cloth=(a[...,3]>0)&((r>g*2.3)&(r>120)|(l>r+15)&(l>50));hat=np.zeros((h,w),bool)
    for q in groups(cloth,True):
        if len(q[0])>12:hat[q]=True
    for x in range(48+dx,75+dx):
        col=np.flatnonzero(hat[:40,x]);top=col.max()+2 if len(col) else 50+dy
        for y in range(max(top,46+dy),60+dy):
            q=k[y-dy,x-dx]
            if q[3] or x-dx>=68:a[y,x]=q if q[3] else 0
def pieces(who):
    a=load(f'drafts/pirates/{who}.png');h,w=a.shape[:2];o=OFF[who];Y,X=np.mgrid[0:h,0:w];X=X-o;P={};on=a[...,3]>0
    # the head: all above the collar, with what hangs from it
    blue=on&(a[...,2].astype(int)>a[...,0].astype(int)+30)
    head=(Y<=43)&~((Y>=42)&(X>=54))
    if who=='woman':head|=(Y<=45)&(X>=26)&(X<=33)&~blue|((Y<=47)&(X>=53)&(X<=55))&~blue&(Y<=44);head&=~((Y==43)&(X>=41)&(X<=51)&dark(a))|(Y<=42)
    else:head|=(Y<=44)&(X<=32)&~blue
    feather=inside([(12,5),(31,5),(35,20),(31,22),(26,21),(19,26),(12,26)],w,h)&on&~blue
    f=shift(feather,o,0) if o else feather;keep=(X>=29)
    P['feather']=cut(a,f&head);P['head']=cut(a,head&(~f|keep))
    # what hangs behind: the ends of his kerchief, or her tail of hair
    t=(X<=(31 if who=='man' else 33))&(Y>=(33 if who=='man' else 35))&head
    P['tail']=cut(a,t);P['head'][t&(X<=(30 if who=='man' else 31))]=0
    for g in groups(P['head'][...,3]>0,True):
        if len(g[0])<40:P['head'][g]=0
    # the body without the near arm, the sword and the far sleeve
    body=(Y>=43)&(Y<=83)&(X>=36)&(X<=57)&~head
    grey=on&(a[...,:3].min(-1)>140)&(a[...,2]>=a[...,0]+6)
    blade=(Y>=74)&(Y>=74+(X-34)*.42)&(X<=49);body&=~blade;body&=~((Y>=70)&(X<=36))&~((X>=56)&(Y>=64))
    B=cut(a,body)
    pistol=(X>=36)&(X<=42)&(Y>=59)&(Y<=66)&body
    P['pistol_belt']=cut(a,pistol&~((X==42)&(Y<62)))
    c=Canvas(w,h,h);q=lambda x,y:((x+o)*S,y*S)
    def back(D,k):
        D.polygon([q(*v) for v in((30,47),(33,45),(41,45),(43,62),(57,60),(57,77),(50,79),(48,70),(32,70),(31,62),(29,52))],fill=k(NAVY[0]))          # the coat itself lies over it: coat()
        D.polygon([q(*v) for v in((31.5,65),(37,65),(37,68.6),(31.5,68.6))],fill=k(BOOT[0][1]))          # the belt goes on round him
    c.draw(back);b=c.a;m=B[...,3]>0;b[m]=B[m]
    # a plain shirt with a row of small folds down the middle, and lapels without specks
    v=b.astype(int);seen=(b[...,3]>0)&(v[...,:3].max(-1)>45);shirt=(X>=43)&(X<=50)&(Y>=49)&(Y<=62)&seen&(v[...,0]<=v[...,2]+90)|(X>=43)&(X<=50)&(Y>=52)&(Y<=61)&(b[...,3]>0)
    red=(v[...,0]>120)&(v[...,1]<70);shirt&=~red;b[shirt]=hexa('f3e4c4')+(255,);b[shirt&((X>=49)|(Y>=61)|((X==46)&(Y%3==0)))]=hexa(CREAM)+(255,)
    gold=(v[...,0]>200)&(v[...,1]>170)&(v[...,2]<140);lapel=((X<=42)&(Y<=58)|(X>=51)&(X<=56)&(Y<=64))&(Y>=46)&seen&~red&~gold&(v[...,0]>v[...,2]+8);b[lapel]=hexa(NAVY[1])+(255,)
    b[(Y>=70)&(v[...,:3].min(-1)>120)]=0
    # her own colours at the edge of the far lapel: a line where the sleeve was
    e=(X==57)&(Y>=46)&(Y<=68);b[e&(b[...,3]>0)]=K+(255,);b[70:,:50+o]=0;P['body']=b          # below the belt: hips()
    c=Canvas(w,h,h)                      # the far one, behind the legs
    def far(D,k):
        D.polygon([q(*v) for v in((50,60),(57,60),(59.6,71),(62.4,83),(59.4,86.4),(55,81),(52,73))],fill=k(GOLD[0]))
        D.polygon([q(*v) for v in((50,60),(57,60),(59,71),(61,81.6),(59.2,83.8),(56,79.4),(53.5,72))],fill=k(NAVY[1]))
        D.polygon([q(*v) for v in((50,60),(54,60),(56.4,72),(58,81),(56,78),(53,71))],fill=k(NAVY[0]))
    c.draw(far);P['coat2']=c.a
    # without the hat: the kerchief goes over the head
    c=Canvas(w,h,h);cx=46+o;bt=29
    def dome(D,k):
        D.chord([(cx-11.5)*S,(bt-13)*S,(cx+10.5)*S,(bt+11)*S],180,360,fill=k('841220'));D.chord([(cx-9.5)*S,(bt-12.4)*S,(cx+9.5)*S,(bt+9)*S],180,360,fill=k('b21e28'));D.chord([(cx-6)*S,(bt-11)*S,(cx+5)*S,(bt+1)*S],180,360,fill=k('de3430'))
        for x,y in((cx-7,bt-5),(cx-1,bt-8),(cx+5,bt-4),(cx,bt-3)):D.ellipse([(x-.9)*S,(y-.9)*S,(x+.9)*S,(y+.9)*S],fill=k('f3e4c4'))
    c.draw(dome);d=c.a;hh=P['head'].copy();hat=((Y<=24)|((X<=37-(Y-24)*.6)&(Y<=31))|((X>=52)&(Y<=28)&blue)|((Y<=30)&(X>=56)))
    if who=='woman':hat=(Y<=26)|((X<=36-(Y-26)*.4)&(Y<=30))|((X>=52)&(Y<=29)&(blue|dark(a)))
    hh[hat]=0;m=hh[...,3]>0;d[m]=hh[m]
    z=(Y<=33)&(d[...,3]>0)&(d[...,2].astype(int)>d[...,0].astype(int)+30)&(d[...,1]<90)&((X<43)|(X>54));d[z]=K+(255,);z=(((X<=31+o)|(X>=58))&(Y<=33));d[z&dark(d)]=0;cc=Canvas(w,h,h);cc.a=d;cc.clean(ground=False,edge=True);cc.a[(Y>=43)&(d[...,3]==0)]=0;P['bare']=cc.a
    # the hat alone
    ht=P['head'].copy();ht[~hat]=0;m=(P['feather'][...,3]>0);ht[m]=P['feather'][m];cc=Canvas(w,h,h);cc.a=ht;cc.clean(ground=False);P['hat']=cc.a
    # faces
    sk=np.array(hexa(SKIN[who])+(255,),np.uint8)
    def face(src,kind):
        z=src.copy();n=o
        if who=='man':boxes=((42,34,47,36),(50,33,50,36));lid=((42,47,35),(50,51,35))
        else:boxes=((43,34,48,37),(51,34,51,37));lid=((44,48,36),(51,52,36))
        for x0,y0,x1,y1 in boxes:z[y0:y1+1,x0+n:x1+n+1]=sk
        for x0,x1,y in lid:
            z[y,x0+n:x1+n+1]=(56,32,28,255)
            if kind=='glad':z[y,x0+n:x1+n+1]=sk;z[y-1,x0+n+1:x1+n]=(56,32,28,255);z[y,x0+n]=(56,32,28,255);z[y,x1+n]=(56,32,28,255)
        return z
    def mouth(z,kind):
        z=z.copy();x,y=(47,40) if who=='man' else (47+o,41)
        z[39:43,43+o:52+o][(z[39:43,43+o:52+o,3]>0)&~dark(z[39:43,43+o:52+o])]=sk
        if kind=='o':z[y-1:y+2,x:x+3]=(90,20,26,255);z[y-1,x:x+3]=(56,16,20,255)
        if kind=='smile':z[y-1,x-2]=z[y-1,x+3]=z[y,x-1:x+3]=(110,34,34,255)
        if kind=='grit':z[y-1,x-1:x+3]=(56,16,20,255);z[y,x-1:x+3]=(243,228,196,255);z[y+1,x-1:x+3]=(56,16,20,255)
        return z
    for n in('head','bare'):
        s=P[n]
        P[n+'-shut']=face(s,'shut');P[n+'-glad']=mouth(face(s,'glad'),'smile');P[n+'-smile']=mouth(s,'smile');P[n+'-o']=mouth(s,'o');P[n+'-ouch']=mouth(face(s,'shut'),'grit');P[n+'-grit']=mouth(s,'grit')
    import outfit_knight as knight
    own=knight.pieces(who)
    for n in P:
        if n.split('-')[0] in('head','bare'):same_hair(P[n],own['bare'+n[4:]].a,who);same_face(P[n],own['head'+n[4:]].a,who)
        for a_,b_ in TAN:P[n][(P[n][...,:3]==hexa(a_)).all(-1)]=hexa(b_)+(255,)
    return {k:Part(v) for k,v in P.items()}
def leg(c,hip,ank,turn,far):
    """breeches, boot with a turned-down top and a strap with a gold buckle"""
    if not hasattr(now,'knees'):now.knees={}
    if not hasattr(now,'thigh'):now.thigh={}
    f=lambda r:(r[0],r[1],r[2],r[2]);l=limbs.Leg(c,now,hip,ank,turn,0 if not far else 1);l.pen=Pen_(c);l.far=0;br,bt=f(BREECH[far]),f(BOOT[far])
    m=l.cloth(br,11);now.thigh[far]=(m,c.a.copy(),l);l.foot(bt,7.8,-4.8);l.rows(0,1,bt,0);l.shaft(12,bt);m=l.shaft(14.4,bt,(1.1,.7),9.6);l.ring(10.4,bt[0],m)
    x,y=l.at(1.2,6.4);l.pen.stamp(x-1,y-1,('gg','gg'),dict(g=GOLD[1]),False)
def arm(c,s,e,h,far):
    """the sleeve of the coat, with its cuff turned back above the wrist"""
    back=far=='back';far=far and not back;a=limbs.Arm(c,s,e,h,0,now.who,back);nv=(NAVY[0],NAVY[0],NAVY[1],NAVY[1]) if far else (NAVY[0],NAVY[1],NAVY[2],NAVY[2]);a.k=(.95 if now.who=='woman' else 1)*(.94 if far else 1)
    a.on(0 if not back else -5,4,5.1 if not back else 5.4,4.9,nv,top=3 if not back else 5);m=a.cuff(3.9,7,5.6,5.2,nv);a.ring(10.4,(GOLD[0] if far else GOLD[1]),m)
def hand(c,h,far):
    g=GLOVE[bool(far)];hands.fist(c,now,h,False,(g[0],tone_(g[1],.82),tone_(g[2],.86),tone_(g[2],1.12)))
FRONT=(3.6,6)
def guard(c,h,v,vk):sword(c,h,v,vk,True)
def sword(c,h,v,vk,bow_only=False):
    ux,uy=math.cos(math.radians(v)),math.sin(math.radians(v));n=1 if ux>=0 else -1;nx,ny=-uy*n,ux*n;X=vk
    P=lambda s,w:((h[0]+ux*s*X+nx*w)*S,(h[1]+uy*s*X+ny*w)*S);L=38
    # the back of the blade is nearly straight, the edge swells and curves up to the point
    back=[(4,-2.2),(14,-2.4),(24,-2.4),(32,-3),(L,-4.4)];edge=[(L-2,-1),(33,1.6),(26,2.7),(16,2.6),(4,2)]
    def fn(D,k):D.polygon([P(*q) for q in back+edge],fill=k('a0a8b8'));D.polygon([P(*q) for q in back]+[P(L-3,-2.4),P(31,-1.1),P(24,-.7),P(14,-.7),P(4,-.7)],fill=k('e2e8f0'))
    if not bow_only:c.draw(fn)
    def bow(D,k):          # the gold guard round the hand
        q=[P(-6/max(X,.45),2),P(-4/max(X,.45),6.2),P(1,6.8),P(4.9,5)]
        for a,b in zip(q,q[1:]):D.line([a,b],fill=k(GOLD[1]),width=int(1.9*S))
        D.polygon([P(4,-4.8),P(5.8,-4.8),P(5.8,5),P(4,5)],fill=k(GOLD[1]))
        if not bow_only:D.polygon([P(-7.4/max(X,.45),-1.6),P(-4.6,-1.6),P(-4.6,1.8),P(-7.4/max(X,.45),1.8)],fill=k(GOLD[1]))
    c.draw(bow)
def ranged(c,h,v,P=None,loaded=True):
    """as the captain's, smaller: v the way it points"""
    ux,uy=math.cos(math.radians(v)),math.sin(math.radians(v));n=1 if ux>=0 else -1;nx,ny=-uy*n,ux*n;P=lambda s,w:((h[0]+ux*s+nx*w)*S,(h[1]+uy*s+ny*w)*S)
    def fn(D,k):
        D.polygon([P(-3.4,2.6),P(-1.8,-2.6),P(8,-3.4),P(12,-3),P(12,-.6),P(5,.4),P(1.8,3.4)],fill=k('764830'));D.polygon([P(-3.4,2.6),P(-2.6,.4),P(1.6,.6),P(1.8,3.4)],fill=k('543226'))
        D.polygon([P(2,-6),P(19,-6),P(19,-3.1),P(2,-3.1)],fill=k('a0a8b8'));D.polygon([P(2,-6),P(19,-6),P(19,-4.9),P(2,-4.9)],fill=k('e2e8f0'));D.polygon([P(17.4,-6.6),P(20,-6.6),P(20,-2.4),P(17.4,-2.4)],fill=k(GOLD[1]))
        D.polygon([P(-.6,-7),P(1.4,-8),P(3,-5.6),P(1,-4.6)],fill=k('6a7286'));D.polygon([P(6.4,-3.6),P(8,-3.6),P(8,-.6),P(6.4,-.6)],fill=k(GOLD[1]))
    c.draw(fn)
def shield(c,P,at,turn,flat):
    """a small round shield of dark wood with an iron rim and boss; flat: seen from the side it is narrower"""
    r=9.6;k=max(.35,flat*.86);cs,sn=math.cos(math.radians(turn)),math.sin(math.radians(turn))
    def oval(D,rx,ry,col,ox=0,oy=0):D.polygon([((at[0]+(ox+rx*math.cos(a))*cs-(oy+ry*math.sin(a))*sn)*S,(at[1]+(ox+rx*math.cos(a))*sn+(oy+ry*math.sin(a))*cs)*S) for a in(math.tau*i/40 for i in range(40))],fill=col)
    def fn(D,q):
        oval(D,r*k,r,q('6a7286'));oval(D,r*k-.4,r-.4,q('a0a8b8'),-.5,-.6);oval(D,r*k-1.9,r-1.9,q('543226'));oval(D,r*k-2.6,r-2.6,q('764830'),-.5,-.5)
        for x in(-3.2,.4,3.8):
            y=math.sqrt(max(0,1-(x*k/(r*k-2.2))**2))*(r-2.4);D.line([((at[0]+x*k*cs+y*sn)*S,(at[1]+x*k*sn-y*cs)*S),((at[0]+x*k*cs-y*sn)*S,(at[1]+x*k*sn+y*cs)*S)],fill=q('38201c'),width=int(S*.9))
        oval(D,3.2*k,3.2,q('6a7286'));oval(D,2.3*k,2.3,q('e2e8f0'),-.4,-.5)
    c.draw(fn)
# The near side of the coat is one piece: from the shoulder, where the sleeve is sewn on, down to the hem in the line of the knight's cape; and its edge runs from the lapel above the belt straight
# to the back corner of the hem. What is above the belt stays on the body, what hangs swings. OUT, EDGE: x for every row, in the standing picture
OUT=cape.line([(31,46),(28,50),(27,56),(25,62),(22,69),(18,76),(14,82),(11,87)]);EDGE=cape.line([(38,59),(34,65),(29,72),(23,80),(18,87)]);ROWS=range(46,88)
def hang(p):
    """where a point of the coat is in this pose"""
    turn=max(-16,min(20,p.q['co']*.4))-3*p.out
    def at(x,y):v=spin(x-32,y-50,turn*max(0,min(1,(y-52)/14)));return p.at(32+v[0],50+v[1])
    return at
def coat(p,inside=False):
    at=hang(p);c=Canvas(W,H,FOOT);P=lambda l:[(x*S,y*S) for x,y in(at(*v) for v in l)];half=lambda y,u:OUT[y]+(EDGE.get(y,37.5)-OUT[y])*u
    def lining(D,k):D.polygon(P([(33,58),(EDGE[66]-2,66),(EDGE[86],86),(33,85),(46,81),(47,66),(42,58)]),fill=k(NAVY[0]))
    def cloth(D,k):
        front=[(37.5,46)]+[(EDGE[y]+1,y) for y in range(59,88)];D.polygon(P([(OUT[y],y) for y in ROWS]+front[::-1]),fill=k(GOLD[1]))
        D.polygon(P([(OUT[y],y) for y in ROWS if y<86]+[(EDGE[y]-(.5 if y>60 else 0),y) for y in range(85,58,-1)]+[(37.5,59),(37.5,46)]),fill=k(NAVY[1]))
        D.polygon(P([(OUT[y],y) for y in ROWS if y<85]+[(half(y,.5),y) for y in reversed(ROWS) if y<85]),fill=k(NAVY[2]))
    c.draw(lining if inside else cloth);return Part(c.a)
def hull(l):
    l=sorted(set(l));r=[]
    for l_ in(l,l[::-1]):
        k=[]
        for v in l_:
            while len(k)>1 and (k[-1][0]-k[-2][0])*(v[1]-k[-2][1])-(k[-1][1]-k[-2][1])*(v[0]-k[-2][0])<=0:k.pop()
            k.append(v)
        r+=k[:-1]
    return r
def hips(p):
    """the breeches from the belt into the thighs: one cloth, with one line round both and none between them"""
    c=Canvas(W,H,FOOT);m,a,l=p.thigh[0];h=l.len+l.low-7.5;w=l.wide(h)+.4;at=p.at
    s=inside(hull([at(*v) for v in((31.5,65),(31.8,70),(44,65),(45,76))]+[l.at(-w,h),l.at(w,h)]),W,H)|inside([at(*v) for v in((40,65),(56,65),(56,73),(52,78),(45,79),(40,76))],W,H)
    keep=np.zeros((H,W),bool)
    for n in p.thigh:keep|=p.thigh[n][0]&~dark(p.thigh[n][1])
    t=grow(s)&~s&~keep;c.a[t]=K+(255,);c.a[s]=hexa(BREECH[0][1])+(255,);z=m&s&~dark(a);c.a[z]=a[z];return Part(c.a)
def behind(c,part,p):
    global now
    now=p;o=OFF[p.who];part('coat2',p.r+max(-16,min(20,p.q['co2']*.4)),(54+o,64),p.at(54,64));p.P['coat']=coat(p,True);part('coat',0,(0,0),(0,0))          # it swings as the knight's cape does
def trunk(part,p,sunk):
    q,o,r,he,man=p.q,OFF[p.who],p.r,p.he,p.who=='man';hs=(43+o,72);cv=lambda:next(x.cell_contents for x in part.__closure__ if isinstance(x.cell_contents,Canvas))
    part('tail',he+q['ta'],(32+o,34) if man else (33+o,35),p.on(32,34) if man else p.on(33,35));p.P['hips']=hips(p);sunk('b',lambda:part('hips',0,(0,0),(0,0)));sunk('b',lambda:part('body',r,hs,p.hip))
    if q['belt']:sunk('b',lambda:part('pistol_belt',r,hs,p.hip))
    p.P['coat']=coat(p);sunk('b',lambda:part('coat',0,(0,0),(0,0)))
    if q['hat']:part('feather',he+q['fe'],(32+o,20),p.on(32,20))
    n='head' if q['hat'] else 'bare';locks.shown(part,p,n+('-'+q['face'] if q['face'] else ''),cv(),he,(45+o,45),(-15,-19) if man else (-17,-18))
    if q['hup'] is not None:z=p.on(44+o,27);part('hat',he,(44+o,27),(z[0],z[1]-q['hup']))
