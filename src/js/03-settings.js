/* ===== progress and settings ===== */
function heatHTML(){
  const cnt={};loadLog().forEach(x=>cnt[x.d]=(cnt[x.d]||0)+1);
  const W=17,start=addDays(mondayOf(new Date()),-(W-1)*7),td=ymd(new Date());let cells='',tot=0;
  for(let w=0;w<W;w++)for(let d=0;d<7;d++){const k=ymd(addDays(start,w*7+d)),c=cnt[k]||0;if(k<=td)tot+=c;
    cells+=`<i class="h${k>td?'f':c===0?'0':c===1?'1':c===2?'2':c<=4?'3':'4'}"></i>`}
  return `<div class="group" style="padding:14px"><div class="heat">${cells}</div><div class="hleg"><span>${tot} tasks in 17 weeks</span><span>Less <i class="h0"></i><i class="h1"></i><i class="h2"></i><i class="h3"></i><i class="h4"></i> More</span></div></div>`;
}
function renderProgress(){
  const t=stats(),mx=Math.max(1,...t.w.map(x=>x.c)),ws=weekStats(mondayOf(new Date())),td=ymd(new Date());
  const open=tasks.filter(x=>!x.done).length,over=tasks.filter(x=>!x.done&&!x.repeat&&x.date&&!x.any&&x.date<td).length;
  const cnts=tasks.filter(x=>x.cnt&&!x.done),goals=M.goals||[];
  const tile=(ic,v,l,c)=>`<div class="pst"><span>${ic}</span><b${c?` style="color:${c}"`:''}>${v}</b><small>${l}</small></div>`;
  const gc=cnts.map(x=>{const i=cntInfo(x);return `<div class="pgl"><div class="pgt"><b>${esc(x.title)}</b><span>${x.cnt.done}/${x.cnt.target}</span></div><div class="pgb"><i style="width:${i.pct}%"></i></div><small>${i.left} left${i.pace?' · '+i.pace:''}</small></div>`}).join('')
    +goals.map(g=>`<div class="pgl"><div class="pgt"><b>🎯 ${esc(g.name)}</b><span>${goalPct(g)}%</span></div><div class="pgb g"><i style="width:${goalPct(g)}%"></i></div><small>${inr(g.saved||0)} of ${inr(g.target)}</small></div>`).join('');
  $('#progress').innerHTML=`<div class="hh ph"><div class="hht"><div style="min-width:0"><small>Keep it going</small><h2>🔥 ${t.streak} day streak</h2><p>${ws.done} done this week · ${ws.ok==null?'no on-time data yet':ws.ok+'% on time'}</p></div><div class="hring" style="--p:${ws.ok||0}"><b>${ws.ok==null?'–':ws.ok+'%'}</b><small>on time</small></div></div></div>
  <button class="revc" id="rv-open"><div><small>Weekly review</small><b>${ws.done} done this week</b><span>${ws.ok==null?'Complete tasks to see your stats':ws.ok+'% on time'}</span></div><em>›</em></button>
  <button class="revc wrc" id="wr-open"><div><small>Wrapped</small><b>${wrKeys().length?wrKeys().length+(wrKeys().length===1?' month':' months')+' to relive':'Your first Wrapped is coming'}</b><span>${wrKeys().length?'Latest: '+wrName(wrKeys()[0]):'Ready after your first full month'}</span></div><em>›</em></button>
  <div class="pgrid">${tile('✅',t.week,'Done, 7 days')}${tile('⏱',t.ok,'On time')}${tile('📌',open,'Open tasks')}${tile('⚠️',over,'Overdue',over?'var(--red)':'')}</div>
  <div class="pc"><div class="pch"><b>Last 7 days</b><span>${t.week} done</span></div><div class="pbars">${t.w.map(x=>`<div class="${x.k===td?'td':''}"><b>${x.c||''}</b><i style="height:0" data-h="${Math.round(x.c/mx*100)}"></i><em>${new Date(x.k+'T00:00:00').toLocaleDateString('en-IN',{weekday:'narrow'})}</em></div>`).join('')}</div></div>
  <div class="pc"><div class="pch"><b>Goals and counters</b><span>${cnts.length+goals.length||''}</span></div>${gc||'<div class="sm" style="padding:6px 2px">Add a counter to a task or create a savings goal and its progress shows here.</div>'}</div>
  <div class="pc"><div class="pch"><b>Last 17 weeks</b><span>consistency</span></div>${heatHTML()}</div>`;
  requestAnimationFrame(()=>requestAnimationFrame(()=>document.querySelectorAll('#progress .pbars i').forEach(i=>i.style.height=Math.max(4,i.dataset.h)+'%')));
}
$('#progress').addEventListener('click',e=>{if(e.target.closest('#rv-open')){revOff=0;openSheet('rev')}});
const packRow=()=>`<div class="srow col"><span>Color theme</span><div class="packs">${Object.keys(PACKS).map(k=>{const p=PACKS[k];return `<button data-k="pack" data-v="${k}" class="pk${S.pack===k?' on':''}" aria-label="${p.n}"><i style="background:${p.bg||'linear-gradient(135deg,#f2f2f7 50%,#000 50%)'}"><b style="background:${p.cd||'#8e8e93'}"></b></i><small>${p.n}</small></button>`}).join('')}</div><small class="sm">Changes colors without changing your layout.</small></div>`;
const SWATCH=['#6f4cff','#007aff','#af52de','#34c759','#ff9500','#ff2d92','#30b0c7'];
const BUILD='__BUILD__';
function settingsTop(){
  const nm=S.name||'You',th=S.theme||'auto',tile=(a,ic,l,on)=>`<button class="qt${on?' on':''}" data-qt="${a}"><span>${ic}</span><b>${l}</b></button>`;
  return `<button class="prof" data-pf="1">${avHTML('pav')}<div class="pin"><b>${esc(nm)}</b><span>${esc(pfLine())}</span><div class="pcb"><i style="width:${pfPct()}%"></i></div><span>${pfPct()}% complete</span></div><em class="chev">›</em></button>
  <div class="qts">${tile('theme','🌓',th==='auto'?'Auto':th==='dark'?'Dark':'Light',th!=='auto')}${tile('anim','✨','Motion',S.anim!==false)}${tile('haptics','📳','Haptics',S.haptics!==false)}${tile('backup','💾','Back up',false)}</div>
  <input class="tin sq" id="s-q" placeholder="Search settings" autocomplete="off">`;
}
document.addEventListener('input',e=>{
  if(!e.target||e.target.id!=='s-q')return;const q=e.target.value.trim().toLowerCase();
  document.querySelectorAll('#settings .sgrp').forEach(g=>{const t=g.querySelector('.sgh').dataset.sgt,m=!q||g.textContent.toLowerCase().includes(q);g.hidden=!m;g.classList.toggle('open',q?m:!!(S.sgo&&S.sgo[t]))});
});
function renderSettings(){
  const sw=(a,l,on)=>`<div class="srow"><span>${l}</span><label class="sw"><input type="checkbox" ${a} ${on?'checked':''}><i></i></label></div>`;
  const seg=(k,l,o,multi)=>`<div class="srow col"><span>${l}</span><div class="seg${multi?' multi':''}">${o.map(x=>`<button data-k="${k}" data-v="${x[0]}" class="${(multi?S[k].includes(x[0]):S[k]==x[0])?'on':''}">${x[1]}</button>`).join('')}</div></div>`;
  const btn=(a,l,c)=>`<button class="srow btn${c?' '+c:''}" data-act="${a}"><span>${l}</span></button>`;
  const SGI={Appearance:['🎨','#af52de'],Reminders:['🔔','#ff9500'],Tasks:['✅','#34c759'],Money:['💰','#30b0c7'],Security:['🔒','#ff3b30'],'Contest platforms':['🏆','#5856d6'],Data:['💾','#007aff'],Help:['💡','#8e8e93']};
  const grp=(h,x)=>`<div class="sgrp${S.sgo&&S.sgo[h]?' open':''}"><button class="sgh" data-sgt="${h}"><span class="sgic" style="background:${(SGI[h]||['⚙️','#8e8e93'])[1]}">${(SGI[h]||['⚙️'])[0]}</span><span class="sgt">${h}</span><i>›</i></button><div class="sgb"><div class="sgi"><div class="group">${x}</div></div></div></div>`;
  const k=(n,l)=>sw(`data-k="${n}"`,l,S[n]);
  $('#settings').innerHTML=settingsTop()+
    grp('Appearance',k('calm','Calm mode')+packRow()+seg('theme','Theme',[['auto','Auto'],['dark','Dark'],['light','Light']])+
      `<div class="srow col"><span>Smooth mode</span><div class="seg">${[['auto','Auto'],['on','On'],['off','Off']].map(o=>`<button data-k="perf" data-v="${o[0]}" class="${(S.perf||'auto')===o[0]?'on':''}">${o[1]}</button>`).join('')}</div><small class="sm" style="display:block;margin-top:6px">Turns off blur effects so scrolling stays smooth on slower phones. Auto switches it on for them.</small></div>
      <div class="srow col"><span>Accent color</span><div class="dots">${SWATCH.map(c=>`<button data-k="accent" data-v="${c}" style="--c:${c}" class="${S.accent===c&&!S.accentAuto?'on':''}" aria-label="Accent color"></button>`).join('')}<button data-k="accentAuto" data-v="1" class="au${S.accentAuto?' on':''}" aria-label="Auto accent from avatar" title="Auto: follow my avatar color"></button></div>${S.accentAuto&&!(S.pf&&S.pf.av&&S.pf.av.c)?'<span class="sm">Auto uses your avatar color. Pick one in your profile.</span>':''}</div>`+k('todHdr','Time-of-day Home header')+seg('boxStyle','Task box style',[['compact','Compact'],['comfy','Comfortable'],['detail','Detailed']])+seg('addStyle','Add tasks with',[['button','Big + button'],['bar','Input bar']])+k('anim','Animations')+k('haptics','Haptic feedback')+seg('textSize','Text size',[['normal','Normal'],['large','Large'],['xl','Extra large']])+k('leftHand','Left-handed mode')+seg('swipe','Swipe between pages',[['on','On'],['edge','Edges only'],['off','Off']])+k('confirmDel','Ask before deleting'))+
    grp('Reminders',seg('rem','Default reminders for new tasks',OPTS.map(o=>[o[0],SH[o[0]]]),true)+seg('snooze','Snooze length',[[10,'10 min'],[30,'30 min'],[60,'1 hour']])+k('morning','Morning summary')+(S.morning?`<div class="srow"><span>Summary time</span><input class="tin" type="time" data-k="morningTime" value="${S.morningTime}"></div>`:'')+k('weeklyReview','Weekly review (Sunday)')+(S.weeklyReview?`<div class="srow"><span>Review time</span><input class="tin" type="time" data-k="reviewTime" value="${S.reviewTime}"></div>`:'')+btn('notif','Enable notifications'))+
    grp('Tasks',`<div class="srow"><span>Your name</span><input class="tin" id="s-name" placeholder="Optional" value="${esc(S.name)}"></div>`+k('h24','24-hour time')+k('autoPri','Auto high priority when 1 day is left')+seg('ampm','Times like 7:30 with no am/pm',[['contest','PM for contests'],['pm','Always PM'],['am','Always AM']])+k('showDone','Show completed tasks')+seg('noDate','Tasks with no date go to',[['today','Today'],['anytime','Anytime']])+k('tags','Priority, tags and filters'))+
    grp('Money',seg('keepMonths','Keep money data for',[[3,'3 months'],[6,'6 months'],[12,'12 months'],[0,'Forever']])+`<div class="srow"><span>Money data size</span><span class="v">${storageKB()} KB</span></div>`+k('autoCarry','Start each month from what is left')+k('moneyRemind','Daily reminder to log expenses')+(S.moneyRemind?`<div class="srow"><span>Reminder time</span><input class="tin" type="time" data-k="moneyTime" value="${S.moneyTime}"></div>`:'')+seg('monthStart','Budget month starts on day',[[1,'1'],[5,'5'],[10,'10'],[15,'15'],[20,'20'],[25,'25']])+k('hideAmt','Hide amounts')+seg('dailyLimit','Daily spending limit',[[0,'Off'],[100,'₹100'],[200,'₹200'],[300,'₹300'],[500,'₹500']])+k('udharBal','Count udhar in my budget by default'))+
    grp('Security',btn('trust','Security & Trust')+btn('pin',S.pin?'Change or remove the PIN lock':'Set a PIN lock')+btn('privacy','Privacy and data'))+
    grp('Contest platforms',Object.keys(SRC).map(n=>sw(`data-src="${n}"`,SRC[n].n,S.src[n])).join(''))+
    grp('Data',seg('autoBackup','Automatic backup to your phone',[['off','Off'],['daily','Daily'],['weekly','Weekly']])+btn('bk-now','Back up now'+(S.lastBackup?' · last '+agoTxt(S.lastBackup):''))+btn('ota-url','Update link: '+esc(S.otaUrl||'not set'))+btn('ota-check','Check for updates now')+btn('whatsnew',"What's new")+`<div class="srow"><span style="font-size:calc(13px*var(--fs));color:var(--sub)">${FS()?(S.lastBackup?'Last saved '+S.lastBackup+' in Documents/TaskFlow':'Not saved yet')+(S.lastBackupErr?' · '+esc(S.lastBackupErr):''):'Automatic backup works in the Android app. Here, use Download backup.'}</span></div>`+btn('dl','Download backup')+btn('cp','Copy backup to clipboard')+`<label class="srow btn" for="bk-file"><span>Restore from file…</span></label><input id="bk-file" type="file" accept=".json,application/json" hidden>`+btn('clear','Delete all tasks and history','danger'))+
    grp('Help',btn('help','Help, feedback and about')+btn('semail','Support email: '+esc(S.supportEmail||'not set'))+btn('intro','Show the welcome screens again'))+
    '<div id="ucard-slot"></div>'+
    `<p class="sm" style="margin:14px 6px 0">TaskFlow · version ${window.__BV}</p>`;
}
async function act(a,b){
  if(a==='notif')askPerm();
  else if(a==='ota-url'){const v=await tfPrompt('Your GitHub Pages link, for example https://username.github.io/repo/',S.otaUrl||'');if(v!==null){S.otaUrl=v.trim();if(S.otaUrl&&!otaBase()){S.otaUrl='';flash('Only the official TaskFlow link is allowed')}S.otaT=0;saveS();renderSettings();if(S.otaUrl)checkUpdate(true)}}
  else if(a==='ota-check')checkUpdate(true);
  else if(a==='whatsnew'){WN=CHANGES.slice(0,3);openSheet('wn')}
  else if(a==='bk-now'){if(!FS()){act('dl',b);return}askFsPerm().then(()=>autoBackup(true)).then(async ok=>{let how='';if(!ok){ok=await shareBackupFile();how=ok?'Shared ✓':''}b.firstElementChild.textContent=ok?(how||'Saved ✓'):'Could not save: '+(S.lastBackupErr||'unknown error').slice(0,60);setTimeout(renderSettings,ok?1500:6000)})}
  else if(a==='intro'){introI=0;openSheet('intro')}
  else if(a==='privacy')openSheet('pv');else if(a==='help')openSheet('hp');
  else if(a==='semail'){const v=await tfPrompt('Email address that should receive feedback from this app',S.supportEmail||'');if(v!==null){S.supportEmail=v.trim();saveS();renderSettings()}}
  else if(a==='trust')openSheet('st');
  else if(a==='pin')pinFlow();
  else if(a==='dl'){const l=document.createElement('a');l.href=URL.createObjectURL(new Blob([backup()],{type:'application/json'}));l.download='taskflow-backup-'+ymd(new Date())+'.json';l.click()}
  else if(a==='cp'){const sp=b.firstElementChild;navigator.clipboard.writeText(backup()).then(()=>{sp.textContent='Copied ✓';setTimeout(()=>sp.textContent='Copy backup to clipboard',1500)}).catch(()=>tfPrompt('Copy this backup:',backup()))}
  else if(a==='clear'&&await tfConfirm('Delete ALL tasks and history? This cannot be undone.')){tasks=[];Store.save(tasks);saveLog([]);render()}
}
$('#settings').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.qt){const a=b.dataset.qt;if(a==='theme'){const m=(PACKS[S.pack]||{}).mode;if(m){S.theme=m==='dark'?'light':'dark';S.pack='default';dropPackAccent()}else S.theme=S.theme==='auto'?'dark':S.theme==='dark'?'light':'auto'}else if(a==='anim'){S.anim=S.anim===false}else if(a==='haptics'){S.haptics=S.haptics===false}else if(a==='backup'){act('bk-now',b);return}saveS();applyTheme();renderSettings();return}
  if(b.dataset.pf){openResume();return}
  if(b.dataset.sgt){S.sgo=S.sgo||{};S.sgo[b.dataset.sgt]=!S.sgo[b.dataset.sgt];saveS();b.parentElement.classList.toggle('open');return}
  if(b.dataset.act){act(b.dataset.act,b);return}
  const k=b.dataset.k;if(!k)return;let v=b.dataset.v;
  if(k==='rem'){v=+v;S.rem=S.rem.includes(v)?S.rem.filter(x=>x!==v):S.rem.concat(v).sort((x,y)=>y-x)}
  else S[k]=(k==='snooze'||k==='monthStart'||k==='dailyLimit'||k==='keepMonths')?+v:v;if(k==='monthStart')mSel=mkey();
  if(k==='pack'&&PACKS[v]&&PACKS[v].acc){S.accent=PACKS[v].acc;S.accentAuto=false}else if(k==='pack')dropPackAccent();if(k==='theme'&&(PACKS[S.pack]||{}).mode){S.pack='default';dropPackAccent()}if(k==='accent')S.accentAuto=false;if(k==='accentAuto')S.accentAuto=true;
  buzz(8);saveS();applyTheme();renderSettings();setTimeout(sync,0);render();
  if(k==='autoBackup'&&v!=='off')askFsPerm().then(()=>autoBackup(true)).then(()=>renderSettings());
});
$('#settings').addEventListener('change',e=>{
  const el=e.target;
  if(el.id==='bk-file'){if(el.files[0])restore(el.files[0]);el.value='';return}
  if(el.dataset.src){S.src[el.dataset.src]=el.checked;saveS();return}
  const k=el.dataset.k;if(!k)return;
  S[k]=el.type==='checkbox'?el.checked:el.value;buzz(8);saveS();applyTheme();setTimeout(sync,0);
  if(k==='morning'||k==='weeklyReview'||k==='moneyRemind'){if(S[k])askPerm();renderSettings()}
  render();
});
$('#settings').addEventListener('input',e=>{if(e.target.id==='s-name'){S.name=e.target.value.slice(0,30);saveS()}});

