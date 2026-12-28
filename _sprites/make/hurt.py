"""getting hurt: hit, knocked off the feet, down on the backpack, dazed (again and again), and up. Both knights. The body of attack.py is
turned as a whole about the hip; arm, sword and legs are drawn at their places afterwards. Run in _sprites: python3 make/hurt.py"""
from PIL import Image,ImageDraw
import math,json
import attack as a,jump as j
from woman import dead
W=208;H=128;OX=64;S=a.S;FL=a.FLOOR
a.W=j.W=W;a.OX=j.OX=OX
HX,HY=57,91        # the hip in the body picture
# body picture, turn back in degrees, hip (from its place at rest, and height above the ground); near and far ankle from the hip, turn; hand from the shoulder on the screen, sword; time
P=[None,
 (5, 9, -2,30, (-1,25,0),(8,23,-14),      (-13,-4),(-.35,-.93), 80),       # hit
 (4,24, -7,34, (6,23,-22),(14,16,-34),    (-15,-7),(-.75,-.65), 110),      # off the feet
 (4,40,-13,21, (15,14,-40),(20,5,-52),    (-15,-3),(-.93,-.35), 90),       # going down
 (5,52,-17,10, (21,-3,-62),(22,-11,-72),  (-13,9),(-.98,.1), 80),          # on the ground, the legs still up
 (5,47,-17,9.5,(24,3.5,-50),(13,3.5,0),  (-9,19),(-.98,.12), 100),
 (5,44,-17,9.5,(24,3.8,-46),(13,3.6,0),   (-7,21),(-.97,.14), 210),        # dazed: he breathes, the stars go round
 (5,42,-17,9.5,(24,3.8,-46),(13,3.6,0),   (-7,21),(-.97,.14), 210),
 (5,41,-17,9.5,(24,3.8,-46),(13,3.6,0),   (-6,21),(-.97,.14), 210),
 (5,42,-17,9.5,(24,3.8,-46),(13,3.6,0),   (-7,21),(-.97,.14), 210),
 (5,24,-13,12, (14,6,0),(17,6,0),         (-2,22),(-.9,.05), 140),         # sits up
 (5,-6, -6,19, (3,13.4,0),(15,13,0),      (6,19),(.80,.52), 140),          # on bent legs
 (5, 0, -2,26, (-1,20.6,0),(9,20,0),      (-6,21),(.82,.46), 110)]
SHUT=range(1,10);STARS={6:0,7:1,8:2,9:3}
MOVES=dict(hurt=[1,2,3,4,5],dazed=[6,7,8,9],up=[10,11,12])
def shut(b,who,k):
    """eyes closed"""
    p=b.load();C=a.C
    if who=='man':
        for y in(53,54,55):
            for x in range(60,65):
                if y>53 or x<62:p[x,y]=C['g']
    else:
        d=k-4
        for y in range(52,56):
            for x in(*range(59,64),67):p[x+d,y]=C['c']
            p[68+d,y]=C['b']
def stars(im,at,f):
    """three stars that go round above the head"""
    p=im.load();y1,o,b=(255,226,110,255),(214,150,40,255),a.C['#']
    for n in range(3):
        t=math.pi*2*(n/3+f/12);x,y=round(at[0]+17*math.cos(t)),round(at[1]+4*math.sin(t));far=math.sin(t)<-.3
        cells={(x,y):y1}
        cells.update({(x+i,y+j):y1 if j<1 else o for i,j in a.N4})
        if not far:cells.update({(x+2*i,y+2*j):y1 if j<1 else o for i,j in a.N4})
        for X,Y in cells:
            for i,j in a.N4:
                if (X+i,Y+j) not in cells:p[X+i,Y+j]=b
        for z,c in cells.items():p[z]=c
def bigger(im):
    """twice the size, with the corners of the pixel shapes kept (Scale2x)"""
    w,h=im.size;o=Image.new('RGBA',(w*2,h*2));p=im.load();q=o.load();g=lambda x,y:p[min(w-1,max(0,x)),min(h-1,max(0,y))]
    for y in range(h):
        for x in range(w):
            e=p[x,y];b,d,f,k=g(x,y-1),g(x-1,y),g(x+1,y),g(x,y+1);r=[e]*4
            if b!=k and d!=f:r=[d if d==b else e,f if b==f else e,d if d==k else e,f if k==f else e]
            q[2*x,2*y],q[2*x+1,2*y],q[2*x,2*y+1],q[2*x+1,2*y+1]=r
    return o
def turn(im,deg,to):
    """turned back by deg about the hip, which comes to lie at `to`; no new colours"""
    b=bigger(bigger(bigger(im)));q=b.load();o=Image.new('RGBA',(W,H),a.none);p=o.load();c,s=math.cos(math.radians(deg)),math.sin(math.radians(deg))
    for y in range(H):
        for x in range(W):
            n={}
            for i in(-.3,0,.3):
                for k in(-.3,0,.3):
                    X,Y=x+.5+i-to[0],y+.5+k-to[1];u,v=int((X*c-Y*s+HX)*8),int((X*s+Y*c+HY)*8)
                    if 0<=u<b.width and 0<=v<b.height:z=q[u,v];n[z]=n.get(z,0)+1
            if n:
                z=max(n,key=n.get)
                if z[3]:p[x,y]=z
    return o
def place(pt,deg,to):
    """where a point of the body picture comes to lie"""
    c,s=math.cos(math.radians(deg)),math.sin(math.radians(deg));x,y=pt[0]-HX,pt[1]-HY;return to[0]+x*c+y*s,to[1]-x*s+y*c
