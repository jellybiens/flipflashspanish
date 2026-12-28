"""the fire wizard: the flame in the hand, a cast, struck, and gone in a flash of fire and smoke (backwards: he comes). From the standing picture.
Run in _sprites: python3 make/mage.py"""
from PIL import Image
import math,json,random
from goblins import none,K,N4,N8,bigger
W,H,X,Y=120,112,26,24;FOOT=Y+86;MID=X+44
hx=lambda h:tuple(int(h[i:i+2],16) for i in(0,2,4))+(255,)
FIRE=[hx(k) for k in('cb491b','fa8417','fab55a','fff1b8')];SMOKE=[hx(k) for k in('4a4056','7b7088','a59cb0','cdc6d4')]
SH=(31,50)                               # the shoulder of the arm with the flame
def parts():
    a=Image.open('enemies/fire-mage.png').convert('RGBA');p=a.load()
    for y in range(28,46):               # the flame is drawn anew in every picture
        for x in range(4,19):
            if p[x,y][0]>200 and p[x,y][3] or p[x,y][:3]==(213,171,111):p[x,y]=none
    arm=Image.new('RGBA',a.size,none);q=arm.load()
    for y in range(37,62):
        for x in range(0,30):
            if p[x,y][3] and (x<=28 or y>=48) and not(y<44 and x>=27) and x<=(28 if y<48 else 29 if y<57 else 28):q[x,y]=p[x,y]
    for y in range(37,62):
        for x in range(0,30):
            if q[x,y][3]:p[x,y]=none
    return a,arm
def turn(im,deg,pin,to):
    big=bigger(bigger(im));q=big.load();o=Image.new('RGBA',(W,H),none);p=o.load();c,z=math.cos(math.radians(deg)),math.sin(math.radians(deg))
    for y in range(H):
        for x in range(W):
            n={}
            for i in(-.3,0,.3):
                for k in(-.3,0,.3):
                    a,b=x+.5+i-to[0],y+.5+k-to[1];u,v=(a*c+b*z+pin[0])*4,(-a*z+b*c+pin[1])*4;t=q[int(u),int(v)] if 0<=u<big.width and 0<=v<big.height else none;n[t]=n.get(t,0)+1
            t=max(n,key=n.get)
            if t[3]:p[x,y]=t
    return o
def flame(im,at,h,w,k):
    """a tongue of fire over the hand, swaying; k: which moment"""
    p=im.load();s=math.sin(k*2.1)
    for y in range(int(h)+1):
        t=y/h;r=w*(1-t)**.75*(1 if t>.18 else .72+t*1.6);c=at[0]+s*t*t*3.2
        for x in range(int(c-r-1),int(c+r+2)):
            e=abs(x+.5-c)/max(r,.4)
            if e<=1:
                v=3 if e<.35 and t<.3 else 2 if e<.55 and t<.5 else 1 if e<.8 and t<.8 else 0;q=(x,int(at[1]-y))
                if 0<=q[0]<W and 0<=q[1]<H:p[q]=FIRE[v]
    for n in range(2):                   # a spark over it
        q=(int(at[0]+3*math.sin(k*1.7+n*2.6)),int(at[1]-h-2-(k*2+n*3)%5))
        p[q]=FIRE[1+n]
def ball(im,at,r,k):
    p=im.load()
    for y in range(H):
        for x in range(W):
            a,b=x+.5-at[0],y+.5-at[1];e=math.hypot(a,b)/(r+.35*math.sin(math.atan2(b,a)*5+k*2))
            if e<=1:p[x,y]=FIRE[3 if e<.38 else 2 if e<.62 else 1 if e<.85 else 0]
def glow(im,n):
    """the stone on the staff flares"""
    p=im.load()
    for y in range(Y+17,Y+34):
        for x in range(X+66,X+78):
            v=p[x,y]
            if v in FIRE or v[:3] in((220,103,28),(247,209,142),(203,73,27)):p[x,y]=FIRE[min(3,2+(v[0]>240))] if n else v
def body(low=0,lean=0,back=0,arm=0,push=0):
    a,b=PARTS;im=Image.new('RGBA',(W,H),none);foot=(50,85)
    if lean:
        o=Image.new('RGBA',(80,88),none);o.alpha_composite(a);im.alpha_composite(turn(o,lean,foot,(X+50+back,Y+85)))
    else:im.alpha_composite(a,(X,Y))
    t=math.radians(lean);s=(X+50+back+(SH[0]-50)*math.cos(t)-(SH[1]-85)*math.sin(t)-push,Y+85+(SH[0]-50)*math.sin(t)+(SH[1]-85)*math.cos(t))
    m=turn(b,arm+lean,SH,s) if arm or lean or push else None;o=Image.new('RGBA',(W,H),none)
    if m:o.alpha_composite(m)
    else:o.alpha_composite(b,(X,Y))
    o.alpha_composite(im);im=o
    if low:                              # breathing: the upper part sinks by one row into the robe
        u=im.crop((0,0,W,Y+66));o=Image.new('RGBA',(W,H),none);o.paste(u,(0,1));o.paste(im.crop((0,Y+67,W,H)),(0,Y+67));im=o
    t=math.radians(arm+lean);h=(12-SH[0],43-SH[1]);return tidy(im),(s[0]+h[0]*math.cos(t)-h[1]*math.sin(t),s[1]+low+h[0]*math.sin(t)+h[1]*math.cos(t))
