// a page to look at the enemies' moves, with a knight opposite, in the game's own scenery. Run in _sprites: node make/enemies.mjs out.html
import fs from 'fs';
const json=f=>JSON.parse(fs.readFileSync(f)),png=f=>'data:image/png;base64,'+fs.readFileSync(f).toString('base64');
const pair=m=>({...json(m+'/meta.json'),img:['man','woman'].map(h=>png(`${m}/${h}.png`))}),A=json('enemies/archer/meta.json'),L=json('last/meta.json').moves,H=json('hurt/meta.json').moves;
const WO=json('enemies/wolves/meta.json'),LEAP=WO.leap.map(([i,up,ms])=>[i,ms,up]),MA=json('enemies/mage/meta.json'),SL=json('enemies/slingers/meta.json'),CO=json('last/meta.json').moves,MR=json('more/meta.json').moves.march;
const GB=json('enemies/goblins/meta.json'),AT=json('attack/meta.json').moves,BIG={small:95,middle:101,big:114};
const S={...Object.fromEntries(Object.keys(GB).map(g=>[g,{...GB[g],img:[png('enemies/goblins/'+g+'.png')]}])),attack:pair('attack'),archer:{...A,img:[png('enemies/archer/moves.png')]},last:pair('last'),hurt:pair('hurt'),run:pair('run'),more:pair('more'),
 wolves:{...WO,img:['grey','dark'].map(w=>png(`enemies/wolves/${w}.png`))},mage:{...MA,img:[png('enemies/mage/moves.png')]},slingers:{...SL,img:['blue','orange','violet'].map(c=>png(`enemies/slingers/${c}.png`))},
 fire:{w:34,h:18,n:4,foot:9,x:2,ms:Array(4).fill(MA.fire.ms),img:[png('enemies/mage/fire.png')]},burst:{w:40,h:40,n:4,foot:20,x:20,ms:Array(4).fill(MA.burst.ms),img:[png('enemies/mage/burst.png')]},stone:{w:8,h:8,n:1,foot:4,x:4,ms:[100],img:[png('enemies/slingers/stone.png')]},
 stand:{w:80,h:96,n:1,foot:96,x:-11,ms:[100],img:['man','woman'].map(h=>png(`knights/${h}.png`))}};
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
// the wolves, the wizard and the gang: several figures at once. Each act: sheet, which of its pictures (h), pictures with time and lift (a), way (p: when, x, height), from when till when.
// ride: when the ground goes by, and how fast; kp: the way of the knight
const seq=(m,l)=>l.map(i=>[i,S[m].ms[i],0]),fill=(m,l,ms)=>seq(m,rep(l,Math.ceil(ms/sum(m,l)))),dur=l=>l.reduce((q,w)=>q+w[1],0),until=(l,ms)=>{const o=[];let t=0;for(const q of l){if(t>=ms)break;o.push([q[0],Math.min(q[1],ms-t),q[2]]);t+=q[1]}return o};
const film=(name,len,acts,kn,more={})=>({name,len,acts,k:kn||stand(1e6),f:[],...more}),far={kp:[[0,-200]]},RUNK=ms=>until(rep(k('run',json('run/meta.json').moves.run),Math.ceil(ms/504)).map(q=>[q[1],q[2],0]),ms).map(q=>['run',q[0],q[1]]);
{const m=WO.moves,go=WO.speed*U,f={},one=(h,a,p)=>({s:'wolves',h,a,p}),leap=dur(LEAP),two=(ms,p,q,d=70)=>[one(1,until(seq('wolves',[...m.run.slice(3),...rep(m.run,60)]),ms),q),one(0,until(seq('wolves',rep(m.run,60)),ms),p)];
f.w_growl={...film('Growl',1040,[one(1,fill('wolves',m.growl,1040),[[0,52]]),one(0,fill('wolves',[1,0],1040),[[0,128]])]),...far};
f.w_run={...film('Run',368*6,two(368*6,[[0,128]],[[0,52]])),...far,ride:[0,1e9,go]};
f.w_leap={...film('Leap',368*4+leap,[0,1].map(h=>one(h,[...seq('wolves',rep(m.run,2)),...LEAP,...seq('wolves',rep(m.run,2))],[[0,h?52:128]]))),...far,ride:[0,1e9,go]};
{const L0=3900;f.w_win={...film('Right answer',L0+700,two(L0,[[0,46],[1300,60],[1800,58],[L0,-60]],[[0,6],[1300,22],[1800,18],[L0,-100]]),[...RUNK(L0),...stand(1e6)],{kp:[[0,92],[1300,92],[1800,96],[L0,100]],ride:[0,L0,.1]})}}
// the maul: the grey one jumps the knight, lands in front, turns and has the boots; the dark one has the cape. They pull and shake, then they are off
{const bt=m.bite,sh=[...m.shake.slice(0,2),...rep(m.shake.slice(2),2)],pull=k=>seq('wolves',k?[...sh.slice(4),...bt,...sh,...bt,...sh.slice(0,6)]:[...bt,...sh,...bt,...sh,...bt]),KD=46,GX=KD+57,DX=KD-17,h=l=>l.map(q=>['hurt',q[0],q[1]]);
// the knight on the back, kicking, pulled to and fro
const kick=ms=>h(until(rep([[4,190],[5,80],[4,240],[5,70]],30),ms)),jerk=(t,ms)=>{const o=[];for(let q=0,n=0;q<ms;q+=85,n++)o.push([t+q,KD+[0,1.6,-1.2,2,-1.8,.8][n%6]]);return o};
const t=368*4,bite=t+250,land=t+leap,turn=land+230,MAUL=dur(pull(0)),off=turn+MAUL,all=off+1700;
const kn=[...RUNK(bite),...k('hurt',H.hurt)],kt=bite+sum('hurt',H.hurt),free=off+260;
f.w_wrong={...film('Wrong answer',all,[
 one(1,[...until(seq('wolves',[...m.run.slice(3),...rep(m.run,60)]),turn-40),...until([...pull(1),...pull(0)],MAUL),...LEAP.map(q=>[q[0],q[1],q[2]*1.9]),...until(seq('wolves',rep(m.run,60)),1700)],[[0,2],[t,18],[bite,20],[turn-40,DX],[off-40,DX],[off-40+leap,DX+leap*go*1.15],[all,DX+(all-off+40)*go*1.15]]),
 {...one(0,[...seq('wolves',rep(m.run,4)),...LEAP.map(q=>[q[0],q[1],q[2]*1.6]),...until(seq('wolves',m.run.slice(5)),130),[m.growl[0],100,0],...pull(0),[m.growl[0],90,0],...until(seq('wolves',rep(m.run,60)),1700)],[[0,40],[t,44],[land,GX+4],[turn-100,GX+8],[turn,GX],[off,GX],[off+90,GX],[all,GX+(all-off-90)*go]]),flip:[turn-100,off+90]}],
 [...kn,...kick(free-kt),...k('hurt',H.dazed),...k('hurt',H.up),...stand(1e6)],{kp:[[0,74],[bite,70],[kt,KD],...jerk(turn,off-turn),[off,KD]],ride:[0,bite,.1]})};
f.w_maul={...film('Maul',MAUL,[one(1,until([...pull(1),...pull(0)],MAUL),[[0,DX]]),{...one(0,pull(0),[[0,GX]]),flip:[0,1e9]}],kick(MAUL)),kp:jerk(0,MAUL)}}
ALL.wolves={name:'Wolves',x:92,films:f,first:'w_win'}}
{const m=MA.moves,MX=142,f={},ma=(a,p)=>({s:'mage',h:0,a,p}),up=(MA.foot-MA.fire.row)*U,out=x=>x-(MA.x-MA.fire.x)*U,rel=sum('mage',m.cast.slice(0,2)),FV=.13,
 fly=(t,x0,x1)=>({s:'fire',h:0,a:fill('fire',[0,1,2,3],(x0-x1)/FV),p:[[t,x0,up],[t+(x0-x1)/FV,x1,up]],t0:t,t1:t+(x0-x1)/FV}),bang=(t,x)=>({s:'burst',h:0,a:seq('burst',[0,1,2,3]),p:[[t,x,up]],t0:t,t1:t+280});
f.m_idle=film('Waits',1200,[ma(fill('mage',m.idle,1200),[[0,MX]])]);
f.m_cast=film('Casts fire',600+sum('mage',m.cast)+700,[ma([...fill('mage',m.idle,600),...seq('mage',m.cast),...fill('mage',m.idle,700)],[[0,MX]]),fly(600+rel,out(MX),-40)]);
f.m_ouch=film('Is struck',600+sum('mage',m.ouch)+300,[ma([...fill('mage',m.idle,600),...seq('mage',m.ouch),...seq('mage',m.idle.slice(0,2))],[[0,MX]])]);
f.m_gone=film('Teleports',2400,[ma([...fill('mage',m.idle,600),...seq('mage',m.gone),[16,500,900],...seq('mage',m.come),...fill('mage',m.idle,1200)],[[0,MX]])]);
const shield=KX+58,hold=ms=>until(rep([['last',3,280],['last',4,280]],9).map(q=>[q[1],q[2]]),ms).map(q=>['last',q[0],q[1]]);
{const a=[...seq('mage',m.come),...fill('mage',m.idle,600)],acts=[],kn=[];let t=dur(a),kt=0;const knight=l=>{kn.push(...l);kt+=l.reduce((q,w)=>q+w.at(-1),0)};
 knight(stand(t));knight(k('last',CO.raise));
 // two shots on the shield, then on under the shield
 for(let c=0;c<2;c++){a.push(...seq('mage',m.cast));const s=t+rel,x0=out(MX),w=(x0-shield)/FV,hit=s+w;acts.push(fly(s,x0,shield),bang(hit,shield));if(hit>kt)knight(hold(hit-kt));knight(k('last',CO.hit));t=dur(a);const idle=Math.max(300,kt-t+100);a.push(...until(fill('mage',m.idle,idle),idle));t=dur(a)}
 const go=k('more',MR),n=2,g0=kt;knight(rep(go,n));const g1=kt,NEAR=KX+80;knight(stand(120));const w=AT.one,blow=kt+sum('attack',w.slice(0,3));knight(k('attack',w));
 a.push(...until(fill('mage',m.idle,blow-t+600),blow-t),...seq('mage',m.ouch),...seq('mage',m.gone));const end=dur(a)+700;
 f.m_win=film('Right answer',end,[{...ma(a,[[0,MX],[g0,MX],[g1,NEAR]]),t0:0,t1:end-700},...acts],[...kn,...stand(1e6)],{ride:[g0,g1,(MX-NEAR)/(g1-g0)]})}
{const a=[...fill('mage',m.idle,600)],s=dur(a)+rel,x0=out(MX),near=KX+46,hit=s+(x0-near)/FV;a.push(...seq('mage',m.cast));const wait=Math.max(200,hit+500-dur(a));a.push(...until(fill('mage',m.idle,wait),wait),...seq('mage',m.gone));const T1=dur(a);
 f.m_wrong=film('Wrong answer',Math.max(T1,hit+1700)+500,[{...ma(a,[[0,MX]]),t0:0,t1:T1},fly(s,x0,near),bang(hit,near)],[...stand(hit),...k('hurt',H.hurt),...k('hurt',H.dazed),...k('hurt',H.up),...stand(1e6)])}
ALL.mage={name:'Wizard',x:MX,films:f,first:'m_win'}}
{const m=SL.moves,XS=[100,131,162],f={},sl=(h,a,p)=>({s:'slingers',h,a,p:p||[[0,XS[h]]]}),up=(SL.foot-SL.stone.row)*U,go=SL.speed*U,SV=.16,off=h=>XS[h]-(SL.x-SL.stone.x)*U,
 fly=(t,h,x1,y1)=>({s:'stone',h:0,a:[[0,1e6,0]],p:[[t,off(h),up],[t+(off(h)-x1)/SV,x1,y1]],t0:t,t1:t+(off(h)-x1)/SV}),lag=[0,140,70];
f.s_aim=film('Aim',1120,XS.map((x,h)=>sl(h,seq('slingers',rep(h%2?[1,0]:m.aim,4)))));
f.s_shoot=film('Shoot and load',2400,XS.flatMap((x,h)=>{const w=560+h*280,l=[...fill('slingers',m.aim,w),...seq('slingers',m.shoot),...seq('slingers',m.load)];return[sl(h,until([...l,...fill('slingers',m.aim,2400)],2400)),fly(w,h,-30,up)]}));
const run=(h,t,l)=>{const w=t+lag[h],n=2300;return sl(h,[...until([...l,...fill('slingers',m.aim,9000)],w),...fill('slingers',m.run,n)],[[0,XS[h]],[w,XS[h]],[w+n,XS[h]+n*go]])};
f.s_run=film('Run away',2500,XS.map((x,h)=>run(h,400,[])));
const shield=KX+56,hold=ms=>until(rep([['last',3,280],['last',4,280]],9).map(q=>[q[1],q[2]]),ms).map(q=>['last',q[0],q[1]]);
{const kn=[];let kt=0;const knight=l=>{kn.push(...l);kt+=l.reduce((q,w)=>q+w.at(-1),0)},T=[],st=[];knight(stand(500));knight(k('last',CO.raise));
 for(let h=0;h<3;h++){const s=h?kt+150:760,b=fly(s,h,shield,24);T.push(s);st.push(b);knight(hold(b.t1-kt));knight(k('last',CO.hit))}
 const fl=kt+100;knight(k('last',CO.lower));f.s_win=film('Right answer',fl+2300,[...XS.map((x,h)=>run(h,fl,[...until(fill('slingers',m.aim,T[h]+300),T[h]),...seq('slingers',m.shoot),[4,h<2?900:400,0]])),...st],[...kn,...stand(1e6)])}
{const near=KX+44,s=[700,760,730],st=s.map((t,h)=>fly(t,h,near,20+h*4)),hit=st[0].t1;f.s_wrong=film('Wrong answer',hit+3100,[...XS.map((x,h)=>run(h,hit+700,[...until(fill('slingers',m.aim,2000),s[h]),...seq('slingers',m.shoot),[4,900,0]])),...st],[...stand(hit),...k('hurt',H.hurt),...k('hurt',H.dazed),...k('hurt',H.up),...stand(1e6)])}
ALL.slingers={name:'Gang',x:131,films:f,first:'s_win'}}
const arrow=png('enemies/archer/arrow.png'),b=fs.readFileSync('enemies/archer/arrow.png'),aw=b.readUInt32BE(16),ah=b.readUInt32BE(20);
const Z=JSON.parse(fs.readFileSync('scenery/meta.json')),layers=Z.layers.map(l=>({w:l.w*68/94,h:l.h*68/94,y:l.y,speed:l.speed,drift:l.drift?l.w*68/94/l.drift:0,deep:l.deep,img:`url(data:image/png;base64,${fs.readFileSync(`scenery/${l.id}.png`).toString('base64')})`}));
fs.writeFileSync(process.argv[2],`<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Enemies test</title><style>
*{box-sizing:border-box}html,body{margin:0;height:100%}body{font:16px/1.4 system-ui,sans-serif;color:#1c2430;background:#6b4327;overflow:hidden}
#view{position:fixed;inset:0;overflow:hidden;background:${Z.sky}}#stage{position:absolute;left:0;top:0;transform-origin:0 0}
.l{image-rendering:pixelated;position:absolute;left:-400px;background-repeat:repeat-x}.l.deep{background-repeat:repeat}.s{position:absolute;image-rendering:pixelated}
#bar{position:fixed;left:0;right:0;bottom:0;padding:12px 12px calc(12px + env(safe-area-inset-bottom));display:grid;gap:8px;max-width:520px;margin:auto}
.row{display:flex;gap:8px}[hidden]{display:none!important}button{flex:1 1 auto;min-height:44px;padding:0 4px;border:0;border-radius:14px;background:#fffdf7;color:#1c2430;font:600 16px system-ui,sans-serif;white-space:nowrap}
button[aria-pressed=true]{background:#5b3d86;color:#fff}button:focus-visible{outline:3px solid #ffd84a}#c{margin:0;color:#fff;font-weight:700;text-align:center}
</style></head><body><div id="view"><div id="stage"></div></div><div id="bar"><p id="c" aria-live="polite"></p>
<div class="row"><button id="p">Stop</button><button id="b">◀ Back</button><button id="n">Next ▶</button></div>
<div class="row" id="who"><button id="wolves">Wolves</button><button id="mage">Wizard</button><button id="slingers">Gang</button></div>
<div class="row"><button id="archer">Archer</button><button id="small">Little</button><button id="middle">Goblin</button><button id="big">Big one</button></div>
<div class="row for-archer"><button id="parry">Parried!</button><button id="late">Too late</button><button id="leaves">Wrong answer</button></div>
<div class="row for-archer"><button id="aim">Aim</button><button id="shoot">Shoot</button><button id="draw">New arrow</button><button id="hit">Is hit</button><button id="away">Run</button></div>
${[["wolves",["w_win","w_wrong"],{w_growl:"Growl",w_run:"Run",w_leap:"Leap",w_maul:"Maul"}],["mage",["m_win","m_wrong"],{m_idle:"Wait",m_cast:"Cast",m_ouch:"Ouch",m_gone:"Teleport"}],["slingers",["s_win","s_wrong"],{s_aim:"Aim",s_shoot:"Shoot",s_run:"Run"}]].map(([w,[a,b],o])=>`<div class="row for-${w}"><button id="${a}">Right answer</button><button id="${b}">Wrong answer</button></div><div class="row for-${w}">${Object.entries(o).map(([i,n])=>`<button id="${i}">${n}</button>`).join("")}</div>`).join("\n")}
<div class="row for-goblin"><button id="win">Right answers</button><button id="wrong">Wrong answer</button></div>
<div class="row for-goblin"><button id="idle">Wait</button><button id="strike">Smash</button><button id="ouch">Ouch</button><button id="fall">Fall</button><button id="run">Run</button></div>
<div class="row"><button id="m">Man</button><button id="w">Woman</button><button id="slow">Slow</button><button id="z">Close-up</button></div></div><script>
const S=${JSON.stringify(S)},ALL=${JSON.stringify(ALL)},L=${JSON.stringify(layers)},U=68/94,$=i=>document.getElementById(i),st=$('stage'),KX=${KX};let en='wolves',F=ALL[en].films;
const els=L.map(l=>{const e=document.createElement('div');e.className='l'+(l.deep?' deep':'');e.style.cssText='top:'+l.y+'px;height:'+(l.deep?600:l.h)+'px;width:2400px;background-size:'+l.w+'px '+l.h+'px';e.style.backgroundImage=l.img;st.append(e);return e});
const on=(p,t,n)=>{let i=0;while(i<p.length-1&&t>=p[i+1][0])i++;const a=p[i],b=p[i+1];return b?(a[n]||0)+((b[n]||0)-(a[n]||0))*Math.max(0,(t-a[0])/(b[0]-a[0])):a[n]||0};
const box=()=>{const e=document.createElement('div');e.className='s';st.append(e);return e},K=box(),A=box(),W=box(),C=Array.from({length:6},box);
W.style.cssText='width:${aw}px;height:${ah}px;transform-origin:0 0;background:url(${arrow})';
let run=!matchMedia('(prefers-reduced-motion: reduce)').matches,film='w_win',way=0,T=0,air=0,was=0,slow=false,big=false,who=0;
const NAMES={parry:'parry',late:'late',aim:'aim',shoot:'shoot',draw:'draw',hit:'hit',leaves:'leaves',away:'run',win:'win',wrong:'late',idle:'idle',strike:'strike',ouch:'ouch',fall:'fall',run:'run'};for(const e in ALL)if(ALL[e].first)for(const f in ALL[e].films)NAMES[f]=f;const len=f=>F[f].len||F[f].a.reduce((s,q)=>s+q[1],0),at=(l,t)=>{let i=0,s=0;while(i<l.length-1&&t>=s+l[i].at(-1))s+=l[i++].at(-1);return i};
// where Back and Next stop: whenever a picture changes, and four times in a flight
const stops=f=>{const o=new Set([0]),add=l=>{let s=0;for(const q of l){s+=q.at(-1);o.add(Math.round(s))}};if(F[f].a)add(F[f].a);for(const c of F[f].acts||[]){if(c.a.length<2)continue;let s=c.t0||0;for(const q of c.a){o.add(Math.round(s));s+=q[1]}}add(F[f].k);for(const q of F[f].f)for(let i=0;i<4;i++)o.add(Math.round(q[0]+(q[1]-q[0])*i/4));return[...o].filter(q=>q<len(f)-5).sort((a,b)=>a-b).filter((q,i,l)=>!i||q-l[i-1]>4)};
function put(e,m,i,x,h,y=0){const s=S[m];e.style.width=s.w*U+'px';e.style.height=s.h*U+'px';e.style.left=x-s.x*U+'px';e.style.top=127-y-s.foot*U+'px';e.style.backgroundSize=s.w*s.n*U+'px '+s.h*U+'px';e.style.backgroundPositionX=-i*s.w*U+'px';if(e.dataset.s!=m+h){e.dataset.s=m+h;e.style.backgroundImage='url('+s.img[h]+')'}}
function draw(){const f=F[film],j=at(f.k,T);A.hidden=!f.a;C.forEach((e,n)=>{const c=f.acts&&f.acts[n],t0=c&&c.t0||0;e.hidden=!c||T<t0||T>=(c.t1||1e9);if(e.hidden)return;e.style.transform=c.flip&&T>=c.flip[0]&&T<c.flip[1]?'scaleX(-1)':'';const q=c.a[at(c.a.map(w=>[w[0],w[1]]),T-t0)];put(e,c.s,q[0],on(c.p,T,1),c.h,on(c.p,T,2)+(q[2]||0)*U)});
const i=f.a&&at(f.a,T);if(f.a)put(A,ALL[en].sheet,f.a[i][0],ALL[en].x+(f.go!=null&&T>f.go?(T-f.go)*S[ALL[en].sheet].speed*U:0),0);put(K,f.k[j][0],f.k[j][1],f.kp?on(f.kp,T,1):KX,who);
const q=f.f.find(q=>T>=q[0]&&T<q[1]);W.hidden=!q;if(q){const u=(T-q[0])/(q[1]-q[0]),x=q[2]+(q[3]-q[2])*u,y=q[4]+(q[5]-q[4])*u;W.style.transform='translate('+x+'px,'+y+'px) scale('+(q[6]?-U:U)+','+U+') translate(0,-50%)'}
const l=stops(film),c=f.name+': picture '+(l.filter(q=>q<=T+1).length||1)+' of '+l.length;if($('c').textContent!=c)$('c').textContent=c;
els.forEach((e,j)=>{const l=L[j];e.style.transform='translateX('+-((air*l.drift+way*l.speed)%l.w)+'px)'})}
function tick(now){const dt=Math.min(60,now-was)/(slow?6:1);was=now;if(run){const d=F[film].ride;if(d&&T>=d[0]&&T<d[1])way+=dt*d[2];air+=dt/1000;T=(T+dt)%len(film)}draw();requestAnimationFrame(tick)}
const press=(i,on)=>$(i).setAttribute('aria-pressed',!!on);
function show(){$('p').textContent=run?'Stop':'Play';for(const i in NAMES)press(i,film==NAMES[i]);for(const i in ALL)press(i,i==en);const g=ALL[en].first||en=='archer'?en:'goblin';document.querySelectorAll('[class*=for-]').forEach(e=>e.hidden=!e.classList.contains('for-'+g));press('m',!who);press('w',who);press('slow',slow);press('z',big)}
function fit(){const w=innerWidth,h=innerHeight,up=h-$('bar').offsetHeight,u=Math.min(w/208,h/330)*(big?1.7:1);st.style.transform='translate('+(big?w/2-(ALL[en].x-(en=='archer'?2:8))*u:(w-184*u)/2)+'px,'+(Math.min(h*.5,up-26*u)-(big?115:125)*u)+'px) scale('+u+')'}
function step(by){run=false;const l=stops(film);let i=l.filter(q=>q<=T+1).length-1;T=l[(i+by+l.length)%l.length]+.5;show()}
$('p').onclick=()=>{run=!run;show()};$('b').onclick=()=>step(-1);$('n').onclick=()=>step(1);for(const i in NAMES)$(i).onclick=()=>{film=NAMES[i];T=0;show()};for(const i in ALL)$(i).onclick=()=>{en=i;F=ALL[i].films;film=ALL[i].first||(i=='archer'?'parry':'win');T=0;show();fit()};
[['m',0],['w',1]].forEach(([i,v])=>$(i).onclick=()=>{who=v;show()});$('slow').onclick=()=>{slow=!slow;show()};$('z').onclick=()=>{big=!big;show();fit()};onresize=fit;fit();show();requestAnimationFrame(tick);
</script></body></html>`);
