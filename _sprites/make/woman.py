"""what is drawn again on the woman's upper body in all eight pictures: one whole backpack behind the arm, one tunic with an unbroken hem"""
import math
C={'#':(4,1,2),'p':(132,90,146),'d':(73,46,95),'c':(240,205,161),'b':(135,84,48),'n':(101,53,39),'G':(238,201,99),'o':(189,131,66),'k':(48,24,22),'s':(201,154,115),'w':(213,225,238)}
C={k:v+(255,) for k,v in C.items()}
PACK=(21,39,'''..##############
..#bbbbbbbbbbbnn
.#bbbbbbbbbbbbnn
.#bkkbbbbbbbbnnn
#bkbbkbbbbbbbnnn
#bkbbkbbbbbbnnnn
#bkbknbbbbbbnnnn
#bkbknbbbbbnnnnn
#bnkbkbbbbbnnnnn
.#bkkbbbbbnnnnn#
..#bbbbnnnnnnn#.
..#############.
..#nnnnnnnnnn#..
.#nnnnnnnnnnn#..
.#nnnnnnnnnnn#..
.#bbbbknnnnnn#..
#bbbbbknnnnnn#..
#bbbbknnnnnnn#..
#bbbbknnnnnnn#..
#kkbbknnnnnnn#..
#bbkknnnnnnnn#..
#bbbnnnnnnnnn#..
#bbbnnnnnnnnn#..
#bbbbnnnnnnnn#..
#bbbbnnnnnnn#...
.#bbbnnnnnn#....
..##########....''')
TUNIC=(39,62,'''..#dddddddpppGp######Gd#
.#ddddddddpppGpppppppGp#
.#dddddddppppGppppppppG#
.#dddddddppppGppppppppG#
#ddddddddppppGppppppppG#
#ddddddddppppGppppppppG#
#GGGdddddppppGppppppppG#
.##GGGGGGppppGppppppppG#
...######GGGGGGGGGppppG#
.........#########GGGGG#
..................#####.''')
N4=((1,0),(-1,0),(0,1),(0,-1))
def cells(t,dx=0):
    x0,y0,s=t;return {(x0+x+dx,y0+y):c for y,r in enumerate(s.split('\n')) for x,c in enumerate(r) if c!='.'}
