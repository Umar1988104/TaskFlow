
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
  const cash=cashAt(mSel),total=c.remaining+cash,now=mSel===mkey(),end=mrange(mSel)[1];
  const days=Math.max(1,Math.round((wvD(end)-wvD(ymd(new Date())))/864e5)+1),safe=Math.max(0,sum(c.bs.filter(x=>x.bk.type!=='save'),x=>x.rem)+cash)/days;
  const warn=mqForecast(c).map(w=>`<button class="mq-warn" data-bk="${w.x.bk.id}">${esc(w.text)}</button>`).join('');
  const box=document.createElement('div');box.className='wv ms-o';box.dataset.mp='o';
  box.innerHTML=`<div class="ms-hero safe"><small>${now?'Safe to spend today':'Money left'}</small><b>${inr(Math.round(now?safe:total))}</b><p>Money left <strong class="${total<0?'neg':''}">${inr(total)}</strong> · online ${inr(c.remaining)} + cash ${inr(cash)}</p></div>
<div class="mq"><input enterkeyhint="done" autocomplete="off" placeholder="Quick add: chai 20 cash" aria-label="Quick add expense"><button aria-label="Add">+</button></div>${warn}${loanBanner()}${subBanner()}
<div class="ms-act"><button class="wv-pri" data-msx>+ Expense</button><button data-ma="income">+ Income</button><button data-ma="xf">Move cash</button></div>
${msHead('Where your money is','<button data-ma="budget">Edit</button>')}<div class="ms-cards"><button data-ma="ck"><small>Cash in hand</small><b>${inr(cash)}</b></button>${c.accs.map(a=>`<button data-ma="budget"><small>${esc(a.ac.name)}</small><b>${inr(a.bal)}</b></button>`).join('')}${Math.abs(c.remaining-sum(c.accs,a=>a.bal))>=1?`<button data-ma="budget"><small>Not in any folder</small><b>${inr(c.remaining-sum(c.accs,a=>a.bal))}</b></button>`:''}</div>
${c.bs.some(x=>x.sp>0)?msHead('Spending most on')+`<div class="ms-list">${c.bs.filter(x=>x.sp>0).sort((a,b)=>b.sp-a.sp).slice(0,3).map(x=>msRow(`data-bk="${x.bk.id}"`,x.bk.color||'#F2336F','wallet',x.bk.name,inr(x.al)+' budget',inr(x.sp))).join('')}</div>`:''}`;
  el.appendChild(box);
  EM.odo(box.querySelector('.ms-hero>b'),'safe');
  if(now)emChart(box.querySelector('.ms-hero'),EM._odoReplay&&!EM.reduce());
  const i=box.querySelector('.mq input'),go=async()=>{if(await mqAdd(i.value.trim()))i.value=''};
  i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();i.blur();go()}});
  box.querySelector('.mq button').addEventListener('click',e=>{e.stopPropagation();go()});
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
