/* ===== list ===== */
let newId=null,tab='today',curId=null,flt={t:'all',v:null},nextT=null,selDay=ymd(new Date()),uSnap=null,uT=0,RS={ids:[]};
const list=$('#list'),inp=$('#in'),prev=$('#prev');
const passF=t=>!S.tags||flt.t==='all'||(flt.t==='pri'?t.pri===flt.v:(t.tags||[]).includes(flt.v));
const cmp=(a,b)=>{const x=a.date+(a.start||'99:99'),y=b.date+(b.start||'99:99');return x<y?-1:x>y?1:(PR[a.pri]??3)-(PR[b.pri]??3)};
const greet=()=>{const h=new Date().getHours();return h<5?'Good night':h<12?'Good morning':h<17?'Good afternoon':'Good evening'};
function subtitle(){
  const n=g=>tasks.filter(t=>!t.done&&g.includes(group(t))).length;
  if(tab==='today'&&selDay!==ymd(new Date()))return fullDate(selDay);
  if(tab==='today')return(S.name?greet()+', '+S.name+' · ':'')+new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'});
  if(tab==='upcoming'){const k=n(['Tomorrow','Upcoming']);return k?k+(k===1?' task ahead':' tasks ahead'):''}
  return'';
}
function box(t,k,virt){
  if(virt)t=Object.assign({},t,{done:false,subs:(t.subs||[]).map(s=>Object.assign({},s,{d:false}))});
  const c=PC[t.pri]||'',sb=t.subs||[],dn=sb.filter(x=>x.d).length,sj=t.sid&&subj(t.sid),sl=sj?`<i class="sd" style="background:${sj.color}"></i>${esc(sj.name)} · `:'';
  const ct=t.category==='Contest'&&t.link,pl=ct?(['codeforces','leetcode','codechef','atcoder'].find(p=>(t.tags||[]).includes(p)||t.link.includes(p))||''):'';
  let cd='';if(ct&&!t.done&&t.start){const st=baseAt(t),en=endAt(t).getTime(),n=Date.now();cd=n>=st&&n<en?'Live · '+fmtIn(en-n)+' left':st>n?'Starts in '+fmtIn(st-n):''}
  const when=(k==='Overdue'?dateTxt(t.date)+' · ':'')+(t.start?timeTxt(t):(t.any?'Anytime':'All day'))+(t.repeat?' · ↻':'')+(t.est?' · ~'+fmtEst(t.est):'')+(sb.length?' · '+dn+'/'+sb.length:'')+(cd?' · '+cd:'');
  const dd=(t.desc?esc(t.desc.slice(0,90)):'')+((t.tags||[]).length?' '+t.tags.map(x=>'#'+esc(x)).join(' '):'');
  const ck=virt?'<span class="chk off"></span>':`<button class="chk${t.done?' on':''}" aria-label="Done"></button>`;
  const badge=ct?`<span class="cbadge" style="background:${pl?SRC[pl].c:'#af52de'}">${pl?SRC[pl].n[0]:'C'}</span>`:'';
  const open=ct&&!virt?`<a class="copen" href="${esc(t.link)}" target="_blank" rel="noopener">Open</a>`:'';
  return `<div class="trow${t.done?' done':''}${virt?' virt':''}${t.id===newId?' enter':''}" data-id="${t.id}"><div class="task${c?' pr':''}"${c?` style="--c:${c}"`:''}>${ck}${badge}<div class="tt"><b>${esc(t.title)}</b>${dlTag(t)}<span class="${urg(t)}">${sl}${when}</span>${cntRow(t)}${sbBar(t)}${dd?`<small class="dd">${dd}</small>`:''}</div>${open}</div></div>`;
}
const ART={
 list:'<svg width="96" height="96" viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="22" y="12" width="52" height="68" rx="9"/><path d="M34 32h28M34 46h28M34 60h14"/><circle cx="68" cy="68" r="15" fill="var(--bg)"/><path d="M61 68l5 5 9-11"/></svg>',
 cal:'<svg width="96" height="96" viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="14" y="20" width="68" height="60" rx="10"/><path d="M14 38h68M32 12v14M64 12v14M30 54h8M44 54h8M58 54h8M30 66h8M44 66h8"/></svg>',
 search:'<svg width="96" height="96" viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><circle cx="42" cy="42" r="22"/><path d="M58 58l20 20M33 42h18"/></svg>'};
const L='<svg width="96" height="96" viewBox="0 0 96 96" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">';
Object.assign(ART,{
 goal:L+'<circle cx="44" cy="52" r="28"/><circle cx="44" cy="52" r="17"/><circle cx="44" cy="52" r="5"/><path d="M44 52L76 20M66 20h10v10"/></svg>',
 bank:L+'<path d="M12 38L48 16l36 22z"/><path d="M22 44v24M38 44v24M58 44v24M74 44v24M12 74h72M8 84h80"/></svg>',
 cash:L+'<rect x="10" y="26" width="76" height="44" rx="8"/><circle cx="48" cy="48" r="11"/><path d="M22 48h.01M74 48h.01"/></svg>',
 folder:L+'<path d="M12 30a6 6 0 0 1 6-6h18l8 9h34a6 6 0 0 1 6 6v31a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6z"/></svg>',
 note:L+'<path d="M22 21a9 9 0 0 1 9-9h34a9 9 0 0 1 9 9v54a9 9 0 0 1-9 9H31a9 9 0 0 1-9-9z"/><path d="M34 30h28M34 44h28M34 58h12"/><path d="M58 72l16-16 6 6-16 16-8 2z"/></svg>',
 repeat:L+'<path d="M20 42a28 28 0 0 1 50-12M76 18v14H62"/><path d="M76 54a28 28 0 0 1-50 12M20 78V64h14"/></svg>',
 bag:L+'<path d="M20 34h56l-5 46H25z"/><path d="M36 34v-6a12 12 0 0 1 24 0v6"/></svg>',
 receipt:L+'<path d="M24 12h48v72l-8-6-8 6-8-6-8 6-8-6-8 6z"/><path d="M36 30h24M36 44h24M36 58h12"/></svg>',
 wallet:L+'<rect x="12" y="30" width="72" height="48" rx="10"/><path d="M20 30v-6a6 6 0 0 1 6-6h40"/><path d="M62 54h22"/><path d="M68 54h.01"/></svg>',
 zen:L+'<circle cx="48" cy="48" r="32"/><path d="M33 49l11 11 20-23"/></svg>'});
