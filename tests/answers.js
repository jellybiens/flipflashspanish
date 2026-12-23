// Which Spanish answers are accepted, and which are not.
// Run with Playwright installed: node tests/answers.js
const { chromium } = require('playwright');const URL='file://'+require('path').resolve(__dirname,'..','index.html');
let fails=0;const ok=(n,c,x)=>{if(!c)fails++;console.log((c?'PASS ':'FAIL ')+n+(x!==undefined?' '+JSON.stringify(x):''))};
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);
// ask(tense, verb, person, pronoun): a question whose full answer uses that pronoun
await p.evaluate(()=>{window.ask=(tense,verb,i,pron,mode)=>{const row=chVerbRows().find(r=>r[0]===verb);const it=chSelItems(tense,[row],chVerbRows(),[])[i];for(let k=0;k<200;k++){const s=CH.createSession([it],[],{},{answerMode:mode||'build'});const q=CH.nextQuestion(s);if(!pron||q.accepted[0].includes(pron))return {s,q}}return null};
 window.acc=(tense,verb,i,pron,text)=>{const {q}=ask(tense,verb,i,pron);return CH.isComplete(q,CH.words(text))}});
const T=async(tense,verb,i,pron,yes,no)=>{for(const t of yes)ok(`${tense}: "${t}" accepted`,await p.evaluate(a=>acc(...a),[tense,verb,i,pron,t]));for(const t of no)ok(`${tense}: "${t}" rejected`,!await p.evaluate(a=>acc(...a),[tense,verb,i,pron,t]))};
await T('presente','ir',2,'ella',['ella va','va'],['ella','voy','él va','va va','']);
await T('presente','hablar',0,'yo',['yo hablo','hablo'],['yo','tú hablo','habla']);
await T('preterito','comer',3,'nosotros',['nosotros comimos','comimos'],['nosotros','comemos']);
await T('futuro','hablar',2,'él',['él hablará','hablará'],['él','hablaré']);
await T('futuro','venir',2,'él',['él vendrá','vendrá'],['él']);
await T('condicional','hacer',0,'yo',['yo haría','haría'],['yo']);
await T('imperfecto','ir',5,'ellas',['ellas iban','iban'],['ellas']);
await T('progresivo','hablar',5,'ellos',['ellos están hablando','están hablando'],['hablando','ellos hablando','están','ellos están','hablando están']);
await T('perfecto','hablar',0,'yo',['yo he hablado','he hablado'],['hablado','yo hablado','he','yo he']);
await T('pluscuamperfecto','comer',1,'tú',['tú habías comido','habías comido'],['comido','habías','tú comido']);
await T('futuro_perfecto','hacer',3,'nosotras',['nosotras habremos hecho','habremos hecho'],['hecho','habremos']);
await T('condicional_compuesto','ver',4,'vosotros',['vosotros habríais visto','habríais visto'],['visto']);
await T('presente','convertirse',0,'yo',['yo me convierto','me convierto'],['convierto','yo convierto','me']);
await T('perfecto','convertirse',2,'ella',['ella se ha convertido','se ha convertido'],['ha convertido','ella ha convertido','se convertido','convertido']);
await T('progresivo','convertirse',3,'nosotros',['nosotros nos estamos convirtiendo','nos estamos convirtiendo'],['estamos convirtiendo','nosotros estamos convirtiendo']);
await T('imperativo_neg','hablar',0,'tú',['tú no hables','no hables','no hables tú'],['hables','tú hables','no','no tú hables']);
await T('imperativo_neg','convertirse',0,'tú',['tú no te conviertas','no te conviertas'],['no conviertas','te conviertas','tú te conviertas']);
await T('imperativo_aff','convertirse',0,null,['conviértete'],['te','convierte']);
await T('imperativo_aff','hablar',0,null,['habla'],['no habla']);
await T('subjuntivo','hablar',0,'yo',['Ana quiere que yo hable','Ana quiere que hable','ana quiere que hable'],['quiere que hable','Ana quiere hable','que hable','hable','Ana quiere que']);
// English answers keep their words
const eng=await p.evaluate(()=>{const out={n:0,bad:[],pron:0,form:0};for(let k=0;k<4;k++)for(let g=1;g<=chVerbRows().length/5;g++)for(const it of chInfItems(chGroupRows(g),chVerbRows().slice(0,g*5))){it.dir='es2en';const q=CH.nextQuestion(CH.createSession([it],[],{}));out.n++;const t=q.tiles.map(x=>x.text),inf=t.filter(x=>/^to \S/.test(x)),right=q.tiles.filter(x=>x.correct);
  const say=w=>out.bad.push(w+': '+q.prompt+' '+t.join(' | '));if(t.some(x=>/^to$/i.test(x)))say('loose to');if(right.length!==1||!/^to \S/.test(right[0].text)||!it.en.split(' / ').includes(right[0].text))say('answer not one tile');if(inf.length<3)say('too few infinitives');if(new Set(t).size!==t.length)say('repeat');
  if(q.tiles.some(x=>!x.correct&&CH.isComplete(q,[x.text])))say('wrong tile accepted');if(!q.accepted.every(a=>a.length===1&&/^to \S/.test(a[0]))||q.accepted.length!==new Set(it.en.split(' / ')).size)say('accepted answers');if(t.some(x=>/^(I|you|he|she|we|they)$/.test(x)))out.pron++;if(t.length>inf.length+1)out.form++}return {...out,nbad:out.bad.length,bad:out.bad.slice(0,6)}});
