"""the slingshot gang: aim, let go, load again, run away; three hoods. From the standing picture; the band, the stone and the arm that pulls are drawn here.
Run in _sprites: python3 make/slingers.py"""
from PIL import Image
import math,json,colorsys
import goblins as g
from goblins import none,K,N4,bigger
W,H,X,Y=132,88,38,31;FOOT=Y+55
hx=lambda h:tuple(int(h[i:i+2],16) for i in(0,2,4))+(255,)
SKIN=[hx(k) for k in('7d8c52','95a95e','afcd68')];BAND=hx('ba8a5a');STONE=[hx(k) for k in('3d4b60','606568','898a8b')]
RUN=dict(t=5,s=5,r=(2.5,2.2,1.9),a=3,foot=(17,51,30,55),ankle=(25,52),hips=4,c=('7d8c52','95a95e','afcd68'),far=('495626','5d7334','7d8c52'),ms=320)
D=dict(w=W,h=H,x=X,y=Y,foot=55,hip=(35,43),armp=(24,33),nearp=(44,33))
def parts():
    a=Image.open('enemies/slinger.png').convert('RGBA');p=a.load()
    for y,x0,cs in((20,9,'.......'),(21,9,'.....'),(22,8,'#...'),(23,9,'......'),(24,9,'......'),(25,11,'##.'),(26,12,'#')):      # the stone and the slack band in the fork
        for i,k in enumerate(cs):p[x0+i,y]=K if k=='#' else none
    p[29,54]=K
    for q in((22,24),(23,24),(20,24),(21,24),(22,25),(23,25),(24,26)):p[q]=none                    # the band over the chin
    for q in((24,25),(26,25),(27,25),(25,26),(26,26),(27,26),(28,26),(29,26)):p[q]=K
    for x in range(26,45):p[x,27]=K
    P={k:Image.new('RGBA',a.size,none) for k in('arm','near','left','right','body')};L={k:v.load() for k,v in P.items()}
    for y in range(a.height):
        for x in range(a.width):
            if not p[x,y][3]:continue
            if 18<=y<=26 and x<=20 or 27<=y<=36 and x<=22 or y>36 and x<=17 and y<43:k='arm'
            elif 23<=y<=30 and x>=45 or 31<=y<=36 and x>=43:k='near'
            elif y>=44 and x<=(29 if y<47 else 34):k='left'
            elif y>=44 and x>=(41 if y<47 else 35):k='right'
            else:k='body'
            L[k][x,y]=p[x,y]
    return {k:(v,bigger(bigger(v))) for k,v in P.items()}
def limb(im,pts,rs):
    """the near arm: shoulder, elbow, hand; the hand is a small fist"""
    p=im.load();a=pts;cs=SKIN
    for y in range(H):
        for x in range(W):
            b=None
            for n in range(2):
                q,r=a[n],a[n+1];L=(r[0]-q[0])**2+(r[1]-q[1])**2 or 1;t=max(0,min(1,((x+.5-q[0])*(r[0]-q[0])+(y+.5-q[1])*(r[1]-q[1]))/L));R=rs[n]+(rs[n+1]-rs[n])*t
                e=math.hypot(x+.5-q[0]-t*(r[0]-q[0]),y+.5-q[1]-t*(r[1]-q[1]))-R;d=y+.5-q[1]-t*(r[1]-q[1])
                if b is None or e<b[0]:b=(e,d/R)
            e=math.hypot(x+.5-a[2][0],y+.5-a[2][1])-2.6
            if e<b[0]:b=(e,(y+.5-a[2][1])/2.6)
            if b[0]<=0:p[x,y]=cs[2] if b[1]<.15 else cs[1] if b[1]<.6 else cs[0]
            elif b[0]<=1:p[x,y]=K
    x,y=int(a[2][0]),int(a[2][1])           # the fingers
    for q in((x-1,y+1),(x+1,y+1),(x-1,y),(x+1,y)):p[q]=SKIN[0] if q[1]>y else SKIN[1]
def line(im,a,b):
    p=im.load();n=int(max(abs(a[0]-b[0]),abs(a[1]-b[1]))) or 1
    for i in range(n+1):p[int(a[0]+(b[0]-a[0])*i/n),int(a[1]+(b[1]-a[1])*i/n)]=BAND
def stone(im,at,r=2.4):
    p=im.load()
    for y in range(im.height):
        for x in range(im.width):
            e=math.hypot(x+.5-at[0],y+.5-at[1])-r
            if e<=0:p[x,y]=STONE[2] if x+.5<at[0]+.2 and y+.5<at[1]+.2 else STONE[1] if y+.5<at[1]+1.2 else STONE[0]
            elif e<=1:p[x,y]=K
# hand, elbow (None: the arm of the standing picture), where the band is held (None: it hangs in the fork), stone, whole to the side, body turned, time
A=[((47,27),None,(43,27),1,0,0,140),((48,27),None,(44,27),1,0,1,140),                                   # aims, trembling
   ((50,29),(52,35),None,0,-2,-5,60),((49,32),(51,37),None,0,-1,-3,90),((47,36),(51,37),None,0,0,0,130),  # lets go
   ((43,41),(50,39),None,0,0,2,130),((37,36),(47,40),None,2,0,0,110),((22,25),(37,36),(20,24),1,0,-2,100),((33,26),(45,33),(30,26),1,0,0,90)]   # a stone from the pocket, into the band, and back