const EMO2ART={'🎯':'goal','🏦':'bank','💵':'cash','📁':'folder','📂':'folder','📅':'cal','📝':'note','🔁':'repeat','🛍️':'bag','🧾':'receipt','💰':'wallet'};
const emptyHTML=(a,b,s)=>`<div class="empty"><div class="eart">${ART[a]}</div><b>${b}</b>${s}</div>`;
function timelineHTML(){
  const ds=selDay,td=ymd(new Date()),wd=new Date(ds+'T00:00:00').getDay(),fl=tasks.filter(passF),H=60;
  const ts=fl.filter(t=>t.date===ds).map(t=>({t,v:false}));
  if(ds>td)fl.filter(t=>t.repeat&&t.date<ds&&effDays(t).includes(wd)).forEach(t=>ts.push({t,v:true}));
  const mn=x=>+x.slice(0,2)*60+ +x.slice(3,5),items=[];
  ts.filter(x=>x.t.start).forEach(x=>{const s=mn(x.t.start),e=x.t.end?Math.max(mn(x.t.end),s+30):s+45;items.push({k:'t',id:x.t.id,s,e,title:x.t.title,c:PC[x.t.pri]||'var(--blue)',done:x.v?false:x.t.done,v:x.v,sub:x.t.end?timeTxt(x.t):t12(x.t.start)})});
  const allDay=ts.filter(x=>!x.t.start);
  const ad=allDay.length?`<div class="tlad">${allDay.map(x=>`<button class="chip tlb0" data-id="${x.t.id}" style="--c:var(--blue)">${esc(x.t.title)}</button>`).join('')}</div>`:'';
  if(!items.length)return ad+(allDay.length?'':emptyHTML('cal','Nothing scheduled','No timed tasks on this day.'));
  let h0=Math.max(0,Math.floor(Math.min(...items.map(i=>i.s))/60)-1),h1=Math.min(24,Math.ceil(Math.max(...items.map(i=>i.e))/60)+1);if(h1-h0<6)h1=Math.min(24,h0+6);
  items.sort((a,b)=>a.s-b.s||b.e-a.e);const cols=[];items.forEach(i=>{let c=0;while(cols[c]!==undefined&&cols[c]>i.s)c++;cols[c]=i.e;i.col=c});
  items.forEach(i=>{i.n=Math.max(i.col,...items.filter(o=>o!==i&&o.s<i.e&&i.s<o.e).map(o=>o.col))+1});
  const hl=h=>S.h24?pad(h%24)+':00':(h%12||12)+(h<12||h===24?' AM':' PM'),y=m=>(m-h0*60)*H/60;
  const now=new Date(),nm=now.getHours()*60+now.getMinutes();
  return ad+`<div class="tl" style="height:${(h1-h0)*H}px">${Array.from({length:h1-h0+1},(_,i)=>`<div class="tlh" style="top:${i*H}px"><span>${hl(h0+i)}</span></div>`).join('')}`+
    freeGaps(items,h0,h1,ds,td,nm,y)+items.map(i=>`<button class="tlb${i.done?' done':''}${i.x?' x':''}${i.v?' virt':''}" data-id="${i.id}" style="--c:${i.c};top:${y(i.s)}px;height:${Math.max(30,(i.e-i.s)*H/60-2)}px;left:calc(48px + (100% - 48px)*${i.col/i.n});width:calc((100% - 48px)/${i.n} - 3px)"><b>${esc(i.title)}</b><span>${i.sub}</span></button>`).join('')+
    (ds===td&&nm>=h0*60&&nm<=h1*60?`<div class="tlnow" style="top:${y(nm)}px"></div>`:'')+`</div>`;
}
const RCAP={};
function render(){
  updScroll();renderGreet();roll();if(tab==='home'&&stale('home'))renderHome();drawDash();drawFlt();drawStrip();
  $('#count').textContent=subtitle();
  if(tab==='money')renderMoney();
  if(tab!=='today'&&tab!=='upcoming')return;
  if(tab==='today'&&S.view==='week'){list.innerHTML=weekHTML();return}
  if(tab==='today'&&S.view==='timeline'){list.innerHTML=timelineHTML();return}
  const td=ymd(new Date()),g={},push=(k,t,v)=>(g[k]=g[k]||[]).push([t,v]),floor=ymd(addDays(new Date(),-3)),other=tab==='today'&&selDay!==td;
  if(other){
    const wd=new Date(selDay+'T00:00:00').getDay(),fl=tasks.filter(passF);
    fl.filter(t=>t.date===selDay).sort((a,b)=>(a.done-b.done)||cmp(a,b)).forEach(t=>push('Day',t,false));
    if(selDay>td)fl.filter(t=>t.repeat&&t.date<selDay&&effDays(t).includes(wd)).sort(cmp).forEach(t=>push('Day',t,true));
  }else tasks.filter(passF).sort(cmp).forEach(t=>{const gr=group(t);
    if(tab==='upcoming'){if(gr==='Tomorrow'||gr==='Upcoming')push(t.date,t)}
    else if(gr==='Overdue'||gr==='Today')push(gr,t);
    else if(gr==='Anytime'){if(tab==='today')push('Anytime',t)}
    else if(gr==='Completed'&&S.showDone&&(t.any||t.date>=floor))push('Completed',t)});
  const keys=tab==='upcoming'?Object.keys(g).sort():(other?['Day']:['Overdue','Today','Anytime','Completed']).filter(k=>g[k]);
  if(!keys.length){list.innerHTML=flt.t!=='all'?emptyHTML('search','No matches','Try another filter.'):other?emptyHTML('cal','Nothing planned','No tasks on this day.'):!tasks.length?emptyHTML('list','Nothing planned','Tap the + button to add a task, like “kal shaam 7 baje contest”.'):tab==='upcoming'?emptyHTML('cal','Nothing coming up','Tasks for later days will show here.'):emptyHTML('list','All clear today','Enjoy it, or add something new.');return}
  let bud=RCAP[tab]||120,more=0;keys.forEach(k=>{const a=g[k];if(bud<=0){more+=a.length;g[k]=[]}else{if(a.length>bud){more+=a.length-bud;g[k]=a.slice(0,bud)}bud-=g[k].length}});
  list.innerHTML=keys.filter(k=>g[k].length).map(k=>`<h2 class="${k==='Overdue'?'od':''}">${k==='Overdue'?'Overdue<button class="rsb" data-act="resc-od">Reschedule</button>':tab==='upcoming'?dateTxt(k):k==='Day'?fullDate(selDay):k}${k==='Today'||k==='Day'?estSum(g[k]):''}</h2>`+g[k].map(([t,v])=>box(t,k,v)).join('')).join('')+(more?'<button type="button" class="rmore" data-act="more">Show '+Math.min(80,more)+' more</button>':'');
  newId=null;
}
/* week strip on Today */
function drawStrip(){
  if(tab!=='today')return;
  const sel=new Date(selDay+'T00:00:00'),mon=mondayOf(sel),td=ymd(new Date()),days=[...Array(7)].map((_,i)=>addDays(mon,i));
  const fm=d=>d.toLocaleDateString('en-IN',{day:'numeric',month:'short'});
  $('#wstrip').innerHTML=`<div class="wk"><button id="ws-prev" aria-label="Previous week">‹</button><div class="wmid"><b>${fm(days[0])} – ${fm(days[6])}</b>${selDay!==td?'<button class="tdy" id="ws-today">Today</button>':''}</div><button id="ws-next" aria-label="Next week">›</button></div>
   <div class="wdays">${days.map(d=>{const ds=ymd(d),h=null,has=tasks.some(t=>!t.done&&t.date===ds);
     return `<button class="wd${ds===selDay?' on':''}${ds===td?' td':''}" data-date="${ds}"><small>${DOWN[d.getDay()][0]}</small><b>${d.getDate()}</b><i class="${h?'h':has?'n':''}"></i></button>`}).join('')}</div>
   <div class="seg" style="margin-top:10px"><button data-v="list" class="${S.view!=='timeline'&&S.view!=='week'?'on':''}">List</button><button data-v="timeline" class="${S.view==='timeline'?'on':''}">Timeline</button><button data-v="week" class="${S.view==='week'?'on':''}">Week</button></div>`;
}
$('#wstrip').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const sel=new Date(selDay+'T00:00:00');
  if(b.id==='ws-prev')selDay=ymd(addDays(sel,-7));else if(b.id==='ws-next')selDay=ymd(addDays(sel,7));
  else if(b.id==='ws-today')selDay=ymd(new Date());else if(b.dataset.date){selDay=b.dataset.date;buzz(6)}else if(b.dataset.v){S.view=b.dataset.v;saveS();buzz(6)}else return;
  render();
});
function drawFlt(){
  if(!(tab==='today'||tab==='upcoming')){$('#flt').hidden=true;return}
  const el=$('#flt'),tg=[...new Set(tasks.flatMap(t=>t.tags||[]))].slice(0,12),hasP=tasks.some(t=>t.pri);
  if(flt.t==='tag'&&!tg.includes(flt.v))flt={t:'all',v:null};
  if(!S.tags||(!tg.length&&!hasP)||!(tab==='today'||tab==='upcoming')){el.hidden=true;if(!S.tags)flt={t:'all',v:null};return}
  el.hidden=false;
  const ch=(l,t,v)=>`<button data-t="${t}" data-v="${v||''}" class="${flt.t===t&&(flt.v||'')===(v||'')?'on':''}">${l}</button>`;
  el.innerHTML=ch('All','all')+(hasP?ch('High','pri','high')+ch('Medium','pri','med')+ch('Low','pri','low'):'')+tg.map(x=>ch('#'+esc(x),'tag',x)).join('');
}
$('#flt').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;flt={t:b.dataset.t,v:b.dataset.v||null};buzz(6);render()});
function drawDash(){
  if(tab!=='today')return;
  const now=Date.now(),td=ymd(new Date()),isT=selDay===td;
  $('#prog').hidden=!isT;
  if(!isT){$('#next').hidden=true;return}
  const done=loadLog().filter(x=>x.d===td).length,left=tasks.filter(t=>!t.done&&['Overdue','Today'].includes(group(t))).length,tot=done+left;
  $('#pfill').style.width=(tot?Math.round(done/tot*100):0)+'%';
  $('#ptxt').textContent=tot?(left?done+' of '+tot+' done':'All done. Nice work'):'No tasks yet';
  const c=tasks.filter(t=>!t.done).map(t=>{const st=t.start?baseAt(t):null,en=endAt(t).getTime();return{t,st,en,live:st!==null&&st<=now&&now<en}})
    .filter(x=>x.en>now&&(x.live||(x.st??x.en)-now<36*36e5)).sort((a,b)=>(b.live-a.live)||((a.st??a.en)-(b.st??b.en)));
  const n=c[0];nextT=n?n.t:null;$('#next').hidden=!n;
  if(n){$('#nlab').textContent=n.live?'Happening now':'Next up';$('#nt').textContent=n.t.title;$('#nc').textContent=n.live?fmtIn(n.en-now)+' left':'in '+fmtIn((n.st??n.en)-now)}
}
$('#next').addEventListener('click',()=>{if(nextT){curId=nextT.id;openSheet('details')}});

