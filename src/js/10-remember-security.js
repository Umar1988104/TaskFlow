/* ===== v13: Day Line, Storage health, onboarding with the globe ===== */
/* ---- 3. Day Line (Tasks) ---- */
function dayLine8(){
  const el=$('#dl8');if(!el)return;
  const L=tab==='today'&&S.view!=='timeline'&&S.view!=='week'?tasks.filter(t=>t.date===selDay&&t.start&&!t.any):[];
  if(!L.length){el.hidden=true;return}
  el.hidden=false;
  const toM=h=>{const p=String(h).split(':');return (+p[0]||0)*60+(+p[1]||0)};
  const lo=Math.min(360,...L.map(t=>Math.floor(toM(t.start)/60)*60)),span=1440-lo;
  const sig=selDay+'|'+lo+'|'+(S.h24?1:0)+'|'+L.map(t=>t.id+t.start+(t.end||'')+(t.done?1:0)).join(',');
  if(el.dataset.sig!==sig){
    el.dataset.sig=sig;
    const bars=L.map((t,i)=>{const s=toM(t.start),e=t.end?toM(t.end):s+30;return `<button class="dlb${t.done?' d':''}" data-dl="${t.id}" style="left:${((s-lo)/span*100).toFixed(2)}%;width:${Math.max(1.4,(Math.max(e,s+20)-s)/span*100).toFixed(2)}%;--i:${i}" aria-label="${esc(t.title)} at ${esc(t.start)}"></button>`}).join('');
    const hr=h=>S.h24?String(h%24).padStart(2,'0'):(h%24===0?'12a':h%24===12?'12p':h%24>12?(h%24-12)+'p':(h%24)+'a');
    let ticks='';for(let m=Math.ceil(lo/180)*180;m<1440;m+=180)ticks+=`<span style="left:${((m-lo)/span*100).toFixed(2)}%">${hr(m/60)}</span>`;
    el.innerHTML=`<div class="dll"></div>${bars}<i class="dln" id="dln"></i><div class="dlt">${ticks}</div>`;
  }
  const n=new Date(),nm=n.getHours()*60+n.getMinutes(),dn=$('#dln'),today=selDay===ymd(n);
  if(dn){dn.style.display=today&&nm>=lo?'block':'none';dn.style.left=((nm-lo)/span*100).toFixed(2)+'%'}
  const ln=el.querySelector('.dll');if(ln)ln.style.setProperty('--p',(today?Math.max(0,Math.min(100,(nm-lo)/span*100)):selDay<ymd(n)?100:0).toFixed(1)+'%');
}
$('#dl8').addEventListener('click',e=>{const b=e.target.closest('[data-dl]');if(b){buzz(6);curId=b.dataset.dl;openSheet('details')}});
{const _c=chrome8;chrome8=function(){_c.apply(this,arguments);try{dayLine8()}catch(e){console.error(e)}}}
setInterval(()=>{try{dayLine8()}catch(e){}},30000);

/* ---- 10. Storage health ---- */
SHEETS.sto8='#sto8';
const LSCAP=5242880,mb=n=>(n/1048576<0.1?'<0.1':(n/1048576).toFixed(1))+' MB';
function lsStats8(){
  let tot=0;const by={tasks:0,money:0,ota:0,other:0};
  Object.keys(localStorage).forEach(k=>{const n=k.length+(localStorage.getItem(k)||'').length;tot+=n;
    if(k==='taskflow.v1')by.tasks+=n;else if(k==='taskflow.money')by.money+=n;else if(/^taskflow\.ota/.test(k)&&k!=='taskflow.ota.ok')by.ota+=n;else by.other+=n});
  return{tot,by,pct:tot/LSCAP};
}
const stoCls=p=>p>.9?' bad':p>.7?' warn':'';
async function wlBytes8(){try{const r=await WDB.all();return{n:r.length,b:r.reduce((s,x)=>s+JSON.stringify(x).length,0)}}catch(e){return{n:0,b:0}}}
function oldDone8(){const lim=ymd(addDays(new Date(),-30));return tasks.filter(t=>t.done&&t.date&&t.date<lim)}
async function drawSto8(){
  const L=lsStats8(),w=await wlBytes8();let est={};try{est=await navigator.storage.estimate()}catch(e){}
  const seg=v=>(v/LSCAP*100).toFixed(2)+'%',od=oldDone8(),b=L.by;
  const used=mb(Math.max(est.usage||0,L.tot*2+w.b)),dev=est.quota?` of ${est.quota>1e9?(est.quota/1e9).toFixed(1)+' GB':mb(est.quota)} the phone allows`:'';
  $('#sto8 .m8b').innerHTML=
   `<div class="big">${used}</div><div class="sub">used by TaskFlow${dev}</div>
    <h4>Tasks, money and notes</h4>
    <div class="sbar${stoCls(L.pct)}"><i style="width:${seg(b.tasks)}"></i><i style="width:${seg(b.money)}"></i><i style="width:${seg(b.other)}"></i><i style="width:${seg(b.ota)}"></i></div>
    <div class="sub" style="margin-top:6px">${mb(L.tot)} of about 5 MB${L.pct>.85?' · almost full':''}</div>
    <div class="group" style="margin-top:16px;padding:0 16px">
      <div class="lg"><i></i><span>Tasks</span><em>${mb(b.tasks)}</em></div>
      <div class="lg"><i></i><span>Money and notes</span><em>${mb(b.money)}</em></div>
      <div class="lg"><i></i><span>Settings and history</span><em>${mb(b.other)}</em></div>
      <div class="lg"><i></i><span>App update copy</span><em>${mb(b.ota)}</em></div>
    </div>
    <h4>Wallet photos</h4>
    <div class="group" style="padding:0 16px"><div class="lg"><span>${w.n} card${w.n===1?'':'s'}, stored encrypted</span><em>${mb(w.b)}</em></div></div>
    <h4>Tidy up</h4>
    <div class="group">
      ${b.ota>0?`<button class="v8r" data-sto="ota">${ic('trash')}<span>Clear the update copy</span><em>${mb(b.ota)}</em></button>`:''}
      ${od.length?`<button class="v8r" data-sto="done">${ic('check')}<span>Remove finished tasks older than 30 days</span><em>${od.length}</em></button>`:''}
      <button class="v8r" data-sto="trash">${ic('trash')}<span>Open Trash</span><i class="v8c">${CHEV8}</i></button>
    </div>
    ${(b.ota<=0&&!od.length)?'<div class="sub" style="margin:12px 6px">Nothing to tidy right now.</div>':''}`;
}
$('#sto8').addEventListener('click',async e=>{
  const x=e.target.closest('[data-sto]');if(!x)return;const k=x.dataset.sto;buzz(8);
  if(k==='ota'){Object.keys(localStorage).filter(q=>/^taskflow\.ota/.test(q)&&q!=='taskflow.ota.ok').forEach(q=>localStorage.removeItem(q));flash('Update copy cleared');drawSto8();renderSettings()}
  else if(k==='done'){const od=oldDone8();if(!od.length)return;if(!sure(`Remove ${od.length} finished task${od.length===1?'':'s'} older than 30 days? Your stats are kept.`))return;
    pushUndo('Old tasks removed');const ids=new Set(od.map(t=>t.id));tasks=tasks.filter(t=>!ids.has(t.id));Store.save(tasks);dver++;render();flash('Old tasks removed');drawSto8()}
  else if(k==='trash'){closeAll();setTimeout(()=>{drawTrash();openSheet('tr')},340)}
});
function settingsSto8(){
  const el=$('#settings');if(!el||el.querySelector('.v8st'))return;const g=el.querySelector('.sgrp');if(!g)return;
  const L=lsStats8();
  g.insertAdjacentHTML('beforebegin',`<button class="group v8st" data-sto8="1">${ic('save')}<div><b>Storage</b><span>${mb(L.tot)} of about 5 MB${L.pct>.85?' · almost full':''}</span><div class="sbar${stoCls(L.pct)}"><i style="width:${Math.min(100,L.pct*100).toFixed(1)}%"></i></div></div><i class="v8c" style="color:var(--sub)">${CHEV8}</i></button>`);
}
{const _rs=renderSettings;renderSettings=function(){const r=_rs.apply(this,arguments);try{settingsSto8()}catch(e){console.error(e)}return r}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-sto8]');if(b){e.stopPropagation();buzz(6);drawSto8();openSheet('sto8')}},true);
/* Home's smart tile warns before storage runs out */
{const _sm=smart8;smart8=function(a,n){const L=lsStats8();if(L.pct>.85)return{i:'save',k:'Storage',t:'Phone storage is almost full',s:'Tap Settings to tidy up',a:'data-hgo="settings"'};return _sm.apply(this,arguments)}}
/* a wallet write that aborts now reports why */
WDB.tx=async function(m,f){const d=await this.open();return new Promise((ok,no)=>{const t=d.transaction('cards',m),q=f(t.objectStore('cards'));t.oncomplete=()=>ok(q&&q.result);t.onerror=()=>no(t.error||(q&&q.error)||new Error('Write failed'));t.onabort=()=>no(t.error||new Error('Write was cancelled'))})};

