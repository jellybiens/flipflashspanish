"""the jump of the man and of the woman: bend, push off, rise, over the top, come down, land, up again. Bodies, arm and sword as in attack.py; the legs are
drawn here. The feet of picture 0 stand on the ground; in the air it is the scene that lifts the figure (`up` in meta.json, in units).
Run in _sprites: python3 make/jump.py"""
from PIL import Image,ImageDraw
import math,json
import attack as a
W,H,OX,S,N4=a.W,a.H,a.OX,a.S,a.N4;L1=L2=13.1
h=lambda v:tuple(int(v[i:i+2],16) for i in(0,2,4))+(255,)
# trousers and boots, near and far: shade, middle, light
TONE=dict(man=(((h('371b17'),h('4c281f'),h('6a3a28')),(h('4c281f'),h('854f2e'),h('9a6038'))),((h('2f1713'),h('412219'),h('4c281f')),(h('371b17'),h('5e3526'),h('77462a')))),
 woman=(((h('543020'),h('70442a'),h('875430')),(h('4a261c'),h('653527'),h('875430'))),((h('40231a'),h('543020'),h('683e26')),(h('381c16'),h('543020'),h('70442a')))))
# body picture, lean, dip; near and far foot: ankle from the hip (or on the ground), turn (heel up is more); hand from the shoulder, sword; time
G='ground'
P=[None,
 (5, 1, 3,(G,-1,0),(G,0,0),  (-8,22),(.80,.50), 50),
 (5, 2, 7,(G,-1,0),(G,0,0),  (-11,19),(.78,.48), 80),      # bent
 (5, 5,-2,(-10,21,34),(4,19,2), (-7,22),(.88,.30), 60),     # off the ground: the near foot pushes
 (5, 6,-2,(-11,17,42),(8,13,4), (-7,21),(.93,.14),130),     # rising, the front knee comes up
 (5, 6,-1,(-9,16,38),(10,14,-4),(-9,19),(.95,-.05),120),    # over the top
 (4, 5, 0,(-7,17,32),(10,17,-12),(-13,16),(.92,-.22),120),  # coming down, the cape stays behind
 (4, 4, 0,(-4,21,14),(7,22,-14),(-14,14),(.88,-.30),110),   # reaching for the ground
 (4, 3, 8,(G,0,0),(G,3,0),   (-8,21),(.80,.42), 80),        # landed
 (5, 2, 4,(G,0,0),(G,2,0),   (-8,22),(.84,.40), 70),
 (5, 1, 1,(G,-1,0),(G,1,0),  (-9,23),(.86,.36), 60)]
AIR=(3,7)      # pictures in the air
def rot(x,y,d):
    c,s=math.cos(math.radians(d)),math.sin(math.radians(d));return x*c-y*s,x*s+y*c
def leg(im,hip,ankle,turn,tone,floor):
    """thigh, shin and boot; the knee bends forward (limbs.py)"""
    import limbs
    old=im.copy();limbs.knight(im,hip,ankle,turn,tone,floor+1,a.WHO=='woman')
    if floor+1<im.height:im.paste(old.crop((0,floor+1,im.width,im.height)),(0,floor+1))
    p,q=im.load(),old.load()
    for x in range(im.width):
        if floor<im.height and p[x,floor]!=q[x,floor]:p[x,floor]=a.C['#']
def legs(who,i):
    def fn(lean,step,dip):
        im=Image.new('RGBA',(W,H),a.none);_,_,_,near,far,*_=P[i]
        for (f,x,y,t),tone in(((1,)+far if far[0]!=G else (1,)+far,TONE[who][1]),((0,)+near,TONE[who][0])):
            hip=((64.5 if f else 51.5)+OX+lean,90.5+dip);fl=a.FLOOR-(1 if f else 0)
            if x==G:ank=((67.5 if f else 46.5)+OX+y,fl-5.4);turn=t
            else:ank=(hip[0]+x,hip[1]+y);turn=t
            leg(im,hip,ank,turn,tone,fl)
        return im
    return fn
def cape(b):
    """without the piece of the cape between the legs: they are not where they were in the swipes"""
    b=b.copy();p=b.load()
    for y in range(97,H):
        for x in range(49,b.width):p[x,y]=a.none
    return b
def picture(who,i):
    a.use(who);a.BODY={k:cape(b) for k,b in a.BODY.items()}
    if P[i] is None:a.POSE=[None];return a.picture(0,False)
    k,lean,dip,_,_,hd,v,ms=P[i];a.POSE=[(k,lean,dip,0,(hd,v),None,ms)]*(i+1);a.AIM={};a.LEGS=legs(who,i)
    return a.picture(i,False)
if __name__=='__main__':
    for who in('man','woman'):
        o=Image.new('RGBA',(W*len(P),H),a.none)
        for i in range(len(P)):o.paste(picture(who,i),(i*W,0))
        o.save(f'jump/{who}.png')
    json.dump(dict(w=W,h=H,n=len(P),foot=a.FLOOR+1,x=22,ms=[0]+[p[-1] for p in P[1:]],moves=dict(jump=list(range(1,len(P)))),air=AIR,up=38),open('jump/meta.json','w'))