def tidy(im):
    p=im.load()
    for x in range(W):                   # nothing under the ground
        for y in range(FOOT,H):p[x,y]=none
        if p[x,FOOT-1][3]:p[x,FOOT-1]=K
    add=[(x+i,y+j) for x in range(1,W-1) for y in range(1,H-1) if p[x,y][3] and max(p[x,y][:3])>=40 for i,j in N4 if not p[x+i,y+j][3]]
    for q in add:p[q]=K
    for q in [(x,y) for x in range(1,W-1) for y in range(1,H-1) if not p[x,y][3] and all(p[x+i,y+j][3] for i,j in N4)]:p[q]=K
    left={(x,y) for x in range(W) for y in range(H) if p[x,y][3]};G=[]
    while left:
        st=[left.pop()];g=list(st)
        while st:
            x,y=st.pop()
            for i,j in N8:
                if (x+i,y+j) in left:left.remove((x+i,y+j));st.append((x+i,y+j));g.append((x+i,y+j))
        G.append(g)
    for g in sorted(G,key=len)[:-1]:
        for q in g:p[q]=none
    return im
def burn(im,wide,hot):
    """he turns into light and draws together: as wide as this, and so hot"""
    o=Image.new('RGBA',(W,H),none);p=im.load();q=o.load()
    for y in range(H):
        for x in range(W):
            u=int(MID+(x+.5-MID)/wide)
            if 0<=u<W and p[u,y][3]:
                l=sum(p[u,y][:3])/765;e=any(not(0<=int(MID+(x+i+.5-MID)/wide)<W and p[int(MID+(x+i+.5-MID)/wide),y][3]) for i in(-1,1))
                q[x,y]=FIRE[0 if e and hot<2 else min(3,int(l*3.2)+hot)]
    return o