/* ===== quick add ===== */
function preview(i,p){
  i=i||inp;p=p||prev;const v=i.value.trim();
  if(!v){p.classList.remove('show');return}
  const x=parse(v),ch=(t,c)=>`<span class="chip" style="--c:${c}">${t}</span>`;
  p.innerHTML='<b>'+esc(x.title)+'</b>'+(x.error?ch(esc(x.error),'var(--red)'):ch(dateTxt(x.date),'var(--blue)'))+(!x.error&&x.start?ch(timeTxt(x),'#ff9500'):'')+(!x.error&&x.repeat?ch('↻ '+repTxt(x),'#34c759'):'')+(!x.error?ch(x.category,COLORS[x.category])+(x.pri?ch(PRL[x.pri],PC[x.pri]):'')+x.tags.map(y=>ch('#'+esc(y),'#8e8e93')).join('')+(x.link?ch('Link','#8e8e93'):''):'');
  p.classList.add('show');
}
function showNew(t){
  const gt=group(t),want=(gt==='Tomorrow'||gt==='Upcoming')?'upcoming':'today';
  if(want==='today')selDay=ymd(new Date());
  if(want!==tab)setTab(want);else render();
  const sel='[data-id="'+t.id+'"]';let el=list.querySelector(sel);if(!el){RCAP[tab]=1e9;render();el=list.querySelector(sel)}if(el)el.scrollIntoView({block:'center',behavior:'smooth'});
}
function addTask(i,p,defer){
  i=i||inp;p=p||prev;const v=i.value.trim();if(!v)return null;
  const parsed=parse(v);if(parsed.error){flash(parsed.error);return null}
  const t=Object.assign({id:uid(),done:false,desc:'',rem:S.rem.slice(),fired:[],subs:[]},parsed);
  t.fired=fireTimes(t).filter(f=>f<=Date.now());askPerm();
  tasks.push(t);newId=t.id;Store.save(tasks);i.value='';preview(i,p);buzz(8);
  if(!defer)showNew(t);
  return t;
}
$('#add').addEventListener('click',()=>addTask());
inp.addEventListener('keydown',e=>{if(e.key==='Enter')addTask()});
inp.addEventListener('input',()=>preview());
inp.addEventListener('focus',()=>document.body.classList.add('kb'));
inp.addEventListener('blur',()=>setTimeout(()=>{if(document.activeElement!==inp)document.body.classList.remove('kb')},150));
const addChip=(box,e)=>{const b=e.target.closest('button');if(!b)return false;box.value=(box.value&&!/\s$/.test(box.value)?box.value+' ':box.value)+b.dataset.w+' ';box.focus();buzz(6);return true};
$('#qs').addEventListener('click',e=>{if(addChip(inp,e))preview()});
const qin=$('#qa-in'),qpv=$('#qa-prev');
$('#fab').addEventListener('click',()=>{openSheet('qa');setTimeout(()=>qin.focus(),330)});
qin.addEventListener('input',()=>preview(qin,qpv));
const qaGo=()=>{const t=addTask(qin,qpv,true);if(t){closeAll();setTimeout(()=>showNew(t),150)}};
$('#qa-add').addEventListener('click',qaGo);qin.addEventListener('keydown',e=>{if(e.key==='Enter')qaGo()});
$('#qa-qs').addEventListener('click',e=>{if(addChip(qin,e))preview(qin,qpv)});