/* ---- 2. Onboarding with the globe ---- */
const ONB=[
  {t:'Hello, I’m TaskFlow',s:'Tasks, money and notes in one calm place. Everything stays on your phone.'},
  {t:'What should I call you?',s:'',name:1},
  {t:'Type it. Done.',s:'Write the way you speak, in English or Hinglish. TaskFlow sets the date, time and reminder.',demo:1},
  {t:'Ready when you are',s:'Reminders, a daily plan and a focus timer keep you moving. It all works offline.'}];
let __onbT=0;
drawIntro=function(){
  const sh=$('#intro');clearInterval(__onbT);
  if(!sh.querySelector('.onb-g')){
    sh.innerHTML='<div class="onb-g"></div><div class="onb-b"></div><div class="idots"></div><button class="pbtn" id="o-next"></button><button class="tbtn" id="o-skip"></button>';
    sh.querySelector('.onb-g').appendChild(h8canvas('globe',230,{light:1,gate:'#intro.show'}));
  }
  const st=ONB[Math.min(introI,ONB.length-1)],last=introI>=ONB.length-1;
  sh.querySelector('.onb-b').innerHTML=`<h2 class="it">${st.t}</h2>`+(st.s?`<p class="is">${st.s}</p>`:'')+
    (st.name?`<input class="onb-n" id="onb-n" type="text" placeholder="Your name" maxlength="30" autocomplete="given-name" value="${esc(S.name||'')}">`:'')+
    (st.demo?`<div class="onb-d"><div class="onb-t" id="onb-t"></div><div class="onb-r" id="onb-r"><b>Contest</b>Tomorrow, 7:00 PM · reminder 1 hour before</div></div>`:'');
  sh.querySelector('.idots').innerHTML=ONB.map((_,i)=>`<i class="${i===introI?'on':''}"></i>`).join('');
  $('#o-next').textContent=last?'Get started':'Continue';$('#o-skip').innerHTML=last?'&nbsp;':'Skip';
  H8.boost=Math.max(H8.boost,introI===0?3:6);hap8('tick');
  if(st.demo){const txt='kal shaam 7 baje contest',el=$('#onb-t');let i=0;__onbT=setInterval(()=>{if(!el.isConnected){clearInterval(__onbT);return}el.textContent=txt.slice(0,++i);if(i>=txt.length){clearInterval(__onbT);setTimeout(()=>{const r=$('#onb-r');r&&r.classList.add('on');H8.boost=5},350)}},NOANIM()?0:70)}
  h8kick();
};
$('#intro').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='o-next'){e.stopImmediatePropagation();const n=$('#onb-n');if(n){const v=n.value.trim();if(v){S.name=v;saveS()}}
    if(introI>=ONB.length-1)closeTop();else{introI++;drawIntro()}}
  else if(b.id==='o-skip'&&introI<ONB.length-1){e.stopImmediatePropagation();closeTop()}
},true);


/* ===== v14: richer Ask + smart calendar with events ===== */
/* ---------- Ask: charts and more questions ---------- */
function askFilt(q){
  const tm=(q.match(/\b(?:on|for|at)\s+([a-z0-9 &]+?)\s*(?:\b(?:today|yesterday|this|last|in|during|past)\b|$)/)||[])[1],term=tm&&!/^(the|me|my|it|a|an|all|everything)$/.test(tm.trim())?tm.trim():'';
  const bk=M.buckets.find(b=>q.includes(b.name.toLowerCase()))||(term&&M.buckets.find(b=>b.name.toLowerCase().includes(term)||term.includes(b.name.toLowerCase())));
  return bk?e=>(e.f||'').toLowerCase()===bk.name.toLowerCase():term?e=>(e.d||'').toLowerCase().includes(term)||(e.f||'').toLowerCase().includes(term):null;
}
const WD1=['S','M','T','W','T','F','S'];
function askChart(days,valFn){
  const n=days.length;let v,l,all=false;
  if(n<=31){v=days.map(valFn);if(n<=7){l=days.map(d=>WD1[new Date(d+'T00:00:00').getDay()]);all=true}else l=[fmd(days[0]),fmd(days[n-1])]}
  else{v=[];for(let i=0;i<n;i+=7)v.push(days.slice(i,i+7).reduce((s,d)=>s+valFn(d),0));l=[fmd(days[0]),fmd(days[n-1])]}
  const mx=Math.max(...v);return{v,l,all,hi:mx>0?v.indexOf(mx):-1};
}
const fm8=m=>{const h=Math.floor(m/60)%24,mi=m%60;return S.h24?pad(h)+':'+pad(mi):((h%12)||12)+(mi?':'+pad(mi):'')+(h<12?' am':' pm')};
const dur8=m=>m>=60?Math.floor(m/60)+'h'+(m%60?' '+m%60+'m':''):m+' min';
function freeSlots8(ds){
  const toM=h=>{const p=String(h).split(':');return (+p[0]||0)*60+(+p[1]||0)},busy=[];
  tasks.filter(t=>t.date===ds&&t.start&&!t.done).forEach(t=>busy.push([toM(t.start),t.end?toM(t.end):toM(t.start)+30]));
  evOn(ds).filter(e=>e.s).forEach(e=>busy.push([toM(e.s),e.e?toM(e.e):toM(e.s)+60]));
  busy.sort((a,b)=>a[0]-b[0]);
  const now=new Date();let cur=Math.max(8*60,ds===ymd(now)?Math.ceil((now.getHours()*60+now.getMinutes())/15)*15:0);const out=[],end=22*60;
  busy.forEach(b=>{if(b[0]-cur>=45)out.push([cur,Math.min(b[0],end)]);cur=Math.max(cur,b[1])});
  if(end-cur>=45)out.push([cur,end]);return out.filter(x=>x[1]-x[0]>=45&&x[0]<end);
}
{const _aa=askAnswer;askAnswer=function(q0){
  const q=String(q0).toLowerCase().replace(/[?!.,]/g,' ').replace(/\s+/g,' ').trim();if(q.length<4)return null;
  const td=ymd(new Date()),tom=ymd(addDays(new Date(),1));
  /* tasks finished */
  if(/\b(finish|finished|complete|completed|done)\b/.test(q)&&/\b(tasks?|things|work)\b/.test(q)&&!/\b(not|pending|left|due)\b/.test(q)){
    const r=askRange(q),L=loadLog(),n=L.filter(x=>x.d>=r.a&&x.d<=r.b).length,pv=r.pa?L.filter(x=>x.d>=r.pa&&x.d<=r.pb).length:null,days=askDays(r.a,r.b),dl=pv>0?Math.round((n-pv)/pv*100):null;
    return{label:'Tasks finished',big:n+(n===1?' task':' tasks'),sub:r.label,delta:dl==null?'':(dl>=0?'▲ ':'▼ ')+Math.abs(dl)+'% vs '+r.pl,dcls:dl==null?'':dl>=0?'dn':'up',chart:askChart(days,d=>L.filter(x=>x.d===d).length)}}
  if(/\bstreak\b/.test(q)){const st=stats();return{label:'Streak',big:st.streak+(st.streak===1?' day':' days'),sub:st.streak?'Finish one task today to keep it going':'Finish a task today to start one',chart:{v:st.w.map(x=>x.c),l:st.w.map(x=>WD1[new Date(x.k+'T00:00:00').getDay()]),all:true,hi:6}}}
  if(/\b(average|avg|per day|daily)\b/.test(q)&&/\b(spend|spent|spending|expense|expenses)\b/.test(q)){
    const r=askRange(/this|last|today|yesterday|past|week|month/.test(q)?q:q+' this month'),f=askFilt(q),days=askDays(r.a,r.b),x=askSpend(r.a,r.b,f),avg=Math.round(x.s/Math.max(1,days.length));
    return{label:'Daily average',big:inr(avg),sub:'a day · '+r.label+' · '+inr(x.s)+' in total',chart:askChart(days,d=>sum(spendOnDay(d).filter(e=>!f||f(e)),e=>e.a))}}
  if(/\b(where|breakdown|category|categories|split)\b/.test(q)&&/\b(money|spend|spent|spending|go|goes|went)\b/.test(q)||/\btop (category|categories|folder)\b/.test(q)){
    const r=askRange(/this|last|today|yesterday|past|week|month/.test(q)?q:q+' this month'),x=askSpend(r.a,r.b,null),by={};x.items.forEach(e=>{const k=e.f||e.s||'Other';by[k]=(by[k]||0)+e.a});
    const rows=Object.entries(by).sort((a,b)=>b[1]-a[1]).slice(0,6);if(!rows.length)return{label:'Spending',big:'Nothing yet',sub:'No expenses '+r.label};
    return{label:'Where it went',big:inr(x.s),sub:r.label,hb:rows.map(([k,v])=>({t:k,v,p:Math.round(v/x.s*100)}))}}
  if(/\b(free|available|gap|gaps|slot|slots|spare)\b/.test(q)&&/\b(time|today|tomorrow|now|slot|slots|gap|gaps)\b/.test(q)){
    const ds=/tomorrow/.test(q)?tom:td,F=freeSlots8(ds),tot=F.reduce((s,x)=>s+x[1]-x[0],0);
    return{label:'Free time '+(ds===td?'today':'tomorrow'),big:F.length?dur8(tot):'Fully booked',sub:F.length?'across '+F.length+(F.length===1?' gap':' gaps')+', between 8 am and 10 pm':'No gap of 45 minutes or more',list:F.slice(0,5).map(x=>({t:fm8(x[0])+' – '+fm8(x[1]),s:'',r:dur8(x[1]-x[0])}))}}
  if(/\b(next|upcoming|when)\b/.test(q)&&/\b(exam|exams|contest|contests|assignment|assignments|homework|test)\b/.test(q)){
    const cat=/exam|test/.test(q)?'Exam':/contest/.test(q)?'Contest':/assignment/.test(q)?'Assignment':'Homework';
    const L=tasks.filter(t=>!t.done&&t.date>=td&&(t.category||'').toLowerCase()===cat.toLowerCase()).sort((a,b)=>(a.date+(a.start||''))<(b.date+(b.start||''))?-1:1);
    if(!L.length)return{label:'Next '+cat.toLowerCase(),big:'None planned',sub:'No '+cat.toLowerCase()+' on your list'};
    const t=L[0],d=tDays(t.date);return{label:'Next '+cat.toLowerCase(),big:esc(t.title.slice(0,36)),bigSmall:true,sub:dateTxt(t.date)+(t.start?' · '+timeTxt(t):'')+' · '+(d===0?'today':d===1?'tomorrow':'in '+d+' days'),list:L.slice(1,4).map(x=>({id:x.id,t:x.title,s:dateTxt(x.date),r:'›'}))}}
  if(/\b(event|events|schedule|agenda|what.?s on|whats on)\b/.test(q)){
    const r=askRange(/today|tomorrow|week|month|yesterday/.test(q)?q:q+' today'),days=askDays(r.a,r.b).slice(0,31),L=[];
    days.forEach(d=>{evOn(d).forEach(e=>L.push({t:e.title,s:fmd(d)+(e.s?' · '+fm8((+e.s.split(':')[0])*60+(+e.s.split(':')[1]||0)):' · All day'),r:'›',d}))});
    return{label:'Events',big:L.length+(L.length===1?' event':' events'),sub:r.label,list:L.slice(0,6)}}
  /* originals, then add charts */
  const A=_aa.apply(this,arguments);if(!A)return A;
  try{
    if(A.label==='Spent'){const r=askRange(q),f=askFilt(q),eb=r.label==='this week'?ymd(addDays(new Date(r.a+'T00:00:00'),6)):r.b;A.chart=askChart(askDays(r.a,eb),d=>sum(spendOnDay(d).filter(e=>!f||f(e)),e=>e.a))}
    else if(A.label==='Income'){const r=askRange(q);A.chart=askChart(askDays(r.a,r.b),d=>sum(M.tx.filter(t=>t.kind==='inc'&&t.date===d),t=>+t.amt||0))}
    else if(A.label==='Tasks'){const days=[...Array(7)].map((_,i)=>ymd(addDays(new Date(),i)));A.chart=askChart(days,d=>tasks.filter(t=>!t.done&&t.date===d&&!t.repeat).length)}
    else if(A.label==='Money left'){const c=mCalc(mSel),p=c.income>0?Math.min(100,Math.round(c.spent/c.income*100)):0;A.hb=[{t:'Spent',v:c.spent,p}]}
  }catch(e){console.error(e)}
  return A;
}}
{const _ah=askHTML;askHTML=function(A){
  let h=_ah(A),extra='';
  if(A.chart&&A.chart.v&&A.chart.v.length>1){const c=A.chart,mx=Math.max(...c.v);
    extra=`<div class="ach">${c.v.map((x,i)=>`<i style="--h:${mx>0?Math.max(5,Math.round(x/mx*100)):5}%;--i:${i}" class="${i===c.hi?'hi':''}"></i>`).join('')}</div><div class="acl${c.all?' all':''}">${c.all?c.l.map(x=>`<span>${x}</span>`).join(''):`<span>${c.l[0]}</span><span>${c.l[1]}</span>`}</div>`}
  if(A.hb)extra=`<div class="ahb">${A.hb.map(x=>`<div><span>${esc(x.t)}</span><u style="--w:${Math.max(3,Math.min(100,x.p))}%"></u><em>${inr(x.v)} · ${x.p}%</em></div>`).join('')}</div>`;
  if(extra){const i=h.indexOf('class="ask-s"'),j=h.indexOf('</div>',i),k=h.indexOf('</div>',j+6);if(i>0&&k>0)h=h.slice(0,k)+extra+h.slice(k)}
  return h;
}}
askSuggest=function(){return['How much did I spend this week?','Where does my money go?','Tasks I finished this week','When am I free today?','What is due tomorrow?','Biggest expense this month','Average daily spend','What is my streak?','When is my next exam?','Money left this month']};
{const q=$('#sq');if(q)q.placeholder='Search or ask, e.g. when am I free today?'}

