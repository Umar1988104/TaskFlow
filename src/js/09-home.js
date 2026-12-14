/* ===== v7.26: welcome screen ===== */
function hideSplash(){
  try{const P=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.WalletSecure;if(P&&typeof P.ready==='function')requestAnimationFrame(()=>requestAnimationFrame(()=>{try{P.ready().catch(()=>{})}catch(e){}}))}catch(e){}
  const el=document.getElementById('splash');if(!el)return;const wait=Math.max(0,950-performance.now());setTimeout(()=>{el.className='out';setTimeout(()=>el.remove(),480)},wait)}
hideSplash();

/* ===== v8: calmer, simpler TaskFlow ===== */
Object.assign(ICN,{
 bag:'<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6.5a3 3 0 0 1 6 0V8"/>',
 list:'<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
 trash:'<path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13M10.5 11v5M13.5 11v5"/>',
 swap:'<path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4"/>',
 scale:'<path d="M12 4v16M7 20h10M5 7h14M5 7l-2.5 6a3 3 0 0 0 5 0zM19 7l-2.5 6a3 3 0 0 0 5 0z"/>',
 search:'<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>',
 bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
 income:'<path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19h14"/>',
 scan:'<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M7 12h10"/>',
 clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
 sliders:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>'
});
EMO['💡']='bulb';EMO['⚙️']='gear';EMO['🧾']='list';
const CHEV8='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
document.body.classList.add('v8');
/* new users start in Simple, people who already use the app keep everything (Full) */
if(!S.mode){S.mode=(tasks.length||M.accounts.length||M.tx.length||(M.notes||[]).length)?'full':'simple';saveS()}
const isSimple=()=>S.mode==='simple';
document.body.dataset.mode=isSimple()?'simple':'full';

/* ---- Next up ---- */
function nextInfo8(){
  const now=Date.now();
  const c=tasks.filter(t=>!t.done).map(t=>{const st=t.start?baseAt(t):null,en=endAt(t).getTime();return{t,st,en,live:st!==null&&st<=now&&now<en}})
    .filter(x=>x.en>now&&(x.live||(x.st??x.en)-now<36*36e5)).sort((a,b)=>(b.live-a.live)||((a.st??a.en)-(b.st??b.en)));
  const n=c[0];return n?{t:n.t,live:n.live,st:n.st,en:n.en,txt:n.live?fmtIn(n.en-now)+' left':'in '+fmtIn((n.st??n.en)-now)}:null;
}

document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-nx8]');if(b){curId=b.dataset.nx8;openSheet('details')}});

/* ---- Tasks: ring by the title, filter dot, Next up as the first card ---- */
function chrome8(){
  const tr=$('#tring'),nx=$('#nx8'),fd=$('#fdot8'),td=ymd(new Date()),isT=tab==='today'&&selDay===td;
  if(fd)fd.hidden=!(flt.t!=='all'||S.view==='timeline'||S.view==='week');
  if(tr){
    if(isT){const done=loadLog().filter(x=>x.d===td).length,left=tasks.filter(t=>!t.done&&['Overdue','Today'].includes(group(t))).length,tot=done+left,p=tot?Math.round(done/tot*100):0;
      tr.hidden=false;tr.setAttribute('role','img');tr.setAttribute('aria-label',tot?done+' of '+tot+' done today':'No tasks today');
      tr.innerHTML=`<svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15" class="rb"/><circle cx="18" cy="18" r="15" class="rf" style="stroke-dasharray:${(p*.9425).toFixed(1)} 94.25"/></svg><b>${tot?done+'/'+tot:'–'}</b>`}
    else tr.hidden=true;
  }
  if(nx){const n=(isT&&S.view!=='timeline'&&S.view!=='week')?nextInfo8():null;nx.hidden=!n;if(!n)nx.innerHTML=''}
}
{const _r8=render;render=function(){const r=_r8.apply(this,arguments);try{chrome8()}catch(e){console.error(e)}return r}}

/* ---- filter sheet: view switch, filters, focus ---- */
SHEETS.flt8='#flt8';SHEETS.add8='#add8';
function f8Draw(){
  const adv=!isSimple(),tg=[...new Set(tasks.flatMap(t=>t.tags||[]))].slice(0,12),hasP=tasks.some(t=>t.pri);
  const v=S.view==='timeline'||S.view==='week'?S.view:'list';
  const vb=(k,l)=>`<button data-f8v="${k}" class="${v===k?'on':''}">${l}</button>`;
  const ch=(l,t,val)=>`<button data-f8f="${t}" data-v="${val||''}" class="${flt.t===t&&(flt.v||'')===(val||'')?'on':''}">${l}</button>`;
  const showChips=S.tags!==false&&(hasP||(adv&&tg.length));
  $('#f8-b').innerHTML=`<h4>View</h4><div class="seg">${vb('list','List')}${vb('timeline','Timeline')}${adv?vb('week','Week'):''}</div>`+
   (showChips?`<h4>Show</h4><div class="chips8">${ch('All','all')}${hasP?ch('High','pri','high')+ch('Medium','pri','med')+ch('Low','pri','low'):''}${adv?tg.map(x=>ch('#'+esc(x),'tag',x)).join(''):''}</div>`:'')+
   `<h4>More</h4><div class="group"><div class="srow"><span>Show completed tasks</span><label class="sw"><input type="checkbox" data-f8c ${S.showDone?'checked':''}><i></i></label></div><button class="v8r" data-f8a="focus">${ic('timer')}<span>Focus mode</span><i class="v8c">${CHEV8}</i></button></div>`;
  try{syncSegs()}catch(e){}
}
$('#fbtn8').addEventListener('click',()=>{f8Draw();openSheet('flt8')});
$('#f8-b').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.f8v){S.view=b.dataset.f8v;saveS();buzz(6);render();f8Draw()}
  else if(b.dataset.f8f){flt=b.dataset.f8f==='all'?{t:'all',v:null}:{t:b.dataset.f8f,v:b.dataset.v||null};buzz(6);render();f8Draw()}
  else if(b.dataset.f8a==='focus'){closeAll();setTimeout(()=>$('#focus-b').click(),340)}
});
$('#f8-b').addEventListener('change',e=>{if(e.target.dataset.f8c!==undefined){S.showDone=e.target.checked;saveS();render()}});

