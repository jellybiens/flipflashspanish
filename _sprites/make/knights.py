"""the two knights: what was changed by hand on the sprites from Retro Diffusion. Run in _sprites: python3 make/knights.py"""
from PIL import Image
H=lambda h:tuple(int(h[i:i+2],16) for i in(0,2,4))+(255,)
hx=lambda p:'%02x%02x%02x'%p[:3]
def recolour(a,box,m):
    for y in range(box[1],box[3]):
        for x in range(box[0],box[2]):
            k=hx(a.getpixel((x,y)))
            if a.getpixel((x,y))[3] and k in m:a.putpixel((x,y),H(m[k]))
def rows(a,start,x0,rs,pal):
    for i,r in enumerate(rs):
        for j,c in enumerate(r):
            if c==' ':continue
            a.putpixel((x0+j,start+i),(0,0,0,0) if c=='.' else H(pal[c]))
BL='030002'
# --- the man
m=Image.open('source/man-1.png').convert('RGBA')
roll={'8d4f8c':'955d31','76467e':'77482b','593565':'572f23','41244f':'371b17','a16b90':'955d31','875f4c':'77482b'}
recolour(m,(16,32,30,42),roll)
P={'#':BL,'b':'76467e','e':'593565','f':'41244f','g':'572f23','s':'371b17','n':'77482b','m':'955d31'}
rows(m,43,42,['bbeeeeeee','bbbbbbbbe','bbbbbbbbe','bbbbbbbbe','bbbbbbbbe','bbbbbbbbe','bbbbbbbbe','bbbbbbbee','bbbbbbbee','bbbbbbeee','bbbbeeeee'],P)
S=['bbbbbbbbee','bbbbbbbbee','bbbbbbbbee','bbbbbbbbee','bbbbbbbbbee','bbbbbbbbbee','bbbbbbbbbee','bbbbbbbbbee','bbbbbbbbbe','bbbbbbbbbe','bbbbbbbbe','bbbbbbbbe','bbbbbbbbe','bbbbbbbb','bbbbbbbb','bbbbbbee']
rows(m,49,59,S,P)
# legs: plain dark trousers down to the boots, x from 26
L={71:(33,'ssss'),72:(32,'gggggs'),73:(31,'gggggss'),74:(30,'ggnngggss'),75:(28,'sggnnngggss'),76:(28,'sggnnngggs'),77:(28,'sggnngggss'),78:(28,'sggnngggs'),79:(28,'sgggggss'),80:(27,'sggggggss'),81:(26,'ssgggggs'),82:(26,'sgggggs'),83:(25,'ssgggggs')}
for y,(x,r) in L.items():rows(m,y,x,[r],P)
rows(m,84,25,['#########'],P)
for y,x,r in[(71,53,'ggs'),(72,53,'ggs'),(73,54,'gs')]:rows(m,y,x,[r],P)
for y,r in[(79,'sgggg'),(80,'sggnggs'),(81,'sggnggs'),(82,'sggnggs'),(83,'sgggggs'),(84,'#######')]:rows(m,y,47,[r],P)
rows(m,79,51,['gs'],P)
recolour(m,(25,79,38,85),{k:'371b17' for k in('6f6877','888a99','aeb1bd','e1e7ee','573f49')})
rows(m,54,58,['b','b','b'],P)
# --- the woman
w=Image.open('source/woman-2.png').convert('RGBA')
recolour(w,(20,45,21,47),{'53346a':'603728','81578f':'7d4c2d','402855':'3c1d1a'});recolour(w,(11,37,20,48),{'95699f':'966234','81578f':'7d4c2d','53346a':'603728','402855':'3c1d1a','6f4a81':'7d4c2d','2a173c':'1f1011'});recolour(w,(20,40,23,45),{'81578f':'7d4c2d','53346a':'603728','402855':'3c1d1a'})
Q={'#':'030102','b':'81578f','f':'53346a','g':'402855','h':'603728','j':'7d4c2d','x':'3c1d1a'}
rows(w,45,41,['bbbbbbbbb','bbbbbbbbb','bbbbbbbbb','bbbbbbbbf','bbbbbbbff','bbbbbbfff','bbbbfffff','fffffffff','fffffffff'],Q)
rows(w,53,60,['bbbbbbfff','bbbbbbfff','bbbbbbfff','bbbbbbfff','bbbbbffff','bbbbbffff','bbbbbffff','bbbbbffff','bbbbbffff','bbbbbffff','bbbbbffff','bbbbfffff','bbbbffff','bbbbffff'],Q)
rows(w,68,60,['bb'],Q)
K={71:(27,'hjjjjjjjjj'),72:(27,'hjjjjjjjjjh'),73:(26,'hhjjjjjjjjhx'),74:(26,'hhjjjjjjjhh'),75:(26,'hhjjjjjjjhx'),76:(26,'hhjjjjjjhh'),77:(26,'hhjjjjjhhx'),78:(26,'hhhjjjjhh'),79:(26,'hhhhjhhhx')}
for y,(x,r) in K.items():rows(w,y,x,[r],Q)
# her second feather: the man's cream one in her colours, behind everything
f=Image.new('RGBA',w.size,(0,0,0,0));src=Image.open('source/man-1.png').convert('RGBA')
c={'ead6a7':'f0cda1','d3a67b':'d1ad9d','c48747':'c99a73','b48a77':'c99a73','e6b972':'f0cda1','6f6877':'c99a73'}
for y in range(12,29):
    for x in range(11,35):
        p=src.getpixel((x,y))
        if not p[3] or (y<14 and x>30) or (x>25 and y>=20) or (y<12):continue
        if hx(p) in('76467e','593565','8d4f8c','41244f','a16b90'):p=H(BL)
        elif hx(p) in c:p=H(c[hx(p)])
        X,Y=x-3,y+2
        if 0<=X<80:f.putpixel((X,Y),p)
f.alpha_composite(w);w=f
import cuff
cuff.stand(w)
m.save('knights/man.png');w.save('knights/woman.png')