/* ---------- events ---------- */
const EVC=['#007aff','#ff9f0a','#34c759','#ff375f','#bf5af2','#64d2ff'];
const EV8=()=>jget('tf_events',[]);
function evOn(ds,list){
  list=list||EV8();const d=new Date(ds+'T00:00:00'),dow=d.getDay(),dm=d.getDate(),mo=d.getMonth();
  return list.filter(e=>{if(e.date===ds)return true;if(!e.rep||ds<e.date)return false;const o=new Date(e.date+'T00:00:00');
    return e.rep==='weekly'?o.getDay()===dow:e.rep==='monthly'?o.getDate()===dm:e.rep==='yearly'?(o.getDate()===dm&&o.getMonth()===mo):false})
    .sort((a,b)=>(a.s||'')<(b.s||'')?-1:1);
}
let EVE={id:'',col:EVC[0]};
function ev8Open(id,date){
  const e=id?EV8().find(x=>x.id===id):null;EVE={id:e?e.id:'',col:e?e.col:EVC[0]};
  $('#ev8-h').textContent=e?'Edit event':'New event';$('#ev8-t').value=e?e.title:'';$('#ev8-d').value=e?e.date:(date||selDay);
  $('#ev8-a').checked=e?!e.s:true;$('#ev8-s').value=e&&e.s?e.s:'09:00';$('#ev8-e').value=e&&e.e?e.e:'10:00';$('#ev8-r').value=e&&e.rep?e.rep:'';
  $('#ev8-tr').hidden=$('#ev8-a').checked;$('#ev8-del').hidden=!e;ev8Cols();openSheet('ev8');
}
function ev8Cols(){$('#ev8-c').innerHTML=EVC.map(c=>`<button type="button" style="--c:${c}" data-evc="${c}" class="${EVE.col===c?'on':''}" aria-label="Colour"></button>`).join('')}
$('#ev8-a').addEventListener('change',()=>{$('#ev8-tr').hidden=$('#ev8-a').checked});
$('#ev8').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.evc){EVE.col=b.dataset.evc;ev8Cols();buzz(6)}
  else if(b.id==='ev8-save'){
    const t=$('#ev8-t').value.trim(),d=$('#ev8-d').value;if(!t){$('#ev8-t').focus();return}if(!d)return;
    const all=$('#ev8-a').checked,list=EV8(),rec={id:EVE.id||uid(),title:t,date:d,col:EVE.col,s:all?'':$('#ev8-s').value,e:all?'':$('#ev8-e').value,rep:$('#ev8-r').value||''};
    const i=list.findIndex(x=>x.id===rec.id);if(i>=0)list[i]=rec;else list.push(rec);jset('tf_events',list);
    selDay=d;const dd=new Date(d+'T00:00:00');CL8.y=dd.getFullYear();CL8.m=dd.getMonth();buzz('ok');closeTop();dver++;render();flash(i>=0?'Event updated':'Event added')}
  else if(b.id==='ev8-del'){if(!sure('Delete this event?'))return;jset('tf_events',EV8().filter(x=>x.id!==EVE.id));buzz(8);closeTop();dver++;render();flash('Event deleted')}
});
SHEETS.ev8='#ev8';