def look_back(b,who):
    """the head the other way round; her ponytail goes with it"""
    n=62 if who=='woman' else 61;o=b.copy();p=o.load();q=b.load()
    for y in range(n):
        for x in range(b.width):p[x,y]=q[115-x,y] if 0<=115-x<b.width else a.none
    if who=='woman':
        for y in(62,63):
            for x in range(40,46):
                if q[x,y][3] and q[x,y][0]>180:p[x,y]=a.C['#'] if y==62 else a.C['m']
    for x in range(b.width):
        if p[x,n-1][3] and p[x,n-1]!=a.C['#'] and not p[x,n][3]:p[x,n]=a.C['#']
    return o
def torso(who,k,closed,arm=True):
    """the body, and what of it is in front of the legs, with the strap; no shield. arm: his arm hangs down as at rest"""
    B=j.cape(a.BODY[k])
    if closed:shut(B,who,k)
    front=Image.new('RGBA',(a.W0,H),a.none);front.paste(B.crop((45,0,a.W0,97)),(45,0));big=Image.new('RGBA',(W,H),a.none)
    def strap(D,c):
        q=[(50.5,64),(53.2,69),(53.8,75),(51.5,79.2),(47.5,81.5),(42,82.2),((36.5,80.5) if k==4 else (34,80.5))]
        for w,col,o in((3,'b',.4),(1.6,'B',-.3)):
            for e,b in zip(q,q[1:]):
                for n in range(31):x,y=e[0]+(b[0]-e[0])*n/30-o*.5,e[1]+(b[1]-e[1])*n/30+o;D.ellipse([(x-w/2)*S,(y-w/2)*S,(x+w/2)*S,(y+w/2)*S],fill=c(col))
    a.draw(big,strap);front.alpha_composite(big.crop((0,0,a.W0,H)));f=front.load()
    if who=='man' and not arm:
        for q in(B.load(),f):
            for y in range(69,90):
                e=69 if y<80 or y>87 else 68 if y<82 else 67
                for x in range(e,80):q[x,y]=a.none
                if q[e-1,y][3]:q[e-1,y]=a.C['#']
    elif who=='man':
        for y in range(68,90):
            for x in range(69,73):f[x,y]=a.C['#'] if y in(68,89) else a.C['P'] if x<71 and y<76 else a.C['D']
    return B,front
def eye(im,who,k,deg,to):
    """the closed eye, a line of four pixels"""
    p=im.load();l=place((60.2 if who=='man' else 56.6+k,55),deg,to);c,s=math.cos(math.radians(deg)),math.sin(math.radians(deg))
    for n in range(4):p[int(l[0]+n*c),int(l[1]-n*s)]=a.C['b'] if who=='man' else a.C['#']
def bent(sh,h,most=5,up=False):
    """where the elbow is: behind the arm, or above it"""
    x,y=h[0]-sh[0],h[1]-sh[1];d=math.hypot(x,y) or 1;b=min(most,math.sqrt(max(0,169-(d/2)**2))*.6);q=(-y/d,x/d)
    if (q[1]>0 if up else q[0]>0):q=(-q[0],-q[1])
    return sh[0]+x*.56+q[0]*b,sh[1]+y*.56+q[1]*b
def picture(who,i,extra=True):
    a.use(who);im=Image.new('RGBA',(W,H),a.none)
    if P[i] is None:im.paste(a.REST,(OX,0));a.clean(im);return im
    k,deg,hx,up,near,far,hd,v,_=P[i];to=(OX+HX+hx,FL-up);B,front=torso(who,k,i in SHUT);front.alpha_composite(a.SHIELD)
    im.alpha_composite(turn(B,deg,to))
    for far_,(x,y,t),tone in((1,far,j.TONE[who][1]),(0,near,j.TONE[who][0])):
        r=math.radians(deg);h=(to[0]+(6 if far_ else -5)*math.cos(r),to[1]-(6 if far_ else -5)*math.sin(r)*.5);j.leg(im,h,(h[0]+x,min(h[1]+y,FL-(1 if far_ else 0)-low(t))),t,tone,FL-(1 if far_ else 0))
    im.alpha_composite(turn(front,deg,to))
    if i in SHUT:eye(im,who,k,deg,to)
    sh=place((a.SHOULDER,65.5),deg,to);h=(sh[0]+hd[0],min(sh[1]+hd[1],FL-5));e=bent(sh,h);e=(e[0],min(FL-5,e[1]))
    if h[1]+v[1]*37>FL-3:v=(v[0],(FL-3-h[1])/37)
    a.sword(im,h,v);a.armour(im,sh,e,h,hd[0]<0 and hd[1]<5);a.hand(im,h);p=im.load()
    for yy in range(FL,H):
        for xx in range(W):p[xx,yy]=a.none
    a.clean(im)
    if extra and i in STARS:
        t=place((58,34),deg,to);stars(im,(t[0],t[1]-13),STARS[i])
    return im
def low(t):return max(j.rot(x+1,y+5.6,t)[1] for x,y in((-4.8,0),(7,0),(-4.8,-5)))
if __name__=='__main__':
    for who in('man','woman'):
        o=Image.new('RGBA',(W*len(P),H),a.none)
        for i in range(len(P)):o.paste(picture(who,i),(i*W,0))
        o.save(f'hurt/{who}.png')
    json.dump(dict(w=W,h=H,n=len(P),foot=FL+1,x=OX+6,ms=[0]+[p[-1] for p in P[1:]],moves=MOVES),open('hurt/meta.json','w'))
