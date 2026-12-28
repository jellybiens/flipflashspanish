"""the last moves of both knights, in one sheet: block (shield up, a hit, slides back), parry (the shield throws it aside), cheer, and beaten (on the knees,
leaning on the sword). Bodies as in attack.py, turned as in hurt.py, legs as in jump.py. Run in _sprites: python3 make/last.py"""
from PIL import Image
import math,json
import attack as a,jump as j,hurt as u,fall as f
W,H,FL=u.W,u.H,u.FL;X=u.OX+u.HX         # X: the hip at rest
R=(-3,0),(10,0)                          # the feet at rest: from X, and turn; three numbers: from the hip, in the air
# body, turn back, hip (from X, height); near and far foot; hand from the shoulder, sword; far hand and middle of the shield (from X, row), its turn, how flat; eyes shut; time
A=[None,
 (5, -3, 0,28,*R,               (-9,20),(.55,.75),   (12,80),(17,84),0,1,      0, 60),    # 1 block: the shield comes up
 (5, -8, 0,25,(-13,0),(13,0),   (-13,13),(-.80,.50), (14,72),(20,74),-6,1,     0, 80),
 (5,-10, 0,23,(-13,0),(14,0),   (-13,13),(-.82,.46), (15,71),(21,73),-8,1,     0,280),    # 3, 4 behind it, waiting
 (5,-10, 0,22,(-13,0),(14,0),   (-13,14),(-.82,.48), (15,72),(21,74),-8,1,     0,280),
 (4,  4,-5,24,(-17,0),(10,-12), (-15,10),(-.90,.10), (7,72),(13,75),8,1,       1, 80),    # 5 hit
 (4, -4,-8,22,(-21,0),(5,0),    (-14,13),(-.86,.30), (7,73),(13,76),2,1,       1,120),
 (5, -9,-5,23,(-19,0),(8,0),    (-13,14),(-.80,.50), (10,72),(16,75),-6,1,     0,140),
 (5, -3, 0,28,*R,               (-9,20),(.55,.75),   (12,80),(17,85),0,1,      0, 90),    # 8 down again
 (5,  4,-2,25,(-12,0),(10,0),   (-13,13),(-.80,.50), (9,82),(13,84),10,1,      0,110),    # 9 parry: draws back
 (5,-12, 3,24,(-12,0),(17,0),   (-14,12),(-.86,.40), (24,74),(30,73),-14,1,    0, 60),    # 10 out and up: it bounces off
 (4,-10, 4,25,(-11,20),(17,0),  (-15,10),(-.90,.25), (24,62),(29,57),-32,1,    0,120),
 (4, -6, 2,26,(-10,0),(14,0),   (-13,15),(-.70,.60), (20,68),(26,68),-16,1,    0,100),
 (5, -2, 0,29,*R,               (-9,20),(.55,.75),   (12,80),(17,84),0,1,      0, 90),
 (5, -6, 0,23,*R,               (-6,20),(.80,.35),   (12,84),(17,90),0,1,      0, 90),    # 14 cheer: bends
 (5,  0, 0,30,(-6,20,20),(6,20,14),(-1,-18),(.25,-.96),(16,70),(21,70),-10,1,  0, 70),    # 15 jumps, the sword goes up
 (4,  3, 0,31,(-10,16,34),(9,16,4),(-3,-24),(.10,-1), (18,62),(23,60),-16,1,   1,150),
 (4,  3, 0,31,(-8,18,24),(9,18,-4),(-3,-24),(-.08,-1),(18,64),(23,62),-14,1,   1,130),
 (5, -4, 0,23,(-4,0),(11,0),    (-1,-19),(.10,-1),   (14,76),(19,80),-4,1,     0, 90),    # 18 lands
 (5,  2, 0,29,(-4,0),(11,0),    (-3,-24),(-.04,-1),  (16,68),(21,68),-10,1,    1,150),    # 19, 20 sword up and down in the air
 (5,  0, 0,27,(-4,0),(11,0),    (-6,-14),(.12,-1),   (15,72),(20,73),-6,1,     1,130),
 (5,  0, 0,29,*R,               (-7,20),(.80,.35),   (12,80),(17,86),0,1,      0,100),    # 21 down
 (4, 10,-3,28,(-5,0),(9,-10),   (-13,10),(-.70,.60), (12,82),(17,86),14,1,     1,110),    # 22 beaten: a last blow
 (5, -8, 1,25,(-8,0),(12,0),    (-3,21),(.62,.72),   (15,88),(20,94),4,1,      1,150),    # sways
 (5,  3,-1,25,(-8,0),(10,0),    (0,21),(.50,.80),    (13,90),(19,100),14,1,    1,150),
 (5,-10, 0,20,(-9,14),(13,0),   (13,17),(.30,.88),   (17,96),(28,108),50,.85,  1,130),    # the knees give way
 (5,-16, 0,17,(-12,13,78),(14,0),(20,10),(.12,.88),  (21,92),(38,117),78,.55,  1,140),    # 26 one knee on the ground, the point of the sword too
 (5,-28, 0,16.5,(-12,12.4,78),(14,0),(19,14),(.07,.80),(22,93),(39,118),80,.5, 1,150),    # leans on it
 (5,-25, 0,17,(-12,13,78),(14,0),(20,11),(.07,.84),  (22,90),(39,118),80,.5,   1,420),    # 28, 29 out of breath, again and again
 (5,-28, 0,16.5,(-12,12.4,78),(14,0),(19,14),(.07,.80),(22,93),(39,118),80,.5, 1,420)]