/* ---------- smart calendar: the day strip grows into a month ---------- */
const CL8={open:false,y:new Date().getFullYear(),m:new Date().getMonth(),mv:null};
function cal8Mount(){
  const ws=$('#wstrip');if(!ws||!ws.querySelector('.wk'))return;
  ws.querySelector('.wmid').insertAdjacentHTML('beforeend',`<button class="calb" id="calbtn8" aria-label="Month calendar" aria-expanded="${CL8.open}">${ic('cal')}</button>`);
  ws.classList.toggle('cl8',CL8.open);ws.insertAdjacentHTML('beforeend','<div class="cl8w"><div class="cl8i"></div></div>');cal8Draw();
}
function cal8Draw(){
  const ws=$('#wstrip'),host=ws&&ws.querySelector('.cl8i');if(!host)return;
  const y=CL8.y,m=CL8.m,first=new Date(y,m,1),nd=new Date(y,m+1,0).getDate(),lead=(first.getDay()+6)%7,td=ymd(new Date()),evs=EV8(),sp={};let mx=0;
  for(let d=1;d<=nd;d++){const ds=ymd(new Date(y,m,d)),a=sum(spendOnDay(ds),e=>e.a);sp[ds]=a;if(a>mx)mx=a}
  let cells='<i></i>'.repeat(lead);
  for(let d=1;d<=nd;d++){
    const dt=new Date(y,m,d),ds=ymd(dt),T=tasks.filter(t=>!t.repeat?t.date===ds:(ds>=t.date&&(()=>{try{return effDays(t).includes(dt.getDay())}catch(e){return false}})())),pend=T.filter(t=>!t.done).length,E=evOn(ds,evs);
    const dots=[...E.slice(0,3).map(e=>`<u style="background:${e.col}"></u>`),...(pend?['<u class="t"></u>']:T.length?['<u class="d"></u>']:[])].slice(0,4).join('');
    cells+=`<button class="c8d${ds===selDay?' on':''}${ds===td?' td':''}" data-cd8="${ds}" aria-label="${fmd(ds)}"><b>${d}</b><span class="dd">${dots}</span>${sp[ds]>0?`<s style="width:${Math.max(24,Math.round(sp[ds]/mx*100))}%"></s>`:''}</button>`;
  }
  const E=evOn(selDay,evs),spl=spendOnDay(selDay),mvT=CL8.mv&&tasks.find(t=>String(t.id)===String(CL8.mv));
  host.innerHTML=`<div class="c8h">${'MTWTFSS'.split('').map(x=>`<span>${x}</span>`).join('')}</div><div class="c8g">${cells}</div>
   <div class="c8a">${mvT?`<div class="c8m"><span>Tap a date to move “${esc(mvT.title.slice(0,28))}”</span><button data-c8x="1">Cancel</button></div>`:''}
   <div class="c8ah"><b>${fmd(selDay)}</b><button class="c8add" data-c8ev="new">+ Event</button></div>
   ${E.map(e=>`<button class="c8e" data-c8ev="${e.id}" style="--c:${e.col}"><i></i><span>${esc(e.title)}</span><em>${e.s?fm8((+e.s.split(':')[0])*60+(+e.s.split(':')[1]||0)):'All day'}${e.rep?' · repeats':''}</em></button>`).join('')}
   ${spl.length?`<div class="c8s">Spent ${inr(sum(spl,e=>e.a))} · ${spl.length} ${spl.length===1?'entry':'entries'}</div>`:''}</div>`;
  const b=ws.querySelector('.wmid b');if(b&&CL8.open)b.textContent=first.toLocaleDateString('en-IN',{month:'long',year:'numeric'});
}
{const _ds=drawStrip;drawStrip=function(){_ds.apply(this,arguments);try{cal8Mount()}catch(e){console.error(e)}}}
function cal8Go(ds){
  if(CL8.mv){const t=tasks.find(x=>String(x.id)===String(CL8.mv));CL8.mv=null;
    if(t){pushUndo('Task moved');t.date=ds;t.any=false;Store.save(tasks);selDay=ds;buzz('ok');flash('Moved to '+fmd(ds));dver++;render();return}}
  selDay=ds;buzz(6);render();
}
$('#wstrip').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='calbtn8'){e.stopImmediatePropagation();const ws=$('#wstrip');CL8.open=!CL8.open;const d=new Date(selDay+'T00:00:00');CL8.y=d.getFullYear();CL8.m=d.getMonth();ws.classList.toggle('cl8',CL8.open);b.setAttribute('aria-expanded',CL8.open);cal8Draw();buzz(8);return}
  if(CL8.open&&(b.id==='ws-prev'||b.id==='ws-next')){e.stopImmediatePropagation();const d=new Date(CL8.y,CL8.m+(b.id==='ws-prev'?-1:1),1),now=new Date();CL8.y=d.getFullYear();CL8.m=d.getMonth();
    selDay=(d.getFullYear()===now.getFullYear()&&d.getMonth()===now.getMonth())?ymd(now):ymd(d);buzz(6);render();return}
  if(b.dataset.cd8){e.stopImmediatePropagation();if(Date.now()<(window.__c8lp||0))return;cal8Go(b.dataset.cd8);return}
  if(b.dataset.c8ev){e.stopImmediatePropagation();ev8Open(b.dataset.c8ev==='new'?'':b.dataset.c8ev,selDay);return}
  if(b.dataset.c8x){e.stopImmediatePropagation();CL8.mv=null;cal8Draw();return}
  if(b.id==='ws-today'&&CL8.open){const n=new Date();CL8.y=n.getFullYear();CL8.m=n.getMonth()}
},true);
/* press and hold a date to add an event on it */
{let t0=0,s=null;
 document.addEventListener('pointerdown',e=>{const c=e.target.closest&&e.target.closest('.c8d');if(!c)return;s={d:c.dataset.cd8,x:e.clientX,y:e.clientY};clearTimeout(t0);t0=setTimeout(()=>{if(s){const d=s.d;s=null;window.__c8lp=Date.now()+700;hap8('peek');selDay=d;ev8Open('',d)}},480)},true);
 const stop=()=>{clearTimeout(t0);s=null};
 document.addEventListener('pointermove',e=>{if(s&&(Math.abs(e.clientX-s.x)>8||Math.abs(e.clientY-s.y)>8))stop()},true);
 document.addEventListener('pointerup',stop,true);document.addEventListener('pointercancel',stop,true);
}
/* today's events as small chips above the Day Line */
function evChips8(){
  const el=$('#evs8');if(!el)return;const L=tab==='today'&&!CL8.open?evOn(selDay):[];
  if(!L.length){el.hidden=true;return}el.hidden=false;
  el.innerHTML=L.map(e=>`<button data-evc8="${e.id}" style="--c:${e.col}"><i></i>${esc(e.title)}${e.s?`<em>${fm8((+e.s.split(':')[0])*60+(+e.s.split(':')[1]||0))}</em>`:''}</button>`).join('');
}
$('#evs8').addEventListener('click',e=>{const b=e.target.closest('[data-evc8]');if(b){buzz(6);ev8Open(b.dataset.evc8)}});
{const _c=chrome8;chrome8=function(){_c.apply(this,arguments);try{evChips8()}catch(e){console.error(e)}}}


/* ===== v15: Remember, an inbox for everything you share to TaskFlow ===== */
Object.assign(ICN,{inbox:'<path d="M4 13l2-8h12l2 8M4 13v6h16v-6M4 13h5l1 2h4l1-2h5"/>'});
/* correct shape for notes made from the quick box (they were being created blank) */
function mkNote8(title,text){
  const n={id:uid(),t:'',ti:title||'',tx:text||'',ck:[],ty:'t',col:0,pin:false,ar:false,lb:[],tl:[],c:Date.now(),u:Date.now()};
  nSync(n);M.notes=M.notes||[];M.notes.unshift(n);saveM();return n;
}
const SI=()=>window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.ShareInbox;
const RM8=()=>jget('tf_rem',[]),rmSet=l=>jset('tf_rem',l);
/* pictures live in IndexedDB so they never use up the 5 MB data limit */
const RIDB={db:null,open(){return this.db||(this.db=new Promise((ok,no)=>{const r=indexedDB.open('tf_remember',1);r.onupgradeneeded=()=>r.result.createObjectStore('img');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}))},
  async tx(m,f){const d=await this.open();return new Promise((ok,no)=>{const t=d.transaction('img',m),q=f(t.objectStore('img'));t.oncomplete=()=>ok(q&&q.result);t.onerror=()=>no(t.error);t.onabort=()=>no(t.error||new Error('cancelled'))})},
  put(id,v){return this.tx('readwrite',s=>s.put(v,id))},get(id){return this.tx('readonly',s=>s.get(id))},del(id){return this.tx('readwrite',s=>s.delete(id))}};
const rmUrl=t=>((t||'').match(/https?:\/\/[^\s]+/i)||[''])[0];
const rmHost=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch(e){return ''}};