/* ===== undo ===== */
function pushUndo(msg){
  uSnap={tasks:JSON.stringify(tasks),log:JSON.stringify(loadLog())};
  $('#undo-m').textContent=msg;const el=$('#undo');el.hidden=false;requestAnimationFrame(()=>el.classList.add('show'));
  clearTimeout(uT);uT=setTimeout(hideUndo,5000);
}
function hideUndo(){const el=$('#undo');el.classList.remove('show');setTimeout(()=>{if(!el.classList.contains('show'))el.hidden=true},260)}
$('#undo-b').addEventListener('click',()=>{if(!uSnap)return;tasks=JSON.parse(uSnap.tasks);jset(LOGKEY,JSON.parse(uSnap.log));uSnap=null;Store.save(tasks);hideUndo();buzz(10);render()});

/* ===== complete, delete, swipe, long-press ===== */
function toggleDone(t,row){
  buzz(t.done?'tap':'ok');row.querySelector('.chk').classList.toggle('on');row.querySelector('.chk').classList.add('pop');row.classList.toggle('done');
  setTimeout(()=>{pushUndo(t.done?'Marked not done':'Task completed');if(!t.done)logDone(t);t.done=!t.done;Store.save(tasks);render();if(t.done)try{dayDone()}catch(e){}},300);
  if(!t.done)burst(row.querySelector('.chk'));
}
function removeTask(t,row){
  buzz('warn');row.style.maxHeight=row.offsetHeight+'px';
  requestAnimationFrame(()=>{row.classList.add('leave');row.style.maxHeight='0'});
  setTimeout(()=>{pushUndo('Task deleted');tasks=tasks.filter(x=>x.id!==t.id);Store.save(tasks);render()},300);
}
let sw=null,justSwiped=0,lp=null;
list.addEventListener('click',e=>{
  if(Date.now()<justSwiped||e.target.closest('a'))return;
  const tb=e.target.closest('.tlb,.tlb0');if(tb){curId=tb.dataset.id;openSheet('details');return}
  if(e.target.closest('[data-act=more]')){RCAP[tab]=(RCAP[tab]||120)+80;render();return}
  if(e.target.closest('[data-act=resc-od]')){openResc(tasks.filter(t=>!t.done&&group(t)==='Overdue').map(t=>t.id));return}
  const row=e.target.closest('.trow');if(!row)return;const t=tasks.find(x=>x.id===row.dataset.id);if(!t)return;
  if(row.classList.contains('virt')||!e.target.closest('.chk')){curId=t.id;openSheet('details')}else toggleDone(t,row);
});
list.addEventListener('pointerdown',e=>{
  const row=e.target.closest('.trow');if(!row||e.target.closest('[data-act],a'))return;
  sw={row,x:e.clientX,y:e.clientY,dx:0,on:false,id:e.pointerId};clearTimeout(lp);
  if(!row.classList.contains('virt'))lp=setTimeout(()=>{if(sw&&!sw.on){const r=sw.row;sw=null;justSwiped=Date.now()+250;showLPM(r)}},450);
});
list.addEventListener('pointermove',e=>{
  if(!sw)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y;
  if(Math.abs(dx)>8||Math.abs(dy)>8)clearTimeout(lp);
  if(!sw.on){if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){sw=null;return}if(Math.abs(dx)<10)return;
    sw.on=true;sw.row.classList.add('drag');try{sw.row.setPointerCapture(sw.id)}catch(_){}}
  if(sw.row.classList.contains('virt'))return;
  const t=tasks.find(x=>x.id===sw.row.dataset.id);sw.dx=dx;
  const z=swZone(t,dx),zl=dx>0?'r':(z||swZone(t,-91));
  sw.row.style.setProperty('--dx',dx+'px');sw.row.dataset.sw=dx>0?'r':zl==='s'?'s':'l';sw.row.dataset.lbl=dx>0?(t&&t.done?'Undo':'Done'):zl==='s'?'Snooze':'Delete';
  if(z!==sw.z){if(z)buzz('tap');sw.z=z}
});
function swZone(t,dx){if(dx>90)return 'r';if(dx>-90)return '';if(!t||t.any||t.done||dx<-190)return 'x';return 's'}
function snoozeTask(t,row){
  const tm=ymd(addDays(new Date(),1)),nx=t.date?ymd(addDays(new Date(t.date+'T00:00:00'),1)):tm,to=nx>tm?nx:tm;
  buzz('ok');row.style.maxHeight=row.offsetHeight+'px';
  requestAnimationFrame(()=>{row.classList.add('leave');row.style.maxHeight='0'});
  setTimeout(()=>{pushUndo('Snoozed to '+dateTxt(to));shiftTo(t,to);Store.save(tasks);render()},300);
}
async function endSwipe(){
  clearTimeout(lp);if(!sw)return;const{row,dx,on}=sw;sw=null;if(!on)return;
  justSwiped=Date.now()+400;row.classList.remove('drag');row.style.setProperty('--dx','0px');
  const t=tasks.find(x=>x.id===row.dataset.id);
  const z=swZone(t,dx),ok=t&&!row.classList.contains('virt');
  if(ok&&z==='r')toggleDone(t,row);else if(ok&&z==='x'){if(await sure('Delete “'+t.title+'”?'))removeTask(t,row);else setTimeout(()=>{delete row.dataset.sw},300)}else if(ok&&z==='s')snoozeTask(t,row);else setTimeout(()=>{delete row.dataset.sw},300);
}
list.addEventListener('pointerup',endSwipe);list.addEventListener('pointercancel',endSwipe);
list.addEventListener('contextmenu',e=>e.preventDefault());
function showLPM(row){
  const t=tasks.find(x=>x.id===row.dataset.id);if(!t)return;buzz('med');
  const m=$('#lpm');
  m.innerHTML=`<button data-a="done">${t.done?'Mark not done':'Mark done'}</button><button data-a="resc">Reschedule…</button>${t.any?`<button data-a="plan">${t.plan===ymd(new Date())?'Remove from today':'Plan for today'}</button>`:''}<div class="lpp"><span>Priority</span>${[['','#8e8e93'],['low',PC.low],['med',PC.med],['high',PC.high]].map(p=>`<button data-a="pri" data-v="${p[0]}" style="--c:${p[1]}" class="${(t.pri||'')===p[0]?'on':''}" aria-label="${p[0]||'none'}"></button>`).join('')}</div><button data-a="edit">Edit</button><button data-a="del" class="danger">Delete</button>`;
  m.dataset.id=t.id;
  const r=row.getBoundingClientRect(),H=250,top=(r.bottom+H+16<innerHeight)?r.bottom+8:Math.max(8,r.top-H-8);
  m.style.top=top+'px';m.style.left=Math.max(12,Math.min(innerWidth-242,r.left+16))+'px';
  $('#lpo').hidden=false;m.hidden=false;
}
function closeLPM(){$('#lpo').hidden=true;$('#lpm').hidden=true}
$('#lpo').addEventListener('click',closeLPM);
$('#lpm').addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;const t=tasks.find(x=>x.id===$('#lpm').dataset.id);if(!t)return;const a=b.dataset.a;closeLPM();
  if(a==='done'){const row=list.querySelector('[data-id="'+t.id+'"]');if(row)toggleDone(t,row)}
  else if(a==='resc')openResc([t.id]);
  else if(a==='plan'){t.plan=t.plan===ymd(new Date())?'':ymd(new Date());Store.save(tasks);render()}
  else if(a==='pri'){pushUndo('Priority changed');t.pri=b.dataset.v||null;Store.save(tasks);render()}
  else if(a==='edit'){curId=t.id;openEdit()}
  else if(a==='del'&&await sure('Delete this task?')){pushUndo('Task deleted');tasks=tasks.filter(x=>x.id!==t.id);Store.save(tasks);render()}
});

