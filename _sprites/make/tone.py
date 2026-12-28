"""the man has the skin of the woman, and darker hair. In his pictures skin has the colours of the gold trim and hair those of the pack and the boots, so they are told
apart by their shape: skin is a patch, trim is thin; the face is the patch by the red scarf, which is hidden in a few, and hair is the brown that touches it. pack.py does this with every picture"""
h=lambda s:tuple(int(s[i:i+2],16) for i in(0,2,4))
SKIN={'e6b972':'f0cda1','e0b375':'f0cda1','e0b275':'f0cda1','d3a67b':'dcb488','c48747':'c99a73','bd885c':'c99a73','b48a77':'b98a78'}
SKIN={h(k):h(v) for k,v in SKIN.items()}
DARK=.6
def is_skin(p):return p[3] and min(SKIN,key=lambda s:sum(abs(a-b) for a,b in zip(s,p))) and min(sum(abs(a-b) for a,b in zip(s,p)) for s in SKIN)<16
def is_brown(p):
    r,g,b=p[:3];return p[3] and r>g>=b and 45<r<175 and r-b>18 and r<g*2.3
def is_red(p):return p[3] and p[0]>105 and p[0]>p[1]*2.4 and p[0]>p[2]*2
def grow(seed,ok,most=9999):
    seen=set(seed);edge=list(seen)
    for _ in range(most):
        new=[]
        for x,y in edge:
            for q in((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
                if q not in seen and q in ok:seen.add(q);new.append(q)
        if not new:break
        edge=new
    return seen
def tone(im):
    """im: one picture of the man, changed in place"""
    p=im.load();W,H=im.size;all_=[(x,y) for y in range(H) for x in range(W) if p[x,y][3]]
    skin={q for q in all_ if is_skin(p[q])};brown={q for q in all_ if is_brown(p[q])}-skin;red=[q for q in all_ if is_red(p[q])]
    core={(x+i,y+j) for x,y in skin if all((x+i,y+j) in skin for i in range(3) for j in range(3)) for i in range(3) for j in range(3)}
    parts=[];left=set(core)
    while left:
        c=grow([next(iter(left))],core);left-=c;parts.append(c)
    parts=[c for c in parts if len(c)>=9]
    if not parts:return im
    mid=lambda c:(sum(x for x,_ in c)/len(c),sum(y for _,y in c)/len(c))
    near=lambda c,n:{(x+i,y+j) for x,y in c for i in range(-n,n+1) for j in range(-n,n+1)}
    if len(red)>7:
        cx=sum(x for x,_ in red)/len(red);cy=sum(y for _,y in red)/len(red)
        face=min((c for c in parts if len(c)>=14),key=lambda c:(mid(c)[0]-cx)**2+(mid(c)[1]-cy)**2-len(c)*2,default=None)
    else:face=min((c for c in parts if len(near(c,4)&brown)>=25),key=lambda c:mid(c)[1],default=None)   # an arm before the scarf: the highest one with hair round it
    if not face:return im
    fx,fy=mid(face)
    face_all={q for q in grow(face,skin,4) if abs(q[0]-fx)<=11 and abs(q[1]-fy)<=10}
    hair={q for q in grow(near(face_all,2)&brown,brown) if (q[0]-fx)**2+(q[1]-fy)**2<=17**2}
    hands=set()
    for c in parts:
        if c is not face and len(c)>=16:hands|=grow(c,skin,1)
    for q in face_all|hands:
        c=p[q];s=min(SKIN,key=lambda s:sum(abs(a-b) for a,b in zip(s,c)));p[q]=SKIN[s]+(255,)
    for q in hair:p[q]=tuple(int(v*DARK) for v in p[q][:3])+(255,)
    return im
