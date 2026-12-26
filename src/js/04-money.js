/* ===== money (Phase 12-13) ===== */
let mSel=mkey(),bSel='',X=null,K=null,uDir='owed',toastT=0;
const allB=()=>M.buckets.concat(M.xb||[]),allA=()=>M.accounts.concat(M.xa||[]),actIn=(o,k)=>(!o.sm||k>=o.sm)&&(!o.em||k<o.em);
const accOf=id=>allA().find(a=>a.id===id),bkOf=id=>allB().find(b=>b.id===id);
const pct=(a,b)=>b>0?Math.max(0,Math.min(100,a*100/b)):0;
const fmd=s=>new Date(s+'T00:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short'});
const mlabel=k=>{const[a,b]=mrange(k);return fmd(a)+' – '+fmd(b)};
const prevKey=k=>{const[y,m]=k.split('-').map(Number);return m===1?(y-1)+'-12':y+'-'+pad(m-1)};
const nextKey=k=>{const[y,m]=k.split('-').map(Number);return m===12?(y+1)+'-01':y+'-'+pad(m+1)};
const MCOL=['#007aff','#34c759','#ff9500','#af52de','#ff2d92','#30b0c7','#ff3b30','#5856d6'];
const sum=(a,f)=>a.reduce((s,x)=>s+f(x),0);
function mCalc(k){
  const mo=M.months[k]||{income:0,alloc:{}},[a,b]=mrange(k),tx=M.tx.filter(t=>t.date>=a&&t.date<=b),ex=tx.filter(t=>t.kind!=='inc');mo.alloc=mo.alloc||{};
  const fam=sum(tx.filter(t=>t.kind==='inc'&&!t.mv&&t.fam),t=>t.amt),income=(mo.income||0)+(mo.carry||0)+sum(tx.filter(t=>t.kind==='inc'&&!t.mv),t=>t.amt),spent=sum(ex,t=>t.amt);
  const B=allB().filter(b=>actIn(b,k)),A=allA().filter(a=>actIn(a,k)),ids=new Set(B.map(b=>b.id)),bs=B.map(bk=>{const al=+(mo.alloc[bk.id]||0),sp=sum(ex.filter(t=>t.b===bk.id),t=>t.amt);return{bk,al,sp,rem:al-sp}});
  const unb=sum(ex.filter(t=>!t.b||!ids.has(t.b)),t=>t.amt),alloc=sum(bs,x=>x.al);
  return{mo,tx,fam,spent,income,carry:mo.carry||0,remaining:income-spent,bs,unb,alloc,unassigned:income-unb-alloc,accs:A.map(ac=>({ac,bal:ac.ob?obBal(ac,k):sum(bs.filter(x=>x.bk.acc===ac.id),x=>x.rem)}))};
}
const chkTxt=un=>Math.abs(un)<.5?'Budget balanced ✓':un>0?inr(un)+' not assigned to a bucket yet':'Over-allocated by '+inr(-un);
const txRow=t=>t.mv||t.lr?`<div class="mtx"><span>${esc(t.desc)}<small>${fmd(t.date)} · ${t.mv?'moved, not spent':'loan receipt'}</small></span><b>${t.amt<0?'−':'+'}${inr(Math.abs(t.amt))}</b></div>`:`<button class="mtx" data-tx="${t.id}"><span>${esc(t.desc||'Expense')}<small>${t.b&&bkOf(t.b)?esc(bkOf(t.b).name)+' · ':''}${fmd(t.date)}</small></span><b>${t.kind==='inc'?'+':''}${inr(t.amt)}</b></button>`;
const emptyBox=(ic,t,tx,b)=>{const a=t==='Nothing urgent'?'zen':EMO2ART[ic],art=a&&ART[a]?ART[a]:ic;return `<div class="empty" style="margin-top:6px;padding:22px 16px"><div class="eart eart-s">${art}</div><b>${t}</b>${tx||''}${b?'<div style="margin-top:12px">'+b+'</div>':''}</div>`};
const bkRow=x=>{
  const left=x.al-x.sp,p=x.al>0?x.sp/x.al*100:(x.sp>0?101:0),rc=p>100?'var(--red)':p>=80?'#ff9500':x.bk.color;
  return `<button class="mb mbr" data-bk="${x.bk.id}"><div class="ring" style="--p:${Math.min(100,p).toFixed(0)};--rc:${rc}"><span>${Math.round(p)}%</span></div><div class="mbi"><div class="mbn"><i class="sd" style="background:${x.bk.color}"></i>${esc(x.bk.name)}${x.bk.locked?' 🔒':''}</div><div class="mbs"><span><small>Used</small><b>${inr(x.sp)}</b></span><span><small>Total</small><b>${inr(x.al)}</b></span><span><small>Left</small><b style="color:${left<0?'var(--red)':'inherit'}">${left<0?'−'+inr(-left):inr(left)}</b></span></div></div></button>`};
function folderList(c){
  if(!c.bs.length)return emptyBox('📁','No folders yet','Folders split your money inside each account, like Shopping or Travel.','<button class="chipbtn" data-ma="budget">Create folders</button>');
  const grp=(t,rows,bal)=>rows.length?`<h4 style="margin:14px 6px 6px">${t}${bal!=null?' · '+inr(bal)+' left':''}</h4><div class="group">${rows.map(bkRow).join('')}</div>`:'';
  const ids=c.accs.map(a=>a.ac.id);
  return c.accs.map(a=>grp(esc(a.ac.name),c.bs.filter(x=>x.bk.acc===a.ac.id),a.bal)).join('')+grp('No account',c.bs.filter(x=>!ids.includes(x.bk.acc)));
}
function updDots(t){const k=t.children.length,mx=t.scrollWidth-t.clientWidth,i=mx>0?Math.round(t.scrollLeft/mx*(k-1)):0;document.querySelectorAll('.mdots i').forEach((d,j)=>d.classList.toggle('on',j===i))}
document.addEventListener('scroll',e=>{const t=e.target;if(t&&t.classList&&t.classList.contains('mtop'))updDots(t)},true);
function renderMoneyBody(){
  applyRecur();
  const k=mSel,c=mCalc(k),mo=M.months[k],el=$('#money');
  const nav=`<div class="wk"><button id="mo-prev" aria-label="Previous month">‹</button><b>${mlabel(k)}</b><button id="mo-next" aria-label="Next month">›</button></div>`;
  if(!mo){
    el.innerHTML=nav+carryCard(k)+`<div class="empty" style="margin-top:26px"><div class="eart">${ART.wallet}</div><b>${carryOf(k)?'Or start fresh':'Set up this month'}</b>Enter your monthly salary or pocket money to start.</div>${(x=>x>0?`<div class="sm" style="text-align:center;margin:0 6px 10px">${inr(x)} spent so far. It counts once you create the month.</div>`:'')(mCalc(k).spent)}<div class="opts"><div class="srow"><span>Monthly income</span><input class="tin" id="mo-inc" type="number" inputmode="decimal" placeholder="0"></div></div><button class="pbtn" data-ma="create">Create month</button>${M.months[prevKey(k)]?'<button class="tbtn" data-ma="copy" style="color:var(--blue)">Copy last month’s budget</button>':''}${!M.accounts.length&&!M.buckets.length?'<button class="tbtn" data-ma="quick" style="color:var(--blue)">Use a quick-start template</button>':''}`;
    return;
  }
  const tdc=todayHTML(c),sp=pct(c.spent,c.income),un=c.unassigned,recent=c.tx.slice().sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:0).slice(0,8);
  const __sl=(el.querySelector('.mtop')||{}).scrollLeft||0;
  el.innerHTML=nav+`<div class="mtop two"><div class="mhero bud"><small>💰 My Budget</small><div class="mtot">${inr(c.income)}<span>total this month</span></div><div class="mrow${c.fam>0?' r3':''}"><div><span>Already spent</span><b>${inr(c.spent)}</b></div><div><span>Money remaining</span><b>${inr(c.remaining)}</b></div>${c.fam>0?`<div><span>From family</span><b>+${inr(c.fam)}</b></div>`:''}</div><div class="mbar"><i style="width:${sp}%"></i></div><div class="mpct"><span>${sp.toFixed(1)}% spent</span><span>${(c.income>0?100-sp:0).toFixed(1)}% remaining</span></div><div class="fliph">Tap for this week</div></div>${loanCards()}${cashCard()}</div><div class="mdots">${Array.from({length:2+(M.loans||[]).length},(_,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div>
   <button class="mchip ${Math.abs(un)<.5?'g':un>0?'o':'r'}" data-ma="budget">${chkTxt(un)}</button>
   ${loanBanner()}${subBanner()}${c.accs.length?`<div class="maccs">${c.accs.map(x=>`<div class="macc" style="--c:${x.ac.color}"><small>${esc(x.ac.name)}</small><b>${inr(x.bal)}</b></div>`).join('')}</div>`:''}
   ${tdc}<h2>Folders</h2>${folderList(c)}${goalsSection()}
   <h2>Recent expenses</h2>${recent.length?`<div class="group">${recent.map(txRow).join('')}</div>`:emptyBox('🧾','No expenses yet','Tap + to add your first one.')}
   <h2>Add and move</h2><div class="mgrid"><button data-ma="income"><span class="mi">${ni('plus')}</span>Add income</button><button data-ma="move"><span class="mi">${ni('swap')}</span>Move between folders</button><button data-ma="xf"><span class="mi">${ni('coin')}</span>Cash and account</button><button data-ma="rn"><span class="mi">${ni('scale')}</span>Reconcile balance</button></div>
   <h2>Plan ahead</h2><div class="mgrid"><button data-ma="budget"><span class="mi">${ni('calc')}</span>Budget and accounts</button><button data-ma="recur"><span class="mi">${ni('repeat')}</span>Recurring</button><button data-ma="subs"><span class="mi">${ni('refresh')}</span>Subscriptions</button><button data-ma="wish"><span class="mi">${ni('bag')}</span>Planned${(M.wish||[]).length?' ('+M.wish.length+')':''}</button><button data-ma="goals"><span class="mi">${ni('target')}</span>Savings goals</button><button data-ma="loan"><span class="mi">${ni('bank')}</span>Loans</button></div>
   <h2>People and review</h2><div class="mgrid"><button data-ma="udhar"><span class="mi">${ni('swap')}</span>Udhar</button><button data-ma="all"><span class="mi">${ni('list')}</span>All expenses</button><button data-ma="cal"><span class="mi">${ni('cal')}</span>Calendar</button><button data-ma="report"><span class="mi">${ni('chart')}</span>Reports</button></div>`;
  {const mt=el.querySelector('.mtop');if(mt&&__sl){mt.scrollLeft=__sl;updDots(mt)}}
  if(el.dataset.fresh==='1'){RING={};for(const k in NP)delete NP[k]}
  el.dataset.fresh='0';window.__flip=false;
  animNums(el);revealRings(el);
}
$('#money').addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;const a=b.dataset.ma;
  if(b.id==='mo-prev'){mSel=prevKey(mSel);renderMoney()}else if(b.id==='mo-next'){mSel=nextKey(mSel);renderMoney()}
  else if(b.dataset.day){mDay=b.dataset.day===ymd(new Date())?'':b.dataset.day;renderMoney()}else if(b.dataset.bk){bSel=b.dataset.bk;openSheet('mb')}else if(b.dataset.tx)openExp(b.dataset.tx);
  else if(a==='create'){M.months[mSel]={income:+$('#mo-inc').value||0,alloc:{}};saveM();renderMoney()}
  else if(a==='carry'||a==='nw'){openWizard(mSel)}
  else if(a==='copy'&&await tfConfirm('Copy last month\'s salary and folder budgets as if they were new money? If you only want to continue with what is left, tap "Continue" instead.')){const p=M.months[prevKey(mSel)];M.months[mSel]={income:p.income,alloc:Object.assign({},p.alloc)};saveM();renderMoney()}
  else if(a==='quick'){const A=[['Bank','#007aff'],['UPI','#34c759'],['Cash','#ff9500']].map(x=>({id:uid(),name:x[0],color:x[1]}));M.accounts=A;
    M.buckets=[['Family','spend',0],['Shopping','spend',0],['Travel','spend',1],['Miscellaneous','spend',2],['Savings','save',0]].map((x,i)=>({id:uid(),name:x[0],type:x[1],color:MCOL[i],acc:A[x[2]].id,locked:x[1]==='save',from:'',to:'',rule:''}));saveM();renderMoney()}
  else if(a==='budget')openSheet('ma');else if(a==='all'){$('#me-q').value='';openSheet('me')}else if(a==='udhar'){$('#u-cnt').checked=!!S.udharBal;uDue='';openSheet('mu')}else if(a==='income'){openExp('');X.kind='inc';X.fam=true;drawExp()}else if(a==='move'){T={f:'',t:''};drawMove();openSheet('mt')}else if(a==='recur')openSheet('mc');else if(a==='ck'){openSheet('cs')}else if(a==='rn'){RCS={acc:'',b:''};$('#rn-a').value='';openSheet('rn')}else if(a==='subs'){SBE='';fillSub(null);openSheet('sb')}else if(a==='cal'){const n=new Date();CAL={y:n.getFullYear(),m:n.getMonth(),sel:ymd(n)};openSheet('cal')}else if(a==='goals'){GE='';fillGoal(null);openSheet('sg')}else if(a==='xf'){XF={d:'tocash',acc:'',b:''};openSheet('mm')}else if(a==='lf'){LF=b.dataset.lid;openSheet('mf')}else if(a==='loan'){LE=null;fillLoan(null);openSheet('ml')}else if(a==='wish'){W={acc:'',b:''};openSheet('mw')}else if(a==='report')openSheet('mr');
});
$('#madd').addEventListener('click',()=>openExp(''));
$('#meye').addEventListener('click',()=>{S.hideAmt=!S.hideAmt;saveS();renderMoney()});

