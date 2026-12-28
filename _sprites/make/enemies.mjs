// a page to look at the enemies' moves, with a knight opposite, in the game's own scenery. Run in _sprites: node make/enemies.mjs out.html
import fs from 'fs';const {CH_THEMES:T,chLayerImage:I}=await import('../../src/features/adventure/arcade/themes.js');
const t=T.medieval,json=f=>JSON.parse(fs.readFileSync(f)),png=f=>'data:image/png;base64,'+fs.readFileSync(f).toString('base64');
const pair=m=>({...json(m+'/meta.json'),img:['man','woman'].map(h=>png(`${m}/${h}.png`))}),A=json('enemies/archer/meta.json'),L=json('last/meta.json').moves,H=json('hurt/meta.json').moves;
const S={archer:{...A,img:[png('enemies/archer/moves.png')]},last:pair('last'),hurt:pair('hurt'),stand:{w:80,h:96,n:1,foot:96,x:0,ms:[100],img:['man','woman'].map(h=>png(`knights/${h}.png`))}};
const V=104/1000,U=68/94,AX=134,KX=8,a=A.moves,sum=(m,l)=>l.reduce((s,i)=>s+S[m].ms[i],0),rep=(l,n)=>Array.from({length:n},()=>l).flat();
// a film: the archer's pictures, the knight's [sheet, picture, how long], the arrow's flights [from when, till when, from where, to where, height, how much it is turned]
const TIP=AX-(A.x-A.arrow.tip)*U,ROW=127-(A.foot-A.arrow.row)*U,HIT=KX+66,t0=n=>sum('archer',rep(a.aim,n)),fly=(x0,x1)=>Math.abs(x1-x0)/V;
const k=(m,l)=>l.map(i=>[m,i,S[m].ms[i]]),stand=ms=>[['stand',0,ms]],arch=l=>l.map(i=>[i,A.ms[i]]);
const F={};
F.aim={name:'Aims',a:arch(rep(a.aim,2)),k:stand(1e6),f:[]};
F.shoot={name:'Shoots',a:[...arch([...rep(a.aim,2),...a.shoot]),[a.shoot.at(-1),500]],k:stand(1e6),f:[[t0(2),t0(2)+fly(TIP,-40),TIP,-40,ROW,ROW,0]],go:1};
F.draw={name:'New arrow',a:arch([a.shoot.at(-1),a.shoot.at(-1),a.shoot.at(-1),...a.draw,...rep(a.aim,3)]),k:stand(1e6),f:[]};
F.hit={name:'Is hit',a:[...arch([...rep(a.aim,2),...a.hit,...a.lie]),[a.lie[0],700]],k:stand(1e6),f:[[t0(2)-250,t0(2),AX-10-250*V,AX-10,ROW+4,ROW+4,180]]};
{const s=t0(4),land=s+fly(TIP,HIT),p=L.parry,lead=sum('last',p.slice(0,1)),from=HIT+28,back=land+(AX-10-from)/V;
F.parry={name:'Parried!',a:[...arch([...rep(a.aim,4),...a.shoot]),[a.shoot.at(-1),back-s-sum('archer',a.shoot)],...arch([...a.hit,...a.lie]),[a.lie[0],900]],k:[...stand(land-lead),...k('last',p),...stand(1e6)],f:[[s,land,TIP,HIT,ROW,ROW,0],[land,back,from,AX-10,ROW-3,ROW+4,180]]};
const near=KX+44,hit=s+fly(TIP,near);F.late={name:'Too late',a:[...arch([...rep(a.aim,4),...a.shoot]),[a.shoot.at(-1),900],...arch([...a.draw,...rep(a.aim,6)])],k:[...stand(hit),...k('hurt',H.hurt),...k('hurt',H.dazed),...k('hurt',H.up),...stand(1e6)],f:[[s,hit,TIP,near,ROW,ROW,0]]}}
const arrow=png('enemies/archer/arrow.png'),b=fs.readFileSync('enemies/archer/arrow.png'),aw=b.readUInt32BE(16),ah=b.readUInt32BE(20);
const layers=t.layers.map(l=>({w:l.w,h:l.h,y:l.y,drift:l.drift?l.w/l.drift:0,deep:!!l.deep,img:I(l)}));
fs.writeFileSync(process.argv[2],`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Enemies test</title><style>
*{box-sizing:border-box}html,body{margin:0;height:100%}body{font:16px/1.4 system-ui,sans-serif;color:#1c2430;background:#6b4327;overflow:hidden}
#view{position:fixed;inset:0;overflow:hidden;background:${t.sky}}#stage{position:absolute;left:0;top:0;transform-origin:0 0}
.l{position:absolute;left:-400px;background-repeat:repeat-x}.l.deep{background-repeat:repeat}.s{position:absolute;image-rendering:pixelated}
#bar{position:fixed;left:0;right:0;bottom:0;padding:12px 12px calc(12px + env(safe-area-inset-bottom));display:grid;gap:8px;max-width:520px;margin:auto}
.row{display:flex;gap:8px}button{flex:1 1 auto;min-height:44px;padding:0 4px;border:0;border-radius:14px;background:#fffdf7;color:#1c2430;font:600 16px system-ui,sans-serif;white-space:nowrap}
button[aria-pressed=true]{background:#5b3d86;color:#fff}button:focus-visible{outline:3px solid #ffd84a}#c{margin:0;color:#fff;font-weight:700;text-align:center}
</style></head><body><div id="view"><div id="stage"></div></div><div id="bar"><p id="c" aria-live="polite"></p>
<div class="row"><button id="p">Stop</button><button id="b">◀ Back</button><button id="n">Next ▶</button></div>
<div class="row"><button id="parry">Parried!</button><button id="late">Too late</button></div>
<div class="row"><button id="aim">Aim</button><button id="shoot">Shoot</button><button id="draw">New arrow</button><button id="hit">Is hit</button></div>
<div class="row"><button id="m">Man</button><button id="w">Woman</button><button id="slow">Slow</button><button id="z">Close-up</button></div></div><script>
const S=${JSON.stringify(S)},F=${JSON.stringify(F)},L=${JSON.stringify(layers)},U=68/94,$=i=>document.getElementById(i),st=$('stage'),AX=${AX},KX=${KX};
const els=L.map(l=>{const e=document.createElement('div');e.className='l'+(l.deep?' deep':'');e.style.cssText='top:'+l.y+'px;height:'+(l.deep?600:l.h)+'px;width:2400px;background-size:'+l.w+'px '+l.h+'px';e.style.backgroundImage=l.img;st.append(e);return e});
const box=()=>{const e=document.createElement('div');e.className='s';st.append(e);return e},K=box(),A=box(),W=box();
W.style.cssText='width:${aw}px;height:${ah}px;transform-origin:0 0;background:url(${arrow})';
let run=!matchMedia('(prefers-reduced-motion: reduce)').matches,film='parry',T=0,air=0,was=0,slow=false,big=false,who=0;
const NAMES=['parry','late','aim','shoot','draw','hit'],len=f=>F[f].a.reduce((s,q)=>s+q[1],0),at=(l,t)=>{let i=0,s=0;while(i<l.length-1&&t>=s+l[i].at(-1))s+=l[i++].at(-1);return i};
// where Back and Next stop: whenever a picture changes, and four times in a flight
const stops=f=>{const o=new Set([0]),add=l=>{let s=0;for(const q of l){s+=q.at(-1);o.add(Math.round(s))}};add(F[f].a);add(F[f].k);for(const q of F[f].f)for(let i=0;i<4;i++)o.add(Math.round(q[0]+(q[1]-q[0])*i/4));return[...o].filter(q=>q<len(f)-5).sort((a,b)=>a-b).filter((q,i,l)=>!i||q-l[i-1]>4)};
function put(e,m,i,x,h){const s=S[m];e.style.width=s.w*U+'px';e.style.height=s.h*U+'px';e.style.left=x-s.x*U+'px';e.style.top=127-s.foot*U+'px';e.style.backgroundSize=s.w*s.n*U+'px '+s.h*U+'px';e.style.backgroundPositionX=-i*s.w*U+'px';if(e.dataset.s!=m+h){e.dataset.s=m+h;e.style.backgroundImage='url('+s.img[h]+')'}}
function draw(){const f=F[film],i=at(f.a,T),j=at(f.k,T);put(A,'archer',f.a[i][0],AX,0);put(K,f.k[j][0],f.k[j][1],KX,who);
const q=f.f.find(q=>T>=q[0]&&T<q[1]);W.hidden=!q;if(q){const u=(T-q[0])/(q[1]-q[0]),x=q[2]+(q[3]-q[2])*u,y=q[4]+(q[5]-q[4])*u;W.style.transform='translate('+x+'px,'+y+'px) scale('+(q[6]?-U:U)+','+U+') translate(0,-50%)'}
const l=stops(film),c=f.name+': picture '+(l.filter(q=>q<=T+1).length||1)+' of '+l.length;if($('c').textContent!=c)$('c').textContent=c;
els.forEach((e,j)=>{const l=L[j];e.style.transform='translateX('+-(air*l.drift%l.w)+'px)'})}
function tick(now){const dt=Math.min(60,now-was)/(slow?6:1);was=now;if(run){air+=dt/1000;T=(T+dt)%len(film)}draw();requestAnimationFrame(tick)}
const press=(i,on)=>$(i).setAttribute('aria-pressed',!!on);
function show(){$('p').textContent=run?'Stop':'Play';NAMES.forEach(i=>press(i,film==i));press('m',!who);press('w',who);press('slow',slow);press('z',big)}
function fit(){const w=innerWidth,h=innerHeight,up=h-$('bar').offsetHeight,u=Math.min(w/208,h/300)*(big?1.7:1);st.style.transform='translate('+(big?w/2-(AX-2)*u:(w-184*u)/2)+'px,'+(Math.min(h*.5,up-26*u)-(big?115:125)*u)+'px) scale('+u+')'}
function step(by){run=false;const l=stops(film);let i=l.filter(q=>q<=T+1).length-1;T=l[(i+by+l.length)%l.length]+.5;show()}
$('p').onclick=()=>{run=!run;show()};$('b').onclick=()=>step(-1);$('n').onclick=()=>step(1);NAMES.forEach(i=>$(i).onclick=()=>{film=i;T=0;show()});
[['m',0],['w',1]].forEach(([i,v])=>$(i).onclick=()=>{who=v;show()});$('slow').onclick=()=>{slow=!slow;show()};$('z').onclick=()=>{big=!big;show();fit()};onresize=fit;fit();show();requestAnimationFrame(tick);
</script></body></html>`);