MOVES=dict(raise_=[1,2],hold=[3,4],hit=[5,6,7],lower=[8],parry=[9,10,11,12,13],hop=[14,15,16,17,18],wave=[19,20],sheathe=[21],beaten=[22,23,24,25,26,27],breath=[28,29])
SPARK={5:(20,74),6:(20,75),10:(38,71)}
def spark(im,at,late):
    p=im.load();w,y,o=(255,250,225,255),(255,214,90,255),(226,122,34,255)
    for n in range(7):
        t=math.radians(-100+n*33)
        for r in(range(5,10) if late else range(0,7)):
            q=int(X+at[0]+r*math.cos(t)),int(at[1]+r*math.sin(t))
            if 0<=q[0]<W and 0<=q[1]<H:p[q]=o if r==(9 if late else 6) else y if r>2 else w
def picture(who,i,extra=True):
    a.use(who);im=Image.new('RGBA',(W,H),a.none)
    if A[i] is None:im.paste(a.REST,(u.OX,0));a.clean(im);return im
    im=figure(who,A[i],i>=26)
    if extra and i in SPARK:spark(im,SPARK[i],i==6)
    return im
def figure(who,pose,last=False,body=None):
    """last: both hands on the sword, the shield on the ground. body: another body and what is in front of the legs, with the chest towards us"""
    im=Image.new('RGBA',(W,H),a.none);k,deg,hx,up,near,far,hd,v,fh,sc,turn,flat,closed,_=pose;to=(X+hx,FL-up);t=math.radians(deg);B,front=body or u.torso(who,k,closed,False)
    im.alpha_composite(u.turn(B,deg,to))
    for fa,foot,tone in((1,far,j.TONE[who][1]),(0,near,j.TONE[who][0])):
        g=FL-(1 if fa else 0);h=(to[0]+(6 if fa else -5)*math.cos(t),to[1]-(6 if fa else -5)*math.sin(t)*.5)
        if len(foot)==2:j.leg(im,h,(X+foot[0],g-f_low(foot[1])),foot[1],tone,g)
        else:j.leg(im,h,(h[0]+foot[0],min(h[1]+foot[1],g-f_low(foot[2]))),foot[2],tone,g)
    fs=u.place((68.8,66.6) if body else (65 if who=='man' else 68,67),deg,to);fh=(X+fh[0],fh[1]);sc=(X+sc[0],sc[1])
    if last:im.alpha_composite(f.shield(sc,turn,flat,True))
    if body:a.armour(im,fs,(fs[0]+4,(fs[1]+fh[1])/2+1),fh);a.hand(im,fh)       # the far shoulder is behind the chest, its plate only just shows
    elif not last:a.armour(im,fs,u.bent(fs,fh,3),fh,True);a.hand(im,fh)
    im.alpha_composite(u.turn(front,deg,to))
    if not last:im.alpha_composite(f.shield(sc,turn,flat,True))
    if closed:u.eye(im,who,k,deg,to)
    sh=u.place((46.5 if body else a.SHOULDER,66 if body else 65.5),deg,to);h=(sh[0]+hd[0],sh[1]+hd[1])
    if h[1]+v[1]*37>FL:v=(v[0],(FL-h[1])/37)
    if last:a.armour(im,fs,u.bent(fs,(h[0]+3,h[1]+1),3),(h[0]+3,h[1]+1),True)
    a.sword(im,h,v);a.armour(im,sh,u.bent(sh,h),h,hd[1]<5);a.hand(im,h);p=im.load()
    for y in range(FL+1,H):
        for x in range(W):p[x,y]=a.none
    a.clean(im);return im
def f_low(t):return max(5.6,u.low(t)) if t else 5.6
if __name__=='__main__':
    for who in('man','woman'):
        o=Image.new('RGBA',(W*len(A),H),a.none)
        for i in range(len(A)):o.paste(picture(who,i),(i*W,0))
        o.save(f'last/{who}.png')
    m={k.strip('_'):v for k,v in MOVES.items()}
    json.dump(dict(w=W,h=H,n=len(A),foot=FL+1,x=u.OX+6,ms=[0]+[p[-1] for p in A[1:]],moves=m,air=[15,17],up=9),open('last/meta.json','w'))