/* expense sheet with natural-language entry */
function parseExp(s){
  let t=' '+s.toLowerCase().replace(/₹|rs\.?|rupees?|inr/g,' ')+' ';const r={};
  if(/\b(kal|yesterday)\b/.test(t)){r.date=ymd(addDays(new Date(),-1));t=t.replace(/\b(kal|yesterday)\b/g,' ')}else t=t.replace(/\b(aaj|today)\b/g,' ');
  const m=t.match(/(\d+(?:[.,]\d+)?)\s*(k)?(?![a-z])/);if(m){r.amt=Math.round(parseFloat(m[1].replace(',',''))*(m[2]?1000:1)*100)/100;t=t.replace(m[0],' ')}
  const ac=M.accounts.find(a=>t.includes(a.name.toLowerCase())||(/gpay|google ?pay/.test(t)&&/google|gpay/.test(a.name.toLowerCase())));if(ac)r.acc=ac.id;
  const bk=M.buckets.find(b=>{const n=b.name.toLowerCase();return t.includes(n)||(n.length>4&&t.includes(n.slice(0,4)))});if(bk)r.b=bk.id;
  let d=t.replace(/\b(gpay|google ?pay|ko|diye|diya|spent|kharcha|kharch|from|for|ke|liye|se|paid)\b/g,' ');
  if(ac)d=d.replace(ac.name.toLowerCase(),' ');if(bk)d=d.replace(bk.name.toLowerCase(),' ').replace(bk.name.toLowerCase().slice(0,4),' ');
  d=d.replace(/\s+/g,' ').trim();r.desc=d?d[0].toUpperCase()+d.slice(1):(bk?bk.name:'');return r;
}
function openExp(id){
  const t=id&&M.tx.find(x=>x.id===id);X=t?Object.assign({},t):{id:'',amt:'',desc:'',b:'',acc:'',date:ymd(new Date()),kind:'exp'};
  if(t&&t.kind==='inc'){X.b=t.ib||'';X.acc=t.ia||''}if(!t)smartOpen();
  $('#mx-nl').value='';$('#mx-amt').value=X.amt||'';$('#mx-desc').value=X.desc||'';$('#mx-del').hidden=!t;$('#mx-h').textContent=t?'Edit expense':'Add expense';drawExp();openSheet('mx');
}
function kpPress(k){
  const el=$('#mx-amt');let v=String(el.value||'');
  if(k==='b')v=v.slice(0,-1);
  else if(k==='.'){if(v.includes('.'))return;v=(v||'0')+'.'}
  else{if(v==='0')v='';if(v.replace('.','').length>9||/\.\d{2}$/.test(v))return;v+=k}
  el.value=v;buzz(4);
}
function drawExp(){
  drawExtra();$('#mx-date-v').textContent=dateTxt(X.date);
  const inc=X.kind==='inc',bks=M.buckets.filter(b=>!X.acc||!b.acc||b.acc===X.acc).sort((a,b)=>(b.acc===X.acc?1:0)-(a.acc===X.acc?1:0));
  smartFolders(bks,inc);$('#mx-b').innerHTML=[['','None']].concat(bks.map(b=>[b.id,b.name+(!X.acc&&M.accounts.length>1&&b.acc?' · '+((M.accounts.find(a=>a.id===b.acc)||{}).name||''):'')])).map(x=>`<button data-b="${x[0]}" class="${X.b===x[0]?'on':''}">${esc(x[1])}</button>`).join('');
  $('#mx-ac-w').hidden=!M.accounts.length;if(inc)$('#mx-bw').hidden=!M.buckets.length;
  $('#mx-ac-w').querySelector('h4').textContent=inc?'Put this money in (account)':'Account';$('#mx-bw').querySelector('h4').textContent=inc?'Add to folder (optional)':'Folder';
  $('#mx-ac').innerHTML=[['','None']].concat(M.accounts.map(a=>[a.id,a.name])).map(x=>`<button data-a="${x[0]}" class="${X.acc===x[0]?'on':''}">${esc(x[1])}</button>`).join('');
  $('#mx-fam-w').hidden=!inc;$('#mx-fam-v').textContent=X.fam?'Yes':'No';
  const LS=(M.loans||[]).filter(l=>!l.dest);if(X.src==='loan'&&!LS.length)X.src='budget';
  const ls=X.src==='loan'&&!inc,cs=X.src==='cash'&&!inc;
  $('#mx-src-w').hidden=inc||!!X.id;$('#mx-src-loan').hidden=!LS.length;
  $('#mx-src').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.s===(ls?'loan':cs?'cash':'budget')));
  $('#mx-ln-w').hidden=!ls;
  if(ls){if(!LS.some(l=>l.id===X.ls))X.ls=LS[0].id;const L0=loanOf(X.ls);$('#mx-lns-w').hidden=LS.length<2;
    $('#mx-lns').innerHTML=LS.map(l=>`<button data-ls="${l.id}" class="${X.ls===l.id?'on':''}">${esc(l.name)}</button>`).join('');
    $('#mx-lf').innerHTML=[['','None']].concat((L0.folders||[]).map(f=>[f.id,f.name])).map(x=>`<button data-lf="${x[0]}" class="${(X.lf||'')===x[0]?'on':''}">${esc(x[1])}</button>`).join('');
    $('#mx-ac-w').hidden=true;$('#mx-bw').hidden=true;$('#mx-fq').innerHTML=''}
  if(cs){$('#mx-ac-w').hidden=true;$('#mx-bw').hidden=true;$('#mx-fq').innerHTML=''}
}
$('#mx-nl').addEventListener('input',e=>{const r=parseExp(e.target.value);if(r.amt!=null){X.amt=r.amt;$('#mx-amt').value=r.amt}if(r.desc!=null){X.desc=r.desc;$('#mx-desc').value=r.desc}if(r.acc)X.acc=r.acc;if(r.b){X.b=r.b;const k=bkOf(r.b);if(k&&k.acc)X.acc=k.acc}if(r.date)X.date=r.date;if(r.desc&&!r.b)applyLearn(r.desc);drawExp()});
$('#mx').addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.k){X.kind=b.dataset.k;if(X.kind==='inc')X.b='';else X.fam=false;drawExp()}else if(b.dataset.fq){const t=M.tx.find(y=>y.id===b.dataset.fq);if(t){X.amt=t.amt;X.desc=t.desc;X.b=t.b;$('#mx-amt').value=t.amt;$('#mx-desc').value=t.desc;drawExp()}}else if(b.dataset.b!==undefined){X.bt=1;X.sug='';X.b=b.dataset.b;const k=bkOf(X.b);if(k&&k.acc)X.acc=k.acc;drawExp()}else if(b.dataset.a!==undefined){X.acc=b.dataset.a;X.bt=0;X.sug='';const k=bkOf(X.b);if(k&&k.acc&&k.acc!==X.acc)X.b='';drawExp()}
  else if(b.id==='mx-fam'){X.fam=!X.fam;drawExp()}
  else if(b.dataset.kp!==undefined){kpPress(b.dataset.kp)}
  else if(b.dataset.s){X.src=b.dataset.s;drawExp()}else if(b.dataset.ls){X.ls=b.dataset.ls;X.lf='';drawExp()}else if(b.dataset.lf!==undefined){X.lf=b.dataset.lf;drawExp()}
  else if(b.id==='mx-date')openPick('date',X.date,v=>{X.date=v;drawExp()});
  else if(b.id==='mx-save'){
    X.amt=+$('#mx-amt').value||0;X.desc=$('#mx-desc').value.trim();if(!(X.amt>0)){$('#mx-amt').focus();return}if(!await lkOk(X.date))return;
    if(X.src==='loan'&&X.kind!=='inc'&&!X.id){saveLoanExp();return}
    if(X.src==='cash'&&X.kind!=='inc'&&!X.id){saveCashExp();return}
    const bk=X.kind==='inc'?null:bkOf(X.b);if(bk&&bk.locked&&!X.id&&!await tfConfirm('“'+bk.name+'” is locked money. Spend from it anyway?'))return;
    const old=X.id&&M.tx.find(t=>t.id===X.id);
    if(X.kind==='inc'){X.ib=X.b||'';X.ia=X.acc||'';X.b='';X.acc='';
      if(old&&old.ib)allocAdj(old.ib,mkey(old.date),-old.amt);if(X.ib)allocAdj(X.ib,mkey(X.date),X.amt)}
    else if(old&&old.kind==='inc'){
      if(old.ib)allocAdj(old.ib,mkey(old.date),-old.amt);
      delete old.ib;delete old.ia;delete old.fam;
      delete X.ib;delete X.ia;delete X.fam;
    }
    if(X.id)Object.assign(M.tx.find(t=>t.id===X.id),X);else{X.id=uid();M.tx.push(X)}
    saveM();buzz(10);renderMoney();closeTop();
    if(X.kind==='inc'&&X.ib){const k=bkOf(X.ib);if(k)flash(inr(X.amt)+' added to '+k.name)}
    if(X.lid)loanPaid(X);if(X.sid)subPaid(X);if(X.wid){M.wish=(M.wish||[]).filter(w=>w.id!==X.wid);saveM();renderMoney()}
    if(bk){const x=mCalc(mSel).bs.find(y=>y.bk.id===bk.id);if(x&&x.al>0){if(x.sp>x.al)flash(bk.name+': over budget by '+inr(x.sp-x.al));else if(x.sp/x.al>=.8)flash(bk.name+': '+Math.round(x.sp*100/x.al)+'% used, '+inr(x.rem)+' left')}}
  }
  else if(b.id==='mx-del'){const g0=M.tx.find(t=>t.id===X.id);if(g0&&!await lkOk(g0.date))return;if(!await sure('Delete '+(g0&&g0.desc?'“'+g0.desc+'”':'this '+(g0&&g0.kind==='inc'?'income':'expense'))+(g0?' ('+inr(g0.amt)+')':'')+'?'))return;const gone=M.tx.find(t=>t.id===X.id);if(gone){(M.trash=M.trash||[]).unshift({id:uid(),tx:gone,at:Date.now()});M.trash=M.trash.slice(0,200)}M.tx=M.tx.filter(t=>t.id!==X.id);if(gone&&gone.ib)allocAdj(gone.ib,mkey(gone.date),-gone.amt);if(gone&&gone.lid){const l=(M.loans||[]).find(x=>x.id===gone.lid);if(l)l.paid=(l.paid||[]).filter(p=>p.tx!==gone.id)}if(gone&&gone.sid){const s=(M.subs||[]).find(x=>x.id===gone.sid);if(s&&gone.spd&&gone.sidNext&&s.next===gone.sidAdvanced)s.next=gone.sidNext}
    saveM();renderMoney();closeTop();flash('Entry deleted','Undo',()=>{M.trash=(M.trash||[]).filter(z=>z.tx.id!==gone.id);M.tx.push(gone);if(gone.ib)allocAdj(gone.ib,mkey(gone.date),gone.amt);if(gone.lid)loanPaid(gone);if(gone.sid){const s=(M.subs||[]).find(x=>x.id===gone.sid);if(s&&gone.spd&&gone.sidAdvanced&&s.next===gone.sidNext)s.next=gone.sidAdvanced}saveM();renderMoney()})}
});

/* bucket detail: daily allowance, rule, plan items */
function drawBucket(){
  const bk=bkOf(bSel);if(!bk)return;const c=mCalc(mSel),x=c.bs.find(y=>y.bk.id===bk.id),ac=accOf(bk.acc),td=ymd(new Date());
  $('#mb-t').textContent=bk.name+(bk.locked?' 🔒':'');$('#mb-s').textContent=(ac?ac.name+' · ':'')+({spend:'Spending',save:'Savings',plan:'Plan'}[bk.type]||'Spending');
  let h=`<div class="stats"><div class="stat"><b>${inr(x.al)}</b><span>Budget</span></div><div class="stat"><b>${inr(x.sp)}</b><span>Spent</span></div><div class="stat"><b style="color:${x.rem<0?'var(--red)':'inherit'}">${inr(x.rem)}</b><span>Left</span></div></div><div class="pbar" style="margin:12px 4px"><i style="width:${pct(x.sp,x.al)}%;background:${x.sp>x.al?'var(--red)':bk.color}"></i></div>`;
  if(bk.from&&bk.to){const s=td>bk.from?td:bk.from,days=Math.max(1,Math.round((new Date(bk.to+'T00:00:00')-new Date(s+'T00:00:00'))/864e5)+1),per=x.rem/days,today=sum(c.tx.filter(t=>t.b===bk.id&&t.date===td),t=>t.amt);
    h+=`<div class="desc">📅 ${fmd(bk.from)} – ${fmd(bk.to)}<br><b>${inr(Math.max(0,per))}</b> a day for the next ${days} ${days===1?'day':'days'}. Today: ${inr(today)} spent${per>0&&today>per?' (above the daily amount)':''}.</div>`}
  if(bk.rule)h+=`<div class="desc">📌 ${esc(bk.rule)}</div>`;
  const items=M.plans[bk.id]||[];
  h+=`<h4>Plan items</h4>${items.length?`<div class="opts">${items.map(i=>`<div class="srow" style="gap:8px"><button class="chk${i.paid?' on':''}" data-pi="${i.id}" aria-label="Paid"></button><span style="flex:1;min-width:0${i.paid?';text-decoration:line-through;color:var(--sub)':''}">${esc(i.name)}</span><span class="v">${inr(i.amt)}</span><button data-pr="${i.id}" style="color:${i.tid?'var(--green)':'var(--blue)'};font-size:calc(12px*var(--fs));font-weight:600">${i.tid?'Reminder ✓':'Remind'}</button><button data-pd="${i.id}" style="color:var(--red);padding:0 2px" aria-label="Delete">✕</button></div>`).join('')}</div>`:''}<div class="opts" style="margin-top:8px"><div class="srow"><input class="tin" id="pl-n" maxlength="50" placeholder="Item, like Watch" style="text-align:left;width:60%"><input class="tin" id="pl-a" type="number" inputmode="decimal" placeholder="₹" style="width:30%"></div></div><button class="chipbtn" id="pl-add" style="margin:8px 4px 0">Add item</button>`;
  if(items.length){const unpaid=sum(items.filter(i=>!i.paid),i=>i.amt),d=x.rem-unpaid;h+=`<div class="desc">Listed ${inr(sum(items,i=>i.amt))} · still to pay ${inr(unpaid)}<br>${d>=0?inr(d)+' of the remaining budget is not assigned to items.':'<b style="color:var(--red)">Items exceed the remaining budget by '+inr(-d)+'.</b>'}</div>`}
  h+='<h4>Expenses</h4>'+histHTML(bk);
  $('#mb-body').innerHTML=h;
}
$('#mb').addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;const items=M.plans[bSel]=M.plans[bSel]||[];
  if(b.id==='mb-edit')openBk(bSel);else if(b.id==='mb-add'){openExp('');X.b=bSel;drawExp()}else if(b.dataset.tx)openExp(b.dataset.tx);
  else if(b.dataset.pi){const i=items.find(y=>y.id===b.dataset.pi);i.paid=!i.paid;
    if(i.paid)M.tx.push({id:uid(),date:ymd(new Date()),amt:i.amt,desc:i.name,b:bSel,acc:'',kind:'exp',pid:i.id});else M.tx=M.tx.filter(t=>t.pid!==i.id);saveM();drawBucket();renderMoney()}
  else if(b.dataset.pd&&await sure('Delete this plan item?')){M.tx=M.tx.filter(t=>t.pid!==b.dataset.pd);M.plans[bSel]=items.filter(y=>y.id!==b.dataset.pd);saveM();drawBucket();renderMoney()}
  else if(b.dataset.pr){const i=items.find(y=>y.id===b.dataset.pr);openPick('date',ymd(addDays(new Date(),1)),v=>{
    const t={id:uid(),done:false,title:'Order / pay: '+i.name,desc:'Money plan · '+(bkOf(bSel)||{}).name,category:'Task',date:v,start:null,end:null,tags:['money'],pri:null,rem:[1440,0],fired:[],subs:[]};
    tasks.push(t);Store.save(tasks);i.tid=t.id;saveM();drawBucket();render();flash('Reminder added to your tasks')})}
  else if(b.id==='pl-add'){const n=$('#pl-n').value.trim(),a=+$('#pl-a').value;if(!n||!(a>0)){$('#pl-n').focus();return}items.push({id:uid(),name:n,amt:a,paid:false});saveM();drawBucket()}
});

