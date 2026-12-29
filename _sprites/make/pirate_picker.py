"""Cuts every version of the pirate figures out of source/pirates/ for the page where the user chooses (_sprite-picker/):
python3 _sprites/make/pirate_picker.py. Writes _sprite-picker/img/*.png and versions.js."""
from PIL import Image
import json,os,sys
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','')
OUT=R+'../_sprite-picker/'
src=lambda n:Image.open(R+'source/pirates/'+n+'.png').convert('RGBA')
def figures(a,big=400):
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
    B=[p for p in out if len(p)>big]
    for p in out:
        if len(p)<=big:min(B,key=lambda b:min(abs(x-u)+abs(y-v) for x,y in list(p)[:4] for u,v in b)).update(p)
    return [cut(a,p) for p in sorted(B,key=lambda p:sum(x for x,_ in p)/len(p))]
def cut(a,part):
    xs,ys=[x for x,_ in part],[y for _,y in part];o=Image.new('RGBA',(max(xs)-min(xs)+3,max(ys)-min(ys)+3))
    for x,y in part:o.putpixel((x-min(xs)+1,y-min(ys)+1),a.getpixel((x,y))[:3]+(255,))
    return o
trim=lambda a:a.crop(a.getbbox())
def white(a):
    """a drawing of the demo, without the white around"""
    px=a.load();todo=[(x,y) for x in range(a.width) for y in(0,a.height-1)];seen=set(todo)
    while todo:
        x,y=todo.pop()
        if px[x,y][3] and min(px[x,y][:3])<225:continue
        px[x,y]=(0,0,0,0)
        for q in((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
            if 0<=q[0]<a.width and 0<=q[1]<a.height and q not in seen:seen.add(q);todo.append(q)
    return a
f1,f2,h1,h2=figures(src('fish-folk-0')),figures(src('fish-folk-1')),figures(src('fish-folk-2')),figures(src('fish-folk-3'))
d0=src('deck-0');bird=d0.copy();maid=d0.copy()
for x in range(d0.width):
    for y in range(d0.height):
        r,g,b,a=d0.getpixel((x,y));inside=238<=x<=294 and y<=67
        tail=inside and y>=60 and g>r and g>70 and not b>g+20
        if inside and not tail:maid.putpixel((x,y),(0,0,0,0))
        else:bird.putpixel((x,y),(0,0,0,0))
D0,D1,E1,E2=figures(maid),figures(src('deck-1')),figures(src('deck-0b')),figures(src('deck-2'))
B0=figures(bird,150)[0];BO=figures(src('bosses'));TH=figures(src('things'));CR=figures(src('crew'))
P0,P1=figures(white(src('demo-0'))),figures(white(src('demo-1')))
print([len(x) for x in(f1,f2,h1,h2,D0,D1,E1,E2,BO,TH,CR,P0,P1)],file=sys.stderr)
heroes=R+'drafts/pirates/'
women=[trim(Image.open(heroes+'hair/'+str(i)+'.png')) for i in range(4)]
G=[('man','Hero',None,[trim(Image.open(heroes+'man.png'))]),('woman','Heroine',None,women),
 ('goby','Small goby',P0[0],[f1[0],f2[0]]),('corsair','Tall fish corsair',P0[1],[f1[1],f2[1]]),('hammerhead','Hammerhead',P0[2],[f1[2],f2[2],h1[0],h2[0]]),
 ('lantern','Lantern fish with torch',P0[3],[h1[1],h2[1]]),('fish','Plain fish-man, an extra',None,[f1[3],f2[3]]),('duellist','Duellist or captain',P1[0],[D0[0],D1[0],BO[0]]),
 ('mermaid','Mermaid',P1[1],[E1[0],E2[0],D0[1],D1[2]]),('parrot','Parrot',P1[2],[B0,D1[1],TH[2]]),('chest','Chest with teeth',None,[E1[1],E2[1],TH[0]]),
 ('kraken','Kraken, the final boss',None,[BO[1]]),('cannon','Cannon',None,[TH[1]]),('others','Earlier ones: sailor, skeleton, gunman, goblin, cook',None,CR+[TH[3]])]
# what was changed after the first choice (make/pirate_final.py): it gets the next letters
new=lambda *n:[trim(Image.open(heroes+('' if i=='woman' else 'chosen/')+i+'.png').convert('RGBA')) for i in n]
women4=trim(Image.open(heroes+'hair/4.png'))
NEW={'woman':[women4,trim(Image.open(heroes+'hair/5.png')),trim(Image.open(heroes+'hair/6.png'))],'goby':new('goby-orange','goby-purple','goby-blue','goby-green'),'corsair':new('corsair'),'hammerhead':new('hammerhead-old','hammerhead-bulging','hammerhead-side'),
 'lantern':new('lantern-spotted','lantern-purple','lantern-blue','lantern-rust'),'fish':new('fish-man'),'duellist':new('captain'),'mermaid':new('mermaid','mermaid-2','mermaid-3','mermaid-4'),'parrot':new('parrot-hat')}
os.makedirs(OUT+'img',exist_ok=True);out=[]
G.append(('bomber','Little fish-man with a bomb',None,[]));NEW['bomber']=new('bomber-old','bomber','bomber-green','bomber-blue','bomber-purple')
G.insert(5,('clumsy','Clumsy hammerhead',None,[h2[0]]))
# and what came in the last round, which the page marks as new
ROUND3={'woman':new('woman'),'hammerhead':new('hammerhead')}
for id,name,demo,v in G:
    e={'id':id,'name':name,'v':[]}
    v=v+NEW.get(id,[])
    if id in ROUND3:e['fresh']=len(v) if ROUND3[id] else 0;v=v+ROUND3[id]
    for n,a in zip('ABCDEFGHIJ',v):a.save(OUT+f'img/{id}-{n}.png',optimize=True);e['v'].append(a.size)
    if demo:demo.save(OUT+f'img/{id}-demo.png',optimize=True);e['demo']=demo.size
    out.append(e)
open(OUT+'versions.js','w').write('// Made by _sprites/make/pirate_picker.py: every figure, with the size of each of its versions\nexport const FIGURES = '+json.dumps(out,indent=1).replace('\n   ','').replace('],[','], [')+';\n')
