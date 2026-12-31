import math
from king_moves import lerp as L0
D={'u':-14,'f':2,'w':0,'z':1,'uR':36,'fR':62,'k':1,'lf':1,'amp':5,'zR':1}
lerp=lambda A,B,u:L0(A,B,u,D)
def idle(t):
    s,c=math.sin(6.283*t),math.cos(6.283*t); s2=math.sin(6.283*t-.9)
    return dict(u=-14+3*s2,f=2+3*s2,w=-1+1.5*c,uR=36-4*s2,fR=62-6*s2,swing=6*c,breath=.035*s,bob=3-3*s,head=1.5*c,hy=-1.5*s,jaw=-7+3*s,wind=3*s,bw=2*c)
I=idle(0)
WIND=dict(u=50,f=82,w=-28,uR=14,fR=-30,lean=-7,bob=10,dx=-10,head=-4,jaw=-10,wind=-10,swing=-10)
HOLD=dict(u=60,f=94,w=-46,uR=6,fR=-44,lean=-11,bob=15,dx=-15,head=-6,jaw=6,wind=-6,swing=-4,k=1.02)
STUCK=dict(v=1,u=-74,f=-92,w=168,z=1.22,uR=30,fR=96,lean=12,bob=30,dx=14,head=6,hy=8,jaw=3,k=1.08,swing=6,footL=(-8,4))
M={}
M['idle']=[(idle(i/8),i/8) for i in range(8)]
M['walk']=[(dict(idle(i/4),dx=9*s,lean=3.5*s,bob=b,head=-2*s,footL=(0,-15*l,-5*l),footR=(0,-15*r,5*r),wind=-7*s,swing=10*s,w=2*s,uR=36-14*s,fR=62-16*s),i/4) for i,(s,b,l,r) in enumerate(((1,0,1,0),(0,8,0,0),(-1,0,0,1),(0,8,0,0)))]
ROAR=dict(u=6,f=24,w=-16,uR=-30,fR=-72,lean=-3,bob=-5,head=-3,hy=-6,jaw=11,breath=.06,wind=9,amp=9,k=1.05,swing=14,bw=4)
M['roar']=[(dict(u=-20,f=0,w=8,uR=58,fR=110,bob=16,hy=9,head=2,jaw=-15,wind=-6),0),(ROAR,.25),(dict(ROAR,hx=2,swing=-10,wind=13,k=1.06,fR=-66),.5),(dict(ROAR,hx=-2,swing=12,k=1.06,jaw=13),.75)]
M['wind']=[(lerp(I,WIND,.5),.1),(WIND,.25),(HOLD,.4),(dict(HOLD,w=-49,dx=-16,jaw=9,swing=1),.65)]
S1=dict(u=46,f=44,w=16,uR=0,fR=-30,lean=0,bob=6,jaw=10,z=1.08,k=1.03,wind=10,swing=-10)
S2=dict(v=1,u=6,f=-4,w=82,z=1.18,uR=-8,fR=-20,lean=6,bob=10,dx=8,jaw=10,k=1.07,wind=18,swing=-22,arc=(312,84,215),footL=(-6,6))
S3=dict(STUCK,w=150,u=-60,f=-72,z=1.28,uR=-14,fR=-10,jaw=11,wind=24,swing=-28,arc=(40,152,232),k=1.11)
M['slash']=[(S1,.1),(S2,.3),(S3,.5),(dict(STUCK,z=1.26,wind=14,swing=-12,k=1.1,uR=6,fR=30),.7)]
M['open']=[(dict(STUCK,bob=30+b,breath=r,hy=8+b*.6,jaw=3-b,w=168+q,uR=30+q*2,swing=6*q,lean=12+q*.8),i/4) for i,(b,r,q) in enumerate(((0,.04,1),(4,.01,2),(7,-.02,-1),(3,.02,-2)))]
M['back']=[(dict(STUCK,u=-52,f=-46,w=138,z=1.1,lean=0,bob=16,dx=0,head=-5,jaw=-14,k=1.05,uR=10,fR=-20),.8),(dict(u=22,f=52,w=14,uR=24,fR=20,bob=8,lean=-4,dx=-6,head=-3,jaw=-10,k=1.02,wind=-8,swing=-12),.9)]
H1=dict(v=1,u=-2,f=16,w=-20,uR=2,fR=-40,lean=13,bob=4,dx=18,head=17,hx=9,hy=-2,jaw=10,eye=1,wind=20,swing=-34,amp=9,bw=-10)
M['hurtR']=[(H1,.0),(dict(H1,u=-14,f=0,w=-26,uR=22,fR=-4,lean=15,bob=13,dx=21,head=12,wind=10,swing=-16,bw=8,footL=(4,-10,-6)),.3),(dict(v=1,u=-22,f=-8,w=-10,uR=34,fR=44,lean=7,bob=14,dx=11,head=5,hy=4,jaw=-12,eye=1,wind=-6,swing=14),.6)]
H2=dict(u=-24,f=-10,w=-24,uR=4,fR=-46,lean=-13,bob=4,dx=-18,head=-17,hx=-9,hy=-2,jaw=10,eye=1,wind=-20,swing=34,amp=9,bw=10)
M['hurtL']=[(H2,.0),(dict(H2,u=-26,f=-14,w=-30,uR=24,fR=-8,lean=-15,bob=13,dx=-21,head=-12,wind=-10,swing=16,bw=-8,footR=(-4,-10,6)),.3),(dict(u=-24,f=-10,w=-12,uR=34,fR=44,lean=-7,bob=14,dx=-11,head=-5,hy=4,jaw=-12,eye=1,wind=6,swing=-14),.6)]
G=dict(u=-34,f=-34,w=-20,uR=84,fR=150,Rfront=1,lean=5,bob=32,head=7,hy=17,jaw=12,eye=1,wind=-22,swing=-20,amp=10,breath=-.03,puff=14,bw=5)
M['gut']=[(G,.0),(dict(G,bob=42,hy=21,puff=4,swing=8,jaw=-6,lean=7),.3),(dict(G,u=-26,f=-18,w=-12,uR=70,fR=120,bob=24,hy=11,puff=0,jaw=-14,lean=3,swing=12),.6)]
# struck while the pick is stuck in the floor: he cannot get away
Q=dict(STUCK,eye=1); 
M['pinR']=[(dict(Q,head=24,hx=14,hy=-4,lean=21,dx=27,bob=20,jaw=12,uR=-26,fR=-62,wind=22,swing=-34,bw=-14,amp=9,w=177,footR=(8,-6,5)),0),(dict(Q,head=14,hx=7,hy=8,lean=16,dx=20,bob=34,jaw=8,uR=14,fR=40,swing=14,bw=8,wind=8),.4)]
M['pinL']=[(dict(Q,head=-20,hx=-14,hy=-6,lean=-2,dx=-9,bob=14,jaw=13,uR=-8,fR=-52,wind=-20,swing=34,bw=14,amp=9,w=156,u=-64,f=-80),0),(dict(Q,head=-8,hx=-6,hy=6,lean=6,dx=3,bob=30,jaw=8,uR=22,fR=60,swing=-14,bw=-8,wind=-8,w=163),.4)]
E2=dict(eye=1)
M['fall']=[(dict(H1,jaw=13,uR=-30,fR=-60),.0),(dict(H2,u=-20,f=10,w=-34,jaw=12,uR=-20,fR=-40,bob=12),.2),(dict(E2,u=-46,f=-50,w=-12,uR=70,fR=104,lean=3,bob=44,head=6,hy=10,jaw=11,puff=16,wind=-10,hem=.55),.4),(dict(E2,u=-50,f=-58,w=-26,uR=84,fR=100,lean=5,bob=74,head=9,hy=16,jaw=8,puff=6,hem=.68,wind=10),.6),(dict(E2,u=-54,f=-64,w=-40,uR=86,fR=98,lean=10,bob=84,head=16,hy=26,jaw=-8,hem=.7,wind=4),.8)]
