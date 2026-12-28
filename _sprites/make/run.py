"""the run of the man and of the woman, 12 pictures: bodies, arm and sword as in attack.py, legs as in jump.py. Run in _sprites: python3 make/run.py"""
from PIL import Image
import math,json
import attack as a,jump as j
W,H,OX=a.W,a.H,a.OX;N=12;TAU=math.pi*2;MS=42;TILT=.13
ON=.36;FRONT,BACK=8,-13          # part of the round a foot is on the ground, and from where to where it goes, from the hip
# the foot in the air: when, ankle from the hip, turn (heel up is more)
KEYS=[(.46,-15,16,72),(.58,-10,11,82),(.72,3,12,38),(.85,11,17,2),(.94,11,22,-10)]
def low(turn):return max(j.rot(x+1,y+5.6,turn)[1] for x,y in((-4.8,0),(7,0)))      # how far the sole is below the ankle
def ground(p):
    u=p/ON;t=-8*(1-u/.15) if u<.15 else 44*((u-.5)/.5)**1.4 if u>.5 else 0;return FRONT+(BACK-FRONT)*u,None,t
def foot(p):
    """ankle from the hip, y None: on the ground; turn"""
    p%=1
    if p<=ON:return ground(p)
    h=25;K=[(ON,BACK,h-low(44)+5.6,44)]+KEYS+[(1,FRONT,h-1,-8)]
    K=[(K[-2][0]-1,)+K[-2][1:]]+K+[(1+ON*.3,0,h,0)]
    for i in range(1,len(K)-2):
        (t0,*A),(t1,*B)=K[i],K[i+1]
        if t0<=p<=t1:
            u=(p-t0)/(t1-t0);r=[]
            for c in range(3):
                m0=(K[i+1][c+1]-K[i-1][c+1])/(K[i+1][0]-K[i-1][0])*(t1-t0);m1=(K[i+2][c+1]-K[i][c+1])/(K[i+2][0]-K[i][0])*(t1-t0)
                r.append((2*u**3-3*u*u+1)*A[c]+(u**3-2*u*u+u)*m0+(3*u*u-2*u**3)*B[c]+(u**3-u*u)*m1)
            return r
def wave(b,f,who):
    """the end of the cape and the feathers move in the wind"""
    o=b.copy();p=o.load();q=b.load();t=TAU*f/N
    def col(x,y0,y1,d):
        for y in range(y0,y1):p[x,y]=q[x,y-d] if y0<=y-d<y1 else a.none
    for x in range(12,27):col(x,76,108,round(2.4*(27-x)/8*math.sin(2*t+x*.22)) if x>17 else 0)
    k=1.1 if who=='woman' else 1.8
    for x in range(16,42):col(x,16,58,round(k*(42-x)/20*math.sin(2*t+x*.16+1)))
    return o
def tilt(im):
    """forward, by moving whole rows: the pixels stay what they are"""
    o=Image.new('RGBA',(W,H),a.none)
    for y in range(H):o.paste(im.crop((0,y,W,y+1)),(round(max(0,95-y)*TILT),y))
    return o
def picture(who,i):
    a.use(who);t=i/N;dip=round(2.2+1.9*math.cos(2*TAU*(t-ON/2)));lean=1;s=math.cos(TAU*(t-.40))       # s: 1 the sword hand is in front, as the near foot is behind
    a.BODY={k:wave(j.cape(b),i,who) for k,b in a.BODY.items()}
    v=math.radians(8-20*s);hd=(-7+7.5*s,18-2.5*abs(s));a.POSE=[(4,lean,dip,0,(hd,(math.cos(v),math.sin(v))),None,MS)]*(i+1);a.AIM={}
    lg=Image.new('RGBA',(W,H),a.none)
    for f,q,tone in((1,t+.5,j.TONE[who][1]),(0,t,j.TONE[who][0])):
        hip=((62.5 if f else 52.5)+OX+lean,90.5+dip);fl=a.FLOOR-(1 if f else 0);x,y,turn=foot(q);g=fl-low(turn)
        j.leg(lg,hip,(hip[0]+x,g if y is None else min(g,hip[1]+y)),turn,tone,fl)
    a.LEGS=lambda *_:lg
    im=tilt(a.picture(i,False));a.clean(im);return im
if __name__=='__main__':
    for who in('man','woman'):
        o=Image.new('RGBA',(W*N,H),a.none)
        for i in range(N):o.paste(picture(who,i),(i*W,0))
        o.save(f'run/{who}.png')
    json.dump(dict(w=W,h=H,n=N,foot=a.FLOOR+1,x=22,ms=[MS]*N,moves=dict(run=list(range(N))),step=(FRONT-BACK)/ON/N*68/94),open('run/meta.json','w'))