/* bucket editor */
function openBk(id){
  const bk=id&&bkOf(id),al=bk?(M.months[mSel]&&M.months[mSel].alloc[id])||0:'';
  K=bk?Object.assign({},bk,{al}):{id:'',name:'',type:'spend',color:MCOL[M.buckets.length%MCOL.length],acc:M.accounts[0]?M.accounts[0].id:'',locked:false,from:'',to:'',rule:'',al:''};
  $('#mk-h').textContent=bk?'Edit bucket':'New bucket';$('#mk-name').value=K.name;$('#mk-al').value=K.al;$('#mk-rule').value=K.rule||'';$('#mk-lock').checked=!!K.locked;$('#mk-del').hidden=!bk;drawBk();openSheet('mk');
}
function drawBk(){
  $('#mk-type').innerHTML=[['spend','Spending'],['save','Savings'],['plan','Plan']].map(x=>`<button data-t="${x[0]}" class="${K.type===x[0]?'on':''}">${x[1]}</button>`).join('');
  $('#mk-acc').innerHTML=[['','None']].concat(M.accounts.map(a=>[a.id,a.name])).map(x=>`<button data-a="${x[0]}" class="${K.acc===x[0]?'on':''}">${esc(x[1])}</button>`).join('');
  $('#mk-cols').innerHTML=MCOL.map(c=>`<button data-c="${c}" style="--c:${c}" class="${K.color===c?'on':''}" aria-label="Color"></button>`).join('');
  $('#mk-from-v').textContent=K.from?fullDate(K.from):'None';$('#mk-to-v').textContent=K.to?fullDate(K.to):'None';
}
$('#mk').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.t){K.type=b.dataset.t;if(K.type==='save')$('#mk-lock').checked=true;drawBk()}else if(b.dataset.a!==undefined){K.acc=b.dataset.a;drawBk()}else if(b.dataset.c){K.color=b.dataset.c;drawBk()}
  else if(b.id==='mk-from')openPick('date',K.from||ymd(new Date()),v=>{K.from=v||'';drawBk()},true);
  else if(b.id==='mk-to')openPick('date',K.to||K.from||ymd(new Date()),v=>{K.to=v||'';drawBk()},true);
  else if(b.id==='mk-save'){
    const n=$('#mk-name').value.trim();if(!n){$('#mk-name').focus();return}
    const bk=K.id?bkOf(K.id):null,o={name:n,type:K.type,color:K.color,acc:K.acc,locked:$('#mk-lock').checked,from:K.from,to:K.to,rule:$('#mk-rule').value.trim()},id=K.id||uid();
    if(bk)Object.assign(bk,o);else M.buckets.push(Object.assign({id,sm:mSel},o));
    (M.months[mSel]=M.months[mSel]||{income:0,alloc:{}}).alloc[id]=+$('#mk-al').value||0;saveM();buzz(10);renderMoney();closeTop();
  }
  else if(b.id==='mk-del'){openEnd('b',K.id)}
});

/* budget and accounts */
function drawBudget(){
  const c=mCalc(mSel),mo=M.months[mSel]||{income:0,alloc:{}},un=c.unassigned;
  $('#ma-inc').value=mo.income||'';$('#ma-chk').textContent=chkTxt(un);$('#ma-chk').style.color=Math.abs(un)<.5?'var(--green)':un>0?'var(--orange)':'var(--red)';
  $('#ma-bk').innerHTML=c.bs.map(x=>`<button class="srow" data-kb="${x.bk.id}"><span><i class="sd" style="background:${x.bk.color}"></i>${esc(x.bk.name)}</span><span class="v">${inr(x.al)}</span></button>`).join('');
  $('#ma-ac').innerHTML=M.accounts.map(a=>`<div class="srow"><input class="tin" data-ar="${a.id}" value="${esc(a.name)}" maxlength="30" style="text-align:left;width:auto;flex:1;min-width:0"><button data-ad="${a.id}" style="color:var(--red);padding:0 4px" aria-label="Delete account">✕</button></div>`).join('');
  $('#ma-copy').hidden=!M.months[prevKey(mSel)];$('#ma-carry').hidden=!carryOf(mSel);{const co=$('#ma-co');co.hidden=!mo.carry&&!mo.cf;if(!co.hidden)co.textContent=mo.cf?'Carried over from '+mname(mo.cf)+': '+inr(mo.carry||0)+'. It updates if last month changes.':''}
}
$('#ma-inc').addEventListener('input',e=>{(M.months[mSel]=M.months[mSel]||{income:0,alloc:{}}).income=+e.target.value||0;saveM();const un=mCalc(mSel).unassigned;$('#ma-chk').textContent=chkTxt(un);renderMoney()});
$('#ma').addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.kb)openBk(b.dataset.kb);else if(b.id==='ma-nb')openBk('');
  else if(b.id==='ma-aa'){const n=$('#ma-an').value.trim();if(!n){$('#ma-an').focus();return}{const ab=+$('#ma-ab').value||0,o={id:uid(),name:n,color:MCOL[M.accounts.length%MCOL.length],sm:mSel};if(ab>0){o.ob=true;o.open=ab}M.accounts.push(o);if(ab>0)syncOpen(mSel)}$('#ma-an').value='';$('#ma-ab').value='';saveM();drawBudget();renderMoney()}
  else if(b.dataset.ad){openEnd('a',b.dataset.ad)}
  else if(b.id==='ma-carry'){if(await tfConfirm('Set this month up again? Its accounts, folders and budgets will be replaced by the new setup. Your expenses and income entries stay.')){closeTop();setTimeout(()=>openWizard(mSel),400)}}
  else if(b.id==='ma-copy'&&await tfConfirm('Copy last month\'s salary and folder budgets as if they were new money?')){const p=M.months[prevKey(mSel)];M.months[mSel]={income:p.income,alloc:Object.assign({},p.alloc)};saveM();drawBudget();renderMoney()}
});
$('#ma').addEventListener('change',e=>{const el=e.target;if(el.dataset.ar){const a=accOf(el.dataset.ar),v=el.value.trim();if(a&&v){a.name=v;saveM();renderMoney()}else if(a)el.value=a.name}});

/* all expenses, udhar, reports */
function drawAll(){
  const q=$('#me-q').value.trim().toLowerCase(),L=M.tx.filter(t=>!q||((t.desc||'')+' '+((bkOf(t.b)||{}).name||'')).toLowerCase().includes(q)).sort((a,b)=>a.date<b.date?1:-1).slice(0,150);
  $('#me-list').innerHTML=L.map(txRow).join('');$('#me-n').textContent=L.length?L.length+(L.length===1?' entry':' entries'):'No expenses found';
}
$('#me-q').addEventListener('input',drawAll);$('#me-list').addEventListener('click',e=>{const b=e.target.closest('[data-tx]');if(b)openExp(b.dataset.tx)});
function moneyText(){
  const c=mCalc(mSel),sp=pct(c.spent,c.income);
  return '💰 My Budget ('+mlabel(mSel)+')\nTotal: '+inr(c.income)+'\nSpent: '+inr(c.spent)+' ('+sp.toFixed(1)+'%)\nRemaining: '+inr(c.remaining)+' ('+(c.income>0?100-sp:0).toFixed(1)+'%)\n\nBuckets\n'+c.bs.map(x=>'• '+x.bk.name+': '+inr(x.al)+' (spent '+inr(x.sp)+', left '+inr(x.rem)+')').join('\n')+(c.accs.length?'\n\nAccounts\n'+c.accs.map(x=>'• '+x.ac.name+': '+inr(x.bal)).join('\n'):'');
}
function drawReport(){
  const c=mCalc(mSel),by=c.bs.map(x=>({n:x.bk.name,v:x.sp,c:x.bk.color})).concat(c.unb?[{n:'No bucket',v:c.unb,c:'#8e8e93'}]:[]).filter(x=>x.v>0).sort((a,b)=>b.v-a.v),mx=Math.max(1,...by.map(x=>x.v));
  const days=[...Array(7)].map((_,i)=>{const k=ymd(addDays(new Date(),i-6));return{k,v:sum(M.tx.filter(t=>t.date===k&&t.kind!=='inc'),t=>t.amt)}}),dm=Math.max(1,...days.map(d=>d.v));
  const big=c.tx.filter(t=>t.kind!=='inc').sort((a,b)=>b.amt-a.amt)[0],[a]=mrange(mSel),el=Math.max(1,Math.round((Date.now()-new Date(a+'T00:00:00'))/864e5)+1);
  $('#mr-body').innerHTML=`<h4>Spending by bucket</h4>${by.length?`<div class="group">${by.map(x=>`<div class="sjr"><div class="sjt"><span><i class="sd" style="background:${x.c}"></i>${esc(x.n)}</span><em>${inr(x.v)} · ${Math.round(x.v*100/Math.max(1,c.spent))}%</em></div><div class="pbar"><i style="width:${x.v*100/mx}%;background:${x.c}"></i></div></div>`).join('')}</div>`:'<div class="sm" style="margin:0 6px">No spending recorded this month.</div>'}<h4>Last 7 days</h4><div class="bars">${days.map(d=>`<div><i style="height:${Math.max(4,d.v*100/dm)}%"></i><em>${new Date(d.k+'T00:00:00').toLocaleDateString('en-IN',{weekday:'narrow'})}</em></div>`).join('')}</div><div class="opts" style="margin-top:12px"><div class="srow"><span>Biggest expense</span><span class="v">${big?esc(big.desc||'Expense')+' · '+inr(big.amt):'–'}</span></div><div class="srow"><span>Average per day</span><span class="v">${inr(c.spent/el)}</span></div></div>`;
}
$('#mr-share').addEventListener('click',e=>{const b=e.currentTarget,t=moneyText();if(navigator.share)navigator.share({text:t}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>{b.textContent='Copied ✓';setTimeout(()=>b.textContent='Share',1500)}).catch(()=>tfPrompt('Copy:',t))});

/* Today | Upcoming switch and the anytime toggle in the editor */
$('#tseg').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&b.dataset.t!==tab){buzz(6);setTab(b.dataset.t)}});
$('#e-any').addEventListener('change',e=>{E.any=e.target.checked;if(!E.any&&!E.date)E.date=ymd(new Date());drawEdit()});


