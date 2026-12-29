
/* ===== Money in the final Ember design: wave hero, rings, three pages ===== */
const ehSvg=(p,size,inner,col)=>{const r=size/2-7,C=2*Math.PI*r,v=Math.max(0,Math.min(100,p));
  return `<span class="mv-orb" style="width:${size}px;height:${size}px"><svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle class="t" cx="${size/2}" cy="${size/2}" r="${r}"/>${v?`<circle class="v" cx="${size/2}" cy="${size/2}" r="${r}" style="stroke:${col||'url(#mvg)'}" stroke-dasharray="${(C*v/100).toFixed(1)} ${C.toFixed(1)}"/>`:''}</svg><span>${inner}</span></span>`};
const ehShort=n=>{const v=Math.abs(n),sg=n<0?'−':'';if(S.hideAmt||v<100000)return inr(n);return sg+'₹'+(v>=1e7?+(v/1e7).toFixed(2)+'Cr':+(v/1e5).toFixed(2)+'L')};
const ehHead=(t,btn)=>`<div class="mv-h"><h3>${t}</h3><span>${btn||''}</span></div>`;
const ehHero=(tab,inner)=>`<div class="mv-hero"><div class="mv-bar"><b>Money</b><button data-ehm="prev" aria-label="Previous month">‹</button><small>${mname(mSel)}</small><button data-ehm="next" aria-label="Next month">›</button><button data-eheye aria-label="Hide or show amounts">${$('#meye').innerHTML}</button><button data-ma="all" aria-label="Search">${ic('search')}</button></div>
<div class="mv-tabs">${[['o','Overview'],['a','Activity'],['p','Plan']].map(t=>`<button data-mvt="${t[0]}" class="${t[0]===tab?'on':''}">${t[1]}</button>`).join('')}</div>${inner}
<svg class="mv-wave" viewBox="0 0 390 56" preserveAspectRatio="none" aria-hidden="true"><path class="p1" d="M0 16C70 56 140-6 214 18S330 44 390 2"/><path class="p2" d="M0 28C76 62 148 6 222 28S336 52 390 14"/><path class="b" d="M0 24C60 60 130 0 200 22S320 58 390 10V56H0Z"/><path class="f" d="M0 40C60 64 130 14 200 34S320 68 390 24V56H0Z"/></svg></div>`;

Object.assign(ICN,{food:ICN.food||'<path d="M7 3v18M4 3v6a3 3 0 006 0V3M17 21V3c-3 2-4 6-3 10h3"/>',bus:ICN.bus||'<path d="M6 4h12a1 1 0 011 1v12H5V5a1 1 0 011-1zM5 11h14M8 17v3M16 17v3"/>',shield:ICN.shield||'<path d="M12 3l8 3v5c0 5-4 8-8 10-4-2-8-5-8-10V6z"/>'});
/* the folder's icon comes from its name */
function ehIcon(name){const n=' '+msNorm(name)+' ';
  for(const[k,i]of[['food','food'],['travel','bus'],['shopping','bag']])if(n.includes(' '+k+' ')||MS_WORDS[k].split(' ').some(w=>n.includes(' '+w+' ')))return i;
  return /sav/.test(n)?'shield':'wallet';}

