import math
def lerp(A,B,u,D={'u':-38,'f':-20,'w':-12,'z':1,'uR':40,'fR':30,'k':1,'lu':1,'lf':1,'gz':1,'gl':1,'amp':5}):
    o={}
    for k in set(A)|set(B):
        x,y=A.get(k,D.get(k,0)),B.get(k,D.get(k,0))
        o[k]=x*(1-u)+y*u if isinstance(x,(int,float)) and isinstance(y,(int,float)) and k not in('v','fist','eye','drop','muzzle','Rfront') else (A if u<.5 else B).get(k)
    return {k:v for k,v in o.items() if v is not None and k!='arc'}
def idle(t):
    s,c=math.sin(6.283*t),math.cos(6.283*t); s2=math.sin(6.283*t-.9)
    return dict(u=-38+4*s2,f=-20+5*s2,w=-12+4*c,uR=40-4*s2,fR=30-5*s2,swing=7*c,breath=.03*s,bob=2.5-2.5*s,head=1.5*c,hy=-1.5*s,jaw=1+2*s,wind=3*s)
I=idle(0)
WIND=dict(u=52,f=88,w=-26,uR=62,fR=20,lean=-7,bob=9,dx=-10,head=-4,jaw=3,wind=-10,swing=12,hx=2)
HOLD=dict(u=60,f=98,w=-44,uR=68,fR=10,lean=-10,bob=13,dx=-14,head=-5,jaw=10,wind=-6,swing=5,k=1.02)
OPEN=dict(u=-52,f=-66,w=-118,uR=14,fR=-34,lean=-6,bob=16,dx=-6,head=-8,hy=7,jaw=12,swing=6,wind=5)
AIM=dict(fist=1,Rfront=1,uR=112,fR=172,gun=122,gz=1.8,gl=.8,muzzle=1,u=-52,f=-40,w=-34,lean=3,bob=8,head=3,jaw=6,k=1.05)
M={}
M['idle']=[(idle(i/8),i/8) for i in range(8)]
M['walk']=[(dict(idle(i/4),dx=8*s,lean=3*s,bob=b,head=-2*s,footL=(0,-13*l,-4*l),footR=(0,-13*r,4*r),wind=-6*s,swing=9*s),i/4) for i,(s,b,l,r) in enumerate(((1,1,1,0),(0,6,0,0),(-1,1,0,1),(0,6,0,0)))]
ROAR=dict(u=12,f=44,w=-22,uR=-16,fR=-30,lean=-3,bob=-5,head=-3,hy=-5,jaw=15,breath=.05,wind=8,hat=5,amp=11,k=1.05,swing=16)
M['roar']=[(dict(u=-48,f=-10,w=6,uR=52,fR=60,bob=14,hy=8,head=2,jaw=-4,wind=-6,k=1.0),0),(ROAR,.25),(dict(ROAR,hx=2,swing=-10,wind=12,k=1.06),.5),(dict(ROAR,hx=-2,swing=12,k=1.06,jaw=17),.75)]
M['wind']=[(lerp(I,WIND,.5),.1),(WIND,.25),(HOLD,.4),(dict(HOLD,w=-47,dx=-15,jaw=12,swing=1),.65)]
S1=dict(u=44,f=48,w=14,uR=40,fR=10,lean=0,bob=6,jaw=14,z=1.08,k=1.03,wind=10,swing=-10)
S2=dict(v=1,u=2,f=-8,w=78,z=1.24,uR=16,fR=-4,lean=5,bob=10,dx=8,jaw=14,k=1.08,wind=18,swing=-24,arc=(318,86,240),footL=(-6,6))
S3=dict(v=1,u=-62,f=-74,w=142,z=1.36,uR=4,fR=-20,lean=10,bob=18,dx=16,head=4,jaw=13,k=1.12,wind=24,swing=-30,arc=(40,150,265),footL=(-10,10))
S4=dict(S3,u=-78,f=-100,w=172,z=1.3,lean=11,bob=20,wind=16,swing=-14,jaw=8); S4.pop('arc')
M['slash']=[(S1,.1),(S2,.3),(S3,.5),(S4,.7)]
M['back']=[(dict(S4,u=-70,f=-84,w=140,z=1.18,k=1.07,lean=7,bob=15,swing=8,wind=4,jaw=4),.8),(dict(I,u=-50,f=-40,w=22,z=1.04,bob=8,lean=2,swing=14,k=1.03),.9)]
M['parry']=[(dict(u=36,f=62,w=-58,uR=10,fR=-24,lean=-9,bob=2,dx=-12,head=-12,hx=-4,jaw=13,hat=9,ha=-7,hatx=-3,wind=-20,swing=30,eye=1),.1),(dict(u=6,f=26,w=-104,uR=-16,fR=-50,lean=-14,bob=9,dx=-18,head=-10,jaw=14,hat=4,ha=-4,wind=-14,swing=38,footR=(4,-9,7)),.4),(lerp(dict(u=-24,f=-20,w=-124,uR=-2,fR=-48,lean=-10,bob=14,dx=-12,head=-9,jaw=12,swing=20),OPEN,.4),.7)]
M['open']=[(dict(OPEN,bob=16+b,breath=r,hy=7+b*.6,jaw=11-b*.6,uR=14+b,swing=6*q,w=-118+2*b),i/4) for i,(b,r,q) in enumerate(((0,.04,1),(3,.01,0),(5,-.01,-1),(2,.02,0)))]
# struck: from the left, from the right, deep in the belly
L=dict(v=1,u=-4,f=30,w=-36,uR=2,fR=-34,lean=13,bob=4,dx=18,head=17,hx=9,hy=-2,jaw=15,eye=1,hat=12,ha=10,hatx=5,wind=20,swing=-34,amp=9)
M['hurtR']=[(L,.0),(dict(L,u=-26,f=6,w=-50,uR=22,fR=-8,lean=15,bob=12,dx=21,head=12,hat=6,ha=6,wind=10,swing=-16,footL=(4,-10,-6)),.3),(dict(v=1,u=-44,f=-26,w=-26,uR=38,fR=24,lean=7,bob=13,dx=11,head=5,hy=4,jaw=9,eye=1,wind=-6,swing=14),.6)]
R=dict(u=-60,f=-34,w=-52,uR=6,fR=-40,lean=-13,bob=4,dx=-18,head=-17,hx=-9,hy=-2,jaw=15,eye=1,hat=12,ha=-10,hatx=-5,wind=-20,swing=34,amp=9)
M['hurtL']=[(R,.0),(dict(R,u=-54,f=-46,w=-66,uR=24,fR=-10,lean=-15,bob=12,dx=-21,head=-12,hat=6,ha=-6,wind=-10,swing=16,footR=(-4,-10,6)),.3),(dict(u=-46,f=-30,w=-34,uR=38,fR=22,lean=-7,bob=13,dx=-11,head=-5,hy=4,jaw=9,eye=1,wind=6,swing=-14),.6)]
G=dict(u=-62,f=-104,w=-150,uR=74,fR=112,lean=5,bob=30,head=7,hy=16,jaw=16,eye=1,hat=14,ha=5,wind=-22,swing=-20,amp=10,breath=-.03,puff=14)
M['gut']=[(G,.0),(dict(G,bob=38,hy=20,hat=5,ha=2,puff=4,swing=8,jaw=12,lean=7),.3),(dict(G,u=-54,f=-70,w=-96,uR=58,fR=70,bob=24,hy=11,hat=0,ha=0,puff=0,jaw=8,lean=3,swing=12),.6)]
M['draw']=[(dict(u=-46,f=-30,w=-24,uR=96,fR=150,bob=6,lean=-2,head=4,hy=2,jaw=2,fist=1,hR=0),.0),(dict(u=-48,f=-34,w=-28,uR=112,fR=196,bob=9,lean=-4,head=7,hy=4,jaw=3,fist=1,Rfront=1),.25),(dict(u=-50,f=-36,w=-30,uR=104,fR=150,bob=7,lean=0,head=5,jaw=5,fist=1,Rfront=1,gun=10,gz=1.0,gl=.95),.5),(lerp(dict(AIM,gun=64,gz=1.2,gl=.9,uR=104,fR=160),AIM,.35),.75)]
M['aim']=[(dict(AIM,jaw=6),.0),(dict(AIM,bob=10,fR=174,gun=124,jaw=8,hy=1,breath=.02),.5)]
M['fire']=[(dict(AIM,fire=62,jaw=14,k=1.07),.0),(dict(AIM,gun=86,uR=92,fR=132,gz=1.6,fire=44,lean=-6,bob=4,head=-5,jaw=14,hat=5,wind=-12,k=1.05),.3),(dict(AIM,gun=66,uR=84,fR=116,gz=1.4,lean=-7,bob=6,head=-4,jaw=10,wind=-6,muzzle=0),.6)]
DG=dict(fist=1,uR=24,fR=-38,u=-30,f=0,w=-40,lean=-11,bob=5,dx=-12,head=-13,jaw=15,eye=1,hat=9,ha=-7,wind=-18,k=1.02)
M['disarm']=[(dict(DG,loose=(150,-330,30)),.0),(dict(DG,uR=8,fR=-56,hat=4,loose=(214,-430,150)),.3),(dict(DG,uR=30,fR=-10,lean=-8,bob=12,hat=0,ha=0,eye=0,hx=6,head=4,loose=(262,-410,275)),.6),(dict(fist=1,uR=52,fR=34,u=-44,f=-22,w=-30,lean=-3,bob=16,dx=-5,head=-3,hy=5,jaw=9,wind=6),.8)]
F0=dict(eye=1,drop=1)
M['fall']=[(dict(L,k=1.0,hat=16,ha=14,uR=-30,fR=-60,jaw=17),.0),(dict(R,u=-10,f=20,w=-80,hat=8,jaw=16,uR=-20,fR=-50,bob=12),.2),(dict(F0,u=-66,f=-80,w=-104,uR=60,fR=74,lean=4,bob=46,head=6,hy=10,jaw=15,hat=10,ha=5,puff=16,wind=-10,hem=.5),.4),(dict(F0,u=-74,f=-92,w=-112,uR=78,fR=92,lean=6,bob=80,head=9,hy=16,jaw=12,puff=6,hem=.6,wind=10),.6),(dict(F0,u=-76,f=-94,w=-114,uR=82,fR=96,lean=11,bob=92,head=16,hy=26,jaw=8,hem=.62,hat=-2,ha=6,wind=4),.8)]
