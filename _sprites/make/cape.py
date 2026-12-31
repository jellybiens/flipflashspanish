"""no backpack: only the cape hangs from the knights' shoulders. off(): for the bodies of attack.py, which all drawn moves and the rig (outfit_knight.py) use.
painted(): the same for the pictures that were painted whole, knights/ and walk/. As a script it changes those; who has no backpack any more stays as he is.
Run in _sprites, before attack.py: python3 make/cape.py. OUT=folder: write there instead"""
from PIL import Image
import math,os
none=(0,0,0,0);N4=((1,0),(-1,0),(0,1),(0,-1))
rgb=lambda v:tuple(int(v[i:i+2],16) for i in(0,2,4))+(255,)
dark=lambda q:q[3] and max(q[:3])<35
brown=lambda q:q[3] and not dark(q) and q[0]<=160 and q[0]>q[2]+18 and q[0]>q[1]+8 and q[1]>q[2]-4
purple=lambda q:q[3] and not dark(q) and q[2]>q[1]+14 and q[0]>q[1]+14 and q[2]>=q[0]-20
def line(pts):
    """x for every row, smoothly through the points (x, y)"""
    r={}
    for i in range(len(pts)-1):
        (x0,y0),(x1,y1)=pts[i],pts[i+1];a,b=pts[max(0,i-1)],pts[min(len(pts)-1,i+2)];m0=(x1-a[0])/(y1-a[1]);m1=(b[0]-x0)/(b[1]-y0);h=y1-y0
        for y in range(y0,y1+1):u=(y-y0)/h;r[y]=round((2*u**3-3*u*u+1)*x0+(u**3-2*u*u+u)*h*m0+(3*u*u-2*u**3)*x1+(u**3-u*u)*h*m1)
    return r
H_=112
# the outer line of the cape, close along his back, and where its edge is turned over: 4 as he moves, 5 as it hangs
SHAPE={5:([(46,62),(43,67),(41,74),(39,82),(36,90),(32,97),(29,103)],[(48,66),(46,74),(44,82),(41,90),(38,97),(35,103)]),
       4:([(46,62),(43,67),(41,74),(38,82),(33,90),(27,96),(23,100)],[(48,66),(46,74),(43,82),(39,90),(34,96),(30,100)])}
# the back edge of his tunic: from the arm to the belt, and out to one clean corner; then its gold hem
EDGE={'man':[(49,69),(49,80),(47,86),(44,90),(40,94)],'woman':[(53,66),(52,72),(50,80),(47,86),(44,90),(40,94)]}
def edge(who):
    e=line(EDGE[who]);z=40
    for y in range(min(e),95):z=e[y]=min(e[y],99 if y==min(e) else e[y-1])
    return e
def front(im,who):
    """what of the body is before the legs: the tunic from its edge on, without the cape"""
    o=im.crop((0,0,im.width,97));o=o.copy();p=o.load();e=edge(who);t=min(e)
    for y in range(97):
        for x in range(0,e.get(y,48 if y<t else 40)):p[x,y]=none
    for x in range(40,52):          # nothing hangs below the hem
        for y in range((94 if x<44 else 95 if x<51 else 96)+1,97):p[x,y]=none
    p[40,94]=none
    r=Image.new('RGBA',im.size,none);r.paste(o,(0,0));return r
