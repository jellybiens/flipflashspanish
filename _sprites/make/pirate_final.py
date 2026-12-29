"""The chosen pirate figures with the owner's changes (_sprite-picker/choices.md), all put together by hand from the versions
in _sprite-picker/img, without Retro Diffusion: python3 _sprites/make/pirate_final.py. Writes drafts/pirates/chosen/*.png."""
from PIL import Image
import colorsys,os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','')
OUT=R+'drafts/pirates/chosen/';os.makedirs(OUT,exist_ok=True)
INK=(0,0,0)
def get(n):
    a=Image.open(R+'../_sprite-picker/img/'+n+'.png').convert('RGBA');return {(x,y):a.getpixel((x,y))[:3] for x in range(a.width) for y in range(a.height) if a.getpixel((x,y))[3]>128}
def put(n,p):
    x0,y0=min(x for x,_ in p)-1,min(y for _,y in p)-1;a=Image.new('RGBA',(max(x for x,_ in p)-x0+2,max(y for _,y in p)-y0+2))
    for (x,y),c in p.items():a.putpixel((x-x0,y-y0),tuple(c)+(255,))
    a.save(OUT+n+'.png');return a
shift=lambda p,dx,dy:{(x+dx,y+dy):c for (x,y),c in p.items()}
hsv=lambda c:colorsys.rgb_to_hsv(*(v/255 for v in c))
rgb=lambda h,s,v:tuple(round(255*min(1,max(0,q))) for q in colorsys.hsv_to_rgb(h%1,min(1,max(0,s)),min(1,max(0,v))))
dark=lambda c:sum(c)<70
red=lambda c:(lambda h,s,v:(h<.06 or h>.93) and s>.3 and v>.2)(*hsv(c))
def outline(p,where=lambda x,y:True):
    """a dark line around, where there is none yet"""
    for (x,y),c in list(p.items()):
        if dark(c):continue
        for q in((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
            if q not in p and where(*q):p[q]=INK
def crumbs(p,least=30):
    """away with what no longer hangs together with the figure"""
    left=set(p)
    while left:
        todo=[left.pop()];part=set(todo)
        while todo:
            x,y=todo.pop()
            for a in(-1,0,1):
                for b in(-1,0,1):
                    q=(x+a,y+b)
                    if q in left:left.remove(q);part.add(q);todo.append(q)
        if len(part)<least:
            for q in part:del p[q]

# ---- small goby: five colours
g=get('goby-A');put('goby',g)
def dye(p,h,s,v,which=red):return {q:(rgb(h,hsv(c)[1]*s,hsv(c)[2]*v) if which(c) else c) for q,c in p.items()}
for n,h,s,v in(('orange',.085,1.1,1),('purple',.78,.72,.86),('blue',.57,.95,.92),('green',.24,.85,.82)):put('goby-'+n,dye(g,h,s,v))

# ---- tall corsair: legs and feet, those of version B
c,b=get('corsair-A'),get('corsair-B')
c={q:v for q,v in c.items() if q[1]<112 or (q[1]==112 and dark(v)) or (q[1]==113 and q[0]>=57 and dark(v))}
feet=lambda x0,x1:{q:v for q,v in b.items() if x0<=q[0]<=x1 and 99<=q[1] and not(q[0]>=52 and q[1]<106)}
for f,dx,dy,top in((feet(18,33),14,17,112),(feet(43,54),13,18,113)):
    f=shift(f,dx,dy);y0=min(y for _,y in f)
    row={x:f[x,y] for x,y in f if y==y0+1}
    for y in range(top,y0+1):
        for x,v in row.items():c.setdefault((x,y),v)
    for q,v in f.items():c.setdefault(q,v)
for y in(112,113,114):
    for x in range(58,67):c.setdefault((x,y),INK)
put('corsair',c)

# ---- hammerhead: the anchor of version B, and a fist around it
a,b=get('hammerhead-A'),get('hammerhead-B')
a={(x,y):v for (x,y),v in a.items() if not(y>=49 and x<41 and not(y>=91 and x>=35)) }
arm={(x,y):v for (x,y),v in b.items() if y>=36 and (x<=38 if y>=89 else x<=42 if y>=83 else x<=45 if y>=72 else x<=44 if y>=59 else x<=35) and not(y>=99 and x>=33)}
a.update(shift(arm,-3,2));outline(a,lambda x,y:x<50);put('hammerhead-old',a)
def eye(p,cx,cy,rx,ry,px,py,rim=(214,178,92),white=(250,232,150)):
    for y in range(int(cy-ry)-2,int(cy+ry)+3):
        for x in range(int(cx-rx)-2,int(cx+rx)+3):
            d=((x-cx)/rx)**2+((y-cy)/ry)**2;e=((x-cx)/(rx+1.1))**2+((y-cy)/(ry+1.1))**2
            if d<=1:p[x,y]=white if ((x-cx+1)/rx)**2+((y-cy+1)/ry)**2<=.95 else rim
            elif e<=1 and (x,y) in p:p[x,y]=INK
    for x in range(px-1,px+2):
        for y in range(py-1,py+3):p[x,y]=INK
    p[px-1,py-1]=(255,255,255)
a={(x+3,y):v for (x,y),v in a.items()}   # the two eyes where a hammerhead has them: at both ends of the hammer
B0=dict(a)
eye(a,20,20,3.6,5.6,18,20);eye(a,65,17,6,6.6,63,17)
for (x0,y0,x1,y1) in((15,14,24,16),(57,13,72,9)):   # brows
    for i in range(x1-x0+1):
        y=round(y0+(y1-y0)*i/(x1-x0))
        for d in(0,1):
            if (x0+i,y+d) in a:a[x0+i,y+d]=(14,20,52)
        for u in range(y-4,y):
            if (x0+i,u) in a and hsv(a[x0+i,u])[0]<.2 and hsv(a[x0+i,u])[2]>.6:a[x0+i,u]=(30,47,110)
put('hammerhead-bulging',a)   # turned down: too large and silly. Small, narrow, sinister ones instead
a=dict(B0);PAL={'K':(4,6,20),'Y':(255,226,96),'O':(222,132,40),'P':(60,6,10)}
for x0,y0,rows in((60,14,('......KKK','...KKKYYK','KKKYYPYYK','KOYYYPYOK','.KOOYPOK.','..KKKKK..')),(15,17,('KKK...','KYYKK.','KYPYYK','KOPYOK','.KKKK.'))):
    for j,l in enumerate(rows):
        for i,k in enumerate(l):
            if k!='.':a[x0+i,y0+j]=PAL[k]
put('hammerhead-side',a)
a=dict(B0)   # both on the front of the hammer
for x0,y0,rows in((48,15,('.....KKK','...KKYYK','.KKYYPYK','KOYYYPYK','.KOOYPK.','..KKKK..')),(15,17,('KKK...','KYYKK.','KYPYYK','KOPYOK','.KKKK.'))):
    for j,l in enumerate(rows):
        for i,k in enumerate(l):
            if k!='.':a[x0+i,y0+j]=PAL[k]
put('hammerhead',a)
put('hammerhead-clumsy',get('hammerhead-D'))

# ---- lantern fish: other colours; lantern, torch, teeth and trousers stay
l=get('lantern-A');put('lantern',l)
v_bright=lambda c:hsv(c)[2]>.85
eye=lambda q:(q[0]-48)**2+(q[1]-22)**2<=14
skin=lambda q,c:(lambda h,s,v:.08<h<.24 and s>.3 and .12<v<.92)(*hsv(c)) and not(q[0]<24 and 14<q[1]<44) and not(q[0]<24 and v_bright(c)) and not eye(q)
def coat(f):return {q:(f(*hsv(c)) if skin(q,c) else c) for q,c in l.items()}
put('lantern-purple',coat(lambda h,s,v:rgb(.80-.05*v,s*.75,v*1.02)))
put('lantern-blue',coat(lambda h,s,v:rgb(.56,s*.95,v*1.02)))
put('lantern-rust',coat(lambda h,s,v:rgb(.035+.04*v,s*1.25,v*1.12)))
p=coat(lambda h,s,v:rgb(.50,s*1.15,v*1.05))   # teal, with an orange stalk and orange spots
for (x,y),v in l.items():
    if skin((x,y),v) and (y<22 and x<34 or any((x-a)**2+(y-b)**2<=k for a,b,k in((62,20,9),(71,28,7),(66,36,5),(76,40,8),(70,48,6),(57,12,5),(45,58,7),(54,62,4),(37,57,4)))):p[x,y]=rgb(.07,hsv(v)[1]*1.5,hsv(v)[2]*1.35)
put('lantern-spotted',p)

# ---- plain fish-man: trousers
f=get('fish-B');BR=[(52,29,24),(82,50,38),(112,74,48),(140,98,64)]
for (x,y),v in list(f.items()):
    if 57<=y<=73 and 14<=x<=38 and not dark(v) and not(y<=60 and (x>=33 or x<=19)) and not(y>=70 and x>=37):
        k=sum(v);f[x,y]=BR[0 if k<190 else 1 if k<290 else 2 if k<430 else 3] if not(24<=x<=30 and k>430) else BR[2]
for x in range(20,33):
    if (x,57) in f:f[x,57]=INK
    if (x,58) in f and not dark(f[x,58]):f[x,58]=BR[0]
for (x,y) in list(f):   # the hems
    if 14<=x<=38 and y==(73 if x>25 else 72) and not dark(f[x,y]):f[x,y]=INK
put('fish-man',f)

# ---- captain: a pistol for the cutlass
c,p=get('duellist-C'),get('duellist-A')
c={(x,y):v for (x,y),v in c.items() if not(x<=36 and y<=98) or (x>=33 and 69<=y<=79 and not(x<=34 and y<=71))}
gun={(x,y):v for (x,y),v in p.items() if x<=40 and 36<=y<=57}
c.update(shift(gun,-2,31));outline(c,lambda x,y:x<44 and y<96);crumbs(c);put('captain',c)

# ---- mermaid: the front of D with the scaly tail of C, and the other way round
C,D=get('mermaid-C'),get('mermaid-D')
C={q:v for q,v in C.items() if not(q[0]>=138 and q[1]<=40 and q[0]<160)}
top={x:min(y for (u,y) in C if u==x) for x in range(92,152)}
from statistics import median
flat={x:round(sum(median(top[max(92,min(151,u+d))] for d in(-3,-2,-1,0,1,2,3)) for u in range(x-4,x+5))/9) for x in top}
for x in range(96,150):                       # its back gets a clean line: what sticks out goes, gaps are filled
    y0=flat[x]
    for y in range(20,y0):C.pop((x,y),None)
    if x>=100:C[x,y0]=INK
    for y in range(y0+1,y0+5):
        v=C.get((x,y))
        if x>=100 and (v is None or (dark(v) and y<=y0+3)):C[x,y]=(31,133,130) if y==y0+1 else (60,190,170)
    if x>=100 and (x-1,y0) in C and abs(flat.get(x-1,y0)-y0)>1:
        for y in range(min(y0,flat[x-1]),max(y0,flat[x-1])):C[x,y]=INK
wine=lambda c:(lambda h,s,v:(h>.85 or h<.03) and s>.5 and v>.15)(*hsv(c))
m={q:v for q,v in C.items() if q[0]>=104 and not(q[0]<122 and (wine(v) or q[1]>=72))}
cloth={q for q,v in D.items() if 84<=q[0]<=150 and q[1]>=34 and wine(v)}
for q,v in D.items():
    if q[0]<=92 or q in cloth or (dark(v) and q[0]<=150 and any((q[0]+i,q[1]+j) in cloth for i in(-1,0,1) for j in(-1,0,1))):m[q]=v
for x in range(93,128):   # what lies under the cloth
    for y in range(40,71):m.setdefault((x,y),(22,92,100))
outline(m,lambda x,y:y>70 and x<160);put('mermaid',m)
n=shift({q:v for q,v in D.items() if q[0]>=84},-5,1);n.update({q:v for q,v in C.items() if q[0]<=66 or q[0]<=79 and not(q[1]>=60 and wine(v)) and q[1]<=69})
for x in range(66,82):
    for y in range(52,71):n.setdefault((x,y),(58,132,122))
    n[x,71]=INK
outline(n,lambda x,y:y>70 and x<160);put('mermaid-2',n)

# both bodies again with one face from the two: the wide round eyes of C, glowing and angry like those of D
def stare(p,cx,cy):
    for u,rx in((cx,4.6),(cx-12.5,2.9)):
        for y in range(cy-6,cy+7):
            for x in range(int(u-rx)-2,int(u+rx)+3):
                d=((x-u)/rx)**2+((y-cy)/4.6)**2;e=((x-u)/(rx+1.2))**2+((y-cy)/5.8)**2
                if d<=1:p[x,y]=(255,232,84) if ((x-u+.8)/rx)**2+((y-cy+.8)/4.6)**2<.72 else (240,176,58)
                elif e<=1 and (x,y) in p:p[x,y]=(8,22,26)
        a=round(u-1.6 if rx>4 else u-.6)
        for x in(a,a+1):
            for y in(cy,cy+1):p[x,y]=INK
    for i in range(12):   # brows
        y=round(cy-2.4-i*.27);x=round(cx-5.5)+i
        for q in range(y-3,y):
            if (x,q) in p and hsv(p[x,q])[0]<.2 and hsv(p[x,q])[2]>.4:p[x,q]=(108,186,150)
        for q in(y,y+1):p[x,q]=(8,22,26)
    for i in range(6):
        x=round(cx-15.5)+i;y=round(cy-4.2+i*.4)
        if (x,y) in p:p[x,y]=p[x,y+1]=(8,22,26)
for q in(m,n):
    if q is m:stare(q,31,25)
    else:stare(q,22,23)
put('mermaid-3',m);put('mermaid-4',n)

# ---- parrot: as it is, and with the small black hat of C
p,h=get('parrot-B'),get('parrot-C');put('parrot',p)
p={(x,y):v for (x,y),v in p.items() if y>=16 and not(x>=23 and y<=21)}
hat={(x,y):v for (x,y),v in h.items() if y<=14 and 25<=x<=43 and not red(v) and (y<=10 or x<=34)}
hat={(33-x+15,y):v for (x,y),v in hat.items()}
for x in range(9,22):
    for y in range(13,17):
        if (x,y) not in p:p[x,y]=(214,26,20)
p.update(shift(hat,0,2));outline(p,lambda x,y:y<24);put('parrot-hat',p)

# ---- the ugly little fish-man with the bomb: another goby, with the bomb, the hands and the hat of the goblin
b,o=get('goby-B'),get('others-D')
b={(x,y):v for (x,y),v in b.items() if not(x<=13 and y>=31) and not(x<=25 and y>=37 and not(x>=23 and y>=55))}
body=lambda c:rgb(.10,hsv(c)[1]*.95,hsv(c)[2]*.82)
b={q:(body(v) if red(v) else (rgb(.62,.45,hsv(v)[2]*.7) if .2<hsv(v)[0]<.5 and hsv(v)[1]>.3 else v)) for q,v in b.items()}
green=lambda c:(lambda h,s,v:.2<h<.42 and s>.25)(*hsv(c))
bomb={(x,y):v for (x,y),v in o.items() if (x<=26 and y>=20 and not(x>=14 and y<=33) and not(x>=20 and y<=35) and not y>=57)}
hands={(x,y):v for (x,y),v in o.items() if 25<=x<=46 and 43<=y<=52 and (green(v) or dark(v))}
b.update(shift(hands,-2,2));b.update(shift(bomb,-2,2))
b={q:(rgb(.10,.75,hsv(v)[2]*1.12) if green(v) else v) for q,v in b.items()}
b.update(shift({(x,y):v for (x,y),v in o.items() if y<=20 and not green(v) and 17<=x<=60},-6,-9))
put('bomber-old',b)   # turned down: messy. The one below was drawn afresh (source/pirates/bomber.png)
a=Image.open(R+'source/pirates/bomber.png').convert('RGBA')
z={(x,y):a.getpixel((x,y))[:3] for x in range(a.width) for y in range(a.height) if a.getpixel((x,y))[3]>128}
put('bomber',z)
warts=lambda q,c:(lambda h,s,v:.04<h<.16 and s>.33 and v>.2)(*hsv(c)) and q[1]>=17 and not(q[0]<27 and q[1]<52) and not(q[1]<21 and q[0]>50) and not(52<=q[0]<=64 and 38<=q[1]<=62)
for n,h,s,v in(('green',.27,.8,.86),('blue',.55,.75,.9),('purple',.86,.6,.9)):put('bomber-'+n,{q:(rgb(h+(hsv(c)[0]-.1)*.8,hsv(c)[1]*s,hsv(c)[2]*v) if warts(q,c) else c) for q,c in z.items()})
for n in('chest-B','cannon-A','others-E','others-B'):put({'chest-B':'chest','cannon-A':'cannon','others-E':'cook','others-B':'skeleton-later'}[n],get(n))
