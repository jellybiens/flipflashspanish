"""puts the pirates into the game: the pictures of everybody in pirates/ cut to size and laid together, in assets/arcade/crew/, and where everything is on them in
src/features/adventure/arcade/pirate/crew-data.js. Run in _sprites after the other pirate scripts: python3 make/pirate_pack.py"""
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
import glob,json,os,shutil
OUT='../assets/arcade/crew';JS='../src/features/adventure/arcade/pirate/crew-data.js';WIDE=1024
HERO={'man':'pirate-man','woman':'pirate-woman','knight-man':'knight-man','knight-woman':'knight-woman',**{f'{o}-{b}':f'{o}-{b}' for o in('caveman','scifi','snow','desert','candy','mystic','diver','ki') for b in('man','woman')}}          # what they are called in the game, where the pirate was first; heroes.py
path=lambda n:'heroes/'+HERO[n] if n in HERO else 'pirates/'+n
def load(n):
    m=json.load(open(path(n)+'.json'))
    if n in HERO:m['moves']={k:v for k,v in m['moves'].items() if k[:3]!='w1-' and k[:2]!='k-'};m['n']=max(max(v['f']) for v in m['moves'].values())+1          # those are for the first world: pack.py
    return m
pic=lambda n:Image.open(path(n)+'.png').convert('RGBA')
def shelves(sizes,wide=WIDE):
    """the tallest first"""
    x=y=h=0;pos={}
    for n in sorted(range(len(sizes)),key=lambda n:-sizes[n][1]):
        w,q=sizes[n]
        if x+w>wide:x=0;y+=h+1;h=0
        pos[n]=(x,y);h=max(h,q);x+=w+1
    return pos,y+h
def lay(name,crops,pos,high):
    o=Image.new('RGBA',(WIDE,high),(0,0,0,0))
    for n,c in enumerate(crops):o.paste(c,pos[n])
    o.save(f'{OUT}/{name}.webp',lossless=True,quality=100,method=6,exact=False);return f'assets/arcade/crew/{name}.webp',o.size
def pack(job):
    """looks: the same figure in other colours; all of them have their pictures at the same places. cells: where each picture is in the drawing, with its foot"""
    name,looks,cells=job;ims=[pic(l) for l in looks];boxes=[];uniq={};order=[]
    for x,y,w,h,fx,fy in cells:
        cut=[im.crop((x,y,x+w,y+h)) for im in ims];bb=[c.getbbox() for c in cut if c.getbbox()]
        if not bb:boxes.append(-1);continue
        b=(min(q[0] for q in bb),min(q[1] for q in bb),max(q[2] for q in bb),max(q[3] for q in bb));cut=[c.crop(b) for c in cut];key=tuple(c.tobytes() for c in cut)+(b[0]-fx,b[1]-fy,cut[0].size)
        if key not in uniq:uniq[key]=len(order);order.append((cut,b[0]-fx,b[1]-fy))
        boxes.append(uniq[key])
    pos,high=shelves([o[0][0].size for o in order])
    src=[lay(l,[o[0][i] for o in order],pos,high)[0] for i,l in enumerate(looks)]
    fr=[[*pos[n],*o[0][0].size,o[1],o[2]] for n,o in enumerate(order)]
    return name,looks,src,fr,boxes,high
if __name__=='__main__':
    shutil.rmtree(OUT,ignore_errors=True);os.makedirs(OUT);os.makedirs(os.path.dirname(JS),exist_ok=True);jobs=[];meta={}
    looks={n:sorted((os.path.basename(f)[:-4] for f in glob.glob(f'pirates/{n}*.png')),key=len) for n in('bomber','cannon','captain','chest','clumsy','corsair','fishman','goby','hammerhead','lantern','mermaid','parrot')}
    looks.update({n:[n] for n in HERO});looks=dict(sorted(looks.items()))
    for n,l in looks.items():
        m=meta[n]=load(n);jobs.append((n,l,[((i%m['cols'])*m['w'],i//m['cols']*m['h'],m['w'],m['h'],m['x'],m['foot']) for i in range(m['n'])]))
    p=load('props');cells=[];at={}
    for n,q in p.items():at[n]=list(range(len(cells),len(cells)+len(q['f'])));cells+=[(x,y,q['w'],q['h'],q['x'],q['foot']) for x,y in q['f']]
    jobs.append(('props',['props'],cells))
    j=lambda v:json.dumps(v,separators=(',',':'));js='// Made by _sprites/make/pirate_pack.py; not to be changed by hand.\n// frames: [x, y, width, height, and where its corner is from the point between the feet]; looks: the sheet in every colour; hands: near x, y, far x, y, of every picture\nexport const CH_CREW = {\n';total=0
    with ThreadPoolExecutor(8) as ex:res=list(ex.map(pack,jobs))
    for name,l,src,fr,box,high in res:
        total+=sum(os.path.getsize('../'+s) for s in src);print(name,high,len(fr))
        if name=='props':moves={n:dict(f=[box[i] for i in at[n]],ms=q['ms'],loop=q['loop']) for n,q in p.items()};big=0;hands=None
        else:
            m=meta[name];big=m['w'];hands=m.get('hands');moves={k:{**{a:b for a,b in v.items() if a not in('up',)},'f':[box[i] for i in v['f']]} for k,v in m['moves'].items()}
            if hands:           # by the picture as it was numbered in the drawing
                hands=[[hands[i] for i in v['f']] for v in m['moves'].values()];hands=dict(zip(m['moves'],hands))
        js+=f'  {j(name) if "-" in name else name}: {{\n    looks: {j(dict(zip(l,src)))}, big: {j(big>230)},\n    frames: {j(fr)},\n'
        if hands:js+=f'    hands: {j(hands)},\n'
        js+='    moves: {\n'+''.join(f'      {j(k)}: {j(v)},\n' for k,v in moves.items())+'    },\n  },\n'
    open(JS,'w').write(js+'};\n');print(total//1024,'KB',os.path.getsize(JS)//1024,'KB js')