def tidy(p,q,k,C,who):
    """one edge, and nothing but the cape behind it"""
    e=edge(who);t=min(e);fold=line(SHAPE[k][1]);b,D=C['#'],C['D'];shade=C.get('q')
    for y in range(t,97):
        l=e.get(y,40)
        for x in range(fold[y],l if y in e else 57):
            if p[x,y]!=shade:p[x,y]=D
    for y in e:
        l=e[y];n=e.get(y-1,l)
        for x in range(l,56):
            if x<=max(l,n-1):p[x,y]=b
            elif x<51 and y>=86 and (dark(p[x,y]) or brown(p[x,y]) or p[x,y] in(C['g'],C['t'])):p[x,y]=D
            elif x<n+3 and y<86 and dark(p[x,y]) and not brown(p[x+1,y]):p[x,y]=brown(p[x+1,y]) and p[x+1,y] or D
    for x in range(41,52):          # the hem, down from the corner to where it was
        y=93 if x<44 else 94 if x<51 else 95
        for v in range(y+1,97):p[x,v]=D
        p[x,y]=C['t'] if x<46 else C['g'];p[x,y+1]=b
    p[40,93]=b;p[40,94]=D
    for y in range(70,94):          # single dots on the cloth
        for x in range(46,68):
            if p[x,y]==D and all(p[x+i,y+j]==C['P'] for i,j in N4):p[x,y]=C['P']
    for x in range(fold[96]+1,57):
        for y in(95,96,97,98):
            if y>96 and dark(p[x,y]) and x<56:p[x,y]=D
    for y in range(81,85):          # specks under the belt
        for x in range(e[y]+2,e[y]+5):
            if dark(p[x,y]) and brown(p[x+1,y]):p[x,y]=p[x+1,y]
def off(im,k,C,who):
    """a body of attack.py (136 x 128) without the backpack; k: 4 the cape flies, 5 it hangs"""
    o=im.copy();q=im.load();p=o.load();w=who=='woman';H=[(x,y) for y in range(56,69) for x in range(33,51) if w and q[x,y][3] and q[x,y][0]>120 and q[x,y][0]>q[x,y][2]+40 and not brown(q[x,y])]
    hair=set(H)|{(x+i,y+j) for x,y in H for i,j in N4 if dark(q[x+i,y+j])}
    hem=lambda x,y,f,end:T if y==end-1 and x>=f-2 else G if y>=end-2 or x==f-1 and y>end-30 else None
    out,fold=[line(v) for v in SHAPE[k]];top,end=min(out),max(out);b,P,M,D,G,T=C['#'],C['P'],C.get('m',rgb('633b6e')),C['D'],C['g'],C['t'];was=lambda x,y:q[x,y][3] and not brown(q[x,y])
    for y in range(58,H_):          # the backpack, and the cape as it was behind it
        for x in range(0,46):
            if (x,y) in hair or y<60 and not brown(q[x,y]) and not dark(q[x,y]) or y<62 and x>44:continue
            f=fold.get(y,99 if y<=end else 33)
            if y<top or x<f or not was(x,y):p[x,y]=none
            elif y>=84:p[x,y]=D if p[x,y] in(P,G,T,M) or (x<40 or y>=98) and dark(p[x,y]) and all(q[x+i,y+j][3] for i in(-1,0,1) for j in(-1,0,1)) else p[x,y]
    for y in range(59,63):
        for x in range(40,50):
            if brown(q[x,y]) and not (w and q[x,y][0]>130) and (x<47 or y>60):p[x,y]=D if x>46 else none
    for y in range(top,end+1):
        l=out[y];n=out.get(y-1,l+3);f=fold.get(y,99);f0=fold.get(y-1,f+1)
        for x in range(l,46 if y>=79 else 57):
            if (x,y) in hair or x>=46 and p[x,y][3] and not brown(p[x,y]):continue
            if x==l or x<n and y>top or y==top or y==end and x<=f:p[x,y]=b
            elif x<f:p[x,y]=hem(x,y,f,end) or (M if x>=f-3 else P)
            elif y<=end and not (x>=40 and y>=79 and was(x,y)):p[x,y]=D
    for x,y in H:          # a line round the end of her hair
        if x<43 and y>64:p[x,y]=none;continue
        for i,j in N4:
            if not p[x+i,y+j][3]:p[x+i,y+j]=b
    light=lambda x,y:p[x,y][3] and not dark(p[x,y])
    for x,y in [(x,y) for y in range(56,H_) for x in range(12,46) if dark(p[x,y]) and not any(light(x+i,y+j) for i in(-1,0,1) for j in(-1,0,1))]:p[x,y]=none
    tidy(p,q,k,C,who);return o
