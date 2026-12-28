// a page to walk through the scenery, with the spikes and the pit in the road. Run in _sprites: node make/world.mjs out.html
import fs from 'fs';
const json=f=>JSON.parse(fs.readFileSync(f)),png=f=>'data:image/png;base64,'+fs.readFileSync(f).toString('base64'),pair=m=>['man','woman'].map(h=>png(`${m}/${h}.png`)),U=68/94;
const S=Object.fromEntries(['jump','run','hurt','fall','more'].map(m=>[m,{...json(m+'/meta.json'),img:pair(m)}])),W=json('walk/meta.json'),O=S.fall.hole;
S.walk={...W,x:0,ms:Array(W.n).fill(70),moves:{walk:[...Array(W.n).keys()]},img:pair('walk')};
const T=json('traps/meta.json'),SPIKE=png('traps/spikes.png'),Z=json('scenery/meta.json'),L=Z.layers.map(l=>({w:l.w*U,h:l.h*U,y:l.y,s:l.speed,drift:l.drift?l.w*U/l.drift:0,deep:l.deep,img:`url(${png(`scenery/${l.id}.png`)})`}));
const BUTTONS=[[['walk','Walk'],['run','Run']],[['dash','Dash over spikes'],['spiked','Hit the spikes']],[['jump','Jump the pit'],['fall','Fall in']],[['m','Man'],['w','Woman'],['slow','Slow'],['z','Close-up']]];
fs.writeFileSync(process.argv[2],`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>World test</title><style>
*{box-sizing:border-box}html,body{margin:0;height:100%}body{font:16px/1.4 system-ui,sans-serif;color:#1c2430;background:#452b21;overflow:hidden}
#view{position:fixed;inset:0;overflow:hidden;background:${Z.sky}}#stage{position:absolute;left:0;top:0;transform-origin:0 0}
.l,.s{position:absolute;image-rendering:pixelated}.l{left:-400px;background-repeat:repeat-x;will-change:transform}.l.deep{background-repeat:repeat}#cut{position:absolute;left:0;top:-400px;width:2400px;height:${400+127+5*U}px;overflow:hidden}
#bar{position:fixed;left:0;right:0;bottom:0;padding:12px 12px calc(12px + env(safe-area-inset-bottom));display:grid;gap:8px;max-width:520px;margin:auto}
.row{display:flex;gap:8px}button{flex:1 1 auto;min-height:44px;padding:0 4px;border:0;border-radius:14px;background:#fffdf7;color:#1c2430;font:600 16px system-ui,sans-serif;white-space:nowrap}
button[aria-pressed=true]{background:#5b3d86;color:#fff}button:focus-visible{outline:3px solid #ffd84a}#c{margin:0;color:#fff;font-weight:700;text-align:center}
</style></head><body><div id="view"><div id="stage"></div></div><div id="bar"><p id="c" aria-live="polite"></p>
<div class="row"><button id="p">Stop</button><button id="b">◀ Back</button><button id="n">Next ▶</button></div>
${BUTTONS.map(r=>`<div class="row">${r.map(([i,n])=>`<button id="${i}">${n}</button>`).join('')}</div>`).join('\n')}</div><script>
const S=${JSON.stringify(S)},L=${JSON.stringify(L)},TR=${JSON.stringify(T)},U=68/94,$=i=>document.getElementById(i),st=$('stage'),KX=58,MID=93;
const add=(p,c)=>{const e=document.createElement('div');e.className=c;p.append(e);return e};
const els=L.map(l=>{const e=add(st,'l'+(l.deep?' deep':''));e.style.cssText='top:'+l.y+'px;height:'+(l.deep?600:l.h)+'px;width:2400px;background-size:'+l.w+'px '+l.h+'px';e.style.backgroundImage=l.img;return e});
const hole=add(st,'s'),spikes=add(st,'s'),cut=add(st,'');cut.id='cut';const K=add(cut,'s'),GW=${O.w}*U;
hole.style.cssText='width:'+GW+'px;height:${O.h*U}px;top:${127-(S.fall.foot-O.top)*U}px;background:url(${png('fall/hole.png')}) 0 0/100% 100%';
spikes.style.cssText='width:'+TR.w*U+'px;height:'+TR.h*U+'px;top:'+(127-TR.foot*U)+'px;background:url(${SPIKE}) 0 0/'+TR.w*TR.n*U+'px 100%';
// a film: parts one after the other, each with its pictures and how far the world moves in it (far), how high the knight is (high), how far from his place (off)
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),line=(p,u)=>{u=cl(u,0,1)*(p.length-1);const i=Math.min(p.length-2,Math.floor(u));return p[i]+(p[i+1]-p[i])*(u-i)};
const pics=(m,...l)=>l.flatMap(x=>S[m].moves[x].map(i=>[m,i,S[m].ms[i]])),sum=l=>l.reduce((s,q)=>s+q[2],0),many=(n,l)=>Array.from({length:n},()=>l).flat();
const walk=n=>{const l=many(n,pics('walk','walk')),v=S.walk.step/70;return{l,far:t=>v*t}},RV=S.run.step/42,runs=n=>{const l=many(Math.ceil(n/12),pics('run','run')).slice(0,n);return{l,far:t=>RV*t}};
const J=S.jump,FA=S.fall,EDGE=112,HOP=77;
const jump=()=>{const l=pics('jump','jump'),a=sum(l.slice(0,J.air[0]-1)),b=sum(l.slice(0,J.air[1]));return{l,far:t=>RV*Math.min(t,a)+HOP*cl((t-a)/(b-a),0,1)+RV*.45*Math.max(0,t-b),high:t=>{const u=cl((t-a)/(b-a),0,1);return J.up*4*u*(1-u)}}};
const LEAD=RV*sum(pics('jump','jump').slice(0,J.air[0]-1));
const fall=()=>{const l=[...pics('jump','jump').slice(0,4),...pics('fall','fall','hit','hang','hang','climb')],a=sum(l.slice(0,J.air[0]-1)),b=sum(l.slice(0,6)),c=sum(l.slice(0,17)),e=sum(l),REACH=EDGE+GW-6*U-(58+(FA.rim-FA.x)*U),CLIMB=(148-57-FA.x+6)*U;
 const far=t=>{const u=cl((t-c)/(e-c),0,1);return RV*Math.min(t,a)+REACH*cl((t-a)/(b-a),0,1)+CLIMB*u*u*(3-2*u)};return{l,far,off:t=>t>b?-(far(t)-LEAD-REACH):0,high:t=>{if(t>=b)return 0;const u=cl((t-a)/(b-a),0,1);return 4*17*u*(1-u)-30*u*u}}};
const dash=()=>{const l=pics('more','dash'),e=sum(l);return{l,far:t=>74*line([0,0,.12,.45,.8,.95,1,1],t/e)}};
const hurt=()=>{const l=pics('hurt','hurt','dazed','dazed','up'),b=sum(l.slice(0,3));return{l,far:t=>68*cl(t/b,0,1),high:t=>{const u=cl(t/b,0,1);return 30*4*u*(1-u)}}};
// the traps are where the knight will need them: way is how far he has gone when the part begins
const make=(name,parts,trap)=>{let t=0,d=0;const P=parts.map(q=>{const n={...q,t,d,len:sum(q.l)};t+=n.len;d+=q.far(n.len);return n});return{name,P,len:t,way:d,...(trap?trap(P):{})}};
const F={walk:make('Walk',[walk(8)]),run:make('Run',[runs(96)]),
 dash:make('Dash over spikes',[walk(4),dash(),walk(4)],P=>({x:P[1].d+MID+37,down:P[1].t-60,up:P[2].t+60,again:P[2].t+900})),
 spiked:make('Hit the spikes',[walk(5),hurt(),walk(4)],P=>({x:P[1].d+MID+4,down:P[1].t-300,up:P[1].t-60,again:P[1].t+900})),
 jump:make('Jump the pit',[walk(3),runs(16),jump(),walk(4)],P=>({gap:P[2].d+EDGE+LEAD})),
 fall:make('Fall in',[walk(3),runs(16),fall(),walk(4)],P=>({gap:P[2].d+EDGE+LEAD}))};
let run=!matchMedia('(prefers-reduced-motion: reduce)').matches,film='walk',T=0,base=0,air=0,was=0,slow=false,big=false,who=0;
const mod=(a,b)=>((a%b)+b)%b,at=(l,t)=>{let i=0,s=0;while(i<l.length-1&&t>=s+l[i][2])s+=l[i++][2];return i},cyc=(l,t)=>{const e=l.reduce((s,i)=>s+TR.ms[i],0);t=mod(t,e);for(const i of l){if(t<TR.ms[i])return i;t-=TR.ms[i]}return l[0]};
function state(f){const u=T-f.up;if(T<f.down||T>=f.again)return cyc(TR.moves.peek,T);if(u<0)return 0;return u<40?4:u<100?5:T>f.again-60?7:6}
const part=()=>F[film].P.filter(q=>q.t<=T).at(-1);
function draw(){const f=F[film],q=part(),t=T-q.t,[m,i]=q.l[at(q.l,t)],s=S[m],d=q.d+q.far(t),way=base+d;
K.style.left=KX-s.x*U+(q.off?q.off(t):0)+'px';K.style.top=527-s.foot*U+'px';K.style.width=s.w*U+'px';K.style.height=s.h*U+'px';K.style.backgroundSize=s.w*s.n*U+'px '+s.h*U+'px';K.style.backgroundPositionX=-i*s.w*U+'px';K.style.transform='translateY('+-(q.high?q.high(t):0)+'px)';if(K.dataset.s!=m+who){K.dataset.s=m+who;K.style.backgroundImage='url('+s.img[who]+')'}
hole.hidden=f.gap==null;hole.style.left=f.gap-d+'px';spikes.hidden=f.x==null;if(f.x!=null){spikes.style.left=f.x-d-TR.x*U+'px';spikes.style.backgroundPositionX=-state(f)*TR.w*U+'px'}
const l=stops(film),c=f.name+': picture '+(l.filter(q=>q<=T+1).length||1)+' of '+l.length;if($('c').textContent!=c)$('c').textContent=c;
els.forEach((e,j)=>{const l=L[j];e.style.transform='translateX('+-mod(way*l.s+air*l.drift,l.w)+'px)'})}
const memo={},stops=f=>memo[f]=memo[f]||F[f].P.flatMap(q=>{let s=q.t;return q.l.map(w=>(s+=w[2])-w[2])});
function tick(now){const dt=Math.min(60,now-was)/(slow?6:1);was=now;if(run){air+=dt/1000;T+=dt;if(T>=F[film].len){T-=F[film].len;base+=F[film].way}}draw();requestAnimationFrame(tick)}
const press=(i,on)=>$(i).setAttribute('aria-pressed',!!on);
function show(){$('p').textContent=run?'Stop':'Play';for(const i in F)press(i,film==i);press('m',!who);press('w',who);press('slow',slow);press('z',big)}
function fit(){const w=innerWidth,h=innerHeight,up=h-$('bar').offsetHeight,u=Math.min(w/185,h/300)*(big?1.55:1);st.style.transform='translate('+(big?w/2-MID*u:Math.max(0,(w-400*u)/2))+'px,'+(Math.min(h*.6,up-14*u)-127*u)+'px) scale('+u+')'}
function step(by){run=false;const l=stops(film),i=l.filter(q=>q<=T+1).length-1+by;if(i<0)base-=F[film].way;if(i>=l.length)base+=F[film].way;T=l[mod(i,l.length)]+.5;show()}
$('p').onclick=()=>{run=!run;show()};$('b').onclick=()=>step(-1);$('n').onclick=()=>step(1);
for(const i in F)$(i).onclick=()=>{const q=part();base+=q.d+q.far(T-q.t);film=i;T=0;show()};
[['m',0],['w',1]].forEach(([i,v])=>$(i).onclick=()=>{who=v;show()});$('slow').onclick=()=>{slow=!slow;show()};$('z').onclick=()=>{big=!big;show();fit()};onresize=fit;fit();show();requestAnimationFrame(tick);
</script></body></html>`);
