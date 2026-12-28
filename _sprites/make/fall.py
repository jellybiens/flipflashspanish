"""the jump that falls short: chest against the far edge of the hole, both arms on the ground behind it, hanging there dazed, and up again. And the hole,
which shows no inside. The first two pictures are in the air, and the scene moves them; from the hit on everything lies still in the picture, with the far edge of
the hole at RIM, so that the hands stay where they are on the ground. Run in _sprites: python3 make/fall.py"""
from PIL import Image,ImageDraw
import math,json
import attack as a,jump as j,hurt as u
W,H,S,FL=u.W,u.H,a.S,u.FL
RIM=136;TOP,LIP=114,127;HW=62        # the hole in the picture: its far edge, its first and last row, its width
# body, turn back in degrees, a point of the body and where it is (h: the hip, c: the chest); near and far foot (from the hip, or on the ground), turn; hand, far hand (from the
# shoulder in the air, else in the picture), sword; what is in the hole: b body, n near leg, f far leg; time
P=[(4,-10,'h',(120,91),(-12,17,46),(5,16,20),  (20,2),(19,-2), (.86,-.44),'',110),       # stretched out for the other side
 (4,-16,'h',(120,91),(-13,17,50),(-1,20,34),   (21,7),(20,2),(.95,-.2),'',110),       # too short
 (4, -4,'c',(134,122),None,None,               (143,116),(153,109),(.95,-.24),'b',70),   # the chest hits the edge
 (4,-15,'c',(133,125),None,None,               (143,119),(156,114),(1,.0),'b',110),
 (5,-13,'c',(133,126),None,None,               (144,121),(157,115),(1,.02),'b',210),     # hangs there, dazed
 (5,-12,'c',(133,126),None,None,               (144,121),(157,115),(1,.02),'b',210),
 (5,-11,'c',(133,125),None,None,               (144,121),(157,115),(1,.02),'b',210),
 (5,-12,'c',(133,126),None,None,               (144,121),(157,115),(1,.02),'b',210),
 (5,-9,'c',(134,122),None,None,               (144,121),(157,115),(1,.02),'b',150),     # looks up
 (5,-19,'c',(137,113),None,None,               (144,119),(157,114),(1,.02),'b',130),     # pulls
 (5,-34,'c',(143,104),(-10,16,40),(-6,20,30),  (146,118),(157,113),(1,.02),'bnf',130),   # on straight arms
 (5,-32,'h',(133,101),(-9,17,46),(148,0),      (148,117),(158,112),(1,.02),'bn',140),    # a foot on the ground
 (5,-18,'h',(142,100),(143,0),(156,0),         (150,113),(161,104),(.94,.17),'',120),
 (5, -5,'h',(148,95),(145,0),(158,0),          (142,92),None,(.84,.40),'',110)]
SHUT=range(2,8);STARS={4:0,5:1,6:2,7:3};MOVES=dict(fall=[0,1],hit=[2,3],hang=[4,5,6,7],climb=[8,9,10,11,12,13])
def edge(y):
    """from where to where the hole goes in row y"""
    if not TOP<=y<=LIP:return 1,0
    e=[9,5,3,2,1,0,0,0,0,1,2,4,7,12][y-TOP];return RIM-HW+e+[0,1,0,0,1,0,1,0,0,1,0,0,1,0][y-TOP],RIM-e+(y-TOP)//5-1
def hole():
    o=Image.new('RGBA',(HW+12,LIP-TOP+5),a.none);p=o.load();c=lambda v:a.h(v) if hasattr(a,'h') else j.h(v);X=RIM-HW-6
    for y in range(TOP,LIP+1):
        l,r=edge(y)
        for x in range(l,r+1):p[x-X,y-TOP+1]=c('3a2417') if not edge(y-1)[0]<=x<=edge(y-1)[1] else c('24150e') if not edge(y-2)[0]<=x<=edge(y-2)[1] else c('0d0705')
    inside={(x,y) for y in range(o.height) for x in range(o.width) if p[x,y][3]}
    for x,y in inside:        # the edge: worn at the back, a light lip in front
        for i,k in((1,0),(-1,0),(0,1),(0,-1)):
            q=(x+i,y+k)
            if q not in inside and 0<=q[0]<o.width and 0<=q[1]<o.height:p[q]=c('6e4528') if k<0 else c('f0cd8c') if k>0 else c('a87440')
    return o
def shield(at,deg,flat,whole=False):
    """the shield on the far hand, turned, and seen from the side as it lies down; whole: hers in its full width, without the arm"""
    b=a.SHIELD.getbbox();s=a.SHIELD.crop((b[2]-15 if a.WHO=='man' else b[0]+(2 if whole else 9),72 if a.WHO=='woman' else b[1],b[2],b[3]))
    if whole and a.WHO=='woman':
        p=s.load()
        for y,n in((0,7),(1,4),(2,3),*((y,1) for y in range(20,27))):
            for x in range(n):p[x,y]=a.none
    z=u.bigger(u.bigger(s)).rotate(deg,expand=True,resample=0);k=1/4
    w,h=round(z.width*k),round(z.height*k*flat);o=Image.new('RGBA',(W,H),a.none);p=o.load();q=z.load()
    for y in range(h):
        for x in range(w):
            v=q[int((x+.5)*z.width/w),int((y+.5)*z.height/h)]
            if v[3]:p[round(at[0]-w/2)+x,round(at[1]-h/2)+y]=v
    f={(x,y) for y in range(H) for x in range(W) if p[x,y][3]}
    for x,y in f:
        if any((x+i,y+k) not in f for i,k in a.N4):p[x,y]=a.C['#']
    return o
