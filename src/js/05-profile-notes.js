/* ===== reconcile ===== */
let RCS={acc:'',b:''};
const rcApp=id=>{const x=mCalc(mkey()).accs.find(a=>a.ac.id===id);return x?x.bal:0};
function rcDiff(){const v=$('#rn-a').value;return v===''||!RCS.acc?null:Math.round((+v-rcApp(RCS.acc))*100)/100}
function updRc(){
  $('#rn-app').textContent=RCS.acc?inr(rcApp(RCS.acc)):'-';const d=rcDiff();
  $('#rn-d').textContent=d===null?'':d===0?'It already matches.':d>0?'Your real balance is '+inr(d)+' higher. It will be added to the folder.':'Your real balance is '+inr(-d)+' lower. It will be recorded as spending.';
}
function drawRc(){
  $('#rn-ac').innerHTML=M.accounts.map(a=>`<button data-ra="${a.id}" class="${RCS.acc===a.id?'on':''}">${esc(a.name)}</button>`).join('')||'<span class="sm">Create an account first.</span>';
  $('#rn-bk').innerHTML=M.buckets.filter(b=>b.acc===RCS.acc).map(b=>`<button data-rb="${b.id}" class="${RCS.b===b.id?'on':''}">${esc(b.name)}</button>`).join('')||'<span class="sm">Choose an account to see its folders.</span>';
  updRc();
}
$('#rn').addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.ra){RCS.acc=b.dataset.ra;RCS.b='';drawRc()}
  else if(b.dataset.rb){RCS.b=b.dataset.rb;drawRc()}
  else if(b.id==='rn-go'){
    const d=rcDiff();if(d===null){flash('Choose an account and enter the real balance');return}
    if(d===0){flash('It already matches');return}
    if(!RCS.b){flash('Choose a folder for the difference');return}
    const td=ymd(new Date());
    if(!await lkOk(mkey(td)))return;
    if(d>0){allocAdj(RCS.b,mkey(),d);M.tx.push({id:uid(),amt:d,desc:'Balance adjustment',b:'',acc:'',ib:RCS.b,ia:RCS.acc,date:td,kind:'inc',adj:1})}
    else M.tx.push({id:uid(),amt:-d,desc:'Balance adjustment',b:RCS.b,acc:RCS.acc,date:td,kind:'exp',adj:1});
    saveM();renderMoney();closeTop();flash('Balance updated');
  }
});
$('#rn').addEventListener('input',e=>{if(e.target.id==='rn-a')updRc()});
/* ===== scroll title, check burst ===== */
let scTick=false;
function updScroll(){
  const y=window.scrollY||document.documentElement.scrollTop||0,sp=Math.max(0,Math.min(1,(y-8)/72));
  const spv=sp.toFixed(3);if(spv!==updScroll.v){updScroll.v=spv;document.documentElement.style.setProperty('--sp',spv)}
  const t=$('#ttl'),m=$('#mbt'),want=(sp>.5&&mctx())||(t?t.textContent:'');if(m&&m.textContent!==want)m.textContent=want;
}
addEventListener('scroll',()=>{if(scTick)return;scTick=true;requestAnimationFrame(()=>{scTick=false;updScroll()})},{passive:true});
function burst(chk){
  if(S.anim===false||!chk||!chk.getBoundingClientRect)return;const r=chk.getBoundingClientRect(),cols=['#ff9500','#34c759','#0a84ff','#ff2d55','#af52de'];
  for(let i=0;i<8;i++){const d=document.createElement('i');d.className='bp';d.style.left=(r.left+r.width/2)+'px';d.style.top=(r.top+r.height/2)+'px';d.style.background=cols[i%5];document.body.appendChild(d);
    const a=i/8*Math.PI*2,dist=24+Math.random()*14;
    if(d.animate){const an=d.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(calc(-50% + ${Math.cos(a)*dist}px),calc(-50% + ${Math.sin(a)*dist}px)) scale(.3)`,opacity:0}],{duration:520,easing:'cubic-bezier(.2,.8,.3,1)'});an.onfinish=()=>d.remove()}else d.remove()}
}
/* ===== profile, welcome setup, help, privacy ===== */
const APP_URL='https://umar1988104.github.io/TaskFlow/';
const PF_COL=['#0a84ff','#34c759','#ff9500','#ff2d55','#af52de','#30b0c7','#5856d6','#ff3b30'];
const PF_G=[['#0a84ff','#5e5ce6'],['#34c759','#30b0c7'],['#ff9f0a','#ff375f'],['#bf5af2','#ff375f'],['#64d2ff','#0a84ff'],['#ffd60a','#ff9f0a'],['#5e5ce6','#bf5af2'],['#ff453a','#ff9f0a'],['#30d158','#a3d835'],['#8e8e93','#48484a']];
const PF_E2=['🙂','😎','🤓','🧑‍💻','👩‍💻','🚀','🦊','🐼','🐯','🦁','🐨','🐸','🌟','🔥','⚡','🎧','🎮','📚','🎨','🏏','☕','🌈','🌸','🍀'];
const avBg=a=>a&&a.c?(a.c2?`linear-gradient(145deg,${a.c},${a.c2})`:a.c):'linear-gradient(135deg,var(--blue),color-mix(in srgb,var(--blue) 55%,#8b5cf6))';
const pfd=()=>{S.pf=S.pf||{};return S.pf};
function avHTML(cls){
  const p=pfd(),nm=(S.name||'U').trim(),k=cls==='pav'?'pav':'avt';
  if(p.photo)return `<div class="${k}" style="background-image:url('${p.photo}');background-size:cover;background-position:center"></div>`;
  if(p.av&&p.av.k==='emoji')return `<div class="${k}" style="background:${avBg(p.av.c?p.av:{c:PF_COL[0]})}">${p.av.e}</div>`;
  return `<div class="${k}" style="background:${avBg(p.av)}">${esc(nm.charAt(0).toUpperCase()||'U')}</div>`;
}
function pfPct(){const p=pfd(),f=[S.name,p.phone,p.email,p.dob,p.college,p.course,p.city,p.about,(p.photo||(p.av&&p.av.k))?'1':''];return Math.round(f.filter(Boolean).length/f.length*100)}
function pfLine(){const p=pfd();return [p.email,p.phone].filter(Boolean).join(' · ')||'Add your details'}
function okPhone(v){let d=String(v||'').replace(/\D/g,'');if(d.length===12&&d.startsWith('91'))d=d.slice(2);return /^[6-9]\d{9}$/.test(d)?d:null}
const okEmail=v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
function chkContact(ph,em){if(ph&&!okPhone(ph))return 'Enter a valid 10-digit mobile number';if(em&&!okEmail(em))return 'Enter a valid email address';return ''}
let PFA={k:'initial',e:'',c:'',c2:'',photo:'',_ph:'',m:'initial'};
function openProfile(){
  const p=pfd(),a=p.av||{};PFA={k:a.k||'initial',e:a.e||'',c:a.c||'',c2:a.c2||'',photo:p.photo||'',_ph:'',m:p.photo?'photo':(a.k==='emoji'?'emoji':'initial')};
  $('#pf-n').value=S.name||'';$('#pf-p').value=p.phone||'';$('#pf-e').value=p.email||'';$('#pf-b').value=p.dob||'';$('#pf-y').value=p.city||'';$('#pf-err').textContent='';
  RSD=rsGet();drawRsEd();
  openSheet('pf');$('#pf').scrollTop=0;
}
function pfAv(){
  const nm=$('#pf-n').value.trim()||S.name||'U';
  if(PFA.photo)return `<div class="avt" style="background-image:url('${PFA.photo}');background-size:cover;background-position:center"></div>`;
  const bg=avBg(PFA.c?{c:PFA.c,c2:PFA.c2}:null);
  return PFA.k==='emoji'?`<div class="avt" style="background:${bg}">${PFA.e||'🙂'}</div>`:`<div class="avt" style="background:${bg}">${esc(nm.charAt(0).toUpperCase())}</div>`;
}
function drawPfTop(){
  const pct=pfPct(),C=2*Math.PI*54,nm=$('#pf-n').value.trim()||S.name||'Your name';
  $('#pf-top').innerHTML=`<div class="pfe"><div class="pfe-r"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="54" fill="none" stroke="var(--sep)" stroke-width="5"/><circle cx="60" cy="60" r="54" fill="none" stroke="var(--blue)" stroke-width="5" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="${(C*(1-pct/100)).toFixed(1)}" transform="rotate(-90 60 60)"/></svg><div class="pfe-av">${pfAv()}</div><label class="pfe-cam" for="pf-file" aria-label="Choose a photo"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg></label></div><b>${esc(nm)}</b><small>${pct}% complete</small></div>`;
}
function drawPfCtl(){
  const m=PFA.m,sw=PF_G.map((g,i)=>`<button type="button" data-pg="${i}" class="pfs${PFA.c===g[0]?' on':''}" style="background:linear-gradient(145deg,${g[0]},${g[1]})" aria-label="Colour ${i+1}"></button>`).join('');
  let h=`<div class="pfm"><button type="button" data-pm="photo" class="${m==='photo'?'on':''}">Photo</button><button type="button" data-pm="emoji" class="${m==='emoji'?'on':''}">Emoji</button><button type="button" data-pm="initial" class="${m==='initial'?'on':''}">Initial</button></div>`;
  if(m==='photo')h+=`<div class="pfo"><label class="pfa" for="pf-file">${PFA.photo?'Choose another photo':'Choose a photo'}</label>${PFA.photo?'<button type="button" class="pfa red" data-pm="rm">Remove photo</button>':''}</div>`;
  else{
    if(m==='emoji')h+=`<div class="pfeg">${PF_E2.map(e=>`<button type="button" data-pe="${e}" class="${PFA.e===e?'on':''}">${e}</button>`).join('')}</div>`;
    h+=`<div class="pfsw">${sw}</div>`;
  }
  $('#pf-ctl').innerHTML=h;
}
function drawPf(){drawPfTop();drawPfCtl()}
$('#pf').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.pm){const m=b.dataset.pm;
    if(m==='rm'){PFA.photo='';PFA._ph='';PFA.m=PFA.k==='emoji'?'emoji':'initial'}
    else if(m==='photo'){PFA.m='photo';if(!PFA.photo&&PFA._ph)PFA.photo=PFA._ph}
    else{if(PFA.photo){PFA._ph=PFA.photo;PFA.photo=''}PFA.m=m;PFA.k=m;if(m==='emoji'){if(!PFA.e)PFA.e='🙂';if(!PFA.c){PFA.c=PF_G[0][0];PFA.c2=PF_G[0][1]}}}
    buzz(6);drawPf()}
  else if(b.dataset.pe){PFA.e=b.dataset.pe;buzz(6);drawPf()}
  else if(b.dataset.pg!==undefined){const g=PF_G[+b.dataset.pg];if(g){PFA.c=g[0];PFA.c2=g[1];buzz(6);drawPf()}}
  else if(b.id==='pf-cancel')closeTop();
  else if(b.id==='pf-save'){
    const n=$('#pf-n').value.trim(),ph=$('#pf-p').value.trim(),em=$('#pf-e').value.trim(),dob=$('#pf-b').value,err=$('#pf-err'),bad=(m,el)=>{err.textContent=m;err.style.minHeight='18px';buzz('err');el.focus();$('#pf').scrollTop=0};
    if(!n){bad('Please enter your name',$('#pf-n'));return}
    const ce=chkContact(ph,em);if(ce){bad(ce,ph&&!okPhone(ph)?$('#pf-p'):$('#pf-e'));return}
    if(dob&&(dob>ymd(new Date())||dob<'1900-01-01')){bad('Enter a valid date of birth',$('#pf-b'));return}
    const le=rsLinkErr();if(le){bad(le.m,le.el||$('#pf-n'));return}
    const p=pfd();S.name=n;p.phone=ph?okPhone(ph):'';p.email=em;p.dob=dob;p.city=$('#pf-y').value.trim();rsSave(p);
    p.av=PFA.k==='initial'&&!PFA.c?null:{k:PFA.k,e:PFA.e,c:PFA.c,c2:PFA.c2||''};p.photo=PFA.photo||'';
    saveS();applyTheme();renderSettings();render();try{drawResume()}catch(e){}closeTop();flash('Resume saved');
  }
});
$('#pf').addEventListener('input',e=>{
  if(e.target.id==='pf-n')drawPfTop();
  else if(e.target.id==='pf-a')$('#pf-cnt').textContent=e.target.value.length+'/140';
});
$('#pf-file').addEventListener('change',e=>{
  const f=e.target.files&&e.target.files[0];if(!f)return;const r=new FileReader();
  r.onload=()=>{const im=new Image();im.onload=()=>{const c=document.createElement('canvas'),z=256,m=Math.min(im.width,im.height),sx=(im.width-m)/2,sy=(im.height-m)/2;c.width=c.height=z;c.getContext('2d').drawImage(im,sx,sy,m,m,0,0,z,z);PFA.photo=c.toDataURL('image/jpeg',.82);PFA._ph='';PFA.m='photo';drawPf()};im.src=r.result};
  r.readAsDataURL(f);e.target.value='';
});

$('#wz').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='wz-skip'){closeTop()}
  else if(b.id==='wz-go'){
    const n=$('#wz-n').value.trim(),ph=$('#wz-p').value.trim(),em=$('#wz-e').value.trim(),err=$('#wz-err');
    if(!n){err.textContent='Please enter your name';$('#wz-n').focus();return}
    const ce=chkContact(ph,em);if(ce){err.textContent=ce;return}
    const p=pfd();S.name=n;if(ph)p.phone=okPhone(ph);if(em)p.email=em;
    const d=Math.round(+$('#wz-d').value||1);S.monthStart=Math.max(1,Math.min(28,d));
    const a=$('#wz-a').value.trim();if(a&&!M.accounts.length){M.accounts.push({id:uid(),name:a,color:'#007aff'});saveM()}
    saveS();renderSettings();render();closeTop();flash('You are all set, '+n);
  }
});
const FAQ=[
 ['How do I add an expense?','On Home or Money tap Add expense, type the amount on the keypad, choose Pay from (My budget, Loan or Cash), pick the account and folder, then Save.'],
 ['What is a folder?','A folder is a spending pot inside an account, like Food or Travel. You give each folder an amount for the month and the app shows what is used and what is left.'],
 ['How does the Loan box work?','Add a loan under Money, Loans with the amount, monthly payment and due day. You can keep the money in the Loan box or put it into an account folder, and Pay now records each monthly payment.'],
 ['How do counter tasks work?','Open a task, set a Target (like 20 questions) and Done so far. Use +1 or Log to add progress. The app shows how many are left and how many a day you need.'],
 ['Why did a reminder not ring?','Some phones stop apps in the background. Allow notifications for TaskFlow and set its battery use to Unrestricted in your phone settings.'],
 ['Is my data safe?','Everything stays on your phone. Turn on the daily backup in Settings, Data and keep a copy of the backup file somewhere safe, like Google Drive.'],
 ['How do updates work?','If you set an update link in Settings, Data, the app checks it, shows Update ready and restarts into the new version without reinstalling.'],
 ['I changed phones. How do I move my data?','On the old phone use Back up now, copy the file from Documents/TaskFlow to the new phone, then in Settings, Data choose Restore from file.']];
function drawHp(){
  $('#hp-v').textContent='TaskFlow · version '+window.__BV;
  $('#hp-faq').innerHTML=FAQ.map(q=>`<details class="faq"><summary>${esc(q[0])}</summary><p>${esc(q[1])}</p></details>`).join('');
}
$('#hp').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||!b.dataset.hp)return;const k=b.dataset.hp;
  if(k==='fb'){location.href='mailto:'+encodeURIComponent(S.supportEmail||'').replace('%40','@')+'?subject='+encodeURIComponent('TaskFlow feedback')+'&body='+encodeURIComponent('\n\n---\nTaskFlow '+window.__BV+'\n'+navigator.userAgent)}
  else if(k==='sh'){const url=S.otaUrl||APP_URL,txt='I use TaskFlow to manage tasks and money. Try it: '+url;if(navigator.share)navigator.share({title:'TaskFlow',text:txt}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(txt).then(()=>flash('Link copied')).catch(()=>tfPrompt('Copy this:',txt));else tfPrompt('Copy this:',txt)}
  else if(k==='wn'){WN=CHANGES.slice(0,3);openSheet('wn')}
  else if(k==='pv')openSheet('pv');
});
function drawPv(){
  const L=[[0,'Instantly'],[30,'30 seconds'],[60,'1 minute'],[300,'5 minutes']],cur=S.lockAfter===undefined?30:S.lockAfter;
  $('#pv-lock').innerHTML=S.pin?`<div class="seg wrap">${L.map(x=>`<button data-pl="${x[0]}" class="${cur===x[0]?'on':''}">${x[1]}</button>`).join('')}</div><div class="sm" style="margin:6px">Lock the app again after it has been in the background for this long.</div>`:`<div class="sm" style="margin:0 6px">Set a PIN lock first, then you can choose when it locks.</div><button class="chipbtn" data-pv="pin" style="margin:8px 6px">Set a PIN lock</button>`;
}
function csvData(){
  const rows=[['Date','Type','Amount','Description','Account','Folder','Source']];
  M.tx.filter(t=>!t.mv).forEach(t=>{const b=bkOf(t.b||t.ib),a=accOf(t.acc||t.ia);rows.push([t.date,t.kind==='inc'?'Income':'Expense',t.amt,t.desc,a?a.name:'',b?b.name:'','Budget'])});
  (M.loans||[]).forEach(l=>(l.exp||[]).forEach(e=>{const f=(l.folders||[]).find(y=>y.id===e.f);rows.push([e.date,'Expense',e.amt,e.desc,l.name,f?f.name:'','Loan'])}));
  cashLog().filter(e=>!e.mv).forEach(e=>rows.push([e.date,e.amt<0?'Expense':'Income',Math.abs(e.amt),e.desc,'','','Cash']));
  const head=rows.shift();rows.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);rows.unshift(head);return rows;
}
async function exportExpensesCsv(){
  const rows=csvData(),txt=rows.map(r=>r.map(v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"').join(',')).join('\n'),name='taskflow-expenses-'+ymd(new Date())+'.csv',fs=FS();
  if(fs){try{await askFsPerm();await fs.writeFile({path:'TaskFlow/'+name,data:txt,directory:'DOCUMENTS',encoding:'utf8',recursive:true});flash('Saved '+(rows.length-1)+' entries to Documents/TaskFlow');return}catch(e){}}
  const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([txt],{type:'text/csv'}));l.download=name;l.click();flash('Exported '+(rows.length-1)+' entries');
}
$('#pv').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.pl!==undefined){S.lockAfter=+b.dataset.pl;saveS();drawPv();flash('Auto-lock set')}
  else if(b.dataset.pv==='pin'){pinFlow()}
  else if(b.dataset.pv==='csv')exportExpensesCsv();
  else if(b.dataset.pv==='bk')act('bk-now',b.firstChild||b);
  else if(b.dataset.pv==='dl')act('dl',b);
  else if(b.dataset.pv==='del')wipeAsk();
  else if(b.dataset.pv==='lgp')lgOpen('p');
  else if(b.dataset.pv==='lgt')lgOpen('t');
  else if(b.dataset.pv==='st')openSheet('st');
});
/* ===== menu, status line, notepad ===== */
function toggleMenu(){const m=$('#mpop');m.hidden=!m.hidden}
function closeMenu(){const m=$('#mpop');if(m)m.hidden=true}
document.addEventListener('click',e=>{const m=$('#mpop');if(!m||m.hidden)return;const b=e.target.closest&&e.target.closest('[data-mn]');if(b){setTab(b.dataset.mn);closeMenu();return}if(!e.target.closest('#mpop,[data-menu]'))closeMenu()});
function updStatus(){
  const el=$('#stat');if(!el)return;let m='',k='',o='';
  try{const x=JSON.parse(localStorage.getItem('taskflow.ota')||'null');if(x&&x.v>window.__BV)o=x.v}catch(e){}
  if(o){m='⬆ Update ready · tap to restart';k='up'}else if(navigator.onLine===false){m='📡 Offline · everything still works';k='off'}
  el.hidden=!m;el.className=k;el.dataset.k=k;el.textContent=m;
}
addEventListener('online',updStatus);addEventListener('offline',updStatus);
$('#stat').addEventListener('click',()=>{if($('#stat').dataset.k==='up')location.reload()});
let NT=null,NQ='';
const ntDate=ts=>{const d=new Date(ts),n=new Date();return d.toDateString()===n.toDateString()?d.toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'}):d.toLocaleDateString('en-IN',{day:'numeric',month:'short'})};
function renderNotes(){
  const el=$('#notes');if(!el)return;M.notes=(M.notes||[]).filter(n=>(n.t||'').trim());
  const L=M.notes.slice().sort((a,b)=>(b.pin?1:0)-(a.pin?1:0)||b.u-a.u);
  el.innerHTML=`<div class="nbar"><input class="tin" id="nt-q" placeholder="Search notes" value="${esc(NQ)}" autocomplete="off"><button class="nnew" data-nn="new">＋ New</button></div>`
   +(L.length?`<div class="ngrid">${L.map(n=>{const ln=n.t.split('\n').filter(x=>x.trim());return `<button class="ncard${n.pin?' pin':''}" data-nid="${n.id}"><b>${esc((ln[0]||'').slice(0,80))}</b><span>${esc(ln.slice(1).join('\n').slice(0,160))}</span><small>${n.pin?'📌 ':''}${ntDate(n.u)}</small></button>`}).join('')}</div>`:emptyBox('📝','Your notepad is empty','Write anything: ideas, lists, links, reminders.','<button class="chipbtn" data-nn="new">Write a note</button>'));
  filterNotes();
}
function filterNotes(){const q=NQ.trim().toLowerCase();document.querySelectorAll('#notes .ncard').forEach(c=>c.hidden=!!q&&!c.textContent.toLowerCase().includes(q))}
$('#notes').addEventListener('input',e=>{if(e.target.id==='nt-q'){NQ=e.target.value;filterNotes()}});
$('#notes').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.nn==='new')openNote(null);else if(b.dataset.nid)openNote(b.dataset.nid);
});
function openNote(id){
  NT=id;const n=id&&(M.notes||[]).find(x=>x.id===id);
  $('#nt-t').value=n?n.t:'';$('#nt-d').textContent=n?'Edited '+ntDate(n.u):'New note';$('#nt-pin').classList.toggle('on',!!(n&&n.pin));
  openSheet('npad');setTimeout(()=>{const t=$('#nt-t');t.focus();t.setSelectionRange(t.value.length,t.value.length)},350);
}
function ntSave(){
  const v=$('#nt-t').value;M.notes=M.notes||[];let n=NT&&M.notes.find(x=>x.id===NT);
  if(!n){if(!v.trim())return null;n={id:uid(),t:'',c:Date.now(),u:Date.now(),pin:false};M.notes.unshift(n);NT=n.id}
  n.t=v;n.u=Date.now();saveM();$('#nt-d').textContent='Saved '+ntDate(n.u);return n;
}
function ntLine(fn){
  const t=$('#nt-t'),v=t.value,p=t.selectionStart,a=v.lastIndexOf('\n',p-1)+1;let z=v.indexOf('\n',p);if(z<0)z=v.length;
  const nl=fn(v.slice(a,z));t.value=v.slice(0,a)+nl+v.slice(z);const c=a+nl.length;t.setSelectionRange(c,c);t.focus();ntSave();
}
$('#nt-t').addEventListener('input',ntSave);
$('#nt-t').addEventListener('keydown',e=>{
  if(e.key!=='Enter'||e.shiftKey)return;const t=e.target,v=t.value,p=t.selectionStart,a=v.lastIndexOf('\n',p-1)+1,ln=v.slice(a,p);
  if(/^[☐☑] /.test(ln)){e.preventDefault();if(ln.length<=2){t.value=v.slice(0,a)+v.slice(p);t.setSelectionRange(a,a)}else{t.value=v.slice(0,p)+'\n☐ '+v.slice(p);t.setSelectionRange(p+3,p+3)}ntSave()}
});
$('#npad').addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='nt-cl')ntLine(l=>/^[☐☑] /.test(l)?l.slice(2):'☐ '+l);
  else if(b.id==='nt-ck')ntLine(l=>l.startsWith('☐ ')?'☑ '+l.slice(2):l.startsWith('☑ ')?'☐ '+l.slice(2):'☑ '+l);
  else if(b.id==='nt-pin'){const n=ntSave();if(!n){flash('Write something first');return}n.pin=!n.pin;saveM();b.classList.toggle('on',n.pin);flash(n.pin?'Pinned to the top':'Unpinned')}
  else if(b.id==='nt-sh'){const v=$('#nt-t').value.trim();if(!v)return;if(navigator.share)navigator.share({text:v}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(v).then(()=>flash('Note copied')).catch(()=>tfPrompt('Copy this note:',v));else tfPrompt('Copy this note:',v)}
  else if(b.id==='nt-del'){const n=NT&&M.notes.find(x=>x.id===NT);if(!n){closeTop();return}if(await sure('Delete this note?')){M.notes=M.notes.filter(x=>x.id!==NT);NT=null;saveM();closeTop();flash('Note deleted')}}
});
/* ===== planned purchases ===== */
function drawWish(){
  const L=M.wish||[],c=mCalc(mSel),tot=sum(L,w=>+w.amt||0);
  $('#mw-s').textContent=L.length?L.length+' planned · '+inr(tot)+' in total':'Add things you plan to buy. Tap Bought when you buy one and it becomes an expense.';
  $('#mw-list').innerHTML=L.length?`<div class="group">${L.map(w=>{const bk=bkOf(w.b),ac=accOf(w.acc||(bk&&bk.acc)),x=bk&&c.bs.find(y=>y.bk.id===bk.id),short=x&&x.rem<w.amt;
    return `<div class="srow" style="gap:10px"><span style="min-width:0"><b>${esc(w.name)}</b><br><small style="color:${short?'var(--red)':'var(--sub)'}">${ac?esc(ac.name):'No account'}${bk?' · '+esc(bk.name):''}${short?' · short by '+inr(w.amt-x.rem):''}</small></span><span style="display:flex;gap:10px;align-items:center"><b>${inr(w.amt)}</b><button class="chipbtn" data-wb="${w.id}">Bought</button><button data-wd="${w.id}" style="color:var(--red)" aria-label="Remove">✕</button></span></div>`}).join('')}</div>`:emptyBox('🛍️','Nothing planned yet','Plan what you want to buy, then tap Bought when you do.','<button class="chipbtn" id="mw-first">Plan something</button>');
  const bks=M.buckets.filter(b=>!W.acc||!b.acc||b.acc===W.acc);
  $('#mw-ac').innerHTML=[['','None']].concat(M.accounts.map(a=>[a.id,a.name])).map(x=>`<button data-a="${x[0]}" class="${W.acc===x[0]?'on':''}">${esc(x[1])}</button>`).join('');
  $('#mw-b').innerHTML=[['','None']].concat(bks.map(b=>[b.id,b.name])).map(x=>`<button data-b="${x[0]}" class="${W.b===x[0]?'on':''}">${esc(x[1])}</button>`).join('');
}
$('#mw').addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='mw-first'){$('#mw-n').focus()}
  else if(b.dataset.a!==undefined){W.acc=b.dataset.a;const k=bkOf(W.b);if(k&&k.acc&&k.acc!==W.acc)W.b='';drawWish()}
  else if(b.dataset.b!==undefined){W.b=b.dataset.b;const k=bkOf(W.b);if(k&&k.acc)W.acc=k.acc;drawWish()}
  else if(b.id==='mw-add'){const n=$('#mw-n').value.trim(),p=+$('#mw-p').value;if(!n){$('#mw-n').focus();return}if(!(p>0)){$('#mw-p').focus();return}
    M.wish.push({id:uid(),name:n,amt:p,acc:W.acc,b:W.b});$('#mw-n').value='';$('#mw-p').value='';saveM();drawWish();renderMoney()}
  else if(b.dataset.wd&&await sure('Remove this wish?')){M.wish=M.wish.filter(w=>w.id!==b.dataset.wd);saveM();drawWish();renderMoney()}
  else if(b.dataset.wb){const w=M.wish.find(x=>x.id===b.dataset.wb);if(!w)return;openExp('');X.amt=w.amt;X.desc=w.name;X.b=w.b;X.acc=w.acc;X.wid=w.id;$('#mx-amt').value=w.amt;$('#mx-desc').value=w.name;drawExp()}
});

/* ===== Money 2.0 ===== */
M.recur=M.recur||[];M.moves=M.moves||[];
let uDue='',mDay='',T={f:'',t:''},RC={k:'exp',b:''},lockMode='unlock',lockBuf='',lockTmp='',lastHide=0;
const uRem=u=>u.amt-sum(u.pays||[],p=>p.amt);
function toastShow(m,label,fn){const el=$('#toast');$('#toast-m').textContent=m;const b=$('#toast-b');b.hidden=!label;b.textContent=label||'';b.onclick=fn?()=>{fn();el.classList.remove('show');el.hidden=true}:null;el.hidden=false;requestAnimationFrame(()=>el.classList.add('show'));clearTimeout(toastT);toastT=setTimeout(()=>{el.classList.remove('show');setTimeout(()=>el.hidden=true,260)},label?5000:3200)}
function flash(m,label,fn){toastShow(m,label,fn)}

/* today card, day strip, safe to spend */
function todayHTML(c){
  const td=ymd(new Date()),[a,b]=mrange(mSel);if(td<a||td>b)return'';
  const sel=mDay||td,days=[...Array(7)].map((_,i)=>{const k=ymd(addDays(new Date(),i-6));return{k,v:sum(M.tx.filter(t=>t.date===k&&t.kind!=='inc'),t=>t.amt)}});
  const left=Math.max(1,Math.round((new Date(b+'T00:00:00')-new Date(td+'T00:00:00'))/864e5)+1),safe=Math.max(0,sum(c.bs.filter(x=>x.bk.type!=='save'),x=>x.rem))/left,lim=+S.dailyLimit||0,spentT=days[6].v;
  const list=M.tx.filter(t=>t.date===sel).sort((x,y)=>x.id<y.id?1:-1);
  return `<h2>${sel===td?'Today':fullDate(sel)}</h2><div class="group" style="padding:14px"><div class="mrow2"><div><span>Spent today</span><b>${inr(spentT)}</b></div><div><span>${lim>0?'Daily limit':'Safe to spend today'}</span><b>${inr(lim>0?lim:safe)}</b></div></div>${lim>0?`<div class="pbar" style="margin:10px 0"><i style="width:${pct(spentT,lim)}%;background:${spentT>lim?'var(--red)':'var(--blue)'}"></i></div>`:`<div class="sm" style="margin:8px 0 0">Your remaining spending budget over ${left} ${left===1?'day':'days'}.</div>`}
   <div class="dstrip">${days.map(d=>`<button data-day="${d.k}" class="${d.k===sel?'on':''}"><small>${new Date(d.k+'T00:00:00').toLocaleDateString('en-IN',{weekday:'narrow'})}</small><b>${+d.k.slice(8)}</b><i>${d.v?(S.hideAmt?'••':Math.round(d.v)):''}</i></button>`).join('')}</div>${list.length?list.map(txRow).join(''):'<div class="sm" style="margin:6px 4px 0">No entries on this day.</div>'}</div>`;
}

/* expense sheet extras: income toggle, frequent chips */
function freqList(){const m={};M.tx.filter(t=>t.kind!=='inc'&&t.desc&&!t.ref&&!t.rid&&!t.pid).forEach(t=>{const k=t.desc.toLowerCase()+'|'+t.amt+'|'+t.b;(m[k]=m[k]||{n:0,t}).n++});return Object.values(m).filter(x=>x.n>=2).sort((a,b)=>b.n-a.n).slice(0,6).map(x=>x.t)}
function drawExtra(){
  const linked=X.id&&['lid','sid','pid','wid','lr','mv','ref','rid'].some(k=>X[k]);
  $('#mx-k').hidden=!!linked;
  $('#mx-k').querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===(X.kind||'exp')));
  $('#mx-h').textContent=X.kind==='inc'?(X.id?'Edit income':'Add income'):(X.id?'Edit expense':'Add expense');
  $('#mx-bw').hidden=X.kind==='inc';
  $('#mx-fq').innerHTML=!X.id&&X.kind!=='inc'?freqList().map(t=>`<button data-fq="${t.id}">${esc(t.desc)} ${inr(t.amt)}</button>`).join(''):'';
}

/* udhar with names, due dates and part payments */
function payUdhar(u,a){
  const td=ymd(new Date());(u.pays=u.pays||[]).push({id:uid(),date:td,amt:a});
  if(u.cnt)M.tx.push({id:uid(),date:td,amt:a,desc:(u.dir==='owed'?'Udhar received: ':'Udhar returned: ')+u.who,b:'',acc:'',kind:u.dir==='owed'?'inc':'exp',ref:u.id});
  if(uRem(u)<=.001)u.done=true;saveM();setTimeout(sync,0);drawUdhar();renderMoney();
}
function drawUdhar(){
  $('#u-dir').innerHTML=[['owed','They owe me (I gave)'],['owe','I owe them (I took)']].map(x=>`<button data-d="${x[0]}" class="${uDir===x[0]?'on':''}">${x[1]}</button>`).join('');$('#u-due-v').textContent=uDue?fullDate(uDue):'None';
  const open=M.udhar.filter(u=>!u.done),tot=d=>sum(open.filter(u=>u.dir===d),uRem);$('#u-sum').textContent='Owed to you '+inr(tot('owed'))+' · You owe '+inr(tot('owe'));
  const by={};M.udhar.forEach(u=>{const k=u.who.toLowerCase();(by[k]=by[k]||{n:u.who,l:[]}).l.push(u)});
  const op=l=>sum(l.filter(u=>!u.done),u=>u.dir==='owed'?uRem(u):-uRem(u)),people=Object.values(by).sort((a,b)=>Math.abs(op(b.l))-Math.abs(op(a.l)));
  $('#u-list').innerHTML=people.map(p=>{const net=op(p.l);
    return `<div class="srow" style="background:var(--bg);font-weight:700"><span>${esc(p.n)}</span><span class="v">${net>0?'owes you '+inr(net):net<0?'you owe '+inr(-net):'settled'}</span></div>`+p.l.slice().sort((a,b)=>a.done-b.done||(a.date<b.date?1:-1)).map(u=>{
      const r=uRem(u),od=!u.done&&u.due&&u.due<ymd(new Date());
      return `<div class="srow col" style="gap:6px"><div style="display:flex;justify-content:space-between;gap:8px"><span style="${u.done?'text-decoration:line-through;color:var(--sub)':''}">${u.dir==='owed'?'They owe':'You owe'} ${inr(u.done?u.amt:r)}${!u.done&&r<u.amt?' <small style="color:var(--sub)">of '+inr(u.amt)+'</small>':''}</span><span style="display:flex;gap:12px">${u.done?'':`<button data-up="${u.id}" style="color:var(--blue);font-weight:600">Pay</button><button data-us="${u.id}" style="color:var(--green);font-weight:600">Settle</button>`}<button data-ux="${u.id}" style="color:var(--red)" aria-label="Delete">✕</button></span></div><small style="color:${od?'var(--red)':'var(--sub)'}">${fmd(u.date)}${u.due?' · due '+fmd(u.due)+(od?' (overdue)':''):''}${u.note?' · '+esc(u.note):''}${(u.pays||[]).length?'<br>'+u.pays.map(x=>inr(x.amt)+' on '+fmd(x.date)).join(', '):''}</small></div>`}).join('')}).join('');
}
$('#mu').addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.d){uDir=b.dataset.d;drawUdhar()}
  else if(b.id==='u-due')openPick('date',uDue||ymd(addDays(new Date(),7)),v=>{uDue=v||'';drawUdhar()},true);
  else if(b.id==='u-add'){const w=$('#u-who').value.trim(),a=+$('#u-amt').value;if(!w||!(a>0)){$('#u-who').focus();return}
    const u={id:uid(),who:w,amt:a,dir:uDir,date:ymd(new Date()),due:uDue,note:$('#u-note').value.trim(),pays:[],done:false,cnt:$('#u-cnt').checked};M.udhar.push(u);
    if(u.cnt)M.tx.push({id:uid(),date:u.date,amt:a,desc:(uDir==='owed'?'Udhar given: ':'Udhar taken: ')+w,b:'',acc:'',kind:uDir==='owed'?'exp':'inc',ref:u.id});
    $('#u-who').value=$('#u-amt').value=$('#u-note').value='';uDue='';saveM();setTimeout(sync,0);drawUdhar();renderMoney()}
  else if(b.dataset.up){const u=M.udhar.find(x=>x.id===b.dataset.up),a=parseFloat(await tfPrompt('Amount '+(u.dir==='owed'?'received':'paid back')+' (₹)',uRem(u)));if(a>0)payUdhar(u,Math.min(a,uRem(u)))}
  else if(b.dataset.us){const u=M.udhar.find(x=>x.id===b.dataset.us);payUdhar(u,uRem(u))}
  else if(b.dataset.ux&&await sure('Delete this entry and the money records linked to it?')){M.tx=M.tx.filter(t=>t.ref!==b.dataset.ux);M.udhar=M.udhar.filter(x=>x.id!==b.dataset.ux);saveM();setTimeout(sync,0);drawUdhar();renderMoney()}
});

/* recurring bills and income */
function applyRecur(){
  const td=ymd(new Date()),[a]=mrange(mkey()),base=new Date(a+'T00:00:00'),sd=S.monthStart||1;let ch=false;
  M.recur.forEach(r=>{const d=new Date(base.getFullYear(),base.getMonth()+(r.day<sd?1:0),r.day),ds=ymd(d);
    const hasOccurrence=t=>t&&t.rid===r.id&&(t.rdate===ds||(!t.rdate&&(t.date===ds||mkey(t.date)===mkey(ds))));
    if(ds<=td&&!M.tx.some(hasOccurrence)&&!(M.trash||[]).some(z=>hasOccurrence(z&&z.tx))){M.tx.push({id:uid(),date:ds,rdate:ds,amt:r.amt,desc:r.desc,b:r.b||'',acc:'',kind:r.kind||'exp',rid:r.id});ch=true}});
  if(ch)saveM();
}
function drawRecur(){
  $('#rc-k').innerHTML=[['exp','Expense'],['inc','Income']].map(x=>`<button data-k="${x[0]}" class="${RC.k===x[0]?'on':''}">${x[1]}</button>`).join('');
  $('#rc-b').innerHTML=[['','No bucket']].concat(M.buckets.map(b=>[b.id,b.name])).map(x=>`<button data-b="${x[0]}" class="${RC.b===x[0]?'on':''}">${esc(x[1])}</button>`).join('');
  $('#rc-list').innerHTML=M.recur.map(r=>`<div class="srow"><span style="flex:1;min-width:0">${esc(r.desc)}<br><small style="color:var(--sub)">${r.kind==='inc'?'Income':'Expense'} · day ${r.day} of each month</small></span><b>${inr(r.amt)}</b><button data-rd="${r.id}" style="color:var(--red);padding:0 4px" aria-label="Delete">✕</button></div>`).join('');
}
$('#mc').addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.k){RC.k=b.dataset.k;drawRecur()}else if(b.dataset.b!==undefined){RC.b=b.dataset.b;drawRecur()}
  else if(b.dataset.rd&&await sure('Delete this recurring entry?')){M.recur=M.recur.filter(r=>r.id!==b.dataset.rd);saveM();drawRecur()}
  else if(b.id==='rc-add'){const d=$('#rc-d').value.trim(),a=+$('#rc-a').value,day=Math.max(1,Math.min(28,+$('#rc-day').value||1));if(!d||!(a>0)){$('#rc-d').focus();return}
    M.recur.push({id:uid(),desc:d,amt:a,day,b:RC.k==='inc'?'':RC.b,kind:RC.k});$('#rc-d').value=$('#rc-a').value=$('#rc-day').value='';saveM();applyRecur();drawRecur();renderMoney()}
});

/* move money between buckets */
function drawMove(){const c=mCalc(mSel);
  $('#mt-f').innerHTML=c.bs.map(x=>`<button data-f="${x.bk.id}" class="${T.f===x.bk.id?'on':''}">${esc(x.bk.name)} · ${inr(x.rem)}</button>`).join('');
  $('#mt-t').innerHTML=c.bs.map(x=>`<button data-t="${x.bk.id}" class="${T.t===x.bk.id?'on':''}">${esc(x.bk.name)}</button>`).join('');}
$('#mt').addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.f){T.f=b.dataset.f;drawMove()}else if(b.dataset.t){T.t=b.dataset.t;drawMove()}
  else if(b.id==='mt-go'){if(!await lkOk(mrange(mSel)[0]))return;const a=+$('#mt-a').value,mo=M.months[mSel];
    if(!T.f||!T.t||T.f===T.t||!(a>0)||!mo){alert('Choose two different buckets and an amount.');return}
    const x=mCalc(mSel).bs.find(y=>y.bk.id===T.f);if(a>x.rem&&!await tfConfirm('That is more than what is left in '+x.bk.name+'. Move it anyway?'))return;
    mo.alloc[T.f]=(mo.alloc[T.f]||0)-a;mo.alloc[T.t]=(mo.alloc[T.t]||0)+a;M.moves.push({id:uid(),date:ymd(new Date()),amt:a,from:T.f,to:T.t});
    saveM();buzz(10);renderMoney();closeTop();flash('Moved '+inr(a)+' from '+x.bk.name+' to '+bkOf(T.t).name)}
});

/* CSV export */
async function exportCsv(){
  const rows=[['Date','Type','Amount','Description','Bucket','Account']].concat(M.tx.slice().sort((a,b)=>a.date<b.date?-1:1).map(t=>[t.date,t.kind==='inc'?'Income':'Expense',t.amt,t.desc||'',(bkOf(t.b)||{}).name||'',(accOf(t.acc)||{}).name||'']));
  const csv=rows.map(r=>r.map(x=>'"'+String(x).replace(/"/g,'""')+'"').join(',')).join('\n'),name='taskflow-expenses-'+ymd(new Date())+'.csv',fs=FS();
  if(fs){try{await askFsPerm();await fs.writeFile({path:'TaskFlow/'+name,data:csv,directory:'DOCUMENTS',encoding:'utf8',recursive:true});flash('Saved to Documents/TaskFlow/'+name);return csv}catch(e){}}
  try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download=name;a.click()}catch(e){if(navigator.share)navigator.share({text:csv}).catch(()=>{})}
  return csv;
}
$('#me-csv').addEventListener('click',exportCsv);

/* PIN lock */
const hashPin=p=>{let h=5381;for(const c of 'tf'+p)h=((h<<5)+h+c.charCodeAt(0))|0;return String(h)};
/* stronger PIN: salted, many rounds of SHA-256, and a lockout after wrong tries. Old PINs upgrade the first time they are used. */
const PF_K='tf_pinfail',IT_PIN=6000;
const sha256b=(()=>{const K=[],H0=[];let n=0;
  for(let c=2;n<64;c++){let p=true;for(let d=2;d*d<=c;d++)if(c%d===0){p=false;break}
    if(p){if(n<8)H0[n]=(Math.pow(c,.5)%1)*4294967296|0;K[n++]=(Math.pow(c,1/3)%1)*4294967296|0}}
  return function(m){
    const l=m.length,nb=((l+9+63)>>6)<<6,buf=new Uint8Array(nb);buf.set(m);buf[l]=128;
    const dv=new DataView(buf.buffer);dv.setUint32(nb-4,(l*8)>>>0);dv.setUint32(nb-8,Math.floor(l/536870912));
    const h=H0.slice(),w=new Int32Array(64);
    for(let o=0;o<nb;o+=64){
      for(let i=0;i<16;i++)w[i]=dv.getInt32(o+i*4);
      for(let i=16;i<64;i++){const x=w[i-15],y=w[i-2];
        w[i]=(w[i-16]+(((x>>>7)|(x<<25))^((x>>>18)|(x<<14))^(x>>>3))+w[i-7]+(((y>>>17)|(y<<15))^((y>>>19)|(y<<13))^(y>>>10)))|0}
      let a=h[0],b=h[1],c=h[2],d=h[3],e=h[4],f=h[5],g=h[6],q=h[7];
      for(let i=0;i<64;i++){
        const t1=(q+(((e>>>6)|(e<<26))^((e>>>11)|(e<<21))^((e>>>25)|(e<<7)))+((e&f)^(~e&g))+K[i]+w[i])|0,
              t2=((((a>>>2)|(a<<30))^((a>>>13)|(a<<19))^((a>>>22)|(a<<10)))+((a&b)^(a&c)^(b&c)))|0;
        q=g;g=f;f=e;e=(d+t1)|0;d=c;c=b;b=a;a=(t1+t2)|0}
      h[0]=(h[0]+a)|0;h[1]=(h[1]+b)|0;h[2]=(h[2]+c)|0;h[3]=(h[3]+d)|0;h[4]=(h[4]+e)|0;h[5]=(h[5]+f)|0;h[6]=(h[6]+g)|0;h[7]=(h[7]+q)|0}
    const out=new Uint8Array(32),ov=new DataView(out.buffer);for(let i=0;i<8;i++)ov.setUint32(i*4,h[i]>>>0);return out}})();
const hex8=u=>Array.from(u).map(x=>x.toString(16).padStart(2,'0')).join('');
function pinHash2(p,salt,it){const te=new TextEncoder(),sb=te.encode(salt);let h=sha256b(te.encode(salt+':'+p));const buf=new Uint8Array(32+sb.length);buf.set(sb,32);for(let i=0;i<it;i++){buf.set(h);h=sha256b(buf)}return hex8(h)}
function pinMake(p){const s=hex8(crypto.getRandomValues(new Uint8Array(8)));return 'v2$'+s+'$'+IT_PIN+'$'+pinHash2(p,s,IT_PIN)}
function pinWait(){const f=jget(PF_K,{n:0,u:0});return Math.max(0,Math.ceil(((f.u||0)-Date.now())/1000))}
function pinMsg(){const w=pinWait();if(w>0)return 'Too many wrong tries. Wait '+(w>=60?Math.ceil(w/60)+' min':w+' s')+'.';const n=(jget(PF_K,{n:0}).n)||0;return n&&n<5?'Wrong PIN. '+(5-n)+(5-n===1?' try':' tries')+' left':'Wrong PIN, try again'}
function pinOk(v){
  if(pinWait()>0)return false;
  const s=S.pin||'';let ok=false;
  if(s.indexOf('v2$')===0){const p=s.split('$'),it=+p[2];ok=p.length===4&&it>=1000&&it<=200000&&pinHash2(v,p[1],it)===p[3]}
  else ok=!!s&&hashPin(v)===s;
  const f=jget(PF_K,{n:0,u:0});
  if(ok){if(f.n||f.u)jset(PF_K,{n:0,u:0});if(s.indexOf('v2$')!==0){S.pin=pinMake(v);saveS()}return true}
  f.n=(f.n||0)+1;if(f.n>=5)f.u=Date.now()+Math.min(900,30*Math.pow(2,f.n-5))*1000;jset(PF_K,f);return false}
function showLock(mode,msg){lockMode=mode;lockBuf='';$('#lock').hidden=false;drawLock(msg)}
function drawLock(msg){
  const t={unlock:'Enter your PIN',set:'Choose a 4-digit PIN',confirm:'Enter it again',check:'Enter your current PIN'}[lockMode];
  $('#lock').innerHTML=`<h2 class="it" style="margin-top:0">${t}</h2><p class="is" style="min-height:24px">${msg||''}</p><div class="idots">${[0,1,2,3].map(i=>`<i class="${i<lockBuf.length?'on':''}"></i>`).join('')}</div><div class="kpad">${[1,2,3,4,5,6,7,8,9,'x',0,'<'].map(k=>k==='x'?(lockMode==='unlock'?'<span></span>':'<button data-k="c" style="font-size:calc(15px*var(--fs))">Cancel</button>'):`<button data-k="${k}">${k==='<'?'⌫':k}</button>`).join('')}</div>`;
}
$('#lock').addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;
  if(k==='c'){$('#lock').hidden=true;return}
  if(k==='<'){lockBuf=lockBuf.slice(0,-1);drawLock();return}
  if(lockBuf.length>=4)return;lockBuf+=k;buzz(6);drawLock();if(lockBuf.length<4)return;
  const v=lockBuf;
  if((lockMode==='unlock'||lockMode==='check')&&pinWait()>0){buzz('err');showLock(lockMode,pinMsg());return}
  if(lockMode==='unlock'){if(pinOk(v))$('#lock').hidden=true;else{buzz('err');showLock('unlock',pinMsg())}}
  else if(lockMode==='check'){if(pinOk(v)){$('#lock').hidden=true;if(await tfConfirm('Remove the PIN lock, or choose a new PIN instead?',{ok:'Remove lock',cancel:'New PIN'})){S.pin='';saveS();renderSettings();stRefresh();flash('PIN removed')}else showLock('set')}else showLock('check',pinMsg())}
  else if(lockMode==='set'){lockTmp=v;showLock('confirm')}
  else if(lockMode==='confirm'){if(v===lockTmp){S.pin=pinMake(v);jset(PF_K,{n:0,u:0});saveS();$('#lock').hidden=true;renderSettings();stRefresh();flash('PIN lock is on')}else showLock('set','The PINs did not match')}
});
const pinFlow=()=>showLock(S.pin?'check':'set');
document.addEventListener('visibilitychange',()=>{if(document.hidden)lastHide=Date.now();else if(S.pin&&lastHide&&Date.now()-lastHide>(S.lockAfter===undefined?30:S.lockAfter)*1000&&$('#lock').hidden)showLock('unlock')});
applyRecur();if(S.pin)showLock('unlock');