/* ---- Overview: time machine ---- */
let ehTM=null;
function ehTime(c){
  const today=wvD(ymd(new Date())),total=c.remaining+cashBal(),a=wvD(mrange(mSel)[0]);
  const back=Math.max(1,Math.round((today-a)/864e5)),fwd=35,pts=[],loans=[];
  const spent=c.tx.filter(t=>t.kind!=='inc'&&!t.mv&&!t.lr),cashOut=cashLog().filter(e=>e.amt<0&&!e.mv&&e.date>=ymd(a));
  const daily=(sum(spent,t=>t.amt)+sum(cashOut,e=>-e.amt))/(back+1);
  (M.loans||[]).forEach(l=>{const u=loanDue(l);if(!u||!l.emi)return;const d=new Date(u.date);for(let k=0;k<2&&k*l.emi<loanLeft(l);k++){loans.push({d:Math.max(1,Math.round((wvD(ymd(d))-today)/864e5)),amt:Math.min(+l.emi,loanLeft(l)),name:l.name});d.setMonth(d.getMonth()+1)}});
  for(let i=-back;i<=fwd;i++){
    const day=ymd(addDays(today,i));let v=total;
    if(i<0)v+=sum(spent.filter(t=>t.date>day),t=>t.amt)+sum(cashOut.filter(e=>e.date>day),e=>-e.amt)-sum(c.tx.filter(t=>t.kind==='inc'&&!t.mv&&t.date>day&&t.date<=ymd(today)),t=>t.amt)-sum(cashLog().filter(e=>e.amt>0&&!e.mv&&e.date>day),e=>e.amt);
    else v-=daily*i+sum(loans.filter(l=>l.d<=i),l=>l.amt);
    pts.push({i,day,v:Math.round(v)});
  }
  const lo=Math.min(...pts.map(p=>p.v)),hi=Math.max(...pts.map(p=>p.v)),span=Math.max(1,hi-lo);
  pts.forEach((p,k)=>{p.x=8+k*374/(pts.length-1);p.y=16+(hi-p.v)*76/span});
  return{pts,now:back,total};
}
function ehTimeSvg(t){
  const line=L=>L.map((p,k)=>(k?'L':'M')+p.x.toFixed(1)+' '+p.y.toFixed(1)).join(''),past=t.pts.slice(0,t.now+1),next=t.pts.slice(t.now),n=t.pts[t.now];
  return `<div class="mv-tm" data-noswipe><svg viewBox="0 0 390 140" role="slider" tabindex="0" aria-label="Travel in time to see your money on another day" aria-valuemin="0" aria-valuemax="${t.pts.length-1}" aria-valuenow="${t.now}">
<path class="fill" d="${line(past)}L${n.x} 112H8Z"/><path class="past" d="${line(past)}"/><path class="next" d="${line(next)}"/><circle cx="${n.x}" cy="${n.y}" r="5"/>
${Array.from({length:38},(_,i)=>`<path class="tick" d="M${8+i*10} 120v${i%5?6:12}"/>`).join('')}
<g class="mark"><path d="M0 14V132"/><circle cx="0" cy="14" r="13"/><text x="0" y="19">‹›</text></g></svg><p>Drag to travel in time</p></div>`;
}
function ehTimeBind(box){
  const svg=box.querySelector('.mv-tm svg');if(!svg||!ehTM)return;
  const t=ehTM,mark=svg.querySelector('.mark'),label=box.querySelector('.mv-mid small'),num=box.querySelector('.mv-num');
  let at=t.now;
  const set=k=>{at=Math.max(0,Math.min(t.pts.length-1,k));const p=t.pts[at];
    mark.setAttribute('transform',`translate(${Math.max(14,Math.min(376,p.x))} 0)`);svg.setAttribute('aria-valuenow',at);
    label.textContent=at===t.now?'Money left · cash + online':at<t.now?'On '+fmd(p.day)+' you had about':'On '+fmd(p.day)+' you will have about';
    num.textContent=inr(at===t.now?t.total:p.v);};
  const move=e=>{const r=svg.getBoundingClientRect(),x=(e.clientX-r.left)*390/r.width;set(Math.round((x-8)*(t.pts.length-1)/374))};
  svg.addEventListener('pointerdown',e=>{try{svg.setPointerCapture(e.pointerId)}catch(x){}move(e)});
  svg.addEventListener('pointermove',e=>{if(e.buttons)move(e)});
  svg.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'){e.preventDefault();set(at-1)}if(e.key==='ArrowRight'){e.preventDefault();set(at+1)}});
  set(t.now);
}
function ehOverview(c){
  const cash=cashBal(),total=c.remaining+cash,now=mSel===mkey(),end=mrange(mSel)[1];
  const days=Math.max(1,Math.round((wvD(end)-wvD(ymd(new Date())))/864e5)+1),safe=Math.max(0,sum(c.bs.filter(x=>x.bk.type!=='save'),x=>x.rem))/days;
  const other=c.remaining-sum(c.accs,a=>a.bal),base=Math.max(1,total);
  const orbs=[['Cash',cash,'data-ma="ck"','cash']].concat(c.accs.map(a=>[a.ac.name,a.bal,'data-ma="budget"','bank']));
  if(Math.abs(other)>=1)orbs.push(['Not in account',other,'data-ma="budget"','wallet']);
  ehTM=now&&!S.hideAmt?ehTime(c):null;
  const warn=mqForecast(c).map(w=>`<button class="mv-warn" data-eb="${w.x.bk.id}">${esc(w.text)}</button>`).join('');
  return ehHero('o',`<div class="mv-mid"><small>Money left · cash + online</small><b class="mv-num">${inr(total)}</b></div>${ehTM?ehTimeSvg(ehTM):''}`)+
  `<div class="mv-body"><div class="mv-orbs three">${orbs.map(o=>`<button ${o[2]}>${ehSvg(o[1]*100/base,104,`<i>${ic(o[3])}</i><b class="${o[1]<0?'neg':''}">${ehShort(o[1])}</b>`)}<small class="n">${esc(o[0])}</small></button>`).join('')}</div>
<div class="mv-safe">${now?`<span><small>Safe to spend today</small><b>${inr(Math.round(safe))}</b></span>`:'<span></span>'}<button data-msx>+ Add</button></div>
<form class="mv-quick"><input enterkeyhint="done" autocomplete="off" placeholder="Type “chai 20 cash”" aria-label="Quick add expense"><button aria-label="Add">${ic('plus')}</button></form>
<div class="mv-two"><button data-ma="income">+ Income</button><button data-ma="xf">Move money</button></div>${warn}
${(M.loans||[]).length?ehHead('Loans to repay','<button data-ma="loan">Manage</button>')+msLoans():''}</div>`;
}

