"""both knights standing still: they breathe, blink now and then, and the wind has the feathers and the cape. From the picture they stand in (knights/), and from
the one with the sword held for the next blow (attack/). Nothing is drawn again: rows and columns move by a pixel. Run in _sprites: python3 make/idle.py"""
from PIL import Image
import json,os
none=(0,0,0,0)
W,H=80,96                                            # the picture of knights/
# where the shield begins, which does not get smaller; the row that goes from the chest and from the knees; the feathers from x, y to y; the cape from x, y
STAND=dict(man=(54,50,76,(10,0,31),(12,66)),woman=(54,50,76,(7,0,31),(10,66)))
READY=dict(man=(51,48,79,(3,2,34),None),woman=(52,48,79,(6,2,34),None))
EYE=dict(man=((44,46),(51,52)),woman=((43,46),(51,52)))
def sink(im,row,x1=999):
    """all above this row comes down by one, and the row is gone"""
    o=im.copy();p=im.load();q=o.load()
    for x in range(min(im.width,x1)):
        for y in range(row,0,-1):q[x,y]=p[x,y-1]
        q[x,0]=none
    return o
def plumes(im,by,x0,y0,end):
    """the feathers hang on the hat: the tips move most"""
    o=im.copy();p=im.load();q=o.load()
    for x in range(x0,x0+22):
        d=by if x<x0+13 else int(by/2);low=end if x<x0+15 else y0+19          # below that it is the hat
        if not d:continue
        for y in range(y0,low):q[x,y]=none
        for y in range(y0,low):
            if p[x,y][3] and y+d>=0:q[x,y+d]=p[x,y]
    return o
def cape(im,by,x0,y0):
    o=im.copy();p=im.load();q=o.load()
    for y in range(y0,im.height):
        n=by if y>y0+7 else by*(y>y0+2)
        if n:
            for x in range(x0-1,x0+10):q[x,y]=p[x+n,y] if x+n<x0+10 else p[x,y]
    return o
def blink(im,who):
    p=im.load();skin=p[48,29]
    for a,b in EYE[who]:
        for x in range(a,b+1):
            if sum(p[x,26][:3])==0 and x>=52:continue
            for y in(25,26,27,28):p[x,y]=skin
            p[x,27]=(74,38,28,255)
    return im
#    chest, knees, feathers, cape, eyes shut; time
A=[(0,0,0,0,0,260),(0,0,1,0,0,170),(1,0,1,0,0,170),(1,1,1,1,0,200),(1,1,0,1,0,330),(1,1,0,0,0,170),(0,1,-1,0,0,170),(0,0,-1,0,0,200),
   (1,0,1,0,1,110),(1,1,2,1,0,200),(1,1,2,1,0,150)]
BREATH=[0,1,2,3,4,5,6,7]
A+=[(0,0,0,0,0,300),(1,0,1,0,0,190),(1,1,1,0,0,380),(1,1,0,0,0,190),(0,1,-1,0,0,190)]          # from here on with the sword held
FIRST=11
MOVES=dict(idle=BREATH+[0,1,8,3,4,5,6,7]+[0,1,2,9,10,9,4,5,6,7],ready=list(range(FIRST,FIRST+5)))
def picture(who,i):
    c,k,f,g,e,_=A[i]
    if i<FIRST:im=Image.open(f'knights/{who}.png').convert('RGBA');at=STAND
    else:                                            # the first picture of the first blow, cut so that the feet are where they are in the other
        m=json.load(open('attack/meta.json'));n=m['moves']['one'][0]*m['w'];im=Image.open(f'attack/{who}.png').convert('RGBA').crop((n+33,26,n+33+W,26+H));at=READY
    shield,chest,knees,feathers,hem=at[who]
    if e:blink(im,who)
    if f:im=plumes(im,f,*feathers)
    if g and hem:im=cape(im,g,*hem)
    if c:im=sink(im,chest,shield)
    if k:im=sink(im,knees)
    return im
if __name__=='__main__':
    os.makedirs('idle',exist_ok=True)
    for who in('man','woman'):
        o=Image.new('RGBA',(W*len(A),H),none)
        for i in range(len(A)):o.paste(picture(who,i),(i*W,0))
        o.save(f'idle/{who}.png')
    json.dump(dict(w=W,h=H,n=len(A),foot=H,x=-11,ms=[p[-1] for p in A],moves=MOVES),open('idle/meta.json','w'))
