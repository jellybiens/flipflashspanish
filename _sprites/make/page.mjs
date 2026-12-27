// a page to look at the walk in the game's own scenery. Run in _sprites: node make/page.mjs out.html
import fs from 'fs';const {CH_THEMES:T,chLayerImage:I}=await import('../../src/features/adventure/arcade/themes.js');
const t=T.medieval,meta=JSON.parse(fs.readFileSync('walk/meta.json')),imgs=['man','woman'].map(h=>'data:image/png;base64,'+fs.readFileSync(`walk/${h}.png`).toString('base64'));
const layers=t.layers.map(l=>({w:l.w,h:l.h,y:l.y,s:l.speed,drift:l.drift?l.w/l.drift:0,deep:!!l.deep,img:I(l)}));
fs.writeFileSync(process.argv[2]||'walk/index.html',`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Knight walking test</title><style>
*{box-sizing:border-box}html,body{margin:0;height:100%}body{font:16px/1.4 system-ui,sans-serif;color:#1c2430;background:#6b4327;overflow:hidden}
#view{position:fixed;inset:0;overflow:hidden;background:${t.sky}}#stage{position:absolute;left:0;top:0;transform-origin:0 0}
.l{position:absolute;left:0;background-repeat:repeat-x}.l.deep{background-repeat:repeat}
#k{position:absolute;image-rendering:pixelated}
#bar{position:fixed;left:0;right:0;bottom:0;padding:12px 12px calc(12px + env(safe-area-inset-bottom));display:grid;gap:10px;max-width:520px;margin:auto}
.row{display:flex;gap:8px}button{flex:1;min-height:48px;border:0;border-radius:14px;background:#fffdf7;color:#1c2430;font:600 16px system-ui,sans-serif}
button[aria-pressed=true]{background:#5b3d86;color:#fff}button:focus-visible{outline:3px solid #ffd84a}
label{color:#fff;font-weight:600;display:grid;gap:4px}input{width:100%;height:32px;accent-color:#ffd84a}
</style></head><body><div id="view"><div id="stage"></div></div><div id="bar">
<label><span>Walking speed: <b id="v"></b></span><input id="s" type="range" min="8" max="30" value="14" aria-label="Walking speed"></label>
<div class="row"><button id="m" aria-pressed="true">Man</button><button id="w" aria-pressed="false">Woman</button></div>
<div class="row"><button id="p">Stop</button><button id="n">Next picture</button><button id="z" aria-pressed="false">Close-up</button></div></div><script>
const IM=${JSON.stringify(imgs)},L=${JSON.stringify(layers)},M=${JSON.stringify(meta)},U=68/94,$=i=>document.getElementById(i),st=$('stage');
const els=L.map(l=>{const e=document.createElement('div');e.className='l'+(l.deep?' deep':'');e.style.cssText='top:'+l.y+'px;height:'+(l.deep?600:l.h)+'px;width:2400px;background-size:'+l.w+'px '+l.h+'px';e.style.backgroundImage=l.img;st.append(e);return e});
const k=document.createElement('div');k.id='k';st.append(k);k.style.cssText='left:58px;width:'+M.w*U+'px;height:'+M.h*U+'px;top:'+(127-M.foot*U)+'px;background-size:'+M.w*M.n*U+'px '+M.h*U+'px';
let run=!matchMedia('(prefers-reduced-motion: reduce)').matches,f=0,d=0,air=0,was=0,big=false,who=0;
function fit(){const w=innerWidth,h=innerHeight,u=Math.min(w/185,h/300)*(big?2:1);st.style.transform='translate('+(big?w/2-(58+M.w*U/2)*u:0)+'px,'+(h*0.56-125*u)+'px) scale('+u+')'}
function draw(){const i=Math.floor(f)%M.n;k.style.backgroundPositionX=-i*M.w*U+'px';els.forEach((e,j)=>{const l=L[j];e.style.transform='translateX('+(-((d*l.s+air*l.drift)%l.w)-(big?l.w:0))+'px)'})}
function tick(t){const dt=Math.min(60,t-was);was=t;air+=dt/1000;if(run){const s=+$('s').value;f+=dt/1000*s;d+=dt/1000*s*M.step}draw();requestAnimationFrame(tick)}
const show=()=>{$('p').textContent=run?'Stop':'Walk';$('n').disabled=run;$('n').style.opacity=run?.5:1;k.style.backgroundImage='url('+IM[who]+')';$('v').textContent=$('s').value+' pictures a second'};
const pick=i=>{who=i;$('m').setAttribute('aria-pressed',!i);$('w').setAttribute('aria-pressed',!!i);show()};$('m').onclick=()=>pick(0);$('w').onclick=()=>pick(1);$('p').onclick=()=>{run=!run;show()};$('n').onclick=()=>{f=Math.floor(f)+1;d+=M.step};$('z').onclick=()=>{big=!big;$('z').setAttribute('aria-pressed',big);fit()};$('s').oninput=show;onresize=fit;fit();show();requestAnimationFrame(tick);
</script></body></html>`);
