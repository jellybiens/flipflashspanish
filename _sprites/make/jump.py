"""the jump of the man and of the woman: bend, push off, rise, over the top, come down, land, up again. Bodies, arm and sword as in attack.py; the legs are
drawn here. The feet of picture 0 stand on the ground; in the air it is the scene that lifts the figure (`up` in meta.json, in units).
Run in _sprites: python3 make/jump.py"""
from PIL import Image,ImageDraw
import math,json
import attack as a
W,H,OX,S,N4=a.W,a.H,a.OX,a.S,a.N4;L1=L2=13.1
h=lambda v:tuple(int(v[i:i+2],16) for i in(0,2,4))+(255,)
# trousers and boots, near and far: shade, middle, light
TONE=dict(man=(((h('371b17'),h('4c281f'),h('6a3a28')),(h('4c281f'),h('854f2e'),h('9a6038'))),((h('2f1713'),h('412219'),h('4c281f')),(h('371b17'),h('5e3526'),h('77462a')))),
 woman=(((h('543020'),h('70442a'),h('875430')),(h('4a261c'),h('653527'),h('875430'))),((h('40231a'),h('543020'),h('683e26')),(h('381c16'),h('543020'),h('70442a')))))
# body picture, lean, dip; near and far foot: ankle from the hip (or on the ground), turn (heel up is more); hand from the shoulder, sword; time
G='ground'
P=[None,
 (5, 1, 3,(G,-1,0),(G,0,0),  (-8,22),(.80,.50), 50),
 (5, 2, 7,(G,-1,0),(G,0,0),  (-11,19),(.78,.48), 80),      # bent
 (5, 5,-2,(-10,21,34),(4,19,2), (-7,22),(.88,.30), 60),     # off the ground: the near foot pushes
 (5, 6,-2,(-11,17,42),(8,13,4), (-7,21),(.93,.14),130),     # rising, the front knee comes up
 (5, 6,-1,(-9,16,38),(10,14,-4),(-9,19),(.95,-.05),120),    # over the top
 (4, 5, 0,(-7,17,32),(10,17,-12),(-13,16),(.92,-.22),120),  # coming down, the cape stays behind
 (4, 4, 0,(-4,21,14),(7,22,-14),(-14,14),(.88,-.30),110),   # reaching for the ground
 (4, 3, 8,(G,0,0),(G,3,0),   (-8,21),(.80,.42), 80),        # landed
 (5, 2, 4,(G,0,0),(G,2,0),   (-8,22),(.84,.40), 70),
 (5, 1, 1,(G,-1,0),(G,1,0),  (-9,23),(.86,.36), 60)]
AIR=(3,7)      # pictures in the air
def rot(x,y,d):
    c,s=math.cos(math.radians(d)),math.sin(math.radians(d));return x*c-y*s,x*s+y*c