/* ---- the one + button: Task, Expense, Income, Note, Scan card ---- */
const A8=[['task','check','Task','Plan something, in English or Hinglish'],['exp','spend','Expense','Log what you spent'],['inc','income','Income','Money you received'],['note','note','Note','Jot something down'],['scan','scan','Scan card','Save a card in your Wallet']];
function a8Draw(){$('#a8-g').innerHTML=A8.map(a=>`<button class="a8r" data-a8="${a[0]}"><i>${ic(a[1])}</i><div><b>${a[2]}</b><span>${a[3]}</span></div></button>`).join('')}
function a8Pv(){
  const i=$('#a8-in'),pv=$('#a8-pv'),c=aaClassify(i.value);
  if(!c){pv.hidden=true;return}
  pv.hidden=false;pv.innerHTML=(c.type==='expense'?`${ic('spend')}<span>Expense · ${inr(c.exp.a)} · ${esc(c.exp.d)}</span>`:c.type==='task'?`${ic('check')}<span>Task · ${esc(i.value.trim())}</span>`:`${ic('note')}<span>Note</span>`)+'<em>change</em>';
}
function a8Cycle(){const i=$('#a8-in'),c=aaClassify(i.value);if(!c)return;const order=['expense','task','note'].filter(x=>x!=='expense'||c.exp),k=order.indexOf(c.type);AA.ov=order[(k+1)%order.length];a8Pv();buzz('tap')}
function a8Commit(){
  const i=$('#a8-in'),txt=i.value.trim(),c=aaClassify(txt);if(!c){i.focus();return}
  if(c.type==='task'){$('#in').value=txt;const tk=addTask(null,null,true);flash(tk?'Task added':'Could not add the task')}
  else if(c.type==='expense'){
    const key=c.exp.d.toLowerCase(),prev=M.tx.slice().reverse().find(t=>t.kind==='exp'&&(t.desc||'').toLowerCase()===key&&!t.lid&&!t.ref);
    M.tx.push({id:uid(),amt:c.exp.a,desc:c.exp.d,b:prev?prev.b||'':'',acc:prev?prev.acc||'':'',date:TODAY(),kind:'exp'});saveM();renderMoney();flash('Expense added · '+inr(c.exp.a)+' · '+c.exp.d)}
  else{mkNote8('',txt);flash('Saved as a note')}
  buzz('ok');i.value='';AA.ov='';closeAll();render();if(tab==='home')renderHome();if(tab==='notes')renderNotes();
}
function openAdd8(){a8Draw();$('#a8-in').value='';AA.ov='';a8Pv();openSheet('add8')}
function scan8(){
  setTab('wallet');
  setTimeout(()=>{
    if(WL.unlocked&&!WL.mode){WL.addMenu=false;wlEdit('');WD.slot='front';const f=$('#wl-cam');f.value='';f.click()}
    else{window.__scan8=1;setTimeout(()=>{window.__scan8=0},12e4)}
  },90);
}
{const _rw8=renderWallet;renderWallet=async function(){const r=await _rw8.apply(this,arguments);try{if(window.__scan8&&WL.unlocked&&!WL.mode&&tab==='wallet'){window.__scan8=0;wlEdit('')}}catch(e){}return r};}
function a8Go(k){
  closeAll();
  setTimeout(()=>{
    if(k==='task')$('#fab').click();
    else if(k==='exp')openExp('');
    else if(k==='inc'){openExp('');X.kind='inc';X.fam=true;drawExp()}
    else if(k==='note')nOpen(null,'t');
    else if(k==='scan')scan8();
  },340);
}
$('#tab-add').addEventListener('click',e=>{e.stopPropagation();buzz(8);closeMenu();openAdd8()});
$('#a8-g').addEventListener('click',e=>{const b=e.target.closest('[data-a8]');if(b){buzz(8);a8Go(b.dataset.a8)}});
$('#a8-in').addEventListener('input',a8Pv);
$('#a8-in').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();a8Commit()}});
$('#a8-go').addEventListener('click',a8Commit);
$('#a8-pv').addEventListener('click',a8Cycle);

/* ---- Money: Overview, Activity, Plan ---- */
const M8={pg:'o'};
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
{const _rm8=renderMoney;renderMoney=function(){const r=_rm8.apply(this,arguments);try{money8()}catch(e){console.error(e)}return r}}
$('#money').addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-m8]');if(!b)return;e.stopPropagation();
  M8.pg=b.dataset.m8;const el=$('#money');el.dataset.mpg=M8.pg;
  el.querySelectorAll('#m8seg button').forEach(x=>x.classList.toggle('on',x===b));buzz(6);
  try{syncSegs()}catch(_){}
  window.scrollTo(0,0);
},true);

/* ---- Home: greeting, Next up, money today, quick actions, pinned notes, then More ---- */
/*home8 moved to v10*/


document.addEventListener('click',e=>{
  const m=e.target.closest&&e.target.closest('[data-v8more]');
  if(m){e.stopPropagation();const f=m.parentElement;f.classList.toggle('open');S.homeMore=f.classList.contains('open');saveS();buzz(6);return}
  const n=e.target.closest&&e.target.closest('[data-qa8]');
  if(n){e.stopPropagation();if(n.dataset.qa8==='note')nOpen(null,'t')}
},true);

/* ---- Settings: Simple / Full, and no dead switches ---- */
function settings8(){
  const el=$('#settings');if(!el)return;
  ['calm','todHdr','addStyle'].forEach(k=>{const b=el.querySelector('[data-k="'+k+'"]'),row=b&&b.closest('.srow');if(row)row.remove()});
  const grp=el.querySelector('.sgrp');if(!grp||el.querySelector('.v8mode'))return;
  const m=isSimple()?'simple':'full';
  grp.insertAdjacentHTML('beforebegin',`<div class="group v8mode"><div class="srow col"><span>Layout</span><div class="seg"><button data-k="mode" data-v="simple" class="${m==='simple'?'on':''}">Simple</button><button data-k="mode" data-v="full" class="${m==='full'?'on':''}">Full</button></div><span class="sm">Simple hides the advanced cards. Full shows everything.</span></div></div>`);
  try{syncSegs()}catch(e){}
}
{const _rs8=renderSettings;renderSettings=function(){const r=_rs8.apply(this,arguments);try{settings8()}catch(e){console.error(e)}return r}}

/* ---- go ---- */
try{applyTheme()}catch(e){}


