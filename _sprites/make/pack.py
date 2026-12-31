"""puts the pictures into the game: each figure's moves cut to size and laid together on one sheet, in assets/arcade/, and where everything is on it in
src/features/adventure/arcade/sprite-data.js. Run in _sprites, after the other scripts: python3 make/pack.py"""
from PIL import Image
import json,os
from tone import tone
OUT='../assets/arcade';JS='../src/features/adventure/arcade/sprite-data.js';WIDE=1024
load=lambda f:json.load(open(f))
kept=set()
def save(im,name):
    f=f'{OUT}/{name}.webp';kept.add(f)
    seen=lambda i:[v if v[3] else 0 for v in i.convert('RGBA').get_flattened_data()] if hasattr(i,'get_flattened_data') else [v if v[3] else 0 for v in i.convert('RGBA').getdata()]
    if not(os.path.exists(f) and Image.open(f).size==im.size and seen(Image.open(f))==seen(im)):im.save(f,lossless=True,quality=100,method=6,exact=False)        # packing takes long: only what is new
    return f'assets/arcade/{name}.webp'
def sheet(name,parts):
    """parts: (picture, w, foot, x of the figure, {move: [(picture, ms), …]}). A frame is where it lies on the sheet, its size, and where its corner is from the point between the feet"""
    seen={};frames=[];moves={}
    for file,w,foot,x0,mv,*of in parts:
        cols,high=of or(10**6,0)          # so many pictures beside each other, and how high they are
        im=Image.open(file).convert('RGBA');px=im.load()
        for y in range(im.height):
            for x in range(im.width):
                if not px[x,y][3]:px[x,y]=(0,0,0,0)
        at={}
        for m,l in mv.items():
            out=[]
            for i,ms in l:
                if i not in at:
                    c=im.crop((i%cols*w,i//cols*high,i%cols*w+w,i//cols*high+(high or im.height)));b=c.getbbox()
                    if not b:at[i]=-1
                    else:
                        c=c.crop(b)
                        if name=='man':tone(c)
                        key=(c.size,c.tobytes(),b[0]-x0,b[1]-foot)
                        if key not in seen:seen[key]=len(frames);frames.append([c,b[0]-x0,b[1]-foot])
                        at[i]=seen[key]
                out.append([at[i],ms])
            moves[m]=out
    # on shelves, the tallest first
    x=y=h=0;pos={}
    for n in sorted(range(len(frames)),key=lambda n:-frames[n][0].height):
        c=frames[n][0]
        if x+c.width>WIDE:x=0;y+=h+1;h=0
        pos[n]=(x,y);h=max(h,c.height);x+=c.width+1
    o=Image.new('RGBA',(WIDE,y+h),(0,0,0,0))
    for n,(c,_,_) in enumerate(frames):o.paste(c,pos[n])
    o=o.crop((0,0,o.getbbox()[2],o.height))
    return dict(src=save(o,name),w=o.width,h=o.height,frames=[[*pos[n],c.width,c.height,ox,oy] for n,(c,ox,oy) in enumerate(frames)],moves=moves)
def part(d,f,extra=None,x=0,only=None,name={}):
    m=load(f'{d}/meta.json');mv={name.get(k,k):[(i,m['ms'][i]) for i in l] for k,l in m['moves'].items() if not only or k in only}
    return (f'{d}/{f}.png',m['w'],m['foot'],m.get('x',0)+x,{**mv,**(extra(m) if extra else {})})
S={}
os.makedirs(OUT,exist_ok=True)
for who in('man','woman'):         # 48: from the left of the picture of the walk to the middle of the figure
    W=load('walk/meta.json')
    H=load(f'heroes/knight-{who}.json');rests={k[2:]:[(i,ms) for i,ms in zip(v['f'],v['ms'])] for k,v in H['moves'].items() if k[:2]=='k-' and k!='k-idle'}
    S[who]=sheet(who,[(f'knights/{who}.png',80,96,-11+48,dict(stand=[(0,1000)])),(f'walk/{who}.png',W['w'],W['foot'],48,dict(walk=[(i,70) for i in range(W['n'])])),
        part('run',who,x=48),part('jump',who,x=48),part('attack',who,x=48,only=('one','two')),part('hurt',who,x=48),part('fall',who,x=48,name=dict(hit='edge')),part('last',who,x=48),part('more',who,x=48),part('idle',who,x=48),(f'heroes/knight-{who}.png',H['w'],H['foot'],H['x']-2,rests,H['cols'],H['h'])])
# Every other outfit in the first world (heroes.py): the moves of the knight under his names, and what it has of its own already. 2: in his pictures the middle is so much
# more to the left than in the rig; at the hole he hangs 4 from where the feet of the rig are
def outfit(n):
    m=load(f'heroes/{n}.json');M=m['moves'];p=lambda k:[(i,ms) for i,ms in zip(M[k]['f'],M[k]['ms'])];mv={k[3:]:p(k) for k in M if k[:3]=='w1-'}
    mv.update(stand=[(M['w1-idle']['f'][0],1000)],ready=p('ready'),run=p('runsword'),start=p('startsword'));hole={k:mv.pop(k) for k in('edge','hang','climb')}
    q=(f'heroes/{n}.png',m['w'],m['foot']);S[n]=sheet(n,[(*q,m['x']-2,mv,m['cols'],m['h']),(*q,m['x']-4,hole,m['cols'],m['h'])])
    S[n]['steps']={k:round(M[v]['step']*68/94,4) for k,v in(('walk','walk'),('run','runsword'))}
for n in[f'{o}-{b}' for o in('pirate','caveman','scifi','snow','desert','candy','mystic','diver','ki') for b in('man','woman')]:outfit(n)
flat=lambda m:{k:[(i,m['ms'][i]) for i in l] for k,l in m['moves'].items()}
m=load('enemies/archer/meta.json');S['archer']=sheet('archer',[('enemies/archer/moves.png',m['w'],m['foot'],m['x'],flat(m)),('enemies/archer/arrow.png',38,5,0,dict(arrow=[(0,100)]))])
G=load('enemies/goblins/meta.json')
for g,m in G.items():S['goblin-'+g]=sheet('goblin-'+g,[(f'enemies/goblins/{g}.png',m['w'],m['foot'],m['x'],flat(m))])
m=load('enemies/wolves/meta.json')
for w in('grey','dark'):S['wolf-'+w]=sheet('wolf-'+w,[(f'enemies/wolves/{w}.png',m['w'],m['foot'],m['x'],flat(m))]);S['wolf-'+w]['moves']['leap']=[[S['wolf-'+w]['moves']['run'][i-2][0],ms,up] for i,up,ms in m['leap']]
m=load('enemies/mage/meta.json');f,b=m['fire'],m['burst']
S['mage']=sheet('mage',[('enemies/mage/moves.png',m['w'],m['foot'],m['x'],flat(m)),('enemies/mage/fire.png',f['w'],f['h']//2,f['w']//2,dict(fire=[(i,f['ms']) for i in range(f['n'])])),('enemies/mage/burst.png',b['w'],b['w']//2,b['w']//2,dict(burst=[(i,b['ms']) for i in range(b['n'])]))])
m=load('enemies/slingers/meta.json')
for c in('blue','orange','violet'):S['slinger-'+c]=sheet('slinger-'+c,[(f'enemies/slingers/{c}.png',m['w'],m['foot'],m['x'],flat(m)),('enemies/slingers/stone.png',8,4,4,dict(stone=[(0,100)]))])
m=load('traps/meta.json');O=load('fall/meta.json')['hole'];hw,hh=Image.open('fall/hole.png').size
S['traps']=sheet('traps',[('traps/spikes.png',m['w'],m['foot'],m['x'],{**flat(m),'flat':[(0,300)]}),('fall/hole.png',hw,load('fall/meta.json')['foot']-O['top'],hw//2,dict(hole=[(0,1000)]))])
Z=load('scenery/meta.json');L={}
os.makedirs(OUT+'/scenery',exist_ok=True)
for l in Z['layers']:L[l['id']]=dict(src=save(Image.open(f"scenery/{l['id']}.png").convert('RGBA'),'scenery/'+l['id']),w=l['w'],h=l['h'],y=l['y'],speed=l['speed'],**({'drift':l['drift']} if l['drift'] else {}),**({'deep':True} if l['deep'] else {}))
Z=load('scenery/places/meta.json');Y=load('scenery/pirate/meta.json');F={}          # what is different in each place of the map, and what moves there; a picture that two places share is only there once
os.makedirs(OUT+'/places',exist_ok=True)
for f in sorted({l['file'] for p in Z['places'].values() for l in p.values()}|{l['file'] for l in Z['live'].values()}):F[f]=save(Image.open(f'scenery/places/{f}.png').convert('RGBA'),'places/'+f)
os.makedirs(OUT+'/pirate',exist_ok=True)          # and the same for the pirate world (pirate_places.py)
for f in sorted({l['file'] for p in Y['places'].values() for l in p.values()}|{l['file'] for l in Y['live'].values()}):F[f]=save(Image.open(f'scenery/pirate/{f}.png').convert('RGBA'),'pirate/'+f)
for f in os.listdir(OUT+'/pirate'):
    if f'{OUT}/pirate/{f}' not in kept:os.remove(f'{OUT}/pirate/{f}')
for k in('skies','places','live'):Z[k].update(Y[k])
# Where the sea begins behind the road, for who leaps into it (pirate/world.js): every 8 pixels of the shore so many pixels above the feet, and 0 where something stands before the water; then what stands by the roadside, which hides it too
def coast(p):
    q={**Y['places']['pirate'],**Y['places'][p]};out=[]
    if q['forest']['speed']==1:out.append([43])        # on board: over the rail
    for n in('forest','roadside')[len(out):]:
        l=q[n];a=Image.open(f"scenery/pirate/{l['file']}.png").convert('RGBA').split()[3].load();foot=(127-l['y'])/(68/94);H=l['h'];v=[]
        for x in range(l['w']):
            if n=='forest':
                y=H-1
                while y>=0 and a[x,y]:y-=1
                v.append(H-1-y)
            else:v.append(next((round(foot-y) for y in range(H) if a[x,y]),0))
        if n=='roadside':out.append([int(max(v[i:i+8])>(46 if out[0]==[43] else 30)) for i in range(0,len(v),8)]);continue
        low=sorted(v)[len(v)//10]+8;rise=foot-H
        out.append([22]*(l['w']//8) if p=='jetty' else [round(sorted(v[i:i+8])[4]+rise) if max(v[i:i+8])<=low else 0 for i in range(0,len(v),8)])        # at the jetty it is all water up to the harbour wall
    return dict(at=out[0],speed=q['forest']['speed'],near=out[1])
PL={p:{n:dict(src=F[l['file']],w=l['w'],h=l['h'],y=l['y'],speed=l['speed'],**({'drift':l['drift']} if l['drift'] else {}),**({'deep':True} if L[n].get('deep') else {}),**({'live':[[v['id'],v['x'],v['y'],v['ms']] for v in l['live']]} if l['live'] else {})) for n,l in q.items()} for p,q in Z['places'].items()}
js='// Made by _sprites/make/pack.py; do not change it by hand.\n// A sheet: its picture, frames as [x, y, width, height on it, and where the corner is from the point between the feet], moves as [frame, milliseconds, lift].\n'
d=lambda v:json.dumps(v,separators=(',',':'))
js+='export const CH_SHEETS = {\n'+''.join(f"  '{k}': {{ src: '{v['src']}', w: {v['w']}, h: {v['h']}, frames: {d(v['frames'])}, moves: {{ {', '.join(f'{a}: {d(b)}' for a,b in v['moves'].items())} }}{', steps: '+d(v['steps']) if 'steps' in v else ''} }},\n" for k,v in S.items())+'};\n'
js+='// The layers of the scenery: size in pixels, y in units, speed against the road; drift: once round in so many seconds; deep: repeats downwards too.\nexport const CH_LAYERS = {\n'+''.join(f"  {d(k) if '-' in k else k}: {{ id: '{k}', "+', '.join(f"{a}: "+(f"'{b}'" if a=='src' else d(b)) for a,b in v.items())+' },\n' for k,v in L.items())+'};\n'
obj=lambda v:'{ '+', '.join(f"{a}: "+(f"'{b}'" if a=='src' else d(b)) for a,b in v.items())+' }'
key=lambda k:d(k) if '-' in k else k
js+='// The places of the map: the layers that are different there. live: what moves on a layer, [what, x, y in pixels, milliseconds a picture].\nexport const CH_PLACES = {\n'+''.join(f"  {key(p)}: {{\n"+(f"    air: '{Z['skies'][p]}',\n" if p in Z['skies'] else '')+''.join(f"    {n}: {obj(l)},\n" for n,l in q.items())+'  },\n' for p,q in PL.items())+'};\n'
js+='// Where the sea begins behind the road of the pirate world (pack.py, coast): at: every 8 pixels so many above the feet, 0 where something stands before it; near: 1 where something stands by the roadside.\nexport const CH_COASTS = {\n'+''.join(f"  {key(p)}: {obj(coast(p))},\n" for p in Y['places'] if 'forest' in Y['places'][p])+'};\n'
js+='// What moves in the scenery: n pictures side by side, each so big.\nexport const CH_LIVE = {\n'+''.join(f"  {key(k)}: {obj(dict(src=F[v['file']],w=v['w'],h=v['h'],n=v['n']))},\n" for k,v in Z['live'].items())+'};\n'
open(JS,'w').write(js)
print({k:(v['w'],v['h'],len(v['frames'])) for k,v in S.items()},len(js))
