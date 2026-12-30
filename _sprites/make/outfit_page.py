"""the pictures, times and joints for _outfit-tester/: run in _sprites after heroes.py and pack.py: python3 make/outfit_page.py"""
from PIL import Image
import importlib,json,re,shutil
from hero_rig import *
import hero_moves,knight_moves
O='../_outfit-tester/';D={}
SHOWN=('knight','pirate','caveman','scifi','snow','desert','candy','mystic','diver','ki')
M={**hero_moves.moves(),**knight_moves.moves()}
def bones(o,who,q):
    """every joint, from the middle of the feet: neck, hips, then shoulder, elbow, hand, and hip, ankle, near and far"""
    p=Pose(o,who,q);e,h=p.elbow(p.ns,p.nh,p.q['bend'],p.ne);f,g=p.elbow(p.fs,p.fh,p.q['fbend'],p.fe);l=[p.neck,p.hip,p.ns,e,h,p.fs,f,g,p.at(*p.J['nleg']),p.foot(p.q['nl'])[0],p.at(*p.J['fleg']),p.foot(p.q['fl'])[0]]
    return [round(v) for x,y in l for v in(x-OX,y-FOOT-p.q['lift'])]
GEAR=dict(knight=('sword','crossbow','shield','hat'),pirate=('cutlass','pistol','small shield','hat'),caveman=('club','sling','turtle shell','skull'),scifi=('sword of light','blaster','shield','goggles'),snow=('axe','sling','round shield','fur hat'),
    desert=('curved sword','throwing knives','round shield','headband'),candy=('lollipop or cupcake','candy blaster','biscuit shield','cream cap or strawberry'),mystic=('staff','magic','pointed shield','leaves or flower'),diver=('harpoon','harpoon gun','octopus shield','helmet'),ki=('blade of light','ball of light','ring of light','headband'))
def held(n,o,q):
    """what is in his hands and on his head"""
    q={**REST,**{k:v for k,v in q.items() if v is not None or k in MAYBE}};w,g,s,h=GEAR[n];nm=dict(sword=w,pistol=g,bottle='bottle',cracker='cracker',hat=h);far=nm.get(q['fhold']) or (s if o.has_shield(q) else 'empty')
    return f"Right hand: {nm.get(q['hold'],'empty')}. Left hand: {far}. Head: {h if q['hat'] else 'bare'}."
for n in SHOWN:
    o=importlib.import_module('outfit_'+n)
    for who in('man','woman'):
        k=f'{n}-{who}';m=json.load(open(f'heroes/{k}.json'));Image.open(f'heroes/{k}.png').save(f'{O}img/{k}.webp',lossless=True,method=5,exact=False);J=[None]*m['n'];T=[];G=[0]*m['n']
        for a,v in m['moves'].items():
            for i,(q,_) in zip(v['f'],M[a]['f']):J[i]=bones(o,who,q);t=held(n,o,q);T.append(t) if t not in T else 0;G[i]=T.index(t)
        D[k]=dict(cols=m['cols'],w=m['w'],h=m['h'],x=m['x'],foot=m['foot'],bones=J,held=G,says=T,moves={a:dict(f=v['f'],ms=v['ms'],loop=v['loop']) for a,v in m['moves'].items()})
for n in [a+'-'+b for a in SHOWN for b in('man','woman')]:          # from behind (hero_back.py)
    m=json.load(open(f'heroes/back-{n}.json'));Image.open(f'heroes/back-{n}.png').save(f'{O}img/back-{n}.webp',lossless=True,method=5,exact=False);D['back-'+n]={k:m[k] for k in('cols','w','h','x','foot')};D['back-'+n]['moves']={'back:'+a:dict(f=v['f'],ms=v['ms'],loop=v['loop']) for a,v in m['moves'].items()}
js=open('../src/features/adventure/arcade/sprite-data.js').read()          # the knight as he was drawn, in the first world
for who in('man','woman'):
    t=re.search(rf"^  '{who}': \{{ src: '[^']*', w: \d+, h: \d+, frames: (\[.*?\]\]), moves: \{{ (.*) \}} \}},$",js,re.M);fr=json.loads(t[1]);mv={a:json.loads(b) for a,b in re.findall(r"(\w+): (\[\[.*?\]\])",t[2])}
    shutil.copy(f'../assets/arcade/{who}.webp',f'{O}img/drawn-{who}.webp');same=dict(idle='idle',ready='ready',walk='walk',runsword='run')
    D['drawn-'+who]=dict(frames=fr,moves={**{'w1-'+a:dict(f=[q[0] for q in v],ms=[q[1] for q in v],loop=False) for a,v in mv.items()},**{a:dict(f=[q[0] for q in mv[b]],ms=[q[1] for q in mv[b]],loop=True) for a,b in same.items()}})
js=open('../src/features/adventure/arcade/pirate/crew-data.js').read()          # and the pirate as he is in the game now
for who in('man','woman'):
    t=js[js.index(f'\n  {who}: {{')+1:];t=t[:t.index('\n  },\n')];fr=json.loads(re.search(r'frames: (\[\[.*\]\]),',t)[1]);shutil.copy('../'+re.search(r'assets/[^"]*',t)[0],f'{O}img/live-{who}.webp')
    D['live-'+who]=dict(frames=fr,moves={a or b:{k:v for k,v in json.loads(c).items() if k in('f','ms','loop')} for a,b,c in re.findall(r'^      (?:"([\w-]+)"|(\w+)): (\{.*\}),$',t,re.M)})
open(O+'data.js','w').write('window.DATA='+json.dumps(D,separators=(',',':')))
print({k:len(v['moves']) for k,v in D.items()})
