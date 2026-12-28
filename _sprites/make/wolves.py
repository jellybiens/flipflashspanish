"""the two wolves. The gallop and the maul come from Retro Diffusion (source/wolf-run-*.png, eight pictures a round, twice), made from our own standing wolves; here it is
cleaned and put on the ground. They look to the right: they come from behind. Run in _sprites: python3 make/wolves.py"""
from PIL import Image
import json,math
from goblins import none,K,N4,N8
W,H,FOOT=128,84,82
hx=lambda h:tuple(int(h[i:i+2],16) for i in(0,2,4))+(255,)
# file: standing; first: the picture where both push off with the hind legs; ground: the row under the feet there
G=dict(grey=dict(file='wolf',first=8,ground=101,drool=1),dark=dict(file='wolf-dark',first=6,ground=100,drool=0))
def groups(p,ok,near):
    left={(x,y) for x in range(W) for y in range(H) if ok(p[x,y])}
    while left:
        st=[left.pop()];g=list(st)
        while st:
            x,y=st.pop()
            for i,j in near:
                if (x+i,y+j) in left:left.remove((x+i,y+j));st.append((x+i,y+j));g.append((x+i,y+j))
        yield g
def clean(im):
    p=im.load()
    for g in sorted(groups(p,lambda v:v[3],N8),key=len)[:-1]:
        for q in g:p[q]=none
    add=[(x+i,y+j) for x in range(1,W-1) for y in range(1,H-1) if p[x,y][3] and max(p[x,y][:3])>=40 for i,j in N4 if not p[x+i,y+j][3]]
    for q in add:p[q]=K
    for _ in range(2):                       # specks on the line round it
        for q in [(x,y) for x in range(1,W-1) for y in range(1,H-1) if p[x,y][3] and max(p[x,y][:3])<24 and any(not p[x+i,y+j][3] for i,j in N4) and not any(p[x+i,y+j][3] and max(p[x+i,y+j][:3])>=24 for i,j in N8)]:p[q]=none
    for g in list(groups(p,lambda v:not v[3],N4)):
        if len(g)<6:                         # a hole takes the colour that is most around it
            n={}
            for x,y in g:
                for i,j in N4:
                    v=p[x+i,y+j]
                    if v[3]:n[v]=n.get(v,0)+1
            for q in g:p[q]=max(n,key=n.get)
    return im
def tongue(im):
    """it was red, and got lost in the gallop. Found from the eye"""
    p=im.load();E=[(y,x) for x in range(W) for y in range(H) if p[x,y][:3]==(244,209,66)];y0=min(E)[0];x0=min(x for y,x in E if y<y0+3)
    for x in range(x0+2,x0+10):
        for y in range(y0+9,y0+16):
            v={hx('776d5e'):hx('b24546'),hx('9d8a74'):hx('ca6a66'),hx('5f5b52'):hx('8c393a')}.get(p[x,y])
            if v:p[x,y]=v
    for x in range(x0-5,x0+2):               # and the scar under it
        for y in range(y0+3,y0+5):
            if p[x,y] in(hx('776d5e'),hx('5f5b52'),hx('9d8a74')):p[x,y]=hx('8c393a')
    return im
def run(who):
    g=G[who];a=Image.open(f'source/wolf-run-{who}.png').convert('RGBA');o=[]
    for k in range(8):
        n=g['first']+k;x,y=n%4*128,n//4*128;im=a.crop((x,y+g['ground']-FOOT,x+128,y+g['ground']-FOOT+H))
        if who=='dark':tongue(im)
        o.append(clean(im))
    return o
def growl(who):
    """standing: the head and the back go down a little and up again"""
    g=G[who];a=Image.open(f"enemies/{g['file']}.png").convert('RGBA');p=a.load()
    if g['drool']:                           # the threads that hang from the jaw have no line round them
        for y in range(36,46):
            for x in range(22):p[x,y]=none
    a=a.transpose(0);b=a.getbbox();o=[]
    for low in(0,1):
        im=Image.new('RGBA',(W,H),none);x,y=64-(b[0]+b[2])//2,FOOT-b[3]
        if low:im.paste(a.crop((0,0,88,40)),(x,y+1));im.paste(a.crop((0,41,88,64)),(x,y+41))
        else:im.paste(a,(x,y))
        o.append(clean(im))
    return o
