"""three small moves of both knights: the dash over the spikes, the look back at what comes from behind, and the walk behind the raised shield. Figures as in
last.py. Run in _sprites: python3 make/more.py"""
from PIL import Image
import math,json
import attack as a,jump as j,hurt as u,last as l
W,H,FL,X,R=l.W,l.H,l.FL,l.X,l.R;N=12;ON=.62;FRONT,BACK=11,-12
A=[None,
 (5,-12, 1,21,(-9,8),(13,0),              (-9,18),(.80,.30),  (13,80),(18,84),0,1,     0, 60),    # 1 dash: down
 (5,-26, 3,22,(-15,34),(9,15,-6),         (-12,15),(-.80,.45),(23,86),(28,89),-14,1,   0, 60),    # off
 (4,-34, 5,22,(-21,13,62),(15,13,-14),    (-15,8),(-.92,.24), (27,91),(32,94),-22,1,   0,100),    # long and low
 (4,-35, 5,22,(-22,12,68),(17,12,-18),    (-15,7),(-.93,.20), (27,91),(32,94),-22,1,   0,110),
 (4,-26, 4,22,(-18,15,48),(16,0),         (-14,12),(-.88,.36),(25,89),(30,92),-14,1,   0, 80),
 (5,  6,-1,22,(-6,0),(15,-10),            (-11,17),(.60,.62), (13,82),(18,86),6,1,     0, 90),    # 6 brakes
 (5, -2, 0,28,*R,                         (-9,20),(.60,.72),  (12,80),(17,85),0,1,     0, 90),
 (5, -3, 0,28,*R,                         (-9,20),(.60,.72),  (12,80),(17,85),0,1,     0, 90),    # 8 look back: hears something
 (5,  0,-1,27,(-6,0),(11,0),              (-10,19),(.50,.78), (18,82),(23,87),-4,1,    1, 90),
 (5,  7,-1,28,(-8,0),(12,0),              (-13,16),(-.45,.80),(20,76),(25,80),-10,1,   0,170),    # 10, 11 a start: what is that!
 (5,  5,-1,27,(-8,0),(12,0),              (-12,18),(-.35,.86),(20,79),(25,83),-7,1,    0,340),
 (5, -5, 1,25,(-6,0),(12,0),              (-10,19),(.55,.70), (17,82),(22,86),-2,1,    1, 90)]    # and off
def twist(who,closed,back):
    """the chest turned towards us while the hips still point forward; back: the head looks behind"""
    b=j.cape(a.BODY[5])
    if closed:u.shut(b,who,5)
    head=u.look_back(b,who) if back else b;n=62 if who=='woman' else 61;o=Image.new('RGBA',(a.W0,H),a.none)
    o.paste(b.crop((0,80,a.W0,H)),(0,80));o.alpha_composite(b.crop((12,n,45,80)),(23,n))     # hips and cape stay; the pack is behind the back now
    big=Image.new('RGBA',(W,H),a.none);S=a.S
    def chest(D,c):
        P=lambda *q:[(x*S,y*S) for x,y in q]
        D.polygon(P((44.5,65),(50,62.5),(64,62.5),(68.6,65),(68.8,72),(68.4,79.6),(48.6,79.6),(46,72)),fill=c('P'))
        D.polygon(P((64.5,63),(68.6,65),(68.8,72),(68.4,79.6),(63,79.6),(65.5,74)),fill=c('D'));D.polygon(P((48.6,77.8),(68.4,77.8),(68.4,79.6),(48.6,79.6)),fill=c('D'))
    def straps(D,c):
        for x0,x1 in((51,52.5),(64,63.3)):
            for w,col,e in((3.2,'b',0),(1.5,'B',-.5)):D.line([((x0+e)*S,63*S),((x1+e)*S,78.5*S)],fill=c(col),width=int(w*S))
    def scarf(D,c):
        x=0 if back else 4
        D.polygon([(X*S,Y*S) for X,Y in((48+x,n-1),(63+x,n-1),(64.5+x,64.5),(58+x,68.4),(53+x,68),(47+x,64.5))],fill=c('r'))
        D.line([(q*S) for q in(49+x,63.6,56+x,66,63+x,63.4)],fill=c('b'),width=int(1.2*S))
    for f in(chest,straps,scarf):a.draw(big,f)
    o.alpha_composite(big.crop((0,0,a.W0,H)));h=Image.new('RGBA',(a.W0,H),a.none);h.paste(head.crop((0,0,a.W0,n)),(0,0));o.alpha_composite(h)
    front=Image.new('RGBA',(a.W0,H),a.none);front.paste(o.crop((44,0,a.W0,97)),(44,0));return o,front