def cut(im,on):
    """only what is above the ground, or in the opening"""
    if on:
        p=im.load()
        for y in range(FL-3,H):
            l,r=edge(y)
            for x in range(W):
                if x>r or (x<l and y>=FL) or y>LIP:p[x,y]=a.none
def clean(im):
    """with room below, as the figure goes on to the last row"""
    o=Image.new('RGBA',(W,H+4),a.none);o.paste(im);a.H=H+4;a.clean(o);a.H=H;o=o.crop((0,0,W,H));p=o.load()
    def parts(ok,near):
        left={(x,y) for x in range(W) for y in range(H) if ok(p[x,y][3])}
        while left:
            st=[left.pop()];g=list(st)
            while st:
                x,y=st.pop()
                for i,k in near:
                    if (x+i,y+k) in left:left.remove((x+i,y+k));st.append((x+i,y+k));g.append((x+i,y+k))
            yield g
    # where the edge cuts through the figure: no scraps, no pin holes
    for g in sorted(parts(bool,a.N4+type(a.N4)(((1,1),(1,-1),(-1,1),(-1,-1)))),key=len)[:-1]:
        for q in g:p[q]=a.none
    for g in list(parts(lambda v:not v,a.N4)):
        if len(g)<6:
            for q in g:p[q]=a.C['#']
    return o
def picture(who,i,extra=True):
    a.use(who);k,deg,what,at,near,far,hd,fh,v,cutting,_=P[i];im=Image.new('RGBA',(W,H),a.none);t=math.radians(deg);air=i<2
    pt=(66,75) if what=='c' else (u.HX,u.HY);x,y=pt[0]-u.HX,pt[1]-u.HY;to=(at[0]-x*math.cos(t)-y*math.sin(t),at[1]+x*math.sin(t)-y*math.cos(t))
    B,front=u.torso(who,k,i in SHUT,fh is None);sh=u.place((a.SHOULDER,65.5),deg,to);fs=u.place((65 if who=='man' else 68,67),deg,to)
    if air:hd,fh=(sh[0]+hd[0],sh[1]+hd[1]),(fs[0]+fh[0],fs[1]+fh[1])
    b=u.turn(B,deg,to);cut(b,'b' in cutting);im.alpha_composite(b)
    for f,foot,tone in((1,far,j.TONE[who][1]),(0,near,j.TONE[who][0])):
        if foot is None:continue
        g=FL-(1 if f else 0);h=(to[0]+(6 if f else -5)*math.cos(t),to[1]-(6 if f else -5)*math.sin(t)*.5);L=Image.new('RGBA',(W,H),a.none)
        if len(foot)==2:j.leg(L,h,(foot[0],g-5.6),foot[1],tone,g)
        else:j.leg(L,h,(h[0]+foot[0],h[1]+foot[1]),foot[2],tone,H+9)
        cut(L,('f' if f else 'n') in cutting);im.alpha_composite(L)
    if fh is None:front.alpha_composite(a.SHIELD)
    f=u.turn(front,deg,to);cut(f,'b' in cutting)
    if fh:             # the far arm, with the shield
        flat=air and .95 or (.8 if i==2 else .5 if i<12 else .85);im.alpha_composite(shield((fh[0]+7,fh[1]+(0 if air or i in(2,12) else 1)),60 if air else 78 if i<12 else 40,flat))
        a.armour(im,fs,u.bent(fs,fh,3,True),fh,True);a.hand(im,fh)
    im.alpha_composite(f)
    if i in SHUT:u.eye(im,who,k,deg,to)
    a.sword(im,hd,v);a.armour(im,sh,u.bent(sh,hd,5,not air and i<12),hd,2<=i<9 or air);a.hand(im,hd);im=clean(im)
    if extra:
        if i in STARS:
            h=u.place((58,34),deg,to);u.stars(im,(h[0],h[1]-13),STARS[i])
        if i in(2,3):  # bits of earth fly from the edge
            p=im.load()
            for x,y in(((12,-16),(19,-13),(27,-10)) if i==2 else ((15,-24),(25,-19),(34,-13))):
                X,Y=RIM+x,FL+y
                for q in((0,0),(1,0),(0,1),(1,1)):
                    if not p[X+q[0],Y+q[1]][3]:p[X+q[0],Y+q[1]]=j.h('d9ae6a' if q[1]==0 else '8a5a34')
    return im
if __name__=='__main__':
    for who in('man','woman'):
        o=Image.new('RGBA',(W*len(P),H),a.none)
        for i in range(len(P)):o.paste(picture(who,i),(i*W,0))
        o.save(f'fall/{who}.png')
    o=hole();o.save('fall/hole.png')
    json.dump(dict(w=W,h=H,n=len(P),foot=FL+1,x=u.OX+6,ms=[p[-1] for p in P],moves=MOVES,rim=RIM,hole=dict(w=o.width,h=o.height,left=RIM-HW-6,top=TOP-1)),open('fall/meta.json','w'))
