"""the archer: aims, shoots, takes a new arrow from the quiver and draws the bow again; and is hit by his own arrow. From his standing picture; the arm that
draws the bow, the string and the arrow are drawn here. Run in _sprites: python3 make/archer.py"""
from PIL import Image,ImageDraw
import math,json
W,H,OX,OY,S=176,104,44,18,6;none=(0,0,0,0);N4=((1,0),(-1,0),(0,1),(0,-1));FOOT=OY+84
h=lambda v:tuple(int(v[i:i+2],16) for i in(0,2,4))+(255,)
C={'#':h('000000'),'b':h('4d382b'),'i':h('74573e'),'c':h('84704c'),'e':h('4c4731'),'h':h('5e5038'),'k':h('96948f'),'n':h('686965'),'f':h('314832'),'j':h('41583e'),'d':h('54704a'),'l':h('2f3326'),
   'r':h('a94543'),'s':h('bf7c76'),'t':h('743932'),'p':h('2b1f14'),'m':h('706241'),'w':h('e8e2cf')}
def parts():
    """him without arrow, string and the arm on the hip; and the bow by itself"""
    a=Image.open('enemies/archer.png').convert('RGBA');p=a.load()
    def wipe(y0,y1,x0,x1):
        for y in range(y0,y1+1):
            for x in range(x0,x1+1):p[x,y]=none
    def fill(y0,y1,x0,s):
        for y in range(y0,y1+1):
            for i,c in enumerate(s):p[x0+i,y]=C[c]
    wipe(10,21,26,33);wipe(22,23,26,34);wipe(24,24,26,36)                    # the string
    wipe(42,47,32,37);wipe(48,53,26,36)
    wipe(26,34,3,12);wipe(26,31,19,35);wipe(32,33,22,36);wipe(34,34,28,30)   # the arrow; behind it the bow, and the hood at his neck
    grip=[p[x,27] for x in range(14,19)]
    for y in(28,29,30,31):
        for x in range(13,20):p[x,y]=none
        for i,v in enumerate(grip):p[14+i,y]=v
    fill(24,24,37,'#');fill(26,28,36,'#f##');fill(29,29,36,'##f#');fill(30,31,37,'#ff##');fill(32,32,37,'#ff');fill(33,33,36,'#ff')
    for y in range(36,55):                                                   # the arm on the hip; behind it the side of his tunic and the cape
        e=next((x for x in range(64,70) if p[x,y]==C['f'] or p[x,y]==C['j'] or p[x,y]==C['d']),65)
        for x in range(55,e):p[x,y]=C['i' if x<56 and y<50 else 'b'] if x<58 else C['#'] if x==58 else C['l'] if x<61 else C['f']
    for x in range(53,59):p[x,36]=C['#']
    bow=Image.new('RGBA',a.size,none);q=bow.load()
    for y in range(3,61):
        for x in range(12,29):
            if p[x,y][3] and not(32<=y<=38) and not(y>=33 and x>=20 and y<=42):q[x,y]=p[x,y];p[x,y]=none
    return a,bow
