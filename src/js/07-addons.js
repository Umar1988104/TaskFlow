/* ===== v7.15: Notepad, Keep-style (lists, colours, labels, archive, trash) ===== */
const NCOL=['','#ffd60a','#ff9f0a','#30d158','#64d2ff','#bf5af2','#ff375f','#00c7be','#a2845e','#8e8e93'];
const NS={v:'all',lb:'',list:localStorage.getItem('tf_nview')==='1'};
let ND=null;const NK={n:null,dt:0,doneOpen:false,isNew:false};
const nCol=n=>n.col?NCOL[n.col]:'';
function nNorm(n){
  if(n.ty)return n;
  const ls=(n.t||'').split('\n');n.ti=/^[☐☑]/.test(ls[0]||'')?'':(ls.shift()||'').trim();
  const has=ls.some(l=>/^[☐☑]/.test(l));
  if(has){n.ty='l';n.tx='';n.ck=ls.filter(l=>l.trim()).map(l=>{const m=/^([☐☑]) ?(.*)$/.exec(l);return{id:uid(),x:m?m[2]:l.trim(),d:!!m&&m[1]==='☑'}})}
  else{n.ty='t';n.ck=[];n.tx=ls.join('\n').replace(/^\n+|\n+$/g,'')}
  n.lb=n.lb||[];return n;
}
function nSync(n){n.t=(n.ti||'')+'\n'+(n.ty==='l'?n.ck.map(i=>(i.d?'☑ ':'☐ ')+i.x).join('\n'):n.tx||'')}
const nEmpty=n=>!((n.ti||'').trim()||(n.tx||'').trim()||(n.ck||[]).some(i=>i.x.trim()));
const nMatch=(n,q)=>!q||((n.ti||'')+' '+(n.tx||'')+' '+n.ck.map(i=>i.x).join(' ')+' '+(n.lb||[]).join(' ')).toLowerCase().includes(q);
function nList(){
  const q=NQ.trim().toLowerCase();let L=M.notes.filter(n=>!nEmpty(n)||n===NK.n);
  L=NS.v==='trash'?L.filter(n=>n.dl):NS.v==='arch'?L.filter(n=>n.ar&&!n.dl):NS.v==='rem'?L.filter(n=>!n.dl&&n.rd&&tasks.some(t=>t.id===n.rt&&!t.done)).sort((a,b)=>a.rd<b.rd?-1:1):L.filter(n=>!n.ar&&!n.dl&&(NS.v!=='list'||n.ty==='l'));
  if(NS.lb)L=L.filter(n=>(n.lb||[]).includes(NS.lb));
  return L.filter(n=>nMatch(n,q)).sort((a,b)=>NS.v==='rem'?(a.rd<b.rd?-1:1):(b.pin?1:0)-(a.pin?1:0)||b.u-a.u);
}
function nCard(n){
  const c=nCol(n),tr=NS.v==='trash';let body='',foot='';
  if(n.lock)body='<span class="nk-tx">'+'🔒'+' Locked. Enter your PIN to open.</span>';
  else if(n.ty==='l'){const op=n.ck.filter(i=>!i.d),dn=n.ck.length-op.length;
    body=`<div class="nk-li">${op.slice(0,6).map(i=>`<span class="nk-it"><i class="nk-bx"></i><em>${esc(i.x)}</em></span>`).join('')}${op.length>6?`<small>+ ${op.length-6} more</small>`:''}</div>`;
    foot=n.ck.length?`<span class="nk-rg" style="--p:${Math.round(dn/n.ck.length*100)}"></span><small>${dn}/${n.ck.length} done</small>`:''}
  else if(n.tx.trim())body=`<span class="nk-tx">${esc(n.tx.slice(0,320))}</span>`;
  const rmT=!n.lock&&n.rd&&tasks.find(t=>t.id===n.rt&&!t.done),rm=rmT?`<span class="nk-rm${new Date(n.rd)<Date.now()?' late':''}">⏰ ${nRdTxt(n.rd)}</span>`:'';
  const lbs=rm+(!n.lock&&(n.lb||[]).length?`<div class="nk-lb">${n.lb.slice(0,3).map(l=>`<u>${esc(l)}</u>`).join('')}</div>`:'');
  return `<div class="ncard nk${n.pin?' pin':''}" data-nid="${n.id}" role="button" tabindex="0" style="--nc:${c||'var(--sub)'};${c?'background:color-mix(in srgb,'+c+' 24%,var(--card))':''}">${n.pin?'<i class="nk-pn"></i>':'<i class="nk-tape"></i>'}${n.lock?'':(n.ti?`<b>${esc(n.ti.slice(0,90))}</b>`:'')}${body}${lbs}<div class="nk-ft">${foot}<small>${(n.tl||[]).length?'🔗'+' ':''}${ntDate(n.u)}</small></div>${tr?`<div class="nk-tr"><button data-nr="${n.id}">↩ Restore</button><button data-nx="${n.id}">Delete</button></div>`:''}</div>`;
}
function nGrid(){
  const L=nList();
  if(!L.length){const e={all:['📝','Your notepad is empty','Write a note or make a checklist.'],list:['☑','No checklists yet','Tap ☑ to make one.'],rem:['⏰','No reminders yet','Open a note and tap Remind.'],arch:['🗄️','Nothing archived','Archive notes you want out of the way.'],trash:['🗑️','Trash is empty','Deleted notes stay here for 7 days.']}[NS.v];return emptyBox(e[0],e[1],e[2],'')}
  const pn=NS.v==='trash'?[]:L.filter(n=>n.pin),rest=L.filter(n=>!pn.includes(n)),g=a=>`<div class="nk-grid${NS.list?' one':''}">${a.map(nCard).join('')}</div>`;
  return (pn.length?`<p class="nk-sec">Pinned</p>${g(pn)}${rest.length?'<p class="nk-sec">Others</p>':''}`:'')+(rest.length?g(rest):'');
}
function nDraw(){
  const el=$('#notes');if(!el)return;const now=Date.now(),b4=M.notes.length;
  M.notes=(M.notes||[]).filter(n=>!(n.dl&&now-n.dl>6048e5));M.notes.forEach(nNorm);if(M.notes.length!==b4)saveM();
  const real=M.notes.filter(n=>!nEmpty(n)),live=real.filter(n=>!n.dl&&!n.ar),lists=live.filter(n=>n.ty==='l').length,ar=real.filter(n=>n.ar&&!n.dl).length,tr=real.filter(n=>n.dl).length,lb=[...new Set(real.filter(n=>!n.dl).flatMap(n=>n.lb||[]))];
  el.innerHTML=`<div class="nk-h"><div class="nk-cnt">${live.length} note${live.length===1?'':'s'}${lists?' · '+lists+' list'+(lists===1?'':'s'):''}</div><button class="nk-vw" data-nk="view" aria-label="Switch layout">${NS.list?'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>':'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'}</button></div>
  <div class="nk-cap"><button data-nk="new">Take a note…</button><button data-nk="newl" aria-label="New checklist"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7l2 2 3-3.5M4 17l2 2 3-3.5M12.5 8h7.5M12.5 18h7.5"/></svg></button></div>
  <input class="tin nk-q" id="nk-q" placeholder="Search notes, items, labels" value="${esc(NQ)}" autocomplete="off">
  <div class="nk-tabs">${[['all','Notes'],['list','Lists'],['rem','Reminders'],['arch','Archive'+(ar?' '+ar:'')],['trash','Trash'+(tr?' '+tr:'')]].map(([k,n])=>`<button data-nv="${k}" class="${NS.v===k?'on':''}">${n}</button>`).join('')}${lb.map(l=>`<button data-nlb="${esc(l)}" class="lb${NS.lb===l?' on':''}"># ${esc(l)}</button>`).join('')}</div>
  ${NS.v==='trash'&&tr?'<div class="nk-tb"><span>Notes in Trash are deleted after 7 days.</span><button data-nk="empty">Empty Trash</button></div>':''}
  <div id="nk-grid">${nGrid()}</div>`;
}
renderNotes=function(){const old=snap('notes');nDraw();flipRun('notes',old)};
$('#notes').addEventListener('input',e=>{if(e.target.id==='nk-q'){NQ=e.target.value;$('#nk-grid').innerHTML=nGrid()}});
$('#notes').addEventListener('click',e=>{
  const t=e.target.closest('[data-nk],[data-nv],[data-nlb],[data-ni],[data-nid],[data-nr],[data-nx]');if(!t)return;const d=t.dataset;
  if(d.nr){const n=M.notes.find(x=>x.id===d.nr);if(n){delete n.dl;saveM();nDraw();flash('Note restored')}}
  else if(d.nx){if(sure('Delete this note forever?')){M.notes=M.notes.filter(x=>x.id!==d.nx);saveM();nDraw()}}
  else if(d.ni){const c=t.closest('[data-nid]'),n=c&&M.notes.find(x=>x.id===c.dataset.nid),i=n&&n.ck.find(x=>x.id===d.ni);if(i){i.d=true;nSync(n);saveM();buzz(6);t.classList.add('gone');setTimeout(()=>{$('#nk-grid').innerHTML=nGrid()},260)}}
  else if(d.nid){if(Date.now()<(window.__lpt||0))return;nOpen(d.nid)}
  else if(d.nk==='new')nOpen(null,'t');else if(d.nk==='newl')nOpen(null,'l');
  else if(d.nk==='view'){NS.list=!NS.list;try{localStorage.setItem('tf_nview',NS.list?'1':'0')}catch(_){}nDraw()}
  else if(d.nk==='empty'){if(confirm('Delete everything in Trash forever?')){M.notes=M.notes.filter(n=>!n.dl);saveM();nDraw()}}
  else if(d.nv){NS.v=d.nv;NS.lb='';nDraw()}
  else if(d.nlb!==undefined){NS.lb=NS.lb===d.nlb?'':d.nlb;nDraw()}
});
/* editor */
function nOpen(id,ty){
  let n=id&&M.notes.find(x=>x.id===id);
  if(n){nNorm(n);if(n.lock){if(!S.pin){flash('Set a PIN lock in Settings, Security to open locked notes');return}const v=prompt('Enter your PIN to open this note');if(v===null)return;if(!pinOk(v)){buzz('err');flash(pinMsg());return}}}
  else n={id:uid(),t:'',ti:'',tx:'',ck:ty==='l'?[{id:uid(),x:'',d:false}]:[],ty:ty||'t',col:0,pin:false,ar:false,lb:[],tl:[],c:Date.now(),u:Date.now()};
  NK.n=n;NK.isNew=!id;NK.doneOpen=false;window.__nkOpen=true;NT=n.id;nFill();openSheet('nk');
  setTimeout(()=>{const f=n.ty==='l'?document.querySelector('#nk-open .nk-ri'):(n.ti||n.tx?null:$('#nk-ti'));if(f&&!id)f.focus()},380);
}
openNote=function(id){nOpen(id,'t')};
function nFill(){
  const n=NK.n,c=nCol(n),k=$('#nk');
  k.style.setProperty('--nkbg',c?'color-mix(in srgb,'+c+' 22%,var(--bg))':'');k.style.setProperty('--nc',c||'var(--blue)');
  $('#nk-ti').value=n.ti||'';const tx=$('#nk-tx');tx.value=n.tx||'';tx.hidden=n.ty==='l';$('#nk-ck').hidden=n.ty!=='l';
  if(n.ty==='l')nRows();else nAuto();
  $('#nk-pin').classList.toggle('on',!!n.pin);$('#nk-arch').classList.toggle('on',!!n.ar);
  $('#nk-conv').innerHTML=n.ty==='l'?'<b><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6.5h16M4 12h16M4 17.5h10"/></svg></b>To text':'<b><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7l2 2 3-3.5M4 17l2 2 3-3.5M12.5 8h7.5M12.5 18h7.5"/></svg></b>Checklist';
  $('#nk-st').textContent=NK.isNew&&nEmpty(n)?'New '+(n.ty==='l'?'checklist':'note'):'Edited '+ntDate(n.u);
  $('#nk-cols').hidden=true;$('#nk-lbp').hidden=true;$('#nk-rp').hidden=true;nLbs();nLinks();
  $('#nk-cols').innerHTML=NCOL.map((cc,i)=>`<button data-nkc="${i}" class="${(n.col|0)===i?'on':''}" style="${cc?'background:'+cc:''}" aria-label="Colour ${i}"></button>`).join('');
}
const nAuto=()=>{const t=$('#nk-tx');t.style.height='auto';t.style.height=Math.max(160,t.scrollHeight)+'px'};
function nRows(){
  const n=NK.n,op=n.ck.filter(i=>!i.d),dn=n.ck.filter(i=>i.d);
  const row=i=>`<div class="nk-r${i.d?' dn':''}" data-i="${i.id}"><i class="nk-dh" data-nh>⋮⋮</i><button class="nk-cx${i.d?' on':''}" data-nrc aria-label="Tick"></button><input class="nk-ri" value="${esc(i.x)}" placeholder="List item" maxlength="200" autocomplete="off"><button class="nk-rx" data-nrd aria-label="Remove">✕</button></div>`;
  $('#nk-ck').innerHTML=`<div id="nk-open">${op.map(row).join('')}</div><button class="nk-add" data-nadd>＋ List item</button>`+(dn.length?`<button class="nk-dhd" data-ndt>${NK.doneOpen?'▾':'▸'} ${dn.length} completed</button>${NK.doneOpen?`<div>${dn.map(row).join('')}</div>`:''}`:'');
}
function nSave(now){
  clearTimeout(NK.dt);
  const f=()=>{const n=NK.n;if(!n)return;n.ti=$('#nk-ti').value;if(n.ty==='t')n.tx=$('#nk-tx').value;
    if(nEmpty(n)&&!M.notes.includes(n))return;if(!M.notes.includes(n))M.notes.unshift(n);
    n.u=Date.now();nSync(n);saveM();$('#nk-st').textContent='Saved '+ntDate(n.u)};
  now?f():NK.dt=setTimeout(f,300);
}
function nClosed(){
  if(!window.__nkOpen)return;window.__nkOpen=false;nSave(true);const n=NK.n;
  if(n){if(n.ty==='l')n.ck=n.ck.filter(i=>i.x.trim());if(nEmpty(n))M.notes=M.notes.filter(x=>x!==n);else nSync(n);saveM()}
  NK.n=null;NT=null;
}

const nRdTxt=iso=>{const d=new Date(iso);return d.toLocaleDateString('en-IN',{day:'numeric',month:'short'})+', '+d.toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'}).toLowerCase()};
function nRemind(n,iso){
  const i=tasks.findIndex(t=>t.id===n.rt);if(i>-1)tasks.splice(i,1);n.tl=(n.tl||[]).filter(x=>x!==n.rt);n.rt='';n.rd='';
  if(!iso){Store.save(tasks);render();return true}
  const d=new Date(iso);if(isNaN(d)||d<Date.now()-6e4){flash('Pick a time in the future');return false}
  const e=new Date(d.getTime()+18e5),sd=ymd(d),en=ymd(e)!==sd?'23:59':pad(e.getHours())+':'+pad(e.getMinutes());
  const title=(n.ti||'').trim()||((n.ty==='l'?(n.ck.find(x=>!x.d)||{}).x:(n.tx||'').split('\n')[0])||'Note');
  const t={id:uid(),done:false,title:'📝 '+title.slice(0,60),desc:'Reminder from your Notepad',category:'Task',date:sd,start:pad(d.getHours())+':'+pad(d.getMinutes()),end:en,tags:['note'],pri:null,rem:[0],fired:[],subs:[]};
  t.fired=fireTimes(t).filter(f=>f<=Date.now());tasks.push(t);Store.save(tasks);askPerm();render();n.rt=t.id;n.rd=iso;n.tl=[...new Set((n.tl||[]).concat(t.id))];return true;
}
function nLbs(){const n=NK.n;$('#nk-lbs').innerHTML=(n.lb||[]).map(l=>`<u data-nlx="${esc(l)}"># ${esc(l)} ✕</u>`).join('')}
function nLinks(){const n=NK.n,ls=(n.tl||[]).map(id=>tasks.find(t=>t.id===id)).filter(Boolean);$('#nk-links').innerHTML=ls.map(t=>`<button class="ntl" data-ntg="${t.id}">${'🔗'}${esc(t.title.slice(0,28))}<i data-ntu="${t.id}">✕</i></button>`).join('')}
function nLbPanel(){
  const n=NK.n,all=[...new Set(M.notes.flatMap(x=>x.lb||[]).concat(n.lb||[]))];
  $('#nk-lbp').innerHTML=`<div class="nk-lbi"><input id="nk-lbi" placeholder="Create a label" maxlength="20" autocomplete="off"><button data-nkb="lbadd">Add</button></div><div class="nk-lbc">${all.map(l=>`<button data-nlt="${esc(l)}" class="${(n.lb||[]).includes(l)?'on':''}"># ${esc(l)}</button>`).join('')||'<small>No labels yet.</small>'}</div>`;
}
function nToggleLb(l){const n=NK.n;n.lb=n.lb||[];n.lb=n.lb.includes(l)?n.lb.filter(x=>x!==l):n.lb.concat(l);nSave(true);nLbs();nLbPanel()}
function nConv(){
  const n=NK.n;n.ti=$('#nk-ti').value;
  if(n.ty==='t'){n.tx=$('#nk-tx').value;n.ck=n.tx.split('\n').map(x=>x.trim()).filter(Boolean).map(x=>({id:uid(),x,d:false}));if(!n.ck.length)n.ck=[{id:uid(),x:'',d:false}];n.ty='l';n.tx=''}
  else{n.tx=n.ck.map(i=>i.x).filter(x=>x.trim()).join('\n');n.ck=[];n.ty='t'}
  nFill();nSave(true);
}
function nTask(){
  const n=NK.n;nSave(true);const title=((n.ti||'').trim()||(n.ty==='l'?(n.ck.find(i=>!i.d)||{}).x:n.tx.split('\n')[0])||'').trim();
  if(!title){flash('Add a title or a line first');return}
  $('#in').value=title;const tk=addTask(null,null,true),id=tk&&tk.id;
  if(id){n.tl=[...new Set((n.tl||[]).concat(id))];nSave(true);nLinks();flash('Task created from this note')}
}
function nShare(){
  const n=NK.n;nSave(true);const v=((n.ti?n.ti+'\n\n':'')+(n.ty==='l'?n.ck.map(i=>(i.d?'☑ ':'☐ ')+i.x).join('\n'):n.tx)).trim();if(!v)return;
  if(navigator.share)navigator.share({text:v}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(v).then(()=>flash('Note copied')).catch(()=>prompt('Copy this note:',v));else prompt('Copy this note:',v);
}
$('#nk').addEventListener('click',e=>{
  const t=e.target.closest('[data-nke],[data-nkb],[data-nkp],[data-nkc],[data-nrc],[data-nrd],[data-nadd],[data-ndt],[data-nlt],[data-nlx],[data-ntg],[data-ntu]');if(!t||!NK.n)return;const n=NK.n,d=t.dataset;
  const it=()=>{const r=t.closest('.nk-r');return r&&n.ck.find(x=>x.id===r.dataset.i)};
  if(d.nke==='back')closeTop();
  else if(d.nke==='pin'){nSave(true);if(nEmpty(n)){flash('Write something first');return}n.pin=!n.pin;nSave(true);t.classList.toggle('on',n.pin);flash(n.pin?'Pinned to the top':'Unpinned')}
  else if(d.nke==='arch'){nSave(true);if(nEmpty(n)){flash('Write something first');return}n.ar=!n.ar;if(n.ar)n.pin=false;nSave(true);closeTop();flash(n.ar?'Archived':'Moved back to Notes')}
  else if(d.nkb==='col'){const w=$('#nk-cols');$('#nk-lbp').hidden=true;$('#nk-rp').hidden=true;w.hidden=!w.hidden}
  else if(d.nkb==='lab'){const w=$('#nk-lbp');$('#nk-cols').hidden=true;$('#nk-rp').hidden=true;nLbPanel();w.hidden=!w.hidden;if(!w.hidden)setTimeout(()=>$('#nk-lbi').focus(),50)}
  else if(d.nkb==='lbadd'){const i=$('#nk-lbi'),v=i.value.trim().replace(/^#/,'');if(v&&!(n.lb||[]).includes(v))nToggleLb(v);else i.value=''}
  else if(d.nkb==='rem'){const w=$('#nk-rp');$('#nk-cols').hidden=true;$('#nk-lbp').hidden=true;w.hidden=!w.hidden;if(!w.hidden)$('#nk-rdt').value=n.rd||''}
  else if(d.nkp){const x=new Date();if(d.nkp==='tonight')x.setHours(20,0,0,0);else if(d.nkp==='tom'){x.setDate(x.getDate()+1);x.setHours(9,0,0,0)}else{x.setDate(x.getDate()+((8-x.getDay())%7||7));x.setHours(9,0,0,0)}$('#nk-rdt').value=ymd(x)+'T'+pad(x.getHours())+':'+pad(x.getMinutes())}
  else if(d.nkb==='rsave'){nSave(true);if(nEmpty(n)){flash('Write something first');return}const v=$('#nk-rdt').value;if(!v){flash('Pick a date and time');return}if(nRemind(n,v)){nSave(true);nLinks();$('#nk-rp').hidden=true;flash('Reminder set for '+nRdTxt(n.rd))}}
  else if(d.nkb==='rclr'){nRemind(n,'');nSave(true);nLinks();$('#nk-rp').hidden=true;flash('Reminder removed')}
  else if(d.nkb==='conv')nConv();
  else if(d.nkb==='task')nTask();
  else if(d.nkb==='share')nShare();
  else if(d.nkb==='lock'){nSave(true);if(nEmpty(n)){flash('Write something first');return}if(!S.pin){flash('Set a PIN lock in Settings, Security first');return}n.lock=!n.lock;nSave(true);flash(n.lock?'Locked. The PIN is needed to open it':'Unlocked')}
  else if(d.nkb==='del'){nSave(true);if(M.notes.includes(n)&&!sure('Move this note to Trash?'))return;if(M.notes.includes(n)){n.dl=Date.now();n.pin=false;saveM();flash('Moved to Trash')}closeTop()}
  else if(d.nkc!==undefined){n.col=+d.nkc;nFill();nSave(true);$('#nk-cols').hidden=false}
  else if(d.nrc!==undefined){const i=it();if(i){i.d=!i.d;nRows();nSave(true);buzz(6)}}
  else if(d.nrd!==undefined){const i=it();if(i){n.ck=n.ck.filter(x=>x!==i);if(!n.ck.length)n.ck=[{id:uid(),x:'',d:false}];nRows();nSave(true)}}
  else if(d.nadd!==undefined){n.ck.push({id:uid(),x:'',d:false});nRows();const a=document.querySelectorAll('#nk-open .nk-ri');if(a.length)a[a.length-1].focus()}
  else if(d.ndt!==undefined){NK.doneOpen=!NK.doneOpen;nRows()}
  else if(d.nlt!==undefined)nToggleLb(d.nlt);
  else if(d.nlx!==undefined)nToggleLb(d.nlx);
  else if(d.ntu){e.stopPropagation();n.tl=(n.tl||[]).filter(x=>x!==d.ntu);nSave(true);nLinks()}
  else if(d.ntg){curId=d.ntg;openSheet('details')}
});
$('#nk').addEventListener('input',e=>{
  const g=e.target;
  if(g.id==='nk-tx')nAuto();
  if(g.classList.contains('nk-ri')){const r=g.closest('.nk-r'),i=NK.n.ck.find(x=>x.id===r.dataset.i);if(i)i.x=g.value}
  if(g.id==='nk-ti'||g.id==='nk-tx'||g.classList.contains('nk-ri'))nSave();
});
$('#nk').addEventListener('keydown',e=>{
  const g=e.target,n=NK.n;if(!n)return;
  if(g.id==='nk-lbi'&&e.key==='Enter'){e.preventDefault();const v=g.value.trim().replace(/^#/,'');if(v&&!(n.lb||[]).includes(v))nToggleLb(v);g.value='';return}
  if(!g.classList||!g.classList.contains('nk-ri'))return;
  const r=g.closest('.nk-r'),i=n.ck.find(x=>x.id===r.dataset.i);if(!i)return;
  if(e.key==='Enter'){e.preventDefault();const ni={id:uid(),x:'',d:false};n.ck.splice(n.ck.indexOf(i)+1,0,ni);nRows();const nx=document.querySelector('#nk .nk-r[data-i="'+ni.id+'"] .nk-ri');nx&&nx.focus();nSave()}
  else if(e.key==='Backspace'&&!g.value&&n.ck.length>1){e.preventDefault();const k=n.ck.indexOf(i),pv=n.ck[k-1]||n.ck[k+1];n.ck.splice(k,1);nRows();const el=pv&&document.querySelector('#nk .nk-r[data-i="'+pv.id+'"] .nk-ri');if(el){el.focus();el.setSelectionRange(el.value.length,el.value.length)}nSave()}
});
document.addEventListener('pointerdown',e=>{const h=e.target.closest&&e.target.closest('#nk [data-nh]');if(!h)return;const row=h.closest('.nk-r');ND={row};row.classList.add('drag');try{h.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
document.addEventListener('pointermove',e=>{if(!ND)return;const y=e.clientY;for(const r of document.querySelectorAll('#nk-open .nk-r')){if(r===ND.row)continue;const b=r.getBoundingClientRect();if(y>b.top&&y<b.bottom){y<b.top+b.height/2?r.before(ND.row):r.after(ND.row);break}}});
const nDrop=()=>{if(!ND)return;const n=NK.n;if(n){const ids=[...document.querySelectorAll('#nk-open .nk-r')].map(r=>r.dataset.i),mp=Object.fromEntries(n.ck.map(i=>[i.id,i]));n.ck=ids.map(i=>mp[i]).concat(n.ck.filter(i=>i.d));nSave(true)}ND.row.classList.remove('drag');ND=null};
document.addEventListener('pointerup',nDrop);document.addEventListener('pointercancel',nDrop);

/* ===== v7.17: page dots, backup reminder ===== */
const PGO=['home','today','money','notes','progress'];
function pgDots(){const el=$('#pgdots');if(!el||(S.swipe||'on')==='off')return;const c=PGO.indexOf(tab==='upcoming'?'today':(tab==='settings'||tab==='wallet')?'progress':tab);if(c<0)return;
  el.innerHTML=PGO.map((_,i)=>`<i class="${i===c?'cur':''}"></i>`).join('');el.classList.add('on');clearTimeout(pgDots.t);pgDots.t=setTimeout(()=>el.classList.remove('on'),1500)}
function bkCard(){
  try{const td=ymd(new Date());if(S.bkSnooze&&S.bkSnooze>td)return '';
    const has=tasks.length||(M.notes||[]).length||(M.tx||[]).length;if(!has)return '';
    const days=S.lastBackup?Math.round((new Date(td)-new Date(S.lastBackup))/864e5):999;if(days<7)return '';
    return `<div class="odc bkc"><div><b>Back up your data</b><span>${S.lastBackup?'Last backup '+agoTxt(S.lastBackup):'You have never backed up'}</span></div><button data-bkn="now">Back up now</button><button data-bkn="later">Later</button></div>`}catch(e){return ''}
}
async function doBackupNow(){
  let ok=false;
  if(FS()){try{await askFsPerm()}catch(e){}ok=await autoBackup(true)}
  if(!ok){ok=await shareBackupFile();if(ok){S.lastBackup=ymd(new Date());saveS()}}
  return ok;
}
$('#home').addEventListener('click',async e=>{
  const b=e.target.closest&&e.target.closest('[data-bkn]');if(!b)return;e.stopPropagation();
  if(b.dataset.bkn==='later'){S.bkSnooze=ymd(addDays(new Date(),2));saveS();renderHome();return}
  b.textContent='Backing up…';const ok=await doBackupNow();flash(ok?'Backup saved ✓':'Could not back up: '+(S.lastBackupErr||'try again'));renderHome();
},true);

/* ===== v7.18: Home widgets, Money donut and envelopes ===== */
const DCOL=['#0a84ff','#5e5ce6','#64d2ff','#30b0c7','#8e8e93','#c7c7cc','#aeaeb2','#d1d1d6'];
function moneyExtras(){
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
{const _rm=renderMoney;renderMoney=function(){const r=_rm.apply(this,arguments);try{moneyExtras()}catch(e){}return r}}

const HW=[['tiles','Today at a glance'],['week','Week in review'],['focus','Focus tasks'],['notes','Pinned notes'],['soon','Coming up'],['short','Shortcuts']];
function homeOrder(){const o=(S.homeOrder||[]).filter(k=>HW.some(w=>w[0]===k));HW.forEach(w=>{if(!o.includes(w[0]))o.push(w[0])});return o}


function hczDraw(){
  const off=S.homeOff||[],o=homeOrder();
  $('#hcz-l').innerHTML=o.map((k,i)=>`<div class="srow"><span>${HW.find(w=>w[0]===k)[1]}</span><span class="hcz-a"><button data-hz="up" data-k="${k}" ${i?'':'disabled'} aria-label="Move up">▲</button><button data-hz="dn" data-k="${k}" ${i<o.length-1?'':'disabled'} aria-label="Move down">▼</button><label class="sw"><input type="checkbox" data-hz="tg" data-k="${k}" ${off.includes(k)?'':'checked'}><i></i></label></span></div>`).join('');
}
$('#home').addEventListener('click',e=>{
  const t=e.target.closest&&e.target.closest('[data-hz],[data-hnote]');if(!t)return;e.stopPropagation();
  if(t.dataset.hnote){setTab('notes');setTimeout(()=>nOpen(t.dataset.hnote),120);return}
  hczDraw();openSheet('hcz');
},true);
$('#hcz').addEventListener('click',e=>{
  const t=e.target.closest('[data-hz]');if(!t)return;const k=t.dataset.k,o=homeOrder(),i=o.indexOf(k);
  if(t.dataset.hz==='up'&&i>0){o.splice(i-1,0,o.splice(i,1)[0]);S.homeOrder=o}
  else if(t.dataset.hz==='dn'&&i<o.length-1){o.splice(i+1,0,o.splice(i,1)[0]);S.homeOrder=o}
  else if(t.dataset.hz==='tg'){const off=new Set(S.homeOff||[]);off.has(k)?off.delete(k):off.add(k);S.homeOff=[...off]}
  else if(t.dataset.hz==='done'){closeTop();return}
  else if(t.dataset.hz==='reset'){S.homeOrder=[];S.homeOff=[]}
  else return;
  saveS();hczDraw();renderHome();
});
if(tab==='home')renderHome();

/* ===== v7.23: Ask TaskFlow (offline answers from your own data) ===== */
function askRange(q){
  const t=new Date(),wd=(t.getDay()+6)%7,mon=addDays(t,-wd),f=ymd;
  const R=(a,b,label,pa,pb,pl)=>({a:f(a),b:f(b),label,pa:pa&&f(pa),pb:pb&&f(pb),pl});
  if(/\byesterday\b/.test(q))return R(addDays(t,-1),addDays(t,-1),'yesterday',addDays(t,-2),addDays(t,-2),'the day before');
  if(/\btoday\b/.test(q))return R(t,t,'today',addDays(t,-1),addDays(t,-1),'yesterday');
  if(/last week/.test(q))return R(addDays(mon,-7),addDays(mon,-1),'last week',addDays(mon,-14),addDays(mon,-8),'the week before');
  if(/this week/.test(q))return R(mon,t,'this week',addDays(mon,-7),addDays(t,-7),'last week');
  if(/last 7 days|past week/.test(q))return R(addDays(t,-6),t,'in the last 7 days',addDays(t,-13),addDays(t,-7),'the 7 days before');
  if(/last 30 days|past month/.test(q))return R(addDays(t,-29),t,'in the last 30 days',addDays(t,-59),addDays(t,-30),'the 30 days before');
  if(/last month/.test(q)){const a=new Date(t.getFullYear(),t.getMonth()-1,1),b=new Date(t.getFullYear(),t.getMonth(),0),pa=new Date(t.getFullYear(),t.getMonth()-2,1),pb=new Date(t.getFullYear(),t.getMonth()-1,0);return R(a,b,'last month',pa,pb,'the month before')}
  const a=new Date(t.getFullYear(),t.getMonth(),1),pa=new Date(t.getFullYear(),t.getMonth()-1,1),pb=addDays(pa,t.getDate()-1);
  return R(a,t,'this month',pa,pb,'last month so far');
}
function askDays(a,b){const o=[];let d=new Date(a+'T00:00:00');const e=new Date(b+'T00:00:00');while(d<=e&&o.length<400){o.push(ymd(d));d=addDays(d,1)}return o}
function askSpend(a,b,flt){let s=0;const items=[];askDays(a,b).forEach(ds=>spendOnDay(ds).forEach(e=>{if(flt&&!flt(e))return;s+=e.a;items.push(e)}));return{s,items}}
function askSuggest(){return['How much did I spend this week?','Spent on food this month','Money left this month','What is due tomorrow?','Biggest expense this month','What is next?']}
function askAnswer(q){
  q=q.toLowerCase().replace(/[?!.,]/g,' ').replace(/\s+/g,' ').trim();if(q.length<4)return null;
  const tm=(q.match(/\b(?:on|for|at)\s+([a-z0-9 &]+?)\s*(?:\b(?:today|yesterday|this|last|in|during|past)\b|$)/)||[])[1],term=tm&&!/^(the|me|my|it|a|an|all|everything)$/.test(tm.trim())?tm.trim():'';
  const bk=M.buckets.find(b=>q.includes(b.name.toLowerCase()))||(term&&M.buckets.find(b=>b.name.toLowerCase().includes(term)||term.includes(b.name.toLowerCase())));
  const flt=bk?e=>(e.f||'').toLowerCase()===bk.name.toLowerCase():term?e=>(e.d||'').toLowerCase().includes(term)||(e.f||'').toLowerCase().includes(term):null;
  const what=bk?'on '+bk.name:term?'on '+term:'';
  if(/\b(biggest|largest|highest|most expensive|top)\b/.test(q)&&/\b(expense|spend|spent|purchase|cost)/.test(q)){
    const r=askRange(q),x=askSpend(r.a,r.b,flt),top=x.items.sort((p,c)=>c.a-p.a).slice(0,3);
    if(!top.length)return{big:'No expenses',sub:'Nothing recorded '+r.label};
    return{label:'Biggest expense',big:inr(top[0].a),sub:esc(top[0].d)+(top[0].f?' · '+esc(top[0].f):'')+' · '+r.label,list:top.slice(1).map(e=>({t:e.d,s:e.f||e.s,r:inr(e.a)}))}}
  if(/\b(spent|spend|spending|expenses?|paid|cost)\b/.test(q)){
    const r=askRange(q),x=askSpend(r.a,r.b,flt),pv=askSpend(r.pa,r.pb,flt).s,by={};x.items.forEach(e=>{const k=bk?e.d:(e.f||e.s||'Other');by[k]=(by[k]||0)+e.a});
    const list=Object.entries(by).sort((p,c)=>c[1]-p[1]).slice(0,4).map(([k,v])=>({t:k,s:'',r:inr(v)}));
    const dl=pv>0?Math.round((x.s-pv)/pv*100):null;
    return{label:'Spent',big:inr(x.s),sub:(what?what+' · ':'')+r.label+' · '+x.items.length+(x.items.length===1?' expense':' expenses'),delta:dl==null?'':(dl>0?'▲ ':'▼ ')+Math.abs(dl)+'% vs '+r.pl,dcls:dl==null?'':dl>0?'up':'dn',list}}
  if(/\b(earned|income|received|salary|got paid)\b/.test(q)){
    const r=askRange(q),inc=M.tx.filter(t=>t.kind==='inc'&&t.date>=r.a&&t.date<=r.b),s=inc.reduce((p,t)=>p+(+t.amt||0),0);
    return{label:'Income',big:inr(s),sub:r.label+' · '+inc.length+(inc.length===1?' entry':' entries'),list:inc.slice(0,3).map(t=>({t:t.desc||'Income',s:fmd(t.date),r:inr(t.amt)}))}}
  if(/\b(left|remaining|balance|safe to spend|can i spend|afford)\b/.test(q)&&!/\btasks?\b/.test(q)){
    const c=mCalc(mSel),left=c.income-c.spent,[ra,rb]=mrange(mSel),dl=Math.max(1,tDays(rb)+1);
    return{label:'Money left',big:inr(left),sub:'of '+inr(c.income)+' this month',delta:left>0?inr(Math.round(left/dl))+' a day for '+dl+(dl===1?' day':' days'):'Over budget',dcls:left>0?'':'up'}}
  if(/\b(next|upcoming|coming up)\b/.test(q)||/\b(due|pending|overdue|to do|todo|tasks?)\b/.test(q)){
    const t=new Date(),td=ymd(t),tom=ymd(addDays(t,1)),sun=ymd(addDays(t,6-((t.getDay()+6)%7)));
    let f,label;
    if(/overdue|late|missed/.test(q)){f=x=>x.date<td;label='overdue'}
    else if(/tomorrow/.test(q)){f=x=>x.date===tom;label='tomorrow'}
    else if(/this week|week/.test(q)){f=x=>x.date>=td&&x.date<=sun;label='this week'}
    else if(/\b(next|upcoming|coming up)\b/.test(q)){f=x=>x.date>=td;label='coming up'}
    else{f=x=>x.date===td;label='today'}
    const L=tasks.filter(x=>!x.done&&x.date&&f(x)&&!x.repeat).sort((a,b)=>(a.date+(a.start||'99:99'))<(b.date+(b.start||'99:99'))?-1:1);
    const nx=/\b(next|upcoming)\b/.test(q);
    return{label:nx?'Next up':'Tasks',big:nx&&L[0]?esc(L[0].title.slice(0,40)):L.length+(L.length===1?' task':' tasks'),bigSmall:nx&&!!L[0],sub:nx?(L[0]?dateTxt(L[0].date)+(L[0].start?' · '+timeTxt(L[0]):''):'Nothing coming up'):(L.length?'still open · '+label:'Nothing open '+label+' 🎉'),list:(nx?L.slice(1,4):L.slice(0,5)).map(x=>({id:x.id,t:x.title,s:dateTxt(x.date)+(x.start?' · '+timeTxt(x):''),r:'›'}))}}
  return null;
}
function askHTML(A){
  const rows=(A.list||[]).map(x=>`<button class="opt"${x.id?' data-id="'+x.id+'"':' data-noop="1"'}><span style="min-width:0"><b style="font-weight:600">${esc(x.t)}</b>${x.s?'<br><small style="color:var(--sub)">'+esc(x.s)+'</small>':''}</span><span class="v" style="color:var(--sub)">${x.r||''}</span></button>`).join('');
  return `<div class="ask"><small>${A.label||'Answer'}</small><b class="ask-n${A.bigSmall?' sm':''}">${A.big}</b><div class="ask-s">${A.sub||''}</div>${A.delta?`<span class="ask-d ${A.dcls||''}">${A.delta}</span>`:''}</div>${rows?`<div class="group" style="margin-top:10px">${rows}</div>`:''}`;
}
function dayDone(){
  const td=ymd(new Date());if(localStorage.getItem('tf_cel')===td)return;
  const L=tasks.filter(x=>x.date===td&&!x.repeat);if(L.length<2||L.some(x=>!x.done))return;
  try{localStorage.setItem('tf_cel',td)}catch(e){}
  setTimeout(()=>{confetti();buzz('ok');flash('Perfect day. Everything is done 🎉')},350);
}

/* ===== v7.24: smarter defaults ===== */
const lkey=d=>(d||'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
function learnGet(desc){
  const k=lkey(desc);if(k.length<3)return null;const w=k.split(' ')[0],cnt={};
  M.tx.forEach(t=>{if(t.kind==='inc'||t.lid||t.ref||!t.desc||!(t.b||t.acc))return;const d=lkey(t.desc);
    if(d===k||(w.length>=3&&d.split(' ')[0]===w)){const key=(t.b||'')+'|'+(t.acc||'');cnt[key]=(cnt[key]||0)+(d===k?3:1)}});
  const best=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];if(!best)return null;const p=best[0].split('|');return{b:p[0],acc:p[1],k:best[1]>=3?k:w};
}
function applyLearn(desc){
  if(X.id||X.kind==='inc'||X.bt)return false;const m=learnGet(desc);if(!m)return false;
  const k=m.b&&bkOf(m.b);
  if(k){X.b=m.b;X.acc=k.acc||m.acc||X.acc}else if(m.acc&&M.accounts.some(a=>a.id===m.acc))X.acc=m.acc;else return false;
  X.sug=m.k;return true;
}
function smartOpen(){
  const last=M.tx.slice().reverse().find(t=>t.kind!=='inc'&&t.acc&&!t.lid&&M.accounts.some(a=>a.id===t.acc));
  if(M.accounts.length===1)X.acc=M.accounts[0].id;else if(last)X.acc=last.acc;
}
function smartFolders(bks,inc){
  let h=$('#mx-bh');if(!h){h=document.createElement('div');h.id='mx-bh';h.className='sm';h.style.cssText='margin:6px 4px 0';$('#mx-b').after(h)}
  const acc=M.accounts.find(a=>a.id===X.acc);
  if(!inc&&X.acc&&!X.b&&!X.bt){const only=bks.filter(b=>b.acc===X.acc);if(only.length===1)X.b=only[0].id}
  h.textContent=acc&&!bks.length?'No folders in '+acc.name+' yet':X.sug&&X.b?'Suggested from your past “'+X.sug+'”':'';
}
$('#mx-desc').addEventListener('input',e=>{if(applyLearn(e.target.value))drawExp()});
/* wallet: guess the card type from its name */
const WGUESS=[[/aadh?aa?r|uidai/,'aadhaar'],[/\bpan\b/,'pan'],[/voter|epic/,'voter'],[/licen[cs]e|driving|\bdl\b/,'dl'],[/passport/,'passport'],[/college|univers|student|campus|school|\bid card\b/,'college'],[/debit|atm/,'atm'],[/credit/,'credit'],[/insur|policy|lic\b/,'ins']];
$('#wlo').addEventListener('input',e=>{
  if(e.target.id!=='wl-name'||WD.id||WD.tt)return;const v=e.target.value.toLowerCase(),g=WGUESS.find(x=>x[0].test(v));
  if(g&&WD.type!==g[1]){WD.type=g[1];document.querySelectorAll('#wlo .wl-types button').forEach(b=>b.classList.toggle('on',b.dataset.wt===WD.type))}
});

/* ===== v7.28: months continue from what is left ===== */
const mname=k=>{const[y,m]=k.split('-').map(Number);return new Date(y,m-1,1).toLocaleDateString('en-IN',{month:'long'})};
function carryOf(k){
  let p=prevKey(k),n=0;while(!M.months[p]&&n<24){p=prevKey(p);n++}
  if(!M.months[p])return null;
  const pc=mCalc(p),cb={};pc.bs.forEach(x=>{if(x.rem>0)cb[x.bk.id]=Math.round(x.rem*100)/100});
  return{from:p,carry:Math.round(pc.remaining*100)/100,cb};
}

function syncCarry(k){
  const mo=M.months[k];if(!mo||!mo.cf||mo.locked)return;const c=carryOf(k);if(!c)return;
  const ob=mo.cb||{};let ch=Math.abs((mo.carry||0)-c.carry)>.004;
  Object.keys(Object.assign({},ob,c.cb)).forEach(b=>{const d=(c.cb[b]||0)-(ob[b]||0);if(Math.abs(d)>.004){ch=true;mo.alloc[b]=Math.round(((+mo.alloc[b]||0)+d)*100)/100}});
  if(ch){mo.carry=c.carry;mo.cb=c.cb;mo.cf=c.from;saveM()}
}
const carryCard=k=>{const c=carryOf(k);if(!c)return '';
  return `<div class="empty" style="margin-top:20px"><div class="eart">${ART.wallet}</div><b>Set up ${mname(k)}</b>${mname(c.from)} ended with ${inr(c.carry)}. Continue from there or start new, in a few quick steps.</div><button class="pbtn" data-ma="nw">Set up ${mname(k)}</button>`};
{const _rm0=renderMoney;renderMoney=function(){try{ensureMonth();syncCarry(mSel)}catch(e){}return _rm0.apply(this,arguments)}}

$('#money').addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-co]');if(!b)return;e.stopPropagation();const mo=M.months[mSel];if(!mo)return;
  if(b.dataset.co==='ok'){mo.bn=0;saveM();renderMoney()}
  else if(b.dataset.co==='fresh'&&confirm('Start this month with nothing carried over? Your expenses stay as they are.')){M.months[mSel]={income:0,alloc:{}};saveM();renderMoney()}
},true);
try{ensureMonth()}catch(e){}
if(tab==='money')renderMoney();

/* ===== v7.29: end instead of delete, Trash, folder history ===== */
function endBucket(id,ea){const i=M.buckets.findIndex(b=>b.id===id);if(i<0)return;const b=M.buckets.splice(i,1)[0];b.em=mkey();if(ea)b.ea=ea;(M.xb=M.xb||[]).push(b)}
function endAccount(id){const i=M.accounts.findIndex(a=>a.id===id);if(i<0)return;const a=M.accounts.splice(i,1)[0];a.em=mkey();(M.xa=M.xa||[]).push(a);M.buckets.filter(b=>b.acc===id).map(b=>b.id).forEach(x=>endBucket(x,id))}
function restoreAccount(id,only){const xs=M.xa||[],i=xs.findIndex(a=>a.id===id);if(i<0)return;const a=xs.splice(i,1)[0];delete a.em;M.accounts.push(a);if(!only)(M.xb||[]).filter(b=>b.ea===id).map(b=>b.id).forEach(restoreBucket)}
function restoreBucket(id){const xs=M.xb||[],i=xs.findIndex(b=>b.id===id);if(i<0)return;const b=xs.splice(i,1)[0];delete b.em;delete b.ea;M.buckets.push(b);if(b.acc&&(M.xa||[]).some(a=>a.id===b.acc))restoreAccount(b.acc,true)}
function eraseBucket(id){
  M.buckets=M.buckets.filter(b=>b.id!==id);M.xb=(M.xb||[]).filter(b=>b.id!==id);
  Object.values(M.months).forEach(m=>{if(m.alloc)delete m.alloc[id];if(m.cb)delete m.cb[id]});delete M.plans[id];
  M.tx.forEach(t=>{if(t.b===id)t.b='';if(t.ib===id)t.ib=''});
}
function eraseAccount(id){(M.xb||[]).filter(b=>b.ea===id).map(b=>b.id).forEach(eraseBucket);M.accounts=M.accounts.filter(a=>a.id!==id);M.xa=(M.xa||[]).filter(a=>a.id!==id);M.tx.forEach(t=>{if(t.acc===id)t.acc='';if(t.ia===id)t.ia=''})}
function restoreTx(zid){
  const z=(M.trash||[]).find(x=>x.id===zid);if(!z)return;M.trash=M.trash.filter(x=>x.id!==zid);const g=z.tx;M.tx.push(g);
  if(g.ib)allocAdj(g.ib,mkey(g.date),g.amt);if(g.lid)loanPaid(g);
}
let XD=null;
function openEnd(kind,id){
  const k=mkey(),c=mCalc(k),mon=mname(k);XD={kind,id};let t='',h='',left=0,ch='';
  if(kind==='b'){
    const bk=bkOf(id);if(!bk)return;const x=c.bs.find(y=>y.bk.id===id),tx=M.tx.filter(q=>q.b===id&&q.kind!=='inc'),ms=new Set(tx.map(q=>mkey(q.date))).size;left=x?x.rem:0;
    t='End “'+esc(bk.name)+'”?';ch=`<div class="chips"><span class="${left>0?'w':''}">${inr(left)} left</span><span>${tx.length} ${tx.length===1?'expense':'expenses'}</span><span>${ms||0} ${ms===1?'month':'months'}</span></div>`;
    h=(left>0?`<p><b>${inr(left)}</b> is still left in it this month. After you end it, that money goes back to “not assigned”. You can move it to another folder first.</p>`:'')+
      `<p>${tx.length} ${tx.length===1?'expense':'expenses'} (${inr(sum(tx,q=>q.amt))}) across ${ms||0} ${ms===1?'month':'months'} stay in your history.</p><p>From <b>${mon}</b> it disappears from your budgets. Earlier months keep it exactly as it was. Restore it any time from Trash.</p>`;
  }else{
    const ac=accOf(id);if(!ac)return;const fs=M.buckets.filter(b=>b.acc===id),x=c.accs.find(y=>y.ac.id===id);left=x?x.bal:0;
    t='End “'+esc(ac.name)+'”?';ch=`<div class="chips"><span>${fs.length} ${fs.length===1?'folder':'folders'}</span><span class="${left>0?'w':''}">${inr(left)} inside</span></div>`;
    h=`<p>${fs.length?'Its '+fs.length+(fs.length===1?' folder ends':' folders end')+' with it: '+fs.map(f=>esc(f.name)).join(', ')+'.':'It has no folders.'}</p>`+(left>0?`<p><b>${inr(left)}</b> is still inside it this month. It goes back to “not assigned”. Move it to another account first if you want to keep it in place.</p>`:'')+
      `<p>From <b>${mon}</b> it disappears from your budgets. Earlier months keep it with all their expenses. Restore it any time from Trash.</p>`;
  }
  $('#xd-t').innerHTML=t;$('#xd-b').innerHTML=ch+h;$('#xd-go').textContent='End from '+mon;$('#xd-mv').hidden=!(kind==='b'&&left>0);openSheet('xd');
}
$('#xd').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||!XD)return;const {kind,id}=XD;
  if(b.id==='xd-x'){closeTop()}
  else if(b.id==='xd-mv'){closeAll();setTimeout(()=>{T={f:id,t:''};drawMove();openSheet('mt')},380)}
  else if(b.id==='xd-go'){
    if(kind==='b')endBucket(id);else endAccount(id);saveM();renderMoney();closeAll();
    flash('Ended from '+mname(mkey())+'. It is in Trash if you change your mind','Undo',()=>{if(kind==='b')restoreBucket(id);else restoreAccount(id);saveM();renderMoney()});
  }
});
function drawTrash(){
  const xa=(M.xa||[]).filter(a=>!a.sys),xb=(M.xb||[]).filter(b=>!b.sys),tr=M.trash||[];
  const row=(t,s,tk,id)=>`<div class="srow"><span style="min-width:0">${esc(t)}<br><small style="color:var(--sub)">${s}</small></span><span class="trb"><button data-tra="restore" data-tk="${tk}" data-id="${id}">Restore</button><button data-tra="erase" data-tk="${tk}" data-id="${id}" class="dng">Hold to erase</button></span></div>`;let h='';
  if(xa.length)h+=`<h4>Ended accounts</h4><div class="opts">${xa.map(a=>row(a.name,'Ended '+mname(a.em),'a',a.id)).join('')}</div>`;
  if(xb.length)h+=`<h4>Ended folders</h4><div class="opts">${xb.map(b=>row(b.name,esc((accOf(b.acc)||{}).name||'No account')+' · ended '+mname(b.em),'b',b.id)).join('')}</div>`;
  if(tr.length)h+=`<h4>Deleted entries</h4><div class="opts">${tr.map(z=>row(z.tx.desc||(z.tx.kind==='inc'?'Income':'Expense'),inr(z.tx.amt)+' · '+fmd(z.tx.date)+' · '+Math.max(0,30-Math.floor((Date.now()-z.at)/864e5))+' days left','t',z.id)).join('')}</div><button class="tbtn" data-tra="emptyt" style="color:var(--red)">Erase all deleted entries</button>`;
  $('#tr-b').innerHTML=h||'<div class="empty" style="margin-top:10px;padding:26px 16px"><b>Trash is empty</b>Ended folders and accounts, and deleted entries, show up here.</div>';
}
$('#tr').addEventListener('click',e=>{
  const b=e.target.closest('[data-tra]');if(!b)return;const a=b.dataset.tra,tk=b.dataset.tk,id=b.dataset.id;
  if(a==='restore'){if(tk==='b')restoreBucket(id);else if(tk==='a')restoreAccount(id);else restoreTx(id);saveM();drawTrash();renderMoney();flash('Restored')}
  else if(a==='erase'){flash('Press and hold the button to erase for good');return;
  }
  else if(a==='emptyt'&&confirm('Erase all deleted entries forever?')){M.trash=[];saveM();drawTrash()}
});
$('#money').addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-trash]');if(!b)return;e.stopPropagation();drawTrash();openSheet('tr')},true);
/* folder history: every entry, grouped by month */
const HS={sc:'month',q:''};
function histList(bk){
  const all=HS.sc==='all',q=HS.q.trim().toLowerCase();
  const ids=new Set(allB().filter(b=>(b.lin||b.id)===(bk.lin||bk.id)).map(b=>b.id)),L=M.tx.filter(t=>(ids.has(t.b)||ids.has(t.ib))&&!t.mv&&(all||mkey(t.date)===mSel)&&(!q||((t.desc||'')+' '+t.amt).toLowerCase().includes(q))).sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:0);
  const tot=sum(L.filter(t=>t.kind!=='inc'),t=>t.amt);
  if(!L.length)return '<div class="sm" style="margin:8px 6px">'+(q?'No entry matches your search.':all?'No entries in this folder yet.':'No entries this month.')+'</div>';
  const g={};L.forEach(t=>{(g[mkey(t.date)]=g[mkey(t.date)]||[]).push(t)});
  return `<div class="hs-tot"><b>${inr(tot)}</b><span>spent in ${L.length} ${L.length===1?'entry':'entries'}${all?' (all months)':''}</span></div>`+Object.keys(g).sort().reverse().map(m=>`${all?`<h4>${mname(m)} ${m.slice(0,4)}</h4>`:''}<div class="opts">${g[m].map(txRow).join('')}</div>`).join('');
}
function folderCmp(bk){
  const pk=prevKey(mSel);if(!M.months[pk]&&!M.tx.some(t=>mkey(t.date)===pk))return '';
  const ids=new Set(allB().filter(b=>(b.lin||b.id)===(bk.lin||bk.id)).map(b=>b.id)),sp=k=>sum(M.tx.filter(t=>ids.has(t.b)&&t.kind!=='inc'&&!t.mv&&mkey(t.date)===k),t=>t.amt),v=sp(mSel),p=sp(pk);
  if(!v&&!p)return '';return `<div class="hs-cmp"><span>${mname(pk)} ${inr(p)}</span><b class="${v>p?'up':'dn'}">${p>0?pctTxt(v,p)+' this month':'new this month'}</b></div>`;
}
function histHTML(bk){return folderCmp(bk)+`<div class="seg" style="margin:6px 0 8px"><button data-hs="month" class="${HS.sc==='month'?'on':''}">This month</button><button data-hs="all" class="${HS.sc==='all'?'on':''}">All time</button></div><input class="tin" id="hs-q" placeholder="Search this folder" value="${esc(HS.q)}" autocomplete="off" style="width:100%;text-align:left;margin-bottom:6px"><div id="hs-l">${histList(bk)}</div>`}
$('#mb').addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-hs]');if(!b)return;e.stopPropagation();HS.sc=b.dataset.hs;drawBucket()},true);
$('#mb').addEventListener('input',e=>{if(e.target.id!=='hs-q')return;HS.q=e.target.value;const bk=bkOf(bSel),l=$('#hs-l');if(bk&&l)l.innerHTML=histList(bk)});
M.trash=(M.trash||[]).filter(x=>Date.now()-x.at<30*864e5);
{const _rm3=moneyExtras;moneyExtras=function(){_rm3.apply(this,arguments);try{const el=$('#money'),n=(M.xa||[]).filter(a=>!a.sys).length+(M.xb||[]).filter(b=>!b.sys).length+(M.trash||[]).length;if(el&&!el.hidden&&n&&!el.querySelector('.trl'))el.insertAdjacentHTML('beforeend','<button class="trl" data-trash="1">Trash and ended folders ('+n+')</button>')}catch(e){}}}

/* ===== v7.30: new-month wizard, opening balances, month lock ===== */
function eacc(t){return t.acc||(bkOf(t.b)||{}).acc||''}
function iacc(t){return t.ia||(bkOf(t.ib)||{}).acc||''}
function obBal(ac,k){
  const a=mrange(ac.sm||k)[0],b=mrange(k)[1];let s=+ac.open||0;
  M.tx.forEach(t=>{if(t.mv||t.date<a||t.date>b)return;if(t.kind==='inc'){if(iacc(t)===ac.id)s+=+t.amt||0}else if(eacc(t)===ac.id)s-=+t.amt||0});
  return Math.round(s*100)/100;
}
function syncOpen(k){const mo=M.months[k]=M.months[k]||{income:0,alloc:{}};if(mo.cf)return;mo.carry=Math.round(M.accounts.filter(a=>a.ob&&a.sm===k).reduce((s,a)=>s+(+a.open||0),0)*100)/100}
function lkOk(date){const k=mkey(date),m=M.months[k];if(!m||!m.locked)return true;return confirm(mname(k)+' is closed. Change it anyway? The numbers for '+mname(k)+' will change.')}
function ensureMonth(){}
let NW=null,NWN=0;
function openWizard(k){
  const c=carryOf(k);if(!c){flash('There is nothing from last month to continue from');return}
  const pc=mCalc(c.from),accs=pc.accs.map(x=>({name:x.ac.name,bal:Math.round(x.bal)})),sumAcc=accs.reduce((s,a)=>s+a.bal,0);
  NW={k,from:c.from,total:c.carry,accs,other:Math.round(c.carry-sumAcc),mode:'',step:1,ac:[],rc:recapData(c.from),sl:-1,
    fo:pc.bs.filter(x=>!x.bk.em).map((x,i)=>({t:'f'+i,on:true,name:x.bk.name,color:x.bk.color,type:x.bk.type||'spend',locked:!!x.bk.locked,rule:x.bk.rule||'',lin:x.bk.lin||x.bk.id,amt:'',hint:Math.max(0,Math.round(x.rem)),neg:x.rem<0?Math.round(-x.rem):0,acc:''}))};
  NW.sl=NW.rc&&NW.rc.c.tx.length?0:-1;nwDraw();openSheet('nw');
}
const nwSum=()=>NW.ac.reduce((s,a)=>s+(+a.open||0),0);
function nwFix(){if(NW.mode!=='cont'||!NW.ac.length)return;NW.ac[0].open=Math.round((NW.total-NW.ac.slice(1).reduce((s,a)=>s+(+a.open||0),0))*100)/100}
function nwMsg(){
  const m=$('#nw-m');if(!m)return;
  if(NW.step===2&&NW.mode==='cont'){const c=NW.ac[0];$('#nw-c0')&&($('#nw-c0').textContent=inr(c.open));m.textContent=c.open<0?'You moved more than you have. Lower the amounts.':'';m.className='nw-m'+(c.open<0?' bad':'')}
  if(NW.step===3){const tot=NW.mode==='cont'?NW.total:nwSum(),as=NW.fo.filter(f=>f.on).reduce((s,f)=>s+(+f.amt||0),0),fr=tot-as;m.textContent='Assigned '+inr(as)+' · '+(fr>=0?'Free '+inr(fr):'Over by '+inr(-fr));m.className='nw-m'+(fr<0?' bad':'')}
}
function nwDraw(){
  const n=NW,mon=mname(n.k),prev=mname(n.from);let h='',f='',ttl='';
  if(n.sl>=0){
    $('#nw-h').innerHTML=`<div class="nw-st">${[0,1,2,3].map(i=>`<i class="${i<=n.sl?'on':''}"></i>`).join('')}</div><h2>${prev} Wrapped</h2>`;$('#nw-b').innerHTML=storyHTML(n,n.sl);
    $('#nw-f').innerHTML=`<button class="pbtn" data-nw="snext">${n.sl<3?'Next':'See your options'}</button><button class="tbtn" data-nw="wrplay">Watch the full Wrapped</button><button class="tbtn" data-nw="sskip">Skip</button>`;return}
  const dots=`<div class="nw-st">${[1,2,3,4].map(i=>`<i class="${i<=n.step?'on':''}"></i>`).join('')}</div>`;
  if(n.step===1){
    ttl='Welcome to '+mon;
    h=`<div class="nw-hero"><small>${prev} ended with</small><b class="${n.total<0?'neg':''}">${inr(n.total)}</b></div>${n.total<0?`<p class="nw-warn">You spent ${inr(-n.total)} more than you had. <b>Continue</b> starts ${mon} in the red, so your carried account shows a negative balance. <b>Start new</b> forgets it.</p>`:''}<div class="group">${n.accs.map(a=>`<div class="srow"><span>${esc(a.name)}</span><span class="v">${inr(a.bal)}</span></div>`).join('')}${Math.abs(n.other)>=1?`<div class="srow"><span>Not in any account</span><span class="v">${inr(n.other)}</span></div>`:''}</div><p class="sm" style="margin:10px 6px">Cash is kept separately and is not part of this.</p>`;
    f=`<button class="pbtn" data-nw="cont">${n.total<0?'Continue with '+inr(n.total)+' (in the red)':'Continue with '+inr(n.total)}</button><button class="tbtn" data-nw="new">Start new with ₹0</button><button class="tbtn" data-nw="later">Later</button>`;
  }else if(n.step===2){
    ttl=n.mode==='cont'?'Your accounts':'Create your accounts';
    const extra=n.mode==='cont'?n.ac.slice(1):n.ac;
    h=`<p class="sm" style="margin:0 6px 10px">${n.mode==='cont'?'All your leftover money is in one account for now. Split it into more accounts if you want, or just continue.':'Add the accounts you use and how much money is in each.'}</p><div class="group">`+
      (n.mode==='cont'?`<div class="srow nw-r"><input data-nwa="0" data-f="name" value="${esc(n.ac[0].name)}" maxlength="30"><span class="v" id="nw-c0">${inr(n.ac[0].open)}</span></div>`:'')+
      extra.map(a=>{const i=n.ac.indexOf(a);return `<div class="srow nw-r"><input data-nwa="${i}" data-f="name" value="${esc(a.name)}" maxlength="30"><input type="number" inputmode="decimal" data-nwa="${i}" data-f="open" value="${a.open||''}" placeholder="0"><button data-nwrm="${i}" aria-label="Remove">✕</button></div>`}).join('')+`</div>
      <div class="nw-add"><input id="nw-an" maxlength="30" placeholder="New account, like SBI or UPI"><button data-nw="addacc">Add</button></div><div class="nw-ch">${['Bank','UPI','Wallet'].map(x=>`<button data-nwp="${x}">${x}</button>`).join('')}</div><div id="nw-m" class="nw-m"></div>`;
    f=`<button class="pbtn" data-nw="next">Next</button><button class="tbtn" data-nw="back">Back</button>`;
  }else if(n.step===3){
    ttl='Your folders';
    const opts=n.ac.map(a=>`<option value="${a.t}">${esc(a.name)}</option>`).join('');
    h=`<p class="sm" style="margin:0 6px 10px">Folders split your money for a purpose. Tick the ones to bring over from ${prev}, and give each some money.</p>`+
      n.fo.map((x,i)=>`<div class="nw-fr${x.on?'':' off'}"><label class="nw-ck"><input type="checkbox" data-nwf="${i}" data-f="on" ${x.on?'checked':''}><i></i></label><div class="nw-fb"><input data-nwf="${i}" data-f="name" value="${esc(x.name)}" maxlength="30"><div class="nw-fm"><select data-nwf="${i}" data-f="acc"><option value="">No account</option>${opts.replace('value="'+x.acc+'"','value="'+x.acc+'" selected')}</select><input type="number" inputmode="decimal" data-nwf="${i}" data-f="amt" value="${x.amt}" placeholder="0"></div>${n.mode==='cont'&&x.hint>0?`<button class="nw-h" data-nwh="${i}">Left last month ${inr(x.hint)} · use</button>`:''}${n.mode==='cont'&&x.neg>0?`<span class="nw-h neg">Overspent by ${inr(x.neg)} last month</span>`:''}</div></div>`).join('')+
      `<div class="nw-add"><input id="nw-fn" maxlength="30" placeholder="New folder, like Trip"><button data-nw="addfold">Add</button></div><div id="nw-m" class="nw-m"></div>`;
    f=`<button class="pbtn" data-nw="next">Next</button>${n.mode==='cont'&&n.fo.some(x=>x.hint>0)?'<button class="tbtn" data-nw="useall">Use all my leftovers</button>':''}<button class="tbtn" data-nw="back">Back</button>`;
  }else{
    ttl='All set';
    const fo=n.fo.filter(x=>x.on),as=fo.reduce((s,x)=>s+(+x.amt||0),0),tot=n.mode==='cont'?n.total:nwSum();
    h=`<div class="nw-hero"><small>${mon} starts with</small><b>${inr(tot)}</b></div><div class="group"><div class="srow"><span>Accounts</span><span class="v">${n.ac.length}</span></div><div class="srow"><span>Folders</span><span class="v">${fo.length}</span></div><div class="srow"><span>In folders</span><span class="v">${inr(as)}</span></div><div class="srow"><span>Free to assign later</span><span class="v">${inr(tot-as)}</span></div></div><p class="sm" style="margin:12px 6px">${prev} will be closed so it cannot change by accident. You can unlock it any time. Add your income when it arrives.</p>`;
    f=`<button class="pbtn" data-nw="finish">Start ${mon}</button><button class="tbtn" data-nw="back">Back</button>`;
  }
  $('#nw-h').innerHTML=dots+'<h2>'+esc(ttl)+'</h2>';$('#nw-b').innerHTML=h;$('#nw-f').innerHTML=f;nwMsg();$('#nw-b').scrollTop=0;
}
function nwApply(){
  const n=NW,k=n.k;
  M.accounts.slice().forEach(a=>{a.em=k;a.sys=1;(M.xa=M.xa||[]).push(a)});M.accounts=[];
  M.buckets.slice().forEach(b=>{b.em=k;b.sys=1;(M.xb=M.xb||[]).push(b)});M.buckets=[];
  const idm={};n.ac.forEach((a,i)=>{const o={id:uid(),name:a.name.trim()||'Account',color:MCOL[i%MCOL.length],sm:k,ob:true,open:Math.round((+a.open||0)*100)/100};if(a.carried)o.carried=1;M.accounts.push(o);idm[a.t]=o.id});
  const alloc={};n.fo.filter(x=>x.on).forEach(x=>{const o={id:uid(),name:x.name.trim()||'Folder',type:x.type,color:x.color||MCOL[M.buckets.length%MCOL.length],acc:idm[x.acc]||'',locked:x.locked,from:'',to:'',rule:x.rule,sm:k,lin:x.lin||''};M.buckets.push(o);alloc[o.id]=Math.round((+x.amt||0)*100)/100});
  M.months[k]={income:0,carry:0,alloc,wz:1,wf:n.from};syncOpen(k);
  Object.keys(M.months).forEach(m=>{if(m<k)M.months[m].locked=true});
  saveM();
}
$('#nw').addEventListener('click',e=>{
  const b=e.target.closest('[data-nw],[data-nwrm],[data-nwp],[data-nwh]');if(!b||!NW)return;const d=b.dataset;
  if(d.nwrm!==undefined){NW.ac.splice(+d.nwrm,1);nwFix();nwDraw();return}
  if(d.nwp!==undefined){NW.ac.push({t:'a'+(++NWN),name:d.nwp,open:''});nwFix();nwDraw();return}
  if(d.nwh!==undefined){const f=NW.fo[+d.nwh];f.amt=f.hint;if(!f.acc&&NW.ac[0])f.acc=NW.ac[0].t;nwDraw();return}
  const a=d.nw;
  if(a==='wrplay'){wrSnap();wrOpen(NW.from);return}
  if(a==='snext'){NW.sl=NW.sl>=3?-1:NW.sl+1;nwDraw();return}
  if(a==='sskip'){NW.sl=-1;nwDraw();return}
  if(a==='later'){S.nwSkip=ymd(new Date());saveS();closeTop();return}
  if(a==='cont'){NW.mode='cont';NW.ac=[{t:'a0',name:'Carried from '+mname(NW.from),open:NW.total,carried:1}];NW.step=2;nwDraw()}
  else if(a==='new'){NW.mode='new';NW.ac=[];NW.fo.forEach(f=>{f.hint=0});NW.step=2;nwDraw()}
  else if(a==='addacc'){const i=$('#nw-an'),v=i.value.trim();if(!v){i.focus();return}NW.ac.push({t:'a'+(++NWN),name:v,open:''});nwFix();nwDraw()}
  else if(a==='addfold'){const i=$('#nw-fn'),v=i.value.trim();if(!v){i.focus();return}NW.fo.push({t:'f'+(++NWN),on:true,name:v,color:MCOL[NW.fo.length%MCOL.length],type:'spend',locked:false,rule:'',lin:'',amt:'',hint:0,acc:''});nwDraw()}
  else if(a==='useall'){NW.fo.forEach(f=>{if(f.on&&f.hint>0){f.amt=f.hint;if(!f.acc&&NW.ac[0])f.acc=NW.ac[0].t}});nwDraw()}
  else if(a==='next'){
    if(NW.step===2&&NW.mode==='cont'&&NW.ac[0].open<0){nwMsg();return}
    if(NW.step===2&&!NW.ac.length&&NW.mode==='new'){/* allowed: add accounts later */}
    if(NW.step===2)NW.fo.forEach(f=>{if(!f.acc&&NW.ac[0])f.acc=NW.ac[0].t});
    NW.step++;nwDraw();
  }
  else if(a==='back'){NW.step=Math.max(1,NW.step-1);if(NW.step===1){NW.mode='';NW.ac=[]}nwDraw()}
  else if(a==='finish'){const k=NW.k;nwApply();NW=null;closeAll();setTimeout(()=>{renderMoney();renderHome();flash(mname(k)+' is ready. Add your income when it arrives.');buzz('ok')},400)}
});
$('#nw').addEventListener('input',e=>{
  const t=e.target;if(!NW)return;
  if(t.dataset.nwa!==undefined){const a=NW.ac[+t.dataset.nwa];if(!a)return;if(t.dataset.f==='name')a.name=t.value;else{a.open=t.value;nwFix();nwMsg()}}
  else if(t.dataset.nwf!==undefined&&t.type!=='checkbox'&&t.tagName!=='SELECT'){const f=NW.fo[+t.dataset.nwf];if(!f)return;f[t.dataset.f]=t.value;nwMsg()}
});
$('#nw').addEventListener('change',e=>{
  const t=e.target;if(!NW||t.dataset.nwf===undefined)return;const f=NW.fo[+t.dataset.nwf];if(!f)return;
  if(t.type==='checkbox'){f.on=t.checked;const r=t.closest('.nw-fr');r&&r.classList.toggle('off',!f.on)}else f[t.dataset.f]=t.value;nwMsg();
});
function maybeWizard(){try{if(S.autoCarry===false)return;const k=mkey(),td=ymd(new Date());if(M.months[k]||S.nwSkip===td||stack.length||!carryOf(k))return;openWizard(k)}catch(e){}}
setTimeout(maybeWizard,1700);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(maybeWizard,900)});
$('#money').addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-lk]');if(!b)return;e.stopPropagation();const mo=M.months[mSel];if(mo&&confirm('Unlock '+mname(mSel)+'? You can then add and change things in it. It stays unlocked until the next month setup.')){mo.locked=false;saveM();renderMoney()}},true);
function lowAccounts(){
  if(mSel!==mkey())return [];const c=mCalc(mSel),t0=ymd(addDays(new Date(),-30)),out=[];
  c.accs.forEach(x=>{const sp=sum(M.tx.filter(t=>t.kind!=='inc'&&!t.mv&&t.date>=t0&&eacc(t)===x.ac.id),t=>t.amt),dly=sp/30,lim=Math.max(500,dly*5);
    if(x.bal<lim&&(x.ac.ob||sp>0))out.push({n:x.ac.name,bal:x.bal,days:dly>0?Math.floor(Math.max(0,x.bal)/dly):null})});
  return out;
}
{const _rm4=moneyExtras;moneyExtras=function(){_rm4.apply(this,arguments);try{const el0=$('#money'),nv0=el0&&el0.querySelector('.wk'),lw=lowAccounts()[0];if(el0&&!el0.hidden&&lw&&nv0&&!el0.querySelector('.cob.low'))nv0.insertAdjacentHTML('afterend',`<div class="cob low"><div><b>${esc(lw.n)} is running low</b><span>${lw.bal<0?'Below zero: '+inr(lw.bal):inr(lw.bal)+' left'}${lw.days!==null?' · about '+lw.days+(lw.days===1?' day':' days')+' at your usual spending':''}</span></div></div>`)}catch(e){}try{const el=$('#money'),mo=M.months[mSel],nv=el&&el.querySelector('.wk');if(el&&!el.hidden&&mo&&mo.locked&&nv&&!el.querySelector('.cob.lk'))nv.insertAdjacentHTML('afterend',`<div class="cob lk"><div><b>${mname(mSel)} is closed</b><span>It cannot change by accident. Unlock to edit it.</span></div><button data-lk="1">Unlock</button></div>`)}catch(e){}}}