PARTS=None
def rig():
    global PARTS;PARTS=PARTS or parts();return g.Rig('slinger',D,PARTS)
def stand(i):
    hand,el,held,st,dx,turn,_=A[i];r=rig();P=r.open;h=(X+D['hip'][0]+dx,Y+D['hip'][1]);t=math.radians(turn);c,z=math.cos(t),math.sin(t);at=lambda q:(h[0]+(q[0]-35)*c-(q[1]-43)*z,h[1]+(q[0]-35)*z+(q[1]-43)*c)
    im=Image.new('RGBA',(W,H),none);im.alpha_composite(r.turn(P['arm'],turn,D['armp'],at(D['armp'])));far,near=at((7.5,20)),at((18.5,20));m=at(held) if held else None
    if m:line(im,far,m)
    for k in('left','right'):im.alpha_composite(P[k][0],(X,Y))
    im.alpha_composite(r.turn(P['body'],turn,D['hip'],h))
    if m:line(im,near,m)
    else:q=at((13,25));line(im,far,q);line(im,near,q)
    if st==1:stone(im,(m[0]-1,m[1]))
    if st==2:stone(im,at((hand[0]-3,hand[1]-1)))
    if el is None:im.alpha_composite(r.turn(P['near'],turn+(hand[0]-47)*2,D['nearp'],at((D['nearp'][0]+hand[0]-47,D['nearp'][1]))))
    else:limb(im,[at((45,33)),at(el),at(hand)],(2.1,1.9,1.6))
    return finish(im)
def finish(im):
    """no gaps in the line round him; the band has none"""
    p=im.load()
    for _ in(0,):
        add=[(x+i,y+j) for x in range(1,W-1) for y in range(1,FOOT-1) if p[x,y][3] and max(p[x,y][:3])>=40 and p[x,y]!=BAND for i,j in N4 if not p[x+i,y+j][3]]
        for q in add:p[q]=K
    holes=[(x,y) for x in range(1,W-1) for y in range(1,H-1) if not p[x,y][3] and all(p[x+i,y+j][3] for i,j in N4)]
    for q in holes:p[q]=K
    for q in [(x,y) for x in range(1,W-1) for y in range(1,H-1) if p[x,y]==K and any(not p[x+i,y+j][3] for i,j in N4) and not any(p[x+i,y+j][3] and p[x+i,y+j]!=K for i,j in g.N8)]:p[q]=none
    lone=[(x,y) for x in range(1,W-1) for y in range(1,H-1) if p[x,y][3] and not any(p[x+i,y+j][3] for i,j in g.N8)]
    for q in lone:p[q]=none
    return im
def runs():
    """the sling in the far hand, the near arm swinging hard against the legs, bent"""
    r=rig();a=r.open['arm'][0].copy();b=Image.new('RGBA',(W,H),none);b.paste(a,(X,Y));q=(X+13,Y+25);line(b,(X+7,Y+20),q);line(b,(X+18,Y+20),q);a=b.crop((X,Y,X+60,Y+56));n=Image.new('RGBA',(60,56),none)
    r.open=dict(r.open,arm=(a,bigger(bigger(a))),near=(n,bigger(bigger(n))))
    def arm(im,at,swing):
        s=at((44,33));t=math.radians(10+46*swing);e=(s[0]+6.6*math.sin(t),s[1]+6.6*math.cos(t));t-=math.radians(82-14*swing);limb(im,[s,e,(e[0]+6.2*math.sin(t),e[1]+6.2*math.cos(t))],(2.1,1.9,1.6))
    return [finish(g.running(r,i/10,dict(RUN,after=arm))) for i in range(10)]
HOODS=dict(blue=None,orange=(.07,.62,1.12),violet=(.79,.42,1))
def hood(im,to):
    if not to:return im
    im=im.copy();p=im.load();M={hx('6781a5'),hx('4b6182'),hx('3d4b60')}
    for x in range(im.width):
        for y in range(im.height):
            if p[x,y] in M:h,s,v=colorsys.rgb_to_hsv(*[c/255 for c in p[x,y][:3]]);p[x,y]=tuple(min(255,round(c*255)) for c in colorsys.hsv_to_rgb(to[0],to[1],min(1,v*to[2])))+(255,)
    return im
def pictures():return [stand(i) for i in range(len(A))]+runs()
if __name__=='__main__':
    L=pictures();o=Image.new('RGBA',(W*len(L),H),none)
    for i,im in enumerate(L):o.paste(im,(i*W,0))
    for k,to in HOODS.items():hood(o,to).save(f'enemies/slingers/{k}.png')
    s=Image.new('RGBA',(8,8),none);stone(s,(4,4),2.6);s.save('enemies/slingers/stone.png')
    json.dump(dict(w=W,h=H,n=len(L),foot=FOOT,x=X+35,ms=[q[-1] for q in A]+[RUN['ms']//10]*10,speed=g.pace(RUN),moves=dict(aim=[0,1],shoot=[2,3,4],load=[5,6,7,8],run=list(range(9,19))),stone=dict(row=Y+24,x=X+13)),open('enemies/slingers/meta.json','w'))