def painted(im,who,sway=0):
    """a picture that was painted whole: his arm lies over the cape and stays as it is"""
    im=im.convert('RGBA');q=im.load();o=im.copy();p=o.load();W,H=im.size;seen=set();arm=set()
    metal=lambda c:c[3] and max(c[:3])-min(c[:3])<34 and min(c[:3])>95
    top=next(y for y in range(30,60) if sum(1 for x in range(12,40) if metal(q[x,y]) or brown(q[x,y]) and x<24)>4)
    if not any(brown(q[x,y]) for y in range(top,top+22) for x in range(6,17)):return o
    # shoulder guard, sleeve, cuff and hand: every patch between black lines that has one of their colours, and lies by the shoulder
    skin=lambda c:c[3] and c[0]>170
    for y in range(top-3,top+34):
        for x in range(14,44):
            if (x,y) in seen or not q[x,y][3] or dark(q[x,y]) or brown(q[x,y]):continue
            g=[(x,y)];seen.add((x,y))
            for a,b in g:
                for i,j in N4:
                    n=(a+i,b+j)
                    if n not in seen and 0<=n[0]<W and 0<=n[1]<H and q[n][3] and not dark(q[n]) and not brown(q[n]):seen.add(n);g.append(n)
            if sum(1 for n in g if metal(q[n]) or skin(q[n]))*4>len(g) and len(g)<170 and (len(g)>5 or g[0][1]>top+9) and max(n[0] for n in g)<42 and not (min(n[1] for n in g)>top+14 and sum(1 for n in g if purple(q[n]))*4>len(g)):arm|=set(g)
    K=arm|{(x+i,y+j) for x,y in arm for i,j in N4 if dark(q[x+i,y+j])};left=lambda y:min([x for x,b in K if b==y] or [30]);plate=[n for n in arm if metal(q[n]) and n[1]<top+9];px,pt=min(x for x,_ in plate),min(y for _,y in plate)
    keep=lambda x,y:purple(q[x,y]) or q[x,y][3] and q[x,y][0]>170
    end=pt+41;out=line([(px+2,pt+4),(px,pt+11),(px-2,pt+19),(px-5+sway//2,pt+27),(px-9+sway,pt+34),(px-13+sway,end)]);fold=line([(px+6,pt+4),(px+5,pt+11),(px+3,pt+19),(px+sway//2,pt+27),(px-3+sway,pt+34),(px-5+sway,end)])
    hem=lambda x,y,f,end:T if y==end-1 and x>=f-2 else G if y>=end-2 or x==f-1 and y>end-30 else None
    trim=lambda c:c[3] and c[0]>160 and c[0]>c[2]+50;mine=set();st=[(x,y) for y in range(pt+17,pt+52) for x in range(0,24) if (x,y) not in K and purple(q[x,y]) and x<left(y)]
    while st:          # the cape as it was painted, with its gold edge
        n=st.pop()
        if n in mine or n in K:continue
        mine.add(n)
        for i,j in N4:
            z=(n[0]+i,n[1]+j)
            if 0<=z[0]<px+16 and pt+15<=z[1]<min(H,pt+56) and (purple(q[z]) or trim(q[z]) and z[0]<px-3 or dark(q[z]) and z[0]<px-3 and not any(not purple(q[z[0]+a,z[1]+b_]) and not trim(q[z[0]+a,z[1]+b_]) and q[z[0]+a,z[1]+b_][3] and not dark(q[z[0]+a,z[1]+b_]) for a,b_ in N4)):st.append(z)
    for y in range(pt-6,end+3):
        for x in range(0,left(y) if y>pt-1 else 30):
            if (x,y) not in K and (x,y) not in mine and (brown(q[x,y]) and y<pt+27 or dark(q[x,y]) and y<pt+27 and not any((x+i,y+j) in mine for i in(-1,0,1) for j in(-1,0,1))) and (y>pt or x<px+4):p[x,y]=none
    for y in range(pt-5,pt+9):          # the rolled blanket, and what shone on it
        for x in range(0,min(left(y),px+5)):
            if who=='man' and (x,y) not in K:p[x,y]=none
    P,M,D=(rgb('76467e'),rgb('683e72'),rgb('593565')) if who=='man' else (rgb('81578f'),rgb('6f4a81'),rgb('53346a'));b=(0,0,0,255)
    G,T=(rgb('e6b972'),rgb('c48747')) if who=='man' else (rgb('eec963'),rgb('bd8342'))
    for x,y in mine:p[x,y]=D if x>=fold.get(y,0) and y>=pt+10 and (y<=end or x>fold[end]) else none
    free=lambda x,y:(x,y) in mine or (x,y) not in K and not p[x,y][3]
    for y in range(pt+4,end+1):
        l=out[y];n=out.get(y-1,l+3);f=fold[y];f0=fold.get(y-1,f+1)
        for x in range(l,max(left(y) if y<pt+27 else 0,f+1)):
            if free(x,y):p[x,y]=b if x==l or x<n or y==end else x<f and hem(x,y,f,end) or (M if f-3<=x<f else P if x<f else D)
    for x in range(fold[end],px+8):          # its lower edge
        for y in range(end+1,end+14):
            if (x,y) in mine and p[x,y]==D and not p[x,y+1][3]:p[x,y]=b
    for y in range(pt,pt+31 if who=='woman' else pt+17):          # the strap, between arm and chest
        for x in range(px+3 if y<pt+17 else px-8,44):
            if (x,y) not in K and brown(q[x,y]) and x<(39 if y<pt+17 else 29) and x>left(y) and any((n,y) in K for n in range(x-7,x)):p[x,y]=D
    for x,y in [(x,y) for y in range(pt-6,end+3) for x in range(1,34) if dark(p[x,y]) and not any(p[x+i,y+j][3] and not dark(p[x+i,y+j]) for i in(-1,0,1) for j in(-1,0,1))]:p[x,y]=none
    solid=lambda x,y:p[x,y][3] and not dark(p[x,y])
    for x,y in [(x,y) for y in range(pt-6,end+5) for x in range(1,left(y)) if dark(p[x,y]) and (x,y) not in K and not any(solid(x+i,y+j) for i,j in N4)]:p[x,y]=none
    for y in range(pt+2,end+3):          # a line round what is new
        for x in range(1,left(y)):
            if purple(p[x,y]):
                for i,j in N4:
                    if not p[x+i,y+j][3]:p[x+i,y+j]=b
    left_={(x,y) for y in range(pt-6,H) for x in range(0,min(W,44)) if p[x,y][3]}          # nothing loose
    while left_:
        g=[left_.pop()]
        for x,y in g:
            for i in(-1,0,1):
                for j in(-1,0,1):
                    if (x+i,y+j) in left_:left_.remove((x+i,y+j));g.append((x+i,y+j))
        if len(g)<9 and max(x for x,_ in g)<43 and min(y for _,y in g)>pt+4:
            for n in g:p[n]=none
    return o
if __name__=='__main__':
    out=os.environ.get('OUT') or '.'
    for d in('knights','walk'):
        os.makedirs(f'{out}/{d}',exist_ok=True)
        for who in('man','woman'):
            im=Image.open(f'{d}/{who}.png').convert('RGBA');w=80 if d=='knights' else 96
            for x in range(0,im.width,w):z=0 if d=='knights' else 8;im.paste(painted(im.crop((x+z,0,x+w,im.height)),who,round(-1-1.4*math.sin(x/w*math.pi/4)) if z else 0),(x+z,0))          # in the walk he stands 8 further to the right
            im.save(f'{out}/{d}/{who}.png')
