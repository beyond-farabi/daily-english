{
/* ---------- data ---------- */
const W=window,GRAMMAR=W.DE_GRAMMAR||[],PRON=W.DE_PRON||[],DECKS=W.DE_DECKS||[],WLESS=W.DE_WLESS||[],WTASKS=W.DE_WTASKS||[],SLESS=W.DE_SLESS||[],SITUATIONS=W.DE_SITUATIONS||[],GX=W.DE_GX||{},GXMORE=W.DE_GXMORE||{},GXLONG=W.DE_GXLONG||{};
const READS={};
for(const id of Object.keys(GX)){const r=GX[id].read;if(!r) continue;const p=r.p.slice();(GXMORE[id]||[]).slice().sort((a,b)=>b[0]-a[0]).forEach(([pos,t])=>p.splice(pos,0,t));if(GXLONG[id]){const [pos,arr]=GXLONG[id];p.splice(Math.min(pos,p.length),0,...arr)}READS[id]={t:r.t,p}}

/* ---------- helpers ---------- */
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const strip=s=>String(s||'').replace(/<[^>]+>/g,'');
const pad=n=>String(n).padStart(2,'0');
const keyOf=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const todayK=()=>keyOf(new Date());
const parseKey=k=>{const [y,m,d]=String(k).split('-').map(Number);return new Date(y,(m||1)-1,d||1)};
const addDays=(k,n)=>{const d=parseKey(k);d.setDate(d.getDate()+n);return keyOf(d)};
const diffDays=(a,b)=>Math.round((parseKey(b)-parseKey(a))/864e5);
const fmtDate=k=>parseKey(k).toLocaleDateString('en-GB',{day:'numeric',month:'short'});
const wc=t=>{t=String(t||'').trim();return t?t.split(/\s+/).length:0};
const nz=s=>String(s??'').toLowerCase().replace(/[’‘`]/g,"'").replace(/[.,!?;:"“”()]/g,' ').replace(/\s+/g,' ').trim();
const MK=/\[\[([^|\]]+)\|([^\]]+)\]\]/g;
const unmark=s=>String(s).replace(MK,'$1');
const hm=m=>m>=60?`${Math.floor(m/60)}h ${pad(m%60)}m`:`${m}m`;
const NEWMAX=8,INT={1:1,2:2,3:4,4:8,5:16,6:32},GLV=['e','m','h'],LVN={e:'Easy',m:'Medium',h:'Hard'},PASS=8;
const ICON={
 check:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
 spk:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/></svg>',
 mic:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10v1a7 7 0 0 1-14 0v-1M12 18v4"/></svg>',
 copy:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
 spark:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4z"/></svg>',
 lock:'<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="1"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'
};

/* ---------- lesson index ---------- */
const SECS={
 grammar:{list:GRAMMAR,name:'Grammar',unit:'Unit',code:'g',href:i=>'#grammar-'+(i+1)},
 pronunciation:{list:PRON,name:'Pronunciation',unit:'Lesson',code:'p',href:i=>'#pronunciation-'+(i+1)},
 writing:{list:WLESS,name:'Writing',unit:'Lesson',code:'w',href:i=>'#writing-l'+(i+1)},
 speaking:{list:SLESS,name:'Speaking',unit:'Lesson',code:'s',href:i=>'#speaking-l'+(i+1)}
};
const LES={};for(const [sec,o] of Object.entries(SECS)) o.list.forEach((l,i)=>{LES[l.id]={l,sec,i}});
const NLESS=Object.keys(LES).length;
const WORDS=DECKS.flatMap(d=>d.items.map(([w,m,e])=>({k:d.id+':'+w,w,m,e,deck:d.id})));
const PHR=[['Starting','Well, let me think…','That’s a good question.','To be honest,…'],['Reasons and examples','The main reason is…','For example,… / For instance,…','On top of that,…'],['Opinions','I’d say that…','I tend to think that…','It depends on…'],['Agreeing and disagreeing','That’s a good point.','I see what you mean, but…','To some extent, yes.'],['Checking','Sorry, could you say that again?','What do you mean by…?','So, are you saying that…?'],['Finishing','So, overall,…','That’s why…','Anyway, that’s my view.']];

/* ---------- state ---------- */
const LSK='daily-english:v1';
let firstRun=false;
const blank=()=>({v:2,name:'',goal:60,done:{},vocab:{},newLog:{d:'',n:0},mist:{},drafts:{},fb:{},log:{},study:{},updated:0});
function norm(s){
 const o=Object.assign(blank(),s&&typeof s==='object'?s:{});
 for(const k of ['done','vocab','mist','drafts','fb','log','study']) if(!o[k]||typeof o[k]!=='object'||Array.isArray(o[k])) o[k]={};
 if(!o.newLog||typeof o.newLog!=='object') o.newLog={d:'',n:0};
 if(o.plan&&(typeof o.plan!=='object'||!(+o.plan.n>=1)||!o.plan.L||typeof o.plan.L!=='object')) delete o.plan;else if(o.plan) o.plan.n=Math.floor(+o.plan.n);
 o.name=String(o.name||'').slice(0,40);o.goal=Math.min(480,Math.max(10,+o.goal||60));return o;
}
function loadLocal(){let s=null;try{s=JSON.parse(localStorage.getItem(LSK)||'null')}catch(e){}if(!s){s=blank();firstRun=true}return norm(s)}
let S=loadLocal();
const U={qa:{},qs:{},lv:{},flip:false,deck:'all',vsent:'',pd:null,shOn:-1,shHeard:'',sp:{},model:{},rv:null,busy:false,reset:false,clr:false,marks:true};
let ref=null,writing=false,again=false,dirty=false,saveT=0,syncState='local';
const cap={sample:null,dict:null,tts:null,ttsClaude:false};let ttsState='idle',dictOn=false,dictTo=null;
function writeLocal(){try{localStorage.setItem(LSK,JSON.stringify(S))}catch(e){}}
function save(){S.updated=Date.now();dirty=true;writeLocal();clearTimeout(saveT);saveT=setTimeout(flush,1200)}
async function flush(){if(!ref) return;if(writing){again=true;return}writing=true;const body=JSON.parse(JSON.stringify(S));
 try{await ref.set(body);if(S.updated===body.updated) dirty=false;setSync('synced')}catch(e){setSync(e&&e.code==='quota_exceeded'?'full':'error')}
 writing=false;if(again){again=false;flush()}}
function merge(r,l){
 const o=norm(JSON.parse(JSON.stringify(r)));
 if((+l.updated||0)>(+r.updated||0)){o.name=l.name||o.name;o.goal=l.goal||o.goal}
 for(const [k,v] of Object.entries(l.done)){const a=o.done[k];
  if(!a){o.done[k]=v;continue}
  if(v.lv||a.lv){const lv=Object.assign({},a.lv||{});for(const [x,rv] of Object.entries(v.lv||{})) if(!lv[x]||(rv.best||0)>(lv[x].best||0)) lv[x]=rv;o.done[k]=Object.assign({},a,v,{lv})}
  else if((v.ok&&!a.ok)||(v.best||0)>(a.best||0)) o.done[k]=v}
 for(const [k,v] of Object.entries(l.vocab)) if(!o.vocab[k]||(v.b||0)>(o.vocab[k].b||0)) o.vocab[k]=v;
 for(const [k,v] of Object.entries(l.mist)) if(!o.mist[k]) o.mist[k]=v;
 for(const [k,v] of Object.entries(l.drafts)) if(String(v).length>String(o.drafts[k]||'').length) o.drafts[k]=v;
 for(const [k,v] of Object.entries(l.fb)) if(!o.fb[k]||(v.at||0)>(o.fb[k].at||0)) o.fb[k]=v;
 for(const [d,v] of Object.entries(l.log)){const a=o.log[d]||(o.log[d]={});for(const [k,n] of Object.entries(v)) a[k]=Math.max(a[k]||0,n)}
 for(const [d,m] of Object.entries(l.study)) o.study[d]=Math.max(o.study[d]||0,m);
 if(l.newLog.d===o.newLog.d) o.newLog.n=Math.max(o.newLog.n,l.newLog.n);else if(l.newLog.d>o.newLog.d) o.newLog=l.newLog;
 if(l.plan&&!o.plan) o.plan=JSON.parse(JSON.stringify(l.plan));
 else if(l.plan&&o.plan){o.plan.n=Math.max(o.plan.n,l.plan.n);for(const [n,b] of Object.entries(l.plan.L)){const a=o.plan.L[n];if(!a){o.plan.L[n]=b;continue}
  a.d=a.d&&b.d?(a.d<b.d?a.d:b.d):(a.d||b.d||'');a.k=Math.max(+a.k||0,+b.k||0);a.v=Math.max(+a.v||0,+b.v||0);a.r=Math.max(+a.r||0,+b.r||0);a.s=a.s&&b.s?(a.s<b.s?a.s:b.s):(a.s||b.s||'');if(a.g===undefined&&b.g!==undefined) a.g=b.g}}
 o.updated=Math.max(+r.updated||0,+l.updated||0);return o;
}
const SYNC={local:['','Saved in this browser'],connecting:['','Connecting to your account…'],synced:['ok','Synced to your Claude account'],slow:['warn',"Can't reach your account yet. Saved in this browser."],error:['warn','Sync paused. Saved in this browser.'],full:['warn','Account storage is full. Saved in this browser.']};
function setSync(s){syncState=s;const [c,t]=SYNC[s]||SYNC.local;const h=`<i class="dot ${c}"></i>${t}`;const a=$('#sync');if(a) a.innerHTML=h;const b=$('#sync2');if(b) b.innerHTML=h}

/* ---------- progress ---------- */
const passMark=n=>Math.max(1,Math.round(n*.75));
const isG=id=>!!(GX[id]&&GX[id].q);
const lvRec=(id,lv)=>{const d=S.done[id];return d&&d.lv&&d.lv[lv]||null};
const legacyPass=id=>{const d=S.done[id];if(!d) return false;const L=d.lv?d.legacy:d;return !!(L&&L.n&&(L.best||0)>=passMark(L.n))};
const lvPassed=(id,lv)=>{const r=lvRec(id,lv);return !!r&&(r.best||0)>=PASS};
/* Medium opens after 8/10 on Easy, Hard after 8/10 on Medium. A level already attempted stays open. */
const lvOpen=(id,lv)=>lv==='e'||!!lvRec(id,lv)||(lv==='m'?(lvPassed(id,'e')||legacyPass(id)):lvPassed(id,'m'));
const mastered=id=>isG(id)&&GLV.every(l=>lvPassed(id,l));
function isDone(id){if(isG(id)) return lvPassed(id,'e')||legacyPass(id);const d=S.done[id];if(!d) return false;if(d.ok) return true;return (d.best||0)>=passMark(d.n||1)}
function logAct(k,n){const t=todayK(),d=S.log[t]||(S.log[t]={});d[k]=(d[k]||0)+(n||1)}
const active=d=>!!d&&Object.values(d).some(v=>v>0);
function streaks(){const k=todayK();let cur=0,d=active(S.log[k])?k:addDays(k,-1),g=0;while(active(S.log[d])&&g++<3000){cur++;d=addDays(d,-1)}return cur}
const lessonsDone=()=>Object.keys(LES).filter(isDone).length;
function vqueue(deck){const k=todayK(),pool=WORDS.filter(w=>deck==='all'||w.deck===deck);
 const due=pool.filter(w=>S.vocab[w.k]&&S.vocab[w.k].due<=k).sort((a,b)=>{const A=S.vocab[a.k],B=S.vocab[b.k];return A.due<B.due?-1:A.due>B.due?1:(A.t||0)-(B.t||0)});
 const used=S.newLog.d===k?S.newLog.n:0,fresh=pool.filter(w=>!S.vocab[w.k]).slice(0,Math.max(0,NEWMAX-used));return {due,fresh,q:[...due,...fresh]}}
const deckStat=id=>{const it=WORDS.filter(w=>w.deck===id);let m=0,l=0;it.forEach(w=>{const v=S.vocab[w.k];if(v&&v.b>=4) m++;else if(v) l++});return {n:it.length,m,l}};
function nextUp(){for(const sec of ['grammar','pronunciation','writing','speaking']){const o=SECS[sec],i=o.list.findIndex(l=>!isDone(l.id));if(i>=0) return {sec,i,l:o.list[i],o}}return null}
function getQ(qid){if(qid.includes('.')){const [id,lv]=qid.split('.');return GX[id]&&GX[id].q&&GX[id].q[lv]||null}const L=LES[qid];return L&&L.l.quiz||null}
const mistKeys=()=>Object.keys(S.mist).filter(k=>{const [qid,i]=k.split('#'),q=getQ(qid);return q&&q[+i]}).sort((a,b)=>(S.mist[a].at||0)-(S.mist[b].at||0));

/* ---------- day plan: 21 days, about 60–75 minutes each ---------- */
/* A day moves on only when every task is done; the next visit then opens the next day.
   Skipping ahead is allowed after a hold-to-confirm. */
const PLAN_LEN=21;
const BUNDLE=(()=>{const seq='PWSPWPSPWSPWPSPWSPWSP',c={P:0,W:0,S:0};return [...seq].map(t=>({t,i:c[t]++}))})();
const prec=n=>{const L=S.plan.L;return L[n]||(L[n]={s:todayK(),d:'',k:0,v:0,r:0})};
function unitFor(n){if(n<=GRAMMAR.length) return GRAMMAR[n-1];const R=prec(n);if(R.g===undefined){const u=GRAMMAR.find(l=>!lvPassed(l.id,'h'));R.g=u?u.id:''}return R.g?LES[R.g].l:null}
function dayTasks(n){
 const R=prec(n),T=[],q=vqueue('all').q.length;
 if(n<=GRAMMAR.length){const L=GRAMMAR[n-1],e=lvPassed(L.id,'e')||legacyPass(L.id),m=lvPassed(L.id,'m');
  T.push({k:'g',name:`Grammar · Unit ${pad(n)}`,t:L.t,sub:`Easy ${e?'✓':'–'} · Medium ${m?'✓':'–'} · pass each with 8/10`,mins:35,href:SECS.grammar.href(n-1),done:m});}
 else{const L=unitFor(n);
  if(L){const i=LES[L.id].i,h=lvPassed(L.id,'h');T.push({k:'g',name:`Grammar · Unit ${pad(i+1)} Hard`,t:L.t,sub:`Hard level ${h?'✓':'–'} · pass with 8/10`,mins:20,href:SECS.grammar.href(i),done:h})}
  else{const mk=mistKeys().length;T.push({k:'g',name:'Grammar review',t:'One round of your mistakes list',sub:mk?`${mk} on your list`:'Your list is empty',mins:15,href:'#review',done:(R.r||0)>=1||!mk})}}
 T.push({k:'v',name:'Vocabulary',t:'Review 10 cards',sub:`${Math.min(10,R.v||0)} of 10 done${!q&&(R.v||0)<10?' · no cards left today':''}`,mins:8,href:'#vocabulary',done:(R.v||0)>=10||!q});
 const B=n<=BUNDLE.length?BUNDLE[n-1]:null;
 if(B&&B.t==='P'){const L=PRON[B.i],d=isDone(L.id);T.push({k:'o',name:`Pronunciation · Lesson ${pad(B.i+1)}`,t:L.t,sub:`Pass the lesson practice ${d?'✓':'–'}`,mins:15,href:SECS.pronunciation.href(B.i),done:d})}
 else if(B&&B.t==='W'){const L=WLESS[B.i],K=WTASKS[B.i],a=isDone(L.id),b=isDone(K.id);T.push({k:'o',name:`Writing · Lesson and task ${pad(B.i+1)}`,t:`${L.t}, then “${K.t}”`,sub:`Lesson ${a?'✓':'–'} · Task ${b?'✓':'–'}`,mins:30,href:a?'#writing-t'+(B.i+1):SECS.writing.href(B.i),done:a&&b})}
 else if(B&&B.t==='S'){const L=SLESS[B.i],K=SITUATIONS[B.i],a=isDone(L.id),b=isDone(K.id);T.push({k:'o',name:`Speaking · Lesson and practice ${pad(B.i+1)}`,t:`${L.t}, then “${K.t}”`,sub:`Lesson ${a?'✓':'–'} · Practice ${b?'✓':'–'}`,mins:25,href:a?'#speaking-p'+(B.i+1):SECS.speaking.href(B.i),done:a&&b})}
 return T;
}
const dayFull=n=>dayTasks(n).every(t=>t.done);
function ensurePlan(){
 if(S.plan&&S.plan.n>=1) return;
 /* first time: skip past days whose lessons are already finished */
 S.plan={n:1,L:{}};let n=1;
 while(n<=GRAMMAR.length&&dayTasks(n).filter(t=>t.k!=='v').every(t=>t.done)){S.plan.L[n]={s:'',d:'pre',k:0,v:10,r:0};n++}
 S.plan.n=n;prec(n);save();
}
function startDay(n){S.plan.n=n;const R=prec(n);R.s=todayK();save()}
/* called when the page opens: a finished day hands over to the next one */
function rollDay(){const n=S.plan.n,R=prec(n);if(R.d&&!R.k){startDay(n+1);U.dayMsg=`Day ${n} is done. Day ${n+1} starts now.`;return true}return false}
function checkDay(){const n=S.plan.n,R=prec(n);if(!R.d&&dayFull(n)){R.d=todayK();save();toast(`Day ${n} complete. Day ${n+1} opens on your next visit.`);return true}return false}
function dayCount(){return Math.max(PLAN_LEN,S.plan.n)}
function stripHTML(){const n=S.plan.n,c=dayCount();let h='';for(let i=1;i<=c;i++){const R=S.plan.L[i],cls=i===n?'now'+(R&&R.d?' ok':''):R&&R.k?'skip':R&&R.d?'ok':i<n?'skip':'';h+=`<i class="${cls}" title="Day ${i}${R&&R.d&&R.d!=='pre'?' · done '+fmtDate(R.d):R&&R.d==='pre'?' · done before the plan':R&&R.k?' · skipped':i===n?' · today':''}"></i>`}return `<div class="dstrip" style="--c:${c}" role="img" aria-label="Day ${n} of ${c}">${h}</div>`}
function dayHTML(){
 const n=S.plan.n,R=prec(n),T=dayTasks(n),dn=T.filter(t=>t.done).length,mins=T.reduce((a,t)=>a+t.mins,0),done=!!R.d,next=T.find(t=>!t.done);
 return `<div class="day ${done?'isdone':''}"><div class="dayhd"><div><span class="kicker">${n<=PLAN_LEN?`Day plan · ${PLAN_LEN} days`:'Extra days · Hard levels and review'}</span><h1 class="nexth">Day <em>${pad(n)}</em>${n<=PLAN_LEN?`<small> of ${PLAN_LEN}</small>`:''}</h1></div><div class="dmeta"><b>${dn}/${T.length}</b><span>tasks done</span><b>~${mins}</b><span>minutes</span><b>${streaks()}</b><span>day streak</span></div></div>
 ${stripHTML()}
 <div class="dtasks">${T.map(t=>`<a class="dt ${t.done?'ok':''}" href="${t.href}"><span class="box">${t.done?ICON.check:''}</span><span class="dtx"><b>${t.name}</b><span>${esc(t.t)}</span><span class="note">${t.sub}</span></span><span class="dmin">${t.mins} min</span></a>`).join('')}</div>
 ${done?`<div class="dfin"><b>Day ${n} complete.</b><span>Day ${n+1} opens next time you visit. Ready now?</span><button class="btn acc" data-act="dnext">Start Day ${n+1}</button></div>`
 :`<div class="row dact"><a class="btn acc" href="${next.href}">Continue: ${next.name.split(' · ')[0]}</a><button class="btn ghost sm" data-act="dskip">Go to Day ${n+1}</button></div><p class="note">Ticks appear by themselves as you work. The day moves on only when all ${T.length} are done.</p>`}</div>`;
}
/* hold-to-confirm skip dialog */
let holdT=0,holdOn=false;
function skipOpen(){const n=S.plan.n,T=dayTasks(n),left=T.filter(t=>!t.done),pct=Math.round((T.length-left.length)/T.length*100);
 $('#skipb').innerHTML=`<span class="kicker" style="color:var(--bad)">Day ${n} isn’t finished</span><h2 id="skh">Are you sure you want to go to Day ${n+1}?</h2>
 <div class="skring" style="--p:${pct}"><b>${T.length-left.length}/${T.length}</b><span>done</span></div>
 <p style="margin:0 0 6px">Still open on Day ${n}:</p><ul class="skl">${left.map(t=>`<li><b>${t.name}</b> <span class="note" style="margin:0">${esc(t.t)}</span></li>`).join('')}</ul>
 <p class="note">Day ${n} will be marked as skipped on your plan. Its lessons stay open, so you can finish them any time.</p>
 <div class="row" style="margin-top:16px"><button class="btn" data-act="close" id="skstay">Stay on Day ${n}</button><button class="btn ghost hold" id="skhold" aria-describedby="skhint"><span class="fill"></span><span class="lbl">Hold to go to Day ${n+1}</span></button></div><p class="note" id="skhint">Press and hold for 1.5 seconds.</p>`;
 $('#skip').classList.add('open');setTimeout(()=>{const b=$('#skstay');if(b) b.focus()},30)}
function holdStart(e){if(holdOn) return;const b=$('#skhold');if(!b) return;if(e&&e.type==='pointerdown') try{b.setPointerCapture(e.pointerId)}catch(x){}holdOn=true;b.classList.add('on');holdT=setTimeout(()=>{holdOn=false;b.classList.remove('on');doSkip()},1500)}
function holdStop(){if(!holdOn) return;holdOn=false;clearTimeout(holdT);const b=$('#skhold');if(b) b.classList.remove('on')}
function doSkip(){const n=S.plan.n;prec(n).k=1;$('#skip').classList.remove('open');startDay(n+1);toast(`Day ${n} skipped. Day ${n+1} starts now.`);location.hash='#home';render();scrollTo(0,0)}

/* ---------- small UI ---------- */
let toastT=0;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),2800)}
const sayBtn=t=>`<button class="say needs-tts" data-act="say" data-say="${esc(t)}" aria-label="Listen">${ICON.spk}</button>`;
function copyText(text){const show=()=>{$('#cpyt').value=text;$('#cpy').classList.add('open');$('#cpyt').focus();$('#cpyt').select()};
 try{navigator.clipboard.writeText(text).then(()=>toast('Copied. Paste it into a Claude chat.'),show)}catch(e){show()}}
function speak(text){speakLines([String(text)])}
function speakLines(lines){const t=cap.tts;if(!t) return;if(ttsState==='speaking'||ttsState==='paused'){try{t.stop()}catch(e){}return}
 const p=cap.ttsClaude&&lines.length>1?t.speak(lines.map(x=>({text:String(x).slice(0,2000),language:'en'}))):t.speak(lines.join(' ').slice(0,cap.ttsClaude?2000:20000),{language:'en'});
 Promise.resolve(p).catch(e=>{if(e&&e.code==='not_granted'){cap.tts=null;document.body.classList.remove('tts')}})}
const crumb=(...p)=>`<nav class="crumb">${p.map(([t,h])=>h?`<a href="${h}">${t}</a>`:`<span>${t}</span>`).join(' / ')}</nav>`;
const lvlChip=l=>`<span class="lv">${l}</span>`;
function lvMarks(id){if(!isG(id)) return '';return `<span class="lvs" aria-label="Easy, medium and hard results">${GLV.map(l=>{const r=lvRec(id,l),c=lvPassed(id,l)||(l==='e'&&legacyPass(id))?'p':r?'t':lvOpen(id,l)?'':'x';return `<i class="${c}" title="${LVN[l]}${r?': best '+r.best+'/10':''}">${l.toUpperCase()}</i>`}).join('')}</span>`}

/* ---------- quiz ---------- */
function quizItems(qid){
 if(qid==='rv') return (U.rv||[]).map(k=>{const [q,i]=k.split('#'),arr=getQ(q);if(!arr||!arr[+i]) return null;const [id,lv]=q.split('.'),L=LES[id];return {k,src:(L?L.l.t:id)+(lv?' · '+LVN[lv]:''),q:arr[+i]}}).filter(Boolean);
 const arr=getQ(qid)||[];return arr.map((q,i)=>({k:qid+'#'+i,q}));
}
const isRight=(q,a)=>q[0]==='mc'?a===q[3]:(a!=null&&String(a).trim()!==''&&q[2].some(x=>nz(x)===nz(a)));
function quizBody(qid){
 const items=quizItems(qid),ans=U.qa[qid]||(U.qa[qid]={}),sub=!!U.qs[qid];
 const answered=items.filter((it,i)=>ans[i]!=null&&String(ans[i]).trim()!=='').length,score=items.reduce((a,it,i)=>a+(isRight(it.q,ans[i])?1:0),0);
 const pm=qid.includes('.')?PASS:passMark(items.length);
 return items.map((it,i)=>{const q=it.q,ok=sub?isRight(q,ans[i]):null;let body;
  if(q[0]==='mc') body=`<div class="opts">${q[2].map((o,j)=>`<button class="opt ${sub&&j===q[3]?'right':sub&&ans[i]===j?'wrong':''}" data-act="qmc" data-q="${qid}" data-i="${i}" data-v="${j}" aria-pressed="${ans[i]===j}" ${sub?'disabled':''}><span class="k">${'ABCD'[j]}</span><span>${esc(o)}</span></button>`).join('')}</div>`;
  else body=`<input type="text" id="g-${qid}-${i}" data-inp="qgap" data-q="${qid}" data-i="${i}" value="${esc(ans[i]||'')}" autocomplete="off" autocapitalize="off" spellcheck="false" ${sub?'disabled':''} aria-label="Answer to question ${i+1}">${sub&&!ok?`<div class="ans">Answer: <b>${esc(q[2][0])}</b></div>`:''}`;
  return `<div class="qi ${ok===true?'ok':ok===false?'no':''}">${it.src?`<div class="note" style="margin:0 0 6px">${esc(it.src)}</div>`:''}<p class="qq"><span class="qn">${pad(i+1)}</span><span>${esc(q[1])}</span></p>${body}${sub?`<p class="x">${ok?'✓':'×'} ${esc(q[0]==='mc'?q[4]:q[3])}</p>`:''}</div>`}).join('')
 +(sub?`<div class="qres"><b>${score}/${items.length}</b><span>${qid==='rv'?(score===items.length?'All correct. Answers you get right twice leave the list.':'Wrong answers stay on your list.'):score>=pm?'Passed.':`You need ${pm} to pass. Read the notes, then try again.`}</span><button class="btn ghost" data-act="qretry" data-q="${qid}">Try again</button></div>`
 :`<button class="btn" id="qcheck-${qid}" data-act="qcheck" data-q="${qid}" ${answered<items.length?'disabled':''}>Check answers <span class="mono" style="opacity:.7">${answered}/${items.length}</span></button>`);
}
function quizHTML(qid,title){const n=(getQ(qid)||[]).length;return `<div class="quiz" id="quiz"><div class="row sb"><h2>${title||'Practice'}</h2><span class="num small mut">${n} questions · pass ${passMark(n)}</span></div>${quizBody(qid)}</div>`}
function gPractice(id){
 let cur=U.lv[id]||'e';if(!lvOpen(id,cur)) cur='e';
 const tabs=GLV.map(l=>{const open=lvOpen(id,l),r=lvRec(id,l);return `<button class="lvtab" data-act="lvtab" data-id="${id}" data-lv="${l}" aria-pressed="${cur===l}" ${open?'':'disabled aria-disabled="true"'}><span>${LVN[l]} ${open?'':ICON.lock}</span><small>${r?`best ${r.best}/10${(r.best||0)>=PASS?' ✓':''}`:open?'10 questions':'locked'}</small></button>`}).join('');
 const msg=!lvOpen(id,'m')?'Score 8 or more on Easy to unlock Medium.':!lvOpen(id,'h')?'Score 8 or more on Medium to unlock Hard.':mastered(id)?'All three levels passed. This unit is mastered.':'Pass each level with 8 or more out of 10.';
 return `<div class="quiz" id="quiz"><div class="row sb"><h2>Practice</h2><span class="num small mut">30 questions</span></div><div class="lvtabs" role="group" aria-label="Difficulty">${tabs}</div><p class="lockmsg">${msg}</p>${quizBody(id+'.'+cur)}</div>`;
}

/* ---------- reading ---------- */
function markup(s,pi,ctr){let out='',last=0;s.replace(MK,(m,a,b,off)=>{const gi=ctr?ctr.i++:0;out+=esc(s.slice(last,off))+`<span class="gm" role="button" tabindex="0" data-act="gnote" data-p="${pi}" data-i="${gi}" data-n="${esc(b)}">${esc(a)}</span>`;last=off+m.length;return m});return out+esc(s.slice(last))}
function readHTML(id,n){
 const R=READS[id];if(!R) return '';const words=R.p.map(unmark).join(' ').split(/\s+/).length,marks=R.p.join(' ').match(MK);
 return `<section class="reading" id="reading"><div class="wrap"><div class="rhead"><div><span class="kicker">Reading · Unit ${pad(n)}</span><h2>${esc(R.t)}</h2><p class="note">${words} words · about ${Math.max(1,Math.round(words/170))} min · ${marks?marks.length:0} marked examples. Tap a marked phrase to see why it is used.</p></div>
 <div class="rtools"><button class="btn ghost sm needs-tts" data-act="readall" data-id="${id}">${ICON.spk}Listen</button><label class="switch"><input type="checkbox" data-chg="marks" ${U.marks?'checked':''}> Show grammar marks</label></div></div>
 <div class="rbody">${R.p.map((p,i)=>`<p>${markup(p,i)}</p><div class="pnote" id="pn-${i}" hidden></div>`).join('')}</div>
 <p class="note" style="margin-top:22px">Read it once for the story. Then read it again with the marks on, and try to explain each one before you tap it.</p></div></section>`;
}

/* ---------- pronunciation extras ---------- */
function pairsHTML(L){
 const P=U.pd&&U.pd.id===L.id?U.pd:(U.pd={id:L.id,n:0,score:0,cur:null,pi:0,ans:null}),pair=L.pairs[P.pi],fin=P.n>=8;
 return `<div class="quiz" id="pairs"><h2>Listen and choose</h2><p class="note">Listen to one word, then choose the word you heard. Eight rounds.</p>
 <p class="no-tts banner">Audio needs a browser that can read text aloud, such as Chrome, Edge or Safari.</p>
 ${fin?`<div class="qres"><b>${P.score}/8</b><span>${P.score>=7?'Excellent ear.':P.score>=5?'Good. Aim for 7 next time.':'Keep going. Exaggerate the difference when you speak.'}</span><button class="btn ghost" data-act="pdreset">Again</button></div>`
 :`<div class="row"><button class="btn acc needs-tts" data-act="pdplay">${ICON.spk}${P.cur?'Play again':'Play a word'}</button><span class="num small mut">round ${P.n+1}/8 · score ${P.score}</span></div>
  ${P.cur?`<div class="pairs">${pair.map(w=>`<button class="opt big ${P.ans!=null?(w===P.cur?'right':w===P.ans?'wrong':''):''}" data-act="pdpick" data-w="${esc(w)}" ${P.ans!=null?'disabled':''}>${esc(w)}</button>`).join('')}</div>
  ${P.ans!=null?`<div class="row"><b class="${P.ans===P.cur?'okt':'badt'}">${P.ans===P.cur?'Correct.':'It was “'+esc(P.cur)+'”.'}</b><button class="btn ghost sm" data-act="pdnext">Next word</button><button class="btn ghost sm needs-tts" data-act="pdboth">Hear both</button></div>`:''}`:''}`}
 <details class="small" style="margin-top:12px"><summary>All pairs</summary><p>${L.pairs.map(p=>p.join(' / ')).join(' · ')}</p></details></div>`;
}
function shadowHTML(L,n,k){
 return `<section class="sec"><h2><span class="rn">${n}.${k}</span>Shadowing</h2><p class="note">Listen, then say the sentence at the same speed and rhythm. <span class="needs-dict">Press “Say it”, speak, then press “Stop”: the page shows which words it recognised.</span></p>
 ${L.shadow.map((s,i)=>`<div class="sh"><p class="shs" id="sht-${i}">${esc(s)}</p><div class="row"><button class="btn ghost sm needs-tts" data-act="say" data-say="${esc(s)}">${ICON.spk}Listen</button><button class="btn ghost sm needs-dict mic" data-act="shmic" data-i="${i}" aria-pressed="${U.shOn===i}">${ICON.mic}<span>${U.shOn===i?'Stop':'Say it'}</span></button><span class="note" id="shr-${i}"></span></div></div>`).join('')}</section>`;
}
function shadowCheck(i){
 const r=route(),L=r.lesson&&LES[r.lesson]&&LES[r.lesson].l;if(!L||!L.shadow) return;const target=L.shadow[i];
 const heard=nz(U.shHeard).replace(/'/g,'').split(' ').filter(Boolean),bag={};heard.forEach(w=>bag[w]=(bag[w]||0)+1);
 let hit=0;const toks=target.split(/\s+/);
 const html=toks.map(t=>{const w=nz(t).replace(/'/g,'').replace(/\s/g,'');if(w&&bag[w]){bag[w]--;hit++;return `<span class="hit">${esc(t)}</span>`}return `<span class="miss">${esc(t)}</span>`}).join(' ');
 const p=$('#sht-'+i);if(p) p.innerHTML=html;const o=$('#shr-'+i);if(o) o.textContent=heard.length?`${hit} of ${toks.length} words recognised`:'Nothing was heard. Try again a little closer to the microphone.';
 if(heard.length){logAct('p');save()}
}

/* ---------- lesson page ---------- */
function vLesson(sec,i){
 const o=SECS[sec],L=o.list[i];if(!L) return vList(sec);
 const n=i+1,g=sec==='grammar'&&isG(L.id),rec=S.done[L.id];
 const ex=e=>`<li>${sayBtn(strip(e))}<span>${e}</span></li>`;
 let k=0;
 const rules=L.rules.map(([h,p,exs])=>{k++;return `<section class="rule" id="rule-${k}"><span class="rn">${n}.${k}</span><div><h2>${h}</h2><p>${p}</p>${exs&&exs.length?`<ul class="exs">${exs.map(ex).join('')}</ul>`:''}</div></section>`}).join('');
 const tbl=L.tbl?`<div class="scroll tblw"><table><thead><tr>${L.tbl[0].map(c=>`<th>${c}</th>`).join('')}</tr></thead><tbody>${L.tbl.slice(1).map(r=>`<tr>${r.map((c,j)=>j?`<td>${c}</td>`:`<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`:'';
 const errs=L.err?`<section class="sec"><h2><span class="rn">${n}.${++k}</span>Common mistakes</h2><div class="errs">${L.err.map(([w,r,why])=>`<div class="er"><p class="w"><span class="mk n">×</span>${esc(w)}</p><p class="r"><span class="mk y">✓</span>${esc(r)}</p><p class="note">${esc(why)}</p></div>`).join('')}</div></section>`:'';
 const shadow=L.shadow?shadowHTML(L,n,++k):'';
 const status=g?lvMarks(L.id):isDone(L.id)?'<span class="lv okc">complete</span>':rec?`<span class="lv">best ${rec.best}/${rec.n}</span>`:'';
 return `<section class="band"><div class="wrap">${crumb([o.name,'#'+sec],[`${o.unit} ${n}`])}
 <div class="lhead"><div class="unum">${pad(n)}</div><div><div class="row" style="gap:8px">${lvlChip(L.lvl)}${status}</div><h1>${L.t}</h1><p class="lead">${L.why}</p><div class="row jump"><button class="btn ghost sm" data-act="toquiz">Practice ↓</button>${g?'<button class="btn ghost sm" data-act="toread">Reading ↓</button>':''}</div></div></div>
 <div class="lgrid"><div>${rules}${tbl}${errs}${shadow}</div><aside class="lside">${L.pairs?pairsHTML(L):''}${g?gPractice(L.id):quizHTML(L.id)}</aside></div></div></section>
 ${g?readHTML(L.id,n):''}
 <section class="band" style="padding-top:0"><div class="wrap"><div class="pager">${i>0?`<a class="btn ghost" href="${o.href(i-1)}">‹ ${esc(o.list[i-1].t)}</a>`:'<span></span>'}${i<o.list.length-1?`<a class="btn" href="${o.href(i+1)}">${esc(o.list[i+1].t)} ›</a>`:`<a class="btn" href="#${sec}">Back to ${o.name}</a>`}</div></div></section>`;
}

/* ---------- lists ---------- */
function rowHTML(href,num,t,sub,stat,cls){return `<a class="urow ${cls||''}" href="${href}"><span class="un">${num}</span><span class="ut"><b>${t}</b><span class="small mut">${sub}</span></span><span>${stat}</span></a>`}
function lessonRow(sec,l,i){const o=SECS[sec],r=S.done[l.id],d=isDone(l.id);return rowHTML(o.href(i),pad(i+1),l.t,l.why,isG(l.id)?lvMarks(l.id):d?`<span class="lv okc">✓ ${r.best}/${r.n}</span>`:r?`<span class="lv">${r.best}/${r.n}</span>`:lvlChip(l.lvl),d?'done':'')}
function vList(sec){
 const o=SECS[sec],dn=o.list.filter(l=>isDone(l.id)).length;
 const intro={grammar:'Twenty units from the foundations to upper-intermediate. Each unit has the rules, the mistakes Indonesian speakers make most often, thirty practice questions in three levels and a reading that puts the grammar to work.',pronunciation:'Nine lessons on the sounds, stress and rhythm that matter most for Indonesian speakers. Train your ear with minimal pairs, then your mouth with shadowing.',writing:'Lessons on sentences, paragraphs, flow and style, then six real writing tasks with live checks and model answers.',speaking:'Lessons on the language that makes speech natural, then six situations to practise out loud.'}[sec];
 let body;
 if(sec==='grammar') body=[['A2','Foundations'],['B1','Intermediate'],['B2','Upper-intermediate']].map(([lv,name])=>`<h2 class="grp">${name}<span>${lv}</span></h2><div class="ulist">${o.list.map((l,i)=>l.lvl===lv?lessonRow(sec,l,i):'').join('')}</div>`).join('');
 else body=`<h2 class="grp">Lessons</h2><div class="ulist">${o.list.map((l,i)=>lessonRow(sec,l,i)).join('')}</div>`;
 if(sec==='writing') body+=`<h2 class="grp">Writing tasks</h2><div class="ulist">${WTASKS.map((t,i)=>rowHTML('#writing-t'+(i+1),'T'+(i+1),t.t,`${t.min}–${t.max} words · ${t.formal?'formal':'informal'}`,isDone(t.id)?'<span class="lv okc">done</span>':S.drafts['wt-'+t.id]?'<span class="lv">draft</span>':'',isDone(t.id)?'done':'')).join('')}</div>`;
 if(sec==='speaking') body+=`<h2 class="grp">Practice situations</h2><div class="ulist">${SITUATIONS.map((c,i)=>rowHTML('#speaking-p'+(i+1),'P'+(i+1),c.t,c.set,isDone(c.id)?'<span class="lv okc">practised</span>':'',isDone(c.id)?'done':'')).join('')}</div>`;
 return `<section class="band"><div class="wrap"><div class="hd"><div><h1>${o.name}</h1><p class="lead">${intro}</p></div><div class="bigcount"><b>${dn}<span>/${o.list.length}</span></b><span>complete</span></div></div>${body}</div></section>`;
}

/* ---------- study timer ---------- */
const TK='daily-english:timer';
function tGet(){let t=null;try{t=JSON.parse(localStorage.getItem(TK)||'null')}catch(e){}return Object.assign({dur:3600,end:null,left:null,done:false},t||{})}
function tSet(t){try{localStorage.setItem(TK,JSON.stringify(t))}catch(e){}TM=t}
let TM=tGet(),actx=null;
const tRem=()=>TM.end?Math.max(0,Math.round((TM.end-Date.now())/1000)):TM.left!=null?TM.left:TM.dur;
const fmtT=s=>{const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return h?`${h}:${pad(m)}:${pad(x)}`:`${pad(m)}:${pad(x)}`};
function logStudy(sec){const m=Math.round(sec/60);if(m<1) return 0;const t=todayK();S.study[t]=(S.study[t]||0)+m;logAct('t');save();return m}
function beep(){try{if(!actx) return;const now=actx.currentTime;[0,.35,.7].forEach(d=>{const o=actx.createOscillator(),g=actx.createGain();o.frequency.value=880;g.gain.setValueAtTime(.0001,now+d);g.gain.exponentialRampToValueAtTime(.25,now+d+.02);g.gain.exponentialRampToValueAtTime(.0001,now+d+.28);o.connect(g).connect(actx.destination);o.start(now+d);o.stop(now+d+.3)})}catch(e){}}
function tFinish(silent){const m=logStudy(TM.dur);tSet(Object.assign({},TM,{end:null,left:null,done:true}));if(!silent){beep();toast(`Time’s up. ${m} minutes added to your week.`)}else if(m) toast(`Your timer finished while you were away: ${m} minutes added.`);paintTimer(true)}
function timerHTML(){
 const rem=tRem(),run=!!TM.end,pause=!TM.end&&TM.left!=null,busy=run||pause,pct=Math.min(100,Math.max(0,100-rem/TM.dur*100));
 return `<div class="panel2" id="timerp"><div class="row sb"><h2>Study timer</h2><span class="num small mut" id="tstat">${run?'running':pause?'paused':TM.done?'finished':'ready'}</span></div>
 <div class="clock ${run?'run':''}" id="tclock">${fmtT(TM.done&&!busy?0:rem)}</div><div class="tline"><i id="tline" style="width:${TM.done&&!busy?100:pct}%"></i></div>
 <div class="row">${run?`<button class="btn" data-act="tpause">Pause</button><button class="btn ghost" data-act="tadd">+5 min</button>`:pause?`<button class="btn acc" data-act="tresume">Resume</button>`:`<button class="btn acc" data-act="tstart">${TM.done?'Start again':'Start'} · ${hm(Math.round(TM.dur/60))}</button>`}${busy?`<button class="btn ghost" data-act="tstop">Stop and log</button>`:''}</div>
 <div class="presets" role="group" aria-label="Timer length">${[30,45,60,90,120].map(m=>`<button class="preset" data-act="tpreset" data-m="${m}" aria-pressed="${TM.dur===m*60}" ${busy?'disabled':''}>${m<60?m+' min':(m/60)+' h'}</button>`).join('')}</div>
 <div class="custom"><input type="number" id="tcustom" min="5" max="300" step="5" placeholder="Custom minutes, e.g. 75" aria-label="Custom minutes" ${busy?'disabled':''}><button class="btn ghost sm" data-act="tcustom" ${busy?'disabled':''}>Set</button></div>
 <p class="note">Study time is added to your week when the timer ends or when you press “Stop and log”. The timer keeps running if you change page.</p></div>`;
}
function weekHTML(){
 const t=todayK(),days=[...Array(7)].map((_,i)=>addDays(t,i-6)),vals=days.map(d=>S.study[d]||0),mx=Math.max(S.goal,...vals,1),tot=vals.reduce((a,b)=>a+b,0);
 return `<div class="panel2"><div class="row sb"><h2>This week</h2><span class="num small mut">${hm(tot)} total</span></div>
 <div class="week" role="img" aria-label="Study minutes for the last seven days"><div class="goal" style="bottom:${(20+S.goal/mx*96).toFixed(0)}px"><span>goal ${S.goal}m</span></div>
 ${days.map((d,i)=>`<div class="wk ${d===t?'today':''}"><b>${vals[i]?vals[i]:''}</b><i style="height:${vals[i]/mx*96}px"></i><span>${parseKey(d).toLocaleDateString('en-GB',{weekday:'short'})}</span></div>`).join('')}</div>
 <p class="note">Today: <span class="num">${S.study[t]||0}</span> of <span class="num">${S.goal}</span> minutes.</p></div>`;
}
function paintTimer(full){
 const chip=$('#tchip'),run=!!TM.end,pause=!TM.end&&TM.left!=null,rem=tRem();
 if(chip){chip.hidden=!(run||pause||TM.done);chip.classList.toggle('paused',pause);chip.classList.toggle('done',!!TM.done&&!run&&!pause);$('#tchipt').textContent=TM.done&&!run&&!pause?'done':fmtT(rem)}
 if(full&&$('#timerp')){$('#timerp').outerHTML=timerHTML();return}
 const c=$('#tclock');if(c&&run){c.textContent=fmtT(rem);const l=$('#tline');if(l) l.style.width=Math.min(100,100-rem/TM.dur*100)+'%'}
}
setInterval(()=>{if(TM.end&&Date.now()>=TM.end){tFinish(false);if(route().tab==='home') render();return}if(TM.end) paintTimer(false);document.title=TM.end?`${fmtT(tRem())} · Daily English`:'Daily English'},1000);

/* ---------- home ---------- */
function vHome(){
 const nx=nextUp(),mk=mistKeys().length,h=new Date().getHours(),greet=h<12?'Good morning':h<18?'Good afternoon':'Good evening';
 const dstr=new Date().toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'});
 const groups=[['A2','Foundations'],['B1','Intermediate'],['B2','Upper-intermediate']];
 const contents=groups.map(([lv,name])=>`<div class="chead"><h2>${name}</h2><span class="lv">${lv}</span></div>`+GRAMMAR.map((l,i)=>l.lvl!==lv?'':`<a class="crow ${nx&&nx.l.id===l.id?'next':''} ${isDone(l.id)?'done':''}" href="${SECS.grammar.href(i)}"><span class="cn">${pad(i+1)}</span><span class="ct">${esc(l.t)}</span><span class="dots"></span>${lvMarks(l.id)}</a>`).join('')).join('');
 const pr=(sec)=>{const o=SECS[sec];return o.list.filter(l=>isDone(l.id)).length};
 const wDone=pr('writing')+WTASKS.filter(x=>isDone(x.id)).length,sDone=pr('speaking')+SITUATIONS.filter(x=>isDone(x.id)).length,vM=WORDS.filter(w=>S.vocab[w.k]&&S.vocab[w.k].b>=4).length;
 const other=[['Pronunciation','#pronunciation',pr('pronunciation'),PRON.length],['Vocabulary','#vocabulary',vM,WORDS.length],['Writing','#writing',wDone,WLESS.length+WTASKS.length],['Speaking','#speaking',sDone,SLESS.length+SITUATIONS.length]];
 return `<section class="band"><div class="wrap home"><div>
 <p class="hello">${dstr} · ${greet}${S.name?', '+esc(S.name):''}${mk?` · <a href="#review">${mk} mistake${mk===1?'':'s'} to review</a>`:''}</p>${dayHTML()}
 <div class="contents"><div class="chead"><h2 style="font-size:24px">Grammar contents</h2><span class="note" style="margin:0">E · M · H = easy, medium, hard</span></div>${contents}</div>
 <div class="others">${other.map(([n,h,a,b])=>`<a class="orow" href="${h}"><b>${n}</b><span class="pbar"><i style="width:${b?a/b*100:0}%"></i></span><span class="num">${a}/${b}</span></a>`).join('')}</div>
 </div><aside class="side">${timerHTML()}${weekHTML()}</aside></div></section>`;
}

/* ---------- vocabulary ---------- */
function vVocab(){
 const {due,fresh,q}=vqueue(U.deck),w=q[0],k=todayK(),lvl=x=>{const v=S.vocab[x.k];return !v?'new':v.b>=4?'mastered':'level '+v.b};
 let card;
 if(!w) card=`<div class="vcard" style="cursor:default;justify-content:center;text-align:center"><h2 style="font-size:36px">All done for today</h2><p class="mut">New words arrive eight a day. Come back tomorrow${U.deck!=='all'?', or choose another deck':''}.</p></div>`;
 else card=`<div class="vcard" data-act="flip" role="button" tabindex="0" aria-label="${U.flip?'Hide the meaning':'Show the meaning'}">
  <div class="row sb"><span class="lv ${S.vocab[w.k]?'':'on'}">${S.vocab[w.k]?'review · '+lvl(w):'new word'}</span><span class="note" style="margin:0">${esc(DECKS.find(d=>d.id===w.deck).t)}</span></div>
  <div class="vw">${esc(w.w)}</div>
  ${U.flip?`<div class="vback"><p class="vm">${esc(w.m)}</p><p>“<mark>${esc(w.e)}</mark>”</p></div>`:`<p class="note" style="text-align:center;margin:0">Say it, guess the meaning, then tap to check</p>`}</div>
  <div class="row" style="margin-top:14px;justify-content:center"><button class="btn ghost needs-tts" data-act="say" data-say="${esc(w.w+'. '+w.e)}">${ICON.spk}Listen</button>${U.flip?`<button class="btn ghost" data-act="grade" data-g="again">Again</button><button class="btn ghost" data-act="grade" data-g="hard">Hard</button><button class="btn acc" data-act="grade" data-g="good">${ICON.check}Got it</button>`:`<button class="btn" data-act="flip">Show meaning</button>`}</div>
  <div class="card" style="margin-top:16px"><label for="vsent" style="margin:0">Use it in your own sentence</label><input id="vsent" type="text" data-inp="vsent" style="margin-top:8px" placeholder="Write one sentence with “${esc(w.w)}”" value="${esc(U.vsent)}"><div class="row" style="margin-top:10px"><button class="btn ghost sm needs-ai" data-act="vcheck">${ICON.spark}Check my sentence</button></div><div class="model" id="vres"></div></div>`;
 return `<section class="band"><div class="wrap"><div class="hd"><div><h1>Vocabulary</h1><p class="lead">${WORDS.length} everyday words, phrasal verbs and collocations. Each word comes back just before you are likely to forget it.</p></div><div class="bigcount"><b>${due.length+fresh.length}</b><span>cards today</span></div></div>
 <div class="chips2">${[['all','All decks'],...DECKS.map(d=>[d.id,d.t])].map(([v,l])=>`<button class="chipb" data-act="deck" data-d="${v}" aria-pressed="${U.deck===v}">${esc(l)}</button>`).join('')}</div>
 <div class="vgrid"><div>${card}</div><div class="card"><h2>Decks</h2><div class="decks">${DECKS.map(d=>{const s=deckStat(d.id);return `<button class="dk" data-act="deck" data-d="${d.id}"><span class="row sb"><b style="font-weight:500">${esc(d.t)}</b><span class="num small mut">${s.m}/${s.n}</span></span><span class="bar2"><i style="width:${s.m/s.n*100}%"></i><i class="l" style="width:${s.l/s.n*100}%"></i></span></button>`}).join('')}</div>
 <p class="note">Black: mastered. Orange: learning. “Got it” moves a word up a level; it then returns after 1, 2, 4, 8 and 16 days.</p>
 <details><summary class="small">All ${WORDS.length} words</summary><div class="scroll"><table class="stack"><thead><tr><th>Word</th><th>Meaning</th><th>Level</th><th>Next</th></tr></thead><tbody>${WORDS.map(x=>{const v=S.vocab[x.k];return `<tr><td data-l="Word"><b>${esc(x.w)}</b></td><td data-l="Meaning">${esc(x.m)}</td><td data-l="Level"><span class="lv">${lvl(x)}</span></td><td data-l="Next">${v?(v.due<=k?'today':fmtDate(v.due)):''}</td></tr>`}).join('')}</tbody></table></div></details></div></div></div></section>`;
}

/* ---------- writing task ---------- */
function wChecks(T,text){
 const out=[],n=wc(text),paras=text.split(/\n\s*\n/).filter(p=>p.trim()).length,sents=text.split(/(?<=[.!?])\s+/).filter(s=>s.trim());
 out.push([n>=T.min&&n<=T.max+40,`${n} words (aim for ${T.min}–${T.max})`,n<T.min?'Keep going.':n>T.max+40?'Too long: cut anything that repeats.':'']);
 out.push([paras>=2,`${paras} paragraph${paras===1?'':'s'}`,paras<2?'Leave a blank line between paragraphs.':'']);
 const long=sents.filter(s=>wc(s)>35).length;if(long) out.push([false,`${long} very long sentence${long>1?'s':''}`,'Over 35 words: check for a run-on and split it.']);
 if(sents.length>3){const avg=n/sents.length;out.push([avg>=10&&avg<=24,`Average sentence: ${avg.toFixed(0)} words`,avg<10?'Join some short sentences with because, although, which.':avg>24?'Some sentences are long. Split one or two.':''])}
 if(T.formal){const c=text.match(/\b\w+(n['’]t|['’](re|ve|ll|m|d))\b/gi);if(c) out.push([false,`Contraction in formal writing: “${c[0]}”`,'Write the full form, e.g. do not, I am, we will.'])}
 if(/(^|[\s(])i([\s,.'’]|$)/.test(text)) out.push([false,'Lowercase “i”','The pronoun I is always a capital letter.']);
 if(/[.!?]\s+[a-z]/.test(text)) out.push([false,'Small letter after a full stop','Start every sentence with a capital letter.']);
 if(/,\s*however\b/i.test(text)) out.push([false,'“, however”','Probably a comma splice. Write “. However,” instead.']);
 const stop=new Set('that this with have from they their there were what when which would will about been also because more very some into than them then your just like only other such these those many much most make made does could should after before people really thing things think'.split(' '));
 const cnt={};(text.toLowerCase().match(/[a-z]{4,}/g)||[]).forEach(w=>{if(!stop.has(w)) cnt[w]=(cnt[w]||0)+1});
 const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];if(top&&top[1]>=5) out.push([false,`“${top[0]}” appears ${top[1]} times`,'Use a synonym or a reference word (this, it, they).']);
 return out;
}
const checksHTML=(T,text)=>wChecks(T,text).map(([ok,l,h])=>`<li><span class="mk ${ok?'y':'n'}">${ok?'✓':'!'}</span><span><b style="font-weight:500">${esc(l)}</b>${h?` <span class="mut">${esc(h)}</span>`:''}</span></li>`).join('');
function vTask(i){
 const T=WTASKS[i];if(!T) return vList('writing');const key='wt-'+T.id,txt=S.drafts[key]||'';
 return `<section class="band"><div class="wrap">${crumb(['Writing','#writing'],['Task '+(i+1)])}
 <div class="lhead"><div class="unum">T${i+1}</div><div><div class="row" style="gap:8px"><span class="lv">${T.formal?'formal':'informal'}</span><span class="lv">${T.min}–${T.max} words</span>${isDone(T.id)?'<span class="lv okc">done</span>':''}</div><h1>${T.t}</h1></div></div>
 <div class="tgrid"><div><div class="card"><p class="qtext">${esc(T.prompt)}</p><h3>Checklist</h3><ul class="chk">${T.check.map(c=>`<li><label><input type="checkbox"> ${esc(c)}</label></li>`).join('')}</ul></div>
  <div class="card" style="margin-top:16px">${U.model[T.id]?`<div class="row sb"><h3>Model answer</h3><button class="btn ghost sm needs-tts" data-act="say" data-say="${esc(T.model)}">${ICON.spk}Listen</button></div><div class="model">${esc(T.model)}</div><button class="btn ghost sm" data-act="tmodel" data-id="${T.id}">Hide model</button>`:`<h3>Model answer</h3><p class="note">Write your own first, then compare structure, linking words and vocabulary.</p><button class="btn ghost" data-act="tmodel" data-id="${T.id}">Show the model answer</button>`}</div></div>
 <div class="card"><div class="row sb"><span class="note" style="margin:0">Your answer · saved as you type</span><span class="num small mut" id="wcnt">${wc(txt)} words</span></div>
  <textarea id="essay" class="ruled" data-inp="essay" data-k="${key}" data-t="${i}" rows="16" style="margin-top:8px" aria-label="Your answer">${esc(txt)}</textarea>
  <ul class="checks" id="wchecks">${checksHTML(T,txt)}</ul>
  <div class="row"><button class="btn acc needs-ai" data-act="wfb" data-t="${i}" ${U.busy?'disabled':''}>${ICON.spark}Get feedback</button><button class="btn ghost" data-act="wcopy" data-t="${i}">${ICON.copy}Copy for Claude</button><button class="btn ghost" data-act="tdone" data-id="${T.id}">${isDone(T.id)?'Marked as done':'Mark as done'}</button></div></div></div>
 <div id="fbx">${S.fb[key]?fbHTML(S.fb[key]):''}</div></div></section>`;
}

/* ---------- speaking practice ---------- */
function vSit(i){
 const C=SITUATIONS[i];if(!C) return vList('speaking');const qi=U.sp[C.id]||0,q=C.qs[qi],key='sp-'+C.id+'-'+qi,ans=S.drafts[key]||'';
 return `<section class="band"><div class="wrap">${crumb(['Speaking','#speaking'],['Practice '+(i+1)])}
 <div class="lhead"><div class="unum">P${i+1}</div><div>${isDone(C.id)?'<span class="lv okc">practised</span>':''}<h1>${C.t}</h1><p class="lead">${esc(C.set)}</p></div></div>
 <div class="tgrid"><div class="card"><div class="row sb"><span class="num small mut">question ${qi+1}/${C.qs.length}</span><span class="row" style="gap:6px"><button class="btn ghost sm" data-act="spq" data-id="${C.id}" data-d="-1" aria-label="Previous question">‹</button><button class="btn ghost sm" data-act="spq" data-id="${C.id}" data-d="1" aria-label="Next question">›</button></span></div>
  <p class="bigq">${esc(q)}</p><div class="row"><button class="btn ghost sm needs-tts" data-act="say" data-say="${esc(q)}">${ICON.spk}Hear the question</button></div>
  <label for="sans" style="margin-top:18px">Your answer <span class="mut" style="font-weight:400">· <span class="needs-dict">speak with the microphone or </span>type it. Aim for at least four sentences.</span></label>
  <textarea id="sans" data-inp="sans" data-k="${key}" rows="7" style="margin-top:8px">${esc(ans)}</textarea><div class="partial" id="partial" aria-live="polite"></div>
  <div class="row"><button class="btn mic needs-dict" id="mic" data-act="mic" aria-pressed="${dictOn&&dictTo&&dictTo.kind==='ta'}">${ICON.mic}<span>${dictOn&&dictTo&&dictTo.kind==='ta'?'Stop':'Speak your answer'}</span></button><button class="btn acc needs-ai" data-act="sfb" data-c="${i}" ${U.busy?'disabled':''}>${ICON.spark}Get feedback</button><button class="btn ghost" data-act="scopy" data-c="${i}">${ICON.copy}Copy for Claude</button><button class="btn ghost" data-act="tdone" data-id="${C.id}">${isDone(C.id)?'Practised':'Mark as practised'}</button></div>
  <p class="note">For a live conversation, open the Claude app, start voice mode and use these questions.</p></div>
 <div class="card"><h2>Useful phrases</h2>${PHR.map(([g,...p])=>`<h3 class="ph">${g}</h3><p class="small">${p.map(esc).join(' · ')}</p>`).join('')}</div></div>
 <div id="fbx">${S.fb[key]?fbHTML(S.fb[key]):''}</div></div></section>`;
}

/* ---------- review ---------- */
function vReview(){
 const keys=mistKeys();
 if(U.rv&&U.rv.length) return `<section class="band"><div class="wrap">${crumb(['Review','#review'],['Practice'])}<div class="hd"><h1>Practise your mistakes</h1><button class="btn ghost" data-act="rvend">Back to the list</button></div><div class="rvw">${quizHTML('rv','Mixed review')}</div></div></section>`;
 return `<section class="band"><div class="wrap"><div class="hd"><div><h1>Your mistakes</h1><p class="lead">Every question you get wrong is saved here. Answer it correctly twice in review and it leaves the list.</p></div><div class="bigcount"><b>${keys.length}</b><span>to review</span></div></div>
 ${keys.length?`<div class="row"><button class="btn acc" data-act="rvstart">Practise ${Math.min(10,keys.length)} mistakes</button><button class="btn ghost sm" data-act="rvclear">${U.clr?'Tap again to clear all':'Clear the list'}</button></div>
 <div class="scroll" style="margin-top:18px"><table class="stack"><thead><tr><th>Lesson</th><th>Question</th><th>Correct answer</th></tr></thead><tbody>${keys.map(k=>{const [qid,i]=k.split('#'),[id,lv]=qid.split('.'),L=LES[id],q=getQ(qid)[+i],sec=SECS[L.sec];return `<tr><td data-l="Lesson"><a href="${sec.href(L.i)}">${esc(L.l.t)}</a>${lv?` <span class="lv">${LVN[lv]}</span>`:''}</td><td data-l="Question">${esc(q[1])}</td><td data-l="Answer"><b style="font-weight:500">${esc(q[0]==='mc'?q[2][q[3]]:q[2][0])}</b></td></tr>`}).join('')}</tbody></table></div>`
 :`<div class="card" style="text-align:center;padding:48px 20px"><h2>Nothing to review</h2><p class="mut">Take a test in any lesson. Wrong answers will appear here.</p><a class="btn" href="#grammar">Go to Grammar</a></div>`}</div></section>`;
}

/* ---------- feedback (Claude link only) ---------- */
function fbHTML(f){
 if(!f||typeof f!=='object') return '';
 const crit=Array.isArray(f.criteria)?f.criteria.slice(0,4):[],fixes=Array.isArray(f.fixes)?f.fixes.slice(0,6):[],ups=Array.isArray(f.upgrades)?f.upgrades.slice(0,4):[];
 const rc=r=>/strong/i.test(r)?'okc':/need/i.test(r)?'on':'';
 return `<div class="card fb"><div class="fbtop"><div class="levelbox"><span>level</span><b>${esc(f.level||'–')}</b></div><div class="crit">${crit.map(c=>`<div class="cr"><span class="lv ${rc(c&&c.rating)}">${esc(c&&c.rating)}</span><div><b style="font-weight:500">${esc(c&&c.name)}</b><div class="note" style="margin:2px 0 0">${esc(c&&c.comment)}</div></div></div>`).join('')}</div></div>
 ${fixes.length?`<h3>Fix these first</h3><div class="scroll"><table class="stack"><thead><tr><th>Issue</th><th>You wrote</th><th>Better</th><th>Why</th></tr></thead><tbody>${fixes.map((x,i)=>`<tr><td data-l="Issue"><b style="font-weight:500">${i+1}. ${esc(x&&x.issue)}</b></td><td data-l="You wrote"><s class="mut">${esc(x&&x.quote)}</s></td><td data-l="Better">${esc(x&&x.better)}</td><td data-l="Why">${esc(x&&x.why)}</td></tr>`).join('')}</tbody></table></div>`:''}
 ${ups.length?`<h3>Upgrades</h3>${ups.map(u=>`<div class="up"><div class="note" style="margin:0">${esc(u&&u.from)}</div><div>${esc(u&&u.to)}</div></div>`).join('')}`:''}
 ${f.next?`<div class="nextstep">Next: ${esc(f.next)}</div>`:''}<p class="note">Claude’s estimate using CEFR levels (A2, B1, B2, C1). Not an official result.</p></div>`;
}
const AIERR=e=>{const c=e&&e.code;if(c==='not_granted'){cap.sample=null;document.body.classList.remove('ai');return 'Claude feedback is off for this page. Use “Copy for Claude” instead.'}if(c==='rate_limited') return 'Claude is busy right now. Try again in a minute.';return 'That did not work. Try again, or use “Copy for Claude”.'};
async function askJSON(prompt){const s=cap.sample;
 if(typeof s.json==='function'){try{const v=await s.json(prompt,{modelTier:'default'});if(v&&typeof v==='object') return v}catch(e){if(e&&(e.code==='not_granted'||e.code==='rate_limited')) throw e}}
 const r=await s(prompt,{modelTier:'default'}),t=(r&&r.text)||'',a=t.indexOf('{'),b=t.lastIndexOf('}');if(a<0||b<a) throw {code:'parse'};return JSON.parse(t.slice(a,b+1))}
const SHAPE=c=>`{"level":"B1","criteria":[${c.map(n=>`{"name":"${n}","rating":"Strong | Good | Needs work","comment":"..."}`).join(',')}],"fixes":[{"issue":"short name","quote":"exact words from the text","better":"corrected words","why":"one short, simple sentence"}],"upgrades":[{"from":"a sentence from the text","to":"a more natural, higher-level version"}],"next":"one specific thing to practise next"}`;
function wPrompt(T,text){return `You are an experienced, honest English teacher. A learner whose first language is Indonesian (level A2–B2) wrote the text below for this task. Assess it against CEFR writing descriptors and give practical feedback in simple, clear English.
Task (${T.formal?'formal':'informal'}, ${T.min}–${T.max} words): ${T.prompt}
Text (${wc(text)} words):
"""
${text}
"""
Reply with JSON only, no other text, in exactly this shape:
${SHAPE(['Task','Organisation','Vocabulary','Grammar'])}
"level" is the CEFR level of this text, such as A2, B1, B1+, B2 or C1. Give up to 5 fixes ranked by importance and 2 or 3 upgrades. Keep each comment under 25 words.`}
function sPrompt(C,q,text){return `You are an experienced, honest English speaking teacher. Below is a transcript of a learner's spoken answer (first language Indonesian, level A2–B2). It was typed or dictated, so ignore punctuation and capital letters. Assess it against CEFR speaking descriptors. Pronunciation cannot be judged from text, so leave it out.
Situation: ${C.set}
Question: ${q}
Transcript:
"""
${text}
"""
Reply with JSON only, no other text, in exactly this shape:
${SHAPE(['Fluency and organisation','Vocabulary','Grammar','Interaction'])}
"Interaction" means how well it answers the question and sounds natural in this situation. Give up to 4 fixes ranked by importance and 2 upgrades. Keep each comment under 25 words.`}
async function runFB(key,prompt,kind){
 if(!cap.sample||U.busy) return;const text=S.drafts[key]||'';if(wc(text)<20){toast('Write a little more first: at least 20 words.');return}
 U.busy=true;const box=$('#fbx');box.innerHTML='<div class="card fb"><b>Claude is reading your answer…</b><div class="load"><i></i></div></div>';
 const btns=()=>document.querySelectorAll('[data-act=wfb],[data-act=sfb]');btns().forEach(b=>b.disabled=true);
 try{const v=await askJSON(prompt);v.at=Date.now();S.fb[key]=v;Object.keys(S.fb).sort((a,b)=>(S.fb[b].at||0)-(S.fb[a].at||0)).slice(20).forEach(k=>delete S.fb[k]);logAct(kind);save();const b=$('#fbx');if(b){b.innerHTML=fbHTML(v);b.scrollIntoView({behavior:'smooth',block:'start'})}}
 catch(e){const b=$('#fbx');if(b) b.innerHTML=`<div class="card fb">${esc(AIERR(e))}</div>`}
 U.busy=false;btns().forEach(b=>b.disabled=false);
}

/* ---------- routing ---------- */
const TABS=['home','grammar','pronunciation','vocabulary','writing','speaking','review'];
function route(){const h=location.hash.slice(1),[tab,sub]=h.split('-');const t=TABS.includes(tab)?tab:'home';let lesson=null,kind=null,idx=-1;
 if(sub){const m=sub.match(/^([lpt]?)(\d+)$/);if(m){idx=+m[2]-1;kind=m[1]||'l';if(kind==='l'&&SECS[t]){const L=SECS[t].list[idx];if(L) lesson=L.id}}}
 return {tab:t,kind,idx,lesson}}
function view(r){
 if(r.tab==='home') return vHome();if(r.tab==='vocabulary') return vVocab();if(r.tab==='review') return vReview();
 if(r.idx>=0){if(r.tab==='writing'&&r.kind==='t') return vTask(r.idx);if(r.tab==='speaking'&&r.kind==='p') return vSit(r.idx);if(r.lesson) return vLesson(r.tab,r.idx)}
 return vList(r.tab);
}
function paintHeader(){const mk=mistKeys().length;$('#hstreak').textContent=`${streaks()}d streak`;const b=$('#rvbadge');if(b){b.textContent=mk||'';b.hidden=!mk}paintTimer(false)}
function render(){if(S.plan) checkDay();const r=route();$('#view').innerHTML=view(r);document.body.classList.toggle('nomarks',!U.marks);document.querySelectorAll('#tabs a').forEach(a=>{if(a.dataset.tab===r.tab) a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});paintHeader()}
function safeRender(){const a=document.activeElement;if(a&&/^(TEXTAREA|INPUT|SELECT)$/.test(a.tagName)&&$('#view').contains(a)) return;render()}
function keepScroll(fn){const y=window.scrollY;fn();window.scrollTo(0,y)}
window.addEventListener('hashchange',()=>{U.rv=null;U.flip=false;render();window.scrollTo(0,0)});

/* ---------- actions ---------- */
const ACT={
 qmc:b=>{const q=b.dataset.q;(U.qa[q]||(U.qa[q]={}))[+b.dataset.i]=+b.dataset.v;keepScroll(render)},
 qcheck:b=>{const qid=b.dataset.q,items=quizItems(qid),ans=U.qa[qid]||{};U.qs[qid]=1;let score=0;
  items.forEach((it,i)=>{const r=isRight(it.q,ans[i]);if(r){score++;const m=S.mist[it.k];if(m){if(qid==='rv'){m.c=(m.c||0)+1;if(m.c>=2) delete S.mist[it.k]}else delete S.mist[it.k]}}else S.mist[it.k]={c:0,at:Date.now()}});
  if(qid==='rv'){logAct('r');if(S.plan) prec(S.plan.n).r=(prec(S.plan.n).r||0)+1}
  else if(qid.includes('.')){const [id,lv]=qid.split('.');let d=S.done[id];if(!d||!d.lv) d=S.done[id]=Object.assign(d?{legacy:d}:{},{lv:{}});const prev=d.lv[lv],wasOpen=lvOpen(id,'m'),wasH=lvOpen(id,'h'),wasM=mastered(id);
   d.lv[lv]={best:Math.max(score,prev?prev.best||0:0),n:items.length,d:todayK()};logAct('g');
   if(!wasOpen&&lvOpen(id,'m')) toast('8 or more. Medium is now unlocked.');else if(!wasH&&lvOpen(id,'h')) toast('8 or more. Hard is now unlocked.');else if(!wasM&&mastered(id)) toast('All three levels passed. Unit mastered.');}
  else{const L=LES[qid],prev=S.done[qid],was=isDone(qid);S.done[qid]={best:Math.max(score,prev?prev.best||0:0),n:items.length,d:todayK()};logAct(SECS[L.sec].code);if(!was&&isDone(qid)) toast('Lesson complete.')}
  save();keepScroll(render);const qz=$('#quiz');if(qz&&qz.getBoundingClientRect().bottom<80) qz.scrollIntoView({block:'start'})},
 qretry:b=>{const q=b.dataset.q;U.qa[q]={};U.qs[q]=0;if(q==='rv'){U.rv=mistKeys().slice(0,10);if(!U.rv.length) U.rv=null}render();const qz=$('#quiz');if(qz) qz.scrollIntoView({block:'start'})},
 lvtab:b=>{U.lv[b.dataset.id]=b.dataset.lv;keepScroll(render)},
 toquiz:()=>{const q=$('#quiz');if(q) q.scrollIntoView({behavior:'smooth',block:'start'})},
 toread:()=>{const q=$('#reading');if(q) q.scrollIntoView({behavior:'smooth',block:'start'})},
 gnote:b=>{if(document.body.classList.contains('nomarks')) return;const p=b.dataset.p,box=$('#pn-'+p);if(!box) return;const was=b.classList.contains('sel');
  document.querySelectorAll(`.gm.sel[data-p="${p}"]`).forEach(x=>x.classList.remove('sel'));
  if(was){box.hidden=true;return}b.classList.add('sel');box.innerHTML=`<b>${esc(b.textContent)}</b> — ${esc(b.dataset.n)}`;box.hidden=false},
 readall:b=>{const R=READS[b.dataset.id];if(R) speakLines(R.p.map(unmark))},
 say:b=>speak(b.dataset.say),
 pdplay:()=>{const L=LES[U.pd.id].l,P=U.pd;if(!P.cur){P.pi=Math.floor(Math.random()*L.pairs.length);P.cur=L.pairs[P.pi][Math.random()<.5?0:1];P.ans=null}speak(P.cur);keepScroll(render)},
 pdpick:b=>{const P=U.pd;if(!P||!P.cur||P.ans!=null) return;P.ans=b.dataset.w;if(P.ans===P.cur) P.score++;keepScroll(render)},
 pdnext:()=>{const P=U.pd,L=LES[P.id].l;P.n++;P.ans=null;P.cur=null;if(P.n>=8){logAct('p');save();keepScroll(render);return}P.pi=Math.floor(Math.random()*L.pairs.length);P.cur=L.pairs[P.pi][Math.random()<.5?0:1];speak(P.cur);keepScroll(render)},
 pdboth:()=>{const P=U.pd,L=LES[P.id].l;speak(L.pairs[P.pi].join('. ')+'.')},
 pdreset:()=>{U.pd=null;keepScroll(render)},
 shmic:b=>{const d=cap.dict;if(!d) return;if(dictOn){d.stop().catch(()=>{});return}const i=+b.dataset.i;U.shOn=i;U.shHeard='';dictTo={kind:'sh',i};const r=$('#shr-'+i);if(r) r.textContent='Listening…';
  d.start().catch(e=>{U.shOn=-1;dictTo=null;if(e&&e.code==='not_granted'){cap.dict=null;document.body.classList.remove('dict');toast('The microphone is off. You can still listen and repeat.')}})},
 mic:()=>{const d=cap.dict;if(!d) return;if(dictOn){d.stop().catch(()=>{});return}dictTo={kind:'ta',id:'sans'};
  d.start().catch(e=>{dictTo=null;if(e&&e.code==='not_granted'){cap.dict=null;document.body.classList.remove('dict');toast('The microphone is off. You can still type your answer.')}})},
 flip:()=>{U.flip=!U.flip;render()},
 deck:b=>{U.deck=b.dataset.d;U.flip=false;render()},
 grade:b=>{const {q}=vqueue(U.deck),w=q[0];if(!w) return;const g=b.dataset.g,k=todayK(),v=S.vocab[w.k];let box=v?v.b:0,due;
  if(g==='again'){box=1;due=k}else if(g==='hard'){box=Math.max(1,box);due=addDays(k,1)}else{box=Math.min(6,box+1);due=addDays(k,INT[box])}
  if(!v){if(S.newLog.d!==k) S.newLog={d:k,n:0};S.newLog.n++}S.vocab[w.k]={b:box,due,t:Date.now()};U.flip=false;U.vsent='';logAct('v');if(S.plan) prec(S.plan.n).v=(prec(S.plan.n).v||0)+1;save();render()},
 vcheck:async()=>{const {q}=vqueue(U.deck),w=q[0],s=(U.vsent||'').trim(),out=$('#vres');if(!w||!cap.sample) return;if(wc(s)<3){toast('Write a full sentence first.');return}out.textContent='Checking…';
  try{await cap.sample(`An English learner (first language Indonesian) wrote this sentence to practise "${w.w}" (${w.m}). Reply in at most three short lines of plain text: first "Correct." or "Almost." or "Not quite."; then a corrected or more natural version; then one short tip in simple English. No other text.\nSentence: ${s}`,{modelTier:'quick',onText:({text})=>{if(text) out.textContent=text}})}catch(e){out.textContent=AIERR(e)}},
 tmodel:b=>{U.model[b.dataset.id]=!U.model[b.dataset.id];if(U.model[b.dataset.id]) logAct('w');render()},
 tdone:b=>{const id=b.dataset.id;if(isDone(id)) return;S.done[id]={ok:1,d:todayK()};logAct(id[0]==='t'?'w':'s');save();render();toast('Marked as done.')},
 wfb:b=>{const T=WTASKS[+b.dataset.t];runFB('wt-'+T.id,wPrompt(T,S.drafts['wt-'+T.id]||''),'w')},
 sfb:b=>{const C=SITUATIONS[+b.dataset.c],qi=U.sp[C.id]||0,key='sp-'+C.id+'-'+qi;runFB(key,sPrompt(C,C.qs[qi],S.drafts[key]||''),'s')},
 wcopy:b=>{const T=WTASKS[+b.dataset.t];logAct('w');save();copyText(`Please check my English writing like a teacher. Give my CEFR level, my most important mistakes with corrections and simple explanations, and two upgraded sentences.\n\nTask: ${T.prompt}\n\nMy text:\n${S.drafts['wt-'+T.id]||''}`)},
 scopy:b=>{const C=SITUATIONS[+b.dataset.c],qi=U.sp[C.id]||0;logAct('s');save();copyText(`Please check my spoken English answer (a transcript) like a teacher: fluency, vocabulary and grammar, my top mistakes with corrections, and a more natural version.\n\nSituation: ${C.set}\nQuestion: ${C.qs[qi]}\n\nMy answer:\n${S.drafts['sp-'+C.id+'-'+qi]||''}`)},
 spq:b=>{const id=b.dataset.id,C=SITUATIONS.find(c=>c.id===id),n=C.qs.length;U.sp[id]=((U.sp[id]||0)+(+b.dataset.d)+n)%n;render()},
 rvstart:()=>{U.rv=mistKeys().slice(0,10);U.qa.rv={};U.qs.rv=0;render();window.scrollTo(0,0)},
 rvend:()=>{U.rv=null;render()},
 rvclear:()=>{if(!U.clr){U.clr=true;render();return}S.mist={};U.clr=false;save();render()},
 tpreset:b=>{tSet(Object.assign({},TM,{dur:+b.dataset.m*60,done:false,left:null,end:null}));paintTimer(true)},
 tcustom:()=>{const v=Math.round(+$('#tcustom').value);if(!(v>=5&&v<=300)){toast('Choose between 5 and 300 minutes.');return}tSet(Object.assign({},TM,{dur:v*60,done:false,left:null,end:null}));paintTimer(true)},
 tstart:()=>{try{actx=actx||new (window.AudioContext||window.webkitAudioContext)();actx.resume&&actx.resume()}catch(e){}tSet(Object.assign({},TM,{end:Date.now()+TM.dur*1000,left:null,done:false}));paintTimer(true)},
 tpause:()=>{tSet(Object.assign({},TM,{left:tRem(),end:null}));paintTimer(true)},
 tresume:()=>{try{actx=actx||new (window.AudioContext||window.webkitAudioContext)()}catch(e){}tSet(Object.assign({},TM,{end:Date.now()+(TM.left||0)*1000,left:null}));paintTimer(true)},
 tadd:()=>{tSet(Object.assign({},TM,{end:TM.end+300000,dur:TM.dur+300}));paintTimer(true)},
 tstop:()=>{const m=logStudy(TM.dur-tRem());tSet(Object.assign({},TM,{end:null,left:null,done:false}));toast(m?`${m} minutes added to your week.`:'Timer stopped.');if(route().tab==='home') render();else paintTimer(true)},
 settings:()=>{$('#ovh').textContent='Settings';$('#s-name').value=S.name;$('#s-goal').value=S.goal;$('#s-theme').value=themePref();U.reset=false;$('#resetb').textContent='Reset all progress';setSync(syncState);$('#ov').classList.add('open');$('#s-name').focus()},
 theme:()=>dispOpen(),
 dtheme:b=>{setTheme(b.dataset.v);const st=$('#s-theme');if(st) st.value=themePref();$('#dispb').innerHTML=dispHTML()},
 dzoom:b=>{DP.z=b.dataset.v;saveDP();applyZoom();$('#dispb').innerHTML=dispHTML()},
 focus:()=>{if(document.body.classList.contains('focus')) focusOff();else{ACT.close();focusOn()}},
 dnext:()=>{const n=S.plan.n;if(!prec(n).d){skipOpen();return}startDay(n+1);toast(`Day ${n+1} starts now.`);render();scrollTo(0,0)},
 dskip:()=>{if(prec(S.plan.n).d) ACT.dnext();else skipOpen()},
 close:()=>document.querySelectorAll('.ov').forEach(o=>o.classList.remove('open')),
 ssave:()=>{S.name=$('#s-name').value.trim().slice(0,40);const g=+$('#s-goal').value;if(g>=10&&g<=480) S.goal=Math.round(g);save();ACT.close();render();toast('Saved.')},
 backup:()=>copyText(JSON.stringify(S)),
 restore:()=>{ACT.close();$('#rstt').value='';$('#rst').classList.add('open');$('#rstt').focus()},
 dorestore:()=>{let d;try{d=JSON.parse($('#rstt').value.trim())}catch(e){toast('That text is not a valid backup.');return}if(!d||typeof d!=='object'||!d.done||!d.vocab){toast('That text is not a valid backup.');return}
  S=norm(d);S.updated=Date.now();writeLocal();dirty=true;flush();ACT.close();render();toast('Backup restored.')},
 reset:b=>{if(!U.reset){U.reset=true;b.textContent='Tap again to erase everything';return}const nm=S.name,gl=S.goal;S=norm(blank());S.name=nm;S.goal=gl;save();ACT.close();render();toast('Progress reset.')}
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled) return;const f=ACT[b.dataset.act];if(f){e.preventDefault();f(b,e)}});
document.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('#skhold')){e.preventDefault();holdStart(e)}});
['pointerup','pointercancel','pointerleave'].forEach(ev=>document.addEventListener(ev,e=>{if(holdOn&&(ev!=='pointerleave'||e.target.id==='skhold')) holdStop()},true));
document.addEventListener('keyup',e=>{if((e.key===' '||e.key==='Enter')&&holdOn) holdStop()});
document.addEventListener('contextmenu',e=>{if(e.target.closest&&e.target.closest('#skhold')) e.preventDefault()});
document.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&e.target.id==='skhold'){e.preventDefault();holdStart();return}if(e.key==='Escape'){holdStop();if(document.body.classList.contains('focus')&&!document.querySelector('.ov.open')){focusOff();return}ACT.close()}const t=e.target;if((e.key==='Enter'||e.key===' ')&&t.classList){if(t.classList.contains('vcard')){e.preventDefault();ACT.flip()}else if(t.classList.contains('gm')){e.preventDefault();ACT.gnote(t)}}});
document.querySelectorAll('.ov').forEach(o=>o.addEventListener('click',e=>{if(e.target===o) ACT.close()}));
let inT=0;
const INP={
 qgap:t=>{const q=t.dataset.q;(U.qa[q]||(U.qa[q]={}))[+t.dataset.i]=t.value;const items=quizItems(q),b=document.getElementById('qcheck-'+q);if(b){const n=items.filter((it,i)=>String(U.qa[q][i]??'').trim()!=='').length;b.disabled=n<items.length;const s=b.querySelector('.mono');if(s) s.textContent=n+'/'+items.length}},
 essay:t=>{const k=t.dataset.k,T=WTASKS[+t.dataset.t];S.drafts[k]=t.value.slice(0,8000);$('#wcnt').textContent=wc(t.value)+' words';clearTimeout(inT);inT=setTimeout(()=>{const c=$('#wchecks');if(c) c.innerHTML=checksHTML(T,t.value);save()},500)},
 sans:t=>{S.drafts[t.dataset.k]=t.value.slice(0,6000);clearTimeout(inT);inT=setTimeout(save,600)},
 vsent:t=>{U.vsent=t.value}
};
document.addEventListener('input',e=>{const t=e.target,f=t.dataset&&INP[t.dataset.inp];if(f) f(t)});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset&&t.dataset.chg==='theme'){setTheme(t.value);return}if(t.dataset&&t.dataset.chg==='rest'){DP.rest=t.checked;saveDP();restAt=Date.now();toast(t.checked?'Eye-rest reminders are on.':'Eye-rest reminders are off.');return}if(t.dataset&&t.dataset.chg==='marks'){U.marks=t.checked;document.body.classList.toggle('nomarks',!U.marks);if(!U.marks) document.querySelectorAll('.pnote').forEach(x=>x.hidden=true),document.querySelectorAll('.gm.sel').forEach(x=>x.classList.remove('sel'))}});

/* ---------- voice: Claude first, browser as fallback ---------- */
function webTTS(){const ss=window.speechSynthesis;if(!ss||typeof SpeechSynthesisUtterance==='undefined') return null;let cb=()=>{};
 const pick=()=>{const v=ss.getVoices().filter(x=>/^en[-_]/i.test(x.lang));return v.find(x=>/GB/i.test(x.lang))||v[0]||null};
 return {onState(f){cb=f},stop(){ss.cancel();cb({state:'idle',reason:'viewer_stopped'})},
  speak(text,opts){opts=opts||{};ss.cancel();const parts=String(text).match(/[^.!?]+[.!?]*\s*/g)||[String(text)];return new Promise(res=>{cb({state:'speaking'});const v=pick();
   parts.forEach((p,i)=>{const u=new SpeechSynthesisUtterance(p);u.lang='en-GB';u.rate=opts.rate||0.95;if(v) u.voice=v;if(i===parts.length-1){const end=()=>{cb({state:'idle',reason:'completed'});res()};u.onend=end;u.onerror=end}ss.speak(u)})})}}}
function webDict(){const R=window.SpeechRecognition||window.webkitSpeechRecognition;if(!R) return null;let rec=null,cbP=()=>{},cbF=()=>{},cbS=()=>{};
 return {onPartial(f){cbP=f},onFinal(f){cbF=f},onState(f){cbS=f},
  start(){return new Promise((res,rej)=>{try{rec=new R();rec.lang='en-GB';rec.continuous=true;rec.interimResults=true;
   rec.onresult=e=>{let p='';for(let i=e.resultIndex;i<e.results.length;i++){const r=e.results[i];if(r.isFinal) cbF({text:r[0].transcript});else p+=r[0].transcript}cbP({text:p})};
   rec.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed') rej({code:'not_granted'})};
   rec.onstart=()=>{cbS({state:'listening'});res()};rec.onend=()=>cbS({state:'idle',reason:'stopped'});rec.start()}catch(e){rej({code:'error'})}})},
  stop(){try{rec&&rec.stop()}catch(e){}return Promise.resolve()}}}
function wireTTS(t,claude){cap.tts=t||null;cap.ttsClaude=!!claude;if(!t) return;document.body.classList.add('tts');t.onState(({state})=>{ttsState=state||'idle'})}
function wireDict(d){cap.dict=d||null;if(!d) return;document.body.classList.add('dict');
 d.onPartial(({text})=>{if(!dictTo) return;if(dictTo.kind==='ta'){const p=$('#partial');if(p) p.textContent=text||''}else{const r=$('#shr-'+dictTo.i);if(r&&text) r.textContent='Hearing: '+text}});
 d.onFinal(({text})=>{if(!dictTo||!text) return;if(dictTo.kind==='ta'){const ta=$('#'+dictTo.id);if(!ta) return;ta.value=(ta.value.trim()+' '+String(text).trim()).trim();INP.sans(ta);const p=$('#partial');if(p) p.textContent=''}else U.shHeard+=' '+text});
 d.onState(({state})=>{dictOn=state==='listening';
  if(dictTo&&dictTo.kind==='ta'){const b=$('#mic');if(b){b.setAttribute('aria-pressed',String(dictOn));const s=b.querySelector('span');if(s) s.textContent=dictOn?'Stop':'Speak your answer'}if(!dictOn) dictTo=null}
  else if(dictTo&&dictTo.kind==='sh'){const b=document.querySelector(`[data-act=shmic][data-i="${dictTo.i}"]`);if(b){b.setAttribute('aria-pressed',String(dictOn));const s=b.querySelector('span');if(s) s.textContent=dictOn?'Stop':'Say it'}
   if(!dictOn){const i=dictTo.i;dictTo=null;U.shOn=-1;setTimeout(()=>shadowCheck(i),250)}}})}
async function boot(){
 const C=window.claude,has=!!(C&&typeof C.use==='function'),useOr=n=>has?C.use(n).catch(()=>null):Promise.resolve(null);
 useOr('sample').then(s=>{cap.sample=s||null;document.body.classList.toggle('ai',!!s)});
 useOr('tts').then(t=>{try{t?wireTTS(t,true):wireTTS(webTTS(),false)}catch(e){}});
 useOr('dictation').then(d=>{try{wireDict(d||webDict())}catch(e){}});
 if(!has){setSync('local');return}
 try{const [db,user]=await Promise.all([C.use('db'),C.use('user')]);const uid=user&&typeof user.id==='function'?await user.id():null;if(!db||!uid){setSync('local');return}
  ref=db.doc('data/users/'+uid+'/workbook');setSync('connecting');let first=true;const timer=setTimeout(()=>{if(first) setSync('slow')},10000);
  ref.onSnapshot(snap=>{const cached=!!(snap.metadata&&snap.metadata.fromCache);if(cached&&!snap.exists) return;const wasFirst=first;if(!cached){first=false;clearTimeout(timer)}
   if(!snap.exists){if(wasFirst&&!cached) flush();if(!cached) setSync('synced');return}
   const d=snap.data()||{};
   if(wasFirst){const m=merge(d,S),changed=JSON.stringify(m)!==JSON.stringify(norm(JSON.parse(JSON.stringify(d))));S=m;ensurePlan();if(rollDay()) toast(U.dayMsg);writeLocal();safeRender();if(changed&&!cached){S.updated=Date.now();writeLocal();flush()}}
   else if((+d.updated||0)>S.updated&&!dirty){S=norm(JSON.parse(JSON.stringify(d)));ensurePlan();writeLocal();safeRender()}
   if(!cached) setSync('synced')},()=>{clearTimeout(timer);setSync('error')})}catch(e){setSync('local')}
}


/* ---------- theme: auto (device or host), light, dark ---------- */
const THK='daily-english:theme',ROOT=document.documentElement,MQ=window.matchMedia?matchMedia('(prefers-color-scheme: dark)'):null;
let hostTheme=window.__hostTheme||null,mine;
const THEMES=[['auto','Device'],['light','Light'],['grey','Calm grey'],['sepia','Sepia'],['dark','Dark']];
const themePref=()=>{try{const t=localStorage.getItem(THK);return THEMES.some(x=>x[0]===t&&t!=='auto')?t:'auto'}catch(e){return 'auto'}};
const effTheme=()=>{const a=ROOT.getAttribute('data-theme');if(a==='dark') return 'dark';if(a) return 'light';return MQ&&MQ.matches?'dark':'light'};
function paintThemeBtn(){const b=$('#themeb');if(!b) return;const dk=effTheme()==='dark',l='Display: theme, text size, eye rest';b.classList.toggle('isdark',dk);b.setAttribute('aria-label',l);b.title=l}
function applyTheme(){const p=themePref();mine=p==='auto'?(hostTheme||null):p;
 if(mine) ROOT.setAttribute('data-theme',mine);else ROOT.removeAttribute('data-theme');
 paintThemeBtn()}
function setTheme(p){try{if(p==='auto') localStorage.removeItem(THK);else localStorage.setItem(THK,p)}catch(e){}applyTheme()}
try{new MutationObserver(()=>{const a=ROOT.getAttribute('data-theme');if(a===mine) return;hostTheme=a;if(themePref()!=='auto'&&a!==themePref()) applyTheme();else paintThemeBtn()}).observe(ROOT,{attributes:true,attributeFilter:['data-theme']})}catch(e){}
if(MQ){const f=()=>paintThemeBtn();MQ.addEventListener?MQ.addEventListener('change',f):MQ.addListener&&MQ.addListener(f)}

/* ---------- display: themes, text size, focus mode, eye rest ---------- */
const DPK='daily-english:display',ZOOMS=[['0.92','S'],['1','M'],['1.1','L'],['1.22','XL']];
let DP=(()=>{try{return Object.assign({z:'1',rest:false},JSON.parse(localStorage.getItem(DPK)||'{}'))}catch(e){return {z:'1',rest:false}}})();
function saveDP(){try{localStorage.setItem(DPK,JSON.stringify(DP))}catch(e){}}
function applyZoom(){ROOT.style.setProperty('--z',DP.z)}
function dispHTML(){const t=themePref();
 return `<div class="row sb"><h2 id="dph" style="margin:0">Display</h2><button class="iconbtn" data-act="close" aria-label="Close">×</button></div>
 <p class="note">Easier on the eyes: calm grey and sepia have softer contrast than pure white.</p>
 <h3 class="dlbl">Theme</h3><div class="swatches">${THEMES.map(([v,n])=>`<button class="sw sw-${v}" data-act="dtheme" data-v="${v}" aria-pressed="${t===v}"><i></i><span>${n}</span></button>`).join('')}</div>
 <h3 class="dlbl">Text size</h3><div class="zooms" role="group" aria-label="Text size">${ZOOMS.map(([v,n])=>`<button class="preset" data-act="dzoom" data-v="${v}" aria-pressed="${DP.z===v}">${n}</button>`).join('')}</div>
 <h3 class="dlbl">Focus mode</h3><p class="note" style="margin-top:0">Hides the menu and opens full screen. Press Esc or “Exit focus” to leave.</p><button class="btn acc" data-act="focus">Start focus mode</button>
 <h3 class="dlbl">Eye rest</h3><label class="switch"><input type="checkbox" data-chg="rest" ${DP.rest?'checked':''}> Every 20 minutes, remind me to look at something far away for 20 seconds</label>`}
function dispOpen(){$('#dispb').innerHTML=dispHTML();$('#disp').classList.add('open');setTimeout(()=>{const b=$('#dispb [aria-pressed=true]');if(b) b.focus()},30)}
function paintFocus(){const f=$('#ftime'),c=$('#tchip');if(f) f.textContent=c&&!c.hidden?c.textContent.trim():''}
function focusOn(){document.body.classList.add('focus');paintFocus();try{const el=document.documentElement;if(el.requestFullscreen&&!document.fullscreenElement) el.requestFullscreen().catch(()=>{})}catch(e){}}
function focusOff(){document.body.classList.remove('focus');try{if(document.fullscreenElement&&document.exitFullscreen) document.exitFullscreen().catch(()=>{})}catch(e){}}
document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement) document.body.classList.remove('focus')});
let restAt=Date.now();
setInterval(()=>{if(document.hidden){restAt=Date.now();return}paintFocus();if(DP.rest&&Date.now()-restAt>=20*60*1000){restAt=Date.now();toast('Eye break: look at something about 6 metres away for 20 seconds.')}},1000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden) restAt=Date.now()});

/* ---------- start ---------- */
applyTheme();applyZoom();
ensurePlan();rollDay();
if(TM.end&&Date.now()>=TM.end) tFinish(true);
render();boot();
if(U.dayMsg) setTimeout(()=>toast(U.dayMsg),400);
if(firstRun&&!(window.claude&&typeof window.claude.use==='function')){ACT.settings();$('#ovh').textContent='Welcome! What should we call you?';$('#s-name').placeholder='Your name'}
}