/* ===== v7.31: keep only the last few months of money data ===== */
const keepN=()=>S.keepMonths===undefined?3:+S.keepMonths;
function firstKeep(){let k=mkey();for(let i=1;i<keepN();i++)k=prevKey(k);return k}
function oldData(){
  if(!keepN())return null;const first=firstKeep(),a=mrange(first)[0];
  const tx=M.tx.filter(t=>t.date<a),months=Object.keys(M.months).filter(k=>k<first);
  return{first,a,tx,months};
}
function monthSummary(k){
  const c=mCalc(k),top=c.bs.slice().sort((x,y)=>y.sp-x.sp)[0];
  return{i:Math.round(c.income),s:Math.round(c.spent),n:c.tx.length,top:top&&top.sp>0?top.bk.name:''};
}
function cleanApply(d){
  const first=d.first,last=prevKey(first);
  M.sum=M.sum||{};d.months.forEach(k=>{try{M.sum[k]=monthSummary(k)}catch(e){}});
  allA().filter(a=>a.ob&&a.sm&&a.sm<first).forEach(a=>{a.open=obBal(a,last);a.sm=first});
  M.tx=M.tx.filter(t=>t.date>=d.a);
  d.months.forEach(k=>{delete M.months[k]});
  Object.keys(M.months).forEach(k=>{const m=M.months[k];if(m.cf&&m.cf<first)m.cf=''});
  M.xa=(M.xa||[]).filter(a=>!(a.em&&a.em<=first));
  M.xb=(M.xb||[]).filter(b=>!(b.em&&b.em<=first));
  saveM();
}
async function cleanOld(auto){
  const d=oldData();if(!d||(!d.tx.length&&!d.months.length))return false;
  if(auto&&S.tidySkip&&S.tidySkip>ymd(new Date()))return false;
  if(auto&&stack.length)return false;
  let ok=false;if(FS()){try{await askFsPerm()}catch(e){}ok=await autoBackup(true)}
  if(ok){cleanApply(d);renderMoney();flash('Old months cleaned up. A backup was saved first.');return true}
  if(auto){openTidy(d);return false}
  ok=await shareBackupFile();if(ok){cleanApply(d);renderMoney();renderHome();flash('Old months cleaned up');return true}
  return false;
}
function openTidy(d){
  const ms=d.months.map(mname).join(', ');
  $('#td-b').innerHTML=`<p>TaskFlow keeps your last <b>${keepN()} months</b> of money data, so it stays quick.</p><p><b>${d.tx.length}</b> ${d.tx.length===1?'entry':'entries'} from <b>${ms||'earlier months'}</b> and before will be deleted. A one-line summary of each month (income, spent, biggest folder) stays.</p><p>A backup file is saved first, so nothing is lost.</p>`;
  openSheet('td');
}
$('#td').addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='td-x'){S.tidySkip=ymd(addDays(new Date(),7));saveS();closeTop()}
  else if(b.id==='td-go'){const ok=await cleanOld(false);if(ok)closeAll()}
});
setTimeout(()=>cleanOld(true),3600);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(()=>cleanOld(true),2500)});
function storageKB(){try{return Math.round(JSON.stringify(M).length/1024)}catch(e){return 0}}

