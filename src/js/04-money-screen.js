/* ===== Money screen: everything that draws it, in order ===== */
function renderMoney(){
  try{syncCarry(mSel)}catch(e){}
  const r=renderMoneyBody.apply(this,arguments);      /* 04-money.js */
  try{moneyForecast()}catch(e){}       /* 06-look.js */
  try{moneyExtras()}catch(e){}
  try{money8()}catch(e){console.error(e)}
  try{const s=$('#money .safe');if(s&&!s.querySelector('.h8c'))s.appendChild(h8canvas('wire',88))}catch(e){console.error(e)}
  chkTx8();
  try{orb8()}catch(e){console.error(e)}
  return r;
}
function moneyExtras(){
  moneyFolderRings();
  moneyFolderTools();
  moneyLowBalance();
  moneySafeToSpend();
}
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
  const rows=c.bs.filter(x=>x.sp>0).map(x=>({n:x.bk.name,v:x.sp})).concat(c.unb>0?[{n:'No folder',v:c.unb}]:[]).sort((a,b)=>b.v-a.v);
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
function moneySafeToSpend(){
  try{
  const el=$('#money');if(!el||el.hidden)return;const mo=M.months[mSel],nv=el.querySelector('.wk');
  el.classList.toggle('sealed',!!(mo&&mo.locked));
  if(nv&&mSel===mkey()&&!el.querySelector('.safe')&&(M.buckets.length||(mo&&(mo.carry||mo.income)))){
    const c=mCalc(mSel),b=mrange(mSel)[1],left=Math.max(1,Math.round((new Date(b+'T00:00:00')-new Date(ymd(new Date())+'T00:00:00'))/864e5)+1),safe=Math.max(0,sum(c.bs.filter(x=>x.bk.type!=='save'),x=>x.rem))/left;
    nv.insertAdjacentHTML('afterend',`<div class="safe"><small>Safe to spend today</small><b>${inr(Math.round(safe))}</b><span>${inr(Math.max(0,Math.round(c.remaining)))} left this month · ${left} ${left===1?'day':'days'} to go</span></div>`);
  }
}catch(e){}
}
function money8(){
  const el=$('#money');if(!el)return;
  const mo=M.months[mSel];
  if(!mo){el.removeAttribute('data-mpg');return}
  const adv=!isSimple();let cur='o';
  [...el.children].forEach(c=>{
    let p=null;
    if(c.classList.contains('v8seg')||c.classList.contains('v8s')||c.classList.contains('v8pl'))return;
    if(c.classList.contains('wk'))p='*';
    else if(c.tagName==='H2'){
      const t=c.textContent.trim(),nx=c.nextElementSibling;
      if(/^(Add and move|Plan ahead|People and review)/.test(t))cur='x';
      else if(/^Folders/.test(t))cur='o';
      else if(/^Recent/.test(t))cur='a';
      else if(/goals/i.test(t))cur='p';
      else if(nx&&nx.querySelector&&nx.querySelector('.mrow2'))cur='a';
    }
    else if(c.classList.contains('safe')||c.classList.contains('maccs')||c.classList.contains('cob'))p='o';
    else if(c.classList.contains('mtop')||c.classList.contains('mdots'))p='p';
    else if(c.classList.contains('fcast')||c.classList.contains('mdn')){p='a';c.dataset.adv='1'}
    else if(c.classList.contains('mchip'))p=c.dataset.ma==='budget'?'p':'o';
    else if(c.classList.contains('trl')||c.classList.contains('mgrid'))p='x';
    c.dataset.mp=p||cur;
  });
  if(!el.querySelector('.v8seg')){
    const nv=el.querySelector('.wk');
    const seg=`<div class="seg v8seg" id="m8seg">${[['o','Overview'],['a','Activity'],['p','Plan']].map(x=>`<button data-m8="${x[0]}" class="${M8.pg===x[0]?'on':''}">${x[1]}</button>`).join('')}</div>`;
    nv.insertAdjacentHTML('afterend',seg);
    const act=el.querySelector('[data-mp="a"]');
    const sr=`<button class="v8s" data-ma="all" data-mp="a">${ic('search')}<span>Search and filter expenses</span></button>`;
    if(act)act.insertAdjacentHTML('beforebegin',sr);else el.insertAdjacentHTML('beforeend',sr);
    const trn=(M.xa||[]).filter(a=>!a.sys).length+(M.xb||[]).filter(b=>!b.sys).length+(M.trash||[]).length;
    const rows=[
      ['budget','wallet','Budget and accounts','',0],['goals','target','Savings goals','',0],['subs','repeat','Subscriptions','',0],['report','chart','Reports','',0],
      ['move','swap','Move between folders','',1],['xf','cash','Cash and account','',1],['rn','scale','Reconcile balance','',1],['recur','clock','Recurring','',1],
      ['wish','bag','Planned purchases',(M.wish||[]).length?String((M.wish||[]).length):'',1],['loan','bank','Loans','',1],['udhar','split','Udhar','',1],['cal','cal','Calendar','',1]
    ];
    const html=`<div class="group v8pl" data-mp="p">${rows.filter(r=>adv||!r[4]).map(r=>`<button class="v8r" data-ma="${r[0]}"${r[4]?' data-adv="1"':''}>${ic(r[1])}<span>${r[2]}</span>${r[3]?`<em>${r[3]}</em>`:''}<i class="v8c">${CHEV8}</i></button>`).join('')}${trn?`<button class="v8r" data-trash="1" data-adv="1">${ic('trash')}<span>Trash</span><i class="v8c">${CHEV8}</i></button>`:''}</div>`;
    el.insertAdjacentHTML('beforeend',html);
  }
  /* plain text only: no emoji in the headings */
  const hb=el.querySelector('.mhero.bud small');if(hb)hb.textContent=hb.textContent.replace(/^[^\w]+/,'');
  el.querySelectorAll('.mb[data-ma="goals"] .mbt span').forEach(s=>{s.textContent=s.textContent.replace(/^🎯\s*/,'')});
  el.dataset.mpg=M8.pg;
  try{syncSegs()}catch(e){}
}
function orb8(){
  const el=$('#money');if(!el||el.querySelector('.orb8'))return;const sf=el.querySelector('.safe');if(!sf)return;
  let c;try{c=mCalc(mSel)}catch(e){return}if(!c.bs.filter(b=>b.al>0||b.sp>0).length)return;
  const w=Math.min(innerWidth-32,420),card=document.createElement('div');card.className='orb8';card.dataset.mp='o';
  card.innerHTML=`<div class="orbc"><small>Left this month</small><b>${inr(Math.max(0,c.remaining))}</b></div>`;
  card.prepend(h8canvas('orbit',w,{h:220}));sf.after(card);
}
