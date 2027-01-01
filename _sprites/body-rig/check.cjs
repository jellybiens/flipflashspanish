// node check.cjs 3 : checks version 3 in every direction, four processes at a time, and writes check-3.json
const fs=require('fs'),{fork}=require('child_process'),p=__dirname+'/page/',[,,v='3',part]=process.argv;
if(part===undefined){let left=4,all={pictures:0,exact:0,faulty:0,faults:{}};for(let i=0;i<4;i++)fork(__filename,[v,i]).on('message',m=>{for(const k of['pictures','exact','faulty'])all[k]+=m[k];for(const k in m.faults)all.faults[k]=(all.faults[k]||0)+m.faults[k];if(!--left){fs.writeFileSync(__dirname+`/check-${v}.json`,JSON.stringify(all,null,1)+'\n');console.log(v,all)}});}
else{require(p+`poses${v<3?1:3}.js`);require(p+`rig${v}.js`);require(p+'check.js');const D=JSON.parse(fs.readFileSync(p+'body.json')),R=Rig.make(D),hs={},o={pictures:0,exact:0,faulty:0,faults:{}};for(const t of R.turn)hs[t]=R.render({view:t}).J.size;
const T=Object.values(Poses.TESTS),L=[...T];T.forEach((a,i)=>{const b=T[(i+1)%T.length];for(const u of[.25,.5,.75])L.push(Rig.mix(a,b,u))});for(const m of Object.values(Poses.MOVES))if(!m.spin)for(let i=0;i<m.n;i++)L.push(m.f(i/m.n));
R.turn.forEach((t,i)=>{if(i%4!==+part)return;const q=R.pick(t),S=D.views[q.i],W=R.W,CH='.0123456789abcdefghijklmnop',ink=new Set(S.extra.map(([x,y])=>y*W+(q.flip?W-1-x:x))),at=(x,y)=>CH.indexOf((S.px[y]||'')[q.flip?W-1-x:x]||'.')-1,s=R.render({view:t});let same=true;
for(let y=0;y<R.H;y++)for(let x=0;x<W;x++){const k=y*W+x,c=at(x,y);if(c>=0){if(s.px[k]!==c)same=false}else{let n=ink.has(k);for(let v=-1;v<2;v++)for(let u=-1;u<2;u++)if(at(x+u,y+v)>=0)n=true;if((s.px[k]>=0)!==n)same=false}}
if(same)o.exact++;
for(const a of L){const f=R.render({...a,view:t}),b=Check.check(f,R.W,R.H,hs[f.head.deg]);o.pictures++;if(b.length)o.faulty++;for(const x of b)o.faults[x.what]=(o.faults[x.what]||0)+1}});process.send(o)}
