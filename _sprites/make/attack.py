"""the two swipes of the man and of the woman (her own parts are in attack_woman.py). One: the arm goes out to his side, then the sword goes diagonally up from his right to his left, and stops there.
Two: it drops low on his left, then goes diagonally up from his left to his right, stops, and comes down to rest. The two slanting ways cross before
him; only the swipes themselves leave a trail. His body, head and cape come from source/attack-man.png; the arm with its shoulder guard, the sword, its
trail and the step are drawn here. Run in _sprites: python3 make/attack.py"""
from PIL import Image,ImageDraw
import math,json
from woman import dead,lone
W0,W,H,OX,FLOOR,S=136,160,128,16,121,6;N4=((1,0),(-1,0),(0,1),(0,-1));none=(0,0,0,0)
C={k:tuple(int(v[i:i+2],16) for i in(0,2,4))+(255,) for k,v in {'#':'060102','D':'4e2d5a','P':'794880','b':'4c281f','B':'854f2e','g':'e0b375','c':'ead6a7','t':'bd885c','s':'8b8698','S':'aeb1bd','w':'e1e7ee','r':'c73f30'}.items()}
KEY={v:k for k,v in C.items()}
src=Image.open('source/attack-man.png').convert('RGBA')
near=lambda q:min(C.values(),key=lambda c:sum((c[i]-q[i])**2 for i in range(3)))
def frame(i):
    f=src.crop((i*W0,0,i*W0+W0,H));p=f.load()
    for y in range(H):
        for x in range(W0):p[x,y]=near(p[x,y]) if p[x,y][3] else none
    return f
F=[frame(i) for i in range(8)]
isdark=lambda q:q==C['#']
CHEST=['#DDDDDPPPPPPPPPPPDD#']*3+['#DDDDDDPPPPPPPPPPDD#']*3+['#DDDDDDDPPPPPPPPPDD#']*2+['#DDDDDDDDDPPPPPPPDD#','#DDDDDDDDDDPPPPDDDD#','#DDDDDDDDDDDDDDDDDD#','#DDDDDDDDDDDDDDDDDD#']
def shield():
    """the shield seen a little from the side, without the scratch of light"""
    o=Image.new('RGBA',(W0,H),none);p=o.load();q=F[4].load()
    for y in range(69,98):
        for x in range(70,86):p[x,y]=q[x,y]
    for y in range(82,90):
        for x in range(74,86):
            k=KEY.get(p[x,y])
            e=84 if y<88 else 83 if y<89 else 82
            if x>=e-2 or k in('w','s','S'):p[x,y]=none if x>e else C['#'] if x==e else C['D'] if x>=e-2 else C['P']
    for y in(69,70,96,97):
        for x in range(70,86):
            if y<90 or KEY.get(p[x,y]) not in('#','B','t','g') or y==97:p[x,y]=none
    for x in range(75,82):p[x,70]=C['#']
    for x in range(76,81):p[x,71]=C['g']
    return o
