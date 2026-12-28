"""the woman's metal cuff, as in her first picture: it was lost on the way to the sprite. One drawing for each place of the arm in the walk"""
C={k:tuple(int(v[i:i+2],16) for i in(0,2,4))+(255,) for k,v in {'#':'040102','S':'9da5b3','w':'d5e1ee','s':'7c8496','c':'f0cda1','h':'c99a73'}.items()}
HANG='''.SwwSs.
SSwwSSs
SSwwSSs
SSwwSSs
#SwwSs#
...####'''
FORE='''.SS...
SwwSs.
SwwSSs
SwwSSs
SwSSs.
#####.'''
# picture of the walk: x and y of the first corner, the drawing
AT={0:(24,54,'''..Ss....
.SwSs#..
SwwSs##.
SwwSSss.
###SSss.
...###..
....h...'''),2:(25,55,'''.wSs...
SwwSs..
SwwSSss
SwwSSss
###Sss.
..c###.
....h..'''),4:(28,54,FORE.replace('#####.','######')),6:(30,55,HANG.replace('.SwwSs.','.SwwSs.')),8:(32,57,HANG),10:(30,57,HANG),12:(28,54,FORE),14:(26,53,'''.Sws...
SwwSs..
SwwSSss
SwwSSss
###Sss.
..h###.
....h..''')}
def put(im,x0,y0,s):
    p=im.load()
    for y,r in enumerate(s.split('\n')):
        for x,c in enumerate(r):
            if c!='.':p[x0+x,y0+y]=C[c]
def walk(im,i,bob):
    """bob(i): how low the body is in picture i"""
    r=i//2*2;x,y,s=AT[r];put(im,x,y+bob(i)-bob(r),s)
def stand(im):put(im,22,54,HANG)
