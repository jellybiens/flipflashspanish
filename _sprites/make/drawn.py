"""clothes that are drawn anew in every picture, at the size of the game: nothing is cut out and turned but the head. The rig (hero_rig.py) says where the joints are;
here a shape between them gets clean edges, a line of one pixel and its own light and stuff (fur, leather, skin). The marks of the fur and the spots go with the body."""
from hero_rig import *
SKIN=('c08a63','d9ab7f','f0cda1','f7dcb8')
class Pen:
    def __init__(s,c,dim=1):s.c,s.dim=c,dim;s.Y,s.X=np.mgrid[0:c.h,0:c.w]
    def ink(s,ramp,far):
        k=(.9,.87,.86) if far and far!='back' else (1,1,1);return [tuple(int(v*j) for v,j in zip(hexa(q),k)) for q in ramp]
    def fill(s,m,lv,ramp,far=False,line=True):
        """the mask in the colours of the ramp by its levels 0-3; round it the line"""
        if not m.any():return m
        a=s.c.a
        if line:a[grow(m)&~m]=K+(255,)
        for i,q in enumerate(s.ink(ramp,far)):a[m&(lv==i)]=q+(255,)
        return m
    def light(s,l):return np.where(l<.14,0,np.where(l<.44,1,np.where(l<.95,2,3)))
    def shape(s,poly,ramp,stuff='',at=(0,0),far=False,line=True,within=None,flat=False):
        """a shape with the light on its front; stuff 'fur': tufts, whose pattern hangs on the point `at`"""
        m=inside(poly,s.c.w,s.c.h)
        if within is not None:m&=within
        if not m.any():return m
        ys=np.nonzero(m.any(1))[0];t,b=ys[0],ys[-1]+1;x0=np.where(m.any(1),m.argmax(1),0)[:,None];n=np.maximum(1,m.sum(1))[:,None]
        l=1.05-abs((s.X-x0+.5)/n-.6)*1.25-(s.Y-t+.5)/(b-t)*.42
        if flat:l=l*0+.7-(s.Y-t+.5)/(b-t)*.3
        if stuff=='fur':l=l+s.tufts(at)
        l=np.where(n<4,np.maximum(l,.55),l);return s.fill(m,s.light(l),ramp,far,line)
    def tufts(s,at):
        x,y=s.X-round(at[0]),s.Y-round(at[1]);k=(x+(y//3)*2)%4;return np.where((k==1)&(y%3!=2),.16,0)-np.where((k==3)&(y%3==2),.30,0)+.12
    def limb(s,a,b,ra,rb,ramp,stuff='',far=False,ends=(1,1)):
        """from a to b, so wide at the ends; round: the light comes from above and a little from the front"""
        dx,dy=b[0]-a[0],b[1]-a[1];d=math.hypot(dx,dy) or .1;ux,uy=dx/d,dy/d;px,py=s.X+.5-a[0],s.Y+.5-a[1];t=px*ux+py*uy;w=px*-uy+py*ux;u=np.clip(t/d,0,1);r=ra+(rb-ra)*u
        over=np.where(t<0,-t if ends[0] else 99*(t<-.5),np.where(t>d,t-d if ends[1] else 99*(t>d+.5),0));m=np.hypot(w,over)<=r
        q=w/r;lit=q*(-uy*.35+ux*-.94);l=.98-.62*q*q+.42*lit-.18*u
        if stuff=='fur':l=l+s.tufts(a)
        return s.fill(m,s.light(l),ramp,far)
    def dot(s,x,y,col,only=None):
        x,y=int(x),int(y)
        if 0<=x<s.c.w and 0<=y<s.c.h and (only is None or only[y,x]):s.c.a[y,x]=hexa(col)+(255,)
    def stamp(s,x,y,rows,cols,line=True,tilt=0,only=None):
        """a small drawing whose upper left corner is at x, y"""
        x,y=round(x),round(y);m=np.zeros((s.c.h,s.c.w),bool);P=[(x+i,y+j+round((i-len(row)/2)*tilt),q) for j,row in enumerate(rows) for i,q in enumerate(row) if q!='.'];P=[g for g in P if 0<=g[0]<s.c.w and 0<=g[1]<s.c.h]
        for a,b,_ in P:m[b,a]=True
        if line:s.c.a[grow(m)&~m]=K+(255,)
        for a,b,q in P:s.dot(a,b,cols[q],only)
    def across(s,a,b,r,u,col,mask):
        """a thin line across a limb: a seam, a strap"""
        dx,dy=b[0]-a[0],b[1]-a[1];d=math.hypot(dx,dy) or .1;ux,uy=dx/d,dy/d;x,y=a[0]+dx*u,a[1]+dy*u
        for i in range(-int(r*3),int(r*3)+1):s.dot(math.floor(x-uy*i/2),math.floor(y+ux*i/2),col,mask)
def between(a,b,u):return a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u
def ragged(a,b,n,deep,out,phase=0):
    """points of a torn edge from a to b; its tips look towards `out`"""
    p=[]
    for i in range(n):
        g=deep[(i+phase)%len(deep)];x,y=between(a,b,(i+.5)/n);p+=[between(a,b,i/n),(x+out[0]*g,y+out[1]*g)]
    return p+[b]
def knee(hip,ank,L=13.2):
    dx,dy=ank[0]-hip[0],ank[1]-hip[1];d=math.hypot(dx,dy) or .1
    if d>2*L-.05:k=(2*L-.05)/d;ank=(hip[0]+dx*k,hip[1]+dy*k);dx,dy=ank[0]-hip[0],ank[1]-hip[1];d=2*L-.05
    t=math.atan2(dy,dx);k=math.acos(min(1,d/(2*L)));m=between(hip,ank,.5);x,y=hip[0]+L*math.cos(t-k),hip[1]+L*math.sin(t-k);return (m[0]+(x-m[0])*.88,y),ank
def boot(pen,ank,turn,ramp,far,front=8.4,back=-4.8):
    """the foot in its shoe: flat on the ground when it is not turned"""
    P=[(-3.9,-4),(3.4,-4),(4,-.8),(7,.4),(front,2.2),(front,5.6),(back,5.6),(back,1)];return pen.shape([tuple(a+b for a,b in zip(ank,spin(x,y,turn))) for x,y in P],ramp,far=far)