SHIELD=shield()
def body(k):
    """upper body without sword and sword arm, and the legs apart"""
    f=F[k].copy();p=f.load()
    for y in range(H):      # everything in front of him goes: sword, hand, shield, bits in the air
        for x in range(W0):
            if x>76 or x>69 and y>56 or x>71 and y>45 and KEY.get(p[x,y]) in('s','S','w','#','b','g','t','B') or x>73 and y<40:p[x,y]=none
    x0=F[5].load()
    if k==4:                # his head as in the next picture, the feathers and the cape of this one
        for y in range(28,58):
            for x in range(W0):
                if x>=52 or y>=46 and x>=41:p[x,y]=x0[x,y] if x<72 or x<78 and y<46 else none
    for y in range(78,95):  # light edges left at the tips
        for x in range(18,20):
            if KEY.get(p[x,y]) in('S','s','w','D','P'):p[x,y]=none
    for y in range(26,50):
        for x in range(24,31):
            if KEY.get(p[x,y]) in('S','s','w') or k==4 and y>36 and KEY.get(p[x,y])=='D':p[x,y]=none
    for y in range(56,71):  # neck and scarf
        for x in range(56,70):p[x,y]=x0[x,y]
    q0=F[0].load()          # the whole scarf, as at rest
    for y in range(60,68):
        for x in range(52,66):
            if KEY.get(q0[x,y]) in('r','b','#') and (y>60 or x<58):p[x+1,y+1]=q0[x,y]
    for y in range(58,71):  # the shoulder guard goes: it is drawn with the arm
        for x in range(44,60):
            if KEY.get(p[x,y]) in('S','s','w','g','t','c','P') and (x<57 or y>66):p[x,y]=C['D']
    for y in range(69,81):
        for i,c in enumerate(CHEST[y-69]):
            if y>70 or i<8 or y==70:p[49+i,y]=C[c]
    for y in range(70,97):  # the cape beside the chest
        for x in range(44,49):
            if y<81 and p[x,y]==C['#'] and p[x-1,y][3]:p[x,y]=C['D']
    for y in range(80,98):  # belt and tunic, whole
        for x in range(46,71):p[x,y]=F[4].load()[x,y]
    for x in range(48,70):
        if KEY.get(p[x,86])=='b':p[x,86]=C['D']
    up=Image.new('RGBA',(W0,H),none);u=up.load();q=p
    for y in range(H):
        for x in range(W0):
            if y<97 or x<45 and y<107 and KEY.get(p[x,y]) not in('b','B') and (x<44 or y<104):u[x,y]=p[x,y]
    # the cape hangs behind the legs too
    end=max(y for y in range(60,107) if u[40,y][3])
    for y in range(90,end+1):
        for x in range(40,58):
            if not u[x,y][3]:u[x,y]=C['#'] if y==end or x==57 else C['D']
    return up
BODY={k:body(k) for k in(4,5)}
def legs(lean,step,dip):
    """both legs of the first picture; hips go forward by lean, the front foot by step"""
    o=Image.new('RGBA',(W,H),none);p=o.load();a=F[1].load()
    q=F[4].load()
    for far in(1,0):
        for y in range(95,122):
            v=max(0,min(1,(y-95)/17));sh=round(lean*(1-v)+(step if far else 0)*v)+OX
            if y>=110:
                for x in(range(58,76) if far else range(36,58)):
                    c=F[0].load()[x,y]
                    if c[3]:p[x+sh,y]=c
                continue
            Y=max(99,y);row={}
            if far:      # right edge, and a leg of one width to the left of it
                R=round(70-1.4*(Y-99)/11)
                for x in range(R-8,R):row[x]=C['B'] if q[x-1,Y]==C['B'] and 105<Y and 63<x<67 else C['b']
                row[R]=row[R-9]=C['#']
            else:
                x=next(x for x in range(38,60) if all(KEY.get(q[x+n,Y]) in('b','B') for n in range(4)));row[x-1]=C['#']
                while KEY.get(q[x,Y]) in('b','B'):row[x]=q[x,Y];x+=1
                row[x]=C['#']
            for x,c in row.items():p[x+sh,y]=c
    return o