const rmFull=r=>[r.sub,r.text].filter(x=>x&&!(x===r.sub&&r.text&&r.text.includes(x))).join('\n').trim();
function rmGuess(r){
  const t=rmFull(r);if(!t)return{k:'keep',l:'Keep'};
  if(rmUrl(t)&&t.replace(rmUrl(t),'').trim().length<40)return{k:'note',l:'Note'};
  const phone=/(?:\+?\d[\s-]?){9,}/.test(t),short=t.length<=100&&t.split('\n').length<=2;
  if(!short)return{k:'note',l:'Note'};
  const c=aaClassify(t);
  if(c&&c.type==='expense'&&!phone)return{k:'exp',l:'Expense '+inr(c.exp.a)};
  if(c&&c.type==='task'&&!phone)return{k:'task',l:'Task'};
  return{k:'note',l:'Note'};
}
const rmOpen=()=>RM8().filter(r=>!r.kept);
function rmBadge(){
  const n=rmOpen().length,m=document.querySelector('.tabs [data-menu]');if(m)m.classList.toggle('has-rm',n>0);
  const b=document.querySelector('#mpop .rmb');if(b){b.hidden=!n;b.textContent=n}
}
/* take in everything shared from other apps */
async function rmIntake(items){
  if(!items){const P=SI();if(!P||!P.take)return 0;try{const r=await P.take();items=(r&&r.items)||[]}catch(e){return 0}}
  if(!items.length)return 0;
  const list=RM8();let n=0;
  for(const it of items){
    const id='r'+(it.id||uid());if(list.some(x=>x.id===id))continue;
    const rec={id,ts:it.ts||Date.now(),text:String(it.text||'').trim(),sub:String(it.subject||it.sub||'').trim(),img:false};
    if(it.img){try{await RIDB.put(id,String(it.img).startsWith('data:')?it.img:'data:image/jpeg;base64,'+it.img);rec.img=true}catch(e){console.error(e)}}
    if(!rec.text&&!rec.img&&!rec.sub)continue;
    list.unshift(rec);n++;
  }
  if(n){rmSet(list);rmBadge();hap8('task');flash(n===1?'Saved to Remember':n+' items saved to Remember');if(tab==='remember')renderRemember();if(tab==='home'){dver++;renderHome()}}
  return n;
}
/* ---- the page ---- */
/* ---- Remember as saved messages: a chat with yourself ---- */
const RMV={f:'all',q:'',n:60,stick:false};
const rmQuick=r=>{const u=rmUrl(rmFull(r));return '<div class="rm-q"><button type="button" data-rmq="copy">Copy</button><button type="button" data-rmq="pin">'+(r.pin?'Unpin':'Pin')+'</button>'+(u?'<button type="button" data-rmq="open">Open link</button>':'')+'</div>'};
function rmLinkify(t){
  return String(t).split(/(https?:\/\/[^\s]+)/g).map((p,i)=>{
    if(i%2===0)return esc(p);
    const m=p.match(/^(.*?)([.,;:!?)\]'"]*)$/),u=m[1],tail=m[2];
    return '<a data-rmu="1" href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+esc(u.length>44?u.slice(0,42)+'…':u)+'</a>'+esc(tail)}).join('');
}
function rmDay(ts){
  const d=new Date(ts),k=ymd(d),now=new Date();
  if(k===ymd(now))return 'Today';if(k===ymd(addDays(now,-1)))return 'Yesterday';
  return d.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',year:d.getFullYear()===now.getFullYear()?undefined:'numeric'});
}
function rmBubble(r){
  const body=r.text&&r.sub&&r.text===r.sub?'':r.text,u=rmUrl(rmFull(r)),
        tm=new Date(r.ts).toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit',hour12:!S.h24});
  return '<div class="rm-row"><div class="rm-bb'+(r.kept?'':' un')+'" data-rm="'+r.id+'" role="button" tabindex="0">'
   +(r.img?'<span class="rm-im" data-rmi="'+r.id+'"></span>':'')
   +(r.sub?'<b>'+esc(r.sub)+'</b>':'')
   +(body?'<div class="rm-tx">'+rmLinkify(body)+'</div>':'')
   +'<div class="rm-mt">'+(r.pin?'<span>📌</span>':'')+(u?'<span class="rk">'+esc(rmHost(u))+'</span>':'')+(r.kept?'':'<span class="rg">To sort</span>')+(r.to?'<span class="rk">→ '+esc(r.to)+'</span>':'')+'<span>'+tm+'</span></div></div></div>';
}
function renderRemember(){
  const box=$('#rm-list');if(!box)return;
  const all=RM8().slice().sort((a,b)=>a.ts-b.ts),open=all.filter(r=>!r.kept),hasUrl=r=>!!rmUrl(rmFull(r));
  const F={all:()=>true,sort:r=>!r.kept,link:hasUrl,pin:r=>!!r.pin},q=RMV.q.trim().toLowerCase();
  let vis=all.filter(F[RMV.f]||F.all);if(q)vis=vis.filter(r=>rmFull(r).toLowerCase().includes(q));
  $('#rm-top').style.display=all.length?'':'none';
  $('#rm-f').innerHTML=[['all','All',all.length],['sort','To sort',open.length],['link','Links',all.filter(hasUrl).length],['pin','Pinned',all.filter(F.pin).length]]
    .map(c=>'<button type="button" data-rmf="'+c[0]+'" class="'+(RMV.f===c[0]?'on':'')+'">'+c[1]+(c[2]?' <small>'+c[2]+'</small>':'')+'</button>').join('');
  if(!all.length){
    box.innerHTML='<div class="rm-e">'+ic('inbox')+'<b>Your saved messages</b><span>Type or paste anything you want to keep, like a link, a number or a note to yourself. Use the box below.</span>'
     +'<div class="rm-h"><div><i>1</i>Copy a message or link in any app</div><div><i>2</i>Open Remember and tap the paste button</div><div><i>3</i>Send it, then turn it into a task, note, expense or event whenever you like</div></div></div>';
  }else if(!vis.length){
    box.innerHTML='<div class="rm-e"><b>Nothing here</b><span>'+(q?'No saved message matches your search.':'No messages in this view yet.')+'</span></div>';
  }else{
    const shown=vis.slice(-RMV.n);let h='',last='';
    if(vis.length>shown.length)h+='<button type="button" class="rm-more" data-rmmore="1">Show '+Math.min(60,vis.length-shown.length)+' earlier</button>';
    for(const r of shown){const dk=ymd(new Date(r.ts));if(dk!==last){h+='<div class="rm-day"><span>'+rmDay(r.ts)+'</span></div>';last=dk}h+=rmBubble(r)}
    box.innerHTML=h;
  }
  box.querySelectorAll('[data-rmi]').forEach(async s=>{try{const d=await RIDB.get(s.dataset.rmi);if(d)s.style.backgroundImage='url('+d+')'}catch(e){}});
  const c=$('#count');if(c&&tab==='remember')c.textContent=open.length?open.length+' to sort':'';
  rmBadge();
  if(RMV.stick){RMV.stick=false;setTimeout(()=>window.scrollTo(0,document.documentElement.scrollHeight),380)}
}
{const _c=chrome8;chrome8=function(){_c.apply(this,arguments);if(tab==='remember'){const c=$('#count');if(c)c.textContent=rmOpen().length?rmOpen().length+' to sort':''}}}
/* ---- sorting an item ---- */
const RMS={id:'',dest:'note'};
const RMD=[['task','Task','check'],['note','Note','note'],['exp','Expense','spend'],['event','Event','cal'],['keep','Keep','inbox']];
function rmAmt(t){const m=String(t).replace(/,/g,'').match(/(?:₹|rs\.?|inr)\s*(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)\s*(?:₹|rs\b|rupees)/i);return m?(m[1]||m[2]):''}
function rmDraw(){
  const r=RM8().find(x=>x.id===RMS.id);if(!r)return;const g=rmGuess(r);RMS.sg=g.k;
  $('#rm8-b').innerHTML=`${r.img?'<div class="rm-pv" id="rm8-pv"></div>':''}<textarea id="rm8-t" placeholder="Edit the text">${esc(rmFull(r))}</textarea>${rmQuick(r)}
   <h4>Where should this go?</h4><div class="rm-d">${RMD.map(d=>`<button type="button" data-rmd="${d[0]}" class="${RMS.dest===d[0]?'on':''}${g.k===d[0]&&RMS.dest!==d[0]?' sg':''}">${ic(d[2])}${d[1]}</button>`).join('')}</div>
   <div id="rm8-x"></div><button class="pbtn" id="rm8-go" type="button"></button><button class="tbtn" id="rm8-del" type="button">Delete</button>`;
  if(r.img)RIDB.get(r.id).then(d=>{const p=$('#rm8-pv');if(d&&p)p.style.backgroundImage=`url(${d})`}).catch(()=>{});
  rmExtra();
}
function rmExtra(){
  const d=RMS.dest,t=($('#rm8-t')||{}).value||'',td=ymd(new Date()),x=$('#rm8-x');if(!x)return;
  document.querySelectorAll('#rm8 [data-rmd]').forEach(b=>b.classList.toggle('on',b.dataset.rmd===d));
  const fld=(l,h)=>`<div class="srow"><span>${l}</span>${h}</div>`;
  x.innerHTML=d==='task'?`<div class="group">${fld('Date','<input type="date" id="rm8-d">')}${fld('Time','<input type="time" id="rm8-tm">')}</div><div class="sub">Or write it in the text, like “tomorrow 5pm”.</div>`
   :d==='exp'?`<div class="group">${fld('Amount','<input type="number" inputmode="decimal" id="rm8-a" placeholder="0" value="'+rmAmt(t)+'">')}${fld('Folder',`<select id="rm8-f"><option value="">No folder</option>${M.buckets.map(b=>`<option value="${b.id}">${esc(b.name)}</option>`).join('')}</select>`)}</div>`
   :d==='event'?`<div class="group">${fld('Date',`<input type="date" id="rm8-d" value="${td}">`)}${fld('Time','<input type="time" id="rm8-tm">')}</div><div class="sub">Leave the time empty for an all-day event.</div>`
   :d==='note'?'<div class="sub">The first line becomes the title.</div>':'<div class="sub">Stays in Remember, in the Kept list.</div>';
  $('#rm8-go').textContent={task:'Add as task',note:'Save as note',exp:'Add expense',event:'Add event',keep:'Keep it here'}[d];
}
function rmOpenSheet(id){const r=RM8().find(x=>x.id===id);if(!r)return;RMS.id=id;RMS.dest=r.kept?'keep':rmGuess(r).k;rmDraw();openSheet('rm8')}
async function rmFile(){
  const list=RM8(),r=list.find(x=>x.id===RMS.id);if(!r)return;
  const raw=($('#rm8-t').value||'').trim(),d=RMS.dest;let msg='';
  if(!raw&&d!=='keep'){$('#rm8-t').focus();return}
  const lines=raw.split('\n'),first=(lines[0]||'').slice(0,80);
  if(d==='task'){
    $('#in').value=raw.replace(/\s*\n\s*/g,' ').slice(0,140);const tk=addTask(null,null,true),t=tk&&typeof tk==='object'?tk:tasks[tasks.length-1];
    if(!t){flash('Could not add the task');return}
    const dt=($('#rm8-d')||{}).value,tm=($('#rm8-tm')||{}).value;
    if(dt){t.date=dt;t.any=false}if(tm){t.start=tm;const e=new Date(2000,0,1,+tm.slice(0,2),+tm.slice(3,5)+30);t.end=pad(e.getHours())+':'+pad(e.getMinutes());t.any=false}
    Store.save(tasks);msg='Added to Tasks';
  }else if(d==='note'){
    const u=rmUrl(raw);let title=first,body=lines.length>1?lines.slice(1).join('\n'):(lines[0].length>80?lines[0]:'');
    if(u&&lines.length===1&&raw===u){title=rmHost(u)||'Link';body=u}
    mkNote8(title,body);msg='Saved to Notes';
  }else if(d==='exp'){
    const a=+($('#rm8-a').value||0);if(!(a>0)){$('#rm8-a').focus();flash('Enter the amount');return}
    const fid=($('#rm8-f')||{}).value||'',bk=M.buckets.find(b=>b.id===fid);
    const desc=raw.replace(/(?:₹|rs\.?|inr)\s*[\d,.]+|[\d,.]+\s*(?:₹|rs\b|rupees)/ig,'').replace(/\s+/g,' ').trim().slice(0,60)||'Expense';
    M.tx.push({id:uid(),amt:a,desc,b:fid,acc:bk?bk.acc||'':'',date:TODAY(),kind:'exp'});saveM();msg='Added to Money · '+inr(a);
  }else if(d==='event'){
    const dt=($('#rm8-d').value||ymd(new Date())),tm=($('#rm8-tm')||{}).value||'';
    const ev=EV8();ev.push({id:uid(),title:first||'Event',date:dt,col:EVC[0],s:tm,e:'',rep:''});jset('tf_events',ev);msg='Added to Calendar';
  }else{r.kept=true;r.text=raw;r.sub='';rmSet(list);msg='Kept in Remember'}
  if(d!=='keep'){r.kept=true;r.to={task:'Task',note:'Note',exp:'Expense',event:'Event'}[d]||'';rmSet(list);if(r.img)msg+='. The picture stays in Remember'}
  buzz('ok');hap8('task');closeTop();dver++;render();renderRemember();if(tab==='money')renderMoney();if(tab==='notes')renderNotes();flash(msg);
}
async function rmDelete(){
  const r=RM8().find(x=>x.id===RMS.id);if(!r)return;if(!sure('Delete this from Remember?'))return;
  rmSet(RM8().filter(x=>x.id!==r.id));if(r.img)RIDB.del(r.id).catch(()=>{});
  buzz(8);hap8('del');closeTop();renderRemember();flash('Deleted');
}
SHEETS.rm8='#rm8';
/* the message box */
function rmGrow(){const t=$('#rm-msg');t.style.height='auto';t.style.height=Math.min(120,Math.max(40,t.scrollHeight))+'px';$('#rm-send').classList.toggle('on',!!t.value.trim())}
function rmSend(){
  const t=$('#rm-msg'),v=(t.value||'').trim();if(!v)return;
  const list=RM8();list.push({id:'r'+uid(),ts:Date.now(),text:v.slice(0,20000),sub:'',img:false,me:1,kept:true});rmSet(list);
  t.value='';rmGrow();RMV.f='all';RMV.q='';const q=$('#rm-q');if(q)q.value='';RMV.stick=true;
  renderRemember();buzz('ok');try{hap8('task')}catch(e){}
}
async function rmPaste(){
  const t=$('#rm-msg');
  try{const x=await navigator.clipboard.readText();
    if(x&&x.trim()){t.value=(t.value?t.value.replace(/\s+$/,'')+'\n':'')+x;rmGrow();t.focus();buzz(6)}
    else flash('Nothing copied yet')}
  catch(e){t.focus();flash('Press and hold in the box, then tap Paste')}
}
function rmQuickDo(k){
  const list=RM8(),r=list.find(x=>x.id===RMS.id);if(!r)return;
  if(k==='copy'){const t=(($('#rm8-t')||{}).value)||rmFull(r);
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(()=>flash('Copied')).catch(()=>prompt('Copy this:',t));else prompt('Copy this:',t)}
  else if(k==='pin'){r.pin=!r.pin;rmSet(list);const b=document.querySelector('#rm8 [data-rmq=pin]');if(b)b.textContent=r.pin?'Unpin':'Pin';renderRemember();flash(r.pin?'Pinned':'Unpinned')}
  else if(k==='open'){const u=rmUrl(rmFull(r));if(u){const a=document.createElement('a');a.href=u;a.target='_blank';a.rel='noopener noreferrer';document.body.appendChild(a);a.click();a.remove()}}
}
$('#rm-msg').addEventListener('input',rmGrow);
$('#rm-msg').addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();rmSend()}});
$('#rm-msg').addEventListener('focus',()=>document.body.classList.add('kb'));
$('#rm-msg').addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement!==$('#rm-msg'))document.body.classList.remove('kb')},150));
$('#rm-send').addEventListener('click',()=>{rmSend();$('#rm-msg').focus()});
$('#rm-paste').addEventListener('click',rmPaste);
$('#rm-q').addEventListener('input',e=>{RMV.q=e.target.value;RMV.n=60;renderRemember()});
$('#remember').addEventListener('click',e=>{
  if(e.target.closest('a[data-rmu]'))return;
  const f=e.target.closest('[data-rmf]');if(f){RMV.f=f.dataset.rmf;RMV.n=60;buzz(6);renderRemember();return}
  if(e.target.closest('[data-rmmore]')){RMV.n+=60;renderRemember();return}
  const c=e.target.closest('[data-rm]');if(c){buzz(6);rmOpenSheet(c.dataset.rm)}
});
$('#rm8').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.rmq)rmQuickDo(b.dataset.rmq);
  else if(b.dataset.rmd){RMS.dest=b.dataset.rmd;buzz(6);rmExtra()}
  else if(b.id==='rm8-go')rmFile();else if(b.id==='rm8-del')rmDelete();
});
$('#rm8').addEventListener('input',e=>{if(e.target.id==='rm8-t'&&RMS.dest==='exp'){const a=$('#rm8-a');if(a&&!a.dataset.u&&rmAmt(e.target.value))a.value=rmAmt(e.target.value)}if(e.target.id==='rm8-a')e.target.dataset.u=1});
/* ---- ways in ---- */
{const k=A8.length;A8.push(['rem','inbox','Remember','Save for later, or open your inbox'])}
{const _g=a8Go;a8Go=function(k){if(k==='rem'){const v=($('#a8-in').value||'').trim();closeAll();setTimeout(()=>{if(v)rmIntake([{id:uid(),ts:Date.now(),text:v}]);else setTab('remember')},340);return}return _g.apply(this,arguments)}}
{const _s=smart8;smart8=function(a,n){try{const c=rmOpen().length;if(c){let w=null;try{w=wrCard()}catch(e){}if(!w)return{i:'inbox',k:'Remember',t:c+(c===1?' thing':' things')+' to sort',s:'Tap to sort them',a:'data-hgo="remember"'}}}catch(e){}return _s.apply(this,arguments)}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)rmIntake()});
addEventListener('focus',()=>rmIntake());
window.__rmTest=items=>rmIntake(items);
setTimeout(()=>{rmBadge();rmIntake()},700);

