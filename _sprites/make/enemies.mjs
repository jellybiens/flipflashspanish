// a page to look at the enemies' moves, with a knight opposite, in the game's own scenery. Run in _sprites: node make/enemies.mjs out.html
import fs from 'fs';const {CH_THEMES:T,chLayerImage:I}=await import('../../src/features/adventure/arcade/themes.js');
const t=T.medieval,json=f=>JSON.parse(fs.readFileSync(f)),png=f=>'data:image/png;base64,'+fs.readFileSync(f).toString('base64');
const pair=m=>({...json(m+'/meta.json'),img:['man','woman'].map(h=>png(`${m}/${h}.png`))}),A=json('enemies/archer/meta.json'),L=json('last/meta.json').moves,H=json('hurt/meta.json').moves;
const GB=json('enemies/goblins/meta.json'),AT=json('attack/meta.json').moves,BIG={small:95,middle:101,big:114};
const S={...Object.fromEntries(Object.keys(GB).map(g=>[g,{...GB[g],img:[png('enemies/goblins/'+g+'.png')]}])),attack:pair('attack'),archer:{...A,img:[png('enemies/archer/moves.png')]},last:pair('last'),hurt:pair('hurt'),stand:{w:80,h:96,n:1,foot:96,x:-11,ms:[100],img:['man','woman'].map(h=>png(`knights/${h}.png`))}};
const V=104/1000,U=68/94,AX=134,KX=8,a=A.moves,sum=(m,l)=>l.reduce((s,i)=>s+S[m].ms[i],0),rep=(l,n)=>Array.from({length:n},()=>l).flat();
// a film: the archer's pictures, the knight's [sheet, picture, how long], the arrow's flights [from when, till when, from where, to where, height, how much it is turned]
const TIP=AX-(A.x-A.arrow.tip)*U,ROW=127-(A.foot-A.arrow.row)*U,HIT=KX+66,t0=n=>sum('archer',rep(a.aim,n)),fly=(x0,x1)=>Math.abs(x1-x0)/V;
const k=(m,l)=>l.map(i=>[m,i,S[m].ms[i]]),stand=ms=>[['stand',0,ms]],arch=l=>l.map(i=>[i,A.ms[i]]);
// so many rounds of the run that it is off the screen
const away=(g,x)=>rep(S[g].moves.run,Math.ceil((245-x)/(S[g].speed*U)/sum(g,S[g].moves.run)));
const F={};
F.aim={name:'Aims',a:arch(rep(a.aim,2)),k:stand(1e6),f:[]};
const LAND=c=>c%2?2:3;
F.shoot={name:'Shoots',a:[...arch([...rep(a.aim,2),...a.shoot]),[a.shoot.at(-1),500]],k:stand(1e6),f:[[t0(2),t0(2)+fly(TIP,-40),TIP,-40,ROW,ROW,0]]};
F.draw={name:'New arrow',a:arch([a.shoot.at(-1),a.shoot.at(-1),a.shoot.at(-1),...a.draw,...rep(a.aim,3)]),k:stand(1e6),f:[]};
F.hit={name:'Is hit',a:[...arch([...rep(a.aim,2),...a.hit,...a.lie]),[a.lie[0],700]],k:stand(1e6),f:[[t0(2)-250,t0(2),AX-10-250*V,AX-10,ROW+4,ROW+4,180]]};
{const s=t0(4),land=s+fly(TIP,HIT),p=L.parry,lead=sum('last',p.slice(0,1)),from=HIT+28,back=land+(AX-10-from)/V;
F.parry={name:'Parried!',a:[...arch([...rep(a.aim,4),...a.shoot]),[a.shoot.at(-1),back-s-sum('archer',a.shoot)],...arch([...a.hit,...a.lie]),[a.lie[0],900]],k:[...stand(land-lead),...k('last',p),...stand(1e6)],f:[[s,land,TIP,HIT,ROW,ROW,0],[land,back,from,AX-10,ROW-3,ROW+4,180]]};
const near=KX+44,hit=s+fly(TIP,near);F.late={name:'Too late',a:[...arch([...rep(a.aim,4),...a.shoot]),[a.shoot.at(-1),900],...arch([...a.draw,...rep(a.aim,6)])],k:[...stand(hit),...k('hurt',H.hurt),...k('hurt',H.dazed),...k('hurt',H.up),...stand(1e6)],f:[[s,hit,TIP,near,ROW,ROW,0]]};
const b4=[...arch([...rep(a.aim,4),...a.shoot]),[a.shoot.at(-1),500]];F.leaves={name:'Wrong answer',a:[...b4,...arch(away('archer',AX))],k:F.late.k,f:F.late.f,go:b4.reduce((q,w)=>q+w[1],0)};F.run={name:'Runs away',a:arch(away('archer',AX)),k:stand(1e6),f:[],go:0}}
const ALL={archer:{name:'Archer',x:AX,films:F,sheet:'archer'}};
// the goblins: as many swipes as in the lessons; in the swipe the blade is there at the picture LAND
for(const [g,cuts,name] of [['small',2,'Little goblin'],['middle',3,'Goblin'],['big',4,'Big goblin']]){const m=GB[g].moves,p=l=>l.map(i=>[i,GB[g].ms[i]]),len=l=>sum(g,l),f={};
f.idle={name:'Waits',a:p(m.idle),k:stand(1e6),f:[]};f.strike={name:'Smashes',a:p([...m.idle,...m.strike]),k:stand(1e6),f:[]};f.ouch={name:'Is struck',a:p([...m.idle,...m.ouch]),k:stand(1e6),f:[]};
f.fall={name:'Falls',a:[...p([...m.idle,...m.fall]),[m.fall.at(-1),500]],k:stand(1e6),f:[]};f.run={name:'Runs away',a:p(away(g,BIG[g])),k:stand(1e6),f:[],go:0};
{const a=[],kn=stand(len(m.idle));let T=len(m.idle),A0=0;for(let c=0;c<cuts;c++){const w=AT[c%2?'two':'one'],land=T+sum('attack',w.slice(0,LAND(c)));kn.push(...k('attack',w));T+=sum('attack',w);
// it waits until the blade is there
while(A0<land-1){const i=m.idle[a.length%m.idle.length],q=Math.min(GB[g].ms[i],land-A0);a.push([i,q]);A0+=q}
const l=c==cuts-1?m.fall:m.ouch;a.push(...p(l));A0+=len(l)}
f.win={name:'Beaten!',a:[...a,[m.fall.at(-1),1300]],k:[...kn,...stand(1e6)],f:[]}}
{const at=len(m.idle)+len(m.strike.slice(0,4)),run=len([...m.idle,...m.strike,...m.idle]);f.late={name:'Wrong answer',a:p([...m.idle,...m.strike,...m.idle,...away(g,BIG[g])]),k:[...stand(at),...k('hurt',H.hurt),...k('hurt',H.dazed),...k('hurt',H.dazed),...k('hurt',H.up),...stand(1e6)],f:[],go:run}}
ALL[g]={name,x:BIG[g],films:f,sheet:g}}
const arrow=png('enemies/archer/arrow.png'),b=fs.readFileSync('enemies/archer/arrow.png'),aw=b.readUInt32BE(16),ah=b.readUInt32BE(20);
const layers=t.layers.map(l=>({w:l.w,h:l.h,y:l.y,drift:l.drift?l.w/l.drift:0,deep:!!l.deep,img:I(l)}));
fs.writeFileSync(process.argv[2],`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Enemies test</title><style>
*{box-sizing:border-box}html,body{margin:0;height:100%}body{font:16px/1.4 system-ui,sans-serif;color:#1c2430;background:#6b4327;overflow:hidden}
#view{position:fixed;inset:0;overflow:hidden;background:${t.sky}}#stage{position:absolute;left:0;top:0;transform-origin:0 0}
.l{position:absolute;left:-400px;background-repeat:repeat-x}.l.deep{background-repeat:repeat}.s{position:absolute;image-rendering:pixelated}
#bar{position:fixed;left:0;right:0;bottom:0;padding:12px 12px calc(12px + env(safe-area-inset-bottom));display:grid;gap:8px;max-width:520px;margin:auto}
.row{display:flex;gap:8px}[hidden]{display:none!important}button{flex:1 1 auto;min-height:44px;padding:0 4px;border:0;border-radius:14px;background:#fffdf7;color:#1c2430;font:600 16px system-ui,sans-serif;white-space:nowrap}
button[aria-pressed=true]{background:#5b3d86;color:#fff}button:focus-visible{outline:3px solid #ffd84a}#c{margin:0;color:#fff;font-weight:700;text-align:center}
</style></head><body><div id="view"><div id="stage"></div></div><div id="bar"><p id="c" aria-live="polite"></p>
<div class="row"><button id="p">Stop</button><button id="b">◀ Back</button><button id="n">Next ▶</button></div>
<div class="row" id="who"><button id="archer">Archer</button><button id="small">Little</button><button id="middle">Goblin</button><button id="big">Big one</button></div>
<div class="row for-archer"><button id="parry">Parried!</button><button id="late">Too late</button><button id="leaves">Wrong answer</button></div>
<div class="row for-archer"><button id="aim">Aim</button><button id="shoot">Shoot</button><button id="draw">New arrow</button><button id="hit">Is hit</button><button id="away">Run</button></div>
<div class="row for-goblin"><button id="win">Right answers</button><button id="wrong">Wrong answer</button></div>
<div class="row for-goblin"><button id="idle">Wait</button><button id="strike">Smash</button><button id="ouch">Ouch</button><button id="fall">Fall</button><button id="run">Run</button></div>
<div class="row"><button id="m">Man</button><button id="w">Woman</button><button id="slow">Slow</button><button id="z">Close-up</button></div></div><script>
const S=${JSON.stringify(S)},ALL=${JSON.stringify(ALL)},L=${JSON.stringify(layers)},U=68/94,$=i=>document.getElementById(i),st=$('stage'),KX=${KX};let en='small',F=ALL[en].films;
const els=L.map(l=>{const e=document.createElement('div');e.className='l'+(l.deep?' deep':'');e.style.cssText='top:'+l.y+'px;height:'+(l.deep?600:l.h)+'px;width:2400px;background-size:'+l.w+'px '+l.h+'px';e.style.backgroundImage=l.img;st.append(e);return e});
const box=()=>{const e=document.createElement('div');e.className='s';st.append(e);return e},K=box(),A=box(),W=box();
W.style.cssText='width:${aw}px;height:${ah}px;transform-origin:0 0;background:url(${arrow})';
let run=!matchMedia('(prefers-reduced-motion: reduce)').matches,film='win',T=0,air=0,was=0,slow=false,big=false,who=0;
const NAMES={parry:'parry',late:'late',aim:'aim',shoot:'shoot',draw:'draw',hit:'hit',leaves:'leaves',away:'run',win:'win',wrong:'late',idle:'idle',strike:'strike',ouch:'ouch',fall:'fall',run:'run'},len=f=>F[f].a.reduce((s,q)=>s+q[1],0),at=(l,t)=>{let i=0,s=0;while(i<l.length-1&&t>=s+l[i].at(-1))s+=l[i++].at(-1);return i};
// where Back and Next stop: whenever a picture changes, and four times in a flight
const stops=f=>{const o=new Set([0]),add=l=>{let s=0;for(const q of l){s+=q.at(-1);o.add(Math.round(s))}};add(F[f].a);add(F[f].k);for(const q of F[f].f)for(let i=0;i<4;i++)o.add(Math.round(q[0]+(q[1]-q[0])*i/4));return[...o].filter(q=>q<len(f)-5).sort((a,b)=>a-b).filter((q,i,l)=>!i||q-l[i-1]>4)};
function put(e,m,i,x,h){const s=S[m];e.style.width=s.w*U+'px';e.style.height=s.h*U+'px';e.style.left=x-s.x*U+'px';e.style.top=127-s.foot*U+'px';e.style.backgroundSize=s.w*s.n*U+'px '+s.h*U+'px';e.style.backgroundPositionX=-i*s.w*U+'px';if(e.dataset.s!=m+h){e.dataset.s=m+h;e.style.backgroundImage='url('+s.img[h]+')'}}
function draw(){const f=F[film],i=at(f.a,T),j=at(f.k,T);put(A,ALL[en].sheet,f.a[i][0],ALL[en].x+(f.go!=null&&T>f.go?(T-f.go)*S[ALL[en].sheet].speed*U:0),0);put(K,f.k[j][0],f.k[j][1],KX,who);
const q=f.f.find(q=>T>=q[0]&&T<q[1]);W.hidden=!q;if(q){const u=(T-q[0])/(q[1]-q[0]),x=q[2]+(q[3]-q[2])*u,y=q[4]+(q[5]-q[4])*u;W.style.transform='translate('+x+'px,'+y+'px) scale('+(q[6]?-U:U)+','+U+') translate(0,-50%)'}
const l=stops(film),c=f.name+': picture '+(l.filter(q=>q<=T+1).length||1)+' of '+l.length;if($('c').textContent!=c)$('c').textContent=c;
els.forEach((e,j)=>{const l=L[j];e.style.transform='translateX('+-(air*l.drift%l.w)+'px)'})}
function tick(now){const dt=Math.min(60,now-was)/(slow?6:1);was=now;if(run){air+=dt/1000;T=(T+dt)%len(film)}draw();requestAnimationFrame(tick)}
const press=(i,on)=>$(i).setAttribute('aria-pressed',!!on);
function show(){$('p').textContent=run?'Stop':'Play';for(const i in NAMES)press(i,film==NAMES[i]);for(const i in ALL)press(i,i==en);document.querySelectorAll('.for-archer').forEach(e=>e.hidden=en!='archer');document.querySelectorAll('.for-goblin').forEach(e=>e.hidden=en=='archer');press('m',!who);press('w',who);press('slow',slow);press('z',big)}
function fit(){const w=innerWidth,h=innerHeight,up=h-$('bar').offsetHeight,u=Math.min(w/208,h/300)*(big?1.7:1);st.style.transform='translate('+(big?w/2-(ALL[en].x-(en=='archer'?2:8))*u:(w-184*u)/2)+'px,'+(Math.min(h*.5,up-26*u)-(big?115:125)*u)+'px) scale('+u+')'}
function step(by){run=false;const l=stops(film);let i=l.filter(q=>q<=T+1).length-1;T=l[(i+by+l.length)%l.length]+.5;show()}
$('p').onclick=()=>{run=!run;show()};$('b').onclick=()=>step(-1);$('n').onclick=()=>step(1);for(const i in NAMES)$(i).onclick=()=>{film=NAMES[i];T=0;show()};for(const i in ALL)$(i).onclick=()=>{en=i;F=ALL[i].films;film=i=='archer'?'parry':'win';T=0;show();fit()};
[['m',0],['w',1]].forEach(([i,v])=>$(i).onclick=()=>{who=v;show()});$('slow').onclick=()=>{slow=!slow;show()};$('z').onclick=()=>{big=!big;show();fit()};onresize=fit;fit();show();requestAnimationFrame(tick);
</script></body></html>`);
