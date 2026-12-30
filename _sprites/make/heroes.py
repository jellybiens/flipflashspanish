"""makes every hero in every outfit: python3 make/heroes.py [knight|pirate] [man|woman] [move ...]. Run in _sprites. OUT=folder: somewhere else than heroes/"""
import json,sys,os,importlib
from multiprocessing import Pool
from hero_rig import *
import hero_moves,knight_moves
OUTFITS=('knight','pirate','caveman','scifi','snow','desert','candy','mystic','diver','ki');BODIES=('man','woman')
outfit=lambda n:importlib.import_module('outfit_'+n)
_P={}
def job(a):
    n,who,q=a;o=outfit(n)
    if (n,who) not in _P:_P[n,who]=o.pieces(who)
    return picture(o,_P[n,who],who,q)
key=lambda q:repr(sorted((k,v if not isinstance(v,dict) else {a:b for a,b in v.items() if a!='_from'}) for k,v in q.items() if k!='_from' or q.get('trail')))
def make(n,who,only=None,M=None):
    M=M or {**{k:v for k,v in hero_moves.moves().items() if n=='knight' or k[:2]!='k-'},**({} if n=='knight' else knight_moves.moves())};M=beats(outfit(n),M);todo=[];idx={};meta={}
    for name,m in M.items():
        if only and name not in only:continue
        fr=[]
        for q,ms in m['f']:
            k=key(q)
            if k not in idx:idx[k]=len(todo);todo.append((n,who,q))
            fr.append(idx[k])
        meta[name]={**{k:v for k,v in m.items() if k!='f'},'f':fr,'ms':[round(t) for _,t in m['f']]}
    with Pool() as p:im=p.map(job,todo,chunksize=4)
    return im,meta
if __name__=='__main__':
    a=sys.argv[1:];ns=[x for x in OUTFITS if x in a] or OUTFITS;bs=[x for x in BODIES if x in a] or BODIES;only=[x for x in a if x not in OUTFITS+BODIES];out=os.environ.get('OUT') or 'heroes';os.makedirs(out,exist_ok=True)
    from outfit_check import check
    for n in ns:
        bad=check(n)
        if bad:sys.exit(f'{n} is not complete (python3 make/outfit_check.py {n}):\n'+'\n'.join(bad))
        for who in bs:
            im,meta=make(n,who,only or None);pts=[p for _,p in im];im=[i for i,_ in im];sheet(im,16).save(f'{out}/{n}-{who}.png',optimize=True)
            json.dump(dict(w=W,h=H,cols=16,x=OX,foot=FOOT,n=len(im),hands=pts,moves=meta),open(f'{out}/{n}-{who}.json','w'));print(n,who,len(im),'pictures',len(meta),'moves')
