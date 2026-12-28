
/* ===== Money in the final Ember design: wave hero, rings, three pages ===== */
const ehSvg=(p,size,inner,col)=>{const r=size/2-7,C=2*Math.PI*r,v=Math.max(0,Math.min(100,p));
  return `<span class="mv-orb" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle class="t" cx="${size/2}" cy="${size/2}" r="${r}"/>${v?`<circle class="v" cx="${size/2}" cy="${size/2}" r="${r}" style="stroke:${col||'url(#mvg)'}" stroke-dasharray="${(C*v/100).toFixed(1)} ${C.toFixed(1)}"/>`:''}</svg><span>${inner}</span></span>`};
const ehHead=(t,btn)=>`<div class="mv-h"><h3>${t}</h3><span>${btn||''}</span></div>`;
const ehHero=(tab,inner)=>`<div class="mv-hero"><div class="mv-bar"><b>Money</b><button data-ehm="prev" aria-label="Previous month">‹</button><small>${mname(mSel)}</small><button data-ehm="next" aria-label="Next month">›</button><button data-eheye aria-label="Hide or show amounts">${$('#meye').innerHTML}</button><button data-ma="all" aria-label="Search">${ic('search')}</button></div>
<div class="mv-tabs">${[['o','Overview'],['a','Activity'],['p','Plan']].map(t=>`<button data-mvt="${t[0]}" class="${t[0]===tab?'on':''}">${t[1]}</button>`).join('')}</div>${inner}
<svg class="mv-wave" viewBox="0 0 390 56" preserveAspectRatio="none" aria-hidden="true"><path class="b" d="M0 24C60 60 130 0 200 22S320 58 390 10V56H0Z"/><path class="f" d="M0 40C60 64 130 14 200 34S320 68 390 24V56H0Z"/></svg></div>`;

