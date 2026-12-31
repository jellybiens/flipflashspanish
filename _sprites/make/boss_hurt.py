"""The damage of the bosses, drawn into their own pictures: gashes in skin, tears in cloth, grooves in armour, broken crystals and points.
Run from _sprites: python3 make/boss_hurt.py. Reads bosses/<name>.png and .json; writes bosses/<name>-hurt.png and the list `hurt` in the json.
Every place has two pictures: struck (a), and struck deep or twice (b). Pure magenta in them means: this pixel is gone."""
import json,math
import numpy as np
from PIL import Image
from colorsys import rgb_to_hsv
GONE=(255,0,255)
# place: x, y in the sheet, angle, length (a cut); or 'break': the box, and what is beyond the line is gone
DRAGON=[('head','cut',750,92,40,26),('head','cut',793,90,-45,26),('head','cut',770,143,-30,28),('head','cut',727,148,55,30),('head','cut',812,148,-55,30),('head','cut',770,66,75,22),('head','cut',697,56,-20,16),('head','cut',846,52,20,16),('head','cut',698,124,-50,24),('head','cut',842,124,50,24),
 ('body','cut',314,150,-35,40),('body','cut',364,172,40,42),('body','cut',322,204,30,40),('body','cut',362,226,-35,40),
 ('leg','cut',508,46,-50,34),('leg','cut',520,108,45,32),('leg','cut',518,158,-40,30),('leg2','cut',508,46,-50,34),('leg2','cut',520,108,45,32),('leg2','cut',518,158,-40,30)]
def hsv(c):return rgb_to_hsv(*(np.asarray(c[:3])/255))
def kind(who,c):
    h,s,v=hsv(c)
    if who=='ogre':return 'flesh' if .13<h<.26 and s>.25 and v>.3 else 'red' if (h>.92 or h<.02) and s>.55 else 'gold' if .05<h<.15 and s>.55 and v>.6 else 'stuff'
    if who=='king':return 'bone' if .2<h<.45 and s>.3 else 'gold' if .05<h<.16 and s>.4 and v>.6 else 'cloth'
    return 'plate' if .05<h<.16 and s<.62 and v>.35 else 'scale'
#        the dark of the cut, what is seen in it, the edge that catches the light (None: from what is there)
INK={'ogre':{'flesh':('#3a0f1e','#b3283c','#e6e08a'),'red':('#1d0710','#0d0308',None),'gold':('#5a2a12','#2a1008','#fff0a8'),'stuff':('#1c0d14','#0c0509',None)},
 'king':{'bone':('#07301e','#02120c','#e6ffd0'),'gold':('#5a2a12','#2a1008','#fff0a8'),'cloth':('#0a0316','#3ff07a','#b86aff')},
 'dragon':{'plate':('#54281c','#a5301f','#fff3cc'),'scale':('#22060c','#f0702a',None)}}
rgb=lambda h:tuple(int(h[i:i+2],16) for i in(1,3,5))
def cut(a,box,who,x,y,ang,ln,deep):
    """a: the sheet; box: its part. Gives {(x,y):colour}"""
    out={};r=math.radians(ang);dx,dy=math.cos(r),math.sin(r);wide=2.5 if deep else 1;L=ln*1.2 if deep else ln*.8;n=int(L/2+5);bend=.1*(1 if int(x)%2 else -1)
    dark=lambda c:int(c[0])+int(c[1])+int(c[2])<105
    for j in range(-n,n+1):
        for i in range(-n,n+1):
            X,Y=x+i,y+j
            if not(box[0]<=X<box[2] and box[1]<=Y<box[3]) or a[Y,X,3]<128:continue
            c=a[Y,X]
            if dark(c):continue                                   # its own lines stay: the cut goes under them, so it lies on the body
            k=kind(who,c);slip={'gold':1,'cloth':0,'red':-1,'flesh':0,'stuff':1,'bone':0}.get(k,0)
            u=(i*dx+j*dy)/L;v=-i*dy+j*dx-slip-bend*L*math.cos(math.pi*max(-.5,min(.5,u)))
            if abs(u)>.5:continue
            w=wide*math.sin(math.pi*(u+.5)**.8)+.12
            if deep and k in('cloth','red','stuff') and int(u*L+99)%4==0:w+=1.1   # threads
            core,inner,lip=INK[who][k]
            if abs(v)<=w:out[X,Y]=rgb(inner) if deep and abs(v)<w*.5 and abs(u)<.36 else rgb(core)
            elif w<v<=w+1.05 and abs(u)<.42:
                near=[a[Y+q,X+p,:3] for q in range(-3,4) for p in range(-3,4) if 0<=Y+q<a.shape[0] and 0<=X+p<a.shape[1] and a[Y+q,X+p,3]>127 and not dark(a[Y+q,X+p]) and kind(who,a[Y+q,X+p])==k]
                b=np.percentile(np.asarray(near),85,axis=0);out[X,Y]=rgb(lip) if lip else tuple(int(min(255,z*1.16+16)) for z in b)
            elif deep and -w-1.05<=v<-w and abs(u)<.4:out[X,Y]=tuple(int(z*.66) for z in c[:3])
    return out