/* ===== v7.32: recap story, overspend, comparisons, low balance, task estimates ===== */
const fmtEst=m=>m<60?m+'m':(m%60?Math.floor(m/60)+'h '+m%60+'m':(m/60)+'h');
const estRow=t=>`<div class="srow"><span>Time needed</span><span class="est">${[15,30,60,120].map(m=>`<button data-est="${m}" class="${t.est===m?'on':''}">${fmtEst(m)}</button>`).join('')}</span></div>`;
const sbBar=t=>{const sb=t.subs||[];if(!sb.length)return '';const d=sb.filter(x=>x.d).length;return `<i class="sbp"><u style="width:${Math.round(d/sb.length*100)}%"></u></i>`};
const estSum=a=>{const m=(a||[]).reduce((s,x)=>s+(x[0].done?0:(x[0].est||0)),0);return m?`<small class="esum">~${fmtEst(m)} planned</small>`:''};
$('#d-info').addEventListener('click',e=>{const b=e.target.closest('[data-est]');if(!b)return;const t=tasks.find(x=>x.id===curId);if(!t)return;t.est=t.est===+b.dataset.est?0:+b.dataset.est;Store.save(tasks);buzz(6);drawDetails();render()});
function freeGaps(items,h0,h1,ds,td,nm,y){
  const iv=items.filter(i=>!i.x).map(i=>[i.s,i.e]).sort((a,b)=>a[0]-b[0]),mg=[];
  iv.forEach(v=>{const l=mg[mg.length-1];if(l&&v[0]<=l[1])l[1]=Math.max(l[1],v[1]);else mg.push([v[0],v[1]])});
  const lo=Math.max(h0*60,ds===td?Math.ceil(nm/15)*15:h0*60),hi=Math.min(h1*60,22*60),g=[];let cur=lo;
  mg.forEach(v=>{if(v[0]-cur>=45)g.push([cur,v[0]]);cur=Math.max(cur,v[1])});if(hi-cur>=45)g.push([cur,hi]);
  return g.map(x=>`<div class="tlg" style="top:${y(x[0])}px;height:${y(x[1])-y(x[0])}px"><span>Free ${fmtEst(x[1]-x[0])}</span></div>`).join('');
}
/* money: month recap data */
function recapData(from){
  const c=mCalc(from),pk=prevKey(from),pc=M.months[pk]?mCalc(pk):null,ex=c.tx.filter(t=>t.kind!=='inc'&&!t.mv);
  const top=c.bs.filter(x=>x.sp>0).sort((a,b)=>b.sp-a.sp).slice(0,4),big=ex.slice().sort((a,b)=>b.amt-a.amt)[0];
  const byDay={};ex.forEach(t=>{byDay[t.date]=(byDay[t.date]||0)+t.amt});const bd=Object.entries(byDay).sort((a,b)=>b[1]-a[1])[0];
  const cmp=pc?c.bs.map(x=>{const pb=pc.bs.find(y=>(y.bk.lin||y.bk.id)===(x.bk.lin||x.bk.id));return{n:x.bk.name,v:x.sp,p:pb?pb.sp:0}}).filter(x=>x.v>0||x.p>0).sort((a,b)=>Math.abs(b.v-b.p)-Math.abs(a.v-a.p)).slice(0,4):[];
  return{c,pc,top,big,bd,cmp,ps:pc?pc.spent:0,pname:pc?mname(pk):''};
}
const pctTxt=(v,p)=>p>0?(v===p?'same':(v>p?'▲ ':'▼ ')+Math.abs(Math.round((v-p)/p*100))+'%'):'new';
function storyHTML(n,i){
  const r=n.rc,c=r.c,mon=mname(n.from);
  if(i===0){const left=c.remaining;return `<div class="wr wr0"><small>${mon} in numbers</small><div class="wr-big">${inr(c.spent)}</div><span>spent from ${inr(c.income)}</span><div class="wr-pill ${left<0?'bad':''}">${left<0?'Overspent by '+inr(-left):inr(left)+' left'}</div></div>`}
  if(i===1){const mx=Math.max(1,...r.top.map(x=>x.sp));return `<div class="wr wr1"><small>Where it went</small>${r.top.length?r.top.map(x=>`<div class="wr-b"><span>${esc(x.bk.name)}</span><i><u style="width:${Math.max(6,Math.round(x.sp/mx*100))}%"></u></i><b>${inr(x.sp)}</b></div>`).join(''):'<span>No spending was recorded.</span>'}</div>`}
  if(i===2){return `<div class="wr wr2"><small>Big moments</small>${r.big?`<div class="wr-m"><span>Biggest expense</span><b>${inr(r.big.amt)}</b><em>${esc(r.big.desc||'Expense')}</em></div>`:''}${r.bd?`<div class="wr-m"><span>Busiest day</span><b>${inr(r.bd[1])}</b><em>${fmd(r.bd[0])}</em></div>`:''}${!r.big&&!r.bd?'<span>No expenses to show.</span>':''}</div>`}
  return `<div class="wr wr3"><small>${r.pc?'Compared with '+r.pname:'Your month'}</small>${r.pc?`<div class="wr-big sm">${pctTxt(c.spent,r.ps)}</div><span>total spending vs ${r.pname}</span>${r.cmp.map(x=>`<div class="wr-c"><span>${esc(x.n)}</span><b>${inr(x.v)}</b><em class="${x.v>x.p?'up':'dn'}">${pctTxt(x.v,x.p)}</em></div>`).join('')}`:`<span>This was your first tracked month. Next month you will see how it compares.</span>`}</div>`;
}