/* ===== reschedule ===== */
function openResc(ids){if(!ids.length)return;RS={ids};$('#rs-n').textContent=ids.length+(ids.length===1?' task':' tasks');openSheet('resc')}
function shiftTo(t,ds){
  t.date=ds;t.any=false;
  if(ds===ymd(new Date())&&t.start&&endAt(t)<new Date()){
    const mn=x=>+x.slice(0,2)*60+ +x.slice(3,5),dur=t.end?mn(t.end)-mn(t.start):0,n=new Date(Date.now()+15*60000),m=Math.ceil((n.getHours()*60+n.getMinutes())/30)*30;
    if(m>=1410){t.start=null;t.end=null}else{t.start=pad(Math.floor(m/60))+':'+pad(m%60);const e=m+dur;t.end=dur>0&&e<1440?pad(Math.floor(e/60))+':'+pad(e%60):null}
  }
  delete t.snooze;t.fired=fireTimes(t).filter(f=>f<=Date.now());
}
function doResched(ids,mode,date){
  pushUndo('Rescheduled '+ids.length+(ids.length===1?' task':' tasks'));
  const ts=ids.map(id=>tasks.find(x=>x.id===id)).filter(Boolean).sort(cmp),td=new Date();
  ts.forEach((t,i)=>mode==='anytime'?(t.any=true,t.date='',t.start=null,t.end=null,t.repeat=null,t.days=null,t.fired=[],delete t.snooze):shiftTo(t,mode==='today'?ymd(td):mode==='tomorrow'?ymd(addDays(td,1)):mode==='spread'?ymd(addDays(td,1+i%5)):date));
  Store.save(tasks);buzz(10);render();
}
$('#resc').addEventListener('click',e=>{
  const b=e.target.closest('[data-m]');if(!b)return;const m=b.dataset.m;
  if(m==='pick')openPick('date',ymd(new Date()),v=>doResched(RS.ids,'date',v),false,1);
  else{doResched(RS.ids,m);closeAll()}
});

/* ===== search ===== */
let sqF='all';
function doSearch(){
  const q=$('#sq').value.trim().toLowerCase(),R=$('#sq-r');
  if(!q){$('#sq-n').textContent='Search, or ask a question';R.innerHTML='<div class="ask-sug"><small>Try asking</small>'+askSuggest().map(x=>'<button data-ask="'+x+'">'+x+'</button>').join('')+'</div>';return}
  const want=k=>sqF==='all'||sqF===k||(sqF==='open'&&k==='task');let n=0,h='';
  const sec=(t,x)=>{if(!x.length)return;n+=x.length;h+='<div class="sq-h">'+t+'</div>'+x.join('')};
  const row=(attr,t,sub,r,st)=>`<button class="opt" ${attr}><span style="min-width:0"><b style="font-weight:600${st||''}">${esc(t)}</b><br><small style="color:var(--sub)">${sub}</small></span><span class="v" style="color:var(--sub)">${r||'›'}</span></button>`;
  if(want('task')){sec('Tasks',tasks.filter(t=>{if(sqF==='open'&&t.done)return false;const sj=t.sid&&subj(t.sid);return(t.title+' '+(t.desc||'')+' '+(t.tags||[]).join(' ')+' '+t.category+' '+(sj?sj.name:'')).toLowerCase().includes(q)})
    .sort((a,b)=>(a.done-b.done)||(a.date<b.date?-1:1)).slice(0,30).map(t=>{const sj=t.sid&&subj(t.sid);return row('data-id="'+t.id+'"',t.title,(sj?esc(sj.name)+' · ':'')+dateTxt(t.date)+' · '+(t.start?timeTxt(t):'All day'),'›',t.done?';text-decoration:line-through;color:var(--sub)':'')}))}
  if(want('note')){try{sec('Notes',M.notes.map(nNorm).filter(x=>!x.dl&&!x.lock&&!nEmpty(x)&&nMatch(x,q)).sort((a,b)=>b.u-a.u).slice(0,20).map(x=>row('data-sn="'+x.id+'"',x.ti||(x.ty==='l'?(x.ck[0]||{}).x:x.tx.split('\n')[0])||'Note',(x.ty==='l'?'Checklist · '+x.ck.filter(i=>i.d).length+'/'+x.ck.length:'Note')+(x.ar?' · Archived':'')+((x.lb||[]).length?' · #'+esc(x.lb[0]):''),'📝')))}catch(e){}}
  if(want('money')){try{const bn=id=>(bkOf(id)||{}).name||'',an=id=>(accOf(id)||{}).name||'';
    sec('Money',M.tx.filter(t=>!t.mv&&((t.desc||'')+' '+bn(t.b||t.ib)+' '+an(t.acc||t.ia)+' '+t.amt+' '+fmd(t.date)).toLowerCase().includes(q)).sort((a,b)=>a.date<b.date?1:-1).slice(0,20)
      .map(t=>row('data-sm="'+t.id+'"',t.desc||(t.kind==='inc'?'Income':'Expense'),esc(bn(t.b||t.ib)||'No folder')+' · '+fmd(t.date),(t.kind==='inc'?'+':'')+inr(t.amt))))}catch(e){}}
  if(want('rem')){try{sec('Remember',jget('tf_rem',[]).filter(r=>((r.sub||'')+' '+(r.text||'')).toLowerCase().includes(q)).sort((a,b)=>(b.ts||0)-(a.ts||0)).slice(0,15).map(r=>row('data-srm="'+r.id+'"',((r.sub||(r.text||'').split('\n')[0])||'Saved item').slice(0,70),'Saved · '+(r.kept?'Kept':'To sort'),'🔖')))}catch(e){}}
  if(want('wallet')){if(WL.unlocked){sec('Wallet',WL.cards.filter(c=>((c.name||'')+' '+wtOf(c.type)[1]+' '+(c.who||'')+' '+(c.note||'')).toLowerCase().includes(q)).slice(0,20).map(c=>row('data-sw="'+c.id+'"',c.name,wtOf(c.type)[1]+(c.who?' · '+esc(c.who):''),wtOf(c.type)[2])))}
    else if(wPin()&&CR()&&!WL.mode)h+='<div class="sq-h">Wallet</div><div class="sq-pin"><span>🔒 The Wallet is locked. Enter its PIN to include your cards.</span><input id="sq-pin" type="password" inputmode="numeric" maxlength="4" placeholder="PIN" autocomplete="off"></div>'}
  let A=null;try{A=askAnswer(q)}catch(e){}
  $('#sq-n').textContent=A?(n?'Answer · '+n+(n===1?' result':' results'):'Answer'):n?n+(n===1?' result':' results'):'No results';R.innerHTML=(A?askHTML(A):'')+h;
}
$('#sbtn').addEventListener('click',()=>{$('#sq').value='';sqF='all';openSheet('srch');doSearch();setTimeout(()=>$('#sq').focus(),330)});
$('#sq').addEventListener('input',doSearch);
$('#sq-r').addEventListener('input',async e=>{
  if(e.target.id!=='sq-pin'||e.target.value.length<4)return;const v=e.target.value;e.target.value='';
  if(await wlCheck(v)){WL.unlocked=true;window.__wlSU=true;await wlLoad();doSearch()}else{buzz('err');flash('Wrong PIN')}
});
$('#sq-f').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;sqF=b.dataset.f;$('#sq-f').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));doSearch()});
$('#sq-r').addEventListener('click',e=>{const sg=e.target.closest('[data-ask]');if(sg){$('#sq').value=sg.dataset.ask;doSearch();return}const b=e.target.closest('[data-id],[data-sn],[data-sm],[data-sw]');if(!b)return;
  if(b.dataset.id){curId=b.dataset.id;openSheet('details');return}
  const go=f=>{closeAll();setTimeout(f,380)};
  if(b.dataset.sn)go(()=>{setTab('notes');setTimeout(()=>nOpen(b.dataset.sn),120)});
  else if(b.dataset.srm)go(()=>setTab('remember'));
  else if(b.dataset.sm)go(()=>{setTab('money');setTimeout(()=>openExp(b.dataset.sm),120)});
  else if(b.dataset.sw){window.__wlSU=false;go(()=>{setTab('wallet');setTimeout(()=>{if(WL.unlocked)wlView(b.dataset.sw)},350)})}
});