def snap(a,who,x,y,w,h,way,at,deep):
    if not deep:return cut(a,(x,y,x+w,y+h),who,x+w//2,at if way!='right' else y+h//2,30,18,False)
    out={};jag=[0,0,1,2,3,3,2,1]
    gone=lambda X,Y:x<=X<x+w and y<=Y<y+h and (Y<at+jag[X%8] if way=='up' else Y>at-jag[X%8] if way=='down' else X>at-jag[Y%8])
    for Y in range(y,y+h):
        for X in range(x,x+w):
            if Y>=a.shape[0] or X>=a.shape[1] or a[Y,X,3]<128:continue
            if gone(X,Y):out[X,Y]=GONE
            elif any(gone(X+i,Y+j) for i,j in((0,-1),(0,1),(1,0),(-1,0))) and not(a[Y,X,:3].astype(int).sum()<105 and way=='up' and (Y+1>=a.shape[0] or a[Y+1,X,3]<128)):out[X,Y]=(20,10,24)
            elif any(gone(X+i,Y+j) for i,j in((0,-2),(0,2),(2,0))) and sum(map(int,a[Y,X,:3]))>105:out[X,Y]=tuple(int(min(255,z*1.25+30)) for z in a[Y,X,:3])
    return out
def make(name,who,places):
    im=Image.open(f'bosses/{name}.png').convert('RGBA');d=json.load(open(f'bosses/{name}.json'))
    if who=='dragon' and d['parts']['leg2'].get('of'):          # the other leg gets a picture of its own, so that it has its own wounds
        l=d['parts']['leg'];q=im.crop((l['x'],0,l['x']+l['w'],l['h']));o=Image.new('RGBA',(im.width+l['w']+2,im.height));o.paste(im,(0,0));o.paste(q,(im.width+2,0));l2=d['parts']['leg2'];l2.pop('of');l2.update(x=im.width+2,w=l['w'],h=l['h']);im=o;im.save(f'bosses/{name}.png',optimize=True)
    a=np.asarray(im).copy();list_=[];tiles=[]
    for p in places:
        part='body'
        if who=='dragon':part,p=p[0],p[1:]
        P=d['parts'][part];off=P['x']-d['parts']['leg']['x'] if part=='leg2' else 0
        box=(P['x'],0,P['x']+P['w'],P['h']);one={}
        for lv,deep in(('a',False),('b',True)):
            o=cut(a,box,who,p[1]+off,p[2],p[3],p[4],deep) if p[0]=='cut' else snap(a,who,*p[1:],deep)
            if not o:raise SystemExit(f'nothing at {name} {p}')
            xs=[k[0] for k in o];ys=[k[1] for k in o];x0,y0=min(xs),min(ys);t=Image.new('RGBA',(max(xs)-x0+1,max(ys)-y0+1))
            for (X,Y),c in o.items():t.putpixel((X-x0,Y-y0),(*c,255))
            one[lv]=len(tiles);tiles.append((t,x0,y0))
        cx,cy=(p[1]+off,p[2]) if p[0]=='cut' else (p[1]+p[3]//2,p[2]+p[4]//2)
        fx=cx-P['x'];fx=(P['w']-fx if P.get('flip') else fx)+P['left']
        list_.append(dict(part=part,at=[fx-d['middle'],cy+P['top']-d['foot']],**one))
    x=y=h=0;pos=[]
    for t,_,_ in tiles:
        if x+t.width>256:x=0;y+=h;h=0
        pos.append((x,y));x+=t.width;h=max(h,t.height)
    o=Image.new('RGBA',(256,y+h))
    for (t,_,_),q in zip(tiles,pos):o.paste(t,q)
    o.save(f'bosses/{name}-hurt.png',optimize=True)
    for s in list_:
        for lv in'ab':t,x0,y0=tiles[s[lv]];s[lv]=[*pos[s[lv]],t.width,t.height,x0,y0]
    d['hurt']=list_;json.dump(d,open(f'bosses/{name}.json','w'),separators=(',',':'));print(name,len(list_),'places')
if __name__=='__main__':
    make('dragon','dragon',DRAGON)   # the wounds of the ogre and the king: ../bosses-rig/pack.py, with the cuts of here