/* ===== v8.1: Security and Trust, Privacy and Terms, encrypted backups, real delete ===== */
const POLICY_V='2026-12-10';
const ST_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l7 3v5c0 4.5-3 8-7 10-4-2-7-5.5-7-10V6z"/><path d="M9 12l2 2 4-4"/></svg>';
const LEGAL={
 p:{t:'Privacy Policy',s:[
  ['In short',"TaskFlow keeps everything you enter on your own phone. There is no account, no server of ours and no analytics. The developer cannot see your data."],
  ['What the app stores',"Your tasks, events, notes, money entries, Remember messages, Wallet card photos, profile (name, mobile number, email, birthday, college, city) and settings. All of it is saved in the app's private storage on your device. Wallet card photos are encrypted with your Wallet PIN."],
  ['What we collect',"Nothing. TaskFlow has no sign-in, no advertising, no analytics, no crash reporting and no advertising ID. The developer does not receive any of your data."],
  ['Internet use',"The app goes online for two things only. First, to check for a new version at the update link set in Settings (hosted on GitHub Pages), when you ask and about every 6 hours. Second, if you switch them on, to read public contest lists from Codeforces, LeetCode, CodeChef and AtCoder. Those sites, and GitHub, can see your IP address in the normal way when they answer, and they have their own privacy policies. The app sends them none of your tasks, money, notes or profile details. A link you tap opens in your browser. You can see every connection the app made on the Security and Trust screen."],
  ['Phone permissions',"Notifications and alarms: to ring your reminders. Files and Documents: to save backup and export files in Documents/TaskFlow. Photos and camera: only when you choose a picture for your profile, a Wallet card or Remember. Share: so other apps can send text, links and pictures to Remember. TaskFlow does not ask for your contacts, location, microphone or messages."],
  ['PIN and Wallet',"The app PIN is stored only as a salted one-way hash, and the app pauses after repeated wrong tries. The Wallet PIN protects the key that encrypts your card photos. If you forget the Wallet PIN, those photos cannot be opened, even by the developer."],
  ['Sharing',"TaskFlow never shares your data on its own. When you use Share, Export or Backup, you choose where the file goes, and from then on that place's rules apply."],
  ['Backups',"Backups are files you control. A normal backup is a readable file and does not contain your PIN. An encrypted backup needs your passphrase, which cannot be recovered if you forget it. Your phone's own system backup (Google backup), if you have it switched on in phone settings, may also copy app data to your Google account. That is controlled by your phone, not by TaskFlow."],
  ['Your control',"You can export your expenses, make a backup, or delete everything from Settings, Security and Trust. Uninstalling the app removes the data stored inside it. Backup files you saved in Documents are not removed by uninstalling, so delete them yourself if you no longer want them."],
  ['Children',"TaskFlow collects nothing from anyone, including children. If a child uses it, a parent or guardian should help choose what to store."],
  ['Changes',"If this policy changes, the app shows the new version once and asks you to agree again. The date shown above tells you when it last changed."],
  ['Contact',"Questions or requests: use Help, feedback and about in Settings to email the developer, Mohammad Umar Sikandri."]]},
 t:{t:'Terms of Use',s:[
  ['Agreeing to these terms',"By installing or using TaskFlow you agree to these terms and to the Privacy Policy. If you do not agree, please do not use the app."],
  ['Licence',"TaskFlow is free. You may use it for your own personal purposes and share the app with friends and family. You may not sell it, claim it as your own, or remove the developer's name from it."],
  ['Your data and backups',"Your data lives only on your phone. You are responsible for keeping backups. If your phone is lost, reset or the app is uninstalled, the developer cannot recover your data."],
  ['Reminders and accuracy',"Reminders and alarms depend on your phone's notification, battery and alarm settings, so they can be late or missed. Do not rely on TaskFlow for anything where a missed reminder could cause harm, such as medicine or safety. Money features are for personal tracking only. They are not financial advice, and totals, loan and EMI figures can contain mistakes, so check them against your bank or lender."],
  ['Wallet',"Store only documents that belong to you or that you are allowed to keep. The Wallet is a convenience, not an official or accepted proof of identity. You are responsible for keeping your PIN safe."],
  ['Acceptable use',"Use TaskFlow lawfully. Do not try to break, copy or reverse engineer it for harmful purposes, or use it to store content that is illegal."],
  ['Updates and changes',"The app can update itself from the update link in Settings. The developer may add, change or remove features at any time. A backup is saved before an update is applied."],
  ['No warranty',"TaskFlow is provided as is and as available, without warranties of any kind, to the fullest extent allowed by law."],
  ['Limit of liability',"To the fullest extent allowed by law, the developer is not responsible for lost data, missed reminders, wrong figures or any other loss that comes from using the app."],
  ['Ending your use',"You can stop at any time by uninstalling the app. Uninstalling removes the data stored inside it."],
  ['Governing law',"These terms are governed by the laws of India."],
  ['Changes to these terms',"If the terms change, the app shows the new version once and asks you to agree again."],
  ['Contact',"Developer: Mohammad Umar Sikandri. Use Help, feedback and about in Settings to send an email."]]}};