/* ===== loans ===== */
let LE=null,W={acc:'',b:''};
const lmKey=d=>d.getFullYear()+'-'+pad(d.getMonth()+1);
function loanDue(l){
  const paid=(l.paid||[]).map(p=>p.m),n=Math.max(1,+l.months||1),[y0,m0]=(l.start||lmKey(new Date())).split('-').map(Number);
  for(let i=0;i<n;i++){const d0=new Date(y0,m0-1+i,1),k=lmKey(d0);if(paid.includes(k))continue;
    const last=new Date(d0.getFullYear(),d0.getMonth()+1,0).getDate();
    return{k,date:new Date(d0.getFullYear(),d0.getMonth(),Math.min(+l.day||1,last))}}
  return null;
}
const loanTotal=l=>(+l.emi||0)*(+l.months||0)||+l.total||0,loanPaidAmt=l=>sum(l.paid||[],p=>+p.amt||0),loanLeft=l=>Math.max(0,loanTotal(l)-loanPaidAmt(l));
const loanOf=id=>(M.loans||[]).find(l=>l.id===id);
let LF='';
function calcEmi(p,r,n){if(!(p>0&&n>0))return 0;const i=r/1200;return Math.round(i>0?p*i/(1-Math.pow(1+i,-n)):p/n)}
function readLoan(){
  const p=+$('#ml-p').value||0,rc=+$('#ml-r').value||0,rt=+$('#ml-i').value||0,m=Math.round(+$('#ml-m').value||0);
  let em=+$('#ml-e').value||0,auto=false;if(!em){em=calcEmi(p||rc,rt,m);auto=em>0}
  return{p,rc,rt,m,em,auto,d:Math.min(31,Math.max(0,Math.round(+$('#ml-d').value||0))),st:$('#ml-s').value||lmKey(new Date()),n:$('#ml-n').value.trim()};
}
function updCalc(){
  const o=readLoan(),tot=o.em*o.m,got=o.rc||o.p;
  $('#ml-calc').textContent=tot>0?(o.auto?'Monthly payment (auto): '+inr(o.em)+' · ':'')+'Total to repay: '+inr(tot)+(got>0&&tot>got?' · Extra you pay: '+inr(tot-got):''):'';
}
$('#ml').addEventListener('input',e=>{if(e.target.id&&e.target.id.startsWith('ml-'))updCalc()});
function loanCards(){
  return (M.loans||[]).map(l=>{const rec=+l.received||+l.principal||0,sp=sum(l.exp||[],e=>+e.amt||0),tot=loanTotal(l),np=(l.paid||[]).length,u=loanDue(l);
    return `<button class="mhero lhero" data-ma="lf" data-lid="${l.id}"><small>${ni('bank')} ${esc(l.name)}${l.rate?' · '+l.rate+'% interest':''}</small><div class="mtot">${inr(loanLeft(l))}<span>left to repay</span></div><div class="mrow"><div><span>Received</span><b>${inr(rec)}</b></div>${l.dest?`<div><span>Added to</span><b style="font-size:calc(14px*var(--fs))">${esc((accOf(l.dest.acc)||{}).name||'No account')} · ${esc((bkOf(l.dest.b)||{}).name||'No folder')}</b></div>`:`<div><span>Left to spend</span><b>${inr(rec-sp)}</b></div>`}<div><span>Monthly</span><b>${inr(l.emi)}</b></div><div><span>Total to repay</span><b>${inr(tot)}</b></div></div><div class="mbar"><i style="width:${pct(loanPaidAmt(l),tot)}%"></i></div><div class="mpct"><span>${np}/${+l.months||0} paid</span><span>${u?'Next: '+fmd(ymd(u.date)):'All paid 🎉'}</span></div></button>`}).join('');
}
function saveLoanExp(){
  const l=loanOf(X.ls);if(!l){flash('Choose a loan');return}l.exp=l.exp||[];
  if(X.leid&&l.exp.find(y=>y.id===X.leid))Object.assign(l.exp.find(y=>y.id===X.leid),{amt:X.amt,desc:X.desc,date:X.date,f:X.lf||''});else l.exp.push({id:uid(),amt:X.amt,desc:X.desc,date:X.date,f:X.lf||''});saveM();buzz(10);renderMoney();closeTop();
  const f=(l.folders||[]).find(y=>y.id===X.lf);if(f){const sp=sum(l.exp.filter(e=>e.f===f.id),e=>+e.amt||0);if(sp>(+f.amt||0))flash(f.name+': over by '+inr(sp-(+f.amt||0)))}
}
function drawLoanF(){
  const l=loanOf(LF);if(!l)return;l.folders=l.folders||[];l.exp=l.exp||[];
  const rec=+l.received||+l.principal||0,sp=sum(l.exp,e=>+e.amt||0),al=sum(l.folders,f=>+f.amt||0);
  $('#mf-t').textContent=l.name;$('#mf-add').hidden=!!l.dest;$('#mf-s').textContent='Received '+inr(rec)+' · spent '+inr(sp)+' · left '+inr(rec-sp);
  const fr=l.folders.map(f=>{const s2=sum(l.exp.filter(e=>e.f===f.id),e=>+e.amt||0),a=+f.amt||0;
    return `<div class="srow" style="gap:10px"><span style="min-width:0"><b>${esc(f.name)}</b><br><small style="color:${s2>a?'var(--red)':'var(--sub)'}">${inr(s2)} spent of ${inr(a)} · ${inr(a-s2)} left</small></span><button data-fd="${f.id}" style="color:var(--red)" aria-label="Delete folder">✕</button></div>`}).join('');
  const nf=sum(l.exp.filter(e=>!e.f||!l.folders.some(f=>f.id===e.f)),e=>+e.amt||0);
  let h='<h4 style="margin:6px 6px">Folders</h4>'+(fr||nf?`<div class="group">${fr}${nf?`<div class="srow"><span>No folder</span><b>${inr(nf)}</b></div>`:''}</div>`:emptyBox('📂','No folders for this loan','Split the loan money into folders like Trip or Food.'));
  if(al!==rec&&l.folders.length)h+=`<div class="sm" style="margin:6px">${al<rec?inr(rec-al)+' not in any folder yet':'Folders add up to '+inr(al-rec)+' more than you received'}</div>`;
  const ex=l.exp.slice().sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:0);
  h+='<h4 style="margin:14px 6px 6px">Loan expenses</h4>'+(ex.length?`<div class="group">${ex.map(e=>{const f=l.folders.find(y=>y.id===e.f);return `<div class="srow" style="gap:10px"><span style="min-width:0"><b>${esc(e.desc||'Expense')}</b><br><small style="color:var(--sub)">${f?esc(f.name)+' · ':''}${fmd(e.date)}</small></span><span style="display:flex;gap:10px;align-items:center"><b>${inr(e.amt)}</b><button data-ed="${e.id}" style="color:var(--red)" aria-label="Delete">✕</button></span></div>`}).join('')}</div>`:emptyBox('🧾','No loan expenses yet',''));
  $('#mf-body').innerHTML=h;
}
$('#mf').addEventListener('click',async e=>{
  const b=e.target.closest('button'),l=loanOf(LF);if(!b||!l)return;
  if(b.id==='mf-add'){openExp('');X.src='loan';X.ls=LF;drawExp()}
  else if(b.id==='mf-fa'){const n=$('#mf-n').value.trim(),a=+$('#mf-a').value||0;if(!n){$('#mf-n').focus();return}l.folders=l.folders||[];l.folders.push({id:uid(),name:n,amt:a});$('#mf-n').value='';$('#mf-a').value='';saveM();drawLoanF();renderMoney()}
  else if(b.dataset.fd&&await sure('Delete this folder? Its expenses stay, with no folder.')){l.folders=l.folders.filter(f=>f.id!==b.dataset.fd);l.exp.forEach(x=>{if(x.f===b.dataset.fd)x.f=''});saveM();drawLoanF()}
  else if(b.dataset.ed&&await sure('Delete this loan expense?')){l.exp=l.exp.filter(x=>x.id!==b.dataset.ed);saveM();drawLoanF();renderMoney()}
});
function loanDays(dd){const t=new Date();t.setHours(0,0,0,0);return Math.round((dd-t)/864e5)}
function loanBanner(){
  return (M.loans||[]).map(l=>({l,u:loanDue(l)})).filter(x=>x.u&&loanDays(x.u.date)<=5).sort((a,b)=>a.u.date-b.u.date).map(({l,u})=>{
    const d=loanDays(u.date),t=d<0?'overdue by '+(-d)+(d===-1?' day':' days'):d===0?'due today':d===1?'due tomorrow':'due in '+d+' days';
    return `<button class="mchip ${d<0?'r':'o'}" data-ma="loan" style="margin-top:8px">${esc(l.name)}: ${inr(l.emi)} ${t}</button>`}).join('');
}
function loanAlerts(){
  const out=[],now=Date.now();
  (M.loans||[]).forEach((l,i)=>{const u=loanDue(l);if(!u)return;
    [[3,'in 3 days'],[1,'tomorrow'],[0,'today']].forEach(([b,w],j)=>{const d=new Date(u.date);d.setDate(d.getDate()-b);d.setHours(9,0,0,0);
      if(d.getTime()>now)out.push({id:899800000+i*10+j,title:'Loan payment due '+w,body:l.name+': '+inr(l.emi),at:d.getTime()})})});
  return out;
}
function loanPaid(t){
  const l=(M.loans||[]).find(x=>x.id===t.lid);if(!l)return;l.paid=l.paid||[];
  if(!l.paid.some(p=>p.tx===t.id))l.paid.push({m:t.lm,tx:t.id,amt:t.amt});else l.paid.find(p=>p.tx===t.id).amt=t.amt;
  saveM();if(stack.includes('ml'))drawLoans();renderMoney();
}
let LD={acc:'',b:''};
function drawDest(){
  $('#ml-dest-w').hidden=!!LE;
  $('#ml-dac').innerHTML=[['','Loan box only']].concat(M.accounts.map(a=>[a.id,a.name])).map(x=>`<button data-da="${x[0]}" class="${LD.acc===x[0]?'on':''}">${esc(x[1])}</button>`).join('');
  $('#ml-dfw').hidden=!LD.acc;
  $('#ml-dfo').innerHTML=M.buckets.filter(b=>b.acc===LD.acc).map(b=>`<button data-db="${b.id}" class="${LD.b===b.id?'on':''}">${esc(b.name)}</button>`).join('')||'<span class="sm">No folders in this account yet. Create one in Budget and accounts.</span>';
}
function fillLoan(l){
  $('#ml-n').value=l?l.name:'';$('#ml-p').value=l?(l.principal||''):'';$('#ml-r').value=l?(l.received||''):'';$('#ml-i').value=l?(l.rate||''):'';$('#ml-e').value=l?l.emi:'';$('#ml-d').value=l?l.day:'';$('#ml-m').value=l?l.months:'';$('#ml-s').value=l?l.start:lmKey(new Date());$('#ml-del').hidden=!l;updCalc();LD={acc:'',b:''};drawDest();
}
function drawLoans(){
  const L=M.loans||[];
  $('#ml-list').innerHTML=L.length?L.map(l=>{const u=loanDue(l),d=u?loanDays(u.date):0;
    return `<div class="group" style="padding:14px;margin-bottom:10px"><div class="mbt"><span><b>${esc(l.name)}</b></span><em>${(l.paid||[]).length}/${+l.months||0} paid</em></div><div class="pbar" style="margin:8px 0"><i style="width:${pct(loanPaidAmt(l),loanTotal(l))}%;background:var(--blue)"></i></div><div class="sm">Left to repay: <b>${inr(loanLeft(l))}</b>${u?` · Next: ${inr(l.emi)} on ${fmd(ymd(u.date))} (${d<0?'overdue':d===0?'today':'in '+d+(d===1?' day':' days')})`:' · All payments done 🎉'}</div><div class="sm">Total to repay: <b>${inr(loanTotal(l))}</b>${l.rate?' · Interest '+l.rate+'%':''}</div><div class="mini" style="gap:14px;margin-top:8px">${u?`<button data-lp="${l.id}">Pay now</button>`:''}<button data-lo="${l.id}">Folders and spending</button><button data-le="${l.id}">Edit</button></div></div>`}).join(''):emptyBox('🏦','No loans yet','Add a loan to track payments and due dates.','<button class="chipbtn" id="ml-first">Add your first loan</button>');
  $('#ml-fh').textContent=LE?'Edit loan':'Add a loan';
}
$('#ml').addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='ml-first'){$('#ml-n').focus()}
  else if(b.dataset.lp){const l=M.loans.find(x=>x.id===b.dataset.lp),u=l&&loanDue(l);if(!u)return;
    openExp('');X.amt=+l.emi||'';X.desc='EMI · '+l.name;X.lid=l.id;X.lm=u.k;$('#mx-amt').value=X.amt;$('#mx-desc').value=X.desc;drawExp()}
  else if(b.dataset.da!==undefined){LD.acc=b.dataset.da;LD.b='';drawDest()}else if(b.dataset.db!==undefined){LD.b=b.dataset.db;drawDest()}
  else if(b.dataset.lo){LF=b.dataset.lo;openSheet('mf')}
  else if(b.dataset.le){LE=b.dataset.le;fillLoan(M.loans.find(x=>x.id===LE));drawLoans();$('#ml-n').scrollIntoView({block:'center'})}
  else if(b.id==='ml-save'){
    const r=readLoan();
    if(!r.n){$('#ml-n').focus();return}if(!(r.em>0)){$('#ml-e').focus();return}if(!r.d){$('#ml-d').focus();return}if(!(r.m>0)){$('#ml-m').focus();return}
    const o={name:r.n,principal:r.p||r.rc,received:r.rc||r.p,rate:r.rt,emi:r.em,day:r.d,months:r.m,start:r.st,total:r.em*r.m};
    if(LE){
      const old=M.loans.find(x=>x.id===LE);
      if(old&&old.dest){
        const receipt=M.tx.find(t=>t.lr===old.id);
        if(receipt){
          if(!await lkOk(receipt.date))return;
          const delta=(+o.received||0)-(+receipt.amt||0);
          if(delta&&old.dest.b&&bkOf(old.dest.b))allocAdj(old.dest.b,mkey(receipt.date),delta);
          receipt.amt=+o.received||0;receipt.desc='Loan received · '+o.name;receipt.acc=old.dest.acc||'';
        }else if((+o.received||0)!==(+old.received||+old.principal||0)){
          flash('The linked loan receipt is missing. Restore it before changing the received amount.');return;
        }
      }
      if(old)Object.assign(old,o);
    }else{
      const nl=Object.assign({id:uid(),paid:[],folders:[],exp:[]},o),amt=+nl.received||0;
      if(LD.acc&&amt>0){if(!LD.b){flash('Pick a folder in that account');return}
        const k=mkey(),mo=M.months[k]=M.months[k]||{};mo.alloc=mo.alloc||{};mo.alloc[LD.b]=(mo.alloc[LD.b]||0)+amt;
        M.tx.push({id:uid(),amt,desc:'Loan received · '+nl.name,b:'',acc:LD.acc,date:ymd(new Date()),kind:'inc',lr:nl.id});nl.dest={acc:LD.acc,b:LD.b}}
      M.loans.push(nl)}
    LE=null;saveM();fillLoan(null);drawLoans();renderMoney();flash('Loan saved')}
  else if(b.id==='ml-del'&&await sure('Delete this loan? Payments already logged stay in your expenses.')){
    const old=M.loans.find(x=>x.id===LE);if(!old)return;
    const receipt=M.tx.find(t=>t.lr===old.id);
    if(receipt&&!await lkOk(receipt.date))return;
    M.loans=M.loans.filter(x=>x.id!==LE);
    if(receipt){if(old.dest&&old.dest.b&&bkOf(old.dest.b))allocAdj(old.dest.b,mkey(receipt.date),-receipt.amt);M.tx=M.tx.filter(t=>t.id!==receipt.id)}
    LE=null;saveM();fillLoan(null);drawLoans();renderMoney();flash('Loan deleted')}
});
/* ===== cash ===== */
const cashLog=()=>{M.cash=M.cash||{log:[]};M.cash.log=M.cash.log||[];return M.cash.log};
const cashBal=()=>sum(cashLog(),e=>+e.amt||0);
function cashCard(){
  const lg=cashLog(),inn=sum(lg.filter(e=>e.amt>0),e=>e.amt),out=sum(lg.filter(e=>e.amt<0),e=>-e.amt);
  return `<button class="mhero lhero chero" data-ma="ck"><small>${ni('coin')} Cash</small><div class="mtot">${inr(inn-out)}<span>in hand</span></div><div class="mrow"><div><span>Cash added</span><b>${inr(inn)}</b></div><div><span>Cash spent</span><b>${inr(out)}</b></div></div></button>`;
}
function saveCashExp(){
  cashLog().push({id:uid(),amt:-X.amt,desc:X.desc||'Cash expense',date:X.date});saveM();buzz(10);renderMoney();closeTop();
  if(cashBal()<0)flash('Cash is now '+inr(cashBal())+'. Add the cash you have.');
}
function drawCash(){
  const lg=cashLog();$('#cs-s').textContent='In hand: '+inr(cashBal());
  const rows=lg.slice().reverse().sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:0);
  $('#cs-list').innerHTML=rows.length?`<div class="group">${rows.map(e=>`<div class="srow" style="gap:10px"><span style="min-width:0"><b>${esc(e.desc||'')}</b><br><small style="color:var(--sub)">${fmd(e.date)}</small></span><span style="display:flex;gap:10px;align-items:center"><b style="color:${e.amt<0?'var(--red)':'var(--green)'}">${e.amt<0?'-':'+'}${inr(Math.abs(e.amt))}</b><button data-kd="${e.id}" style="color:var(--red)" aria-label="Delete">✕</button></span></div>`).join('')}</div>`:emptyBox('💵','No cash yet','Add the cash you have, then spend from it.');
}
$('#cs').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='cs-in'){const a=+$('#cs-a').value||0;if(!(a>0)){$('#cs-a').focus();return}cashLog().push({id:uid(),amt:a,desc:$('#cs-n').value.trim()||'Cash added',date:ymd(new Date())});$('#cs-a').value='';$('#cs-n').value='';saveM();drawCash();renderMoney()}
  else if(b.id==='cs-ex'){openExp('');X.src='cash';drawExp()}
  else if(b.dataset.kd)delCash(b.dataset.kd);
  else if(b.id==='cs-mv'){XF={d:'tocash',acc:'',b:''};openSheet('mm')}
});
/* ===== move money ===== */
let XF={d:'tocash',acc:'',b:''};
async function delCash(id){
  const lg=cashLog(),e=lg.find(x=>x.id===id);if(!e)return;
  if(!e.mv&&!await sure('Delete this cash entry?'))return;
  if(e.mv){if(cashBal()-e.amt<-.001){flash('Delete the later cash entries first, or cash would go below zero');return}
    if(!await tfConfirm('This also reverses the move on your account. Continue?'))return;
    const mo=M.months[e.mv.k]=M.months[e.mv.k]||{};mo.alloc=mo.alloc||{};mo.alloc[e.mv.b]=(mo.alloc[e.mv.b]||0)-e.mv.d;M.tx=M.tx.filter(t=>t.id!==e.mv.tx)}
  M.cash.log=lg.filter(x=>x.id!==id);saveM();drawCash();renderMoney();
}
function drawXfer(){
  const c=mCalc(mkey()),bks=M.buckets.filter(b=>!XF.acc||!b.acc||b.acc===XF.acc),x=XF.b&&c.bs.find(y=>y.bk.id===XF.b);
  $('#mm-d').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.d===XF.d));
  $('#mm-ac').innerHTML=M.accounts.map(a=>`<button data-a="${a.id}" class="${XF.acc===a.id?'on':''}">${esc(a.name)}</button>`).join('')||'<span class="sm">Create an account first.</span>';
  $('#mm-b').innerHTML=bks.map(b=>`<button data-b="${b.id}" class="${XF.b===b.id?'on':''}">${esc(b.name)}</button>`).join('')||'<span class="sm">No folders yet.</span>';
  $('#mm-i').textContent=(x?x.bk.name+' has '+inr(x.rem)+' left · ':'')+'Cash in hand: '+inr(cashBal());
}
$('#mm').addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.d){XF.d=b.dataset.d;drawXfer()}
  else if(b.dataset.a!==undefined){XF.acc=b.dataset.a;const k=bkOf(XF.b);if(k&&k.acc&&k.acc!==XF.acc)XF.b='';drawXfer()}
  else if(b.dataset.b!==undefined){XF.b=b.dataset.b;const k=bkOf(XF.b);if(k&&k.acc)XF.acc=k.acc;drawXfer()}
  else if(b.id==='mm-go'){
    const amt=+$('#mm-a').value||0,bk=bkOf(XF.b),to=XF.d==='tocash';
    if(!(amt>0)){$('#mm-a').focus();return}
    if(!bk){flash('Choose the account and folder');return}
    const ac=accOf(XF.acc||bk.acc),k=mkey(),x=mCalc(k).bs.find(y=>y.bk.id===bk.id);
    if(!await lkOk(k))return;
    if(to&&x&&amt>x.rem+.001){flash(bk.name+' only has '+inr(x.rem)+' left');return}
    if(!to&&amt>cashBal()+.001){flash('You only have '+inr(cashBal())+' in cash');return}
    const mo=M.months[k]=M.months[k]||{};mo.alloc=mo.alloc||{};const dlt=to?-amt:amt;mo.alloc[bk.id]=(mo.alloc[bk.id]||0)+dlt;
    const id=uid(),note=$('#mm-n').value.trim(),td=ymd(new Date());
    M.tx.push({id,amt:dlt,desc:(to?'Moved to cash':'Added from cash')+' · '+bk.name,b:'',acc:ac?ac.id:'',date:td,kind:'inc',mv:1});
    cashLog().push({id:uid(),amt:-dlt,desc:note||((to?'From ':'To ')+(ac?ac.name+' · ':'')+bk.name),date:td,mv:{tx:id,b:bk.id,d:dlt,k}});
    $('#mm-a').value='';$('#mm-n').value='';saveM();buzz(10);renderMoney();if(stack.includes('cs'))drawCash();closeTop();flash('Moved '+inr(amt)+(to?' to cash':' from cash'));
  }
});
/* ===== extras: income destination, calendar, goals, greeting, number animation ===== */
function allocAdj(b,k,d){const mo=M.months[k]=M.months[k]||{};mo.alloc=mo.alloc||{};mo.alloc[b]=(mo.alloc[b]||0)+d}
let CAL={y:new Date().getFullYear(),m:new Date().getMonth(),sel:ymd(new Date())};
const kfmt=n=>n>=100000?(n/100000).toFixed(1).replace('.0','')+'L':n>=1000?(n/1000).toFixed(n>=10000?0:1).replace('.0','')+'k':String(Math.round(n));
let SPD={v:'',m:null};
function txByDate(){const v=dver+':'+M.tx.length;if(SPD.v!==v||!SPD.m){const m=new Map();for(const t of M.tx){if(t.kind==='inc')continue;let a=m.get(t.date);if(!a)m.set(t.date,a=[]);a.push(t)}SPD={v,m}}return SPD.m}
function spendOnDay(ds){
  const out=[];
  (txByDate().get(ds)||[]).forEach(t=>{const b=bkOf(t.b);out.push({d:t.desc||'Expense',a:+t.amt||0,s:'Budget',f:b?b.name:''})});
  (M.loans||[]).forEach(l=>(l.exp||[]).filter(e=>e.date===ds).forEach(e=>{const f=(l.folders||[]).find(y=>y.id===e.f);out.push({d:e.desc||'Loan expense',a:+e.amt||0,s:'Loan',f:f?f.name:''})}));
  cashLog().filter(e=>e.amt<0&&!e.mv&&e.date===ds).forEach(e=>out.push({d:e.desc||'Cash expense',a:-e.amt,s:'Cash',f:''}));
  return out;
}
function drawCal(){
  const y=CAL.y,m=CAL.m,first=new Date(y,m,1),days=new Date(y,m+1,0).getDate(),lead=(first.getDay()+6)%7,td=ymd(new Date()),tot={};let mt=0,mx=0;
  for(let d=1;d<=days;d++){const ds=y+'-'+pad(m+1)+'-'+pad(d),a=sum(spendOnDay(ds),e=>e.a);tot[ds]=a;mt+=a;if(a>mx)mx=a}
  $('#cal-t').textContent=first.toLocaleDateString('en-IN',{month:'long',year:'numeric'});
  const busy=Object.entries(tot).sort((a,b)=>b[1]-a[1])[0];
  $('#cal-s').textContent=mt>0?'Spent '+inr(mt)+' this month'+(busy&&busy[1]>0?' · biggest day '+fmd(busy[0])+' ('+inr(busy[1])+')':''):'Nothing spent this month';
  const evOn=(x,ds)=>x.date===ds||(ds>x.date&&((x.rep==='weekly'&&new Date(ds+'T00:00:00').getDay()===new Date(x.date+'T00:00:00').getDay())||(x.rep==='monthly'&&ds.slice(8)===x.date.slice(8)))),
    tkOn=(t,ds)=>t.date===ds||(!!t.repeat&&t.date<ds&&(t.repeat==='monthly'?((t.days&&t.days[0])||+t.date.slice(8))===+ds.slice(8):effDays(t).includes(new Date(ds+'T00:00:00').getDay()))),
    EVS=jget('tf_events',[]),dd=ds=>(tasks.some(t=>tkOn(t,ds))?'<i></i>':'')+(EVS.some(x=>evOn(x,ds))?'<i class="e"></i>':'');
  CAL.tk=tkOn;CAL.ev=evOn;
  let g='<i></i>'.repeat(lead);
  for(let d=1;d<=days;d++){const ds=y+'-'+pad(m+1)+'-'+pad(d),a=tot[ds];g+=`<button class="cald${ds===CAL.sel?' on':''}${ds===td?' td':''}" data-cd="${ds}" style="--h:${mx>0?(a/mx).toFixed(2):0}"><span>${d}</span><small>${a>0?kfmt(a):''}</small><em>${dd(ds)}</em></button>`}
  $('#cal-g').innerHTML=g;
  const L=spendOnDay(CAL.sel),TK=tasks.filter(t=>tkOn(t,CAL.sel)).sort((x,y)=>(x.start||'99').localeCompare(y.start||'99')),EV=EVS.filter(x=>evOn(x,CAL.sel));
  $('#cal-dt').textContent=fmd(CAL.sel)+(L.length?' · '+inr(sum(L,e=>e.a)):'');
  const sec=(h,r)=>r?`<h2 style="margin:12px 4px 6px;font-size:calc(13px*var(--fs));color:var(--sub);font-weight:600">${h}</h2><div class="group">${r}</div>`:'';
  const tr=TK.map(t=>`<div class="srow" style="gap:10px"><span style="min-width:0"><b style="${t.done&&t.date===CAL.sel?'opacity:.5;text-decoration:line-through':''}">${esc(t.title)}</b><br><small style="color:var(--sub)">${t.start?t12(t.start):'Anytime'}${t.repeat?' · repeats':''}</small></span><b style="color:var(--blue)">${t.done&&t.date===CAL.sel?'Done':''}</b></div>`).join('');
  const er=EV.map(x=>`<div class="srow" style="gap:10px"><span style="min-width:0"><b>${esc(x.title)}</b><br><small style="color:var(--sub)">${x.s?t12(x.s):'All day'}</small></span></div>`).join('');
  const sr=L.map(e=>`<div class="srow" style="gap:10px"><span style="min-width:0"><b>${esc(e.d)}</b><br><small style="color:var(--sub)">${e.s}${e.f?' · '+esc(e.f):''}</small></span><b>${inr(e.a)}</b></div>`).join('');
  $('#cal-l').innerHTML=(tr||er||sr)?sec('Tasks',tr)+sec('Events',er)+sec('Spending',sr):emptyBox('📅','Nothing planned','No tasks, events or spending on this day.');
}
$('#cal').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='cal-p'||b.id==='cal-n'){const d=new Date(CAL.y,CAL.m+(b.id==='cal-p'?-1:1),1),now=new Date();CAL.y=d.getFullYear();CAL.m=d.getMonth();CAL.sel=(CAL.y===now.getFullYear()&&CAL.m===now.getMonth())?ymd(now):ymd(d);drawCal()}
  else if(b.dataset.cd){CAL.sel=b.dataset.cd;drawCal()}
});
let GE='';
const goalPct=g=>g.target>0?Math.min(100,Math.round((+g.saved||0)/g.target*100)):0;
function goalsSection(){
  const L=M.goals||[];if(!L.length)return '';
  return `<h2>Savings goals</h2><div class="group">${L.slice(0,3).map(g=>`<button class="mb" data-ma="goals"><div class="mbt"><span>${ni('target')} ${esc(g.name)}</span><em>${inr(g.saved||0)} / ${inr(g.target)}</em></div><div class="pbar"><i style="width:${goalPct(g)}%;background:var(--green)"></i></div></button>`).join('')}</div>`;
}
function drawGoals(){
  const L=M.goals||[],td=new Date();td.setHours(0,0,0,0);
  $('#sg-s').textContent=L.length?'Goal money is tracked here, separate from your budget.':'';
  $('#sg-list').innerHTML=L.length?L.map(g=>{const sv=+g.saved||0,left=Math.max(0,g.target-sv),done=sv>=g.target;let dl='';
    if(g.date&&!done){const days=Math.ceil((new Date(g.date+'T00:00:00')-td)/864e5);dl=days<0?' · date passed':' · '+days+(days===1?' day':' days')+' left'+(days>0?' · save '+inr(Math.ceil(left/Math.max(1,days/30.4)))+'/month':'')}
    return `<div class="group" style="padding:14px;margin-bottom:10px"><div class="mbt"><span><b>${ni('target')} ${esc(g.name)}</b></span><em>${goalPct(g)}%</em></div><div class="pbar" style="margin:8px 0"><i style="width:${goalPct(g)}%;background:var(--green)"></i></div><div class="sm">${inr(sv)} of ${inr(g.target)}${done?' · 🎉 Goal reached':' · '+inr(left)+' to go'}${dl}</div><div class="mini" style="gap:14px;margin-top:8px"><button data-ga="${g.id}">Add money</button><button data-gt="${g.id}">Take out</button><button data-ge="${g.id}">Edit</button></div></div>`}).join(''):emptyBox('🎯','No goals yet','Save for something specific, like a trip or a new phone.','<button class="chipbtn" id="sg-first">Create a goal</button>');
  $('#sg-fh').textContent=GE?'Edit goal':'New goal';
}
function fillGoal(g){$('#sg-n').value=g?g.name:'';$('#sg-t').value=g?g.target:'';$('#sg-a').value=g?(g.saved||''):'';$('#sg-d').value=g?(g.date||''):'';$('#sg-del').hidden=!g}
$('#sg').addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='sg-first'){$('#sg-n').focus()}
  else if(b.id==='sg-save'){const n=$('#sg-n').value.trim(),t=+$('#sg-t').value||0,a=Math.max(0,+$('#sg-a').value||0);if(!n){$('#sg-n').focus();return}if(!(t>0)){$('#sg-t').focus();return}
    const o={name:n,target:t,saved:a,date:$('#sg-d').value||''};M.goals=M.goals||[];
    if(GE)Object.assign(M.goals.find(g=>g.id===GE),o);else M.goals.push(Object.assign({id:uid()},o));
    GE='';saveM();fillGoal(null);drawGoals();renderMoney();flash('Goal saved')}
  else if(b.id==='sg-del'&&await sure('Delete this goal?')){M.goals=M.goals.filter(g=>g.id!==GE);GE='';saveM();fillGoal(null);drawGoals();renderMoney()}
  else if(b.dataset.ge){GE=b.dataset.ge;fillGoal(M.goals.find(g=>g.id===GE));drawGoals();$('#sg-n').scrollIntoView({block:'center'})}
  else if(b.dataset.ga||b.dataset.gt){const add=!!b.dataset.ga,g=M.goals.find(x=>x.id===(b.dataset.ga||b.dataset.gt)),v=parseFloat(await tfPrompt((add?'How much do you want to add to ':'How much do you want to take out of ')+g.name+'? (₹)',''));
    if(v>0){g.saved=Math.max(0,(+g.saved||0)+(add?v:-v));saveM();drawGoals();renderMoney();if(add&&g.saved>=g.target)flash('🎉 Goal reached: '+g.name)}}
});
function renderGreet(){
  return;
}
const NP={};let RING={};
const REV=new WeakMap();let ioAlive=false;
const revIO=('IntersectionObserver' in window)?new IntersectionObserver(es=>{ioAlive=true;es.forEach(en=>{if(en.isIntersecting){const f=REV.get(en.target);if(f){REV.delete(en.target);revIO.unobserve(en.target);f()}}})},{threshold:.25}):null;
function onReveal(el,fn){
  if(!revIO){fn();return}
  REV.set(el,fn);revIO.observe(el);
  setTimeout(()=>{if(!ioAlive&&REV.has(el)){REV.delete(el);fn()}},1200);
}
const fmtN=n=>(n<0?'-':'')+'₹'+Math.abs(n).toLocaleString('en-IN');
function animNums(root){
  bigify(root);
  if(S.anim===false||!window.requestAnimationFrame)return;
  const re=/-?₹\s?-?[\d,]+(\.\d+)?/;
  root.querySelectorAll('.mtot,.mrow b,.macc b,.mbs b').forEach((el,i)=>{
    const cu=el.querySelector(':scope>x-cur'),tn=cu?cu.nextSibling:[...el.childNodes].find(n=>n.nodeType===3&&re.test(n.nodeValue));
    if(!tn||tn.nodeType!==3)return;
    const txt=tn.nodeValue,v=parseFloat((cu?txt:txt.match(re)[0]).replace(/[^\d.\-]/g,''))||0,k=el.className+'|'+i,from=NP[k]===undefined?0:NP[k];
    const show=n=>cu?(n<0?'-':'')+Math.abs(n).toLocaleString('en-IN'):txt.replace(re,fmtN(n));
    if(from===v){NP[k]=v;return}
    tn.nodeValue=show(from);
    onReveal(el,()=>{NP[k]=v;const t0=performance.now();
      (function step(t){const p=Math.min(1,(t-t0)/600),e=1-Math.pow(1-p,3),cur=Math.round(from+(v-from)*e);
        tn.nodeValue=p>=1?txt:show(cur);
        if(p<1&&tn.isConnected)requestAnimationFrame(step)})(t0)});
  });
}
function revealRings(root){
  if(S.anim===false)return;
  root.querySelectorAll('.mbr .ring').forEach(r=>{
    const key=r.closest('[data-bk]').dataset.bk,target=+r.style.getPropertyValue('--p'),prev=RING[key]===undefined?0:RING[key];
    if(prev===target){RING[key]=target;return}
    r.style.setProperty('--p',prev);r.classList.add('rg');
    onReveal(r,()=>{RING[key]=target;requestAnimationFrame(()=>requestAnimationFrame(()=>r.style.setProperty('--p',target)))});
  });
}
/* ===== what's new, flip card ===== */
const CHANGES=[
 {v:'2026.12.17.13',t:'A new look and a simpler Wallet',i:['A fresh Ember design across Home, Tasks, Money, the + sheet and More, in light and dark','The Wallet no longer has its own PIN. The app lock is the only lock, and adding cards works again','If your Wallet already has cards, enter your old Wallet PIN once and it will not ask again','Changing the theme now grows out of the switch you tap']},
 {v:'2026.12.16.04',t:'Orbit theme and Home',i:['New Orbit theme in Appearance: deep dark with one lime accent','New Orbit Home with live rings, Next up, Garden, spending and week graphs','Every page follows the Orbit colours']},
 {v:'2026.12.15.11',t:'Polish and small-phone fixes',i:['Home, More, Resume and Garden now fit small phones better','The Home card glows gold on a perfect day','The 3-tasks quest counts every task you finish today','Many small spacing and wording fixes']},
 {v:'2026.12.15.10',t:'Your smart card',i:['A new card in Settings, right below Help','Tap it to flip between Identity, Stats and Garden, or swipe to switch','Hold it to zoom, then tilt it with your finger or your phone','Share the card as an image, with your contact details hidden unless you choose to show them']},
 {v:'2026.12.15.09',t:'One look across the app',i:['The whole app now uses the brand violet, with a lighter shade in dark mode','Money and Progress get the same glowing hero cards as Home','The next-task bar and section headings match the new style','You can still pick any other accent colour in Settings']},
 {v:'2026.12.15.08',t:'A new Home and a smarter plant',i:['Home is redesigned: a progress ring, your streak, today\'s tasks and your plant in one hero card','Your plant now grows only when you finish ALL tasks due today. 2 of 3 does not count','Perfect days in a row give bonus growth, and a rain day protects a streak','Water and taps keep your plant happy but no longer make it grow']},
 {v:'2026.12.15.07',t:'Fill your resume automatically',i:['In Edit Resume, tap Choose file and pick your resume as PDF, Word or text','It reads the file on your phone and fills in links, education, skills, projects and more','Prefer to copy and paste? Use Paste text instead. Check everything, then tap Done']},
 {v:'2026.12.15.06',t:'Bloom Garden: grow a plant',i:['A new plant-growing game. Open More, then Bloom Garden','Water it, tap to cheer it on, and watch it grow through the day and night sky','Finishing tasks and focus sessions in TaskFlow fills your water tank','Unlock six flowers, collect them, and decorate with new pots','Daily gift, daily quests and growth boosts keep it fresh']},
 {v:'2026.12.15.05',t:'Your profile is now a resume',i:['Tap your profile to see a resume page: photo, name, email, phone and links at the top','Summary, education, technical skills, projects, internship, achievements, certificates and goal','Tap Edit at the bottom to fill in everything, and Share to send it as text']},
 {v:'2026.12.15.04',t:'A brand-new More screen',i:['More is now a clean launcher with big tiles for Wallet, Remember, Notepad, Progress and Profile','Live hints on each tile, like notes count, streak and items to sort','The Home More button opens the same launcher, with Home extras one tap away']},
 {v:'2026.12.15.03',t:'New profile editor and a faster app',i:['New Edit Profile screen: big avatar with progress ring, photo, emoji or initial, and gradient colours','Contact-style fields with icons, and Cancel and Done at the top','Smooth mode in Settings turns off blur effects on slower phones (Auto by default)','Long task lists now load in pages with a Show more button, so Today and Upcoming open quickly','Money calendar and weekly charts calculate much faster with many expenses']},
 {v:'2026.12.15.02',t:'Security & Trust, and Remember as saved messages',i:['New Security & Trust screen in Settings: see your protection at a glance, what goes online, and your recent online activity','Full Privacy Policy and Terms of Use, shown once for you to agree to','Stronger app PIN: salted and slowed down, and the app pauses after 5 wrong tries','Encrypted backups locked with your own passphrase, and normal backups no longer contain your PIN','Delete all my data now really deletes everything, including Wallet and Remember','Remember is now a saved-messages chat: type or paste a message or link, search, filter, pin, copy, and turn any message into a task, note, expense or event']},
 {v:'2026.12.15.01',t:'Remember',i:['New Remember page: share anything from other apps to TaskFlow and sort it later into a task, note, expense or event','Quick notes made from the Add sheet are no longer blank','Needs the new Android app build to receive shares']},
 {v:'2026.12.14.01',t:'Smart calendar and a smarter Ask',i:['A calendar icon on Tasks turns the day strip into a full month with tasks, events and spending','Add events (with time, colour and repeat), long-press a date to add one, and move tasks by picking a date','Ask in search now shows mini charts and answers more questions: free time, tasks finished, where your money goes, streak, next exam and more']},
 {v:'2026.12.13.01',t:'Day Line, storage and a warmer welcome',i:['Tasks has a Day Line: your day as a line with a glowing now dot','Settings has a Storage card that shows what uses space, with safe tidy-up options','First launch is now a short welcome with the globe, your name and a typing demo','Home warns you when phone storage is almost full']},
 {v:'2026.12.12.01',t:'Fixes',i:['Wallet add button is back','Saving a card now retries and shrinks photos if the phone is short on space, and shows the real reason if it still fails','The app now warns you if phone storage is full instead of failing silently']},
 {v:'2026.12.11.01',t:'Alive and physical',i:['Finishing a task sends a ripple up to your progress ring','Pull down on Home and the globe spins up','Press and hold a task or Home tile to peek at it with quick actions','Focus timer is now a full-screen scene with a glowing orb','Money orbit: your folders as planets, tap one to open it','Notes corkboard: drag notes around freely','Wallet cards lift, flip and tilt like real cards','Each action now has its own haptic feel']},
 {v:'2026.12.10.01',t:'One-screen Home',i:['Home is now one full screen: Next up, money today with a 7-day line, streak ring, week pulse and a smart tile that shows what needs you now','The rest of Home opens from More as a frosted sheet','Cleaner, easier-to-read cards and text over the colour background']},
 {v:'2026.12.09.01',t:'A living look',i:['A soft colour mesh drifts behind the app and follows the time of day','Every page has its own small living graphic: globe, radar, orbit, constellation and galaxy','Next up is now a pill that grows into a card when a task is close']},
 {v:'2026.12.08.01',t:'Calmer, simpler TaskFlow',i:['One central + button adds a task, expense, income, note or card scan from any page','Money is now three simple pages: Overview, Activity and Plan','Tasks: the view switch and filters sit behind one filter icon, your progress is a small ring by the title and Next up is the first card','Home shows what matters: Next up, money today, quick actions and pinned notes. The rest is under More','Simple and Full mode in Settings, with one calmer look and softer motion']},
 {v:'2026.12.15.01',t:'Wrapped',i:['A Spotify-style Wrapped for every finished month: your tasks, money, best day, top folders and your month personality','Open it from Progress, and see a banner on Home when a new one is ready','Share it as a picture']},
 {v:'2026.12.06.01',t:'A more polished look',i:['Money: Safe to spend today up top, accounts as cards, folder progress rings, and closed months that look sealed','Delete sheet shows what is affected, and erasing for good needs a press and hold','Notepad: press and hold a note for quick actions, rings on checklist cards, swipe a row to delete it','Bigger touch targets and new illustrated empty states']},
 {v:'2026.12.05.01',t:'Smarter money and tasks',i:['A recap of last month (spent, where it went, big moments, comparison) before you continue','Overspent months are handled clearly','Each folder shows how it compares with last month','A warning when an account is running low','Tasks can have a time estimate, subtasks show a progress bar and the timeline shows your free gaps','Tapping a checklist card now always opens the note']},
 {v:'2026.12.04.01',t:'3-month memory',i:['TaskFlow keeps your last 3 months of money data (you can choose 3, 6, 12 or forever in Settings) and tidies older months after saving a backup','A one-line summary of each old month stays','Account balances keep their starting point when old months are tidied']},
 {v:'2026.12.03.01',t:'A fresh start for every month',i:['A new-month guide: your leftover money moves into one account, then you choose Continue or Start new and set up accounts and folders','Accounts can now hold a real starting balance','The month you finish is closed so it cannot change by accident, with an Unlock button']},
 {v:'2026.12.02.01',t:'Safer folders and accounts',i:['Deleting a folder or account now ends it from this month. Earlier months keep it with every expense','A Trash with Restore for ended folders and accounts, and for deleted expenses (30 days)','Folder history shows every entry, grouped by month, with This month or All time, a total and search']},
 {v:'2026.12.01.01',t:'Months that continue',i:['A new month now starts from what you had left last month, folder by folder, like a UPI balance. Add your income when it arrives','A banner on Money shows what was carried over, with Start fresh if you prefer','Late changes to last month update the carried amount automatically','The old Copy last month button now warns you first, because it copies the whole salary']},
 {v:'2026.11.30.01',t:'Seamless opening',i:['The Android app now shows the TaskFlow logo from the first moment and keeps it until the app is fully loaded, so there is no white or black flash (needs the new APK)']},
 {v:'2026.11.29.10',t:'A proper welcome screen',i:['The logo now appears while TaskFlow loads, then fades into the app, so opening never looks glitchy']},
 {v:'2026.11.29.09',t:'Scan a card in one tap',i:['Wallet: tap + then Scan card, take the photo and it is cropped and sharpened automatically','Camera and Gallery buttons right on each side of the card','Adjust crop is still there if the edges are not perfect']},
 {v:'2026.11.29.08',t:'Smarter choices',i:['Pick a bank and you only see the folders inside it','The Add expense screen remembers your usual bank and fills the folder as you type what it was for','If a bank has just one folder, it is chosen for you','Adding a wallet card guesses its type from the name']},
 {v:'2026.11.29.07',t:'Ask TaskFlow',i:['Type a question in search: "how much did I spend on food this week", "money left", "what is due tomorrow", "biggest expense" and get an instant answer from your own data','Tap the search box with nothing typed to see example questions','A confetti moment when you finish every task for the day']},
 {v:'2026.11.29.06',t:'A calmer look (part 3)',i:['Notepad: clean soft cards, thin line icons, no decorations','Wallet: a cleaner card stack, an add button at the top, and a frosted card viewer','Matching icons and spacing across the app']},
 {v:'2026.11.29.05',t:'A calmer look (part 2)',i:['Tasks: white rows with a thin priority line and quiet due labels','Home: a clean flat greeting card and a slim backup banner','Money: folders are now a clean list with a thin progress line','Quieter colours across Money']},
 {v:'2026.11.29.04',t:'A calmer, more refined look (part 1)',i:['One simple card style across the app: flat white cards with a hairline edge','The Menu pop-up now looks like an iOS menu: frosted glass, thin line icons and a soft blur behind it','Profile is one clean grouped list like iOS Settings','Flatter buttons and quieter quick toggles']},
 {v:'2026.11.29.03',t:'Search everything, note reminders',i:['One search for tasks, notes, money and your wallet cards (wallet when it is unlocked)','Set a reminder on any note; it becomes a task that rings at that time','A Reminders tab in the Notepad']},
 {v:'2026.11.29.02',t:'A fresher Home and Money',i:['Customize Home: reorder or hide each section','Pinned notes on Home','Money: a donut of where your money went and a 14-day spending chart','Folders look like envelopes, with their own colours','Task ticks pop when you complete them']},
 {v:'2026.11.29.01',t:'Swipe control, backup reminder and delete checks',i:['Choose how page swiping works in Settings: On, Edges only or Off, with small page dots','A Home reminder when you have not backed up for a week','The app asks "are you sure?" before deleting an expense, task, note or any other item (can be switched off in Settings)','The update check can no longer miss a new version']},
 {v:'2026.11.28.03',t:'Fixes',i:['Check for updates now finds new versions again','Back up now tries more places and shows the real error if it still cannot save','Folders stay visible when you pick a bank on the Add expense screen','Wallet backups and shared images get a unique name each time']},
 {v:'2026.11.28.02',t:'A new Notepad',i:['Real checklists: tick items right on the card, drag to reorder, completed items fold away','Colours, labels, pin, archive and a Trash that keeps deleted notes for 7 days','Masonry paper-slip cards, grid or list layout, search across titles, items and labels','Turn a note into a task, lock it with your PIN or share it']},
 {v:'2026.11.28.01',t:'Wallet for the family',i:['Mark whose card it is (Self, Dad, Mom…) and filter the wallet by person','A Wallet shortcut when you long-press the installed web app icon','New TaskFlow app icon for the Android app']},
 {v:'2026.11.27.02',t:'Wallet: lock, expiry and backup',i:['Wallet photos are now encrypted on your phone, protected by your Wallet PIN','Auto-lock choices, a blurred app switcher and screenshot block in the Android app','Expiry date on each card, with a reminder added to your tasks','Card number kept masked with Show and Copy, plus notes','Share a card as a watermarked image with a reason and date','Encrypted wallet backup and restore with a password']},
 {v:'2026.11.27.01',t:'Wallet for your cards',i:["A Wallet in the Menu: keep photos of Aadhaar, PAN, voter ID, licence, college ID, ATM cards and more","Crop each card with auto-detect and four draggable corners, with Enhance and B&W looks","Front and back sides: tap a card to flip it","Stacked wallet view, search, favourites and type filters","Its own 4-digit Wallet PIN, separate from the app lock"]},
 {v:'2026.11.26.03',t:'Add anything, habits, focus timer and more',i:["One smart bar on Home: chai 20 becomes an expense, call Rahul tomorrow 5pm a task, anything else a note","Monthly recap picture you can share","Insight cards, a Pay EMI card and a month-end forecast","Habit tracker, focus timer and split bills","Planner week view on the Tasks tab","Notes can become tasks, link to tasks, take a colour or a PIN lock","Edit cash entries and loan expenses, repeat your last expense, and a Save button that stays on screen","One line-icon set, and confetti when a goal or loan is completed"]},
 {v:'2026.11.26.02',t:'A calmer, crisper look',i:["Money amounts use equal-width digits with a smaller rupee sign and decimals","The Home header changes colour through the day","New Glass theme, plus Sunset, Forest, Ocean and Mono packs","Calm mode: no gradients, one accent colour and more space","Line drawings replace emoji on empty screens","Scroll on Money to see how much is left in the top bar","Auto accent colour that follows your avatar colour"]},
 {v:'2026.11.26.01',t:'Smoother, snappier and easier to swipe',i:["Pages slide in the direction you tap, and you can swipe left or right to change tabs","A highlight glides between choices on switches and option buttons","Lists slide in one after another and deleted items collapse smoothly","Soft ticks for taps, a firmer buzz for success and a double buzz for warnings","Tabs open instantly: only the page you are on is drawn","Drag a sheet down from anywhere to close it; swipe a task left a little to snooze it to tomorrow, or all the way to delete"]},
 {v:'2026.11.16.16',t:'A Notepad, a new bottom bar and a status line',i:["A Notepad tab: write anything, pin, search, checklists and share","The bottom bar is now Tasks, Money, Home, Notepad and Menu, and Menu opens Progress and Profile","A status line tells you when you are offline or an update is ready"]},
 {v:'2026.11.16.15',t:'Your profile, a welcome setup, help and privacy tools',i:["A full Profile: photo or emoji, name, mobile, email, birthday, college, city and a short bio","A welcome setup for new installs","Help and About with FAQs, feedback and sharing","Privacy and data: auto-lock time, export expenses as CSV, delete all data"]},
 {v:'2026.11.16.14',t:'Even spacing, a Tasks tab and a flame streak',i:["Fixed the big gap in the Tasks page: a style clash stretched the week bar","Removed the duplicate greeting; every page now uses the same even spacing","Today is now called Tasks","The streak header on Progress is flame colored"]},
 {v:'2026.11.16.13',t:'Satisfying check-offs, shrinking titles and accent colors',i:["Completing a task pops the circle, sparkles and strikes the title","Page titles shrink into a slim bar as you scroll","Cards, headers and charts now follow the accent color you pick in Settings"]},
 {v:'2026.11.16.12',t:'Tidy Money buttons and a livelier Progress page',i:["Money actions are now grouped into three sections of clear colored buttons","Progress has a streak header, stat cards, a labeled weekly chart, goals and counters, and a framed heatmap"]},
 {v:'2026.11.16.11',t:'Overdue rescue, balance check, weekly summary and a cooler look',i:["Overdue rescue card on Home: move all overdue tasks to today in one tap","Reconcile balance: match an account with what your bank or UPI app shows","This week card on Home with spending trend and the folder that grew most","A refreshed look: glass tab bar, gradient cards, smoother sheets and buttons"]},
 {v:'2026.11.16.10',t:'A real Home dashboard and a new Settings look',i:["Home now has a header with today's progress ring, stat tiles, Focus, Coming up and shortcuts","Settings has a profile card, quick toggles, search and colored section icons"]},
 {v:'2026.11.16.09',t:'A Home page, counter tasks and days-left tags',i:["A new Home tab in the middle opens first and shows your most important tasks","Counter tasks, like 20 questions: log what you did and see how many are left and how many a day","Every task shows a colored days-left tag"]},
 {v:'2026.11.16.08',t:'Tasks that raise their own priority',i:["A task due tomorrow, today or overdue becomes High priority automatically","If you move its date far away, the old priority comes back","You can turn this off in Settings, under Tasks"]},
 {v:'2026.11.16.07',t:'Subscriptions and tidier Settings',i:["A Subscriptions tracker with renewal reminders and yearly totals","Settings sections now expand and collapse with an arrow","Folder rings and totals animate when you scroll to them"]},
 {v:'2026.11.16.06',t:'A quick guide and a livelier Money tab',i:["This What's new card appears after every update","Folder rings fill up when you open the Money tab","Tap the Budget card to flip it and see your last 7 days"]},
 {v:'2026.11.16.05',t:'Back button, keypad and more',i:["Back goes to the previous page, and press back twice on Today to exit","A number keypad for amounts","A calendar of your daily spending","Savings goals with progress bars","New income asks which account and folder it goes to","A greeting on Today with what you can spend today","Totals count up smoothly"]}
];
let WN=[];
function checkWhatsNew(){
  const has=tasks.length||M.accounts.length||M.tx.length;
  if(!S.seenV){S.seenV=has?'2026.11.16.04':window.__BV;saveS()}
  if(S.seenV<window.__BV){const n=CHANGES.filter(c=>c.v>S.seenV&&c.v<=window.__BV);S.seenV=window.__BV;saveS();if(n.length){WN=n.slice(0,3);openSheet('wn')}}
}
function drawWn(){$('#wn-l').innerHTML=WN.map(c=>`<h4 style="margin:14px 6px 6px">${esc(c.t)}</h4><div class="group">${c.i.map(x=>`<div class="srow"><span>✨ ${esc(x)}</span></div>`).join('')}</div>`).join('')}
$('#wn').addEventListener('click',e=>{if(e.target.closest('#wn-ok'))closeTop()});
function weekBack(){
  const days=[],td=new Date();
  for(let i=6;i>=0;i--){const d=new Date(td.getFullYear(),td.getMonth(),td.getDate()-i),ds=ymd(d);days.push({l:d.toLocaleDateString('en-IN',{weekday:'short'}).slice(0,3),a:sum(spendOnDay(ds),e=>e.a)})}
  const mx=Math.max(1,...days.map(d=>d.a)),tot=sum(days,d=>d.a),best=days.reduce((a,b)=>b.a>a.a?b:a,days[0]);
  return `<small>📊 Last 7 days</small><div class="mtot">${inr(tot)}<span>spent this week</span></div><div class="wkx">${days.map(d=>`<div class="wkc"><div class="wkb"><i style="height:${Math.max(4,Math.round(d.a/mx*100))}%"></i></div><b>${d.a>0?kfmt(d.a):'–'}</b><span>${d.l}</span></div>`).join('')}</div><div class="fliph">Daily average ${inr(Math.round(tot/7))}${best.a>0?' · most on '+best.l:''} · tap to flip back</div>`;
}
function flipBudget(card){
  if(card.__busy)return;card.__busy=true;
  const swap=()=>{if(!window.__flip){window.__front=card.innerHTML;card.innerHTML=weekBack();window.__flip=true}else{card.innerHTML=window.__front;window.__flip=false;animNums(card)}};
  if(S.anim===false){swap();card.__busy=false;return}
  card.style.transition='transform .16s ease-in';card.style.transform='perspective(800px) rotateY(90deg)';
  setTimeout(()=>{swap();card.style.transition='none';card.style.transform='perspective(800px) rotateY(-90deg)';void card.offsetWidth;
    card.style.transition='transform .16s ease-out';card.style.transform='perspective(800px) rotateY(0deg)';
    setTimeout(()=>{card.style.transform='';card.style.transition='';card.__busy=false},180)},170);
}
document.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('.mhero.bud');if(!c||e.target.closest('button'))return;flipBudget(c)});
/* ===== subscriptions ===== */
let SBE='',SBD={acc:'',b:'',cycle:'month',remind:3};
const SUBP={week:52,month:12,year:1},subYear=x=>(+x.amt||0)*(SUBP[x.cycle]||12);
function addCycle(ds,cy,dom){
  const d=new Date(ds+'T00:00:00');
  if(cy==='week')d.setDate(d.getDate()+7);
  else{const y=d.getFullYear()+(cy==='year'?1:0),m=d.getMonth()+(cy==='year'?0:1),last=new Date(y,m+1,0).getDate();d.setFullYear(y,m,Math.min(dom||d.getDate(),last))}
  return ymd(d);
}
const subDays=x=>{const t=new Date();t.setHours(0,0,0,0);return Math.round((new Date(x.next+'T00:00:00')-t)/864e5)};
function subBanner(){
  return (M.subs||[]).filter(x=>subDays(x)<=(x.remind||3)).sort((a,b)=>a.next<b.next?-1:1).map(x=>{
    const d=subDays(x),t=d<0?'overdue by '+(-d)+(d===-1?' day':' days'):d===0?'renews today':d===1?'renews tomorrow':'renews in '+d+' days';
    return `<button class="mchip ${d<0?'r':'o'}" data-ma="subs" style="margin-top:8px">${esc(x.name)}: ${inr(x.amt)} ${t}</button>`}).join('');
}
function subsAlerts(){
  const out=[],now=Date.now();
  (M.subs||[]).forEach((x,i)=>{const r=x.remind||3;
    [[r,'in '+r+(r===1?' day':' days')],[0,'today']].forEach(([b,w],j)=>{const d=new Date(x.next+'T00:00:00');d.setDate(d.getDate()-b);d.setHours(9,0,0,0);
      if(d.getTime()>now)out.push({id:899700000+i*10+j,title:x.name+' renews '+w,body:inr(x.amt),at:d.getTime()})})});
  return out;
}
function subPaid(t){
  const x=(M.subs||[]).find(y=>y.id===t.sid);if(!x||t.spd)return;t.spd=true;t.sidNext=x.next;
  x.next=addCycle(x.next,x.cycle,x.dom);t.sidAdvanced=x.next;saveM();if(stack.includes('sb'))drawSubs();renderMoney();
}
function fillSub(x){
  $('#sb-n').value=x?x.name:'';$('#sb-a').value=x?x.amt:'';$('#sb-d').value=x?x.next:ymd(new Date());$('#sb-del').hidden=!x;
  SBD=x?{acc:x.acc||'',b:x.b||'',cycle:x.cycle,remind:x.remind||3}:{acc:'',b:'',cycle:'month',remind:3};
}
function drawSubs(){
  const L=(M.subs||[]).slice().sort((a,b)=>a.next<b.next?-1:1),yr=sum(L,subYear);
  $('#sb-s').textContent=L.length?L.length+(L.length===1?' subscription':' subscriptions')+' · '+inr(Math.round(yr/12))+' a month · '+inr(Math.round(yr))+' a year':'';
  $('#sb-list').innerHTML=L.length?L.map(x=>{const d=subDays(x),when=d<0?'overdue by '+(-d)+(d===-1?' day':' days'):d===0?'today':d===1?'tomorrow':'in '+d+' days';
    return `<div class="group" style="padding:14px;margin-bottom:10px"><div class="mbt"><span><b>${esc(x.name)}</b></span><em>${inr(x.amt)} / ${x.cycle==='week'?'week':x.cycle==='year'?'year':'month'}</em></div><div class="sm" style="margin-top:6px;color:${d<0?'var(--red)':d<=(x.remind||3)?'#ff9500':'var(--sub)'}">Next: ${fmd(x.next)} (${when})</div><div class="mini" style="gap:14px;margin-top:8px"><button data-sp="${x.id}">Paid</button><button data-se="${x.id}">Edit</button></div></div>`}).join(''):emptyBox('🔁','No subscriptions yet','Track Netflix, Spotify, recharges and other repeating payments so a renewal never surprises you.','<button class="chipbtn" id="sb-first">Add a subscription</button>');
  $('#sb-fh').textContent=SBE?'Edit subscription':'Add a subscription';
  $('#sb-cy').innerHTML=[['week','Weekly'],['month','Monthly'],['year','Yearly']].map(x=>`<button data-cy="${x[0]}" class="${SBD.cycle===x[0]?'on':''}">${x[1]}</button>`).join('');
  $('#sb-rm').innerHTML=[[1,'1 day'],[3,'3 days'],[7,'7 days']].map(x=>`<button data-rm="${x[0]}" class="${SBD.remind===x[0]?'on':''}">${x[1]}</button>`).join('');
  const bks=M.buckets.filter(b=>!SBD.acc||!b.acc||b.acc===SBD.acc);
  $('#sb-ac').innerHTML=[['','None']].concat(M.accounts.map(a=>[a.id,a.name])).map(x=>`<button data-sa="${x[0]}" class="${SBD.acc===x[0]?'on':''}">${esc(x[1])}</button>`).join('');
  $('#sb-bk').innerHTML=[['','None']].concat(bks.map(b=>[b.id,b.name])).map(x=>`<button data-sk="${x[0]}" class="${SBD.b===x[0]?'on':''}">${esc(x[1])}</button>`).join('');
}
$('#sb').addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='sb-first'){$('#sb-n').focus()}
  else if(b.dataset.pre){$('#sb-n').value=b.dataset.pre}
  else if(b.dataset.cy){SBD.cycle=b.dataset.cy;drawSubs()}
  else if(b.dataset.rm){SBD.remind=+b.dataset.rm;drawSubs()}
  else if(b.dataset.sa!==undefined){SBD.acc=b.dataset.sa;const k=bkOf(SBD.b);if(k&&k.acc&&k.acc!==SBD.acc)SBD.b='';drawSubs()}
  else if(b.dataset.sk!==undefined){SBD.b=b.dataset.sk;const k=bkOf(SBD.b);if(k&&k.acc)SBD.acc=k.acc;drawSubs()}
  else if(b.id==='sb-save'){
    const n=$('#sb-n').value.trim(),a=+$('#sb-a').value||0,nx=$('#sb-d').value;
    if(!n){$('#sb-n').focus();return}if(!(a>0)){$('#sb-a').focus();return}if(!nx){$('#sb-d').focus();return}
    const o={name:n,amt:a,cycle:SBD.cycle,next:nx,dom:+nx.slice(8,10),remind:SBD.remind,acc:SBD.acc,b:SBD.b};M.subs=M.subs||[];
    if(SBE)Object.assign(M.subs.find(x=>x.id===SBE),o);else M.subs.push(Object.assign({id:uid()},o));
    SBE='';saveM();fillSub(null);drawSubs();renderMoney();flash('Subscription saved')}
  else if(b.id==='sb-del'&&await sure('Delete this subscription?')){M.subs=M.subs.filter(x=>x.id!==SBE);SBE='';saveM();fillSub(null);drawSubs();renderMoney()}
  else if(b.dataset.se){SBE=b.dataset.se;fillSub(M.subs.find(x=>x.id===SBE));drawSubs();$('#sb-n').scrollIntoView({block:'center'})}
  else if(b.dataset.sp){const x=M.subs.find(y=>y.id===b.dataset.sp);if(!x)return;openExp('');X.amt=x.amt;X.desc=x.name;X.b=x.b||'';X.acc=x.acc||'';X.sid=x.id;$('#mx-amt').value=x.amt;$('#mx-desc').value=x.name;drawExp()}
});
/* ===== home, counters, days-left ===== */
const tDays=ds=>{const t=new Date();t.setHours(0,0,0,0);return Math.round((new Date(ds+'T00:00:00')-t)/864e5)};
function dlTag(t){
  if(t.done||t.repeat||!t.date||t.any)return '';
  const d=tDays(t.date);let c,tx;
  if(d<0){c='r';tx='Overdue'}else if(d===0){c='t';tx='Due today'}else if(d===1){c='o';tx='1 day left'}else if(d<=3){c='y';tx=d+' days left'}else if(d<=7){c='b';tx=d+' days left'}else{c='g';tx=d+' days left'}
  return ` <em class="dl ${c}">${tx}</em>`;
}
function cntInfo(t){
  const c=t.cnt;if(!c)return null;const left=Math.max(0,c.target-c.done),d=t.date&&!t.any?tDays(t.date):null;let pace='';
  if(left>0&&d!==null)pace=d<=0?'finish today':Math.ceil(left/d)+' a day for '+d+(d===1?' day':' days');
  return{left,pace,pct:Math.min(100,Math.round(c.done/c.target*100))};
}
function cntRow(t){
  const c=t.cnt;if(!c)return '';const i=cntInfo(t),open=!t.done&&i.left>0;
  return `<div class="cnt"><div class="cbar"><i style="width:${i.pct}%"></i></div><span>${c.done}/${c.target}${i.left>0?' · '+i.left+' left'+(i.pace?' · '+i.pace:''):' · done 🎉'}</span>${open?`<button class="cinc" data-inc="${t.id}">+1</button><button class="cinc" data-log="${t.id}">Log</button>`:''}</div>`;
}
function cntAdd(id,n){
  const t=tasks.find(x=>x.id===id);if(!t||!t.cnt)return;const c=t.cnt;
  c.done=Math.max(0,Math.min(c.target,(+c.done||0)+n));
  if(c.done>=c.target&&!t.done){pushUndo('Task completed');logDone(t);t.done=true}
  Store.save(tasks);render();buzz(10);const i=cntInfo(t);
  flash(c.done>=c.target?'🎉 '+t.title+': all '+c.target+' done':c.done+'/'+c.target+' done · '+i.left+' left'+(i.pace?' · '+i.pace:''));
}