ok('English infinitives: one tile each, among others',eng.nbad===0&&eng.pron===eng.n&&eng.n>200,eng);
ok('an English infinitive can be placed, taken back and checked',await p.evaluate(()=>{const it=chInfItems(chGroupRows(1),chVerbRows())[0];it.dir='es2en';const s=CH.createSession([it],[],{});const q=CH.nextQuestion(s),id=q.tiles.find(x=>x.correct).id;CH.place(s,id);const a=CH.builtWords(q).join();CH.undo(s);const b=q.built.length;CH.place(s,id);const r=CH.check(s);return /^to /.test(a)&&b===0&&r.correct}));
// the word bank is about verbs
const bank=JSON.parse(await p.evaluate(()=>{const h={},bad=[];let n=0,verbs=0,prons=0,few=0;for(let k=0;k<2;k++)for(const t of CH_PROG.order.filter(t=>t!=='inf')){const rows=chVerbRows().filter(r=>chVerbForms(CH_PROG.tenses[t].track,r).length);for(const upto of [5,rows.length])for(const it of chSelItems(t,rows.slice(0,upto),rows.slice(0,upto),[])){const q=CH.nextQuestion(CH.createSession([it],[],{}));if(!q)continue;n++;const P=q.tiles.filter(x=>CH.isPronoun(x.text)).length,need=q.tiles.filter(x=>x.correct&&CH.isPronoun(x.text)).length,V=q.tiles.length-P;h[P]=(h[P]||0)+1;prons+=P;verbs+=V;if(P>Math.max(3,need)||(P>=V&&need<2))bad.push(q.tiles.map(x=>x.text).join(' | '));if(q.tiles.filter(x=>!x.correct&&!CH.isPronoun(x.text)).length<2)few++;
  for(const a of q.accepted){const bag=q.tiles.map(x=>x.text);for(const w of a){const i=bag.indexOf(w);if(i<0)bad.push('missing '+w);else bag.splice(i,1)}}}}return JSON.stringify({n,h,perBank:[(prons/n).toFixed(1),(verbs/n).toFixed(1)],few,nbad:bad.length,bad:bad.slice(0,6)})}));
ok('at most three pronouns, more verbs than pronouns, nothing needed is missing',bank.nbad===0&&bank.few===0,bank);
// sweep every conjugation question
const sweep=JSON.parse(await p.evaluate(()=>{let n=0,bad=[],max=0,noSubj=0;const CL=['me','te','se','nos','os'];
 for(const t of CH_PROG.order.filter(t=>t!=='inf')){const rows=chVerbRows().filter(r=>chVerbForms(CH_PROG.tenses[t].track,r).length);for(const it of chSelItems(t,rows,chVerbRows(),[])){const s=CH.createSession([it],[],{});const q=CH.nextQuestion(s);n++;max=Math.max(max,q.tiles.length);
  const full=q.accepted[0];const subj=full.find(w=>CH_SUBJECTS.includes(w));
  if(!subj){noSubj++;if(t!=='imperativo_aff')bad.push('no subject '+full.join(' '))}
  else{const drop=full.filter(w=>w!==subj).join(' ');if(q.accepted[1].join(' ')!==drop)bad.push('variant '+q.accepted[1].join(' '));}
  for(const a of q.accepted){ // buildable from the tiles, and keeps every required word
   const bag=q.tiles.map(x=>x.text);for(const w of a){const i=bag.indexOf(w);if(i<0)bad.push('not buildable '+a.join(' '));else bag.splice(i,1)}
   const need=full.filter(w=>w!==subj);if(!need.every(w=>a.includes(w)))bad.push('lost a word '+a.join(' '));
   if(!a.length)bad.push('empty');}
  // no wrong tile is part of any accepted answer; no single wrong tile is accepted
  for(const x of q.tiles.filter(x=>!x.correct)){if(CH.isComplete(q,[x.text])||(subj&&CH.isComplete(q,[subj,x.text])))bad.push('wrong tile accepted '+x.text);}
  if(subj&&q.tiles.some(x=>!x.correct&&CH_SUBJECTS.includes(x.text)&&chVerbForms(CH_PROG.tenses[t].track,chVerbRows().find(r=>r[0]===it.inf)).length===6&&CH_PRONOUNS[Number(it.id.split(':')[2])].includes(x.text)))bad.push('same-person pronoun offered as wrong '+full.join(' ')+' '+x.text);
 }}return JSON.stringify({n,max,noSubj,nbad:bad.length,bad:bad.slice(0,8)})}));
ok('every conjugation question: variants buildable, required words kept, no wrong tile accepted',sweep.nbad===0,sweep);
// Immediate Feedback follows the same rules
ok('immediate: "va" alone completes',await p.evaluate(()=>{const {s,q}=ask('presente','ir',2,'ella','immediate');const r=CH.place(s,q.tiles.find(t=>t.text==='va').id);return r.complete&&r.result.correct&&s.lives===3}));
ok('immediate: "ella" then "va" completes',await p.evaluate(()=>{const {s,q}=ask('presente','ir',2,'ella','immediate');const a=CH.place(s,q.tiles.find(t=>t.text==='ella').id);const r=CH.place(s,q.tiles.find(t=>t.text==='va').id);return a.hit&&!a.complete&&r.complete&&r.result.correct}));
ok('immediate: participle before auxiliary is a miss',await p.evaluate(()=>{const {s,q}=ask('perfecto','hablar',0,'yo','immediate');const r=CH.place(s,q.tiles.find(t=>t.text==='hablado').id);return r.miss&&s.lives===2}));
console.log('errors',errs,'FAILS',fails);await b.close();process.exitCode=fails||errs.length?1:0})();