/* ===== navigation: sheets and tabs use browser history so Back goes to the previous page ===== */
let stack=[];
const SHEETS={details:'#sheet',edit:'#edit',cont:'#cont',pick:'#pick',mx:'#mx',cs:'#cs',mm:'#mm',cal:'#cal',sg:'#sg',wn:'#wn',sb:'#sb',rn:'#rn',npad:'#npad',nk:'#nk',hcz:'#hcz',xd:'#xd',tr:'#tr',nw:'#nw',td:'#td',nq:'#nq',wrp:'#wrp',wl:'#wl',pf:'#pf',wz:'#wz',hp:'#hp',pv:'#pv',ml:'#ml',mw:'#mw',mf:'#mf',mb:'#mb',mk:'#mk',ma:'#ma',me:'#me',mu:'#mu',mc:'#mc',mt:'#mt',mr:'#mr',rev:'#rev',focus:'#focus',intro:'#intro',qa:'#qa',resc:'#resc',srch:'#srch'};
function showSheets(){
  const top=stack[stack.length-1],vis=top==='pick'?stack.slice(-2):top?[top]:[];
  Object.keys(SHEETS).forEach(k=>$(SHEETS[k]).classList.toggle('show',vis.includes(k)));
  $('#ov').classList.toggle('show',stack.length>0);
  if(top==='details')drawDetails();
  if(top==='cont')drawContests();
  if(top==='ml')drawLoans();if(top==='cs')drawCash();if(top==='mm')drawXfer();if(top==='cal')drawCal();if(top==='wn')drawWn();if(top==='sb')drawSubs();if(top==='rn')drawRc();if(!stack.includes('wrp')&&typeof WR!=='undefined'&&WR)wrClose();if(!stack.includes('nk')&&window.__nkOpen)nClosed();if(!stack.includes('srch')&&window.__wlSU){window.__wlSU=false;if(tab!=='wallet')wlLock()}if(top!=='npad'&&top!=='nk'&&tab==='notes')renderNotes();if(top==='pf')drawPf();if(top==='hp')drawHp();if(top==='pv')drawPv();if(top==='sg')drawGoals();if(top==='mf')drawLoanF();if(top==='mw')drawWish();if(top==='mb')drawBucket();if(top==='ma')drawBudget();if(top==='me')drawAll();if(top==='mu')drawUdhar();if(top==='mr')drawReport();if(top==='mc')drawRecur();if(top==='mt')drawMove();if(top==='intro')drawIntro();if(top==='rev')drawRev();if(top==='focus')startFocus();else stopFocus();if(top==='srch')doSearch();
  if(!stack.length)document.activeElement&&document.activeElement.blur&&document.activeElement.blur();
}
function openSheet(n){if(n==='details')$('#sheet').classList.remove('full');stack.push(n);history.pushState({tab,stack:stack.slice()},'');showSheets()}
const closeTop=()=>{if(stack.length)history.back()};
const closeAll=()=>{if(stack.length)history.go(-stack.length)};
addEventListener('popstate',e=>{closeLPM();const st=e.state||{tab:'home',stack:[]};stack=(st.stack||[]).slice();if(st.tab&&st.tab!==tab)setTab(st.tab,true);showSheets();
  if(st.root){flash('Press back again to exit');clearTimeout(window.__bk);window.__bk=setTimeout(()=>{if(history.state&&history.state.root)history.pushState({tab:'home',stack:[]},'')},2200)}});