/* ===== weekly review sheet (Phase 9) ===== */
let revOff=0;
function revText(s,mon){
  const fm=d=>d.toLocaleDateString('en-IN',{day:'numeric',month:'short'}),nx=planned(addDays(mon,7)),bd=s.best?new Date(s.best.k+'T00:00:00').toLocaleDateString('en-IN',{weekday:'long'}):'';
  return 'TaskFlow weekly review ('+fm(mon)+' – '+fm(addDays(mon,6))+')\n✅ '+s.done+(s.done===1?' task':' tasks')+' done'+(s.ok!=null?' · '+s.ok+'% on time':'')+(s.missed?'\n⏳ '+s.missed+' missed':'')+(s.best?'\n🏆 Best day: '+bd+' ('+s.best.c+')':'')+'\n🔥 Streak: '+stats().streak+' days\nNext week: '+nx.tasks+(nx.tasks===1?' task':' tasks');
}
function drawRev(){
  const mon=addDays(mondayOf(new Date()),revOff*7),s=weekStats(mon),nx=planned(addDays(mon,7)),fm=d=>d.toLocaleDateString('en-IN',{day:'numeric',month:'short'});
  $('#rv-r').textContent=fm(mon)+' – '+fm(addDays(mon,6));$('#rv-w').textContent=revOff===0?'This week':revOff===-1?'Last week':'';
  const mx=Math.max(1,...s.per.map(x=>x.c)),bd=s.best?new Date(s.best.k+'T00:00:00').toLocaleDateString('en-IN',{weekday:'long'}):'';
  const row=(a,b)=>`<div class="srow"><span>${a}</span><span class="v">${b}</span></div>`;
  $('#rv-body').innerHTML=`<p class="rvh">${s.done?`You finished <b>${s.done}</b> ${s.done===1?'task':'tasks'}${s.ok!=null?' with <b>'+s.ok+'%</b> on time':''}.${s.best?' Your best day was <b>'+bd+'</b>.':''}`:'No completed tasks recorded for this week.'}</p>
   <div class="stats"><div class="stat"><b>${s.done}</b><span>Done</span></div><div class="stat"><b>${s.ok==null?'–':s.ok+'%'}</b><span>On time</span></div><div class="stat"><b>${s.missed}</b><span>Missed</span></div></div>
   <div class="bars">${s.per.map(x=>`<div><i style="height:0" data-h="${Math.round(x.c/mx*100)}"></i><em>${new Date(x.k+'T00:00:00').toLocaleDateString('en-IN',{weekday:'narrow'})}</em></div>`).join('')}</div>
   <h4>Highlights</h4><div class="opts">${row('Best day',s.best?bd+' · '+s.best.c:'–')}${row('Most done type',s.topCat?s.topCat.name+' · '+s.topCat.n:'–')}${row('Current streak',stats().streak+' days')}</div>
   <h4>Next week</h4><div class="opts">${row('Tasks planned',nx.tasks)}</div>`;
  requestAnimationFrame(()=>requestAnimationFrame(()=>document.querySelectorAll('#rv-body .bars i').forEach(i=>i.style.height=Math.max(4,i.dataset.h)+'%')));
}
$('#rev').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='rv-prev'){revOff--;drawRev()}else if(b.id==='rv-next'){if(revOff<0)revOff++;drawRev()}
  else if(b.id==='rv-share'){const mon=addDays(mondayOf(new Date()),revOff*7),txt=revText(weekStats(mon),mon);
    if(navigator.share)navigator.share({text:txt}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(txt).then(()=>{b.textContent='Copied ✓';setTimeout(()=>b.textContent='Share',1500)}).catch(()=>tfPrompt('Copy your review:',txt))}
});

