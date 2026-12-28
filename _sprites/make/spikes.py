"""the spike trap: an iron plate in the road with two rows of holes, and the steel that comes out of it. Run in _sprites: python3 make/spikes.py"""
from PIL import Image
import json
W,H=64,46;FOOT=39;K=(0,0,0,255);none=(0,0,0,0)
hx=lambda h:tuple(int(h[i:i+2],16) for i in(0,2,4))+(255,)
STEEL=[hx(k) for k in('3a4250','667286','9aa7b8','ccd5df','f7fafc')];IRON=[hx(k) for k in('1d1b1f','37343b','544f58','7a747c','a49da3')];RUST=[hx('6b3a22'),hx('9c5a2e')]
NEAR=[(10+11*n,FOOT-1) for n in range(5)];FAR=[(15+11*n,FOOT-5) for n in range(4)]
def spike(p,x,y,tall,out,far,seed):
    """out: how much of it is out of the hole; four-sided, lit from the left"""
    wide=5 if far else 7;t=y-out
    for r in range(out):
        w=min(wide,1+int(r*wide/(tall*.95)))                # from the tip down
        for c in range(-1,w+1):
            q=(x-w//2+c,t+r)
            if not 0<=q[1]<H:continue
            if c in(-1,w):v=K
            else:
                u=(c+.5)/w;i=(4 if r<tall*.6 else 3) if u<.5 and c<max(1,w//3) else 3 if u<.5 else 1 if u<.8 else 0       # two faces and an edge
                if w==1:i=4
                elif w==2:i=4-c*3
                if far:i=max(0,i-2)
                v=STEEL[i]
                if r>tall*.72+(c*3+seed)%4 and u<.8:v=RUST[1 if u<.5 else 0]      # rusty at the bottom
            p[q]=v
    if out:p[x-wide*0,t-1]=K
def trap(out):
    im=Image.new('RGBA',(W,H),none);p=im.load()
    # the plate, seen a little from above: the back edge, the top with the holes, the front edge with rivets
    for y in range(FOOT-7,FOOT+5):
        i=max(0,3-(y-FOOT+7));l,r=3+i,W-4-i
        for x in range(l,r+1):
            e=x in(l,r) or y in(FOOT-7,FOOT+4)
            p[x,y]=K if e else IRON[4] if y==FOOT+1 else IRON[2 if (x*7+y*3)%13 else 3] if y<FOOT+1 else IRON[1]
    for x in range(8,W-6,8):p[x,FOOT+2]=IRON[4];p[x+1,FOOT+2]=IRON[3];p[x,FOOT+3]=IRON[0]
    for x,y,n in((13,FOOT+2,3),(38,FOOT+3,4),(52,FOOT-3,2)):
        for k in range(n):p[x+k,y]=RUST[k%2]
    def hole(x,y,w):
        for c in range(-w,w+1):
            for r in(-1,0,1):
                if abs(c)+abs(r)*2<=w+1:p[x+c,y+r]=IRON[0] if r<1 else K
    for x,y in FAR:hole(x,y,3)
    for n,(x,y) in enumerate(FAR):spike(p,x,y+1,22,max(0,out-5),True,n)
    for x,y in NEAR:hole(x,y,4)
    for n,(x,y) in enumerate(NEAR):spike(p,x,y+1,28,out,False,n*4)
    return im
OUT=[0,3,6,4,18,31,28,14]             # hidden; peeping out and in; coming up, a little too far, up; going down
def pictures():return [trap(k) for k in OUT]
if __name__=='__main__':
    L=pictures();o=Image.new('RGBA',(W*len(L),H),none)
    for i,im in enumerate(L):o.paste(im,(i*W,0))
    o.save('traps/spikes.png')
    json.dump(dict(w=W,h=H,n=len(L),foot=FOOT,x=W//2,ms=[500,140,360,140,40,60,300,60],moves=dict(peek=[0,1,2,3],up=[4,5,6],down=[7,0])),open('traps/meta.json','w'))