/* ---- Activity: spending skyline ---- */
function ehSky(c){
  const[a,b]=mrange(mSel),today=ymd(new Date()),days=[];for(let d=wvD(a);ymd(d)<=b;d.setDate(d.getDate()+1))days.push(ymd(d));
  const cashOut=cashLog().filter(e=>e.amt<0&&!e.mv),amt=days.map(d=>sum(c.tx.filter(t=>t.date===d&&t.kind!=='inc'&&!t.mv),t=>t.amt)+sum(cashOut.filter(e=>e.date===d),e=>-e.amt));
  const mx=Math.max(1,...amt),first=(wvD(a).getDay()+6)%7;
  const cells=days.map((d,i)=>({d,v:amt[i],col:(i+first)%7,r:Math.floor((i+first)/7)})).sort((p,q)=>p.col+p.r-q.col-q.r);
  const svg=cells.map(q=>{const x=171+(q.col-q.r)*25,y=130+(q.col+q.r)*13,h=4+(q.v?8+Math.sqrt(q.v/mx)*92:0),t=y-h,sel=WV.day===q.d,cls=sel||(!WV.day&&q.d===today)?'sel':q.v?'':'none';
    return `<g class="tw ${cls}" data-day="${q.d}" role="button" tabindex="0" aria-label="${fmd(q.d)}: ${inr(q.v)}"><path class="l" d="M${x-23} ${t}L${x} ${t+12}V${y+12}L${x-23} ${y}Z"/><path class="r" d="M${x+23} ${t}L${x} ${t+12}V${y+12}L${x+23} ${y}Z"/><path class="u" d="M${x} ${t-12}L${x+23} ${t}L${x} ${t+12}L${x-23} ${t}Z"/></g>`}).join('');
  const rows=Math.ceil((days.length+first)/7),h=130+(rows+5)*13+20;
  return `<div class="mv-sky" data-noswipe><svg viewBox="0 0 390 ${h}">${svg}</svg></div>`;
}
function ehActivity(c){
  const[a,b]=mrange(mSel),today=ymd(new Date()),yest=ymd(addDays(new Date(),-1));
  const cashOut=cashLog().filter(e=>e.amt<0&&!e.mv&&e.date>=a&&e.date<=b);
  const prev=mCalc(prevKey(mSel)).spent,diff=prev>0?Math.round((c.spent-prev)*100/prev):null;
  const cats=c.bs.filter(x=>x.sp>0).sort((x,y)=>y.sp-x.sp);
  if(WV.f&&!c.bs.some(x=>x.bk.id===WV.f))WV.f='';
  if(WV.day&&(WV.day<a||WV.day>b))WV.day='';
  const list=c.tx.filter(t=>!WV.f||t.b===WV.f).concat(WV.f?[]:cashOut.map(e=>({...e,cashRow:true}))).filter(t=>!WV.day||t.date===WV.day).sort((x,y)=>y.date.localeCompare(x.date));
  let h='',day='';
  list.forEach(t=>{
    if(t.date!==day){
      day=t.date;const spent=sum(list.filter(x=>x.date===day&&!x.mv&&x.kind!=='inc'),x=>Math.abs(x.amt));
      h+=ehHead(day===today?'Today':day===yest?'Yesterday':fmd(day),spent?`<em>${inr(spent)}</em>`:'');
    }
    const bk=t.b&&bkOf(t.b),inc=t.kind==='inc',ac=accOf(t.acc||(bk&&bk.acc));
    const sub=t.cashRow?'Paid in cash':[inc?'Money received':bk?bk.name:t.mv?'Moved':'No folder',ac&&ac.name].filter(Boolean).join(', ');
    const body=`<i class="${inc?'in':''}">${ic(inc?'cash':bk?ehIcon(bk.name):t.cashRow?'cash':'wallet')}</i><span><b>${esc(t.desc||(inc?'Income':'Expense'))}</b><small>${esc(sub)}</small></span><strong class="${inc?'in':''}">${inc?'+':''}${inr(Math.abs(t.amt))}</strong>`;
    h+=t.cashRow?`<button class="mv-tx" data-ma="ck">${body}</button>`:t.mv||t.lr?`<div class="mv-tx">${body}</div>`
      :`<div class="mv-sw" data-noswipe><button class="mv-tx" data-tx="${t.id}">${body}</button><button class="ed" data-wved="${t.id}">Edit</button><button class="del" data-wvdel="${t.id}">Delete</button></div>`;
  });
  return ehHero('a',`<div class="mv-left"><small>Spent in ${mname(mSel)}</small><b class="mv-num s">${inr(c.spent)}</b>${diff===null?'':`<span class="mv-chip">${Math.abs(diff)}% ${diff>0?'more':'less'}</span>`}</div>`)+
  `<div class="mv-body">${ehSky(c)}${WV.day?`<button class="mv-warn" data-evall>Showing ${fmd(WV.day)} · show all days</button>`:'<p class="mv-hint">Tap a tower to see that day</p>'}
${cats.length?`<div class="mv-cats" data-noswipe>${cats.map(x=>`<button data-wvf="${WV.f===x.bk.id?'':x.bk.id}" class="${WV.f===x.bk.id?'on':''}"><small>${esc(x.bk.name)}</small><b>${inr(x.sp)}</b></button>`).join('')}</div>`:''}${h||'<p class="wv-none">Nothing spent here.</p>'}</div>`;
}