/* ===== v9: living look (mesh, hero graphics, morphing Next up) ===== */
const H8={ang:0,boost:0,lt:0,orb:[],oh:[],ot:0,mute:0,set:new Set(),col:{},t0:performance.now(),last:0,raf:0,tm:0,ov:{},blips:[],bt:0,wk:0};
function h8col(){const cs=getComputedStyle(document.documentElement);H8.col={blue:cs.getPropertyValue('--blue').trim()||'#007aff',sub:cs.getPropertyValue('--sub').trim()||'#888'}}
function h8canvas(kind,size,o){o=o||{};const d=Math.min(window.devicePixelRatio||1,2),c=document.createElement('canvas');const hh=o.h||size;c.width=Math.round(size*d);c.height=Math.round(hh*d);c.style.width=size+'px';c.style.height=hh+'px';c.dataset.h=hh;c.className='h8c';c.dataset.k=kind;c.dataset.d=d;c.dataset.s=size;if(o.light)c.dataset.light='1';if(o.gate)c.dataset.gate=o.gate;c.setAttribute('aria-hidden','true');H8.set.add(c);h8kick();return c}
const h8rnd=s=>()=>((s=Math.imul(s^s>>>15,s|1)^0,s^=s+Math.imul(s^s>>>7,s|61),((s^s>>>14)>>>0)/4294967296));
/* globe points */
const H8G=(()=>{const a=[],N=230,ga=Math.PI*(3-Math.sqrt(5));for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),th=ga*i,lat=Math.asin(y);a.push({x:Math.cos(th)*r,y,z:Math.sin(th)*r,lat,lon:th,land:Math.sin(th*2.1+lat*1.7)+Math.sin(th*3.7-lat*2.3)+Math.cos(lat*3)*.6>.5})}return a})();
const H8D={lat:28.6*Math.PI/180,lon:77.2*Math.PI/180};
const H8P=(()=>{const r=h8rnd(7),a=[];for(let i=0;i<24;i++)a.push({x:.1+r()*.8,y:.1+r()*.8,p:r()*6.28});return a})();
const H8Y=(()=>{const r=h8rnd(11),a=[];for(let i=0;i<210;i++){const arm=i%3,f=Math.pow(r(),.75);a.push({arm,f,n:(r()-.5)*.5,s:.5+r()*1.1})}return a})();
function h8data(){
  const now=Date.now();if(now-H8.bt<4000)return;H8.bt=now;
  try{
    H8.blips=tasks.filter(t=>!t.done&&t.start).map(t=>{const st=baseAt(t),m=(st-now)/6e4;let h=0;String(t.id).split('').forEach(ch=>h=(h*31+ch.charCodeAt(0))%997);return{m,a:h/997*6.283,f:m<=0?.14:Math.min(1,m/720)*.72+.2}}).filter(b=>b.m>-60&&b.m<720).slice(0,8);
    const from=ymd(addDays(new Date(),-6));H8.wk=loadLog().filter(x=>x.d>=from).length;
  }catch(e){}
}
const H8F={
 globe(x,s,t,col){
  const R=s*.42,cx=s/2,cy=s/2,a=H8D.lon-Math.PI/2+H8.ang,ca=Math.cos(a),sa=Math.sin(a),tl=.38,ct=Math.cos(tl),st=Math.sin(tl);
  const u=new Date(),sun=-((u.getUTCHours()+u.getUTCMinutes()/60)-12)/24*6.283;
  x.strokeStyle=col;x.globalAlpha=.18;x.lineWidth=1;x.beginPath();x.arc(cx,cy,R+1,0,6.283);x.stroke();
  x.fillStyle=col;
  for(const p of H8G){
    const x1=p.x*ca+p.z*sa,z1=-p.x*sa+p.z*ca,y2=p.y*ct-z1*st,z2=p.y*st+z1*ct;
    if(z2<-.15)continue;
    let al=z2>0?.4+.6*z2:.12;if(!p.land)al*=.5;
    if(Math.cos(p.lon-sun)*Math.cos(p.lat)<0)al*=.5;
    x.globalAlpha=al;const r=(p.land?2.1:1.2)*(.7+.5*(z2+1)/2)*Math.pow(s/80,.65);
    x.beginPath();x.arc(cx+x1*R,cy-y2*R,r,0,6.283);x.fill();
  }
  const dx=Math.cos(H8D.lat)*Math.cos(H8D.lon),dy=Math.sin(H8D.lat),dz=Math.cos(H8D.lat)*Math.sin(H8D.lon);
  const px=dx*ca+dz*sa,pz=-dx*sa+dz*ca,py=dy*ct-pz*st,qz=dy*st+pz*ct;
  if(qz>0){const k=(t*1.4)%2,X=cx+px*R,Y=cy-py*R;x.globalAlpha=.9;x.beginPath();x.arc(X,Y,2.6*s/80,0,6.283);x.fill();x.globalAlpha=Math.max(0,.6-k*.3);x.strokeStyle=col;x.beginPath();x.arc(X,Y,(2.6+k*5)*s/80,0,6.283);x.stroke()}
 },
 wire(x,s,t,col){
  const R=s*.34,cx=s/2,cy=s/2;x.strokeStyle=col;x.lineWidth=1;
  x.globalAlpha=.5;x.beginPath();x.arc(cx,cy,R,0,6.283);x.stroke();
  x.globalAlpha=.28;
  for(let k=0;k<6;k++){const f=Math.abs(Math.sin(k*Math.PI/6+t*.35));x.beginPath();x.ellipse(cx,cy,Math.max(.5,f*R),R,0,0,6.283);x.stroke()}
  for(const l of[-.7,0,.7]){const c=Math.cos(l);x.beginPath();x.ellipse(cx,cy+Math.sin(l)*R,R*c,R*c*.22,0,0,6.283);x.stroke()}
  x.globalAlpha=.22;x.beginPath();x.ellipse(cx,cy,R*1.32,R*.34,-.3,0,6.283);x.stroke();
  const u=t*.9,ex=Math.cos(u)*R*1.32,ey=Math.sin(u)*R*.34,rot=-.3,X=cx+ex*Math.cos(rot)-ey*Math.sin(rot),Y=cy+ex*Math.sin(rot)+ey*Math.cos(rot),dep=(Math.sin(u)+1)/2;
  x.globalAlpha=.55+.45*dep;x.fillStyle=col;x.beginPath();x.arc(X,Y,s*.075,0,6.283);x.fill();
  x.globalAlpha=1;x.fillStyle=x.canvas.dataset.light?'#0a84ff':'#fff';x.font='700 '+Math.round(s*.1)+'px -apple-system,system-ui,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('₹',X,Y+.5);
 },
 radar(x,s,t,col){
  h8data();const R=s*.46,cx=s/2,cy=s/2,a=t*1.1;x.strokeStyle=col;x.fillStyle=col;x.lineWidth=1;
  x.globalAlpha=.35;for(const k of[1,.66,.33]){x.beginPath();x.arc(cx,cy,R*k,0,6.283);x.stroke()}
  x.globalAlpha=.18;x.beginPath();x.moveTo(cx-R,cy);x.lineTo(cx+R,cy);x.moveTo(cx,cy-R);x.lineTo(cx,cy+R);x.stroke();
  for(let i=0;i<26;i++){x.globalAlpha=(1-i/26)*.34;x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,R,a-(i+1)*.05,a-i*.05);x.closePath();x.fill()}
  x.globalAlpha=.9;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a)*R,cy+Math.sin(a)*R);x.stroke();
  for(const b of H8.blips){const d=(((a-b.a)%6.283)+6.283)%6.283,fl=d<1.3?1-d/1.3:0,X=cx+Math.cos(b.a)*b.f*R,Y=cy+Math.sin(b.a)*b.f*R;
    x.globalAlpha=.5+.5*fl;x.beginPath();x.arc(X,Y,2.2+fl*1.4,0,6.283);x.fill();if(fl>.05){x.globalAlpha=fl*.4;x.beginPath();x.arc(X,Y,5+fl*5,0,6.283);x.stroke()}}
  x.globalAlpha=1;x.beginPath();x.arc(cx,cy,2,0,6.283);x.fill();
 },
 stars(x,s,t,col){
  h8data();const n=H8P.length,lit=Math.min(n,H8.wk),pts=H8P.map(p=>({x:(p.x+Math.sin(t*.3+p.p)*.025)*s,y:(p.y+Math.cos(t*.27+p.p)*.025)*s,p:p.p}));
  x.strokeStyle=col;x.lineWidth=1;
  for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const d=Math.hypot(pts[i].x-pts[j].x,pts[i].y-pts[j].y)/s;if(d<.3){x.globalAlpha=(1-d/.3)*(i<lit&&j<lit?.7:.22);x.beginPath();x.moveTo(pts[i].x,pts[i].y);x.lineTo(pts[j].x,pts[j].y);x.stroke()}}
  x.fillStyle=col;
  pts.forEach((p,i)=>{if(i<lit){x.globalAlpha=.18;x.beginPath();x.arc(p.x,p.y,5.5,0,6.283);x.fill();x.globalAlpha=1;x.beginPath();x.arc(p.x,p.y,2.4,0,6.283);x.fill()}else{x.globalAlpha=.25+.2*Math.sin(t*1.4+p.p);x.beginPath();x.arc(p.x,p.y,1.4,0,6.283);x.fill()}});
 },
 galaxy(x,s,t,col){
  const R=s*.45,cx=s/2,cy=s/2;x.translate(cx,cy);x.rotate(-.4);x.fillStyle=col;
  const g=x.createRadialGradient(0,0,0,0,0,R*.4);g.addColorStop(0,col);g.addColorStop(1,'transparent');x.globalAlpha=.5;x.fillStyle=g;x.beginPath();x.arc(0,0,R*.4,0,6.283);x.fill();x.fillStyle=col;
  for(const p of H8Y){const r=p.f*R,th=p.arm*2.094+p.f*3.4+p.n+t*.14;x.globalAlpha=.25+.7*(1-p.f);x.beginPath();x.arc(Math.cos(th)*r,Math.sin(th)*r*.5,p.s*s/90,0,6.283);x.fill()}
 }
};
function h8frame(ts){
  H8.raf=0;if(document.hidden){H8.tm=setTimeout(h8kick,900);return}
  const still=NOANIM();
  if(!still&&ts-H8.last<32){H8.raf=requestAnimationFrame(h8frame);return}
  H8.last=ts;const dt=Math.min(.06,(ts-(H8.lt||ts))/1000);H8.lt=ts;if(!still){H8.ang+=dt*(.22+H8.boost);H8.boost*=Math.pow(.03,dt)}let any=false;const t=(ts-H8.t0)/1000;
  H8.set.forEach(c=>{
    if(!c.isConnected){H8.set.delete(c);return}
    if(c.dataset.gate&&!c.closest(c.dataset.gate))return;
    if(c.offsetParent===null&&getComputedStyle(c).position!=='fixed')return;
    const r=c.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>innerHeight)return;
    if(still&&c.dataset.drawn)return;
    any=true;const d=+c.dataset.d,s=+c.dataset.s,x=c._x||(c._x=c.getContext('2d'));
    x.setTransform(d,0,0,d,0,0);x.clearRect(0,0,s,+c.dataset.h||s);x.globalAlpha=1;
    H8F[c.dataset.k](x,s,still?1.6:t,c.dataset.light?'#ffffff':H8.col.blue,+c.dataset.h||s);c.dataset.drawn=1;
  });
  if(still||!any){H8.tm=setTimeout(h8kick,still?1500:400);return}
  H8.raf=requestAnimationFrame(h8frame);
}
function h8kick(){clearTimeout(H8.tm);if(!H8.raf)H8.raf=requestAnimationFrame(h8frame)}
h8col();
new MutationObserver(()=>{h8col();Object.values(H8.set).length;H8.set.forEach(c=>delete c.dataset.drawn)}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','data-pack']});

/* ---- 10. mesh background ---- */
function mesh8(){
  let m=$('#mesh8');if(!m){m=document.createElement('div');m.id='mesh8';m.innerHTML='<i></i><i></i><i></i>';document.body.prepend(m)}
  const h=new Date().getHours(),P=h<5?['#5e5ce6','#0a84ff','#bf5af2']:h<9?['#ff9f6b','#ff6bb0','#ffd36b']:h<17?['#0a84ff','#30d5c8','#7d7aff']:h<20?['#ff6b6b','#bf5af2','#ff9f0a']:['#5e5ce6','#0a84ff','#bf5af2'];
  [...m.children].forEach((e,i)=>e.style.setProperty('--m',P[i]));
  document.body.classList.toggle('mesh-off',document.hidden||NOANIM());
}
mesh8();setInterval(mesh8,6e5);document.addEventListener('visibilitychange',()=>{mesh8();h8kick()});

/* ---- 11. a hero graphic for each page ---- */
function putRing(card,kind,size,o){
  if(!card||card.querySelector('.h8c'))return;const ring=card.querySelector('.hring'),c=h8canvas(kind,size,o);
  if(ring)ring.replaceWith(c);else card.appendChild(c);
}

{const _b=renderMoney;renderMoney=function(){const r=_b.apply(this,arguments);try{const s=$('#money .safe');if(s&&!s.querySelector('.h8c'))s.appendChild(h8canvas('wire',88))}catch(e){console.error(e)}return r}}
{const _c=renderProgress;renderProgress=function(){const r=_c.apply(this,arguments);try{putRing($('#progress .hh.ph'),'stars',92);const w=$('#progress .wrc');if(w&&!w.querySelector('.h8c'))w.appendChild(h8canvas('galaxy',64,{light:1}))}catch(e){console.error(e)}return r}}

/* ---- 13. Next up: a pill that morphs into a card ---- */
function nxOpen8(n){if(!n)return false;const o=H8.ov[n.t.id];if(o!==undefined)return o;return n.live||(n.st!=null&&(n.st-Date.now())/6e4<=30)}
function nxMeta(n){return{
  time:n.t.start?timeTxt(n.t):'All day',
  prog:n.live&&n.st!=null?Math.max(0,Math.min(100,Math.round((Date.now()-n.st)/(n.en-n.st)*100))):0}}
function nxHTML(n){
  if(!n)return `<div class="nx8 idle pill"><div class="nxr"><span class="nxd"></span><b>You’re all caught up</b></div><div class="nxx"><div class="nxxi"></div></div></div>`;
  const m=nxMeta(n);
  return `<div class="nx8 ${nxOpen8(n)?'open':'pill'}${n.live?' live':''}" data-nx8="${n.t.id}" role="button" tabindex="0"><div class="nxr"><span class="nxd"></span><b>${esc(n.t.title)}</b><em>${esc(n.txt)}</em></div><div class="nxx"><div class="nxxi"><span class="nxs">${esc(m.time)} · ${esc(n.txt)}</span><i class="nxp"><u style="width:${m.prog}%"></u></i></div></div><span class="nxc"></span></div>`;
}
function nxCanvas(host){host.querySelectorAll('.nxc').forEach(s=>{if(!s.firstChild)s.appendChild(h8canvas('radar',64,{light:1,gate:'.nx8.open'}))})}
function nxSet(host,n){
  const cur=host.querySelector('.nx8');
  if(cur&&n&&cur.dataset.nx8===String(n.t.id)){
    const m=nxMeta(n);cur.classList.toggle('open',nxOpen8(n));cur.classList.toggle('pill',!nxOpen8(n));cur.classList.toggle('live',!!n.live);
    cur.querySelector('.nxr b').textContent=n.t.title;cur.querySelector('.nxr em').textContent=n.txt;
    cur.querySelector('.nxs').textContent=m.time+' · '+n.txt;const u=cur.querySelector('.nxp u');if(u)u.style.width=m.prog+'%';
  }else if(!(cur&&!n&&cur.classList.contains('idle'))){host.innerHTML=nxHTML(n);nxCanvas(host)}
}
function nxRefresh(){
  const n=nextInfo8();
  const h=$('#home .nxh');if(h&&tab==='home')nxSet(h,n);
  if(tab==='today'){const t=$('#nx8');if(t&&!t.hidden)chrome8()}
}
setInterval(nxRefresh,20000);
/* tap: pill grows, a second tap opens the task */
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('.nx8');if(!b||b.classList.contains('idle'))return;
  if(b.classList.contains('pill')){e.stopImmediatePropagation();H8.ov[b.dataset.nx8]=true;b.classList.remove('pill');b.classList.add('open');buzz(8)}
},true);
/* Tasks tab: use the morphing pill */
{const _c8=chrome8;chrome8=function(){_c8.apply(this,arguments);const nx=$('#nx8');if(nx&&!nx.hidden){const n=nextInfo8();nxSet(nx,n)}}}