def again(g,k):
    p=g.load();W,H=g.size;hx=lambda q:'%02x%02x%02x'%q[:3]
    dark=lambda q:q[3] and max(q[:3])<30
    brown=lambda q:hx(q) in('875430','653527','301816')
    metal=lambda q:hx(q) in('9da5b3','d5e1ee','ffffff')
    d=lambda q:hx(q)=='492e5f'
    # the parts that are nearer than the backpack and the tunic: sleeve, hand, sword, shoulder plate, hair
    left={(x,y) for x in range(4,W-1) for y in range(28,H-1) if p[x,y][3] and not dark(p[x,y]) and not brown(p[x,y]) and not d(p[x,y])};near=set()
    while left:
        st=[left.pop()];c=list(st)
        while st:
            x,y=st.pop()
            for i,j in N4:
                n=(x+i,y+j)
                if n in left and (y<62 or metal(p[n])==metal(p[x,y])):left.remove(n);st.append(n);c.append(n)
        col=[hx(p[q]) for q in c];num=lambda *h:sum(col.count(i) for i in h);xs=[q[0] for q in c]
        skin,gold,grey,purple=num('f0cda1','c99a73'),num('eec963','bd8342'),num('9da5b3','d5e1ee','ffffff'),num('845a92')
        if len(c)<6 or purple>.8*len(c) or (max(xs)>50 and grey<20):continue
        if min(xs)<26 and purple>.4*len(c) and max(q[1] for q in c)>72:continue   # the end of the cape
        if len(c)<14 and max(xs)<31 and gold and 52<min(q[1] for q in c)<66 and not skin>gold+3:continue   # the old pommel
        near|=set(c)
        if grey>20:
            for q in c:
                if hx(p[q])=='ffffff':p[q]=C['w']
        elif skin+purple>gold:   # flecks of gold and grey on the sleeve and the hand
            for q in c:
                if hx(p[q]) in('eec963','9da5b3','d5e1ee','729bcb'):p[q]=C['c']
    near|={(x,y) for x in range(18,45) for y in range(52,72) if brown(p[x,y]) and sum((x+i,y+j) in near for i,j in N4)>=2}
    ring={(x+i,y+j) for x,y in near for i,j in N4}-near
    keep=near|ring;top={q:p[q] if q in near or dark(p[q]) else C['#'] for q in keep if q[1]>=40 or q[0]<30 and q[1]>36}
    # the backpack
    pack=cells(PACK)
    for x in range(16,37):
        for y in range(38,67):
            q=(x,y)
            if q in keep:continue
            if q in pack:
                if x<31 or not p[q][3] or (x<34 and (brown(p[q]) and y>46 or y>49)):p[q]=C[pack[q]]
            elif x<34 and (brown(p[q]) or dark(p[q]) or hx(p[q]) in('eec963','bd8342','c99a73')) and not any(p[x+i,y+j][3] and (d(p[x+i,y+j]) or hx(p[x+i,y+j])=='845a92') for i,j in N4):p[q]=(0,0,0,0)
    for x in range(31,W-1):   # nearly black red reads as dirt: it becomes line, but for the hole of the buckle
        for y in range(44,76):
            if hx(p[x,y])=='301816' and not 53<x<60:p[x,y]=C['#']
    if k==6:
        for x in range(60,65):
            for y in range(63,75):
                if not dark(p[x,y]) and (x,y) not in keep:p[x,y]=C['d']
    # the tunic, which swings a little with the step
    for x in range(37,64):
        for y in range(62,75):
            q=p[x,y]
            if (x,y) not in keep and q[3] and (x<62 or hx(q) in('845a92','eec963','c99a73','f0cda1','bd8342')):p[x,y]=C['d']
    s=round(.8*math.cos(2*math.pi*((k-3)%8)/8))
    for (x,y),c in cells(TUNIC).items():
        q=(x+(s if y>65 else 0),y)
        p[q]=C[c]
    for q,c in top.items():
        if q not in near and pack.get(q) is None and p[q][3]==0 and not dark(c):continue
        p[q]=c
    # the line at the back of the tunic, up to the belt
    for x in range(38,44):
        for y in range(58,62):
            if (x,y) not in keep and dark(p[x,y]):p[x,y]=C['d']
    for q in((42,58),(42,59),(42,60),(41,61)):
        if q not in keep and not brown(p[q]):p[q]=C['#']
    # small faults: specks in the scarf, grey dots beside the shield and the hair
    for x in range(40,53):
        for y in range(34,46):
            q=(x,y);c=hx(p[q])
            if p[q][3] and (c in('301816','875430') or c=='bf392b' and not any(hx(p[x+i,y+j])=='bf392b' for i,j in N4)) and any(hx(p[x+i,y+j])=='653527' for i,j in N4):p[q]=C['n']
    for x in range(58,64):
        for y in [*range(34,40),*range(60,72)]:
            if metal(p[x,y]) and sum(metal(p[x+i,y+j]) for i,j in N4)<2 and (x,y) not in keep:p[x,y]=C['#' if y<45 else 'd']
    # the edge of the cape: smooth, with its line inside
    for q in [(x,y) for x in range(1,31) for y in range(66,H-1) if p[x,y][3] and not dark(p[x,y]) and any(not p[x+i,y+j][3] for i,j in N4)]:p[q]=C['#']
def dead(im,shade=C['d'],top=1):
    """solid black patches get the colour of what lies there in the shade: hair by the head, cape further down"""
    p=im.load();W,H=im.size;dark=lambda q:q[3] and max(q[:3])<30;n=0
    core={(x,y) for x in range(1,W-1) for y in range(top,90) if all(dark(p[x+i,y+j]) for i in(-1,0,1) for j in(-1,0,1))}
    while core:
        st=[core.pop()];c=list(st)
        while st:
            x,y=st.pop()
            for i,j in N4:
                if (x+i,y+j) in core:core.remove((x+i,y+j));st.append((x+i,y+j));c.append((x+i,y+j))
        if len(c)>1:
            for q in c:p[q]=C['n'] if q[1]<42 else shade;n+=1
    return n
def lone(im):
    """single pixels of another colour, and one or two coloured ones shut in by black"""
    p=im.load();W,H=im.size;n=0;dark=lambda q:q[3] and max(q[:3])<30
    for y in range(34,H-1):
        for x in range(1,W-1):
            v=[p[x+i,y+j] for i,j in N4]
            if p[x,y][3] and v[0][3] and all(a==v[0] for a in v) and p[x,y]!=v[0] and min(p[x,y][:3])<200 and not(dark(p[x,y]) and any(dark(p[x+i,y+j]) for i in(-1,1) for j in(-1,1))):p[x,y]=v[0];n+=1
    left={(x,y) for x in range(1,W-1) for y in range(34,H-1) if p[x,y][3] and not dark(p[x,y])}
    while left:
        st=[left.pop()];c=list(st)
        while st:
            x,y=st.pop()
            for i,j in N4:
                if (x+i,y+j) in left:left.remove((x+i,y+j));st.append((x+i,y+j));c.append((x+i,y+j))
        if len(c)<3:
            for q in c:p[q]=C['#'];n+=1
    return n
