"""The hero and the heroine in pirate clothes, standing: python3 _sprites/make/pirate_heroes.py
Retro Diffusion changed the clothes of our own knights (source/pirates/knights.png, same size and pose) and gave her the hair
(source/pirates/hair-0.png to hair-3.png). Everything else is put right here: colours, skin, sleeves, sword, shirt, pistol."""
from PIL import Image
import os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','')
INK=(9,3,4);NV=[(26,24,50),(38,42,86),(62,72,134)];SK=[(178,112,82),(222,160,118),(246,200,156)];CR=[(150,120,104),(205,182,152),(243,228,196)]
GO=[(150,92,34),(214,154,52),(250,210,104)];BR=[(56,32,28),(84,50,38),(118,72,48)];HA=[(150,92,40),(214,160,70),(248,212,120),(255,238,176)];ST=[(92,98,116),(160,168,184),(226,232,240)]
def cut(x0,x1):
    """one of the two, without the white around"""
    a=Image.open(R+'source/pirates/knights.png').convert('RGBA');px=a.load();todo=[(0,0)];seen=set(todo)
    while todo:
        x,y=todo.pop()
        if px[x,y][3] and min(px[x,y][:3])<=235:continue
        px[x,y]=(0,0,0,0)
        for q in((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
            if 0<=q[0]<a.width and 0<=q[1]<a.height and q not in seen:seen.add(q);todo.append(q)
    a=a.crop((x0,0,x1,a.height));return {(x,y):a.getpixel((x,y))[:3] for x in range(a.width) for y in range(a.height) if a.getpixel((x,y))[3]>128}
man,wom=cut(8,104),cut(104,192)
white=(255,255,255)
def ink(c):return max(c)<14
# white left over in the gaps between things
def gaps(p,l):
    for q in l:
        for y in range(q[1],q[3]+1):
            for x in range(q[0],q[2]+1):
                if p.get((x,y))==white:p[x,y]=INK
gaps(man,[(29,39,34,45),(25,21,28,23)]);gaps(wom,[(29,39,34,45),(30,57,32,61),(34,62,36,64),(23,88,25,91)])
# his arm: hers, one to the right
for y in range(43,71):
    for x in range(20,37 if 45<y<63 else 35 if y<=45 else 31):
        c=wom.get((x-1,y))
        if y<46 and x<34:continue
        if c:man[x,y]=c
        else:man.pop((x,y),None)
sword={}
poly=[(34,74),(41,74),(69,87),(70,91),(54,92),(34,81)]
def inside(x,y):
    h=False
    for (ax,ay),(bx,by) in zip(poly,poly[1:]+poly[:1]):
        if (ay>y)!=(by>y) and x<(bx-ax)*(y-ay)/(by-ay)+ax:h=not h
    return h
for (x,y),c in man.items():
    blade=inside(x,y) and (c in((255,255,255),(181,161,146),(169,124,110),(234,213,179)))
    guard=19<=x<=36 and 70<=y<=81
    if blade or guard and not(x<25 and y>75 and not(c==(233,192,107) and x>=24) ):sword[x,y]=c
for (x,y),c in list(sword.items()):   # an outline for the blade
    if x>=35:
        for d in((1,0),(-1,0),(0,1),(0,-1)):
            q=(x+d[0],y+d[1])
            if q not in sword and q[0]>35:sword[q]=INK
def colours(p,w):
    """from the few colours of the edit to those of the game"""
    out={}
    for (x,y),c in p.items():
        if ink(c):out[x,y]=INK;continue
        legs=76<=y<=90 and 26+(w and 0)<=x<=50-w and c in((58,30,50),(74,46,95))
        t={(58,30,50):NV[1],(74,46,95):NV[2],(116,72,110):NV[2],(137,90,105):GO[0],(233,192,107):GO[2],(169,124,110):GO[0],(234,213,179):CR[2],(181,161,146):CR[1],
           (87,48,37):BR[1],(129,77,70):BR[2],(107,52,61):BR[1],(136,3,24):(132,18,32),(168,6,28):(178,30,40),(211,0,31):(222,52,48)}.get(c,c)
        if legs:t=BR[0] if c==(58,30,50) else BR[1]
        if legs and (x*3+y)%17<4 and y<88 and c==(58,30,50) and x%14 in(4,5,6):t=BR[1]
        if y>=15 and y<=24 and 45-w<=x<=53-w and c not in((58,30,50),(74,46,95)):t=CR[2] if c!=(169,124,110) and c!=(137,90,105) else NV[1]   # skull
        out[x,y]=t
    return out
M,W=colours(man,0),colours(wom,1);SW=colours(sword,0)
for (x,y),c in sword.items():
    if x>=35 and c!=INK:
        t=ST[2] if c==white else ST[1];SW[x,y]=t;M[x,y]=t
# faces
for (x,y),c in man.items():
    if 31<=y<=44 and 36<=x<=54:
        t={(129,77,70):SK[2],(107,52,61):SK[1],(169,124,110):SK[1],(116,72,110):SK[1]}.get(c)
        if t:M[x,y]=t
        if c==(58,30,50) and x>=43 and x<=53:M[x,y]=BR[0]
        if c==(87,48,37) and y>36:M[x,y]=SK[0]
for (x,y),c in wom.items():
    if 29<=y<=44 and 34<=x<=56:
        t={(234,213,179):SK[2],(169,124,110):SK[1],(181,161,146):SK[1],(129,77,70):SK[0],(107,52,61):SK[1],(233,192,107):HA[2],(116,72,110):SK[1],(137,90,105):HA[1],(74,46,95):(54,110,196)}.get(c)
        if t:W[x,y]=t
        if 40<x<44 and y==31:W[x,y]=HA[1]
for y in range(27,34):
    for x in range(36,57):
        if wom.get((x,y)) in((129,77,70),(169,124,110)) and y<31:W[x,y]=HA[1]
# under the belt: the coat and trousers instead of the white
for p,w,src in((M,0,man),(W,1,wom)):
    for y in range(69,80):
        for x in range(36-w,51-w):
            if p.get((x,y)) in(CR[2],CR[1],GO[0],GO[2]):p[x,y]=BR[0] if x>45-w else NV[1]
for p,w in((M,0),(W,1)):
    for (x,y),c in list(p.items()):
        if y>=88 and 24<x<64-w*0 and c in NV and not(x>58 and y<96):p[x,y]=BR[0] if c==NV[1] else BR[1]
        if 41-w<=x<=50-w and 50<=y<=62 and c in(GO[0],GO[2],GO[1],BR[1],BR[2],CR[0]):p[x,y]=CR[1] if (x+y)%5 else CR[0]
        if 41-w<=x<=50-w and 50<=y<=62 and c==CR[1] and x<46:p[x,y]=CR[2]
for (x,y),c in list(M.items()):
    if 29<=y<=43 and 30<=x<=42 and c in NV:M[x,y]=BR[0]
for i in range(4):   # the lace of the shirt
    for p,w in((M,0),(W,1)):
        for x in(45-w,47-w):
            if p.get((x,54+2*i)) in CR:p[x,54+2*i]=BR[2]
# the pistol in the belt
PI='''
.kkk.......
kGgBkk.....
kgBBbSkk...
.kbbbsSSkk.
..kkbSssSk.
....kksSk..
......kk...'''.strip('\n').split('\n')
pal={'k':INK,'s':ST[1],'S':ST[2],'b':BR[1],'B':(150,92,54),'g':GO[1],'G':GO[2]}
def pistol(p,x0,y0):
    for j,l in enumerate(PI):
        for i,ch in enumerate(l):
            if ch in pal:p[x0+i,y0+j]=pal[ch]
pistol(M,33,59);pistol(W,32,59)
for q,c in SW.items():M[q]=c
for (x,y),c in SW.items():W[x-1,y]=c
for p,w in((M,0),(W,1)):
    for y in range(69,77):
        for x in range(33,46):
            if p.get((x-w,y)) in ST and (y<75 or x>40):p[x-w,y]=NV[0]
# her hair
BARE=dict(W)
def save(p,n):
    a=Image.new('RGBA',(88,104))
    for (x,y),c in p.items():
        if 0<=x<88 and 0<=y<104:a.putpixel((x,y),c+(255,))
    a.save(R+'drafts/pirates/'+n+'.png')
os.makedirs(R+'drafts/pirates/hair',exist_ok=True)
save(M,'man')
for N in(3,2,1,0):   # four ways to wear her hair; shown to the owner, who chose none of them
    W=dict(BARE)
    h=Image.open(R+'source/pirates/hair-'+str(N)+'.png').convert('RGBA')
    def gold(c):r,g,b,a=c;return a>128 and r>120 and g>70 and r-b>55 and g-b>25
    hair={(x,y) for x in range(37) for y in range(27,66) if gold(h.getpixel((x,y)))}
    todo=[min(hair,key=lambda q:abs(q[0]-22)+abs(q[1]-42))];keep=set(todo)   # only what hangs together
    while todo:
        x,y=todo.pop()
        for a in(-1,0,1):
            for b in(-1,0,1):
                if (x+a,y+b) in hair-keep:keep.add((x+a,y+b));todo.append((x+a,y+b))
    for x in range(72):
        for y in range(24,68):
            p=h.getpixel((x,y))
            if (x,y) in keep:W[x,y+2]=min(HA,key=lambda k:sum((k[i]-p[i])**2 for i in range(3)))
            elif p[3]>128 and x<34 and sum(p[:3])<120 and any((x+a,y+b) in keep for a in(-1,0,1) for b in(-1,0,1)):W[x,y+2]=INK
    for (x,y),c in SW.items():W[x-1,y]=c
    save(W,'hair/'+str(N))
# the one that was chosen: the ponytail she has as a knight, tied with the red of her bandana
W=dict(BARE)
for y,x0,x1 in zip(range(33,56),(27,25,24,23,22,22,21,21,20,20,20,20,20,20,20,20,20,21,21,21,22,22,23),(33,34,34,33,32,32,31,31,30,30,29,29,28,28,28,27,27,27,26,26,25,25,24)):
    for x in range(x0,x1+1):
        k=(x-x0)/max(1,x1-x0);W[x,y]=HA[3] if .15<k<.42 and y<50 else HA[0] if k>.8 or (k>.55 and y%7<3 and y>37) else HA[1] if k>.62 else HA[2]
    for x in(x0-1,x1+1):
        if x<x0 or (x,y) not in BARE or y<44:W[x,y]=INK
for x in range(23,25):W[x,56]=INK
for x in range(26,34):W[x,32]=INK if (x,32) not in BARE else BARE[x,32]
for y in range(33,38):
    for x in(32,33,34):W[x,y]=(168,6,28) if x<34 else (136,3,24)
save(W,'woman')
# that wasn't hers: now her own hair and face as a knight, pixel for pixel, under the pirate hat
K=Image.open(R+'knights/woman.png').convert('RGBA');W=dict(BARE);DY=9
def kind(c):
    r,g,b=c
    if r+g+b<100:return 'line'
    if b>r and b>g+15 and r>60 and r-g>15:return 'purple'
    if r>110 and g<75:return 'scarf'
    if abs(r-g)<22 and abs(g-b)<30 and r>90:return 'metal'
    return 'own'
for q in list(W):                                       # the loose ends of the bandana
    if q[0]<37 and 31<=q[1]<=42 and (W[q][0]>90 and W[q][1]<60 or sum(W[q])<100):del W[q]
for y in range(31,45):
    for x in range(30,59):
        if (x,y) in W and sum(W[x,y])>100 and not (W[x,y][0]>120 and W[x,y][1]<60) and kind(W[x,y])!='purple':del W[x,y]
for y in range(21,37):                                  # face, fringe, and the hair combed back to the nape
    for x in range(30,58):
        p=K.getpixel((x,y))
        if p[3]<129 or y+DY<31:continue
        k=kind(p[:3])
        if k=='own' or k=='line':
            r,g,b=p[:3];W[x,y+DY]=(248,201,157) if (r>225 and 190<g<215 and b>145) else p[:3]
T={}                                                    # the ponytail, a little up and to the right, so that it grows out of the back of her head
for y in range(27,37):
    for x in range(20,33):
        p=K.getpixel((x,y));r,g,b=p[:3]
        if p[3]>128 and (kind(p[:3])=='line' or r-b>70) and not(y>=34 and x<21):T[x,y+DY]=p[:3]
for x in range(23,30):T[x,44]=(240,203,95) if x<27 else (192,134,62)
for y,x0,x1 in((45,22,30),(46,22,29),(47,23,28),(48,23,27),(49,24,26)):   # its end, which the shoulder plate hid
    for x in range(x0,x1+1):T[x,y]=(240,203,95) if x<x0+(x1-x0)*.55 else (192,134,62)
    T[x0-1,y]=T[x1+1,y]=INK
for x in(24,25,26):T[x,50]=INK
for q in list(W):
    if q[0]<=29 and 31<=q[1]<=44:del W[q]                # nothing of the old hair or the bandana's ends
for (x,y),c in T.items():
    q=(x+5,y-3)                                         # behind her head, her coat and the hat; only the dark of her neck makes room
    if y-3>=30 and c!=INK and sum(c)>110 and (q not in W or 39<=q[1]<=44 and q[0]<=34 and sum(W[q])<100):W[q]=c
for q in((30,35),(30,36),(30,37),(30,38),(30,39),(31,40),(32,41),(33,42)):W[q]=INK       # the line between her head and the ponytail
for (x,y),c in list(W.items()):
    if x<34 and 30<=y<=48 and c[0]>150 and c[0]-c[2]>70:
        for q in((x-1,y),(x+1,y),(x,y-1),(x,y+1)):W.setdefault(q,INK)
for x in range(31,40):
    for y in range(40,46):
        if y>40 or x==31:W.setdefault((x,y),INK)
save(W,'woman')