def puffs(im,L,thin=0):
    """clouds of smoke as (x, y, size): each a heap of lumps lit from above, with a line round the whole; thin: how far they are torn"""
    p=im.load();S={}
    for n,(x0,y0,r) in enumerate(sorted(L,key=lambda q:q[1])):
        lumps=[(x0,y0,r*.82)]+[(x0+r*.62*math.cos(a+n*1.3),y0+r*.5*math.sin(a+n*1.3),r*(.5 if m%2 else .42)) for m,a in enumerate(k*math.pi*2/6 for k in range(6))];C=set()
        for a,b,s in lumps:
            for y in range(int(b-s-1),int(b+s+2)):
                for x in range(int(a-s-1),int(a+s+2)):
                    if math.hypot(x+.5-a,y+.5-b)<=s and 0<x<W-1 and 0<y<FOOT-1:C.add((x,y))
        t,m=max(1,round(r*.28)),max(2,round(r*.75))       # light where the edge above is near, dark towards the bottom
        for x,y in C:
            u=next(d for d in range(1,99) if (x-d//3,y-d) not in C);S[x,y]=SMOKE[3 if u<=t else 2 if u<=m else 1]
    if thin:                                 # wisps: eaten away from below
        for x0,y0,r in L:S={(x,y):v for (x,y),v in S.items() if math.hypot(x+.5-x0-r*.25,(y+.5-y0-r*(1.25-thin*.6))*1.1)>r*(.55+.4*thin)}
    left=set(S)
    while left:                              # no crumbs
        st=[left.pop()];g=list(st)
        while st:
            x,y=st.pop()
            for i,j in N4:
                if (x+i,y+j) in left:left.remove((x+i,y+j));st.append((x+i,y+j));g.append((x+i,y+j))
        if len(g)<9:
            for q in g:S.pop(q)
    for (x,y),v in S.items():p[x,y]=v
    for x,y in S:
        for i,j in N4:
            if (x+i,y+j) not in S and 0<=x+i<W and 0<=y+j<FOOT:p[x+i,y+j]=SMOKE[0]
def beam(im,w):
    """a pillar of light, pointed above"""
    p=im.load();top=Y+3
    for y in range(top,FOOT):
        t=(y-top)/(FOOT-top);r=w*min(1,t*2.2)**.6*(1+.5*max(0,t-.88)/.12)
        for x in range(int(MID-r),int(MID+r)+1):
            e=abs(x+.5-MID)/max(r,.5)
            if e<=1:p[x,y]=FIRE[3 if e<.5 else 2 if e<.8 else 1]
def embers(im,n,spread,up,seed):
    r=random.Random(seed);p=im.load()
    for _ in range(n):
        a=r.uniform(-1,1)*spread;x,y=int(MID+a),int(FOOT-8-r.random()*up)
        if 1<x<W-2 and 1<y<H-2:
            c=FIRE[r.choice((1,2,2,3))];p[x,y]=c
            if r.random()<.5:p[x,y+1]=FIRE[0]
PUFF=[(-20,-8,9),(-9,-24,11),(12,-14,12),(22,-30,9),(2,-42,12),(-16,-48,9),(17,-55,9),(0,-66,8),(27,-8,7),(-28,-28,6)]
def cloud(im,out,size,rise,n=10,thin=0):puffs(im,[(MID+x*.8*out,FOOT-3+min(y*out,-3)-rise*(1+k%3*.4),max(1.6,s*size-(k%4)*(1-size)*2.2)) for k,(x,y,s) in enumerate(PUFF[:n]) if s*size>2.4],thin)
def gone(k):
    im=Image.new('RGBA',(W,H),none);b,_=body(lean=0)
    if k==0:im.alpha_composite(burn(b,1,1));embers(im,8,34,70,1)
    elif k==1:cloud(im,.75,.5,0,4);im.alpha_composite(burn(b,.55,2));embers(im,16,30,80,2)
    elif k==2:cloud(im,.85,.85,0);beam(im,4.5);embers(im,20,36,86,3)
    elif k==3:cloud(im,1,1,2);embers(im,18,42,88,4)
    elif k==4:cloud(im,1.12,1,5,thin=.35);embers(im,10,44,88,5)
    elif k==5:cloud(im,1.25,.9,9,thin=1);embers(im,5,44,90,6)
    return im
PARTS=parts()
#        low,lean,back,arm,push  flame(h,w) or ball(r)   ms
STAND=[(dict(),(12,3.2),150),(dict(),(14,3.5),150),(dict(low=1),(11,3.6),150),(dict(low=1),(13,3.1),150)]
CAST=[(dict(arm=16,lean=2),(17,4.5),110),(dict(arm=26,lean=3),6,130),(dict(arm=-6,lean=-4,push=2),None,90),(dict(arm=-2,lean=-2,push=1),None,130),(dict(),(6,2.4),110)]
OUCH=[(dict(lean=9,back=3,arm=30),None,110),(dict(lean=10,back=4,arm=38),None,150)]
GONE=[70,70,80,90,100,110]
def pictures():
    o=[]
    for k,(b,f,_) in enumerate(STAND+CAST+OUCH):
        im,h=body(**b);h=(h[0],h[1]-1)
        if k in(5,6):glow(im,1)
        if isinstance(f,tuple):flame(im,h,*f,k)
        elif f:ball(im,(h[0]-1,h[1]-f),f,k)
        o.append(im)
    return o+[gone(k) for k in range(6)]
def shot(k,w=34,h=18):
    """the fire as it flies to the left, four moments"""
    o=Image.new('RGBA',(w,h),none);p=o.load();c=(8.5,h/2)
    for y in range(h):
        for x in range(w):
            a,b=x+.5-c[0],y+.5-c[1]
            if a<=0:e=math.hypot(a,b)/7
            else:
                t=a/24;r=7*(1-t)**.7*(.82+.3*math.sin(a*.75-k*1.57)) if t<1 else 0;e=abs(b-1.6*t*math.sin(a*.5-k*1.57))/r+t*.45 if r>.5 else 9
            if e<=1:p[x,y]=FIRE[3 if e<.36 else 2 if e<.6 else 1 if e<.83 else 0]
    return o
def burst(k,n=40):
    """it bursts on the shield, four moments"""
    o=Image.new('RGBA',(n,n),none);p=o.load();R=(8,13,17,18)[k];hole=(0,3,9.5,14.5)[k]
    for y in range(n):
        for x in range(n):
            a,b=x+.5-n/2,y+.5-n/2;f=math.atan2(b,a);r=R*(.84+.16*math.sin(f*7+k));d=math.hypot(a,b);hh=hole*(.85+.2*math.sin(f*5-k*2))
            if hh<=d<=r and (k<3 or math.sin(f*6+1)>.1):e=(d-hh)/(r-hh+.01);p[x,y]=FIRE[max(0,min(3,int(3.9-e*3.6)-(k>1)))]
    return o
def strip(L,f):
    o=Image.new('RGBA',(sum(i.width for i in L),L[0].height),none);x=0
    for i in L:o.paste(i,(x,0));x+=i.width
    o.save(f)
if __name__=='__main__':
    L=pictures();strip(L,'enemies/mage/moves.png');strip([shot(k) for k in range(4)],'enemies/mage/fire.png');strip([burst(k) for k in range(4)],'enemies/mage/burst.png')
    h=body(arm=-6,lean=-4,push=2)[1]
    json.dump(dict(w=W,h=H,n=len(L),foot=FOOT,x=MID,ms=[q[-1] for q in STAND+CAST+OUCH]+GONE,moves=dict(idle=[0,1,2,3],cast=[4,5,6,7,8],ouch=[9,10],gone=list(range(11,17)),come=list(range(16,10,-1))),
        fire=dict(w=34,h=18,n=4,ms=60,x=round(h[0]),row=round(h[1])),burst=dict(w=40,n=4,ms=70)),open('enemies/mage/meta.json','w'))