def leg(im,hip,ankle,turn,tone,floor):
    """thigh, shin and boot; the knee bends forward"""
    (HX,HY),(ax,ay)=hip,ankle;tr,bt=tone;dx,dy=ax-HX,ay-HY;d=math.hypot(dx,dy)
    if d>L1+L2-.05:k=(L1+L2-.05)/d;ax,ay=HX+dx*k,HY+dy*k;dx,dy=ax-HX,ay-HY;d=L1+L2-.05
    t=math.atan2(dy,dx);k=math.acos(max(-1,min(1,(L1*L1+d*d-L2*L2)/(2*L1*d))));kx,ky=HX+L1*math.cos(t-k),HY+L1*math.sin(t-k)
    lx=HX+(ax-HX)*.5;kx=lx+(kx-lx)*.8
    L=Image.new('L',(W*S,H*S),0);D=ImageDraw.Draw(L)
    def cap(x0,y0,r0,x1,y1,r1,v):
        for i in range(25):
            u=i/24;X,Y,R=x0+(x1-x0)*u,y0+(y1-y0)*u,r0+(r1-r0)*u;D.ellipse([(X-R)*S,(Y-R)*S,(X+R)*S,(Y+R)*S],fill=v)
    def side(x0,y0,x1,y1,o):      # a point pair moved to the front of the limb by o
        l=math.hypot(x1-x0,y1-y0) or 1;nx,ny=(y1-y0)/l,-(x1-x0)/l;return x0+nx*o,y0+ny*o,x1+nx*o,y1+ny*o
    cap(HX,HY,5,kx,ky,4.4,2);cap(kx,ky,4.4,ax,ay,3.6,2)
    for (p,q,r,s_,R) in((HX,HY,kx,ky,3.7),(kx,ky,ax,ay,3)):
        x0,y0,x1,y1=side(p,q,r,s_,-R);cap(x0,y0,1.2,x1,y1,1.1,1)
        x0,y0,x1,y1=side(p,q,r,s_,.9);cap(x0+(x1-x0)*.35,y0+(y1-y0)*.35,1.2,x0+(x1-x0)*.85,y0+(y1-y0)*.85,1.2,3)
    l=math.hypot(kx-ax,ky-ay) or 1;ux,uy=(kx-ax)/l,(ky-ay)/l;nx,ny=-uy,ux
    B=lambda s,w:((ax+ux*s+nx*w)*S,(ay+uy*s+ny*w)*S);F=lambda x,y:(lambda q:((ax+q[0])*S,(ay+q[1])*S))(rot(x+1,y+5.6,turn))
    D.polygon([B(-2,-4),B(6,-4.8),B(6,4.8),B(-2,4)],fill=5);D.polygon([B(1,.2),B(5,.2),B(5,3.4),B(1,3)],fill=6)
    D.polygon([F(*v) for v in((-4.8,-.6),(-4.8,-5),(-4,-6.5),(3.4,-6.5),(5,-5.4),(6.8,-4.6),(7.6,-3.2),(7.6,-.6),(6.6,0),(-4,0))],fill=5)
    D.polygon([F(.6,-1.4),F(.6,-3.8),F(4.6,-4.4),F(6.4,-3.6),F(6.4,-1.4)],fill=6);D.polygon([F(-4.8,0),F(-4.8,-1.1),F(7.6,-1.1),F(7.6,0)],fill=4)
    for p,q in((B(6.2,-5),B(6.2,5)),(F(-4.6,-5.7),F(4.6,-5.7))):D.line([p,q],fill=7,width=int(S*1.35))
    pal={1:tr[0],2:tr[1],3:tr[2],4:bt[0],5:bt[1],6:bt[2],7:a.C['#']};s=L.load();f={};p=im.load();bx=L.getbbox()
    if not bx:return          # it is out of the picture
    for y in range(bx[1]//S,min(H-1,bx[3]//S+1)):
        for x in range(bx[0]//S,min(W-1,bx[2]//S+1)):
            n={}
            for j in range(S):
                for i in range(S):v=s[x*S+i,y*S+j];n[v]=n.get(v,0)+1
            if n.pop(0,0)<=S*S/2:f[x,y]=pal[max(n,key=n.get)]
    for x,y in f:
        for i,j in N4:
            if (x+i,y+j) not in f and y+j<=floor:p[x+i,y+j]=a.C['#']
    for q,c in f.items():p[q]=c if q[1]<floor else a.C['#']
def legs(who,i):
    def fn(lean,step,dip):
        im=Image.new('RGBA',(W,H),a.none);_,_,_,near,far,*_=P[i]
        for (f,x,y,t),tone in(((1,)+far if far[0]!=G else (1,)+far,TONE[who][1]),((0,)+near,TONE[who][0])):
            hip=((64.5 if f else 51.5)+OX+lean,90.5+dip);fl=a.FLOOR-(1 if f else 0)
            if x==G:ank=((67.5 if f else 46.5)+OX+y,fl-5.4);turn=t
            else:ank=(hip[0]+x,hip[1]+y);turn=t
            leg(im,hip,ank,turn,tone,fl)
        return im
    return fn
def cape(b):
    """without the piece of the cape between the legs: they are not where they were in the swipes"""
    b=b.copy();p=b.load()
    for y in range(97,H):
        for x in range(49,b.width):p[x,y]=a.none
    return b
def picture(who,i):
    a.use(who);a.BODY={k:cape(b) for k,b in a.BODY.items()}
    if P[i] is None:a.POSE=[None];return a.picture(0,False)
    k,lean,dip,_,_,hd,v,ms=P[i];a.POSE=[(k,lean,dip,0,(hd,v),None,ms)]*(i+1);a.AIM={};a.LEGS=legs(who,i)
    return a.picture(i,False)
if __name__=='__main__':
    for who in('man','woman'):
        o=Image.new('RGBA',(W*len(P),H),a.none)
        for i in range(len(P)):o.paste(picture(who,i),(i*W,0))
        o.save(f'jump/{who}.png')
    json.dump(dict(w=W,h=H,n=len(P),foot=a.FLOOR+1,x=22,ms=[0]+[p[-1] for p in P[1:]],moves=dict(jump=list(range(1,len(P)))),air=AIR,up=38),open('jump/meta.json','w'))