def foot(p):
    """from X, how high, turn; the foot stays where it is on the ground while the world goes by"""
    p%=1
    if p<=ON:
        u=p/ON;return FRONT+(BACK-FRONT)*u,0,-8*(1-u/.15) if u<.15 else 26*((u-.7)/.3) if u>.7 else 0
    u=(p-ON)/(1-ON);e=u*u*(3-2*u);return BACK+(FRONT-BACK)*e,7*math.sin(math.pi*u),26*(1-u)-8*u+16*math.sin(math.pi*u)*(1-u)
for n in range(N):
    t=n/N;up=22.6+.9*math.cos(4*math.pi*(t-ON/2));leg=[]
    for q in(t,t+.5):x,y,turn=foot(q);leg.append((x,y,turn))
    s=math.sin(2*math.pi*t);A.append((5,-10,0,up,*leg,(-13,13+s),(-.82,.46+.05*s),(15,72-round(up-22.6)),(21,74-round(up-22.6)),-8,1,0,75))
FIRST=13;MOVES=dict(dash=[1,2,3,4,5,6,7],look=[8,9,10,11,12],march=list(range(FIRST,FIRST+N)))
STEP=(FRONT-BACK)/ON/N*68/94
WIND={2:18,3:46,4:52,5:26}
def picture(who,i,extra=True):
    a.use(who)
    if A[i] is None:im=Image.new('RGBA',(W,H),a.none);im.paste(a.REST,(l.u.OX,0));a.clean(im);return im
    v=list(A[i])
    if i>=FIRST:        # the feet of the walk: from X and above the ground, to what figure() asks for
        t=math.radians(v[1])
        for f,q in enumerate((4,5)):
            x,y,turn=v[q];h=(v[2]+(6 if f else -5)*math.cos(t),FL-v[3]-(6 if f else -5)*math.sin(t)*.5);v[q]=(x-h[0],FL-(1 if f else 0)-l.f_low(turn)-y-h[1],turn)
    im=l.figure(who,tuple(v),body=twist(who,v[12],i in(10,11)) if i in(9,10,11,12) else None)
    if extra and i in WIND:   # the wind behind the dash, in the blue of the game
        p=im.load();o=im.copy().load()
        for y,b,g in((58,.75,0),(66,1,6),(75,.6,0),(83,.9,8),(92,.7,2),(101,1,5),(109,.55,0)):
            x0=next((x for x in range(W) if any(o[x,Y][3] for Y in range(y-1,y+3))),X)-3-g
            for x in range(max(0,int(x0-WIND[i]*b)),x0):p[x,y]=(226,240,255,255) if x>x0-WIND[i]*b*.5 else (120,180,255,255)
    if extra and i in(10,11):  # !
        p=im.load();cx,top=X-3,(4 if i==10 else 7);C={'w':(255,255,255,255),'r':(207,52,44,255),'d':(157,42,34,255),'#':a.C['#']}
        for y,row in enumerate(('..####..','.#rrrr#.','#rrrrdd#','#rrrrdd#','#rrrrdd#','#rrrrdd#','.#rrrd#.','.#rrdd#.','..#rd#..','..#rd#..','...##...','..####..','.#rrdd#.','.#rrdd#.','..####..')):
            for x,c in enumerate(row):
                if c!='.':p[cx+x,top+y]=C[c]
    return im
if __name__=='__main__':
    for who in('man','woman'):
        o=Image.new('RGBA',(W*len(A),H),a.none)
        for i in range(len(A)):o.paste(picture(who,i),(i*W,0))
        o.save(f'more/{who}.png')
    json.dump(dict(w=W,h=H,n=len(A),foot=FL+1,x=l.u.OX+6,ms=[0]+[p[-1] for p in A[1:]],moves=MOVES,step=(FRONT-BACK)/ON/N*68/94),open('more/meta.json','w'))
