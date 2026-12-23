// The question must fit the screen: answer, tiles and buttons stay visible and nothing overlaps.
// Run with Playwright installed: node tests/layout.js [folder for screenshots]
const { chromium } = require('playwright');const URL='file://'+require('path').resolve(__dirname,'..','index.html');const shots=process.argv[2];
let fails=0;const ok=(n,c,x)=>{if(!c)fails++;console.log((c?'PASS ':'FAIL ')+n+(!c&&x!==undefined?' '+JSON.stringify(x):''))};
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h] of [[320,568],[390,800],[740,360],[1280,800],[360,640],[568,320]]){const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);
 await p.evaluate(()=>{Object.assign(chData.tips,{tipAnswer:true,tipImmediate:true,tipLives:true,tipProgress:true,tipStreak:true});chSetDev(true);Object.assign(chData.inv,{potion:2,elimination:2,skip:2,time:2})});
 await p.evaluate(()=>{window.measure=()=>{const $=i=>document.getElementById(i);const R=e=>{const r=e.getBoundingClientRect();return{l:r.left,t:r.top,r:r.right,b:r.bottom,w:r.width,h:r.height}};const vis=e=>!e.hidden&&getComputedStyle(e).display!=='none';
  const parts=[document.querySelector('.ch-top'),document.querySelector('.ch-subbar'),document.querySelector('.ch-progress'),document.querySelector('.ch-question'),$('ch-instruction'),$('ch-built'),$('ch-tiles'),$('ch-feedback'),document.querySelector('.ch-tile-actions')].filter(vis);const bad=[];
  parts.forEach((e,i)=>{const a=R(e);if(a.l<-.5||a.t<-.5||a.r>innerWidth+.5||a.b>innerHeight+.5)bad.push('off screen '+(e.id||e.className)+JSON.stringify(a));parts.slice(i+1).forEach(f=>{const c=R(f);if(Math.min(a.r,c.r)-Math.max(a.l,c.l)>1&&Math.min(a.b,c.b)-Math.max(a.t,c.t)>1)bad.push('overlap '+(e.id||e.className)+' / '+(f.id||f.className))})});
  const q=document.querySelector('.ch-question');if(q.scrollHeight>q.clientHeight+2)bad.push('question cut '+(q.scrollHeight-q.clientHeight));
  [...document.querySelectorAll('.ch-tile-actions button')].filter(vis).forEach(e=>{const r=R(e);if(r.h<44||r.r>innerWidth||r.l<0||e.scrollWidth>e.clientWidth+1)bad.push('button '+e.id+JSON.stringify(r))});
  [...document.querySelectorAll('button.ch-tile')].forEach(e=>{const r=R(e);if(r.h<44||r.w<44||e.scrollWidth>e.clientWidth+1)bad.push('tile '+e.textContent)});
  // what is inside the header must fit too
  const bits=[...document.querySelectorAll('.ch-top > *, .ch-item, .ch-coins, .ch-count, .ch-bar')].filter(vis).map(e=>{const g=document.createRange();g.selectNodeContents(e);const r=R(e),x=e.children.length?r:{...R(g),t:r.t,b:r.b};return{e,l:Math.min(r.l,x.w?x.l:r.l),r:Math.max(r.r,x.w?x.r:r.r),t:r.t,b:r.b}});
  bits.forEach((a,i)=>{if(a.r>innerWidth+.5||a.l<-.5)bad.push('header off screen '+(a.e.id||a.e.className));bits.slice(i+1).forEach(c=>{if(Math.min(a.r,c.r)-Math.max(a.l,c.l)>1&&Math.min(a.b,c.b)-Math.max(a.t,c.t)>1)bad.push('header overlap '+(a.e.id||a.e.className)+' / '+(c.e.id||c.e.className))})});
  if(R($("ch-tiles")).h<88&&!document.querySelector('.ch-built.is-correct,.ch-built.is-wrong'))bad.push('tile bank only '+R($('ch-tiles')).h);
  if(document.scrollingElement.scrollHeight>innerHeight+1||document.documentElement.scrollWidth>innerWidth)bad.push('page scrolls');
  if(document.querySelector('.ch-tile .ch-key')||[...document.querySelectorAll('.ch-tile')].some(e=>/\d/.test(e.textContent)))bad.push('number on a tile');
  return bad}});
 const measure=()=>p.evaluate(()=>window.measure());
 for(const [id,label] of [['verbs:1','short'],['plus','three words'],['subj-irr','long']]){
  // the longest question of the lesson, with every spare tile it can have
  await p.evaluate(id=>{chStart(chOpenLesson(id));const s=chState.session;let best=null;for(const it of chLessonLists(chLesson(id)).flat()){const t=CH.createSession([it],[],{});const q=CH.nextQuestion(t);const n=q.tiles.reduce((a,x)=>a+x.text.length+3,0)+q.prompt.length;if(!best||n>best.n)best={n,it}}s.items.set(best.it.id,best.it);s.queue=[best.it.id,...s.queue];s.lastId=null;chAsk()},id);
  const name=`${w}x${h} ${label}`;let m=await measure();ok(name+': empty answer',!m.length,m);
  await p.evaluate(()=>{const s=chState.session,q=s.q;q.tiles.forEach(t=>q.built.length<q.tiles.length-1&&q.built.push(t.id));chRenderTiles()});m=await measure();ok(name+': nearly every tile placed',!m.length,m);
  ok(name+': newest word in view',await p.evaluate(()=>{const e=document.getElementById('ch-built'),l=e.lastElementChild.getBoundingClientRect(),r=e.getBoundingClientRect();return l.bottom<=r.bottom+1&&l.top>=r.top-1}));
  // every tile left in the bank can be scrolled to and tapped
  await p.evaluate(()=>{chState.session.q.built=[];chRenderTiles()});
  ok(name+': last tile can be reached',await p.evaluate(()=>{const t=[...document.querySelectorAll('#ch-tiles button')].pop();t.scrollIntoView({block:'nearest'});const r=t.getBoundingClientRect();const e=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return e===t}));
  await p.evaluate(()=>{const s=chState.session,q=s.q;q.built=[q.tiles.find(t=>!t.correct).id];chRenderTiles()});const y0=await p.evaluate(()=>document.querySelector('.ch-tile-actions').getBoundingClientRect().top);await p.click('#ch-check');m=await measure();const y1=await p.evaluate(()=>document.querySelector('.ch-tile-actions').getBoundingClientRect().top);ok(name+': feedback shown, buttons did not move',!m.length&&Math.abs(y0-y1)<1.5,[m,y0,y1]);
  if(shots)await p.screenshot({path:`${shots}/lay_${w}_${label.replace(' ','')}.png`});
 }
 // many random questions from every kind of lesson: empty, nearly full, and with the solution shown
 const stress=await p.evaluate(()=>{const bad=[];let n=0;const ids=chCurriculum().order.filter(i=>chLesson(i).kind!=='throwback');
  for(let k=0;k<220;k++){const l=chLesson(ids[(k*7)%ids.length]);chStart(chOpenLesson(l.id));const s=chState.session,q=s.q,note=(w,m)=>m.length&&bad.push([l.id,q.prompt,q.tiles.map(t=>t.text).join(' '),w,...m]);n++;
   note('empty',measure());q.built=q.tiles.slice(1).map(t=>t.id);chRenderTiles();note('full',measure());
   q.built=[];chRenderTiles();chAfterResult(CH._resolve(s,q,false));note('solution',measure());clearTimeout(chState.timer);chExit()}
  return{n,nbad:bad.length,bad:bad.slice(0,6)}});
 ok(`${w}x${h} ${stress.n} random questions`,!stress.nbad,stress);
 // Time Attack: clock, two rows of tools, no Check button
 await p.evaluate(()=>chStart(chOpenLesson('ta-all')));const m=await measure();ok(`${w}x${h} time attack`,!m.length,m);
 await p.close()}
