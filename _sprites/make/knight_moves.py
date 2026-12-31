"""the knight's own moves (attack.py, jump.py, hurt.py, fall.py, last.py, more.py) as poses of the one rig (hero_rig.py), so that every other outfit can do them
too, with the same pictures, the same times and the feet on the same places. His own pictures of them are not made from this: they are the ones that were approved.
A pose here keeps the name of the move in the first world (character.js)."""
from hero_rig import *
import attack as a,jump as j,run as r_,hurt as u,fall as f,last as l,more as o
deg=lambda v:dict(v=math.degrees(math.atan2(v[1],v[0])),vk=min(1,math.hypot(*v)))
low=lambda t:max(spin(x+1,y+5.6,t)[1] for x,y in((-4.8,0),(7.8,0),(-4.8,-5)))
UP=4                                      # the shoulders of who wears no armour are so much lower than the knight's
def joint(hx,up,turn,far):                # the top of a leg: from the hips, which are hx from rest and up above the ground
    t=math.radians(turn);return hx+1+(6 if far else -5)*math.cos(t),-up-1-(6 if far else -5)*math.sin(t)*.5
def air(h,x,y,t):return (h[0]+x,max(0,-1-low(t)-(h[1]+y)),t)
def turned(p,flat=1):
    """a pose of last.py and more.py"""
    k,d,hx,up,near,far,hd,v,fh,sc,turn,fl,closed,ms=p;q=dict(b=-d,h=.3*d if abs(d)>8 else 0,x=hx,y=30-up,arm=hd,hold='sword',**deg(v),face='shut' if closed else '',co=10 if k==4 else 0,fe=5 if k==4 else 0,ta=5 if k==4 else 0)
    for n,foot,fa in(('nl',near,0),('fl',far,1)):q[n]=(foot[0]+1,0,foot[1]) if len(foot)==2 else air(joint(hx,up,d,fa),*foot)
    q['fa']=(fh[0]+1,fh[1]-122+UP);q['shield']=(sc[0]-fh[0],sc[1]-fh[1],-turn,fl);return q,ms