const LG={v:'p'};
const lgDate=()=>new Date(POLICY_V+'T00:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'});
function lgOpen(v){LG.v=v;openSheet('lg')}
function drawLg(){
  const d=LEGAL[LG.v];$('#lg-t').textContent=d.t;
  document.querySelectorAll('#lg-seg button').forEach(b=>b.classList.toggle('on',b.dataset.lg===LG.v));
  $('#lg-b').innerHTML='<p class="lg-d">Last updated '+lgDate()+'</p>'+d.s.map(x=>'<div class="lg-s"><h5>'+esc(x[0])+'</h5><p>'+esc(x[1])+'</p></div>').join('');
  $('#lg').scrollTop=0;
}
function legalGate(){
  if(S.legalV===POLICY_V){clearInterval(lgIv);return}
  if(window.__lgShown)return;
  if(stack.length||!$('#lock').hidden||document.hidden)return;
  window.__lgShown=true;openSheet('lgok');
}
$('#lg').addEventListener('click',e=>{const b=e.target.closest('button[data-lg]');if(b){LG.v=b.dataset.lg;buzz(6);drawLg()}});
$('#lgok').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.lg)lgOpen(b.dataset.lg);
  else if(b.id==='lgok-go'){S.legalV=POLICY_V;S.legalAt=Date.now();saveS();buzz('ok');closeTop();flash('Thanks. You can read these any time in Settings')}
});

/* the Security and Trust screen */
function stRefresh(){if(stack[stack.length-1]==='st')drawSt()}
function drawSt(){
  const el=$('#st-b');if(!el)return;
  const on=[!!S.pin,!!wPin(),!!S.hideAmt,S.autoBackup!=='off'],n=on.filter(Boolean).length;
  const upd=otaBase(),uh=upd?rmHost(upd):'',cs=Object.keys(SRC).filter(k=>S.src[k]).map(k=>SRC[k].n);
  const R=[
   ['pin','App lock (PIN)',S.pin?'On. The app asks for your PIN when you come back to it.':'Off. Anyone who opens the app can see everything.',S.pin?'Change':'Turn on'],
   ['wal','Wallet encryption',wPin()?'On. Card photos are encrypted with your Wallet PIN.':'Off. Set a Wallet PIN to encrypt your card photos.',wPin()?'Open':'Set up'],
   ['hide','Hide amounts',S.hideAmt?'On. Money shows as dots until you tap the eye.':'Off. Amounts are visible on screen.',S.hideAmt?'Turn off':'Turn on'],
   ['bk','Automatic backup',S.autoBackup!=='off'?'On, '+S.autoBackup+'. Saved in Documents/TaskFlow on this phone.':'Off. A lost or reset phone cannot be recovered.',S.autoBackup!=='off'?'Turn off':'Turn on']];
  const nl=jget(NL_K,[]),when=t=>new Date(t).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
  const act=nl.length?nl.slice(0,6).map(x=>'<div class="st-l"><span>'+when(x.t)+'</span><i>'+esc(x.h)+'</i><span>'+(x.ok?'worked':'failed')+'</span></div>').join(''):'<div class="st-n"><span>No online activity recorded yet.</span></div>';
  const row=(k,t,s,e,c)=>'<button class="st-r'+(c?' '+c:'')+'" type="button" data-st="'+k+'"><div><b>'+t+'</b><span>'+s+'</span></div><em>'+e+'</em></button>';
  const det=(t,p)=>'<details class="pol"><summary>'+t+'</summary><p>'+p+'</p></details>';
  el.innerHTML='<div class="st-hero"><div class="st-sh">'+ST_SVG+'</div><h3>Security &amp; Trust</h3><p>TaskFlow has no account, no server and no tracking. What you enter stays on this phone.</p></div>'
   +'<div class="st-p"><div><b>On your phone</b>No cloud, no sync</div><div><b>No tracking</b>No ads or analytics</div><div><b>You decide</b>Back up or delete anytime</div></div>'
   +'<h4>Your protection · '+n+' of 4 on</h4><div class="st-meter">'+on.map(x=>'<i class="'+(x?'on':'')+'"></i>').join('')+'</div>'
   +'<div class="group">'+R.map((r,i)=>'<button class="st-r" type="button" data-st="'+r[0]+'"><i class="st-d'+(on[i]?' on':'')+'"></i><div><b>'+r[1]+'</b><span>'+r[2]+'</span></div><em>'+r[3]+'</em></button>').join('')+'</div>'
   +'<h4>What goes online</h4><div class="group">'
   +'<div class="st-n"><b>Update check</b><span>'+(uh?'Asks '+esc(uh)+' for a newer version about every 6 hours. It is a normal web request and sends nothing from your app.':'Off. No update link is set.')+'</span></div>'
   +'<div class="st-n"><b>Contest times</b><span>'+(cs.length?'Reads public contest lists from '+cs.join(', ')+' to show contest times. You can switch these off in Settings.':'Off. No contest site is switched on.')+'</span></div>'
   +'<div class="st-n"><b>Everything else</b><span>Tasks, money, notes, Wallet and Remember never leave your phone unless you share or back them up yourself.</span></div></div>'
   +'<h4>Recent online activity</h4><div class="group">'+act+'</div>'
   +'<h4>How it is protected</h4>'
   +det('Where is my data stored?',"In this app's private storage on your phone, which Android keeps away from other apps. Photos for Wallet and Remember are kept in the app's private database. Your phone's own Google backup, if you have turned it on in phone settings, may also copy app data to your Google account. That setting belongs to your phone, not to TaskFlow.")
   +det('What is encrypted, and what is not?','Wallet card photos use AES-256-GCM with a key protected by your Wallet PIN. Encrypted backups use AES-256-GCM with a key made from your passphrase. Your app PIN is never stored itself, only a salted hash, and the app pauses after 5 wrong tries. Tasks, notes, money and Remember are not encrypted on the phone. They rely on Android\'s app protection, your phone\'s screen lock and the app PIN. Normal backup files in Documents/TaskFlow can be read by anyone who can open that folder, so use an encrypted backup if you store or send it somewhere else. Backups never contain your PIN unless they are encrypted.')
   +det('Lost, reset or sold phone?','Nobody, including the developer, can recover your data for you. Keep a backup somewhere safe. Before you sell or give away a phone, use Delete all my data.')
   +det('How do updates work?','The app can update itself from the update link in Settings. Point it only at a repository you control. A backup is saved before an update is applied.')
   +'<h4>Backups and your data</h4><div class="group">'
   +row('eb','Encrypted backup','Lock a backup file with your own passphrase','Create')
   +row('rs','Restore from a file','Choose a backup file, normal or encrypted','Choose')
   +row('pv','Export, backup and auto-lock','CSV export, full backup and when the app locks','Open')
   +row('del','Delete all my data','Wipes everything from this phone for good','Delete','red')+'</div>'
   +'<h4>Documents</h4><div class="group">'+row('lgp','Privacy Policy','Updated '+lgDate(),'Read')+row('lgt','Terms of Use','Updated '+lgDate(),'Read')+'</div>'
   +'<h4>About this build</h4><div class="group"><div class="st-l"><span>Version</span><i>'+esc(window.__BV)+'</i></div><div class="st-l"><span>Build</span><i>'+(String(BUILD).indexOf('__')===0?'web':esc(BUILD))+'</i></div><div class="st-l"><span>Developer</span><i>Mohammad Umar Sikandri</i></div>'+(S.supportEmail?'<div class="st-l"><span>Support</span><i>'+esc(S.supportEmail)+'</i></div>':'')+'</div>'
   +'<p class="sm" style="margin:10px 6px 0;text-align:center">TaskFlow collects nothing about you.</p>';
}
$('#st').addEventListener('click',e=>{
  const b=e.target.closest('button[data-st]');if(!b)return;const k=b.dataset.st;buzz(6);
  if(k==='pin')pinFlow();
  else if(k==='wal'){closeAll();setTimeout(()=>setTab('wallet'),340)}
  else if(k==='hide'){S.hideAmt=!S.hideAmt;saveS();dver++;try{render()}catch(x){}drawSt()}
  else if(k==='bk'){S.autoBackup=S.autoBackup==='off'?'daily':'off';saveS();drawSt()}
  else if(k==='eb')ebMake();
  else if(k==='rs')$('#st-file').click();
  else if(k==='pv')openSheet('pv');
  else if(k==='lgp')lgOpen('p');else if(k==='lgt')lgOpen('t');
  else if(k==='del')wipeAsk();
});
$('#st-file').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(f)restore(f);e.target.value=''});