// The answer starts in the same place whatever notes a question carries.
for(const lang of ['en','es'])for(const [w,h] of [[320,568],[390,800],[740,360],[1280,800],[820,1180]]){const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);
 const r=await p.evaluate(lang=>{settings.lang=lang;Object.assign(chData.tips,{tipAnswer:true,tipImmediate:true});chSetDev(true);const top=()=>Math.round(chEl.built.getBoundingClientRect().top*2)/2;
  // every mix of notes on one- and two-line questions
  chStart(chOpenLesson('verbs:1'));const show=(prompt,tags,badge)=>{chEl.prompt.textContent=prompt;chEl.prompt.classList.toggle('is-long',prompt.length>22);chShowMarks(tags);chEl.badge.textContent=badge;chEl.badge.hidden=!badge;chFitNotes();const n=document.getElementById('ch-notes').getBoundingClientRect(),q=chEl.prompt.getBoundingClientRect(),a=chEl.built.getBoundingClientRect();
    const inside=[...chEl.marks.children,chEl.sub,chEl.badge].filter(e=>!e.hidden).every(e=>{const r=e.getBoundingClientRect();return r.top>=q.bottom-1&&r.bottom<=n.bottom+1&&r.right<=innerWidth&&r.left>=0&&e.scrollWidth<=e.clientWidth+4});return{y:top(),inside:inside&&n.bottom<=a.top+1,marks:chEl.marks.children.length}};
  const warn='\u26A0\uFE0E '+chs('cls_irregular'),P=['informal','plural'],F=['formal','singular'],mix=[];for(const q of ['She goes','Ana wants you to return / come back'])for(const tags of [[],P,F,['temporary'],[...P,'temporary']])for(const w of ['',warn]){const r=show(q,tags,w);r.over=q.length>22&&tags.length===3&&!!w;mix.push(r)}
  const huge=show('Ana wants you to return / come back',[...P,'finished action','a much longer note than any the game has today, long enough to wrap over lines'],warn);chExit();
  // real questions from every lesson
  const ys={},r0=mix[0].y;const ids=chCurriculum().order.filter(i=>chLesson(i).kind!=='throwback');for(let k=0;k<260;k++){chStart(chOpenLesson(ids[(k*7)%ids.length]));const y=top();
    // a two-line question whose notes also need two rows is the one case allowed to push the answer down
    const wraps=!chEl.sub.hidden&&chEl.sub.offsetHeight>1.5*parseFloat(getComputedStyle(chEl.sub).lineHeight),two=wraps||(!chEl.sub.hidden&&!chEl.badge.hidden&&chEl.badge.offsetTop>=chEl.sub.offsetTop+chEl.sub.offsetHeight),long=chEl.prompt.offsetHeight>1.5*parseFloat(getComputedStyle(chEl.prompt).lineHeight);
    const key=two&&long&&y>=r0?'long':y;ys[key]=(ys[key]||0)+1;chExit()}
  return{mix,huge,ys}},lang);
 const base=r.mix[0].y;ok(`${lang} ${w}x${h}: same start for every mix of notes`,r.mix.every(m=>m.inside&&(m.y===base||m.over&&m.y>base)),r.mix);
 ok(`${lang} ${w}x${h}: an unusually long note is shown in full`,r.huge.inside&&r.huge.y>=base,r.huge);
 const same=(r.ys[base]||0)+(r.ys.long||0);ok(`${lang} ${w}x${h}: same start for real questions`,same===260&&(r.ys.long||0)<=8,r.ys);await p.close()}
