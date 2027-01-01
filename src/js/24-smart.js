/* ===== smart money: free to use, one next step, add again ===== */
function smData(c){
  const k=mkey(),end=mrange(k)[1],today=ymd(new Date()),bills=[];
  (M.subs||[]).forEach(x=>{if(x.next&&x.next<=end)bills.push({n:x.name,a:+x.amt||0,d:subDays(x),go:'subs'})});
  (M.loans||[]).forEach(l=>{const u=loanDue(l);if(u&&ymd(new Date(u.date))<=end)bills.push({n:l.name,a:+l.emi||0,d:loanDays(u.date),go:'loan'})});
  const dom=new Date().getDate();
  (M.recur||[]).forEach(r=>{if(r.kind!=='inc'&&+r.day>dom&&end.slice(0,7)===today.slice(0,7)&&+r.day<=+end.slice(8))bills.push({n:r.desc,a:+r.amt||0,d:+r.day-dom,go:'recur'})});
  const due=sum(bills,b=>b.a),goals=M.goalsOut?0:sum((M.goals||[]).filter(g=>(+g.saved||0)<g.target),g=>+g.saved||0);
  const saved=sum(c.bs.filter(x=>x.bk.type==='save'),x=>Math.max(0,x.rem)),free=c.remaining+cashBal()-due-goals-saved;
  const days=Math.max(1,Math.round((wvD(end)-wvD(today))/864e5)+1);
  return{bills,due,goals,saved,free,day:Math.max(0,Math.floor(free/days))};
}
/* only the most urgent step is shown */
function smNext(c,r){
  if(c.mo&&c.mo.locked)return null;
  const over=c.bs.filter(x=>x.bk.type!=='save'&&x.rem<=-1).sort((a,b)=>a.rem-b.rem)[0];
  if(over){
    const need=Math.ceil(-over.rem),from=c.bs.filter(x=>x.bk.type!=='save'&&x.bk.acc===over.bk.acc&&x.rem>=need).sort((a,b)=>b.rem-a.rem)[0];
    if(from)return{text:`${over.bk.name} is ${inr(need)} over. Cover it from ${from.bk.name}?`,label:'Cover '+inr(need),act:`cover|${from.bk.id}|${over.bk.id}|${need}`};
  }
  const b=r.bills.filter(x=>x.d<=3).sort((a,b)=>a.d-b.d)[0];
  if(b)return{text:`${b.n}: ${inr(b.a)} ${b.d<0?'is overdue':b.d===0?'is due today':'is due in '+b.d+(b.d===1?' day':' days')}.`,label:'Open',act:'open|'+b.go};
  const un=c.income-sum(c.bs,x=>x.al);
  if(un>=1&&c.bs.length)return{text:`${inr(un)} is not in any folder yet.`,label:'Assign it',act:'plan'};
  return null;
}
function smHTML(c){
  const r=smData(c),n=smNext(c,r),line=(a,v,cls)=>`<p class="${cls||''}"><span>${a}</span><b>${v}</b></p>`;
  return`${n?`<div class="sm-next"><small>One thing to do</small><b>${esc(n.text)}</b><button class="wv-pri" data-sm="${n.act}">${n.label}</button></div>`:''}
<div class="sm-free">${line('Money left',inr(c.remaining+cashBal()))}${r.due?line('Bills still due','− '+inr(r.due)):''}${r.saved?line('Savings folders','− '+inr(r.saved)):''}${sum(M.goals||[],g=>+g.saved||0)?`<button data-sm="goals"><span>Goal money ${M.goalsOut?'(kept elsewhere)':'(tap if kept elsewhere)'}</span><b>${M.goalsOut?inr(0):'− '+inr(r.goals)}</b></button>`:''}${line('Free to use',inr(r.free),'sm-t')}${line('Each day',inr(r.day))}</div>`;
}
/* your usual expenses, one tap to fill in */
function smAgain(){
  const m=new Map();M.tx.filter(t=>t.kind==='exp'&&!t.mv&&t.desc&&!t.sid&&!t.lid).forEach(t=>{const key=t.desc.trim().toLowerCase()+'|'+t.amt,x=m.get(key)||{n:0,t};x.n++;x.t=t;m.set(key,x)});
  const L=[...m.values()].filter(x=>x.n>1).sort((a,b)=>b.n-a.n).slice(0,3);
  return L.length?`<div class="sm-again" data-noswipe><small>Add again</small>${L.map(x=>`<button data-sm="again|${x.t.id}">${esc(x.t.desc)} · ${inr(x.t.amt)}</button>`).join('')}</div>`:'';
}
$('#money').addEventListener('click',e=>{
  const el=e.target.closest('[data-sm]');if(!el)return;const[a,x,y,v]=el.dataset.sm.split('|');
  if(a==='cover'){const k=mkey(),move=s=>{allocAdj(x,k,-v*s);allocAdj(y,k,v*s);saveM();renderMoney()};move(1);flash('Covered','Undo',()=>move(-1))}
  else if(a==='open')openSheetFor(x);
  else if(a==='plan'){M8.pg='p';renderMoney()}
  else if(a==='goals'){M.goalsOut=!M.goalsOut;saveM();renderMoney()}
  else if(a==='same'){const k=mSel,c=mCalc(k),pm=M.months[prevKey(k)];if(!pm||!pm.alloc)return;let un=c.income-sum(c.bs,z=>z.al);const done=[];c.bs.forEach(z=>{const n=Math.min(un,+pm.alloc[z.bk.id]||0);if(!z.al&&n>0){allocAdj(z.bk.id,k,n);done.push([z.bk.id,n]);un-=n}});
    if(!done.length){flash('Nothing to copy');return}saveM();renderMoney();flash('Assigned like last month','Undo',()=>{done.forEach(d=>allocAdj(d[0],k,-d[1]));saveM();renderMoney()})}
  else if(a==='again'){const t=M.tx.find(z=>z.id===x);if(!t)return;openExp('');X.b=t.b||'';X.acc=t.acc||'';$('#mx-amt').value=X.amt=t.amt;$('#mx-desc').value=X.desc=t.desc;drawExp()}
});
/* reuse the buttons the app already has for these panels */
function openSheetFor(ma){const b=document.querySelector(`#money [data-ma="${ma==='recur'?'recur':ma}"]`);if(b)b.click();else{M8.pg='p';renderMoney()}}