# the maul, also from Retro Diffusion (source/wolf-maul-grey.png): jaws open, shut, and the head shaken. Which pictures, the row under the feet, how long each stays
BMS=[80,90,60,120,60,60,60,60,60,60]
# the dark one has the moves of the grey one in its own colours: fur, and the brown of ribs, cheek and paws
FUR={hx(a):hx(b) for a,b in dict(a0a399='464b4c',c91958a='373b3d',c797971='373b3d',c66635e='272b30',c575551='1e2126',c404145='1e2126',c323439='16191e',ecefec='fefefe',f7dd3f='f4d142',cb2a41='b24546',f7525c='ca6a66').items() for a in [a[-6:]]}
PAW={hx('a0a399'):hx('5f5b52'),hx('91958a'):hx('776d5e'),hx('797971'):hx('5f5b52')}
# ribs and the marks on the shoulder: where they are in the first picture (from where, how many down)
RIBS=[(48,51,6),(51,51,7),(54,52,7),(57,53,6)];MARKS=[(65,54,4),(68,53,4)]
def grey(n):x,y=n%4*128,n//4*128;return Image.open('source/wolf-maul-grey.png').convert('RGBA').crop((x,y+100-FOOT,x+128,y+100-FOOT+H))
def follow(a,b,at,near,reach,r=(6,6)):
    """where the fur round a point of one picture is in the next: the place that is most like it"""
    p,q=a.load(),b.load();L=lambda v:sum(v[:3])/3 if v[3] else -120
    cost=lambda d:sum(abs(L(p[at[0]+i,at[1]+j])-L(q[at[0]+i+d[0],at[1]+j+d[1]])) for i in range(-r[0],r[0]+1) for j in range(-r[1],r[1]+1))+9*(abs(d[0]-near[0])+abs(d[1]-near[1]))
    return min(((near[0]+i,near[1]+j) for i in range(-reach,reach+1) for j in range(-reach,reach+1)),key=cost)
WAY=None
def marks(n):
    """they go with the chest: first how far the whole flank has moved since the picture before, then each by itself"""
    global WAY
    if not WAY:
        F=[grey(k) for k in range(10)];S=RIBS+MARKS;WAY=[[(0,0)]*len(S)]
        for k in range(1,10):
            now=WAY[-1];m=now[1];all=follow(F[k-1],F[k],(55+m[0],50+m[1]),(0,0),6,(12,11));o=[]
            for (x,y,l),d in zip(S,now):e=follow(F[k-1],F[k],(x+d[0],y+d[1]+3),all,1);o.append((d[0]+e[0],d[1]+e[1]))
            WAY.append(o)
    out=[]
    for (x,y,l),d in zip(RIBS+MARKS,WAY[n]):out+=[((x+d[0]+k//4,y+d[1]+k),hx('776d5e' if k in(0,l-1) else '9d8a74')) for k in range(l)]
    return out
def maul(who):
    a=Image.open('source/wolf-maul-grey.png').convert('RGBA');o=[]
    for n in range(10):
        x,y=n%4*128,n//4*128;im=a.crop((x,y+100-FOOT,x+128,y+100-FOOT+H));p=im.load()
        for x,y in [(x,y) for x in range(1,W-1) for y in range(1,H-1) if p[x,y]==hx('ecefec') and any(not p[x+i,y+j][3] for i,j in N4) and not any(p[x+i,y+j]==hx('ecefec') for i,j in N8)]:p[x,y]=none      # foam in the air
        F=sorted(groups(p,lambda v:v==hx('ecefec'),N8),key=len)
        for g in F[:-1]:
            if len(g)<3 and min(math.hypot(u-x,v-y) for u,v in F[-1] for x,y in g)>5 and max(y for x,y in g)<FOOT-6:
                for q in g:p[q]=K
        if who=='dark':
            E=max((g for g in groups(p,lambda v:v==hx('f7dd3f'),N8) if max(y for x,y in g)<min(y for x in range(W) for y in range(H) if p[x,y]==hx('f7dd3f'))+7),key=len);E=(min(y for x,y in E),min(x for x,y in E))      # the near eye
            for y in range(H):
                for x in range(W):
                    v=p[x,y];scar=(x-E[1],y-E[0]) in((-3,4),(-2,4),(-1,4),(0,5),(1,5),(-1,5))
                    if v[3]:p[x,y]=hx('8c393a') if scar and v in FUR and max(v[:3])>60 and v not in(hx('ecefec'),hx('f7dd3f')) else PAW[v] if y>FOOT-9 and v in PAW else FUR.get(v,v)
            for q,c in marks(n):
                if p[q] in(hx('464b4c'),hx('373b3d'),hx('272b30'),hx('1e2126')):p[q]=c
        o.append(clean(im))
    return o
MS=46
def pictures(who):return growl(who)+run(who)+maul(who)
if __name__=='__main__':
    for who in G:
        L=pictures(who);o=Image.new('RGBA',(W*len(L),H),none)
        for i,im in enumerate(L):o.paste(im,(i*W,0))
        o.save(f'enemies/wolves/{who}.png')
        n=[sum(v[3]>0 for v in im.get_flattened_data()) for im in L];print(who,'pixels standing',n[0],'running',n[2:10],'mauling',n[10:])
    # leap: a picture of the run, how high it is lifted, how long it stays
    json.dump(dict(w=W,h=H,n=len(L),foot=FOOT,x=64,ms=[260]*2+[MS]*8+BMS,speed=.2,moves=dict(growl=[0,1],run=list(range(2,10)),bite=[10,11,12,13],shake=[14,15,16,17,18,19]),leap=[[9,0,80],[2,2,80],[3,11,90],[4,15,110],[4,9,60],[5,1,70]]),open('enemies/wolves/meta.json','w'))