/* ===== v10: one-screen bento Home ===== */
SHEETS.more8='#more8';
function setVars8(){
  const hd=$('header'),tb=$('.tabs'),top=hd?hd.getBoundingClientRect().bottom+scrollY:120;
  const H=Math.max(300,Math.round(innerHeight-top-(tb?tb.offsetHeight:80)-16));
  document.documentElement.style.setProperty('--bhh8',H+'px');return H;
}
function smart8(alerts,notes){
  const td=ymd(new Date());
  try{const w=wrCard();if(w){const k=w.match(/data-wrp="([^"]+)"/);return{i:'recap',k:'Wrapped',t:`Your ${mname(prevKey(mkey()))} Wrapped is ready`,s:'Tap to watch',a:`data-wrp="${k?k[1]:''}"`}}}catch(e){}
  const od=tasks.filter(t=>!t.done&&group(t)==='Overdue').length;
  if(od)return{i:'bell',k:'Overdue',t:od+(od===1?' task is':' tasks are')+' overdue',s:'Tap to reschedule',a:'data-hgo="today"'};
  try{
    const bills=(M.subs||[]).map(x=>({n:x.name,a:x.amt,d:subDays(x)})).concat((M.loans||[]).map(l=>{const u=loanDue(l);return u?{n:l.name,a:l.emi,d:loanDays(u.date)}:null}).filter(Boolean)).filter(x=>x.d<=3).sort((a,b)=>a.d-b.d)[0];
    if(bills)return{i:'repeat',k:'Bill due',t:`${bills.n} · ${inr(bills.a)}`,s:bills.d<0?'Overdue':bills.d===0?'Due today':bills.d===1?'Due tomorrow':'Due in '+bills.d+' days',a:'data-hgo="money"'};
  }catch(e){}
  try{if(new Date().getHours()>=18&&M.months[mkey()]&&M.months[mkey()].income>0&&!M.tx.some(t=>t.kind!=='inc'&&t.date===td))return{i:'spend',k:'Spending',t:'Nothing logged today',s:'Tap to add an expense',a:'data-hq="exp"'}}catch(e){}
  try{if(bkCard())return{i:'save',k:'Backup',t:'Back up your data',s:S.lastBackup?'Last backup '+agoTxt(S.lastBackup):'You have never backed up',a:'data-hgo="settings"'}}catch(e){}
  const pn=notes&&notes.querySelector('[data-hnote]');
  if(pn)return{i:'note',k:'Pinned note',t:(pn.innerText||'').trim().split('\n')[0].slice(0,60)||'Pinned note',s:'Tap to open',a:`data-hnote="${pn.dataset.hnote}"`};
  return{i:'timer',k:'All clear',t:'Start a focus session',s:'Make the next hour count',a:'data-hx="ft"'};
}
function home8(){
  const el=$('#home');if(!el)return;const hh=el.querySelector('.hh');if(!hh||el.querySelector('.bh'))return;
  const H=setVars8(),adv=!isSimple();
  const wrap=el.querySelector('.hwrap'),cz=el.querySelector('.hcz-b');
  const alerts=[...el.children].filter(c=>c.classList.contains('odc'));
  const notes=wrap&&wrap.querySelector(':scope>.hw[data-w="notes"]');
  const rest=wrap?[...wrap.querySelectorAll(':scope>.hw')].filter(w=>w!==notes&&!w.hidden):[];
  rest.forEach(w=>{const k=w.dataset.w;if(k!=='focus'&&k!=='soon')w.dataset.adv='1';w.querySelectorAll('[data-hq="task"],[data-hq="exp"]').forEach(b=>b.remove())});
  const keep=rest.filter(w=>adv||!w.dataset.adv);
  const td=ymd(new Date()),st=stats(),done=loadLog().filter(x=>x.d===td).length,left=tasks.filter(t=>!t.done&&['Overdue','Today'].includes(group(t))).length,tot=done+left,pr=tot?done/tot:0;
  /* money tile */
  let tm=`<button class="t8 tm" data-hgo="money"><small>${ic('wallet')}Money</small><b>–</b><span>Set a budget</span></button>`;
  try{const c=mCalc(mkey());if(c.income>0){
    const d0=new Date();d0.setHours(0,0,0,0);const ms=S.monthStart||1,end=new Date(d0.getFullYear(),d0.getMonth()+(d0.getDate()>=ms?1:0),ms),dl=Math.max(1,Math.round((end-d0)/864e5)),pd=c.remaining>0?Math.floor(c.remaining/dl):0;
    const v=[...Array(7)].map((_,i)=>{const k=ymd(addDays(new Date(),i-6));return M.tx.filter(t=>t.kind!=='inc'&&t.date===k).reduce((s,t)=>s+(+t.amt||0),0)}),mx=Math.max(...v);
    const pts=v.map((x,i)=>`${(i*100/6).toFixed(1)},${(mx?25-x/mx*22:25).toFixed(1)}`).join(' ');
    tm=`<button class="t8 tm" data-hgo="money"><small>${ic('wallet')}Spend today</small><b>${inr(pd)}</b><span>${inr(Math.max(0,c.remaining))} left this month</span><svg class="spk" viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true"><polyline pathLength="1" points="${pts}"/></svg></button>`}}catch(e){}
  /* streak tile */
  const ts=`<button class="t8 ts" data-hgo="progress"><div class="rg"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20" class="rb"/><circle cx="24" cy="24" r="20" class="rf" style="stroke-dasharray:${(pr*125.66).toFixed(1)} 125.66"/></svg>${ic('flame')}</div><div><b>${st.streak}</b><span>day streak</span><span>${tot?done+' of '+tot+' today':'No tasks today'}</span></div></button>`;
  /* week pulse tile */
  const mxw=Math.max(1,...st.w.map(x=>x.c));
  const wp=st.w.map((x,i)=>{const f=x.c/mxw,dd=Math.round(6+f*14),L='SMTWTFS'[new Date(x.k+'T00:00:00').getDay()];return `<i class="${i===6?'td':''}" title="${x.c} done"><u style="--d:${dd}px;--a:${x.c?Math.round(35+f*65):0}%"></u><em>${L}</em></i>`}).join('');
  const tw=`<button class="t8 tw" data-hgo="progress"><small>${ic('chart')}This week</small><div class="wp">${wp}</div><span>${st.week} done</span></button>`;
  const sm=smart8(alerts,notes),tsm=`<button class="t8 tsm" ${sm.a}><small>${ic(sm.i)}${esc(sm.k)}</small><b>${esc(sm.t)}</b><span>${esc(sm.s)}</span></button>`;
  const cap=`<button class="c8" data-c8="1"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg><span>Type anything, like “chai 20”</span></button>`;
  const qa=[['data-hq="task"','check','Task'],['data-hq="exp"','spend','Expense'],['data-qa8="note"','note','Note'],['data-hx="ft"','timer','Focus']];
  const qah=`<div class="qa8">${qa.map(x=>`<button ${x[0]}><i>${ic(x[1])}</i>${x[2]}</button>`).join('')}</div>`;
  /* does it all fit? if not, the least important rows move into More */
  const R={g:104,n:118,t1:112,t2:96,c:52,q:80,m:48},G=16;
  let rows=['g','n','t1','t2','c','q','m'],need=rows.reduce((s,k)=>s+R[k],0)+G*(rows.length-1);const dropped=[];
  for(const k of['q','c','t2']){if(need<=H)break;need-=R[k]+G;dropped.push(k);rows=rows.filter(x=>x!==k)}
  const html={t2:`<div class="r2">${tw}${tsm}</div>`,c:cap,q:qah};
  const g=hh.querySelector('p');if(g){const t=(g.textContent||'').split(' · ')[0];g.textContent=t}
  const g2=hh.querySelector('h2');if(g2)g2.textContent=g2.textContent.replace(/\s*👋/,'');
  el.innerHTML='';
  const bh=document.createElement('div');bh.className='bh';bh.appendChild(hh);
  bh.insertAdjacentHTML('beforeend',`<div class="nxh">${nxHTML(nextInfo8())}</div><div class="r2">${tm}${ts}</div>`+rows.filter(k=>html[k]).map(k=>html[k]).join('')+`<button class="mb8" data-m8open="1"><span>More</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg></button>`);
  el.appendChild(bh);nxCanvas(el);
  const tmp=document.createElement('div');
  dropped.slice().reverse().forEach(k=>tmp.insertAdjacentHTML('beforeend',html[k]));
  window.__m8items=[...tmp.children];
  if(notes)window.__m8items.push(notes);
  keep.forEach(w=>window.__m8items.push(w));
  if(adv&&cz)window.__m8items.push(cz);
}

/* the More sheet lives inside Home so every Home button keeps working */

addEventListener('click',e=>{
  const o=e.target.closest&&e.target.closest('[data-m8open]');if(o){e.stopPropagation();buzz(6);openHub();return}
  const c=e.target.closest&&e.target.closest('[data-c8]');if(c){e.stopPropagation();buzz(6);openAdd8();return}
  const t=e.target.closest&&e.target.closest('#more8 [data-hgo],#more8 [data-hq],#more8 [data-hx],#more8 [data-hnote],#more8 [data-qa8],#more8 [data-wrp]');
  if(t&&!t.__re){e.stopPropagation();e.preventDefault();closeAll();setTimeout(()=>{t.__re=1;t.click();t.__re=0},340)}
},true);
let __rz8;addEventListener('resize',()=>{clearTimeout(__rz8);__rz8=setTimeout(()=>{if(tab==='home'){const el=$('#home');if(el){setVars8();dver++;renderHome()}}},250)});
new MutationObserver(()=>{if(tab==='home'){setVars8()}}).observe(document.body,{attributes:true,attributeFilter:['data-tab']});


/* ===== v11: alive and physical (ripple, pull, peek, haptics, focus scene, orbit, corkboard, wallet) ===== */
/* ---- haptic language ---- */
const HP8={task:[10],tick:[6],money:[10,70,10],del:[28],peek:[14],all:[10,40,10,40,22]};
function hap8(k){
  if(!S.haptics)return;
  try{const H=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.Haptics,p=HP8[k]||[8];
    if(H&&H.impact){const st=k==='del'?'HEAVY':k==='peek'?'MEDIUM':'LIGHT';let at=0;p.forEach((v,i)=>{if(i%2===0)setTimeout(()=>H.impact({style:st}),at);at+=v});return}
    navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive)&&navigator.vibrate(p)}catch(e){}
}
{const _bz=buzz;buzz=function(){if(H8.mute)return;return _bz.apply(this,arguments)}}
let __ntx=M.tx.length;function chkTx8(){try{if(M.tx.length>__ntx)hap8('money');__ntx=M.tx.length}catch(e){}}
{const _r=render;render=function(){const r=_r.apply(this,arguments);chkTx8();return r}}
{const _rt=removeTask;removeTask=function(t,row){H8.mute=1;try{_rt.apply(this,arguments)}finally{H8.mute=0}hap8('del')}}

