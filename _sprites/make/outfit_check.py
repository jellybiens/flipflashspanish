"""is an outfit complete? python3 make/outfit_check.py [knight|pirate|…] [folder for the test pictures]. Run in _sprites. heroes.py asks it before it makes anything.
It says what is missing, whether every pin is in its picture, and whether the figure holds together in the hard poses; and it draws those poses, for eyes to judge: a gap
is found here, an ugly shoulder is not."""
import sys,importlib
from hero_rig import *
import hero_moves,knight_moves
NEED=dict(ABOUT='what it is called, what it holds, what is loose',BLADE='how long the blade is',TOWARD='1: the blade may point at us',HILT_FIRST='1: the hilt lies under the hand',SHIELD_AT='where the shield is from the far hand',
    joints='where the parts meet',pieces='the parts',leg='thigh, shin and boot',arm='sleeve or skin, elbow and shoulder',hand='bare or gloved',sword='what is swung',ranged='what is shot with',shield='what is held up',has_shield='when it is seen',behind='what is behind the body',trunk='body and head')
JOINTS=dict(hip='body',near='body',far='body',neck='body',fleg='body',nleg='body',hat='hat')
PARTS=dict(body='chest, belly and hips in one, under the arms too',head='with neck, and the hat on',bare='the same without a hat, with hair',hat='alone, as it flies through the air')
FACES=('shut','glad','smile','o','ouch','grit')
# move and picture: what it shows
HARD=[('idle',0,'standing'),('walk',2,'a stride: gaps at hips and knees'),('run',4,'the longest stride'),('jump',3,'in the air'),('duck',1,'folded up: clothes and hat'),('climb',4,'on straight arms'),('w1-one',2,'the sword far back: shoulder'),
    ('w1-one',5,'the arm across the chest'),('w1-raise',1,'shield up'),('cheer',4,'arms above the head'),('hurt',2,'the body leans far back'),('lie',0,'on the back'),('w1-beaten',5,'on one knee'),('w1-dash',3,'as low and long as it gets'),('aim',0,'the far arm out, with what is shot'),('kick',5,'one leg out'),('swing',6,'both hands on a rope'),('catch',4,'no hat, and the hat above'),('w1-look',2,'the head the other way round')]
def loose(im):
    """pixels that do not hang on the figure"""
    on=np.asarray(im)[...,3]>0;seen=np.zeros_like(on);best=0;n=int(on.sum())
    for y,x in zip(*np.nonzero(on)):
        if seen[y,x]:continue
        st=[(y,x)];seen[y,x]=1;k=0
        while st:
            a,b=st.pop();k+=1
            for i in(-1,0,1):
                for j in(-1,0,1):
                    p,q=a+i,b+j
                    if 0<=p<on.shape[0] and 0<=q<on.shape[1] and on[p,q] and not seen[p,q]:seen[p,q]=1;st.append((p,q))
        best=max(best,k)
    return n-best
def check(name,out=None):
    bad=[];o=importlib.import_module('outfit_'+name);missing=[f'{k}: {v}' for k,v in NEED.items() if not hasattr(o,k)]
    if missing:return ['missing '+m for m in missing]
    A=o.ABOUT;bad+=[f'ABOUT has no {k}' for k in('name','after','gear','loose','own','swaps','back') if k not in A]+[f'nothing to {k} with' for k in('melee','block','ranged') if not A.get('gear',{}).get(k)]
    M={**hero_moves.moves(),**knight_moves.moves()};shots=[]
    for who in('man','woman'):
        J=o.joints(who);P=o.pieces(who);bad+=[f'{who}: no joint {k}' for k in JOINTS if k not in J]+[f'{who}: no part {k}: {v}' for k,v in PARTS.items() if k not in P]
        bad+=[f'{who}: no part {h}-{f}' for h in('head','bare') for f in FACES if f'{h}-{f}' not in P]+[f'{who}: no loose part {k}' for k in A['loose'] if k not in P]
        for k,p in JOINTS.items():
            if k in J and p in P:
                h,w=P[p].a.shape[:2];x,y=J[k]
                if not(0<=x<w and 0<=y<h):bad.append(f'{who}: the joint {k} is outside the picture of {p}')
        if bad:continue
        for move,i,what in HARD:
            q=dict(M[move]['f'][min(i,len(M[move]['f'])-1)][0]);q.update(trail=0,fx=None);im,_=picture(o,P,who,q);a=np.asarray(im)[...,3]>0;n=loose(im);shots.append(im)
            if n>(900 if move=='catch' else 6):bad.append(f'{who}, {move} {i} ({what}): {n} pixels hang in the air')
            if a[0].any() or a[:,0].any() or a[:,-1].any():bad.append(f'{who}, {move} {i} ({what}): it does not fit in the picture')
            if set(np.unique(np.asarray(im)[...,3]))-{0,255}:bad.append(f'{who}, {move} {i}: soft edges')
    if out and shots:sheet(shots,len(HARD)).save(f'{out}/{name}-hard.png')
    return bad
if __name__=='__main__':
    names=[a for a in sys.argv[1:] if '/' not in a and a!='.'] or ['knight','pirate'];out=next((a for a in sys.argv[1:] if '/' in a or a=='.'),None);wrong=0
    for n in names:
        b=check(n,out);wrong+=len(b);print(n,'is complete' if not b else 'is not complete:');[print('  -',x) for x in b]
    sys.exit(bool(wrong))