def moves():
    M={}
    put=lambda n,k,**x:M.__setitem__(n,{'f':[(dict(q),ms) for q,ms in k],'loop':False,**x})
    # ---- attack.py
    A=[None]
    for i,p in enumerate(a.POSE):
        if p is None:continue
        k,lean,dip,step,(h,v),tr,ms=p;q=dict(b=lean*1.4,h=-lean,x=lean,y=dip,nl=(-11,0,0),fl=(11+step,0,0),arm=h,hold='sword',**deg(v),co=8 if k==4 else 2,fe=5 if k==4 else 0,face='grit' if 1<i<5 or 8<i<12 else '')
        if tr is not None:(h0,v0)=a.eight(tr);q['trail']=1;q['_from']={**q,'arm':h0,**deg(v0)}
        A.append((q,ms))
    for n in('one','two'):put(n,[A[i] for i in a.MOVES[n]])
    # ---- jump.py
    J=[]
    for k,lean,dip,near,far,hd,v,ms in j.P[1:]:
        q=dict(b=lean*1.6,h=-lean,x=lean*.6,y=dip,arm=hd,hold='sword',**deg(v),co=22 if k==4 else 4,fe=8 if k==4 else 0,ta=10 if k==4 else 0)
        for n,x0,x1,(x,y,t) in(('nl',-9.500,-4.5,near),('fl',11.500,8.5,far)):q[n]=(x0+y,0,t) if x==j.G else (lambda z:(z[0],max(0,z[1]-0),z[2]))(air((x1+lean,-31.5+dip),x,y,t))
        J.append((q,ms))
    for i in(2,3,4,5,6):J[i][0]['farm']=(10,10)
    put('jump',J,air=j.AIR,up=38)
    # ---- hurt.py: propped up on the hand, as he is
    H=[]
    for i,p in enumerate(u.P):
        if p is None:continue
        k,d,hx,up,near,far,hd,v,ms=p;fl=max(0,min(1,(d-15)/30));b=d;h0,h1=joint(hx,up,d,0),joint(hx,up,d,1)
        q=dict(b=-b,h=4*fl,x=hx,y=30-up,nl=air(h0,*near),fl=air(h1,*far),arm=(-11,14.5) if 5<=i<10 else (-15,8) if i==4 else hd,farm=(12,-6) if i<4 else (6,14),hold='sword',**deg(v),face='ouch' if i<4 else 'shut' if i<10 else '',co=(-12,-26,-40,50,60)[i-1] if i<6 else 60 if i<10 else 12,fe=16 if i<4 else -10*fl,ta=-10*fl)
        if i in u.STARS:q['fx']=('stars',u.STARS[i]*2)
        H.append((q,ms))
    for n,k in u.MOVES.items():put(n,[H[i-1] for i in k],**({'loop':True} if n=='dazed' else {}))
    # ---- fall.py: only the two in the air; the climb is in hero_moves.py already (as_knight)
    F=[]
    for k,d,_,at,near,far,hd,fh,v,_,ms in f.P[:2]:
        hx,up=at[0]-121,121-at[1];F.append((dict(b=-d,h=.4*d,x=hx,y=30-up,nl=air(joint(hx,up,d,0),*near),fl=air(joint(hx,up,d,1),*far),arm=hd,farm=fh,hold='sword',**deg(v),face='o',co=26,ta=16,fe=10),ms))
    put('fall',F)
    # ---- last.py, more.py
    L=[None]+[turned(p) for p in l.A[1:]];first=dict(shield=None)
    for i,(q,_) in enumerate(L[1:],1):
        if i<14:q['block']=1
        else:q['shield']=None
        if i in l.SPARK:x,y=l.SPARK[i];q['fx']=('spark',(x+1,y-122+UP),i==6)
        if i in(5,6):q['face']='grit'
        if 14<=i<21:q.update(face='glad' if i>14 else 'smile',fe=(-6,8,10,-4,-8,3,-3)[i-14],ta=(-6,8,12,-4,-8,3,-3)[i-14])
        if 22<=i:q.update(face='ouch' if i in(22,23,25) else 'shut',fe=4,co=4)
        if i>=26:q.pop('fa');q.update(farm=(q['arm'][0]-8,q['arm'][1]+1),h=-6 if i in(26,28) else -2)
    for n,k in l.MOVES.items():put(n.strip('_'),[L[i] for i in k])
    N=[None]
    for i,p in enumerate(o.A[1:],1):
        if i>=o.FIRST:
            k,d,hx,up,near,far,hd,v,fh,sc,turn,fl,closed,ms=p;q,ms=turned((k,d,hx,up,(0,0),(0,0),hd,v,fh,sc,turn,fl,closed,ms));q.update(nl=(near[0]+1,near[1],near[2]),fl=(far[0]+1,far[1],far[2]),block=1)
        else:
            q,ms=turned(p);q['shield']=None
            if i in o.WIND:q['fx']=('wind',o.WIND[i]);q['co']=34;q['ta']=20;q['fe']=12
            if i in(10,11):q['fx']=('bang',4 if i==10 else 7);q['flip']='head';q['face']='o'
        N.append((q,ms))
    for n,k in o.MOVES.items():put(n,[({**N[i][0],'out':.2},N[i][1]) if n=='march' else N[i] for i in k],**({'loop':True,'step':o.STEP} if n=='march' and hasattr(o,'STEP') else {}))
    # He never puts the sword away in the first world, so nobody does: standing, walking, passing the time (k-… in hero_moves.py, for them without a shield), and at the hole
    import hero_moves as hm
    H=hm.moves();own=dict(block=0,shield=None)
    M['idle']=dict(H['k-idle'],f=[({**q,**own},ms) for q,ms in H['k-idle']['f']]);M['walk']=dict(f=hm.walk('sword'),loop=True,step=H['walk']['step'])
    for n in('gaze','stretch','tap','twirl'):M[n]=dict(H['k-'+n],f=[({**q,**own},ms) for q,ms in H['k-'+n]['f']])
    for n in('edge','hang','climb'):
        last=len(H[n]['f']);M[n]=dict(H[n],f=[({**q,'hold':'sword','vk':1,'v':33*max(0,(i-last+3)/2) if n=='climb' else 0},ms) for i,(q,ms) in enumerate(H[n]['f'])])
    return {'w1-'+k:v for k,v in M.items()}