/* ---- 1. complete a task: a ripple flies to the ring ---- */
function rtarget8(){const r=$('#tring');if(r&&!r.hidden&&r.offsetParent!==null)return r;const g=$('#home .t8.ts .rg');if(g&&g.offsetParent!==null)return g;return $('.tabs [data-tab=home] svg')}
function ripple8(from,to){
  if(NOANIM()||!from)return;const a=from.getBoundingClientRect();if(!a.width)return;
  const sx=a.left+a.width/2,sy=a.top+a.height/2,r=document.createElement('i');r.className='rp8';r.style.cssText=`left:${sx-14}px;top:${sy-14}px`;document.body.appendChild(r);
  r.animate([{transform:'scale(.6)',opacity:.9},{transform:'scale(2.4)',opacity:0}],{duration:520,easing:'ease-out'}).onfinish=()=>r.remove();
  const b=to&&to.getBoundingClientRect();if(!b||!b.width)return;
  const d=document.createElement('i');d.className='rp8d';d.style.cssText=`left:${sx-5}px;top:${sy-5}px`;document.body.appendChild(d);
  const dx=b.left+b.width/2-sx,dy=b.top+b.height/2-sy;
  d.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${dx*.5}px,${dy*.5-30}px) scale(1.2)`,opacity:1,offset:.5},{transform:`translate(${dx}px,${dy}px) scale(.6)`,opacity:.9}],{duration:680,easing:'cubic-bezier(.3,.7,.3,1)'}).onfinish=()=>{d.remove();try{to.animate([{transform:'scale(1)'},{transform:'scale(1.22)'},{transform:'scale(1)'}],{duration:420,easing:'cubic-bezier(.3,1.4,.5,1)'})}catch(e){}};
}
{const _td=toggleDone;toggleDone=function(t,row){const was=t.done,chk=row&&row.querySelector('.chk');H8.mute=1;try{_td.apply(this,arguments)}finally{H8.mute=0}hap8(was?'tick':'task');if(!was)ripple8(chk,rtarget8())}}
addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#home [data-hdone]');if(b)ripple8(b,rtarget8())},true);

/* ---- 2. pull down on Home: the globe spins up ---- */
{let p=null;
 document.addEventListener('touchstart',e=>{if(tab!=='home'||stack.length||e.touches.length!==1||!$('.bh'))return;p={y:e.touches[0].clientY,x:e.touches[0].clientX,dy:0,on:false}},{passive:true});
 document.addEventListener('touchmove',e=>{if(!p)return;const t=e.touches[0],dy=t.clientY-p.y,dx=t.clientX-p.x;
   if(!p.on){if(Math.abs(dx)>Math.abs(dy)||dy<8){if(Math.abs(dx)>14||dy<-8)p=null;return}p.on=true}
   p.dy=dy;const bh=$('.bh');if(!bh){p=null;return}
   const off=64*(1-Math.exp(-dy/130));bh.style.transition='none';bh.style.transform=`translateY(${off.toFixed(1)}px)`;H8.boost=Math.min(7,dy/38);
   if(e.cancelable)e.preventDefault()},{passive:false});
 const end=()=>{if(!p)return;const q=p;p=null;const bh=$('.bh');if(!q.on||!bh)return;
   bh.style.transition='transform .6s cubic-bezier(.2,1.5,.4,1)';bh.style.transform='';setTimeout(()=>{bh.style.transition=''},650);
   if(q.dy>90){H8.boost=9;hap8('peek');dver++;try{renderHome()}catch(e){}}};
 document.addEventListener('touchend',end);document.addEventListener('touchcancel',end);
}

/* ---- 3. long-press peek on tasks and Home tiles ---- */
const PK={open:false,t:0,x:0,y:0,el:null,tm:0};
function pkActions(el){
  const row=el.closest('.trow[data-id]')||el.closest('#home [data-hid]');
  if(row){const id=row.dataset.id||row.dataset.hid,t=tasks.find(x=>String(x.id)===String(id));if(!t)return null;
    return{el:row,acts:[
      t.done?null:{l:'Mark done',i:'check',f:()=>{pushUndo('Task completed');logDone(t);t.done=true;Store.save(tasks);hap8('task');dver++;render();try{dayDone()}catch(e){}}},
      {l:'Tomorrow',i:'cal',f:()=>{pushUndo('Task moved');t.date=ymd(addDays(new Date(),1));t.any=false;Store.save(tasks);dver++;render()}},
      {l:'Pick a date',i:'cal',f:()=>{CL8.mv=t.id;CL8.open=true;selDay=t.date||ymd(new Date());const d=new Date(selDay+'T00:00:00');CL8.y=d.getFullYear();CL8.m=d.getMonth();if(tab!=='today')setTab('today');dver++;render();window.scrollTo(0,0)}},
      {l:'Open',i:'list',f:()=>{curId=t.id;openSheet('details')}},
      {l:'Delete',i:'trash',del:1,f:()=>{pushUndo('Task deleted');tasks=tasks.filter(x=>x.id!==t.id);Store.save(tasks);hap8('del');dver++;render()}}].filter(Boolean)}}
  const tl=el.closest('#home .t8');
  if(tl){const go=n=>()=>setTab(n);
    if(tl.classList.contains('tm'))return{el:tl,acts:[{l:'Add expense',i:'spend',f:()=>openExp('')},{l:'Open Money',i:'wallet',f:go('money')}]};
    if(tl.classList.contains('ts')||tl.classList.contains('tw'))return{el:tl,acts:[{l:'Open Progress',i:'chart',f:go('progress')},{l:'Focus timer',i:'timer',f:()=>openTimer()}]};
    return{el:tl,acts:[{l:'Open',i:'check',f:()=>{tl.__re=1;tl.click();tl.__re=0}}]}}
  return null;
}
function peek8(el){
  const info=pkActions(el);if(!info)return false;
  let o=$('#pk8');if(!o){o=document.createElement('div');o.id='pk8';document.body.appendChild(o)}
  const r=info.el.getBoundingClientRect(),W=innerWidth,Hh=innerHeight;
  const clone=info.el.cloneNode(true);clone.removeAttribute('id');
  o.innerHTML='<div class="pk-s"></div><div class="pk-c"></div><div class="pk-m"></div>';
  const c=o.querySelector('.pk-c');c.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;c.appendChild(clone);
  const m=o.querySelector('.pk-m');m.innerHTML=info.acts.map((a,i)=>`<button data-pk="${i}" class="${a.del?'del':''}"><span>${a.l}</span>${ic(a.i)}</button>`).join('');
  o.hidden=false;
  const mh=m.offsetHeight||info.acts.length*48,below=r.bottom+14+mh<Hh-90;
  m.style.left=Math.max(16,Math.min(r.left,W-m.offsetWidth-16))+'px';m.style.top=(below?r.bottom+14:Math.max(16,r.top-14-mh))+'px';
  m.style.transformOrigin=below?'top left':'bottom left';
  PK.acts=info.acts;PK.open=true;hap8('peek');history.pushState({tab,stack:stack.slice(),pk:1},'');
  window.__pkt=Date.now()+700;return true;
}
function hidePk(){const o=$('#pk8');if(o){o.hidden=true;o.innerHTML=''}PK.open=false}
function closePk(){if(PK.open)history.back();else hidePk()}
addEventListener('popstate',()=>{if(PK.open&&!(history.state&&history.state.pk))hidePk()});
document.addEventListener('click',e=>{
  if(!PK.open)return;e.stopPropagation();e.preventDefault();
  const b=e.target.closest('[data-pk]');
  if(b){const a=PK.acts[+b.dataset.pk];closePk();setTimeout(()=>{try{a&&a.f()}catch(err){console.error(err)}},120)}
  else if(Date.now()>(window.__pkt||0))closePk();
},true);
/* the old task long-press menu is replaced by the peek */
{const _l=showLPM;showLPM=function(row){if(!peek8(row))return _l.apply(this,arguments)}}
/* Home tiles and focus items: press and hold */
{let t0=0,s=null;
 document.addEventListener('pointerdown',e=>{
   if(tab!=='home'||PK.open||(e.pointerType==='mouse'&&e.button))return;
   const el=e.target.closest&&e.target.closest('#home .t8,#home [data-hid]');if(!el||el.closest('#pk8'))return;
   s={el,x:e.clientX,y:e.clientY};clearTimeout(t0);t0=setTimeout(()=>{if(s){const x=s.el;s=null;if(peek8(x))window.__lpk=Date.now()+900}},430)},true);
 const stop=()=>{clearTimeout(t0);s=null};
 document.addEventListener('pointermove',e=>{if(s&&(Math.abs(e.clientX-s.x)>8||Math.abs(e.clientY-s.y)>8))stop()},true);
 document.addEventListener('pointerup',stop,true);document.addEventListener('pointercancel',stop,true);
 addEventListener('click',e=>{if(Date.now()<(window.__lpk||0)&&!e.target.closest('#pk8')){e.stopPropagation();e.preventDefault()}},true);
}

/* ---- 6. focus timer as a full-screen scene ---- */
H8F.orb=function(x,s,t,col){
  const sh=$('#ft'),run=!!(sh&&sh.classList.contains('run')),cx=s/2,cy=s/2,br=.5+.5*Math.sin(t*(run?1.1:.7)),R=s*.27*(.94+.06*br);
  let g=x.createRadialGradient(cx,cy,R*.1,cx,cy,R*2.2);g.addColorStop(0,'rgba(120,170,255,.55)');g.addColorStop(.45,'rgba(90,80,255,.18)');g.addColorStop(1,'rgba(0,0,0,0)');
  x.fillStyle=g;x.fillRect(0,0,s,s);
  g=x.createRadialGradient(cx-R*.3,cy-R*.35,R*.08,cx,cy,R);g.addColorStop(0,'#d8e6ff');g.addColorStop(.5,'#5b8cff');g.addColorStop(1,'#3a2bd6');
  x.globalAlpha=.95;x.fillStyle=g;x.beginPath();x.arc(cx,cy,R,0,6.283);x.fill();
  x.strokeStyle='#fff';x.fillStyle='#fff';x.lineWidth=1;
  for(let k=0;k<3;k++){const rot=k*1.05+t*(run?.35:.12),rx=R*(1.4+k*.27),ry=rx*.34;x.save();x.translate(cx,cy);x.rotate(rot);x.globalAlpha=.16;x.beginPath();x.ellipse(0,0,rx,ry,0,0,6.283);x.stroke();
    const n=5+k*2;for(let j=0;j<n;j++){const a=j/n*6.283+t*(run?.9:.35)*(1-k*.2);x.globalAlpha=.3+.55*((Math.sin(a)+1)/2);x.beginPath();x.arc(Math.cos(a)*rx,Math.sin(a)*ry,1.3+k*.3,0,6.283);x.fill()}x.restore()}
};
{const sh=$('#ft');
 if(sh){
  sh.insertAdjacentHTML('afterbegin','<button id="ft-x" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>');
  $('#ft-x').addEventListener('click',()=>closeAll());
  const upd=()=>{const go=$('#ft-go');sh.classList.toggle('run',!!(go&&go.textContent==='Pause'));
    const f=sh.querySelector('.ftr');if(f&&!f.querySelector('.h8c'))f.prepend(h8canvas('orb',240,{light:1,gate:'#ft.show'}))};
  new MutationObserver(upd).observe(sh,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['class']});
  upd();
 }}

/* ---- 7. money orbit: your folders as planets ---- */
H8F.orbit=function(x,w,t,col,h){
  const now=Date.now();if(now-H8.ot>2000){H8.ot=now;try{H8.orb=mCalc(mSel).bs.filter(b=>b.al>0||b.sp>0).sort((a,b)=>b.al-a.al).slice(0,8)}catch(e){H8.orb=[]}}
  const cx=w/2,cy=h/2,B=H8.orb,n=B.length;H8.oh=[];
  let g=x.createRadialGradient(cx,cy,2,cx,cy,64);g.addColorStop(0,col);g.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=.14;x.fillStyle=g;x.beginPath();x.arc(cx,cy,64,0,6.283);x.fill();
  x.lineWidth=1;x.font='600 10px -apple-system,system-ui,sans-serif';x.textAlign='center';
  B.forEach((b,i)=>{
    const rx=62+i*((w/2-34-62)/Math.max(1,n-1)),ry=Math.min(rx*.62,h/2-24);
    x.globalAlpha=.16;x.strokeStyle=col;x.beginPath();x.ellipse(cx,cy,rx,ry,0,0,6.283);x.stroke();
    const th=t*(.34/(1+i*.28))+i*2.4,px=cx+Math.cos(th)*rx,py=cy+Math.sin(th)*ry,fr=Math.sin(th)>0;
    const left=b.al>0?Math.max(0,b.rem)/b.al:0,p=b.al>0?b.sp/b.al:(b.sp>0?2:0),r=(7+12*Math.min(1,left))*(fr?1.1:.9),c=p>1?'#ff453a':p>=.8?'#ff9f0a':(b.bk.color||col);
    x.fillStyle=c;x.globalAlpha=.22;x.beginPath();x.arc(px,py,r+4,0,6.283);x.fill();
    x.globalAlpha=fr?1:.6;x.beginPath();x.arc(px,py,r,0,6.283);x.fill();
    x.globalAlpha=fr?.9:.5;x.fillStyle=H8.col.sub;x.fillText(String(b.bk.name).slice(0,10),px,py+r+12);
    H8.oh.push({x:px,y:py,r:r+12,id:b.bk.id});
  });
};
function orb8(){
  const el=$('#money');if(!el||el.querySelector('.orb8'))return;const sf=el.querySelector('.safe');if(!sf)return;
  let c;try{c=mCalc(mSel)}catch(e){return}if(!c.bs.filter(b=>b.al>0||b.sp>0).length)return;
  const w=Math.min(innerWidth-32,420),card=document.createElement('div');card.className='orb8';card.dataset.mp='o';
  card.innerHTML=`<div class="orbc"><small>Left this month</small><b>${inr(Math.max(0,c.remaining))}</b></div>`;
  card.prepend(h8canvas('orbit',w,{h:220}));sf.after(card);
}
{const _m=renderMoney;renderMoney=function(){const r=_m.apply(this,arguments);chkTx8();try{orb8()}catch(e){console.error(e)}return r}}
$('#money').addEventListener('click',e=>{
  const c=e.target.closest&&e.target.closest('.orb8 canvas');if(!c)return;e.stopPropagation();
  const r=c.getBoundingClientRect(),px=(e.clientX-r.left)*(c.dataset.s/r.width),py=(e.clientY-r.top)*((+c.dataset.h||c.dataset.s)/r.height);
  const hit=H8.oh.map(o=>({o,d:Math.hypot(o.x-px,o.y-py)})).filter(z=>z.d<=z.o.r+8).sort((a,b)=>a.d-b.d)[0];
  if(hit){bSel=hit.o.id;buzz(8);openSheet('mb')}
},true);

/* ---- 8. notes as a corkboard ---- */
NS.cork=localStorage.getItem('tf_ncork')==='1';
const ckHash=id=>{let h=0;for(const c of String(id))h=(h*31+c.charCodeAt(0))%9973;return h};
function corkHTML(_ng){
  const L=nList();if(!L.length)return _ng();
  const items=L.map((n,i)=>{const h=ckHash(n.id);return{n,cx:n.cx!=null?n.cx:(i%2)*50+2+(h%5),cy:n.cy!=null?n.cy:Math.floor(i/2)*190+(h%24)+6,rot:n.cr!=null?n.cr:(h%11)-5}});
  const H=Math.max(innerHeight*.6,Math.max(...items.map(x=>x.cy))+240);
  return `<div class="cork" style="height:${Math.round(H)}px">${items.map(x=>`<div class="cw" data-cid="${x.n.id}" style="left:${x.cx}%;top:${x.cy}px;--r:${x.rot}deg">${nCard(x.n)}</div>`).join('')}</div>`;
}
{const _ng=nGrid;nGrid=function(){return NS.cork&&NS.v!=='trash'?corkHTML(_ng):_ng()}}
{const _nd=nDraw;nDraw=function(){_nd.apply(this,arguments);try{const h=$('#notes .nk-h');if(h&&!h.querySelector('.nk-cb'))h.insertAdjacentHTML('beforeend',`<button class="nk-vw nk-cb${NS.cork?' on':''}" data-ncork="1" aria-label="Corkboard"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="9" cy="9" r="1" fill="currentColor"/><path d="M8 15l3-3 2 2 3-3"/></svg></button>`)}catch(e){}}}
$('#notes').addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ncork]');if(!b)return;e.stopPropagation();
  NS.cork=!NS.cork;localStorage.setItem('tf_ncork',NS.cork?'1':'0');b.classList.toggle('on',NS.cork);buzz(8);const g=$('#nk-grid');if(g)g.innerHTML=nGrid()},true);
{let CK=null,hold=0;
 const begin=(w,x,y,touch)=>{const b=w.parentElement.getBoundingClientRect(),r=w.getBoundingClientRect();CK={w,x,y,l:r.left-b.left,t:r.top-b.top,bw:b.width,id:w.dataset.cid,on:false,touch,nl:r.left-b.left,nt:r.top-b.top}};
 const lift=()=>{if(!CK||CK.on)return;CK.on=true;CK.w.classList.add('drag');hap8('peek')};
 const mv=(x,y)=>{if(!CK||!CK.on)return false;const ww=CK.w.offsetWidth,hh=CK.w.offsetHeight;
   const l=Math.max(0,Math.min(CK.bw-ww,CK.l+x-CK.x)),t=Math.max(0,CK.t+y-CK.y);CK.nl=l;CK.nt=t;CK.w.style.left=l+'px';CK.w.style.top=t+'px';
   const bd=CK.w.parentElement;if(t+hh+30>parseFloat(bd.style.height))bd.style.height=Math.round(t+hh+50)+'px';return true};
 const fin=()=>{clearTimeout(hold);if(!CK)return;const c=CK;CK=null;c.w.classList.remove('drag');
   if(c.on){window.__lpt=Date.now()+450;const n=M.notes.find(x=>x.id===c.id);if(n){n.cx=+(c.nl/c.bw*100).toFixed(2);n.cy=Math.round(c.nt);saveM()}}};
 const N=$('#notes');
 N.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;const w=e.target.closest('.cw');if(!w||e.target.closest('[data-ni]'))return;begin(w,e.clientX,e.clientY,false);setTimeout(()=>{if(CK&&!CK.on)lift()},0)});
 N.addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;if(CK&&mv(e.clientX,e.clientY))e.preventDefault()});
 N.addEventListener('pointerup',e=>{if(e.pointerType!=='touch')fin()});N.addEventListener('pointercancel',e=>{if(e.pointerType!=='touch')fin()});
 /* on a phone: press and hold a note to lift it, then drag. A quick swipe still scrolls. */
 N.addEventListener('touchstart',e=>{const w=e.target.closest&&e.target.closest('.cw');if(!w||e.touches.length!==1||e.target.closest('[data-ni]'))return;const t=e.touches[0];begin(w,t.clientX,t.clientY,true);hold=setTimeout(lift,260)},{passive:true});
 N.addEventListener('touchmove',e=>{if(!CK||!CK.touch)return;const t=e.touches[0];
   if(!CK.on){if(Math.hypot(t.clientX-CK.x,t.clientY-CK.y)>8){clearTimeout(hold);CK=null}return}
   mv(t.clientX,t.clientY);if(e.cancelable)e.preventDefault()},{passive:false});
 N.addEventListener('touchend',fin);N.addEventListener('touchcancel',fin);
}

/* ---- 9. wallet: cards lift, open with a flip, and tilt in your hand ---- */
addEventListener('click',e=>{
  const c=e.target.closest&&e.target.closest('.wlc[data-wid]');if(!c||c.__re)return;
  e.stopPropagation();e.preventDefault();c.classList.add('lift');buzz(8);
  setTimeout(()=>{c.__re=1;c.click();c.__re=0;setTimeout(()=>c.classList.remove('lift'),400)},NOANIM()?0:210)},true);
{const _wv=wlView;wlView=function(){_wv.apply(this,arguments);try{const f=$('#wlf .wlf-in');if(f&&!NOANIM())f.animate([{transform:'perspective(900px) rotateX(55deg) translateY(80px) scale(.8)',opacity:0},{transform:'none',opacity:1}],{duration:600,easing:'cubic-bezier(.2,1.1,.3,1)'})}catch(e){}}}
{const o=$('#wlo');
 const tilt=e=>{const f=e.target.closest&&e.target.closest('.wlf');if(!f||NOANIM())return;const r=f.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
   f.classList.add('tilt');f.style.transform=`perspective(1100px) rotateX(${(-y*14).toFixed(1)}deg) rotateY(${(x*18).toFixed(1)}deg)`};
 const flat=()=>{const f=o.querySelector('.wlf');if(f){f.classList.remove('tilt');f.style.transform=''}};
 o.addEventListener('pointermove',tilt);o.addEventListener('pointerup',flat);o.addEventListener('pointerleave',flat);o.addEventListener('pointercancel',flat);
}


/* ---- v12: wallet saves that survive a camera trip and tight storage ---- */
function wlShrink(u,max,q){return new Promise(res=>{if(!u||u.slice(0,10)!=='data:image'){res(u);return}const i=new Image();i.onload=()=>{try{const k=Math.min(1,max/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=Math.round(i.width*k);c.height=Math.round(i.height*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',q))}catch(e){res(u)}};i.onerror=()=>res(u);i.src=u})}
{const _wp=wlPut;wlPut=async function(c){
  try{return await _wp(c)}catch(e1){
    try{WDB.db&&WDB.db.close()}catch(_){}WDB.db=null;
    try{return await _wp(c)}catch(e2){
      const small={...c,front:await wlShrink(c.front,720,.6),back:await wlShrink(c.back,720,.6)};
      try{return await _wp(small)}catch(e3){throw e3||e2||e1}
    }
  }
}}
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}