function ehOverview(c){
  const cash=cashBal(),total=c.remaining+cash,now=mSel===mkey(),end=mrange(mSel)[1];
  const days=Math.max(1,Math.round((wvD(end)-wvD(ymd(new Date())))/864e5)+1),safe=Math.max(0,sum(c.bs.filter(x=>x.bk.type!=='save'),x=>x.rem))/days;
  const other=c.remaining-sum(c.accs,a=>a.bal),base=Math.max(1,total);
  const orbs=[['Cash',cash,'data-ma="ck"']].concat(c.accs.map(a=>[a.ac.name,a.bal,'data-ma="budget"']));
  if(Math.abs(other)>=1)orbs.push(['Not in account',other,'data-ma="budget"']);
  const warn=mqForecast(c).map(w=>`<button class="mv-warn" data-eb="${w.x.bk.id}">${esc(w.text)}</button>`).join('');
  return ehHero('o',`<div class="mv-mid"><small>Money left · cash + online</small><b class="mv-num">${inr(total)}</b>${now?`<span class="mv-pill">Safe to spend today <strong>${inr(Math.round(safe))}</strong></span>`:''}</div>`)+
  `<div class="mv-body">${ehHead('Where your money is','<button data-ma="xf">Move money</button>')}<div class="mv-orbs" data-noswipe>${orbs.map(o=>`<button ${o[2]}>${ehSvg(o[1]*100/base,104,`<small>${esc(o[0])}</small><b class="${o[1]<0?'neg':''}">${inr(o[1])}</b>`)}</button>`).join('')}</div>
<form class="mv-quick"><input enterkeyhint="done" autocomplete="off" placeholder="Type “chai 20 cash”" aria-label="Quick add expense"><button aria-label="Add">${ic('plus')}</button></form>
<div class="mv-two"><button data-msx>+ Expense</button><button data-ma="income">+ Income</button></div>${warn}
${(M.loans||[]).length?ehHead('Loans to repay','<button data-ma="loan">Manage</button>')+msLoans():''}</div>`;
}
function ehActivity(c){
  const[a,b]=mrange(mSel),today=ymd(new Date()),yest=ymd(addDays(new Date(),-1)),out=t=>t.kind!=='inc'&&!t.mv;
  const cashOut=cashLog().filter(e=>e.amt<0&&!e.mv&&e.date>=a&&e.date<=b);
  const last=today<b?today:b,days=[];for(let d=wvD(a);ymd(d)<=last;d.setDate(d.getDate()+1))days.push(ymd(d));
  const tot=days.map(d=>sum(c.tx.filter(t=>t.date===d&&out(t)),t=>t.amt)),mx=Math.max(1,...tot);
  const pt=tot.map((v,i)=>[days.length>1?i*358/(days.length-1):358,72-v*60/mx]);
  const path=pt.length?pt.reduce((s,p,i)=>{if(!i)return`M${p[0]} ${p[1]}`;const q=pt[i-1],m=(p[0]+q[0])/2;return s+`C${m} ${q[1]} ${m} ${p[1]} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`},''):'';
  const prev=mCalc(prevKey(mSel)).spent,diff=prev>0?Math.round((c.spent-prev)*100/prev):null;
  const cats=c.bs.filter(x=>x.sp>0).sort((x,y)=>y.sp-x.sp);
  if(WV.f&&!c.bs.some(x=>x.bk.id===WV.f))WV.f='';
  const list=c.tx.filter(t=>!WV.f||t.b===WV.f).concat(WV.f?[]:cashOut.map(e=>({...e,cashRow:true}))).sort((x,y)=>y.date.localeCompare(x.date));
  let h='',day='';
  list.forEach(t=>{
    if(t.date!==day){
      day=t.date;const spent=sum(list.filter(x=>x.date===day&&!x.mv&&x.kind!=='inc'),x=>Math.abs(x.amt));
      h+=ehHead(day===today?'Today':day===yest?'Yesterday':fmd(day),`<em>${inr(spent)}</em>`);
    }
    const bk=t.b&&bkOf(t.b),inc=t.kind==='inc',ac=accOf(t.acc||(bk&&bk.acc));
    const sub=t.cashRow?'Paid in cash':[inc?'Money received':bk?bk.name:t.mv?'Moved':'No folder',ac&&ac.name].filter(Boolean).join(', ');
    const body=`<i class="${inc?'in':''}">${ic(t.cashRow||inc?'cash':'wallet')}</i><span><b>${esc(t.desc||(inc?'Income':'Expense'))}</b><small>${esc(sub)}</small></span><strong class="${inc?'in':''}">${inc?'+':''}${inr(Math.abs(t.amt))}</strong>`;
    h+=t.cashRow?`<button class="mv-tx" data-ma="ck">${body}</button>`:t.mv||t.lr?`<div class="mv-tx">${body}</div>`
      :`<div class="mv-sw" data-noswipe><button class="mv-tx" data-tx="${t.id}">${body}</button><button class="ed" data-wved="${t.id}">Edit</button><button class="del" data-wvdel="${t.id}">Delete</button></div>`;
  });
  return ehHero('a',`<div class="mv-left"><small>Spent in ${mname(mSel)}</small><b class="mv-num s">${inr(c.spent)}</b>${diff===null?'':`<span class="mv-chip">${Math.abs(diff)}% ${diff>0?'more':'less'}</span>`}</div>
<svg class="mv-line" viewBox="-8 0 374 84" preserveAspectRatio="none" role="img" aria-label="Spending day by day"><path d="${path}"/></svg><div class="mv-ax"><span>${fmd(a)}</span><span>${mSel===mkey()?'Today '+inr(tot[tot.length-1]||0):fmd(b)}</span></div>`)+
  `<div class="mv-body">${cats.length?`<div class="mv-cats" data-noswipe>${cats.map(x=>`<button data-wvf="${WV.f===x.bk.id?'':x.bk.id}" class="${WV.f===x.bk.id?'on':''}"><small>${esc(x.bk.name)}</small><b>${inr(x.sp)}</b></button>`).join('')}</div>`:''}${h||'<p class="wv-none">Nothing here yet. Tap + to add an expense.</p>'}</div>`;
}
function ehPlan(c){
  const un=c.unassigned,base=Math.max(1,c.income,c.alloc),C=2*Math.PI*48;let off=0;
  const arcs=c.bs.filter(x=>x.al>0).map((x,i)=>{const l=x.al*C/base,s=`<circle cx="60" cy="60" r="48" style="opacity:${Math.max(.4,1-i*.18)}" stroke-dasharray="${Math.max(1,l-4).toFixed(1)} ${C.toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}"/>`;off+=l;return s}).join('');
  const sim=msSimilar(),sorted=c.bs.slice().sort((a,b)=>b.sp-a.sp);
  const folders=sorted.map(x=>{const used=x.al>0?Math.round(x.sp*100/x.al):x.sp?100:0,warn=used>=70&&x.bk.type!=='save';
    return `<button data-eb="${x.bk.id}">${ehSvg(x.al>0?x.rem*100/x.al:0,112,`<b class="${x.rem<0?'neg':''}">${inr(x.rem)}</b><small>left</small>`,x.rem<0?'var(--red)':'')}<b class="n">${esc(x.bk.name)}</b><small class="${warn?'warn':''}">${x.al>0?used+'% used'+(warn?' · watch':''):'no budget yet'}</small></button>`}).join('');
  const T=[['budget','wallet','Accounts'],['recur','clock','Recurring'],['report','chart','Reports'],['cal','cal','Calendar'],['udhar','split','Udhar'],['wish','bag','Planned buys'],['subs','repeat','Subscriptions'],['move','swap','Move'],['rn','scale','Match bank'],['xf','cash','Cash'],['income','plus','Income'],['all','search','Search']];
  return ehHero('p',`<div class="mv-split"><div><small>${un<0?'Planned too much':'Not planned yet'}</small><b class="mv-num s">${inr(Math.abs(un))}</b><button class="mv-white" data-ma="budget">Plan it now</button></div>
<div class="mv-donut"><svg viewBox="0 0 120 120"><circle class="t" cx="60" cy="60" r="48"/>${arcs}</svg><span><b>${inr(c.alloc)}</b><small>planned</small></span></div></div>`)+
  `<div class="mv-body">${ehHead('Folders','<button data-ma="budget">+ New</button>'+(M.buckets.length>1?'<button data-ehmerge>Merge</button>':''))}
${sim?`<div class="mv-card">“${esc(sim[0].name)}” and “${esc(sim[1].name)}” look alike<div><button data-msm="${sim[0].id}|${sim[1].id}">Merge</button><button data-msk="${sim[1].id}${sim[0].id}">Keep separate</button></div></div>`:''}
<div class="mv-grid">${folders||'<p class="wv-none">No folders yet. Tap + New.</p>'}</div>
${ehHead('Goals','<button data-ma="goals">+ New</button>')}<div class="mv-orbs" data-noswipe>${(M.goals||[]).map(g=>`<button data-ma="goals">${ehSvg(goalPct(g),104,`<b>${goalPct(g)}%</b>`)}<b class="n">${esc(g.name)}</b><small>${inr(g.saved||0)} of ${inr(g.target)}</small></button>`).join('')||'<p class="wv-none">No goals yet.</p>'}</div>
${ehHead('Loans','<button data-ma="loan">+ New</button>')}${msLoans()||'<p class="wv-none">No loans.</p>'}
${ehHead('Tools')}<div class="mv-tools">${T.map(t=>`<button data-ma="${t[0]}"><i>${ic(t[1])}</i>${t[2]}</button>`).join('')}${(M.trash||[]).length?`<button data-trash="1"><i>${ic('trash')}</i>Trash</button>`:''}</div></div>`;
}
/* a <dialog> closes with the phone's Back button */
function ehDialog(html,onPick){
  const d=document.createElement('dialog');d.className='mv-dlg';d.innerHTML=html;document.body.appendChild(d);
  d.addEventListener('close',()=>d.remove());
  d.addEventListener('click',e=>{if(e.target===d)return d.close();const b=e.target.closest('button');if(b)onPick(b,d)});
  d.showModal();
}
const ehGo=(sel)=>{const b=$('#money').querySelector(sel);if(b)b.click()};
function ehMerge(from){
  const o=id=>M.buckets.map(b=>`<option value="${b.id}" ${b.id===id?'selected':''}>${esc(b.name)}</option>`).join(''),first=from||M.buckets[0].id;
  ehDialog(`<h3>Merge folders</h3><label>Move everything from<select name="f">${o(first)}</select></label><label>into<select name="t">${o((M.buckets.find(b=>b.id!==first)||{}).id)}</select></label><button class="go">Merge folders</button><button class="no">Keep separate</button>`,async(b,d)=>{
    const f=d.querySelector('[name=f]').value,t=d.querySelector('[name=t]').value;
    if(b.className==='no')return d.close();
    if(f===t){flash('Pick two different folders');return}
    const A=bkOf(f),B=bkOf(t);d.close();
    if(await tfConfirm('Merge “'+A.name+'” into “'+B.name+'”? Spending and budgets are added together.'+(A.acc!==B.acc?' Its money moves to '+((accOf(B.acc)||{}).name||'no account')+'.':'')))msMerge(f,t);
  });
}
function ehFolder(id){
  const x=mCalc(mSel).bs.find(y=>y.bk.id===id);if(!x)return;
  ehDialog(`<h3>${esc(x.bk.name)}</h3><p>${inr(x.rem)} left of ${inr(x.al)}</p>${[['budget','Add money'],['move','Move money'],['merge','Merge folders'],['see','See spending'],['open','Open folder']].map(r=>`<button data-r="${r[0]}">${r[1]}<span>›</span></button>`).join('')}`,(b,d)=>{
    const r=b.dataset.r;d.close();
    if(r==='merge')ehMerge(id);
    else if(r==='see'){WV.f=id;ehGo('#m8seg [data-m8="a"]');renderMoney();window.scrollTo(0,0)}
    else if(r==='open'){const t=document.createElement('button');t.dataset.bk=id;t.hidden=true;$('#money').appendChild(t);t.click();t.remove()}
    else ehGo(`.mvx [data-ma="${r}"]`);
  });
}
function ehRender(){
  const el=$('#money');if(!el||el.hidden||!M.months[mSel])return;
  el.querySelectorAll(':scope>.wv,:scope>.mvx').forEach(x=>x.remove());
  const c=mCalc(mSel);
  [['o',ehOverview],['a',ehActivity],['p',ehPlan]].forEach(([k,fn])=>{
    const box=document.createElement('div');box.className='mvx wv';box.dataset.mp=k;box.innerHTML=fn(c);el.appendChild(box);
    const f=box.querySelector('.mv-quick');
    if(f)f.addEventListener('submit',async e=>{e.preventDefault();const i=f.querySelector('input');i.blur();if(await mqAdd(i.value.trim()))i.value=''});
    let x0=0,y0=0,sw=null,moved=false;
    box.addEventListener('pointerdown',e=>{sw=e.target.closest('.mv-sw');x0=e.clientX;y0=e.clientY;moved=false});
    box.addEventListener('pointermove',e=>{if(!sw||!e.buttons)return;const dx=e.clientX-x0;if(Math.abs(dx)<24||Math.abs(dx)<Math.abs(e.clientY-y0))return;moved=true;sw.classList.toggle('open',dx<0)});
    box.addEventListener('click',e=>{if(moved){moved=false;e.stopPropagation();e.preventDefault()}},true);
  });
  if(!document.getElementById('mvg'))document.body.insertAdjacentHTML('beforeend','<svg width="0" height="0" style="position:absolute" aria-hidden="true"><linearGradient id="mvg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#FF7A45"/><stop offset="1" stop-color="#F2336F"/></linearGradient></svg>');
}
{
  const _r=renderMoney;
  renderMoney=function(){const r=_r.apply(this,arguments);try{ehRender()}catch(e){console.error(e)}return r};
}
$('#money').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.mvt){ehGo(`#m8seg [data-m8="${d.mvt}"]`);window.scrollTo(0,0)}
  else if(d.ehm)ehGo('#mo-'+d.ehm);
  else if(d.eheye!==undefined)$('#meye').click();
  else if(d.eb)ehFolder(d.eb);
  else if(d.ehmerge!==undefined)ehMerge();
});
