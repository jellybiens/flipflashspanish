// node sheets.cjs 2 out : one spritesheet per move and version: a row per direction (0 to 180 degrees), 96 x 112 a picture, clear background
const fs=require('fs'),{execFileSync}=require('child_process'),p=__dirname+'/page/',v=process.argv[2],out=process.argv[3];require(p+`poses${v<3?1:3}.js`);if(v>3){require(p+'poses4.js');require(p+'moves4.js')}require(p+`rig${v}.js`);const D=JSON.parse(fs.readFileSync(p+'body.json')),R=Rig.make(D),T=R.turn.filter(t=>t<=180);fs.mkdirSync(out,{recursive:true});
for(const[k,m]of Object.entries(Poses.MOVES)){const A=[];for(const t of m.spin?[0]:T)for(let i=0;i<m.n;i++){const q=m.f(i/m.n);A.push(...Array.from(R.render(m.spin?q:{...q,view:t}).px,c=>c<0?255:c))}
execFileSync('python3',['-c',`
import sys,numpy as np
from PIL import Image
n=${m.n};P=[${D.pal.map(c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))).flat()}]
a=np.frombuffer(sys.stdin.buffer.read(),np.uint8).reshape(-1,n,${R.H},${R.W}).transpose(0,2,1,3);a=a.reshape(a.shape[0]*a.shape[1],-1).copy();a[a==255]=18
im=Image.fromarray(a,'P');im.putpalette(P+[0,0,0]);im.save('${out}/${k}.png',transparency=18,optimize=True)`],{input:Buffer.from(A)})}
