/* ===== stats views, backup status, goal finish dates ===== */
let ST={v:'w',sel:''};
function stBars(){
  const now=new Date(),L=loadLog(),count=f=>L.filter(x=>f(x.d)).length;
  if(ST.v==='y')return Array.from({length:12},(_,i)=>{const d=new Date(now.getFullYear(),now.getMonth()-11+i,1),k=ymd(d).slice(0,7);return{k,l:d.toLocaleDateString('en-IN',{month:'narrow'}),n:count(x=>x.slice(0,7)===k)}});
  const len=ST.v==='w'?7:30;
  return Array.from({length:len},(_,i)=>{const d=addDays(now,i-len+1),k=ymd(d);return{k,l:ST.v==='w'?d.toLocaleDateString('en-IN',{weekday:'narrow'}):(i%5===4?String(d.getDate()):''),n:count(x=>x===k)}});
}
function stInsight(){
  const L=loadLog();if(L.length<5)return'Finish a few more tasks and your patterns will show here.';
  const days=[0,0,0,0,0,0,0];L.forEach(x=>days[new Date(x.d+'T00:00:00').getDay()]++);
  const best=days.indexOf(Math.max(...days));
  return`You finish the most tasks on ${['Sundays','Mondays','Tuesdays','Wednesdays','Thursdays','Fridays','Saturdays'][best]}.`;
}
function stHTML(){
  const B=stBars(),mx=Math.max(1,...B.map(x=>x.n)),total=sum(B,x=>x.n),goal=+S.weekGoal||20,done=weekStats(mondayOf(new Date())).done;
  let detail='Tap a bar to see that day';
  const s=B.find(x=>x.k===ST.sel);
  if(s){
    const ids=loadLog().filter(x=>x.d.startsWith(s.k)).map(x=>x.id),names=[...new Set(ids)].map(id=>(tasks.find(t=>t.id===id)||{}).title).filter(Boolean).slice(0,5);
    const spent=sum(M.tx.filter(t=>t.date.startsWith(s.k)&&t.kind!=='inc'&&!t.mv),t=>+t.amt)+sum(cashLog().filter(e=>e.date.startsWith(s.k)&&e.amt<0&&!e.mv),e=>-e.amt);
    const when=new Date((s.k.length===7?s.k+'-01':s.k)+'T00:00:00').toLocaleDateString('en-IN',s.k.length===7?{month:'long'}:{day:'numeric',month:'short'});
    detail=`<b>${when}: ${s.n} done · ${inr(spent)} spent</b>${names.map(n=>`<br>✓ ${esc(n)}`).join('')}`;
  }
  return`<div class="pc st-in"><b>${stInsight()}</b></div>
<div class="pc"><div class="seg st-seg">${[['w','Week'],['m','Month'],['y','Year']].map(x=>`<button data-st="v|${x[0]}" class="${ST.v===x[0]?'on':''}">${x[1]}</button>`).join('')}</div>
<div class="pch"><b>Tasks done</b><span>${total}</span></div>
<div class="st-bars">${B.map(x=>`<button data-st="d|${x.k}" class="${x.k===ST.sel?'on':''}" aria-label="${x.k}: ${x.n} done"><i style="height:${18+Math.round(x.n/mx*82)}%">${'<u></u>'.repeat(Math.min(x.n,ST.v==='w'?14:8))}</i><small>${x.l}</small></button>`).join('')}</div>
<p class="st-det">${detail}</p></div>
<button class="pc st-goal" data-st="goal"><span class="pch"><b>Weekly goal</b><span>${done} / ${goal}${done>=goal?' ✓':''}</span></span><span class="pgb"><i style="width:${Math.min(100,done/goal*100)}%"></i></span></button>`;
}
$('#progress').addEventListener('click',async e=>{
  const el=e.target.closest('[data-st]');if(!el)return;const[a,v]=el.dataset.st.split('|');
  if(a==='v'){ST={v,sel:''}}else if(a==='d')ST.sel=v;
  else{const n=parseInt(await tfPrompt('How many tasks do you want to finish each week?',String(+S.weekGoal||20)),10);if(!(n>0))return;S.weekGoal=n;saveS()}
  const y=window.scrollY;renderProgress();window.scrollTo(0,y);
});
function bkStatusHTML(){
  return`<div class="bk-st"><span><b>Backup</b><small>${S.lastBackup?'Last saved '+agoTxt(S.lastBackup):'Never backed up'}</small></span><button data-bkst="1">Back up now</button></div>`;
}
$('#settings').addEventListener('click',async e=>{
  const b=e.target.closest('[data-bkst]');if(!b)return;b.disabled=true;b.textContent='Backing up…';
  const ok=await doBackupNow();flash(ok?'Backup saved ✓':'Could not back up: '+(S.lastBackupErr||'try again'));renderSettings();
});
/* finish date from the pace since tracking began */
function smEta(g){
  const sv=+g.saved||0;if(!g.t0){g.t0=ymd(new Date());g.s0=sv;saveM();return''}
  const days=Math.round((new Date(ymd(new Date())+'T00:00:00')-new Date(g.t0+'T00:00:00'))/864e5),gain=sv-(+g.s0||0),left=g.target-sv;
  if(days<7||gain<=0||left<=0)return'';
  const d=addDays(new Date(),Math.ceil(left/(gain/days)));
  return d.getFullYear()>new Date().getFullYear()+10?'':' · at this pace '+d.toLocaleDateString('en-IN',{month:'short',year:'numeric'});
}
