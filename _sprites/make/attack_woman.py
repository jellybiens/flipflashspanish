"""the woman's own parts for the swipes: head, ponytail, scarf, tunic and shield from her walk, boots from her standing picture; the cape flies
as the man's does, in her colours. The movement itself is in attack.py and is the same for both."""
from PIL import Image
HEX={'#':'040102','D':'492e5f','P':'845a92','b':'653527','B':'875430','g':'eec963','c':'f0cda1','t':'bd8342','s':'9da5b3','S':'9da5b3','w':'d5e1ee','r':'bf392b','h':'c99a73','k':'7c8496','m':'66457a','q':'36234a'}
C={k:tuple(int(v[i:i+2],16) for i in(0,2,4))+(255,) for k,v in HEX.items()}
rgb=lambda v:tuple(int(v[i:i+2],16) for i in(0,2,4))+(255,)
NEAR={'b':rgb('70442a'),'B':C['B']};FAR={'b':rgb('543020'),'B':rgb('683e26')}
SLEEVE=(('P',.13),('c',.3),('P',.5),('c',.74),('P',.92),('c',1));CUFF=(('S',.2),('w',.52),('S',.8),('k',1));HAND=('h','c');SHOULDER=47.5
none=(0,0,0,0);W0,H=136,128
walk=Image.open('walk/woman.png').convert('RGBA');stand=Image.open('knights/woman.png').convert('RGBA')
def black(o):
    """one black for every outline"""
    o=o.copy();p=o.load()
    for y in range(o.height):
        for x in range(o.width):
            if p[x,y][3] and max(p[x,y][:3])<35:p[x,y]=C['#']
    return o
def step(i):
    o=Image.new('RGBA',(W0,H),none);o.paste(walk.crop((i*96,0,i*96+96,104)),(6,24))
    return black(o)
A,B9=step(1),step(9)
def shield():
    o=Image.new('RGBA',(W0,H),none);p=o.load();q=A.load();col=lambda x:x+22
    for y in range(64,99):
        a=col(47)
        if y>=94:a=next(x for x in range(col(50),col(60)) if q[x,y][3] and q[x,y][0]>q[x,y][2]+20)-1
        for x in range(a,col(70)):p[x,y]=q[x,y]
    return o
def way(pts):
    """x for every row, along the points (x, y)"""
    r={}
    for (a,b),(c,d) in zip(pts,pts[1:]):
        for y in range(b,d+1):r[y]=round(a+(c-a)*(y-b)/(d-b))
    return r
BACK=way([(52,63),(52,74),(50,77),(49,82)])                                     # the line of her back, down to the belt
PACK=way([(36,64),(36,66),(39,67),(39,70),(37,72),(36,75),(35,76),(35,79),(36,80),(36,83)])   # the right edge of the backpack
FOLD={4:way([(45,68),(44,75),(42,82),(39,86),(35,89),(32,91)]),5:way([(45,68),(44,74),(41,80),(38,85),(35,89),(32,93),(30,95)])}   # where the edge of the cape turns over
def behind(p,k):
    """between the backpack and her back: the turned edge of the cape, one fold, the inside of the cape, and the shade beside her"""
    b,f=C['#'],FOLD[k];line=lambda y:next((x for x in range(43,51) if p[x,y]==b),49)
    for y in range(64,97):
        e=BACK[y] if y in BACK else line(y);l=PACK.get(y,34 if k==4 or y<89 else f.get(y,30)-1)
        for x in range(l+1,e):
            if y>83 and not p[x,y][3] or y<69 and p[x,y] in(C['g'],C['t']):continue
            g=f.get(y,0 if y>80 else 45)
            if y>=84 and x<g and p[x,y] in(C['P'],C['g']):continue
            p[x,y]=C['m'] if x<g else C['D'] if x<e-3 else C['q']
        if y in PACK and p[l,y]!=C['g']:p[l,y]=b
        if y in BACK and y>72:p[e,y]=b
        if y in f:
            p[f[y],y]=b
            for x in range(f[y],f.get(y-1,f[y])):p[x,y]=b          # no gaps where it runs flat
    for y in range(90,103):
        for x in range(20,56):
            if y>96 and p[x,y]==b and p[x-1,y] not in(C['g'],C['P']) and all(p[x+i,y+j][3] for i in(-1,0,1) for j in(-1,0,1)) or p[x,y]==C['b'] and x<50:p[x,y]=C['D'] if p[x-1,y][3] else none