$('#ov').addEventListener('click',closeTop);
function setTab(t,np){
  const prev=tab;
  if(prev==='wallet'&&t!=='wallet')wlLock();
  if(!np&&t!==tab)history.pushState({tab:t,stack:[]},'');
  tab=t;document.body.dataset.tab=t;
  $('#ttl').textContent={home:'Home',today:'Tasks',upcoming:'Upcoming',money:'Money',progress:'Progress',settings:'Profile',notes:'Notepad',wallet:'Wallet',remember:'Remember'}[t];
  document.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.menu!==undefined?(t==='progress'||t==='settings'||t==='wallet'||t==='notes'||t==='remember'):(b.dataset.tab===t||(t==='upcoming'&&b.dataset.tab==='today'))));
  $('#dash').hidden=t!=='today';$('#wstrip').hidden=t!=='today';$('#list').hidden=!(t==='today'||t==='upcoming');$('#money').hidden=t!=='money';$('#tseg').hidden=!(t==='today'||t==='upcoming');document.querySelectorAll('#tseg button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));$('#progress').hidden=t!=='progress';$('#settings').hidden=t!=='settings';$('#wallet').hidden=t!=='wallet';$('#home').hidden=t!=='home';$('#notes').hidden=t!=='notes';$('#remember').hidden=t!=='remember';
  const dir=window.__tfRan?tabDir(prev,t):0;window.scrollTo(0,0);slideIn(dir);if(t!==prev&&window.__tfRan)try{pgDots()}catch(e){}lastKey='';switchUntil=performance.now()+520;
  const tok=++window.__tfTok;
  const go=()=>{if(tok!==window.__tfTok)return;
    if(tab==='notes'&&stale('notes'))renderNotes();
    if(tab==='progress'&&stale('progress'))renderProgress();
    if(tab==='settings'&&stale('settings'))renderSettings();
    if(tab==='wallet')renderWallet();
    if(tab==='remember'){RMV.stick=true;renderRemember();rmIntake()}
    if(tab==='money')$('#money').dataset.fresh='1';
    render();window.scrollTo(0,0);staggerPage();
  };
  /* first draw is immediate; later switches paint the tab + slide first, then draw the page */
  if(!window.__tfRan){window.__tfRan=1;go()}else requestAnimationFrame(()=>setTimeout(go,0));
}
$('.tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){buzz(8);if(b.dataset.menu!==undefined)toggleMenu();else{closeMenu();setTab(b.dataset.tab)}}});

/* ===== task details ===== */
function drawDetails(){
  const t=tasks.find(x=>x.id===curId);if(!t)return;
  $('#d-t').textContent=t.title;$('#d-w').textContent=t.any?'Anytime · no deadline':fullDate(t.date)+' · '+(t.start?timeTxt(t):'All day');
  $('#d-chips').innerHTML=(subj(t.sid)?`<span class="chip" style="--c:${subj(t.sid).color}">${esc(subj(t.sid).name)}</span>`:'')+`<span class="chip" style="--c:${COLORS[t.category]}">${t.category}</span>`+(t.pri?`<span class="chip" style="--c:${PC[t.pri]}">${PRL[t.pri]} priority</span>`:'')+(t.tags||[]).map(x=>`<span class="chip" style="--c:#8e8e93">#${esc(x)}</span>`).join('');
  $('#d-desc').textContent=t.desc||'';$('#d-desc').hidden=!t.desc;
  $('#d-steps').innerHTML=(t.subs||[]).map((x,i)=>`<div class="opt${x.d?' on':''}" data-s="${i}"><span>${esc(x.t)}</span><span><span class="tick">✓</span> <button data-x="${i}" aria-label="Remove step" style="color:var(--sub);padding:0 4px">✕</button></span></div>`).join('');
  const row=(a,b)=>`<div class="srow"><span>${a}</span><span class="v">${b}</span></div>`;
  $('#d-info').innerHTML=estRow(t)+row('Repeat',t.repeat?repTxt(t):'Never')+row('Reminders',t.rem&&t.rem.length?t.rem.map(r=>SH[r]).join(', '):'None')+(t.link?`<a class="srow" href="${esc(t.link)}" target="_blank" rel="noopener"><span>Open link</span><span class="v" style="color:var(--blue)">›</span></a>`:'');
  $('#d-histh').hidden=!t.repeat;$('#d-hist').innerHTML=t.repeat?repHistory(t):'';
  $('#d-done').textContent=t.done?'Mark as not done':'Mark as done';
}
$('#d-edit').addEventListener('click',()=>openEdit());
$('#d-done').addEventListener('click',()=>{const t=tasks.find(x=>x.id===curId);if(!t)return;buzz(t.done?'tap':'ok');pushUndo(t.done?'Marked not done':'Task completed');if(!t.done)logDone(t);t.done=!t.done;Store.save(tasks);closeAll();render()});
$('#d-del').addEventListener('click',async ()=>{const t=tasks.find(x=>x.id===curId);if(!t||!await sure('Delete this task?'))return;closeAll();pushUndo('Task deleted');tasks=tasks.filter(x=>x.id!==t.id);Store.save(tasks);render();buzz('warn')});
$('#d-sn').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const t=tasks.find(x=>x.id===curId);if(!t)return;const m=b.dataset.m;
  t.snooze=m==='tm'?new Date(ymd(addDays(new Date(),1))+'T09:00:00').getTime():Date.now()+ +m*60000;Store.save(tasks);closeAll();render();
});
$('#d-steps').addEventListener('click',e=>{
  const t=tasks.find(x=>x.id===curId),r=e.target.closest('[data-s]');if(!t||!r)return;const i=+r.dataset.s;
  if(e.target.closest('[data-x]'))t.subs.splice(i,1);else t.subs[i].d=!t.subs[i].d;Store.save(tasks);drawDetails();render();
});
function addSub(){const v=$('#sub-in').value.trim(),t=tasks.find(x=>x.id===curId);if(!v||!t)return;(t.subs=t.subs||[]).push({t:v,d:false});$('#sub-in').value='';Store.save(tasks);drawDetails();render()}
$('#sub-add').addEventListener('click',addSub);$('#sub-in').addEventListener('keydown',e=>{if(e.key==='Enter')addSub()});
$('#banner').addEventListener('click',()=>{});
$('#bn-sn').addEventListener('click',()=>{if(bnTask){bnTask.snooze=Date.now()+S.snooze*60000;Store.save(tasks);render()}hideBanner()});
$('#bn-x').addEventListener('click',hideBanner);

