// a page to look at the walk and the sword attack in the game's own scenery. Run in _sprites: node make/page.mjs out.html
import fs from 'fs';const {CH_THEMES:T,chLayerImage:I}=await import('../../src/features/adventure/arcade/themes.js');
const t=T.medieval,meta=JSON.parse(fs.readFileSync('walk/meta.json')),imgs=['man','woman'].map(h=>'data:image/png;base64,'+fs.readFileSync(`walk/${h}.png`).toString('base64'));
const A=JSON.parse(fs.readFileSync('attack/meta.json')),AI='data:image/png;base64,'+fs.readFileSync('attack/man.png').toString('base64');
const layers=t.layers.map(l=>({w:l.w,h:l.h,y:l.y,s:l.speed,drift:l.drift?l.w/l.drift:0,deep:!!l.deep,img:I(l)}));
fs.writeFileSync(process.argv[2]||'walk/index.html',`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Knight walking test</title><style>
*{box-sizing:border-box}html,body{margin:0;height:100%}body{font:16px/1.4 system-ui,sans-serif;color:#1c2430;background:#6b4327;overflow:hidden}
#view{position:fixed;inset:0;overflow:hidden;background:${t.sky}}#stage{position:absolute;left:0;top:0;transform-origin:0 0}
.l{position:absolute;left:0;background-repeat:repeat-x}.l.deep{background-repeat:repeat}
#k,#a{position:absolute;image-rendering:pixelated}
#bar{position:fixed;left:0;right:0;bottom:0;padding:12px 12px calc(12px + env(safe-area-inset-bottom));display:grid;gap:10px;max-width:520px;margin:auto}
.row{display:flex;gap:8px}button{flex:1;min-height:48px;border:0;border-radius:14px;background:#fffdf7;color:#1c2430;font:600 16px system-ui,sans-serif}
button[aria-pressed=true]{background:#5b3d86;color:#fff}button:focus-visible{outline:3px solid #ffd84a}
#c{margin:0;color:#fff;font-weight:700;text-align:center}button{padding:0 4px}button:disabled{opacity:.5}label{color:#fff;font-weight:600;display:grid;gap:4px}input{width:100%;height:32px;accent-color:#ffd84a}
</style></head><body><div id="view"><div id="stage"></div></div><div id="bar">
<label><span>Walking speed: <b id="v"></b></span><input id="s" type="range" min="8" max="30" value="14" aria-label="Walking speed"></label>
<p id="c" aria-live="polite"></p>
<div class="row"><button id="p">Stop</button><button id="b">◀ Back</button><button id="n">Next ▶</button></div>
<div class="row"><button id="walk">Walk</button><button id="one">Swipe 1</button><button id="two">Swipe 2</button><button id="both">Both</button></div>
<div class="row"><button id="m">Man</button><button id="w">Woman</button><button id="slow">Slow</button><button id="z">Close-up</button></div></div><script>
const IM=${JSON.stringify(imgs)},L=${JSON.stringify(layers)},M=${JSON.stringify(meta)},U=68/94,$=i=>document.getElementById(i),st=$('stage');
const els=L.map(l=>{const e=document.createElement('div');e.className='l'+(l.deep?' deep':'');e.style.cssText='top:'+l.y+'px;height:'+(l.deep?600:l.h)+'px;width:2400px;background-size:'+l.w+'px '+l.h+'px';e.style.backgroundImage=l.img;st.append(e);return e});
const k=document.createElement('div');k.id='k';st.append(k);k.style.cssText='left:58px;width:'+M.w*U+'px;height:'+M.h*U+'px;top:'+(127-M.foot*U)+'px;background-size:'+M.w*M.n*U+'px '+M.h*U+'px';
// the attack: a wider picture, laid so that his feet stay where they were
const A=${JSON.stringify(A)},a=document.createElement('div');a.id='a';st.append(a);a.hidden=true;a.style.cssText='left:'+(58-A.x*U)+'px;width:'+A.w*U+'px;height:'+A.h*U+'px;top:'+(127-A.foot*U)+'px;background-size:'+A.w*A.n*U+'px '+A.h*U+'px;background-image:url(${AI})';
// what is shown: the walk (picture f) or a move (its picture n, for t milliseconds already). Stop holds either; Back and Next go one picture.
let run=!matchMedia('(prefers-reduced-motion: reduce)').matches,f=0,d=0,air=0,was=0,big=false,who=0,slow=false,move='walk',n=0,t=0;
const mod=(a,b)=>((a%b)+b)%b,press=(i,on)=>$(i).setAttribute('aria-pressed',!!on);
function fit(){const w=innerWidth,h=innerHeight,u=Math.min(w/185,h/300)*(big?1.55:1);st.style.transform='translate('+(big?w/2-(58+(A.w/2-A.x)*U)*u:0)+'px,'+(h*(big?.56:.5)-125*u)+'px) scale('+u+')'}
function draw(){const walk=move=='walk',i=walk?mod(Math.floor(f),M.n):A.moves[move][n],all=walk?M.n:A.moves[move].length;k.hidden=!walk;a.hidden=walk;
(walk?k:a).style.backgroundPositionX=-i*(walk?M.w:A.w)*U+'px';const c={walk:'Walk',one:'Swipe 1',two:'Swipe 2',both:'Both swipes'}[move]+': picture '+((walk?i:n)+1)+' of '+all;if($('c').textContent!=c)$('c').textContent=c;
els.forEach((e,j)=>{const l=L[j];e.style.transform='translateX('+(-(mod(d*l.s+air*l.drift,l.w))-(big?l.w:0))+'px)'})}
function tick(now){const dt=Math.min(60,now-was)/(slow?6:1);was=now;if(run){air+=dt/1000;
if(move=='walk'){const s=+$('s').value;f+=dt/1000*s;d+=dt/1000*s*M.step}
else{t+=dt;while(move!='walk'&&t>=A.ms[A.moves[move][n]]){t-=A.ms[A.moves[move][n]];if(++n>=A.moves[move].length){move='walk';n=t=0;show()}}}}draw();requestAnimationFrame(tick)}
function show(){$('p').textContent=run?'Stop':'Play';for(const i of ['walk','one','two','both'])press(i,move==i);press('m',!who);press('w',who);press('slow',slow);press('z',big);
for(const i of ['one','two','both'])$(i).disabled=!!who;k.style.backgroundImage='url('+IM[who]+')';$('v').textContent=$('s').value+' pictures a second'}
function step(by){run=false;if(move=='walk'){f=Math.floor(f)+by;d+=by*M.step}else{n=mod(n+by,A.moves[move].length);t=0}show()}
$('b').onclick=()=>step(-1);$('n').onclick=()=>step(1);$('p').onclick=()=>{run=!run;show()};
for(const i of ['walk','one','two','both'])$(i).onclick=()=>{move=i;n=t=0;show()};
[['m',0],['w',1]].forEach(([i,v])=>$(i).onclick=()=>{who=v;if(v&&move!='walk'){move='walk';n=t=0}show()});
$('slow').onclick=()=>{slow=!slow;show()};$('z').onclick=()=>{big=!big;show();fit()};$('s').oninput=show;onresize=fit;fit();show();requestAnimationFrame(tick);
</script></body></html>`);
