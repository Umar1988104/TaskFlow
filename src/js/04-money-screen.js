/* ===== Money screen: everything that draws it, in order ===== */
function renderMoney(){
  try{syncCarry(mSel)}catch(e){}
  const el=$('#money');
  if(!M.months[mSel]){el.removeAttribute('data-mpg');return renderMoneyBody.apply(this,arguments)}
  try{
    applyRecur();
    if(msAuto())return;
    const c=mCalc(mSel),y=window.scrollY;
    el.classList.toggle('sealed',!!c.mo.locked);
    el.innerHTML=`<div class="wk"><button id="mo-prev" aria-label="Previous month">‹</button><b>${mlabel(mSel)}</b><button id="mo-next" aria-label="Next month">›</button><button data-ma="all" aria-label="Search">${ic('search')}</button></div>
<div class="seg v8seg" id="m8seg">${[['o','Overview'],['a','Activity'],['p','Plan']].map(x=>`<button data-m8="${x[0]}" class="${M8.pg===x[0]?'on':''}">${x[1]}</button>`).join('')}</div>`;
    el.dataset.mpg=M8.pg;
    msOverview(el,c);wvStream(el,c,mSel);wvPlan(el,c,mSel);
    moneyLowBalance();el.querySelectorAll(':scope>.cob').forEach(x=>x.dataset.mp='o');
    const a=el.querySelector('.wv-a');a.insertAdjacentHTML('beforeend','<i class="mtop"></i>');
    try{moneyForecast();moneyFolderRings()}catch(e){}
    moneyFolderTools();const t=el.querySelector(':scope>.trl');if(t)t.dataset.mp='p';
    try{syncSegs()}catch(e){}
    window.scrollTo(0,y);
  }catch(e){console.error(e)}
}
/* cash counts as money: helpers used by every total */
const cashIn=k=>{const[a,b]=mrange(k);return cashLog().filter(e=>e.date>=a&&e.date<=b)};
const cashSpent=k=>sum(cashIn(k).filter(e=>e.amt<0&&!e.mv),e=>-e.amt);
const cashAt=k=>k>=mkey()?cashBal():sum(cashLog().filter(e=>e.date<=mrange(k)[1]),e=>+e.amt||0);
function moneyFolderRings(){
  const el=$('#money');if(!el||el.hidden)return;
  {const mo=M.months[mSel],nv=el.querySelector('.wk');if(mo&&mo.cf&&mo.bn&&nv&&!el.querySelector('.cob:not(.lk)'))nv.insertAdjacentHTML('afterend',`<div class="cob"><div><b>Continued from ${mname(mo.cf)}</b><span>${inr(mo.carry||0)} carried over. Add your income when it arrives.</span></div><button data-co="fresh">Start fresh</button><button data-co="ok" aria-label="Dismiss">✕</button></div>`)}
  const c=mCalc(mSel);
  el.querySelectorAll('.mb.mbr').forEach(b=>{
    if(b.querySelector('.mbl'))return;const x=c.bs.find(y=>y.bk.id===b.dataset.bk);if(!x)return;
    const pc=x.al>0?x.sp/x.al*100:0,over=x.rem<0,cl=over?' o':pc>=85?' w':'';
    b.innerHTML=`<div class="mbl"><i class="mrg" style="--p:${Math.min(100,Math.round(pc))};--rc:${over?'var(--red)':pc>=85?'var(--orange)':'var(--blue)'}"></i><div><b>${x.bk.color?`<i class="sd" style="background:${x.bk.color}"></i>`:''}${esc(x.bk.name)}${x.bk.locked?' 🔒':''}</b><small>${inr(x.sp)} of ${inr(x.al)}</small></div><span class="${over?'neg':''}">${inr(x.rem)}<em>${over?'over':'left'}</em></span></div><i class="mbp${cl}"><u style="width:${Math.min(100,Math.max(0,pc))}%"></u></i>`;
  });
  const fc=el.querySelector('.fcast');if(!fc||el.querySelector('.mdn'))return;
  const rows=c.bs.filter(x=>x.sp>0).map(x=>({n:x.bk.name,v:x.sp})).concat(c.unb>0?[{n:'No folder',v:c.unb}]:[]).concat(cashSpent(mSel)>0?[{n:'Cash',v:cashSpent(mSel)}]:[]).sort((a,b)=>b.v-a.v);
  const tot=rows.reduce((s,r)=>s+r.v,0);if(!tot)return;
  let cum=0;const seg=rows.map((r,i)=>{const p=r.v/tot*100,s=`<circle r="15.9155" cx="21" cy="21" fill="none" stroke="${DCOL[i%DCOL.length]}" stroke-width="5" stroke-dasharray="${Math.max(0.1,p-(rows.length>1?1:0))} ${100-p+(rows.length>1?1:0)}" stroke-dashoffset="${25-cum}"/>`;cum+=p;return s}).join('');
  const lg=rows.slice(0,5).map((r,i)=>`<span><i style="background:${DCOL[i%DCOL.length]}"></i><em>${esc(r.n)}</em><b>${inr(r.v)}</b></span>`).join('')+(rows.length>5?`<span><i style="background:${DCOL[7]}"></i><em>${rows.length-5} more</em></span>`:'');
  const days=[];for(let i=13;i>=0;i--){const d=ymd(addDays(new Date(),-i));days.push({d,v:M.tx.filter(t=>t.kind!=='inc'&&t.date===d).reduce((s,t)=>s+t.amt,0)})}
  const mx=Math.max(1,...days.map(x=>x.v)),bars=days.map((x,i)=>`<rect x="${i*10+1}" y="${34-Math.max(x.v?3:1,x.v/mx*32)}" width="7" height="${Math.max(x.v?3:1,x.v/mx*32)}" rx="2" fill="${i===13?'var(--blue)':'color-mix(in srgb,var(--blue) 35%,transparent)'}"/>`).join('');
  fc.insertAdjacentHTML('afterend',`<div class="mdn"><h4>Where it went</h4><div class="mdn-r"><div class="mdn-d"><svg viewBox="0 0 42 42">${seg}</svg><div><small>Spent</small><b>${inr(tot)}</b></div></div><div class="mdn-l">${lg}</div></div><div class="mdn-b"><small>Last 14 days</small><svg viewBox="0 0 140 36" preserveAspectRatio="none">${bars}</svg></div></div>`);
}
function moneyFolderTools(){
  try{const el=$('#money'),n=(M.xa||[]).filter(a=>!a.sys).length+(M.xb||[]).filter(b=>!b.sys).length+(M.trash||[]).length;if(el&&!el.hidden&&n&&!el.querySelector('.trl'))el.insertAdjacentHTML('beforeend','<button class="trl" data-trash="1">Trash and ended folders ('+n+')</button>')}catch(e){}
}
function moneyLowBalance(){
  try{const el0=$('#money'),nv0=el0&&el0.querySelector('.wk'),lw=lowAccounts()[0];if(el0&&!el0.hidden&&lw&&nv0&&!el0.querySelector('.cob.low'))nv0.insertAdjacentHTML('afterend',`<div class="cob low"><div><b>${esc(lw.n)} is running low</b><span>${lw.bal<0?'Below zero: '+inr(lw.bal):inr(lw.bal)+' left'}${lw.days!==null?' · about '+lw.days+(lw.days===1?' day':' days')+' at your usual spending':''}</span></div></div>`)}catch(e){}
  try{const el=$('#money'),mo=M.months[mSel],nv=el&&el.querySelector('.wk');if(el&&!el.hidden&&mo&&mo.locked&&nv&&!el.querySelector('.cob.lk'))nv.insertAdjacentHTML('afterend',`<div class="cob lk"><div><b>${mname(mSel)} is closed</b><span>It cannot change by accident. Unlock to edit it.</span></div><button data-lk="1">Unlock</button></div>`)}catch(e){}
}