/* ---- Plan: money dial ---- */
const EH_COL=['#FF7A45','#F2336F','#C2185B','#7A1040'],EH_C=2*Math.PI*112;
let ehDL=null;
function ehDialDraw(box){
  const{al,base}=ehDL;let off=0;
  al.forEach((v,i)=>{
    const len=v*EH_C/base,arc=box.querySelector(`[data-arc="${i}"]`),hd=box.querySelector(`[data-hd="${i}"]`);
    arc.setAttribute('stroke-dasharray',`${Math.max(0,len-3).toFixed(1)} ${EH_C.toFixed(1)}`);arc.setAttribute('stroke-dashoffset',(-off).toFixed(1));off+=len;
    hd.style.display=len<30&&ehDL.active!==i?'none':'';const a=off/112-Math.PI/2;hd.setAttribute('cx',(160+112*Math.cos(a)).toFixed(1));hd.setAttribute('cy',(160+112*Math.sin(a)).toFixed(1));
  });
}
function ehPlan(c){
  const L=c.bs,al=L.map(x=>Math.max(0,x.al)),total=al.reduce((p,v)=>p+v,0),base=Math.max(1,c.income,total),un=c.unassigned;
  ehDL={ids:L.map(x=>x.bk.id),al,base};
  const arcs=L.map((x,i)=>`<circle class="arc" data-arc="${i}" cx="160" cy="160" r="112" style="stroke:${EH_COL[i%4]}"/>`).join('');
  const hds=L.map((x,i)=>`<circle class="hd" data-hd="${i}" r="13" style="stroke:${EH_COL[i%4]}" role="slider" tabindex="0" aria-label="${esc(x.bk.name)} budget" aria-valuenow="${Math.round(al[i])}"/>`).join('');
  const sim=msSimilar();
  const rows=L.map((x,i)=>{const used=x.al>0?Math.round(x.sp*100/x.al):x.sp?100:0,warn=used>=70&&x.bk.type!=='save';
    return `<div class="mv-fr"><i style="--c:${EH_COL[i%4]}"></i><button class="nm" data-eb="${x.bk.id}"><b>${esc(x.bk.name)}</b><small class="${warn?'warn':''}">${inr(x.rem)} left${warn?' · watch':''}</small></button><button class="pm" data-evm="${x.bk.id}" aria-label="Take 500 from ${esc(x.bk.name)}">−</button><strong>${inr(x.al)}</strong><button class="pm" data-evp="${x.bk.id}" aria-label="Add 500 to ${esc(x.bk.name)}">+</button></div>`}).join('');
  const T=[['budget','wallet','Accounts'],['recur','clock','Recurring'],['report','chart','Reports'],['cal','cal','Calendar'],['udhar','split','Udhar'],['wish','bag','Planned buys'],['subs','repeat','Subscriptions'],['move','swap','Move'],['rn','scale','Match bank'],['xf','cash','Cash'],['income','plus','Income'],['all','search','Search']];
  return ehHero('p',`<div class="mv-mid"><small>${L.length?'Drag a handle to move money':'Make a folder to start planning'}</small></div>`)+
  `<div class="mv-body"><div class="mv-dial" data-noswipe><svg viewBox="0 0 320 320"><circle class="disc" cx="160" cy="160" r="150"/><circle class="track" cx="160" cy="160" r="112"/><g transform="rotate(-90 160 160)">${arcs}</g>${hds}</svg>
<div><small>${un<0?'Planned too much':'To plan'}</small><b>${inr(Math.abs(un))}</b><small>of ${inr(c.income)}</small></div></div><button class="mv-pri" data-ma="budget">Set income and budgets</button>
${ehHead('Folders','<button data-ma="budget">+ New</button>'+(M.buckets.length>1?'<button data-ehmerge>Merge</button>':''))}
${sim?`<div class="mv-card">“${esc(sim[0].name)}” and “${esc(sim[1].name)}” look alike<div><button data-msm="${sim[0].id}|${sim[1].id}">Merge</button><button data-msk="${sim[1].id}${sim[0].id}">Keep separate</button></div></div>`:''}
${rows||'<p class="wv-none">No folders yet. Tap + New.</p>'}
${ehHead('Goals','<button data-ma="goals">+ New</button>')}<div class="mv-orbs" data-noswipe>${(M.goals||[]).map(g=>`<button data-ma="goals">${ehSvg(goalPct(g),104,`<b>${goalPct(g)}%</b>`)}<b class="n">${esc(g.name)}</b><small>${inr(g.saved||0)} of ${inr(g.target)}</small></button>`).join('')||'<p class="wv-none">No goals yet.</p>'}</div>
${ehHead('Loans','<button data-ma="loan">+ New</button>')}${msLoans()||'<p class="wv-none">No loans.</p>'}
${ehHead('Tools')}<div class="mv-tools">${T.map(t=>`<button data-ma="${t[0]}"><i>${ic(t[1])}</i>${t[2]}</button>`).join('')}${(M.trash||[]).length?`<button data-trash="1"><i>${ic('trash')}</i>Trash</button>`:''}</div></div>`;
}
/* move budget between a folder and its neighbour (or the unplanned part), with Undo */
function ehShift(changes){
  const mo=M.months[mSel];if(mo.locked){flash('This month is locked');renderMoney();return}
  msChange('Budget updated',()=>changes.forEach(([id,d])=>{mo.alloc[id]=(+mo.alloc[id]||0)+d}));
}
function ehDialBind(box){
  const svg=box.querySelector('.mv-dial svg');if(!svg||!ehDL)return;
  ehDialDraw(box);
  const D=ehDL,start=D.al.slice(),c=mCalc(mSel);let i=-1;
  const room=()=>i<start.length-1?start[i]+start[i+1]:start[i]+Math.max(0,c.unassigned);
  const set=v=>{v=Math.max(0,Math.min(room(),Math.round(v/100)*100));D.al[i]=v;if(i<start.length-1)D.al[i+1]=start[i]+start[i+1]-v;ehDialDraw(box);
    box.querySelector('.mv-dial>div b').textContent=inr(v);box.querySelector('.mv-dial>div small').textContent=bkOf(D.ids[i]).name};
  const done=()=>{if(i<0)return;const k=i,d=D.al[k]-start[k];i=-1;if(!d){renderMoney();return}
    ehShift(k<start.length-1?[[D.ids[k],d],[D.ids[k+1],-d]]:[[D.ids[k],d]])};
  svg.addEventListener('pointerdown',e=>{const h=e.target.closest('[data-hd]');if(!h)return;e.preventDefault();i=+h.dataset.hd;D.active=i;try{svg.setPointerCapture(e.pointerId)}catch(x){}});
  svg.addEventListener('pointermove',e=>{if(i<0)return;const r=svg.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
    let a=Math.atan2(x,-y);if(a<0)a+=2*Math.PI;const before=D.al.slice(0,i).reduce((p,v)=>p+v,0);let v=a*D.base/(2*Math.PI)-before;
    /* crossing 12 o'clock must not jump from full to empty */
    if(Math.abs(v-D.al[i])>D.base/2)v+=v<D.al[i]?D.base:-D.base;set(v)});
  svg.addEventListener('pointerup',done);svg.addEventListener('pointercancel',()=>{i=-1;renderMoney()});
  svg.addEventListener('keydown',e=>{const h=e.target.closest('[data-hd]'),s={ArrowLeft:-500,ArrowDown:-500,ArrowRight:500,ArrowUp:500}[e.key];if(!h||!s)return;e.preventDefault();i=+h.dataset.hd;set(D.al[i]+s);done()});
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
    if(k==='o')ehTimeBind(box);if(k==='p')ehDialBind(box);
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
  else if(d.evall!==undefined){WV.day='';renderMoney()}
  else if(d.evm||d.evp){const id=d.evm||d.evp,c=mCalc(mSel),x=c.bs.find(y=>y.bk.id===id),step=d.evp?Math.min(500,Math.max(0,c.unassigned)):-Math.min(500,Math.max(0,x.al));
    if(!step)flash(d.evp?'Nothing left to plan':'Already at zero');else ehShift([[id,step]])}
});
/* tap or press a tower to see that day */
['click','keydown'].forEach(type=>$('#money').addEventListener(type,e=>{
  const t=e.target.closest&&e.target.closest('.tw');if(!t||(type==='keydown'&&e.key!=='Enter'&&e.key!==' '))return;
  e.preventDefault();WV.day=WV.day===t.dataset.day?'':t.dataset.day;const y=scrollY;renderMoney();window.scrollTo(0,y);
}));
/* the old header and the scrolled "₹ left" bar must not sit on top of this page */
{const m=$('#money'),sync=()=>{document.body.classList.toggle('mv-page',!m.hidden);m.classList.toggle('mv-on',!!m.querySelector(':scope>.mvx'))};
new MutationObserver(sync).observe(m,{attributes:true,attributeFilter:['hidden'],childList:true});sync();}
