"""looks for faults in the finished walks and the attack. Run in _sprites: python3 make/check.py"""
from PIL import Image
N4=((1,0),(-1,0),(0,1),(0,-1))
dark=lambda q:q[3] and max(q[:3])<30
SHEETS=(('walk/man',96,104,16),('walk/woman',96,104,16),('attack/man',160,128,16),('attack/woman',160,128,16),('jump/man',160,128,11),('jump/woman',160,128,11),('run/man',160,128,12),('run/woman',160,128,12),('hurt/man',208,128,13),('hurt/woman',208,128,13),('more/man',208,128,25),('more/woman',208,128,25),('last/man',208,128,30),('last/woman',208,128,30),('fall/man',208,128,14),('fall/woman',208,128,14))
def check(sheet):
    who,W,H,N=sheet;bad=0
    if who[:6]=='attack':   # without the trail of the blade, which has no line round it
        import attack;attack.use(who[7:]);a=Image.new('RGBA',(W*N,H))
        for i in range(N):a.paste(attack.picture(i,False),(i*W,0))
    elif who[:4] in('hurt','fall','last','more'):   # without the stars, which hang in the air
        import hurt,fall,last,more;m=dict(more=more,hurt=hurt,fall=fall,last=last)[who[:4]];a=Image.new('RGBA',(W*N,H))
        for i in range(N):a.paste(m.picture(who[5:],i,False),(i*W,0))
    else:a=Image.open(f'{who}.png')
    for i in range(N):
        p=a.crop((i*W,0,i*W+W,H)).load();out=[]
        px=[(x,y) for x in range(1,W-1) for y in range(1,H-1)]
        # (at the bottom the fall is cut off by the edge of the hole)
        if any(p[x,y][3] for x in range(W) for y in range(H) if x in(0,W-1) or y==0 or y==H-1 and who[:4]!='fall'):out.append('touches the edge')
        out+=[f'gap in the outline {q}' for q in px if p[q][3] and max(p[q][:3])>=40 and any(not p[q[0]+i,q[1]+j][3] for i,j in N4)]
        # parts: everything hangs together, and there are no pin holes
        def groups(ok,near):
            left={(x,y) for x in range(W) for y in range(H) if ok(p[x,y])}
            while left:
                st=[left.pop()];g=list(st)
                while st:
                    x,y=st.pop()
                    for i,j in near:
                        if (x+i,y+j) in left:left.remove((x+i,y+j));st.append((x+i,y+j));g.append((x+i,y+j))
                yield g
        N8=[(i,j) for i in(-1,0,1) for j in(-1,0,1) if i or j]
        out+=[f'loose piece {g[0]}' for g in list(groups(lambda q:q[3],N8))[1:]]
        out+=[f'pin hole {g[0]}' for g in groups(lambda q:not q[3],N4) if len(g)<4]
        # below the face: a pixel alone among four equal ones (the light on the shoulder plate may)
        out+=[f'lone pixel {q}' for q in px if q[1]>34 and p[q][3] and min(p[q][:3])<200 and p[q[0]+1,q[1]][3] and len({p[q[0]+i,q[1]+j] for i,j in N4})==1 and p[q]!=p[q[0]+1,q[1]] and not(dark(p[q]) and any(dark(p[q[0]+i,q[1]+j]) for i in(-1,1) for j in(-1,1)))]
        # the hem: nothing brown right above gold on the tunic
        out+=[f'leg over the hem {q}' for q in px if W==96 and 41<q[0]<60 and 64<q[1]<73 and p[q][3] and 90<p[q][0]<140 and p[q][0]>p[q][1]>p[q][2] and p[q[0],q[1]+1][0]>200 and p[q[0],q[1]+1][2]<140]
        for o in out:print(who,i+1,o,flush=True)
        bad+=len(out)
    return bad
def enemy(who):      # the enemies: from our own designs with more grain, and with loose things (the bow, once he drops it) and a string without a line round it
    bad=0;free=set()
    if who=='archer':import archer;L=archer.pictures();string=archer.C['w']
    elif who in('grey','dark'):import wolves;L=wolves.pictures(who);string=None
    elif who=='slinger':import slingers;L=slingers.pictures();string=slingers.BAND
    elif who=='mage':import mage;L=mage.pictures()[:11];string=None;free=set(mage.FIRE)       # (fire has no line; what comes after is light and smoke)
    else:import goblins;L=goblins.pictures(who);string=None
    W,H=L[0].size
    for n,im in enumerate(L):
        p=im.load();out=[];px=[(x,y) for x in range(1,W-1) for y in range(1,H-1)]
        if any(p[x,y][3] for x in range(W) for y in range(H) if x in(0,W-1) or y in(0,H-1)):out.append('touches the edge')
        out+=[f'gap in the outline {q}' for q in px if p[q][3] and max(p[q][:3])>=60 and p[q]!=string and p[q] not in free and any(not p[q[0]+i,q[1]+j][3] for i,j in N4)]
        out+=[f'pin hole {q}' for q in px if not p[q][3] and all(p[q[0]+i,q[1]+j][3] for i,j in N4)]
        out+=[f'loose pixel {q}' for q in px if p[q][3] and p[q] not in free and not any(p[q[0]+i,q[1]+j][3] for i in(-1,0,1) for j in(-1,0,1) if i or j)]
        for o in out:print(who,n+1,o,flush=True)
        bad+=len(out)
    return bad
if __name__=='__main__':      # the sheets side by side
    from multiprocessing import Pool
    with Pool() as p:e=p.map_async(enemy,['archer','small','middle','big','grey','dark','slinger','mage'],1);bad=sum(p.map(check,SHEETS,1))+sum(e.get())
    print('faults:',bad);raise SystemExit(bad>0)