// The summary: title and button in view, nothing cramped or cut off, one way on.
for(const lang of ['en','es'])for(const [w,h] of [[320,568],[360,650],[390,800],[740,360],[1280,800]]){const p=await b.newPage({viewport:{width:w,height:h},hasTouch:true});p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);
 const end=(kind,extra)=>p.evaluate(([lang,kind,extra])=>{settings.lang=lang;Object.keys(CH_S).filter(k=>/^tip/.test(k)).forEach(k=>chData.tips[k]=true);chSetDev(false);scrollTo(0,0);
  const m=kind==='boss'?chOpenBoss(chBossById('wb3:w1')):chOpenLesson('words:subject');if(extra){const f=m.onFinish;m.onFinish=(...a)=>{f(...a);Object.assign(m.result,{keys:['Conditional Key','Command Key'],unlocked:Array(6).fill('Present: stem changes'),bosses:[1,2]});for(let i=0;i<8;i++)m.result.notes.push('Another thing worth knowing about this lesson, number '+i)}}
  chStart(m);const s=chState.session;if(kind==='lost'){s.lives=0;s.status='lost';s.wrong=3}else{s.queue.forEach(i=>s.done.add(i));s.queue=[];s.best=s.total;s.status='won'}chFinish();
  const R=e=>e.getBoundingClientRect(),body=chEl.end.querySelector('.ch-end-body'),btn=chEl.end.querySelectorAll('button'),t=R(chEl.end.querySelector('h2')),z=R(btn[0]);
  return{one:btn.length===1&&/^\u00a1.+!$/.test(btn[0].querySelector('span').textContent),title:t.top>=0&&t.bottom<=innerHeight,btn:z.top>=R(body).bottom-1&&z.bottom<=innerHeight,page:scrollY===0&&document.documentElement.scrollHeight<=innerHeight+1&&document.documentElement.scrollWidth<=innerWidth,fits:body.scrollHeight<=body.clientHeight+1,cut:[...chEl.end.querySelectorAll('.ch-stat-value,.ch-stat-label,.ch-reward,small')].filter(e=>e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline').map(e=>e.textContent)}},[lang,kind,extra]);
 for(const k of ['won','lost','boss']){const r=await end(k);ok(`${lang} ${w}x${h}: summary (${k}) fits, one button`,r.one&&r.title&&r.btn&&r.page&&r.fits&&!r.cut.length,r)}
 const r=await end('won',true);await p.evaluate(()=>{const b=chEl.end.querySelector('.ch-end-body');b.scrollTop=1e5});const seen=await p.evaluate(()=>{const b=chEl.end.querySelector('.ch-end-body').getBoundingClientRect(),n=[...chEl.end.querySelectorAll('.ch-note')].pop().getBoundingClientRect();return n.bottom<=b.bottom+1&&n.top>=b.top});ok(`${lang} ${w}x${h}: a very full summary scrolls, the button stays put`,r.title&&r.btn&&r.page&&!r.fits&&seen,{...r,seen});
 await p.locator('#ch-end button').tap();ok(`${lang} ${w}x${h}: the button goes back to the map`,await p.evaluate(()=>!el.stepChMap.hidden&&chEl.screen.hidden));await p.close()}
console.log('errors',errs,'FAILS',fails);await b.close();process.exitCode=fails||errs.length?1:0})();