BODY,BOW=parts()
def count(im,fn):
    """fn draws big shapes with colours by letter; they are counted down to pixels and get a line round them"""
    keys=list(C);L=Image.new('L',(W*S,H*S),0);D=ImageDraw.Draw(L);fn(D,lambda c:keys.index(c)+1);s=L.load();f={};p=im.load();b=L.getbbox()
    for y in range(b[1]//S,min(H,b[3]//S+1)):
        for x in range(b[0]//S,min(W,b[2]//S+1)):
            n={}
            for j in range(S):
                for i in range(S):v=s[x*S+i,y*S+j];n[v]=n.get(v,0)+1
            if n.pop(0,0)<=S*S/2:f[x,y]=C[keys[max(n,key=n.get)-1]]
    for x,y in f:
        for i,j in N4:
            if (x+i,y+j) not in f and 0<=x+i<W and 0<=y+j<H:p[x+i,y+j]=C['#']
    for q,c in f.items():p[q]=c
P=lambda x,y:((OX+x)*S,(OY+y)*S)
def limb(im,a,b,r0,r1,dark,mid,light):
    def fn(D,c):
        l=math.hypot(b[0]-a[0],b[1]-a[1]) or 1;nx,ny=(b[1]-a[1])/l,-(b[0]-a[0])/l
        if ny>0 or(ny==0 and nx>0):nx,ny=-nx,-ny          # n: up, where the light comes from
        for k,o,s in((dark,0,1),(mid,.18,.82),(light,.5,.38)):
            for n in range(41):
                u=n/40;r=r0+(r1-r0)*u;x,y=a[0]+(b[0]-a[0])*u+nx*r*o,a[1]+(b[1]-a[1])*u+ny*r*o;r*=s;X,Y=P(x,y);D.ellipse([X-r*S,Y-r*S,X+r*S,Y+r*S],fill=c(k))
    count(im,fn)
def fist(im,q,open_=False):
    def fn(D,c):
        X,Y=P(*q);D.ellipse([X-3.7*S,Y-3.5*S,X+3.7*S,Y+3.7*S],fill=c('n'));D.ellipse([X-3.6*S,Y-3.5*S,X+2.2*S,Y+1.9*S],fill=c('k'))
        if open_:D.line([X-2*S,Y,X-6*S,Y-2*S],fill=c('k'),width=2*S);D.line([X-2*S,Y+S,X-6*S,Y+2*S],fill=c('n'),width=2*S)
    count(im,fn)
def arrow(im,nock,v):
    ux,uy=v;nx,ny=-uy,ux;Q=lambda s,w:P(nock[0]+ux*s+nx*w,nock[1]+uy*s+ny*w)
    count(im,lambda D,c:D.line([Q(0,0),Q(30,0)],fill=c('c'),width=int(1.15*S)))
    count(im,lambda D,c:(D.polygon([Q(2.5,0),Q(4,-3.4),Q(9.5,-3.4),Q(8,0),Q(9.5,3.4),Q(4,3.4)],fill=c('r')),D.line([Q(4.6,-2),Q(8.4,-2)],fill=c('s'),width=S),D.line([Q(2,0),Q(10,0)],fill=c('c'),width=S)))
    count(im,lambda D,c:(D.polygon([Q(29.5,-3.6),Q(37,0),Q(29.5,3.6)],fill=c('r')),D.line([Q(31,-1.2),Q(34,-.4)],fill=c('s'),width=S)))
def line(im,a,b):
    p=im.load();n=int(max(abs(a[0]-b[0]),abs(a[1]-b[1])))
    for i in range(n+1):
        u=i/max(1,n);p[round(OX+a[0]+(b[0]-a[0])*u),round(OY+a[1]+(b[1]-a[1])*u)]=C['w']
# where the string is held (None: it hangs straight), hand, elbow, arrow (where its end is, which way), how far the bow bends, body to the side, time
LEFT=(-1,0)
A=[(43,(45,31),(61,30),((43,30.5),LEFT),3,0,130),(44,(46,31),(62,30),((44,30.5),LEFT),3,0,130),        # 0, 1 aims, trembling
 (24,(51,29),(66,31),None,0,1,50),(30,(55,32),(67,36),None,0,1,60),(26,(60,47),(67,43),None,0,0,100),   # 2 lets go
 (27,(69,22),(69,34),None,0,0,100),                                                                    # 5 the hand at the quiver
 (27,(65,11),(70,24),((65,10),(.30,.95)),0,0,80),(27,(52,18),(64,24),((52,18),(-.90,-.43)),0,0,80),     # pulls an arrow out, over the shoulder
 (28,(30,31),(46,41),((28,30.5),LEFT),0,0,100),(35,(37,31),(53,37),((35,30.5),LEFT),1,0,70),(41,(43,31),(60,32),((41,30.5),LEFT),2,0,70)]   # on the string, and back
MOVES=dict(aim=[0,1],shoot=[2,3,4],draw=[5,6,7,8,9,10],hit=[11,12,13,14,15],lie=[16],run=list(range(17,27)))
SHOULDER=(59,39)
def stand(i,legs=True):
    held,hand,elbow,arr,bend,dx,_=A[i];im=Image.new('RGBA',(W,H),none);im.alpha_composite(BODY,(OX,OY));p=im.load()
    if dx:      # the kick: above the belt, to the side
        t=im.crop((0,0,W,OY+50));im.paste(none,(0,0,W,OY+50));im.paste(t,(dx,0))
    b=Image.new('RGBA',(W,H),none);q=BOW.load();o=b.load()
    for y in range(BOW.height):
        s=round(bend*(abs(y-31)/29)**2)+dx
        for x in range(BOW.width):
            if q[x,y][3]:o[OX+x+s,OY+y]=q[x,y]
    im.alpha_composite(b);e=round(bend*.6)+dx;mid=(held+dx,30.5)
    if held>=30:line(im,(26+e,10),mid);line(im,mid,(28+e,53))
    else:line(im,(26+e,10),(held+dx,31));line(im,(held+dx,31),(28+e,53))
    if arr and i!=6:arrow(im,(arr[0][0]+dx,arr[0][1]),arr[1])
    s=(SHOULDER[0]+dx,SHOULDER[1]);E=(elbow[0]+dx,elbow[1]);Hd=(hand[0]+dx,hand[1])
    if arr and i==6:arrow(im,arr[0],arr[1])
    w=(E[0]+(Hd[0]-E[0])*.25,E[1]+(Hd[1]-E[1])*.25)
    limb(im,E,Hd,3.7,3.1,'h','c','m') if i in(5,6) else None
    limb(im,s,E,4.7,4.1,'b','i','i')
    if i not in(5,6):limb(im,w,Hd,3.6,3.1,'h','c','m')
    fist(im,Hd,i in(2,3));return im
def bigger(im):
    w,h=im.size;o=Image.new('RGBA',(w*2,h*2));p=im.load();q=o.load();g=lambda x,y:p[min(w-1,max(0,x)),min(h-1,max(0,y))]
    for y in range(h):
        for x in range(w):
            e=p[x,y];b,d,f,k=g(x,y-1),g(x-1,y),g(x+1,y),g(x,y+1);r=[e]*4
            if b!=k and d!=f:r=[d if d==b else e,f if b==f else e,d if d==k else e,f if k==f else e]
            q[2*x,2*y],q[2*x+1,2*y],q[2*x,2*y+1],q[2*x+1,2*y+1]=r
    return o
def turn(big,deg,pin,to):
    """turned clockwise by deg about pin, which comes to lie at `to`; no new colours"""
    q=big.load();o=Image.new('RGBA',(W,H),none);p=o.load();c,s=math.cos(math.radians(deg)),math.sin(math.radians(deg))
    for y in range(H):
        for x in range(W):
            n={}
            for i in(-.3,0,.3):
                for k in(-.3,0,.3):
                    X,Y=x+.5+i-to[0],y+.5+k-to[1];u,v=int((X*c+Y*s+pin[0])*4),int((-X*s+Y*c+pin[1])*4)
                    if 0<=u<big.width and 0<=v<big.height:z=q[u,v];n[z]=n.get(z,0)+1
            if n:
                z=max(n,key=n.get)
                if z[3]:p[x,y]=z
    return o
# hit: upper body, legs (turned by), the hip (to the side, row or None: the feet on the ground); from the hip, turning with him: near elbow and hand,
# far elbow and hand; the bow (middle, turned by), the near leg (turned by), time
FALL=[(10,-3,3,None,(68,45),(63,54),(37,41),(27,37),(8,30,-14),-3,60),(30,10,9,None,(70,47),(74,57),(37,37),(28,30),(3,26,-70),12,90),(60,40,17,60,(68,49),(66,60),(38,33),(30,24),(1,30,-150),44,100),
      (88,66,22,65,(65,52),(66,62),(41,28),(36,17),(1,52,-230),74,90),(80,78,22,62,(65,52),(64,63),(42,28),(38,17),(3,70,-262),76,110),(86,84,22,65,(65,52),(66,62),(46,27),(47,15),(4,75,-270),45,700)]
def dark_eye(im):
    p=im.load()
    for y in range(OY+18,OY+26):
        for x in range(OX+37,OX+44):
            v=p[x,y]
            if v[3] and v[0]>120 and v[2]<130 and v[0]-v[2]>90:p[x,y]=C['#'] if y==OY+22 else C['n']
def edge(im):
    """a line round what was turned, where it got lost, and along the ground"""
    p=im.load();add=[(x+i,y+j) for x in range(1,W-1) for y in range(1,H-1) if p[x,y][3] and sum(p[x,y][:3])>60 for i,j in N4 if not p[x+i,y+j][3]]
    for q in add:p[q]=C['#']
    for x in range(W):
        for y in range(FOOT,H):p[x,y]=none
        if p[x,FOOT-1][3]:p[x,FOOT-1]=C['#']
def fallen():
    base=Image.new('RGBA',(W,H),none);base.alpha_composite(BODY,(OX,OY));p=base.load()
    for y in range(OY+31,OY+44):                         # without the arm that held the bow
        for x in range(OX,OX+(38 if y<OY+41 else 40)):p[x,y]=none
    dark_eye(base);up,lo,ne=base.copy(),base.copy(),base.copy();u,l,e=up.load(),lo.load(),ne.load()
    for y in range(H):
        for x in range(W):
            t,X=y-OY,x-OX;skirt=t<61 or(41<=X<=51 and t<=68) or(X>51 and t<=65 and u[x,y] not in(C['e'],C['h'],C['m']))
            if not skirt or t>68:u[x,y]=none
            if t<61 or(41<=X<=51 and t<=68) or X>69:l[x,y]=e[x,y]=none
            if X<47:l[x,y]=none
            else:e[x,y]=none
    b=Image.new('RGBA',(W,H),none);b.paste(BOW,(OX,OY));line(b,(26,10),(28,53));q=b.load()
    for y in range(OY+30,OY+39):                         # the grip, where the hand was
        for i,k in enumerate('#bbb#'):q[OX+14+i,y]=C[k]
    q=None;U,L,B,N=(bigger(bigger(i)) for i in(up,lo,b,ne));pin=(OX+47,OY+59);out=[]
    for a,g,dx,y,ne,nh,fe,fh,(bx,by,bt),ng,_ in FALL:
        if y is None:t=turn(L,g,pin,(OX+47+dx,OY+59));y=59+FOOT-t.getbbox()[3]
        to=(OX+47+dx,OY+y);r=math.radians(a);c,s=math.cos(r),math.sin(r)
        R=lambda q:(47+dx+(q[0]-47)*c-(q[1]-59)*s,y+(q[0]-47)*s+(q[1]-59)*c)
        im=Image.new('RGBA',(W,H),none);S0,E,Hd=R((42,38)),R(fe),R(fh)
        limb(im,S0,E,3.6,3.3,'b','i','i');limb(im,E,Hd,3.4,3,'h','c','m');fist(im,Hd)
        im.alpha_composite(turn(L,g,pin,to));im.alpha_composite(turn(N,ng,pin,to));im.alpha_composite(turn(U,a,pin,to))
        S1,E,Hd=R((59,40)),R(ne),R(nh);limb(im,E,Hd,3.6,3.1,'h','c','m');limb(im,S1,E,4.7,4.1,'b','i','i');fist(im,Hd);edge(im)
        o=Image.new('RGBA',(W,H),none);o.alpha_composite(turn(B,bt,(OX+20,OY+31),(OX+bx,OY+by)));o.alpha_composite(im);p=o.load()
        for Y in range(FOOT,H):
            for X in range(W):p[X,Y]=none
        out.append(o)
    return out
def clean(im):
    p=im.load();N8=N4+((1,1),(1,-1),(-1,1),(-1,-1))
    def groups(ok,near):
        left={(x,y) for x in range(W) for y in range(H) if ok(p[x,y][3])}
        while left:
            st=[left.pop()];g=list(st)
            while st:
                x,y=st.pop()
                for i,j in near:
                    if (x+i,y+j) in left:left.remove((x+i,y+j));st.append((x+i,y+j));g.append((x+i,y+j))
            yield g
    for g in [g for g in groups(bool,N8) if len(g)<60]:
        for q in g:p[q]=none
    for g in list(groups(lambda v:not v,N4)):
        if len(g)<4:
            for q in g:p[q]=C['#']
    gaps=[(x,y) for x in range(1,W-1) for y in range(1,H-1) if p[x,y][3] and max(p[x,y][:3])>=60 and p[x,y]!=C['w'] and any(not p[x+i,y+j][3] for i,j in N4)]
    for q in gaps:p[q]=C['#']      # the line round him has no gaps
    return im
# he runs away like the goblins, the bow in his hand
RUN=dict(t=9.5,s=9.5,r=(4.6,4,3.4),a=7,cuff=(('84704c','706241'),('5e5038','4c4731')),foot=(25,76,42,84),ankle=(35,77),hips=5,c=('4c4731','5e5038','706241'),far=('2f3326','3d3a2a','4c4731'),ms=440)
def runs():
    import goblins as g
    b=BODY.copy();arm=Image.new('RGBA',b.size,none);left=arm.copy();p,q,l=b.load(),arm.load(),left.load()
    for y in range(b.height):
        for x in range(b.width):
            if 31<=y<44 and x<(38 if y<41 else 40):q[x,y]=p[x,y];p[x,y]=none
            elif not(y<61 or(41<=x<=51 and y<=68) or(x>51 and y<=65 and p[x,y] not in(C['e'],C['h'],C['m']))) or y>68:
                if x<47:l[x,y]=p[x,y]
                p[x,y]=none
    arm.alpha_composite(BOW);t=Image.new('RGBA',(W,H),none);line(t,(26,10),(26,31));line(t,(26,31),(28,53));arm.alpha_composite(t.crop((OX,OY,OX+b.width,OY+b.height)))
    t=Image.new('RGBA',(W,H),none);limb(t,(62,50),(54,55),3.6,3.1,'h','c','m');limb(t,(59,39),(62,50),4.7,4.1,'b','i','i');fist(t,(53,56));near=t.crop((OX,OY,OX+b.width,OY+b.height))
    P={k:(v,bigger(bigger(v))) for k,v in dict(arm=arm,near=near,left=left,body=b).items()}
    r=g.Rig('archer',dict(w=W,h=H,x=OX,y=OY,foot=84,hip=(47,60),armp=(41,38),nearp=(59,39)),P);return [clean(g.running(r,i/10,RUN)) for i in range(10)]
def pictures():return [clean(stand(i)) for i in range(len(A))]+[clean(i) for i in fallen()]+runs()
if __name__=='__main__':
    from goblins import pace
    L=pictures();o=Image.new('RGBA',(W*len(L),H),none)
    for i,im in enumerate(L):o.paste(im,(i*W,0))
    o.save('enemies/archer/moves.png');s=Image.new('RGBA',(W,H),none);arrow(s,(40-OX,10-OY),LEFT);s.crop(s.getbbox()).save('enemies/archer/arrow.png')
    json.dump(dict(w=W,h=H,n=len(L),foot=FOOT,x=OX+47,ms=[p[-1] for p in A]+[p[-1] for p in FALL]+[RUN['ms']//10]*10,speed=pace(RUN),moves=MOVES,arrow=dict(row=OY+30,tip=OX+6)),open('enemies/archer/meta.json','w'))