/* encrypted backups: AES-256-GCM, key from a passphrase (PBKDF2, 250,000 rounds) */
const EB={mode:'make',j:null};
function ebMake(){EB.mode='make';EB.j=null;openSheet('eb')}
function ebAsk(j){EB.mode='open';EB.j=j;openSheet('eb')}
function drawEb(){
  const mk=EB.mode==='make';
  $('#eb-t').textContent=mk?'Encrypted backup':'Open encrypted backup';
  $('#eb-s').textContent=mk?'Your data is locked with a passphrase you choose. If you forget it, nobody can open the file, including you.':'Enter the passphrase you chose when you made this backup.';
  $('#eb-r2').style.display=mk?'':'none';$('#eb-p').value='';$('#eb-p2').value='';$('#eb-e').textContent='';
  $('#eb-go').textContent=mk?'Save encrypted backup':'Unlock and restore';$('#eb-go').disabled=false;
}
async function ebKey(pw,salt,it,use){const k=await CR().importKey('raw',new TextEncoder().encode(pw),'PBKDF2',false,['deriveKey']);return CR().deriveKey({name:'PBKDF2',salt,iterations:it,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,use)}
async function ebSeal(text,pw){
  const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12)),it=250000,key=await ebKey(pw,salt,it,['encrypt']);
  const ct=await CR().encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(text));
  return JSON.stringify({app:'taskflow',enc:1,alg:'AES-256-GCM',kdf:'PBKDF2-SHA256',it,salt:B64(salt),iv:B64(iv),ct:B64(ct)});
}
async function ebDecrypt(j,pw){
  if(!j||!j.salt||!j.iv||!j.ct)throw new Error('bad file');
  const it=Math.min(1e6,Math.max(1e4,+j.it||250000)),key=await ebKey(pw,UB(j.salt),it,['decrypt']);
  return new TextDecoder().decode(await CR().decrypt({name:'AES-GCM',iv:UB(j.iv)},key,UB(j.ct)));
}
async function saveFile8(name,txt){
  const fs=FS();
  if(fs){try{await askFsPerm();await fs.writeFile({path:'TaskFlow/'+name,data:txt,directory:'DOCUMENTS',encoding:'utf8',recursive:true});return 'saved in Documents/TaskFlow'}catch(e){}}
  try{const f=new File([txt],name,{type:'application/json'});
    if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return 'shared'}
    const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;document.body.appendChild(a);a.click();a.remove();return 'downloaded'}catch(e){return ''}
}
$('#eb-go').addEventListener('click',async()=>{
  const p=$('#eb-p').value,er=$('#eb-e'),go=$('#eb-go');er.textContent='';
  if(!CR()){er.textContent='Encryption is not available here. Use the Android app.';return}
  if(EB.mode==='make'){
    if(p.length<8){er.textContent='Use at least 8 characters.';return}
    if(p!==$('#eb-p2').value){er.textContent='The two passphrases do not match.';return}
    go.disabled=true;go.textContent='Encrypting…';
    try{const txt=await ebSeal(backup(true),p),how=await saveFile8('taskflow-encrypted-backup-'+ymd(new Date())+'.json',txt);
      if(how){buzz('ok');closeTop();flash('Encrypted backup '+how)}else er.textContent='Could not save the file. Try again.'}
    catch(x){er.textContent='Something went wrong. Try again.'}
    go.disabled=false;go.textContent='Save encrypted backup';
  }else{
    if(!p){er.textContent='Enter the passphrase.';return}
    go.disabled=true;go.textContent='Unlocking…';
    try{const j=JSON.parse(await ebDecrypt(EB.j,p));if(!j||!Array.isArray(j.tasks))throw new Error('bad');buzz('ok');closeTop();setTimeout(()=>restoreObj(j),380)}
    catch(x){er.textContent='Wrong passphrase, or the file is damaged.'}
    go.disabled=false;go.textContent='Unlock and restore';
  }
});
function restoreObj(j){
  try{if(!j||!Array.isArray(j.tasks))throw new Error('bad');
    if(confirm('Replace your current tasks, money and settings with this backup ('+j.tasks.length+' tasks)?'))applyBackup(j)}
  catch(_){alert('That file is not a TaskFlow backup.')}
}
async function restore(f){
  let j;try{j=JSON.parse(await f.text())}catch(_){alert('That file is not a TaskFlow backup.');return}
  if(j&&j.enc){if(!CR()){alert('Encrypted backups can only be opened in the Android app or a secure browser page.');return}ebAsk(j);return}
  restoreObj(j);
}

/* delete everything, for real */
async function delBackups8(){
  const fs=FS();if(!fs)return;
  try{await askFsPerm();const r=await fs.readdir({path:'TaskFlow',directory:'DOCUMENTS'});
    const names=(r.files||[]).map(f=>f.name||f).filter(n=>/^taskflow-(encrypted-)?backup-.*\.json$/.test(n));
    for(const n of names)await fs.deleteFile({path:'TaskFlow/'+n,directory:'DOCUMENTS'}).catch(()=>{})}catch(e){}
}
const idbDel8=n=>new Promise(ok=>{try{const q=indexedDB.deleteDatabase(n);q.onsuccess=q.onerror=q.onblocked=()=>ok();setTimeout(ok,1500)}catch(e){ok()}});
async function wipeAll(reload,keepBackup){
  try{if(keepBackup===false)await delBackups8();else if(FS())await autoBackup(true)}catch(e){}
  try{if(typeof WDB!=='undefined'&&WDB.db&&WDB.db.close)WDB.db.close()}catch(e){}
  try{if(RIDB.db)RIDB.db.then(d=>d.close()).catch(()=>{})}catch(e){}
  try{Object.keys(localStorage).filter(k=>/^(taskflow\.|tf_)/.test(k)).forEach(k=>localStorage.removeItem(k))}catch(e){}
  try{Storage.prototype.setItem=function(){}}catch(e){}
  await Promise.all(['tf_wallet','tf_remember'].map(idbDel8));
  if(reload!==false)location.reload();
}
async function wipeAsk(){
  if(!confirm('Delete ALL your tasks, money, notes, Wallet cards, Remember messages, profile and settings from this phone? This cannot be undone.'))return;
  const v=prompt('Type DELETE to confirm');if(!v||v.trim().toUpperCase()!=='DELETE'){flash('Nothing was deleted');return}
  let keep=true;if(FS())keep=confirm('Keep one last backup file in Documents/TaskFlow?\n\nOK = keep a backup so you can restore later.\nCancel = also delete every backup file on this phone.');
  flash('Deleting…');await wipeAll(true,keep);
}

/* wiring */
Object.assign(SHEETS,{st:'#st',lg:'#lg',lgok:'#lgok',eb:'#eb'});
{const _ss=showSheets;showSheets=function(){const r=_ss.apply(this,arguments);const t=stack[stack.length-1];
  if(t==='st')drawSt();else if(t==='lg')drawLg();else if(t==='eb')drawEb();return r}}
const lgIv=setInterval(legalGate,2500);setTimeout(legalGate,1500);

dver++;try{render();if(tab==='home')renderHome();nxRefresh()}catch(e){console.error(e)}