/* ===== focus mode (Phase 9) ===== */
let fTimer=0;
function focusList(){
  const now=Date.now();
  return tasks.filter(t=>!t.done).map(t=>{const st=t.start?baseAt(t):null,en=t.any?Infinity:endAt(t).getTime();return{t,st,en,r:t.any?3:en<now?0:(st!==null&&st<=now)?1:2}})
    .sort((a,b)=>a.r-b.r||((a.st??a.en)-(b.st??b.en))).slice(0,3);
}
function drawFocus(){
  const l=focusList(),now=Date.now(),f=l[0];
  $('#focus').innerHTML=`<div class="grab"></div><div class="fhead"><h3>Focus</h3><button class="chipbtn" id="f-x">Close</button></div>`+(!f?'<div class="empty" style="margin-top:50px"><b>All caught up</b>Nothing left to focus on.</div>':
    `<div class="fcard"><small>${f.r===0?'OVERDUE':f.r===1?'HAPPENING NOW':'UP NEXT'}</small><b class="ft">${esc(f.t.title)}</b><div class="fcount">${f.r===0?fmtIn(now-f.en):f.r===1?fmtIn(f.en-now):(f.st!==null?fmtIn(f.st-now):dateTxt(f.t.date))}</div><span class="fm">${f.r===0?'overdue':f.r===1?'left':(f.st!==null?'to go · '+timeTxt(f.t):(f.t.any?'no deadline':'due '+dateTxt(f.t.date)))}</span><button class="pbtn" id="f-done">Mark done</button><button class="tbtn" id="f-open">Details</button></div>`+
    (l.length>1?`<h4>Then</h4><div class="opts">${l.slice(1).map(x=>`<div class="srow"><span style="min-width:0">${esc(x.t.title)}</span><span class="v">${x.st!==null?t12(x.t.start):dateTxt(x.t.date)}</span></div>`).join('')}</div>`:''));
}
function startFocus(){drawFocus();clearInterval(fTimer);fTimer=setInterval(drawFocus,15000)}
function stopFocus(){clearInterval(fTimer);fTimer=0}
$('#focus-b').addEventListener('click',()=>openSheet('focus'));
$('#focus').addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const f=focusList()[0];
  if(b.id==='f-x')closeTop();
  else if(b.id==='f-done'&&f){logDone(f.t);f.t.done=true;Store.save(tasks);buzz('ok');render();drawFocus()}
  else if(b.id==='f-open'&&f){curId=f.t.id;openSheet('details')}
});