function weekCard(){
  const agg=off=>{let tot=0;const by={};for(let i=0;i<7;i++){spendOnDay(ymd(new Date(Date.now()-(off+i)*864e5))).forEach(e=>{tot+=e.a;const f=e.f||e.s;by[f]=(by[f]||0)+e.a})}return{tot,by}};
  const a=agg(0),b=agg(7);if(!a.tot&&!b.tot)return{html:''};
  const top=Object.entries(a.by).sort((x,y)=>y[1]-x[1])[0],jump=Object.keys(a.by).map(k=>[k,a.by[k]-(b.by[k]||0)]).sort((x,y)=>y[1]-x[1])[0];
  const pc=b.tot>0?Math.round((a.tot-b.tot)/b.tot*100):null,up=pc!==null&&pc>0;
  const sun=new Date().getDay()===0;
  const trend=pc===null?'First week of data':(pc===0?'Same as last week':(up?'▲ ':'▼ ')+Math.abs(pc)+'% '+(up?'more':'less')+' than last week');
  return{html:`<button class="wsum${sun?' sun':''}" data-hq="cal"><div class="wsh"><small>${sun?'Your week in review':'This week'}</small><b>${inr(a.tot)}</b></div><div class="wst ${pc===null?'':up?'up':'dn'}">${trend}</div><div class="wsm">${top?'Most on '+esc(top[0])+' '+inr(top[1]):''}${jump&&jump[1]>0&&b.tot>0?' · Biggest jump: '+esc(jump[0])+' +'+inr(jump[1]):''}</div></button>`};
}
function renderHome(){}/* drawn by the plant and Orbit designs further down */
document.addEventListener('click',async e=>{
  const q=x=>e.target.closest&&e.target.closest(x);let b;
  if(b=q('[data-inc]')){e.stopPropagation();cntAdd(b.dataset.inc,1);return}
  if(b=q('[data-log]')){e.stopPropagation();const v=parseFloat(await tfPrompt('How many did you finish? It is added to your count.','1'));if(v>0)cntAdd(b.dataset.log,Math.round(v));return}
  if(b=q('[data-hdone]')){e.stopPropagation();const t=tasks.find(x=>x.id===b.dataset.hdone);if(t&&!b.__d){b.__d=1;buzz('ok');b.classList.add('on');const c=b.closest('.hc');if(c)c.classList.add('cdone');burst(b);setTimeout(()=>{pushUndo('Task completed');logDone(t);t.done=true;Store.save(tasks);render()},S.anim===false?0:420)}return}
  if(b=q('[data-hq]')){e.stopPropagation();const k=b.dataset.hq;if(k==='task')$('#fab').click();else if(k==='exp')openExp('');else if(k==='cal'){const n=new Date();CAL={y:n.getFullYear(),m:n.getMonth(),sel:ymd(n)};openSheet('cal')}else if(k==='goals'){GE='';fillGoal(null);openSheet('sg')}else if(k==='subs'){SBE='';fillSub(null);openSheet('sb')}else if(k==='cash')openSheet('cs');else if(k==='notes')setTab('notes');else if(k==='progress')setTab('progress');else if(k==='profile')openProfile();return}
  if(b=q('.hav')){e.stopPropagation();openResume();return}
  if(b=q('[data-od]')){e.stopPropagation();if(b.dataset.od==='review')setTab('today');else{const td=ymd(new Date()),L=tasks.filter(t=>!t.done&&!t.repeat&&t.date&&!t.any&&t.date<td);pushUndo('Overdue tasks moved');L.forEach(t=>{t.date=td;delete t.fired});Store.save(tasks);render();flash(L.length+(L.length===1?' task':' tasks')+' moved to today')}return}
  if(b=q('[data-hsh]')){e.stopPropagation();const k=b.dataset.hsh;if(k==='today'||k==='money')setTab(k);else if(k==='cs')openSheet('cs');else if(k==='ml'){LE=null;fillLoan(null);openSheet('ml')}else if(k==='sb'){SBE='';fillSub(null);openSheet('sb')}else if(k==='sg'){GE='';fillGoal(null);openSheet('sg')}return}
  if(b=q('[data-hgo]')){e.stopPropagation();setTab(b.dataset.hgo);return}
  if((b=q('.hc,.cu'))&&b.closest('#home')){curId=b.dataset.hid;openSheet('details')}
},true);