/* ===== edit ===== */
let E=null;
const CATS=['Task','Contest','Homework','Assignment','Exam'];
function openEdit(){
  const t=tasks.find(x=>x.id===curId);if(!t)return;
  E={mon:t.repeat==='monthly',any:!!t.any,sid:t.sid||'',date:t.date||ymd(new Date()),start:t.start||null,end:t.end||null,cat:t.category,pri:t.pri||'',days:effDays(t).slice(),rem:(t.rem||[]).slice()};
  $('#e-title').value=t.title;$('#e-desc').value=t.desc||'';$('#e-tags').value=(t.tags||[]).join(', ');$('#e-ct').value=t.cnt?t.cnt.target:'';$('#e-cd').value=t.cnt?t.cnt.done:'';drawEdit();openSheet('edit');
}
function drawEdit(){
  $('#e-any').checked=!!E.any;['#e-date','#e-st','#e-en'].forEach(i=>$(i).style.display=E.any?'none':'');$('#e-date-v').textContent=fullDate(E.date);$('#e-st-v').textContent=E.start?t12(E.start):'None';$('#e-en-v').textContent=E.start&&E.end?t12(E.end):'None';
  $('#e-en').style.opacity=E.start?1:.4;
  $('#e-days').innerHTML=['S','M','T','W','T','F','S'].map((l,i)=>`<button data-d="${i}" class="${E.days.includes(i)?'on':''}">${l}</button>`).join('');
  $('#e-rt').textContent=E.days.length?'Repeats: '+repTxt({repeat:'days',days:E.days.slice().sort()}):(E.mon?'Repeats monthly':'Does not repeat');
  $('#e-rem').innerHTML=OPTS.map(o=>`<button data-r="${o[0]}" class="${E.rem.includes(o[0])?'on':''}">${SH[o[0]]}</button>`).join('');
  $('#e-cat').innerHTML=CATS.map(c=>`<button data-c="${c}" class="${c===E.cat?'on':''}">${c}</button>`).join('');
  $('#e-pri').innerHTML=[['','None'],['low','Low'],['med','Medium'],['high','High']].map(x=>`<button data-pr="${x[0]}" class="${x[0]===E.pri?'on':''}">${x[1]}</button>`).join('');
}
$('#edit').addEventListener('click',e=>{
  const q=s=>e.target.closest(s);let b;
  if(b=q('#e-days [data-d]')){const i=+b.dataset.d;E.days=E.days.includes(i)?E.days.filter(x=>x!==i):E.days.concat(i);drawEdit()}
  else if(b=q('[data-p]')){E.days=b.dataset.p==='all'?[0,1,2,3,4,5,6]:b.dataset.p==='wk'?[1,2,3,4,5]:[];drawEdit()}
  else if(b=q('[data-r]')){const r=+b.dataset.r;E.rem=E.rem.includes(r)?E.rem.filter(x=>x!==r):E.rem.concat(r);drawEdit()}
  else if(b=q('[data-c]')){E.cat=b.dataset.c;drawEdit()}
  else if(b=q('[data-pr]')){E.pri=b.dataset.pr;drawEdit()}
  else if(q('#e-date'))openPick('date',E.date,v=>{E.date=v;drawEdit()});
  else if(q('#e-st'))openPick('time',E.start,v=>{E.start=v;if(!v)E.end=null;drawEdit()},true);
  else if(q('#e-en')){if(E.start)openPick('time',E.end||E.start,v=>{E.end=v;drawEdit()},true)}
});
$('#e-cancel').addEventListener('click',closeTop);
$('#e-save').addEventListener('click',()=>{
  const t=tasks.find(x=>x.id===curId);if(!t)return;
  const title=$('#e-title').value.trim();if(!title){$('#e-title').focus();return}
  const oldDate=t.date;t.title=title;t.desc=$('#e-desc').value.trim();t.date=E.any?'':E.date;if(t.done&&t.date!==oldDate)t.done=false;t.any=!!E.any;t.start=E.any?null:E.start;t.end=E.start&&!E.any?E.end:null;t.category=E.cat;t.pri=E.pri||null;
  t.tags=[...new Set($('#e-tags').value.split(/[,\s]+/).map(x=>x.replace(/^#/,'').toLowerCase().replace(/[^a-z0-9_-]/g,'')).filter(Boolean))].slice(0,6);
  t.rem=E.rem.slice().sort((a,b)=>b-a);
  {const tg=Math.round(+$('#e-ct').value||0);if(tg>0){t.cnt={target:tg,done:Math.max(0,Math.min(tg,Math.round(+$('#e-cd').value||0)))};if(t.cnt.done>=tg&&!t.done){logDone(t);t.done=true}}else delete t.cnt}
  const d=E.days.slice().sort();
  if(!E.any&&d.length){t.repeat=d.length===7?'daily':'days';t.days=d.length===7?null:d;let x=new Date(t.date+'T00:00:00');for(let g=0;g<8&&!d.includes(x.getDay());g++)x=addDays(x,1);t.date=ymd(x)}
  else if(!(E.mon&&!E.any)){t.repeat=null;t.days=null}
  delete t.snooze;t.fired=fireTimes(t).filter(f=>f<=Date.now());
  Store.save(tasks);buzz(10);render();closeTop();
});

/* ===== iOS-style wheel pickers ===== */
let pk=null;const IH=36;
function openPick(kind,val,cb,clr,extra){
  const now=new Date(),w=[];
  if(kind==='date'){const[y,m,d]=(val||ymd(now)).split('-').map(Number),cy=now.getFullYear(),yrs=[];for(let i=Math.min(cy-1,y);i<=Math.max(cy+5,y);i++)yrs.push(i);
    pk={kind,cb,yrs};w.push([MON.map(x=>x[0].toUpperCase()+x.slice(1)),m-1],[Array.from({length:31},(_,i)=>i+1),d-1],[yrs,yrs.indexOf(y)])}
  else{const[h,mi]=(val||pad(now.getHours())+':'+pad(Math.floor(now.getMinutes()/5)*5)).split(':').map(Number);pk={kind,cb};
    if(S.h24)w.push([Array.from({length:24},(_,i)=>pad(i)),h],[Array.from({length:60},(_,i)=>pad(i)),mi]);
    else w.push([Array.from({length:12},(_,i)=>i+1),(h%12||12)-1],[Array.from({length:60},(_,i)=>pad(i)),mi],[['AM','PM'],h>=12?1:0])}
  pk.extra=extra||0;$('#pk-title').textContent=kind==='date'?'Date':'Time';$('#pk-clear').hidden=!clr;
  $('#pk-w').innerHTML=w.map(c=>`<div class="wi"><div class="pad"></div>${c[0].map(x=>`<div class="it">${x}</div>`).join('')}<div class="pad"></div></div>`).join('');
  openSheet('pick');
  const cols=[...document.querySelectorAll('#pk-w .wi')],set=()=>cols.forEach((el,i)=>el.scrollTop=w[i][1]*IH);set();requestAnimationFrame(set);
}
const pkIdx=()=>[...document.querySelectorAll('#pk-w .wi')].map(el=>Math.max(0,Math.min(el.querySelectorAll('.it').length-1,Math.round(el.scrollTop/IH))));
$('#pk-ok').addEventListener('click',()=>{
  const ix=pkIdx();let v;
  if(pk.kind==='date'){const y=pk.yrs[ix[2]],m=ix[0],d=Math.min(ix[1]+1,new Date(y,m+1,0).getDate());v=y+'-'+pad(m+1)+'-'+pad(d)}
  else if(S.h24)v=pad(ix[0])+':'+pad(ix[1]);
  else{let h=ix[0]+1;if(h===12)h=0;if(ix[2]===1)h+=12;v=pad(h)+':'+pad(ix[1])}
  const cb=pk.cb,ex=pk.extra;cb(v);if(ex)history.go(-(1+ex));else closeTop();buzz(6);
});
$('#pk-clear').addEventListener('click',()=>{const cb=pk.cb,ex=pk.extra;cb(null);if(ex)history.go(-(1+ex));else closeTop()});

/* ===== contests sheet ===== */
$('#cbtn').addEventListener('click',()=>{openSheet('cont');if(!CT.t||Date.now()-CT.t>6*36e5)refreshContests()});
$('#c-ref').addEventListener('click',refreshContests);
$('#c-list').addEventListener('click',e=>{const b=e.target.closest('.cadd');if(b&&!b.classList.contains('on'))addContest(b.dataset.k)});