/* ===== v7.33: design pass ===== */
Object.assign(ART,{
  card:L+'<rect x="10" y="22" width="76" height="52" rx="9"/><path d="M10 38h76M22 58h18"/></svg>',
  trash:L+'<path d="M22 28h52M38 28v-8h20v8M28 28l4 52h32l4-52"/><path d="M42 42v26M54 42v26"/></svg>',
  bell:L+'<path d="M26 66V46a22 22 0 0 1 44 0v20l6 8H20z"/><path d="M40 82h16"/></svg>',
  archive:L+'<rect x="12" y="20" width="72" height="20" rx="5"/><path d="M18 40v36h60V40M38 54h20"/></svg>',
  check:L+'<path d="M16 28l7 7 12-14M16 56l7 7 12-14M46 30h34M46 58h34"/></svg>'});
Object.assign(EMO2ART,{'🪪':'card','🗑️':'trash','⏰':'bell','🗄️':'archive','☑':'check'});
/* Money: safe-to-spend hero, sealed months, folder rings */
{const _rm5=moneyExtras;moneyExtras=function(){_rm5.apply(this,arguments);try{
  const el=$('#money');if(!el||el.hidden)return;const mo=M.months[mSel],nv=el.querySelector('.wk');
  el.classList.toggle('sealed',!!(mo&&mo.locked));
  if(nv&&mSel===mkey()&&!el.querySelector('.safe')&&(M.buckets.length||(mo&&(mo.carry||mo.income)))){
    const c=mCalc(mSel),b=mrange(mSel)[1],left=Math.max(1,Math.round((new Date(b+'T00:00:00')-new Date(ymd(new Date())+'T00:00:00'))/864e5)+1),safe=Math.max(0,sum(c.bs.filter(x=>x.bk.type!=='save'),x=>x.rem))/left;
    nv.insertAdjacentHTML('afterend',`<div class="safe"><small>Safe to spend today</small><b>${inr(Math.round(safe))}</b><span>${inr(Math.max(0,Math.round(c.remaining)))} left this month · ${left} ${left===1?'day':'days'} to go</span></div>`);
  }
}catch(e){}}}
/* Notepad: long-press quick actions */
let NQID=null;window.__lpt=0;
(function(){let tm=0,x0=0,y0=0;const cl=()=>{clearTimeout(tm);tm=0};
  $('#notes').addEventListener('pointerdown',e=>{const c=e.target.closest&&e.target.closest('.ncard[data-nid]');if(!c||e.target.closest('button'))return;x0=e.clientX;y0=e.clientY;cl();tm=setTimeout(()=>{window.__lpt=Date.now()+700;buzz(12);nqOpen(c.dataset.nid)},520)});
  $('#notes').addEventListener('pointermove',e=>{if(tm&&(Math.abs(e.clientX-x0)>8||Math.abs(e.clientY-y0)>8))cl()});
  ['pointerup','pointercancel','pointerleave','scroll'].forEach(ev=>$('#notes').addEventListener(ev,cl,true));
})();
function nqOpen(id){
  const n=M.notes.find(x=>x.id===id);if(!n)return;nNorm(n);NQID=id;
  $('#nq-t').textContent=(n.ti||(n.ty==='l'?(n.ck[0]||{}).x:(n.tx||'').split('\n')[0])||'Note').slice(0,40);
  $('#nq-c').innerHTML=NCOL.map((c,i)=>`<button data-nqc="${i}" class="${(n.col|0)===i?'on':''}" style="${c?'background:'+c:''}" aria-label="Colour ${i}"></button>`).join('');
  const tr=!!n.dl;
  $('#nq-a').innerHTML=tr?`<button class="srow" data-nq="restore">Restore</button>`:`<button class="srow" data-nq="pin">${n.pin?'Unpin':'Pin to top'}</button><button class="srow" data-nq="arch">${n.ar?'Move back to Notes':'Archive'}</button><button class="srow" data-nq="del" style="color:var(--red)">Move to Trash</button>`;
  openSheet('nq');
}
$('#nq').addEventListener('click',e=>{
  const b=e.target.closest('[data-nq],[data-nqc]');if(!b)return;const n=M.notes.find(x=>x.id===NQID);if(!n)return;
  if(b.dataset.nqc!==undefined){n.col=+b.dataset.nqc;n.u=Date.now();saveM();nqOpen(NQID);nDraw();return}
  const a=b.dataset.nq;
  if(a==='pin'){n.pin=!n.pin}else if(a==='arch'){n.ar=!n.ar;if(n.ar)n.pin=false}else if(a==='restore'){delete n.dl}else if(a==='del'){n.dl=Date.now();n.pin=false;flash('Moved to Trash','Undo',()=>{delete n.dl;saveM();nDraw()})}
  saveM();closeTop();nDraw();buzz(8);
});
/* Notepad: swipe a checklist row to delete it */
let SWP=null;
$('#nk').addEventListener('pointerdown',e=>{const r=e.target.closest&&e.target.closest('.nk-r');if(!r||e.target.closest('[data-nh],button'))return;SWP={r,x:e.clientX,y:e.clientY,dx:0,on:false}});
document.addEventListener('pointermove',e=>{if(!SWP)return;const dx=e.clientX-SWP.x,dy=e.clientY-SWP.y;
  if(!SWP.on){if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){SWP=null;return}if(dx<-14&&Math.abs(dx)>Math.abs(dy)*1.4){SWP.on=true;SWP.r.classList.add('swp')}}
  if(SWP&&SWP.on){SWP.dx=Math.min(0,dx);SWP.r.style.transform='translateX('+SWP.dx+'px)';SWP.r.style.opacity=Math.max(.25,1+SWP.dx/220)}});