def draw(im,fn):
    """fn draws big shapes with colours by letter; they are counted down to pixels and get a line round them"""
    keys='#DPbBgctsSwrhk';L=Image.new('L',(W*S,H*S),0);D=ImageDraw.Draw(L)
    fn(D,lambda c:keys.index(c)+1);s=L.load();fill={};p=im.load()
    bx=L.getbbox()
    if not bx:return          # it is out of the picture
    for y in range(bx[1]//S,min(H,bx[3]//S+1)):
        for x in range(bx[0]//S,min(W,bx[2]//S+1)):
            n={}
            for j in range(S):
                for i in range(S):v=s[x*S+i,y*S+j];n[v]=n.get(v,0)+1
            if n.pop(0,0)<=S*S/2:fill[x,y]=C[keys[max(n,key=n.get)-1]]
    for x,y in fill:
        for i,j in N4:
            if (x+i,y+j) not in fill and 0<=x+i<W and 0<=y+j<H:p[x+i,y+j]=C['#']
    for q,c in fill.items():p[q]=c
# the arm as at rest: stripes along it, from its left edge to its right edge when it hangs down
HAND=('t','g');SHOULDER=49.5;SLEEVE=(('P',.14),('c',.4),('P',.74),('c',1));CUFF=(('s',.2),('P',.32),('c',.55),('S',.75),('s',1))
def limb(im,a,b,r0,r1,stripes):
    """a round limb from a to b with stripes along it"""
    L=math.hypot(b[0]-a[0],b[1]-a[1]) or 1;dx,dy=(b[0]-a[0])/L,(b[1]-a[1])/L;nx,ny=dy,-dx      # n: from the left edge to the right edge
    def fn(D,c):
        s=-r0
        while s<L+r1:
            r=r0+(r1-r0)*max(0,min(1,s/L));o=max(0,-s,s-L)
            if o<r:
                h=math.sqrt(r*r-o*o);x,y=a[0]+dx*s,a[1]+dy*s;u=-1
                for k,e in stripes:
                    v=e*2-1;p,q=max(-h,u*r),min(h,v*r);u=v
                    if q>p:D.line([(x+nx*p)*S,(y+ny*p)*S,(x+nx*q)*S,(y+ny*q)*S],fill=c(k),width=3)
            s+=.12
    draw(im,fn)
# half the width of the sleeve and of the cuff, and how long the cuff is: as painted
ARM=dict(man=(5.9,4.1,6),woman=(5.8,3.6,5));STEEL=(('s',.13),('S',.3),('c',.56),('S',.86),('s',1))          # his cuff as painted: steel that shines like cream
def armour(im,s,e,h,up=False,far=False):
    """sleeve, cuff, shoulder guard on an arm in one piece (limbs.py). up: the arm is held up on his right, we see its inner side and the upper arm hides the shoulder and its guard"""
    import hands,limbs,numpy as np
    HOLD['e']=e;c=hands.Canvas(im.width,im.height,FLOOR+1);c.a=np.array(im);pen=hands.Pen(c);him=WHO=='man';I={k:'%02x%02x%02x'%v[:3] for k,v in C.items()};R,r,n=ARM[WHO]
    if far:R-=.9;r-=.3
    dim=dict(P='D',c='t',S='s' if him else 'k',s='s' if him else 'k',w='S',k='k');ink=lambda S:([(I[k],t) for k,t in S],[I[dim[k]] for k,_ in S]);L=limbs.Line(s,e,h)
    limbs.sleeve(pen,L,max(2,L.len-5-n),R,*ink(SLEEVE));limbs.cuff(pen,L,3.9,n,r,*ink(STEEL if him else CUFF))
    if not up:guard(pen,s,L,I)
    im.paste(Image.fromarray(c.a),(0,0))
def guard(pen,s,L,I):
    """the shoulder guard: a broad flat cap with a gold edge below, which turns a little with the upper arm"""
    import limbs,numpy as np
    x,y=L.P[6]-L.P[0];t=max(-1.2,min(1.2,math.atan2(-x,y)))*.55;ux,uy=-math.sin(t),math.cos(t);X=pen.X+.3-s[0];Y=pen.Y+.9-s[1];v=X*ux+Y*uy;w=X*uy-Y*ux
    dome=(w/4.8)**2+(v/3.6)**2<=1;rim=((w-.5)/5.5)**2+((v-.9)/3.9)**2<=1;m=limbs.tidy(dome|rim);lv=np.where(dome,1,3)
    lv[dome&((w/4.8+.12)**2+((v+.9)/3.6)**2>.8)&(v>-1.5)]=0;lv[dome&(abs(X-1.1)<1.1)&(abs(Y+1.2)<1.1)]=2;lv[~dome&(v>3.4)&(w>1.5)]=4
    limbs.put(pen,m,[I['s' if WHO=='man' else 'k'],I['S'],I['w'],I['g'],I['t']],lv)
def sword(im,h,v,grip=True,start=None):
    """v: one pixel of the sword as we see it; shorter than 1 when it points at us or away. start: only the blade, from so far before the hand; whoever calls draws the guard"""
    if not start:HOLD.update(h=h,v=v)
    X,Y=v;k=math.hypot(X,Y);ux,uy=X/k,Y/k;nx,ny=-uy,ux
    if ny<0:nx,ny=-nx,-ny          # n points down: the shaded side
    P=lambda s,w:((h[0]+X*s+nx*w)*S,(h[1]+Y*s+ny*w)*S);ln=33;g=start/k if start else 5/max(k,.7);t=2.2/max(k,.5)
    m=1+max(0,.75-k)*.9        # towards us the blade grows broader to its tip
    def blade(D,c):
        D.polygon([P(g,-2.3),P(ln,-2.3*m),P(ln+4,0),P(ln,2.3*m),P(g,2.3)],fill=c('S'))
        D.polygon([P(g,-2.3),P(ln,-2.3*m),P(ln+4,0),P(g,-.7)],fill=c('w'));D.polygon([P(g,.9),P(ln,.9),P(ln+3,.6),P(ln,2.3*m),P(g,2.3)],fill=c('s'))
    draw(im,blade)
    if grip:draw(im,lambda D,c:(D.polygon([P(-6,-1.2),P(g,-1.2),P(g,1.2),P(-6,1.2)],fill=c('B')),D.ellipse([(h[0]-X*6.5-1.6)*S,(h[1]-Y*6.5-1.6)*S,(h[0]-X*6.5+1.6)*S,(h[1]-Y*6.5+1.6)*S],fill=c('g'))))
    if not start:HOLD['guard']=lambda im:draw(im,lambda D,c:(D.polygon([P(g-1,-5.2),P(g-1+t,-5.2),P(g-1+t,5.2),P(g-1,5.2)],fill=c('g')),D.polygon([P(g-1,1.5),P(g-1+t,1.5),P(g-1+t,5.2),P(g-1,5.2)],fill=c('t'))));HOLD.update(near=(g-1)*k);HOLD['guard'](im)
HOLD={}          # the sword and the elbow that were drawn last
def hand(im,h):
    """the fist of hands.py at the end of the arm that was drawn last; round the handle, and the guard before it, when the sword is in this hand"""
    import hands,numpy as np
    c=hands.Canvas(im.width,im.height,FLOOR+1);c.a=np.array(im);it=HOLD.get('h')==h;v=HOLD['v'] if it else None
    hands.fist_(hands.Pen(c),HOLD['e'],h,math.degrees(math.atan2(v[1],v[0])) if it else None,WHO,hands.tones(('c08a63','d9ab7f','f0cda1','f7dcb8'),WHO),False,'guard' if it else None,max(2.5,min(9,HOLD['near']-.4)) if it else 9)
    im.paste(Image.fromarray(c.a),(0,0))
    if it:HOLD['guard'](im)
def arc(im,path):
    """the trail of the blade through path [(hand, direction)], from thin to thick"""
    L=Image.new('L',(W*S,H*S),0);D=ImageDraw.Draw(L);n=len(path)-1;Q=[]
    for i,(h,v) in enumerate(path):
        w=14*(i/n)**.8;Q.append([((h[0]+v[0]*l)*S,(h[1]+v[1]*l)*S) for l in(37,37-w/2,37-w)])
    for a,b in zip(Q,Q[1:]):
        D.polygon([a[0],b[0],b[1],a[1]],fill=2);D.polygon([a[1],b[1],b[2],a[2]],fill=1)
    s=L.load();p=im.load()
    for y in range(H):
        for x in range(W):
            v=[s[x*S+i,y*S+j] for i in range(S) for j in range(S)]
            if v.count(0)<=S*S/2:p[x,y]=C['w'] if v.count(2)<v.count(1) else (255,255,255,255)
BACK=[(270,(20,6)),(298,(-9,-9)),(325,(-18,-13)),(350,(-22,0)),(360,(-20,6))]
def eight(a):
    """hand and tip of the blade as we see them, from the shoulder, at angle a: 0 on his right (left for us), 90 the crossing (going
    away from us, upwards), 180 on his left, 270 the crossing (coming back, upwards)"""
    g=a;a=math.radians(a);c,k,v=math.cos(a),math.sin(a)**2,math.sin(2*a);o=max(0,-math.sin(a))*max(0,c)     # o: coming back, the arm stays clear of the face
    side=a<math.pi/2;h=(7-(13 if side else 17)*c+13*k-17*o,6+(13 if v>0 else 7)*v+3*o);t=(24-(38 if side else 62)*c+18*k-45*o,-1+43*v)
    for (p,A),(q,B) in zip(BACK,BACK[1:]):      # the hand on its way back: up beside the shoulder, not before the face
        if p<=g<=q:u=(g-p)/(q-p);h=(A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u)
    d=math.hypot(t[0]-h[0],t[1]-h[1]);n=min(d,37)/37/d
    return h,((t[0]-h[0])*n,(t[1]-h[1])*n)
# body picture, lean, dip, step; angle, see eight(); angle at which the trail begins; time
WAY=[(5,-1,0,0,  14,None,45),(5,-2,0,0,  14,None,75),
 (4, 3,0,4,  62,  22,35),(4, 6,1,8,  96,  30,40),(4, 6,1,8, 130,  55,45),(4, 6,1,8, 139,None,110),     # one, and it stops
 (4, 6,1,8, 182,None,45),(5, 5,1,8, 222,None,75),                                                     # down, ready
 (4, 7,1,8, 262, 222,35),(4, 5,1,8, 296, 224,40),(4, 4,1,8, 324, 245,45),(5, 4,1,8, 333,None,110),    # two, and it stops
 (5, 2,0,4, 354,None,45)]
AIM={1:((-9,18),(.05,.55)),2:((-15,9),(-.13,.4))}     # the wind-up: the arm goes out to his side, the sword points almost at us
POSE=[None]+[w[:4]+(AIM.get(n) or eight(w[4]),)+(w[5],w[6]) for n,w in enumerate(WAY,1)]+[(5,1,0,3,((-7,23),(.1,.8)),None,50),(5,3,0,4,((14,19),(.85,.3)),None,60)]
MOVES=dict(one=[1,2,3,4,5,6,15],two=[15,8,9,10,11,12,13,14],both=[1,2,3,4,5,6,7,8,9,10,11,12,13,14])
def clean(im):
    """nothing loose, no gap in the line, no pin holes, no single odd pixels"""
    p=im.load()
    def groups(ok,near):
        left={(x,y) for x in range(W) for y in range(H) if ok(p[x,y])}
        while left:
            st=[left.pop()];g=list(st)
            while st:
                x,y=st.pop()
                for i,j in near:
                    n=(x+i,y+j)
                    if n in left:left.remove(n);st.append(n);g.append(n)
            yield g
    for g in list(groups(lambda q:q[3],N4)):
        if len(g)<60:
            for q in g:p[q]=none
    for g in list(groups(lambda q:q[3] and not isdark(q),N4)):
        if len(g)<3 and any(not p[x+i,y+j][3] for x,y in g for i,j in N4):
            for q in g:p[q]=none
    for q in [(x,y) for y in range(1,H-1) for x in range(1,W-1) if not p[x,y][3] and sum(1 for i,j in N4 if p[x+i,y+j][3])>=3]:p[q]=C['#']
    for g in list(groups(lambda q:not q[3],N4)):
        if len(g)<9:
            for q in g:p[q]=C['#']
    for n in {(x+i,y+j) for x in range(1,W-1) for y in range(1,H-1) if p[x,y][3] and not isdark(p[x,y]) for i,j in N4 if not p[x+i,y+j][3]}:p[n]=C['#']
    for _ in range(3):   # line that goes round nothing
        for q in [(x,y) for y in range(1,H-1) for x in range(1,W-1) if isdark(p[x,y]) and not any(p[x+i,y+j][3] and not isdark(p[x+i,y+j]) for i in(-1,0,1) for j in(-1,0,1)) and any(not p[x+i,y+j][3] for i,j in N4)]:p[q]=none
    dead(im,C['D'],58);lone(im)
    for x in range(1,W-1):
        for y in range(1,H-1):
            if not p[x,y][3] and all(p[x+i,y+j][3] for i,j in N4):p[x,y]=C['#']
def arm(i,at=None):
    """shoulder, elbow, hand, direction of the sword"""
    k,lean,dip,step,(h,v),*_=POSE[i];h,v=at or (h,v);x,y=h;w=max(0,min(1,-x/9))*max(0,min(1,(9-y)/5));s=(SHOULDER+OX+lean+max(-1,min(1.5,x*.06)),65.5+dip+2.5*w+(1.5*max(0,min(1,(8-y)/5)) if x>8 else 0))   # the shoulder is where it is in the walk, below the scarf; it hardly moves with the arm
    d=math.hypot(x,y);b=min(5,math.sqrt(max(0,13**2-(d/2)**2))*.6)*(.2 if i in AIM else 1);q=(-y/d,x/d)
    if (q[0]>0 if x<4 else q[1]<0):q=(-q[0],-q[1])          # the elbow bends outwards
    return s,(s[0]+x*.56+q[0]*b,s[1]+y*.56+q[1]*b),(s[0]+x,s[1]+y),v
def path(i):
    """the way of the blade from the start of the trail to where it is now"""
    *_,to,tr,_=WAY[i-1];out=[]
    for j in range(61):out.append(arm(i,eight(tr+(to-tr)*j/60))[2:])
    return out
def picture(i,trail=True):
    im=Image.new('RGBA',(W,H),none)
    if POSE[i] is None:im.paste(REST,(OX,0));clean(im);return im
    k,lean,dip,step,_,tr,_=POSE[i];sh,E_,Hd,v=arm(i)
    lay=Image.new('RGBA',(W,H),none);lay.paste(BODY[k],(OX+lean,dip));im.alpha_composite(lay);im.alpha_composite(LEGS(lean,step,dip))
    t=Image.new('RGBA',(W,H),none);t.paste(cp.front(BODY[k],WHO),(OX+lean,dip));im.alpha_composite(t)
    b=im.load()             # his arm that holds the shield, in the shade
    for y in range(68,90 if WHO=='man' else 0):
        for x in range(69,73):b[OX+lean+x,y+dip]=C['#'] if y in(68,89) else C['P'] if x<71 and y<76 else C['D']
    s=Image.new('RGBA',(W,H),none);s.paste(SHIELD,(OX+lean,dip));im.alpha_composite(s)
    toward=math.hypot(*v)<.8 and Hd[0]<sh[0]+14        # the blade points at us: it is nearer than the hand
    up=Hd[0]<sh[0] and Hd[1]<sh[1]+5
    def front(im):          # what is nearest to us: arm and sword
        if not toward:sword(im,Hd,v)
        armour(im,sh,E_,Hd,up);hand(im,Hd)
        if toward:sword(im,Hd,v,False)
    front(im);clean(im)
    if trail and tr is not None:        # the trail lies over him, and under arm and sword
        a=Image.new('RGBA',(W,H),none);arc(a,path(i));im.alpha_composite(a);t=Image.new('RGBA',(W,H),none);front(t);im.alpha_composite(t)
    return im
def her_legs(lean,step,dip):
    o=Image.new('RGBA',(W,H),none);p=o.load();q=HIS_LEGS.load()
    for far,d in((1,HER_BOOTS[1]),(0,HER_BOOTS[0])):
        for y in range(95,108):
            sh=round(lean*(1-(y-95)/13)+(step if far else 0)*(y-95)/13)
            for x in(range(60+OX,76+OX) if far else range(36+OX,59+OX)):
                k=HIS.get(q[x,y])
                if k:p[x+sh,y]=aw.C['#'] if k=='#' else (aw.FAR if far else aw.NEAR).get(k,aw.C['b'])
        for (x,y),c in d.items():p[x+OX+(step if far else 0),y]=c
    return o
import attack_woman as aw
HIS={v:k for k,v in C.items()};HIS_LEGS=legs(0,0,0);HIM=dict(C=dict(C),BODY=BODY,SHIELD=SHIELD,REST=F[0],LEGS=legs,HAND=HAND,SHOULDER=SHOULDER,SLEEVE=SLEEVE,CUFF=CUFF)
r=Image.new('RGBA',(W0,H),none);r.paste(aw.black(aw.stand),(13,27));HER_BOOTS=aw.boots()
HER=dict(C=aw.C,BODY={k:aw.body(BODY[k],k,HIM['C']) for k in BODY},SHIELD=aw.shield(),REST=r,LEGS=her_legs,HAND=aw.HAND,SHOULDER=aw.SHOULDER,SLEEVE=aw.SLEEVE,CUFF=aw.CUFF)
import cape as cp
for w_,s_ in(('man',HIM),('woman',HER)):s_['BODY']={k:cp.off(b,k,s_['C'],w_) for k,b in s_['BODY'].items()}          # no backpack: the cape alone
def use(who):
    """draw him, or her"""
    globals().update(HER if who=='woman' else HIM);globals()['WHO']=who
use('man')
if __name__=='__main__':
    N=len(POSE)
    for who in('man','woman'):
        use(who);out=Image.new('RGBA',(W*N,H),none)
        for i in range(N):out.paste(picture(i),(i*W,0))
        out.save(f'attack/{who}.png')
    json.dump(dict(w=W,h=H,n=N,foot=FLOOR+1,x=22,ms=[0]+[p[-1] for p in POSE[1:]],moves=MOVES),open('attack/meta.json','w'))
