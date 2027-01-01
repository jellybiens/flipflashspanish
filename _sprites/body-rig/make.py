import numpy as np,sys
from PIL import Image
from scipy.cluster.vq import kmeans2
exec(open('/tmp/claude-0/s/105436273069/scratchpad/rig17/grid.py').read().split('for b in B')[0])
def lines(d,N,lam):
    n=len(d);p=n/N;best=np.full((N+1,n+1),-1e9);prev=np.zeros((N+1,n+1),int);best[0,0]=0
    for k in range(1,N+1):
        for s in range(3,7):
            v=np.full(n+1,-1e9);v[s:]=best[k-1,:-s]+np.append(d,0)[np.arange(s,n+1)-1]-lam*(s-p)**2-.02*(np.arange(s,n+1)-k*p)**2
            m=v>best[k];best[k][m]=v[m];prev[k][m]=s
    L=[n];
    for k in range(N,0,-1):L.append(L[-1]-prev[k,L[-1]])
    return L[::-1]
def small(b,N,lam=.5):
    c=a[b[1]:b[3],b[0]:b[2]];p=(b[3]-b[1])/N;L=[]
    for ax,n in((0,N),(1,round((b[2]-b[0])/p))):
        d=np.abs(np.diff(c,axis=ax)).sum(2).sum(1-ax);L.append(lines(d/d.mean(),n,lam))
    R,C=L;o=np.zeros((len(R)-1,len(C)-1,3))
    for i in range(len(R)-1):
        for j in range(len(C)-1):
            q=c[R[i]:R[i+1],C[j]:C[j+1]];m=q[1:-1,1:-1] if min(q.shape[:2])>3 else q;m=m.reshape(-1,3)
            D=np.abs(m[:,None]-m[None]).sum(2).sum(1);o[i,j]=m[D.argmin()]
    return o
if __name__=='__main__':
    for N in map(int,sys.argv[1:]):
        S=[small(b,N) for b in B]
        W=64;im=np.zeros((2*(N+4),8*W,3),np.uint8);im[...,1]=255
        for i,o in enumerate(S):
            h,w=o.shape[:2];y=(i//8)*(N+4)+2;x=(i%8)*W+(W-w)//2;im[y:y+h,x:x+w]=o
        Image.fromarray(im).resize((im.shape[1]*5,im.shape[0]*5),0).save(X+f'n{N}.png')
