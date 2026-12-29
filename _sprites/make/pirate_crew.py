"""Cuts the pirate enemies out of what Retro Diffusion drew after the figures of _pirate-demo/ (source/pirates/), and lays them out beside
the medieval figures: python3 _sprites/make/pirate_crew.py. Writes drafts/pirates/*.png and sheet.png (three times as large)."""
from PIL import Image
import os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','')
OUT=R+'drafts/pirates/'
# picture: the names of its figures from left to right; None is left out
CUT={'fish-folk-1':['goby','corsair',None,None],'fish-folk-2':['hammerhead',None],'fish-folk-3':[None,'lantern-fish'],'deck-1':['duellist','parrot','mermaid-long'],'deck-2':['mermaid','chest']}
def figures(a):
    """what hangs together, from left to right; crumbs go with the nearest"""
    px=a.load();left={(x,y) for x in range(a.width) for y in range(a.height) if px[x,y][3]>128};out=[]
    while left:
        todo=[left.pop()];part=set(todo)
        while todo:
            x,y=todo.pop()
            for i in(-1,0,1):
                for j in(-1,0,1):
                    q=(x+i,y+j)
                    if q in left:left.remove(q);part.add(q);todo.append(q)
        out.append(part)
    big=[p for p in out if len(p)>400];mid=lambda p:sum(x for x,_ in p)/len(p)
    for p in out:
        if len(p)<=400:min(big,key=lambda b:min(abs(x-u)+abs(y-v) for x,y in list(p)[:4] for u,v in b)).update(p)
    return sorted(big,key=mid)
made={}
for n,names in CUT.items():
    a=Image.open(R+'source/pirates/'+n+'.png').convert('RGBA');f=figures(a);assert len(f)==len(names),(n,len(f))
    for name,part in zip(names,f):
        if not name or name=='mermaid-long':continue
        xs,ys=[x for x,_ in part],[y for _,y in part];o=Image.new('RGBA',(max(xs)-min(xs)+5,max(ys)-min(ys)+3))
        for x,y in part:o.putpixel((x-min(xs)+2,y-min(ys)+2),a.getpixel((x,y))[:3]+(255,))
        o.save(OUT+name+'.png');made[name]=o
def trim(p):a=Image.open(R+p).convert('RGBA');return a.crop(a.getbbox())
rows=[[trim('knights/man.png'),trim('drafts/pirates/man.png'),trim('knights/woman.png'),trim('drafts/pirates/woman.png')],
      [trim('enemies/goblin.png'),made['goby'],made['corsair'],trim('enemies/goblin-big.png'),made['hammerhead']],
      [made['lantern-fish'],made['duellist'],trim('enemies/archer.png'),made['mermaid'],made['parrot'],made['chest']]]
W=max(sum(i.width+10 for i in r) for r in rows)+10;H=sum(max(i.height for i in r)+10 for r in rows)+10
s=Image.new('RGBA',(W,H),(110,170,190,255));y=10
for r in rows:
    h=max(i.height for i in r);x=10+(W-10-sum(i.width+10 for i in r))//2
    for i in r:s.alpha_composite(i,(x,y+h-i.height));x+=i.width+10
    y+=h+10
s.resize((W*3,H*3),0).save(OUT+'sheet.png')
