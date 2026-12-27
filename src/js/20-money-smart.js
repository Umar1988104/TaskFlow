
/* ===== Money: clear overview, grouped plan, smart folders, merge ===== */
const msNorm=s=>String(s||'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const MS_WORDS={travel:'auto cab uber ola rapido metro bus train petrol diesel fuel flight ticket',food:'chai coffee lunch dinner breakfast nashta khana zomato swiggy pizza burger momos snacks canteen mess',shopping:'amazon flipkart myntra clothes shoes shirt jeans',study:'book books fees stationery print xerox course exam',bills:'recharge wifi rent electricity bijli internet'};
function msGuess(text){
  const t=' '+msNorm(text)+' ',has=n=>n&&t.includes(' '+n+' ');
  const names=M.buckets.map(b=>[msNorm(b.name),b.id]).concat(Object.entries(M.alias||{}).filter(([,id])=>M.buckets.some(b=>b.id===id))).sort((a,b)=>b[0].length-a[0].length);
  const hit=names.find(([n])=>has(n));if(hit)return hit[1];
  for(const k in MS_WORDS)if(MS_WORDS[k].split(' ').some(has)){const b=M.buckets.find(x=>msNorm(x.name).split(' ').includes(k));if(b)return b.id}
  return '';
}
{
  const _p=parseExp;
  parseExp=function(s){const r=_p.apply(this,arguments),g=msGuess(s);if(g)r.b=g;return r};
}
/* change M and allow one-tap Undo */
function msChange(msg,fn){
  const before=JSON.stringify(M);fn();saveM();renderMoney();
  flash(msg,'Undo',()=>{const o=JSON.parse(before);Object.keys(M).forEach(k=>delete M[k]);Object.assign(M,o);
    if(msChange.no){(M.autoNo=M.autoNo||[]).push(msChange.no);msChange.no=''}saveM();renderMoney()});
}
function msAuto(){
  const g={};
  M.tx.forEach(t=>{if(t.kind==='inc'||t.mv||t.lr||t.b)return;const n=msNorm(t.desc);if(n.length<3||n==='expense'||(M.autoNo||[]).includes(n))return;if((M.months[mkey(t.date)]||{}).locked)return;(g[n]=g[n]||[]).push(t)});
  const n=Object.keys(g).find(k=>g[k].length>=3);if(!n)return false;
  const old=M.buckets.find(b=>msNorm(b.name)===n),name=n[0].toUpperCase()+n.slice(1);
  msChange.no=n;
  msChange((old?'Moved ':'Made folder “'+name+'” with ')+g[n].length+' expenses',()=>{
    const acc=g[n].map(t=>t.acc).find(Boolean)||'';
    const b=old||{id:uid(),name,type:'spend',color:MCOL[M.buckets.length%MCOL.length],acc,locked:false,from:'',to:'',rule:''};
    if(!old)M.buckets.push(b);
    /* give the folder the money already spent, so balances do not change */
    g[n].forEach(t=>{t.b=b.id;allocAdj(b.id,mkey(t.date),t.amt)});
  });
  return true;
}
function msMerge(from,to){
  const A=bkOf(from),B=bkOf(to);if(!A||!B||from===to)return;
  msChange(A.name+' merged into '+B.name,()=>{
    const walk=o=>{if(!o||typeof o!=='object')return;for(const k in o){if((k==='b'||k==='ib')&&o[k]===from)o[k]=to;else walk(o[k])}};
    walk(M);
    Object.values(M.months).forEach(m=>{if(m.alloc&&from in m.alloc){m.alloc[to]=(+m.alloc[to]||0)+(+m.alloc[from]||0);delete m.alloc[from]}});
    if(M.plans&&M.plans[from]){M.plans[to]=(M.plans[to]||[]).concat(M.plans[from]);delete M.plans[from]}
    M.alias=M.alias||{};for(const k in M.alias)if(M.alias[k]===from)M.alias[k]=to;M.alias[msNorm(A.name)]=to;
    M.buckets=M.buckets.filter(b=>b.id!==from);if(M.xb)M.xb=M.xb.filter(b=>b.id!==from);
  });
}
function msSimilar(){
  const L=M.buckets.filter(b=>!b.sys);
  for(const a of L)for(const b of L){
    const x=msNorm(a.name),y=msNorm(b.name);
    if(a!==b&&(' '+y+' ').includes(' '+x+' ')&&!(M.nomerge||[]).includes(a.id+b.id))return[b,a];  /* [longer, shorter] */
  }
}
const msRow=(attr,color,icon,title,sub,amt,neg)=>`<button class="ms-row" ${attr}><i class="wv-ic" style="--c:${color}">${ic(icon)}</i><span><b>${esc(title)}</b><small>${esc(sub)}</small></span><strong class="${neg?'neg':''}">${amt}</strong></button>`;
const msLoans=()=>(M.loans||[]).map(l=>{const u=loanDue(l);return msRow(`data-ma="lf" data-lid="${l.id}"`,'#C77700','bank',l.name,u?'Next payment '+fmd(ymd(u.date)):'All paid',inr(loanLeft(l)))}).join('');
const msHead=(t,btn)=>`<div class="wv-h"><h3>${t}</h3>${btn||''}</div>`;
function msOverview(el,c){
  const cash=cashBal(),total=c.remaining+cash,now=mSel===mkey(),end=mrange(mSel)[1];
  const days=Math.max(1,Math.round((wvD(end)-wvD(ymd(new Date())))/864e5)+1),safe=Math.max(0,sum(c.bs.filter(x=>x.bk.type!=='save'),x=>x.rem))/days;
  const inAcc=sum(c.accs,a=>a.bal),other=c.remaining-inAcc;
  const top=c.bs.filter(x=>x.sp>0).sort((a,b)=>b.sp-a.sp).slice(0,3);
  const box=document.createElement('div');box.className='wv ms-o';box.dataset.mp='o';
  box.innerHTML=`<div class="ms-hero"><small>Money left (cash + online)</small><b class="${total<0?'neg':''}">${inr(total)}</b>${now?`<p>Safe to spend today <strong>${inr(Math.round(safe))}</strong></p>`:''}</div>
<div class="ms-act"><button class="wv-pri" data-msx>+ Expense</button><button data-ma="income">+ Income</button><button data-ma="xf">Move cash</button></div>
${msHead('Where your money is','<button data-ma="budget">Edit</button>')}<div class="ms-list">${msRow('data-ma="ck"','#0E9F78','cash','Cash','In hand',inr(cash),cash<0)}${c.accs.map(a=>msRow('data-ma="budget"',a.ac.color||'#3DA5FF','bank',a.ac.name,'Account',inr(a.bal),a.bal<0)).join('')}${Math.abs(other)>=1?msRow('data-ma="budget"','#8C8F9C','wallet','Not in any account','Assign it to a folder',inr(other),other<0):''}</div>
${(M.loans||[]).length?msHead('Loans to repay','<button data-ma="loan">Manage</button>')+`<div class="ms-list">${msLoans()}</div>`:''}
${top.length?msHead('Spending most on')+`<div class="ms-list">${top.map(x=>msRow(`data-bk="${x.bk.id}"`,x.bk.color||'#F2336F','wallet',x.bk.name,inr(x.al)+' budget',inr(x.sp))).join('')}</div>`:''}`;
  el.appendChild(box);
}
function msPlan(el,c){
  const p=el.querySelector(':scope>.wv-p');if(!p)return;
  p.querySelectorAll('.wv-env,.wv-tools,.wv-more').forEach(x=>x.remove());
  const hs=[...p.querySelectorAll('.wv-h')],fh=hs.find(h=>h.textContent.startsWith('Folders')),gh=hs.find(h=>h.textContent.startsWith('Goals'));
  hs.filter(h=>h.textContent.startsWith('Tools')).forEach(h=>h.remove());
  const card=x=>{const col=x.bk.color||'#F2336F',over=x.sp>x.al;return `<button data-bk="${x.bk.id}"><span><i style="--c:${col}"></i>${esc(x.bk.name)}</span><b class="${x.rem<0?'neg':''}">${inr(x.rem)}</b><u><i style="width:${x.al>0?Math.min(100,x.sp/x.al*100):x.sp?100:0}%;--c:${over?'var(--red)':col}"></i></u><small>left · ${inr(x.sp)} of ${inr(x.al)} used</small></button>`};
  const ids=c.accs.map(a=>a.ac.id),bySpend=(a,b)=>b.sp-a.sp;
  const groups=c.accs.map(a=>[a.ac.name,a.bal,c.bs.filter(x=>x.bk.acc===a.ac.id)]).concat([['No account',null,c.bs.filter(x=>!ids.includes(x.bk.acc))]]);
  const sim=msSimilar(),opts=M.buckets.map(b=>`<option value="${b.id}">${esc(b.name)}</option>`).join('');
  const html=`${sim?`<div class="ms-ask"><b>“${esc(sim[0].name)}” and “${esc(sim[1].name)}” look alike</b><div><button class="wv-pri" data-msm="${sim[0].id}|${sim[1].id}">Merge</button><button data-msk="${sim[1].id}${sim[0].id}">Keep separate</button></div></div>`:''}
<div class="ms-merge" hidden><label>Move everything from<select data-msf>${opts}</select></label><label>into<select data-mst>${opts}</select></label><button class="wv-pri" data-msgo>Merge folders</button></div>
${groups.filter(g=>g[2].length).map(g=>`<div class="ms-g"><span>${esc(g[0])}</span><span>${g[1]===null?'':inr(g[1])+' left'}</span></div><div class="wv-env">${g[2].sort(bySpend).map(card).join('')}</div>`).join('')||'<p class="wv-none">No folders yet. Tap + New.</p>'}`;
  if(fh){fh.insertAdjacentHTML('beforeend',M.buckets.length>1?'<button data-mso>Merge</button>':'');fh.insertAdjacentHTML('afterend',html)}
  if(gh)gh.insertAdjacentHTML('beforebegin',msHead('Loans','<button data-ma="loan">+ New</button>')+`<div class="ms-list">${msLoans()||'<p class="wv-none">No loans.</p>'}</div>`);
  const T=[['income','plus','Add income'],['move','swap','Move between folders'],['xf','cash','Cash and account'],['rn','scale','Match bank balance'],['budget','wallet','Accounts and budget'],['recur','clock','Recurring'],['subs','repeat','Subscriptions'],['wish','bag','Planned purchases'],['udhar','split','Udhar'],['cal','cal','Calendar'],['report','chart','Reports'],['all','search','Search expenses']];
  p.insertAdjacentHTML('beforeend',msHead('Tools')+`<div class="wv-tools">${T.map(t=>`<button data-ma="${t[0]}">${ic(t[1])}<span>${t[2]}</span></button>`).join('')}${(M.trash||[]).length?`<button data-trash="1">${ic('trash')}<span>Trash</span></button>`:''}</div>`);
}
/* cash spending also belongs in the timeline */
function msCashRows(el){
  const list=el.querySelector('.wv-a .wv-list');if(!list||WV.f)return;
  const[a,b]=mrange(mSel),L=cashLog().filter(e=>e.amt<0&&!e.mv&&e.date>=a&&e.date<=b);if(!L.length)return;
  L.sort((x,y)=>y.date.localeCompare(x.date));
  list.insertAdjacentHTML('beforeend','<div class="ms-g"><span>Paid in cash</span></div>'+L.map(e=>msRow('data-ma="ck"','#0E9F78','cash',e.desc||'Cash expense',fmd(e.date),'−'+inr(-e.amt))).join(''));
  const n=list.querySelector('.wv-none');if(n)n.remove();
}
{
  const _r=renderMoney;
  renderMoney=function(){
    const r=_r.apply(this,arguments);
    try{
      const el=$('#money');if(!el||el.hidden||!M.months[mSel])return r;
      if(msAuto())return r;
      const c=mCalc(mSel);msOverview(el,c);msPlan(el,c);msCashRows(el);
    }catch(e){console.error(e)}
    return r;
  };
}
$('#money').addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset,el=$('#money');
  if(d.msx!==undefined)openExp('');
  else if(d.mso!==undefined){const m=el.querySelector('.ms-merge');m.hidden=!m.hidden;if(!m.hidden)m.querySelector('[data-mst]').selectedIndex=1}
  else if(d.msk){(M.nomerge=M.nomerge||[]).push(d.msk);saveM();renderMoney()}
  else if(d.msm||d.msgo!==undefined){
    const[f,t]=d.msm?d.msm.split('|'):[el.querySelector('[data-msf]').value,el.querySelector('[data-mst]').value];
    if(f===t){flash('Pick two different folders');return}
    const A=bkOf(f),B=bkOf(t);
    if(await tfConfirm('Merge “'+A.name+'” into “'+B.name+'”? Spending and budgets are added together.'+(A.acc!==B.acc?' Its money moves to '+((accOf(B.acc)||{}).name||'no account')+'.':'')))msMerge(f,t);
  }
});