const swpEnd=()=>{if(!SWP)return;const{r,on,dx}=SWP;SWP=null;if(!on)return;
  if(dx<-90&&NK.n){const n=NK.n;n.ck=n.ck.filter(i=>i.id!==r.dataset.i);if(!n.ck.length)n.ck=[{id:uid(),x:'',d:false}];buzz(10);nRows();nSave(true)}
  else{r.style.transform='';r.style.opacity='';r.classList.remove('swp')}};
document.addEventListener('pointerup',swpEnd);document.addEventListener('pointercancel',swpEnd);
/* Trash: press and hold to erase for good */
(function(){let h=null;const stop=()=>{if(h){clearTimeout(h.t);h.b.classList.remove('hold');h=null}};
  $('#tr').addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-tra=erase]');if(!b)return;e.preventDefault();b.classList.add('hold');buzz(6);
    h={b,t:setTimeout(()=>{const tk=b.dataset.tk,id=b.dataset.id;h=null;b.classList.remove('hold');buzz(14);
      if(tk==='b')eraseBucket(id);else if(tk==='a')eraseAccount(id);else M.trash=(M.trash||[]).filter(x=>x.id!==id);
      saveM();drawTrash();renderMoney();flash('Erased for good')},1100)}});
  ['pointerup','pointercancel','pointerleave'].forEach(ev=>$('#tr').addEventListener(ev,stop,true));
})();

