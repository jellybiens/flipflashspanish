"""the pictures, times and joints for _outfit-tester/: run in _sprites after heroes.py and pack.py: python3 make/outfit_page.py"""
from PIL import Image
import importlib,json,re,shutil
from hero_rig import *
import hero_moves,knight_moves
O='../_outfit-tester/';D={}
M={**hero_moves.moves(),**knight_moves.moves()}
def bones(o,who,q):
    """every joint, from the middle of the feet: neck, hips, then shoulder, elbow, hand, and hip, ankle, near and far"""
    p=Pose(o,who,q);e,h=p.elbow(p.ns,p.nh,p.q['bend'],p.ne);f,g=p.elbow(p.fs,p.fh,p.q['fbend'],p.fe);l=[p.neck,p.hip,p.ns,e,h,p.fs,f,g,p.at(*p.J['nleg']),p.foot(p.q['nl'])[0],p.at(*p.J['fleg']),p.foot(p.q['fl'])[0]]
    return [round(v) for x,y in l for v in(x-OX,y-FOOT-p.q['lift'])]
for n in('knight','pirate'):
    o=importlib.import_module('outfit_'+n)
    for who in('man','woman'):
        k=f'{n}-{who}';m=json.load(open(f'heroes/{k}.json'));Image.open(f'heroes/{k}.png').save(f'{O}img/{k}.webp',lossless=True,method=5,exact=False);J=[None]*m['n']
        for a,v in m['moves'].items():
            for i,(q,_) in zip(v['f'],M[a]['f']):J[i]=bones(o,who,q)
        D[k]=dict(cols=m['cols'],w=m['w'],h=m['h'],x=m['x'],foot=m['foot'],bones=J,moves={a:dict(f=v['f'],ms=v['ms'],loop=v['loop']) for a,v in m['moves'].items()})
for n in('knight-man','knight-woman','pirate-man','pirate-woman'):          # from behind (hero_back.py)
    m=json.load(open(f'heroes/back-{n}.json'));Image.open(f'heroes/back-{n}.png').save(f'{O}img/back-{n}.webp',lossless=True,method=5,exact=False);D['back-'+n]={k:m[k] for k in('cols','w','h','x','foot')};D['back-'+n]['moves']={'back:'+a:dict(f=v['f'],ms=v['ms'],loop=v['loop']) for a,v in m['moves'].items()}
js=open('../src/features/adventure/arcade/sprite-data.js').read()          # the knight as he was drawn, in the first world
for who in('man','woman'):
    t=re.search(rf"^  '{who}': \{{ src: '[^']*', w: \d+, h: \d+, frames: (\[.*?\]\]), moves: \{{ (.*) \}} \}},$",js,re.M);fr=json.loads(t[1]);mv={a:json.loads(b) for a,b in re.findall(r"(\w+): (\[\[.*?\]\])",t[2])}
    shutil.copy(f'../assets/arcade/{who}.webp',f'{O}img/drawn-{who}.webp');same=dict(idle='idle',ready='ready',walk='walk',runsword='run')
    D['drawn-'+who]=dict(frames=fr,moves={**{'w1-'+a:dict(f=[q[0] for q in v],ms=[q[1] for q in v],loop=False) for a,v in mv.items()},**{a:dict(f=[q[0] for q in mv[b]],ms=[q[1] for q in mv[b]],loop=True) for a,b in same.items()}})
open(O+'data.js','w').write('window.DATA='+json.dumps(D,separators=(',',':')))
print({k:len(v['moves']) for k,v in D.items()})
