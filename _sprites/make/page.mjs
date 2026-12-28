// a page to look at the moves of both knights in the game's own scenery. Run in _sprites: node make/page.mjs out.html
import fs from 'fs';
const meta=JSON.parse(fs.readFileSync('walk/meta.json')),imgs=['man','woman'].map(h=>'data:image/png;base64,'+fs.readFileSync(`walk/${h}.png`).toString('base64'));
// the moves: of each sheet its sizes and the pictures of the man and of the woman
const K=['attack','jump','run','hurt','fall','last','more'],S=Object.fromEntries(K.map(m=>[m,{...JSON.parse(fs.readFileSync(m+'/meta.json')),img:['man','woman'].map(h=>'data:image/png;base64,'+fs.readFileSync(`${m}/${h}.png`).toString('base64'))}]));
const of=(m,...l)=>l.flatMap(x=>S[m].moves[x].map(i=>[m,i])),MV={run:of('run','run'),one:of('attack','one'),two:of('attack','two'),both:of('attack','both'),jump:of('jump','jump'),hurt:of('hurt','hurt','dazed','dazed','up'),fall:[['jump',1],['jump',2],['jump',3],['jump',4],...of('fall','fall','hit','hang','hang','climb')],block:of('last','raise','hold','hit','hold','lower'),parry:of('last','parry'),cheer:of('last','hop','hop','wave','wave','wave','sheathe'),beaten:of('last','beaten',...Array(4).fill('breath')),dash:of('more','dash'),look:of('more','look'),march:of('more','march')};
const O=S.fall.hole,HOLE='data:image/png;base64,'+fs.readFileSync('fall/hole.png').toString('base64');
const Z=JSON.parse(fs.readFileSync('scenery/meta.json')),layers=Z.layers.map(l=>({w:l.w*68/94,h:l.h*68/94,y:l.y,s:l.speed,drift:l.drift?l.w*68/94/l.drift:0,deep:l.deep,img:`url(data:image/png;base64,${fs.readFileSync(`scenery/${l.id}.png`).toString('base64')})`}));
fs.writeFileSync(process.argv[2]||'walk/index.html',`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Knight walking test</title><style>
*{box-sizing:border-box}html,body{margin:0;height:100%}body{font:16px/1.4 system-ui,sans-serif;color:#1c2430;background:#6b4327;overflow:hidden}
#view{position:fixed;inset:0;overflow:hidden;background:${Z.sky}}#stage{position:absolute;left:0;top:0;transform-origin:0 0}
.l{image-rendering:pixelated;position:absolute;left:0;background-repeat:repeat-x}.l.deep{background-repeat:repeat}
#g{position:absolute}#k,#a{position:absolute;image-rendering:pixelated}
#bar{position:fixed;left:0;right:0;bottom:0;padding:12px 12px calc(12px + env(safe-area-inset-bottom));display:grid;gap:7px;max-width:520px;margin:auto}
.row{display:flex;gap:8px}button{flex:1;min-height:44px;border:0;border-radius:14px;background:#fffdf7;color:#1c2430;font:600 16px system-ui,sans-serif}
button[aria-pressed=true]{background:#5b3d86;color:#fff}button:focus-visible{outline:3px solid #ffd84a}
#c{margin:0;color:#fff;font-weight:700;text-align:center}button{padding:0 4px;white-space:nowrap;flex:1 1 auto}label{color:#fff;font-weight:600;display:flex;gap:10px;align-items:center;white-space:nowrap}input{flex:1;min-width:0;height:32px;accent-color:#ffd84a}
</style></head><body><div id="view"><div id="stage"></div></div><div id="bar">
<label><span>Walk speed: <b id="v"></b></span><input id="s" type="range" min="8" max="30" value="14" aria-label="Walking speed"></label>
<p id="c" aria-live="polite"></p>
<div class="row"><button id="p">Stop</button><button id="b">◀ Back</button><button id="n">Next ▶</button></div>
<div class="row"><button id="walk">Walk</button><button id="run">Run</button><button id="jump">Jump</button><button id="hurt">Hurt</button><button id="fall">Fall</button></div>
<div class="row"><button id="block">Block</button><button id="parry">Parry</button><button id="cheer">Cheer</button><button id="beaten">Beaten</button></div>
<div class="row"><button id="dash">Dash</button><button id="look">Look back</button><button id="march">Shield walk</button></div>
<div class="row"><button id="one">Swipe 1</button><button id="two">Swipe 2</button><button id="both">Both</button></div>
<div class="row"><button id="m">Man</button><button id="w">Woman</button><button id="slow">Slow</button><button id="z">Close-up</button></div></div><script>
const IM=${JSON.stringify(imgs)},S=${JSON.stringify(S)},MV=${JSON.stringify(MV)},L=${JSON.stringify(layers)},M=${JSON.stringify(meta)},U=68/94,$=i=>document.getElementById(i),st=$('stage');
const els=L.map(l=>{const e=document.createElement('div');e.className='l'+(l.deep?' deep':'');e.style.cssText='top:'+l.y+'px;height:'+(l.deep?600:l.h)+'px;width:2400px;background-size:'+l.w+'px '+l.h+'px';e.style.backgroundImage=l.img;st.append(e);return e});
const g=document.createElement('div');g.id='g';g.hidden=true;g.style.cssText='width:${O.w*68/94}px;height:${O.h*68/94}px;top:${127-(S.fall.foot-O.top)*68/94}px;image-rendering:pixelated;background:url(${HOLE}) 0 0/100% 100%';st.append(g);
const k=document.createElement('div');k.id='k';st.append(k);k.style.cssText='left:58px;width:'+M.w*U+'px;height:'+M.h*U+'px;top:'+(127-M.foot*U)+'px;background-size:'+M.w*M.n*U+'px '+M.h*U+'px';
// a move: a wider picture, laid so that the feet stay where they were
const GW=${O.w*68/94},a=document.createElement('div');a.id='a';st.append(a);a.hidden=true;const cl2=document.createElement('div');cl2.style.cssText='position:absolute;left:0;top:-400px;width:2400px;height:'+(400+127+5*U)+'px;overflow:hidden';st.append(cl2);cl2.append(a);
// what is shown: the walk (picture f) or a move (its picture n, for t milliseconds already). Stop holds either; Back and Next go one picture.
let run=!matchMedia('(prefers-reduced-motion: reduce)').matches,f=0,d=0,air=0,was=0,big=false,who=0,slow=false,move='walk',n=0,t=0;
// gx is the left edge of the gap, d0 how far the world had moved when the move began, want what comes at the gap: the jump or the fall
let gx=null,d0=0,want='';const HOP=77,EDGE=112,RUNUP=56,R=S.run,J=S.jump,V=R.step/R.ms[0];
const ms=(m,i)=>S[MV[m][i][0]].ms[MV[m][i][1]],till=(m,i)=>{let s=0;for(let q=0;q<i;q++)s+=ms(m,q);return s},len=m=>till(m,MV[m].length),since=()=>till(move,n)+(run?t:ms(move,n)/2);
const T0=till('jump',J.air[0]-1),T1=till('jump',J.air[1]),LEAD=V*T0,OUT=V*.45,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),line=(p,u)=>{u=cl(u,0,1)*(p.length-1);const i=Math.min(p.length-2,Math.floor(u));return p[i]+(p[i+1]-p[i])*(u-i)};
// the fall: it hits the edge at F1, is over the ground again from F2; REACH is from where they jump to where the edge is then, CLIMB the way they come up
const F1=till('fall',6),F2=till('fall',17),F3=len('fall'),REACH=EDGE+GW-6*U-(58+(S.fall.rim-S.fall.x)*U),CLIMB=(148-57-S.fall.x+6)*U;
// how far the world moves in a move, and how high the knight is
function far(T){if(move=='jump')return V*Math.min(T,T0)+HOP*cl((T-T0)/(T1-T0),0,1)+OUT*Math.max(0,T-T1);if(move=='fall'){const u=cl((T-F2)/(F3-F2),0,1);return V*Math.min(T,T0)+REACH*cl((T-T0)/(F1-T0),0,1)+CLIMB*u*u*(3-2*u)}if(move=='run')return V*T;if(move=='march')return S.more.step/75*T;if(move=='dash')return 74*line([0,0,.12,.45,.8,.95,1,1],T/len('dash'));return 0}
function high(T){if(move=='jump'){const u=cl((T-T0)/(T1-T0),0,1);return J.up*4*u*(1-u)}if(move=='fall'&&T<F1){const u=cl((T-T0)/(F1-T0),0,1);return 4*17*u*(1-u)-30*u*u}
if(move=='hurt'){const u=cl((T-ms('hurt',0))/(ms('hurt',1)+ms('hurt',2)),0,1);return 9*4*u*(1-u)}if(move=='cheer'){const hop=till('cheer',5),h=T%hop,b=ms('cheer',0),e=till('cheer',4),u=cl((h-b)/(e-b),0,1);return T<2*hop?S.last.up*4*u*(1-u):0}return 0}
function go(m){if(move!='walk')d=d0+far(since());move=m;n=t=0;d0=d}
function hop(){const m=want;want='';go(m);gx=d+EDGE+LEAD;show()}
const ALL=['walk','run','jump','hurt','fall','block','parry','cheer','beaten','dash','look','march','one','two','both'],NAME={dash:'Dash',look:'Look back',march:'Shield walk',block:'Block',parry:'Parry',cheer:'Cheer',beaten:'Beaten',walk:'Walk',run:'Run',one:'Swipe 1',two:'Swipe 2',both:'Both swipes',jump:'Jump',hurt:'Hurt',fall:'Fall'};
const mod=(a,b)=>((a%b)+b)%b,press=(i,on)=>$(i).setAttribute('aria-pressed',!!on);
function fit(){const w=innerWidth,h=innerHeight,up=h-$('bar').offsetHeight,u=Math.min(w/185,h/300)*(big?1.55:1);st.style.transform='translate('+(big?w/2-86*u:0)+'px,'+(Math.min(h*.5,up-26*u)-(big?115:125)*u)+'px) scale('+u+')'}
function draw(){const walk=move=='walk';if(!walk){const T=since(),[m,i]=MV[move][n],s=S[m];d=d0+far(T);a.style.left=58-s.x*U-(move=='fall'&&T>F1?d-d0-LEAD-REACH:0)+'px';a.style.top=527-s.foot*U+'px';a.style.width=s.w*U+'px';a.style.height=s.h*U+'px';a.style.backgroundSize=s.w*s.n*U+'px '+s.h*U+'px';a.style.backgroundPositionX=-i*s.w*U+'px';a.style.transform='translateY('+-high(T)+'px)';if(a.dataset.s!=m+who){a.dataset.s=m+who;a.style.backgroundImage='url('+s.img[who]+')'}}
if(gx!==null){g.style.left=gx-d+'px';if(gx-d<-GW-20)gx=null}g.hidden=gx===null;const i=mod(Math.floor(f),M.n),all=walk?M.n:MV[move].length;k.hidden=!walk;a.hidden=walk;k.style.backgroundPositionX=-i*M.w*U+'px';
const c=want?NAME[want]+': the gap is coming':NAME[move]+': picture '+((walk?i:n)+1)+' of '+all;if($('c').textContent!=c)$('c').textContent=c;
els.forEach((e,j)=>{const l=L[j];e.style.transform='translateX('+(-(mod(d*l.s+air*l.drift,l.w))-(big?l.w:0))+'px)'})}
function tick(now){const dt=Math.min(60,now-was)/(slow?6:1);was=now;if(run){air+=dt/1000;
if(move=='walk'){const s=+$('s').value;f+=dt/1000*s;d+=dt/1000*s*M.step;if(want&&gx-d<=EDGE+LEAD+RUNUP){go('run');show()}}
else{t+=dt;while(move!='walk'&&t>=ms(move,n)){t-=ms(move,n);if(++n>=MV[move].length){if(move=='run'||move=='march'){d0+=far(len(move));n=0}else{const x=t;n--;t=ms(move,n);const l=move=='look';go(l?'run':'walk');t=x;show();if(!l)break}}}
if(want&&move=='run'&&gx-d0-far(since())<=EDGE+LEAD)hop()}}draw();requestAnimationFrame(tick)}
function show(){$('p').textContent=run?'Stop':'Play';for(const i of ALL)press(i,want?i==want:move==i);press('m',!who);press('w',who);press('slow',slow);press('z',big);
k.style.backgroundImage='url('+IM[who]+')';$('v').textContent=$('s').value}
function step(by){run=false;if(move=='walk'){f=Math.floor(f)+by;d+=by*M.step}else{if(move=='run'||move=='march'){const q=n+by;d0+=q<0?-far(len(move)):q>=MV[move].length?far(len(move)):0}n=mod(n+by,MV[move].length);t=0}show()}
$('b').onclick=()=>step(-1);$('n').onclick=()=>step(1);$('p').onclick=()=>{run=!run;show()};
for(const i of ALL)$(i).onclick=()=>{want='';gx=null;const gap=i=='jump'||i=='fall';go(gap&&run?'walk':i);if(gap){want=i;if(run)gx=d+EDGE+LEAD+RUNUP+12;else hop()}show()};
[['m',0],['w',1]].forEach(([i,v])=>$(i).onclick=()=>{who=v;show()});
$('slow').onclick=()=>{slow=!slow;show()};$('z').onclick=()=>{big=!big;show();fit()};$('s').oninput=show;onresize=fit;fit();show();requestAnimationFrame(tick);
</script></body></html>`);