def body(man,k,MAN):
    """man: his upper body in his colours, for the cape"""
    o=Image.new('RGBA',(W0,H),none);p=o.load();m=man.load();key={v:n for n,v in MAN.items()}
    for y in range(58,108):
        for x in range(0,58 if y>=90 else 49):
            if m[x,y][3]:n=key.get(m[x,y],'#');p[x,y]=C[{'t':'P' if x<30 else 'D','c':'g' if x<34 else 'D','r':'b','w':'D','s':'D','S':'D'}.get(n,n)]
    brown=[C['b'],C['B'],rgb('301816'),rgb('4c281e')];q9=B9.load()
    for y in range(58,96):                      # his backpack out, hers in; a flying cape stays in front of it
        for x in range(26,49):
            if p[x,y] in brown and y<92:p[x,y]=C['D'] if x>39 or y>83 and x>33 else none
    for y in range(64,90):
        for x in range(27,40):
            if q9[x,y] not in brown and q9[x,y]!=C['#'] or x>37 and y>72:continue
            if y<81 or not p[x,y][3]:p[x,y]=q9[x,y]
    for y in range(68,92):                      # no sky between the pack and her back
        for x in range(34,50):
            if not p[x,y][3]:p[x,y]=C['D']
    for y in range(63,96):
        for x in range(44,56):p[x,y]=C['D'] if x>48 or p[x,y][3] and p[x,y] not in(C['b'],C['B'],C['#']) else p[x,y]
    for y in range(58,63):
        for x in range(40,56):p[x,y]=none
    head=(B9 if k==4 else A).load();q=A.load();col=lambda x:x+22
    for y in range(20,63):
        for x in range(W0):
            if head[x,y][3]:p[x,y]=head[x,y]
    for y in range(63,67):                      # end of the ponytail, by the shoulder
        for x in range(col(14),col(20)):
            if head[x,y][3] and head[x,y] not in(C['b'],C['B'],C['P'],C['S'],C['D']):p[x,y]=head[x,y]
    for y in range(63,97):                      # scarf, chest, belt, tunic, the far arm
        a=30 if y<82 else 26 if y<86 else 25
        for x in range(col(a),col(47 if y>=72 else 52)):
            if q[x,y][3]:p[x,y]=q[x,y]
    for x in range(col(24),col(47)):
        if q[x,96][3] and q[x,96]==C['#']:p[x,96]=C['#']
    for y in range(63,71):
        for x in range(col(28),col(34)):        # nothing of her shoulder guard: it is drawn with the arm
            if p[x,y] in(C['g'],C['S'],C['w']):p[x,y]=C['D']
    behind(p,k)
    return o
def boots():
    """near and far boot of the standing picture, one after the other"""
    r=[];p=stand.load()
    for a,b,dx in((13,28,3),(37,54,0)):
        d={}
        for y in range(81,95):
            row=[x for x in range(8+a,8+b) if p[x,y][3] and (max(p[x,y][:3])<35 or p[x,y][0]>p[x,y][2]+18)]
            br=[x for x in row if max(p[x,y][:3])>=35]
            if not br:
                for x in row:d[x+13+dx,y+27]=C['#']
                continue
            lo=br[0];hi=lo
            while hi+1 in br:hi+=1
            for x in range(lo,hi+1):d[x+13+dx,y+27]=min((C['b'],C['B'],rgb('4a261c')),key=lambda c:sum((c[i]-p[x,y][i])**2 for i in range(3)))
            for x in(lo-1,hi+1):d[x+13+dx,y+27]=C['#']
        r.append(d)
    return r
