"""what is drawn again on the man's upper body in all eight pictures: one tunic with an unbroken hem, the tip of the sword, the knob of the sword"""
from woman import N4,cells
C={'#':(6,1,2),'p':(121,72,128),'d':(78,45,90),'G':(224,179,117),'b':(148,93,51),'M':(174,177,189),'m':(136,138,153),'w':(225,231,238),'.':None}
C={k:v and v+(255,) for k,v in C.items()}
TUNIC=(42,63,'''#dddpppppGpppppGdd#
#dddpppppGpppppGdd#
#dddpppppGpppppGdd#
#dddpppppGppppppGd#
#dddpppppGppppppGd#
#dddpppppGpppppppG#
#dddpppppGpppppppG#
#GGGpppppGpppppppG#
##GGGGGGGGpppppppG#
...#######GGGGGGGG#
..........#########''')
TIP=(55,82,'''MMmmmwwww#
##MMmmwwww#
..##MMmmww#
....##MMM#.
......###..''')
def again(g,k):
    p=g.load();W,H=g.size;none=(0,0,0,0);hx=lambda q:'%02x%02x%02x'%q[:3]
    dark=lambda q:q[3] and max(q[:3])<30;brown=lambda q:hx(q) in('643625','945d33','371b17')
    metal=lambda q:q[3] and hx(q) in('888a99','aeb1bd','e1e7ee','ffffff','a16b90')
    gold=lambda q:q[3] and hx(q) in('e0b375','ead6a7','c48747','b48a77')
    if k==4:   # the tip had crumbled
        for x in range(56,68):
            for y in range(72,88):
                q=p[x,y]
                if (y<82 and metal(q) and sum(metal(p[x+i,y+j]) for i in(-1,0,1) for j in(-1,0,1))<4) or (y>81 and (metal(q) or dark(q))):p[x,y]=none
        for q,c in cells(TIP).items():p[q]=C[c]
    # hand, guard and blade are nearer than the tunic
    left={(x,y) for x in range(28,72) for y in range(56,H-1) if metal(p[x,y]) or gold(p[x,y])};near=set()
    while left:
        st=[left.pop()];c=list(st)
        while st:
            x,y=st.pop()
            for i,j in N4:
                n=(x+i,y+j)
                if n in left and metal(p[n])==metal(p[x,y]):left.remove(n);st.append(n);c.append(n)
        if len(c)<4 or (max(x for x,y in c)>48 and not (metal(p[c[0]]) and len(c)>20)) or (gold(p[c[0]]) and min(y for x,y in c)>67 and min(x for x,y in c)>42):continue
        near|=set(c)
    near|={(x,y) for x in range(38,52) for y in range(62,72) if p[x,y][3] and not dark(p[x,y]) and (x,y) not in near and sum((x+i,y+j) in near for i,j in N4)>=3}
    ring={(x+i,y+j) for x,y in near for i,j in N4}-near
    top={q:p[q] if q in near or dark(p[q]) else C['#'] for q in near|ring if q[0]>41 and q[1]>61 and p[q][3]}
    for y in range(63,69):   # the old tunic beside the shield
        s=next((x for x in range(61,70) if brown(p[x,y])),None)
        if s:
            for x in range(61,s-1):p[x,y]=none
            if s-1>60:p[s-1,y]=C['#']
    for y in range(63,76):
        for x in range(42,63):
            if (x,y) not in top and p[x,y][3] and not brown(p[x,y]) and not(dark(p[x,y]) and x>60 and y<69):p[x,y]=none
    for q,c in cells(TUNIC).items():p[q]=C[c]
    for q,c in top.items():p[q]=c
    if k==1:
        for x in range(25,30):
            for y in range(61,68):
                if brown(p[x,y]):p[x,y]=C['G' if x<28 else 'b']
def last(im,i):
    """by hand, on the finished picture: the corner of the hem, and burrs on the edge of the cape"""
    p=im.load();none=(0,0,0,0)
    for y in range(65,73):
        for x in range(42,49):
            q=p[x,y]
            if q[3] and q[0]>q[1]>q[2] and q[0]<140 and max(q[:3])>=30:p[x,y]=C['G']
    if i in(2,3):
        for y in range(66,72):
            if '%02x%02x%02x'%p[23,y][:3]=='371b17':p[22,y]=none;p[23,y]=C['#'];p[23,y-1]=none
    if i in(4,5):
        for y in range(77,84):
            if p[25,y][3] and min(p[25,y][:3])>150:p[25,y]=C['#'];p[26,y]=none
    if i in(14,15):
        for y in range(63,68):
            if all(p[x,y][3] and max(p[x,y][:3])<30 for x in(15,16,17)) and not p[14,y][3]:p[15,y]=p[16,y]=p[14,y+1]=none;p[15,y+1]=p[16,y+1]=C['#'];break
    for x in range(1,im.width-1):   # pin holes
        for y in range(1,im.height-1):
            if not p[x,y][3] and all(p[x+i,y+j][3] for i,j in N4):p[x,y]=C['#']