/* ===== v7.34: Wrapped ===== */
const WRG=[['#5e5ce6','#0a84ff'],['#ff375f','#ff9f0a'],['#30d158','#0a84ff'],['#bf5af2','#ff375f'],['#ff9f0a','#ff375f'],['#0a84ff','#30d158'],['#64d2ff','#5e5ce6'],['#ff453a','#bf5af2'],['#5e5ce6','#ff375f']];
function wrName(k){return mname(k)+' '+k.slice(0,4)}
function wrBuild(k){
  const [a,b]=mrange(k),Lg=loadLog().filter(x=>x.d>=a&&x.d<=b),tk=new Map(tasks.map(t=>[t.id,t])),byDay={},byWd=[0,0,0,0,0,0,0],byTag={};
  Lg.forEach(x=>{byDay[x.d]=(byDay[x.d]||0)+1;byWd[(new Date(x.d+'T00:00:00').getDay()+6)%7]++;const t=tk.get(x.id);if(t){const g=(t.tags&&t.tags[0])||'';if(g)byTag[g]=(byTag[g]||0)+1}});
  const days=Object.keys(byDay).sort();let best=0,cur=0,prev=null;
  days.forEach(d=>{cur=prev&&ymd(addDays(new Date(prev+'T00:00:00'),1))===d?cur+1:1;best=Math.max(best,cur);prev=d});
  const bd=Object.entries(byDay).sort((x,y)=>y[1]-x[1])[0],tg=Object.entries(byTag).sort((x,y)=>y[1]-x[1])[0];
  const T=Lg.length?{done:Lg.length,ok:Math.round(Lg.filter(x=>x.ok).length/Lg.length*100),best:{d:bd[0],n:bd[1]},streak:best,wd:byWd.indexOf(Math.max(...byWd)),wn:Math.max(...byWd),tag:tg?{n:tg[0],c:tg[1]}:null}:null;
  let Mo=null;try{const R=recapData(k),c=R.c;if(c.tx.length)Mo={inc:Math.round(c.income),sp:Math.round(c.spent),left:Math.round(c.remaining),top:R.top.slice(0,3).map(x=>({n:x.bk.name,v:Math.round(x.sp)})),big:R.big?{a:Math.round(R.big.amt),n:R.big.desc||'Expense',d:R.big.date}:null,ps:R.pc?Math.round(R.ps):null,pn:R.pname}}catch(e){}
  if(!T&&!Mo)return null;
  const sr=Mo&&Mo.inc>0?Mo.left/Mo.inc:0;let P;
  if(Mo&&Mo.inc>0&&Mo.sp>Mo.inc)P=['The Big Spender','You spent more than you had. A fresh month is a fresh page.'];
  else if(Mo&&sr>=.35)P=['The Saver','You kept '+Math.round(sr*100)+'% of your money. Future you says thanks.'];
  else if(T&&T.streak>=7)P=['The Streaker',T.streak+' days in a row. Consistency is your superpower.'];
  else if(T&&T.done>=30&&T.ok>=80)P=['The Finisher','You got things done, and on time.'];
  else if(T&&T.done>=12)P=['The Doer','Steady progress, one task at a time.'];
  else P=['The Explorer','A calm month with plenty of room to grow.'];
  return{k,T,M:Mo,P};
}
function wrSnap(){
  try{S.wr=S.wr||{};const cur=mkey();let k=prevKey(cur),ch=false;
    for(let i=0;i<12;i++){const have=S.wr[k];if(i===0||!have){const s=wrBuild(k);if(s){S.wr[k]=s;ch=true}}k=prevKey(k)}
    if(ch){saveS();if(tab==='home')renderHome()}
  }catch(e){}
}
function wrKeys(){return Object.keys(S.wr||{}).filter(k=>k<mkey()).sort().reverse()}
function wrSlides(s){
  const nm=mname(s.k),yr=s.k.slice(0,4),L=[],T=s.T,Mo=s.M,wd=['Mondays','Tuesdays','Wednesdays','Thursdays','Fridays','Saturdays','Sundays'];
  L.push(`<small>TaskFlow Wrapped</small><div class="big">${nm}</div><p>${yr} · let's look back</p>`);
  if(T){
    L.push(`<small>You completed</small><div class="big"><b data-n="${T.done}">0</b></div><p>tasks${T.ok!=null?' · '+T.ok+'% on time':''}</p>`);
    L.push(`<small>Your best day</small><div class="big sm">${fmd(T.best.d)}</div><p>${T.best.n} ${T.best.n===1?'task':'tasks'} done${T.streak>1?' · longest streak '+T.streak+' days':''}</p>`);
    L.push(`<small>You get the most done on</small><div class="big sm">${wd[T.wd]}</div><p>${T.tag?'Your top tag was #'+esc(T.tag.n)+' ('+T.tag.c+')':T.wn+' tasks finished on those days'}</p>`);
  }
  if(Mo){
    L.push(`<small>You spent</small><div class="big"><b data-n="${Mo.sp}" data-f="inr">0</b></div><p>${Mo.inc>0?'of '+inr(Mo.inc)+' · '+(Mo.left>=0?'kept '+inr(Mo.left):'over by '+inr(-Mo.left)):'this month'}</p>`);
    if(Mo.top.length){const mx=Math.max(1,...Mo.top.map(x=>x.v));L.push(`<small>Where it went</small><div class="pod">${Mo.top.map((x,i)=>`<div><em>${inr(x.v)}</em><u style="--h:${Math.max(18,Math.round(x.v/mx*100))}%"></u><span>${esc(x.n)}</span></div>`).join('')}</div>`)}
    if(Mo.big)L.push(`<small>Your biggest expense</small><div class="big"><b data-n="${Mo.big.a}" data-f="inr">0</b></div><p>${esc(Mo.big.n)} · ${fmd(Mo.big.d)}</p>`);
    if(Mo.ps){const dl=Mo.ps>0?Math.round((Mo.sp-Mo.ps)/Mo.ps*100):0;L.push(`<small>Compared with ${Mo.pn}</small><div class="big">${dl===0?'Same':(dl>0?'▲ ':'▼ ')+Math.abs(dl)+'%'}</div><p>${dl>0?'You spent more than':dl<0?'You spent less than':'You spent about the same as'} the month before</p>`)}
  }
  L.push(`<small>Your ${nm} personality</small><div class="big sm">${s.P[0]}</div><p>${s.P[1]}</p>`);
  L.push(`<small>${nm} ${yr}</small><div class="sum">${T?`<div><b>${T.done}</b><span>tasks done</span></div>`:''}${Mo?`<div><b>${inr(Mo.sp)}</b><span>spent</span></div>`:''}${T&&T.streak?`<div><b>${T.streak}</b><span>day streak</span></div>`:''}</div><p>${s.P[0]}</p><button class="wrs-b" data-wr="share">Share</button><button class="wrs-b ghost" data-wr="close">Done</button>`);
  return L;
}
let WR=null;
function wrOpen(k){
  const s=(S.wr||{})[k];if(!s)return;WR={k,s,sl:wrSlides(s),i:0,el:0,pause:false,t0:0,lp:0};S.wrSeen=k;saveS();
  const segs=WR.sl.map(()=>'<i><u></u></i>').join('');$('#wrp').innerHTML=`<div class="wrp-seg">${segs}</div><button class="wrp-x" data-wr="close" aria-label="Close">✕</button><div id="wrp-s"></div>`;
  wrShow(0);openSheet('wrp');wrTick();
}
function wrShow(i){
  if(!WR)return;WR.i=Math.max(0,Math.min(WR.sl.length-1,i));WR.el=0;const g=WRG[WR.i%WRG.length],last=WR.i===WR.sl.length-1;
  const el=$('#wrp-s');el.className='';el.style.background=`linear-gradient(165deg,${g[0]},${g[1]})`;el.innerHTML=`<div class="wrs">${WR.sl[WR.i]}</div>`;
  document.querySelectorAll('.wrp-seg i u').forEach((u,j)=>{u.style.width=j<WR.i?'100%':'0%'});
  el.querySelectorAll('[data-n]').forEach(b=>{const n=+b.dataset.n,f=b.dataset.f==='inr',t0=performance.now(),dur=matchMedia('(prefers-reduced-motion:reduce)').matches?1:1100;
    const step=now=>{const p=Math.min(1,(now-t0)/dur),v=Math.round(n*(1-Math.pow(1-p,3)));b.textContent=f?inr(v):v.toLocaleString('en-IN');if(p<1&&b.isConnected)requestAnimationFrame(step)};requestAnimationFrame(step)});
  buzz(5);WR.last=last;
}
function wrTick(){
  clearInterval(WR&&WR.tm);if(!WR)return;WR.tm=setInterval(()=>{
    if(!WR||WR.pause)return;WR.el+=60;const u=document.querySelectorAll('.wrp-seg i u')[WR.i];if(u)u.style.width=Math.min(100,WR.el/55)+'%';
    if(WR.el>=5500){if(WR.i<WR.sl.length-1)wrShow(WR.i+1);else WR.pause=true}},60);
}
function wrClose(){if(WR){clearInterval(WR.tm);WR=null}}
(function(){let d=null;const W=$('#wrp');
  W.addEventListener('pointerdown',e=>{if(e.target.closest('[data-wr]')||!WR)return;d={x:e.clientX,y:e.clientY,t:Date.now()};WR.pause=true});
  W.addEventListener('pointerup',e=>{if(!d||!WR)return;const dy=e.clientY-d.y,dt=Date.now()-d.t,x=e.clientX;WR.pause=false;const was=d;d=null;
    if(dy>110){closeTop();return}
    if(dt<260&&Math.abs(e.clientY-was.y)<30){if(x>innerWidth*.33){if(WR.i<WR.sl.length-1)wrShow(WR.i+1);else closeTop()}else wrShow(WR.i-1)}});
  W.addEventListener('pointercancel',()=>{d=null;if(WR)WR.pause=false});
  W.addEventListener('click',e=>{const b=e.target.closest('[data-wr]');if(!b||!WR)return;e.stopPropagation();
    if(b.dataset.wr==='close')closeTop();else if(b.dataset.wr==='share')wrShare()});
})();
async function wrShare(){
  if(!WR)return;const s=WR.s,T=s.T,Mo=s.M,c=document.createElement('canvas');c.width=1080;c.height=1920;const x=c.getContext('2d'),g=WRG[0],gr=x.createLinearGradient(0,0,1080,1920);gr.addColorStop(0,g[0]);gr.addColorStop(1,'#ff375f');x.fillStyle=gr;x.fillRect(0,0,1080,1920);
  x.fillStyle='#fff';x.font='700 44px -apple-system,Segoe UI,Roboto,sans-serif';x.fillText('TASKFLOW WRAPPED',90,200);
  x.font='900 190px -apple-system,Segoe UI,Roboto,sans-serif';x.fillText(mname(s.k),90,420);x.font='700 60px -apple-system,Segoe UI,Roboto,sans-serif';x.globalAlpha=.85;x.fillText(s.k.slice(0,4),90,500);x.globalAlpha=1;
  let y=760;const row=(v,l)=>{x.font='900 150px -apple-system,Segoe UI,Roboto,sans-serif';x.fillText(v,90,y);x.font='600 48px -apple-system,Segoe UI,Roboto,sans-serif';x.globalAlpha=.85;x.fillText(l,90,y+70);x.globalAlpha=1;y+=300};
  if(T)row(String(T.done),'tasks done'+(T.ok!=null?' · '+T.ok+'% on time':''));if(Mo)row(inr(Mo.sp).replace(/<[^>]*>/g,''),'spent'+(Mo.inc>0&&Mo.left>=0?' · kept '+inr(Mo.left).replace(/<[^>]*>/g,''):''));if(T&&T.streak>1)row(T.streak+' days','longest streak');
  x.font='900 84px -apple-system,Segoe UI,Roboto,sans-serif';x.fillText(s.P[0],90,1700);x.font='600 42px -apple-system,Segoe UI,Roboto,sans-serif';x.globalAlpha=.85;x.fillText(s.P[1].slice(0,52),90,1770);x.globalAlpha=1;
  const b=await new Promise(r=>c.toBlob(r,'image/png'));if(!b){flash('Could not create the image');return}
  wlDeliver(b,'taskflow-wrapped-'+s.k+'.png','image/png',true);
}
function openWrList(){
  const ks=wrKeys(),nx=new Date();nx.setMonth(nx.getMonth()+1,1);
  $('#wl-b').innerHTML=(ks.length?ks.map(k=>{const s=S.wr[k];return `<button class="wl-r" data-wrk="${k}"><div class="wl-c" style="background:linear-gradient(135deg,${WRG[+k.slice(5)%WRG.length][0]},${WRG[+k.slice(5)%WRG.length][1]})"><b>${mname(k).slice(0,3)}</b></div><div><b>${wrName(k)}</b><span>${s.T?s.T.done+' tasks':''}${s.T&&s.M?' · ':''}${s.M?inr(s.M.sp)+' spent':''}</span></div><em>${s.P[0]}</em></button>`}).join(''):'<div class="empty" style="margin-top:6px;padding:26px 16px"><b>Your first Wrapped is coming</b>It appears after your first full month of using TaskFlow.</div>')+
   `<div class="wl-r off"><div class="wl-c" style="background:var(--sep)"><b>${mname(mkey()).slice(0,3)}</b></div><div><b>${wrName(mkey())}</b><span>Ready on ${nx.toLocaleDateString('en-IN',{day:'numeric',month:'long'})}</span></div></div>`;
  openSheet('wl');
}
$('#wl').addEventListener('click',e=>{const b=e.target.closest('[data-wrk]');if(!b)return;const k=b.dataset.wrk;closeTop();setTimeout(()=>wrOpen(k),380)});
$('#progress').addEventListener('click',e=>{if(e.target.closest('#wr-open'))openWrList()},true);
function wrCard(){try{const k=prevKey(mkey()),s=(S.wr||{})[k];if(!s||S.wrSeen===k)return '';return `<div class="odc wrb"><div><b>Your ${mname(k)} Wrapped is ready</b><span>See how your month went</span></div><button data-wrp="${k}">Watch</button></div>`}catch(e){return ''}}
$('#home').addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-wrp]');if(!b)return;e.stopPropagation();wrOpen(b.dataset.wrp);renderHome()},true);
wrSnap();setTimeout(wrSnap,1500);document.addEventListener('visibilitychange',()=>{if(!document.hidden)wrSnap()});

