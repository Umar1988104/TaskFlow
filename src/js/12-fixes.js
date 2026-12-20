/* ===== v23 fixes: small notifications, one design, themes change colours only ===== */
{const st=document.createElement('style');st.textContent=`
#toast{z-index:100000;left:50%;right:auto;margin:0;width:max-content;max-width:min(340px,calc(100vw - 32px));padding:10px 14px;border-radius:14px;background:var(--card);color:var(--txt);border:1px solid var(--sep);box-shadow:0 8px 24px rgba(0,0,0,.25);top:calc(env(safe-area-inset-top,0px) + 10px);bottom:auto;transform:translate(-50%,-12px)}
#toast.show{transform:translate(-50%,0)}
#toast button{color:var(--blue)}
.tfd{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:100001;width:min(300px,calc(100vw - 48px));background:var(--card);color:var(--txt);border:1px solid var(--sep);border-radius:20px;padding:18px;box-shadow:0 12px 40px rgba(0,0,0,.35)}
.tfd b{display:block;font-size:calc(16px*var(--fs))}
.tfd p{margin:6px 0 14px;font-size:calc(14px*var(--fs));color:var(--sub)}
.tfd p:empty{display:none}
.tfd .tfb{display:flex;gap:8px;margin-top:12px}
.tfd button{flex:1;padding:10px;border-radius:12px;border:1px solid var(--sep);background:transparent;color:var(--txt);font:inherit;font-weight:600}
.tfd button.pri{background:var(--blue);border-color:transparent;color:#fff}
`;document.head.appendChild(st)}
function tfCard(title,msg,btns){
  document.querySelectorAll('.tfd').forEach(x=>x.remove());
  const d=document.createElement('div');d.className='tfd';d.setAttribute('role','alertdialog');
  d.innerHTML='<b></b><p></p><div class="tfb"></div>';
  d.children[0].textContent=title;d.children[1].textContent=msg||'';
  btns.forEach((b,i)=>{const e=document.createElement('button');e.textContent=b[0];if(i===btns.length-1)e.className='pri';e.onclick=()=>{d.remove();if(b[1])b[1]()};d.children[2].appendChild(e)});
  document.body.appendChild(d);
}
function flash(m,label,fn){
  const mm=label&&fn&&/^Update (.+) is ready$/.exec(String(m));
  if(mm){tfCard('Update available','Version '+mm[1]+' is ready to install.',[['Later'],[label,fn]]);return}
  toastShow(m,label,fn);
}
window.alert=m=>toastShow(String(m));
/* themes change colours only: no theme sets its own accent, and there is one Home design */
function dropPackAccent(){}
if(S.design!=='orbit'){S.design='orbit';saveS()}
applyTheme();
/* small in-app cards instead of the phone's own confirm / prompt popups */
function tfConfirm(msg,o){
  o=o||{};
  return new Promise(res=>{
    const bad=/delete|erase|cannot be undone|replace/i.test(msg);
    tfCard(String(msg),'',[[o.cancel||'Cancel',()=>res(false)],[o.ok||(bad?'Yes, continue':'OK'),()=>res(true)]]);
    const d=document.querySelector('.tfd');if(d){d.children[0].style.fontWeight='600';d.children[0].style.fontSize='calc(15px*var(--fs))';d.children[0].style.whiteSpace='pre-line';if(bad)d.querySelector('button.pri').style.background='#ff3b30'}
  });
}
function tfPrompt(msg,def){
  return new Promise(res=>{
    document.querySelectorAll('.tfd').forEach(x=>x.remove());
    const d=document.createElement('div');d.className='tfd';
    const pin=/PIN/i.test(msg),cp=/^Copy/.test(msg);
    d.innerHTML='<b></b><input class="tfi"><div class="tfb"><button>'+(cp?'Close':'Cancel')+'</button>'+(cp?'':'<button class="pri">OK</button>')+'</div>';
    d.children[0].textContent=msg;const i=d.children[1];i.value=def==null?'':def;
    if(pin){i.type='password';i.inputMode='numeric'}
    const done=v=>{d.remove();res(v)};
    d.querySelector('button').onclick=()=>done(null);
    const ok=d.querySelector('button.pri');if(ok)ok.onclick=()=>done(i.value);
    i.onkeydown=e=>{if(e.key==='Enter'&&ok)done(i.value)};
    document.body.appendChild(d);setTimeout(()=>{i.focus();i.select()},50);
  });
}
{const st=document.createElement('style');st.textContent=`
.tfi{width:100%;box-sizing:border-box;margin-top:10px;padding:10px 12px;border-radius:12px;border:1px solid var(--sep);background:var(--bg);color:var(--txt);font:inherit}
body[data-tab=home]{overflow-x:hidden;overflow-y:auto}
`;document.head.appendChild(st)}

/* ===== Home v25: final design. Fits 20:9 screens, bottom bar is part of the layout ===== */
S.pack='default';S.calm=false;S.accentAuto=false;
{const st=document.createElement('style');st.textContent=`
:root{--tabh:62px}
#mesh8{display:none!important}
body[data-tab=home] header{display:none!important}
.tabs{background:var(--bg)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important;border-top:1px solid var(--sep)!important;box-shadow:none!important;overflow:visible}
body.v8 .tab-add{display:flex;align-items:center;justify-content:center}
body.v8 .tab-add i{position:static!important;transform:none!important;width:48px;height:48px;margin:0;box-shadow:none!important;background:var(--blue);color:var(--onb)}
body.v8 .tab-add:active i{transform:scale(.94)!important}
body[data-tab=home]{overflow-x:hidden}
body[data-tab=home] #app{padding:calc(env(safe-area-inset-top,0px) + 10px) 14px calc(var(--navh,72px) + 10px)!important;min-height:0!important}
.or{display:flex;flex-direction:column;justify-content:space-between;gap:10px;height:auto;min-height:calc(100vh - var(--navh,72px) - 20px - env(safe-area-inset-top,0px));min-height:calc(100dvh - var(--navh,72px) - 20px - env(safe-area-inset-top,0px))}
.nh-i{width:1.2em;height:1.2em;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
.nh-c{background:var(--card);border:1px solid var(--sep);border-radius:22px;padding:12px 14px;text-align:left;color:var(--txt);width:100%;animation:nhup .6s ease-out both}
.nh-t{font-size:calc(14px*var(--fs));color:var(--sub);margin:0}
.nh-b{font-size:calc(22px*var(--fs));font-weight:600;margin:0;letter-spacing:-.01em;line-height:1.2}
.nh-r{display:flex;gap:10px}.nh-r>*{flex:1;min-width:0}
.nh-hd{display:flex;justify-content:space-between;align-items:flex-start}
#home .nh-hd h2{font-size:calc(29px*var(--fs));font-weight:600;letter-spacing:-.02em;line-height:1.15;margin:2px 0 9px!important}
.nh-chips{display:flex;gap:8px;flex-wrap:wrap}
.nh-chip{display:inline-flex;align-items:center;gap:6px;background:var(--card);border:1px solid var(--sep);padding:5px 12px;border-radius:999px;font-size:calc(14px*var(--fs));color:var(--txt)}
.nh-chip .nh-i{color:var(--blue)}
.nh-ib{width:48px;height:48px;border-radius:50%;background:var(--card);border:1px solid var(--sep);display:flex;align-items:center;justify-content:center;color:var(--txt);font-size:calc(20px*var(--fs))}
.nh-av{background:var(--blue);color:var(--onb);font-weight:600;font-size:calc(19px*var(--fs));border-color:transparent}
.nh-pl{display:inline-flex;align-items:center;gap:6px;border-radius:999px;padding:10px 18px;font-size:calc(16px*var(--fs));font-weight:600;border:1px solid var(--sep);color:var(--txt)}
.nh-pl.p{background:var(--blue);color:var(--onb);border-color:transparent}
.nh-dot{width:8px;height:8px;border-radius:50%;background:var(--blue);display:inline-block;margin-right:6px;animation:nhlive 1.6s infinite}
.nh-wk{display:flex;justify-content:space-between;margin-top:10px;padding-top:10px;border-top:1px solid var(--sep)}
.nh-wk div{display:flex;flex-direction:column;align-items:center;gap:5px;font-size:calc(14px*var(--fs));color:var(--sub)}
.nh-wk i{width:24px;height:24px;border-radius:50%;border:2px solid var(--sep);display:block}
.nh-wk i.d{background:var(--blue);border-color:var(--blue)}.nh-wk i.n{border-color:var(--txt)}
.nh-bars{display:flex;align-items:flex-end;gap:5px;height:30px;margin:4px 0}.nh-bars i{flex:1;border-radius:4px;background:var(--sep);min-height:4px}.nh-bars i.t{background:var(--blue);transform-origin:bottom;animation:nhgrow 1.4s ease-out}
.nh-row{display:flex;align-items:center;gap:12px;padding:8px 0;border-top:1px solid var(--sep);width:100%;text-align:left;color:var(--txt);font-size:calc(17px*var(--fs))}
.nh-row:first-of-type{border-top:0}.nh-ck{width:24px;height:24px;border-radius:50%;border:2px solid var(--sub);flex:none;padding:0;background:none}
.nh-ck.dim{opacity:.35}
.nh-tt{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.nh-tm{font-size:calc(14px*var(--fs));color:var(--sub);flex:none}
.nh-q{display:flex;justify-content:space-between}
.nh-q button{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:calc(14px*var(--fs));color:var(--sub)}
.nh-q button i{width:58px;height:58px;border-radius:50%;background:var(--card);border:1px solid var(--sep);display:flex;align-items:center;justify-content:center;color:var(--txt);font-size:calc(22px*var(--fs))}
.nh-al{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:12px 16px;border-radius:18px;background:var(--card);border:1px solid var(--blue);color:var(--txt)}
.nh-al b{display:block;font-size:calc(16px*var(--fs))}.nh-al span{font-size:calc(13px*var(--fs));color:var(--sub)}
.nh-hero svg .f{animation:nhfill 1.8s ease-out}
@keyframes nhfill{from{stroke-dashoffset:320}}
@keyframes nhdraw{from{stroke-dashoffset:200}to{stroke-dashoffset:0}}
@keyframes nhsway{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}
@keyframes nhlive{50%{opacity:.25}}
@keyframes nhup{from{opacity:0;transform:translateY(10px)}}
@keyframes nhgrow{from{transform:scaleY(.1)}}
@media (prefers-reduced-motion:reduce){.or *{animation:none!important}}
.or.still .nh-c,.or.still .f,.or.still polyline,.or.still .nh-bars i.t{animation:none!important}
`;document.head.appendChild(st)}
const NI={flame:'<path d="M12 12c2-2.96 0-7-1-8 0 3.04-1.77 4.74-3 6-1.23 1.26-2 3.24-2 5a6 6 0 1 0 12 0c0-1.53-1.06-3.94-2-5-1.79 3-2.79 3-4 2z"/>',leaf:'<path d="M5 21c0-9 5-16 16-16 0 9-5 16-16 16zM5 21l8-8"/>',search:'<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.5-4.5"/>',check:'<path d="M5 12l5 5L20 7"/>',snooze:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',notes:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6M9 16h4"/>',wallet:'<path d="M17 8V6a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h12a1 1 0 0 1 1 1v3m0 4v3a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V7"/><path d="M20 12v4h-4a2 2 0 0 1 0-4h4"/>',mark:'<path d="M9 4h6a2 2 0 0 1 2 2v14l-5-3-5 3V6a2 2 0 0 1 2-2z"/>',cal:'<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M16 3v4M8 3v4M4 11h16"/>',chart:'<path d="M5 20V10M12 20V4M19 20v-7"/>',timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>',play:'<path d="M8 5l11 7-11 7z"/>',bell:'<path d="M6 9a6 6 0 0112 0c0 6 2 8 2 8H4s2-2 2-8M10 21h4"/>',trophy:'<path d="M8 4h8v5a4 4 0 01-8 0zM8 6H4v1a3 3 0 003 3M16 6h4v1a3 3 0 01-3 3M12 13v4M8 20h8"/>',bulb:'<path d="M9 18h6M10 21h4M12 3a6 6 0 00-4 10c1 1 1 2 1 3h6c0-1 0-2 1-3a6 6 0 00-4-10z"/>',coin:'<circle cx="12" cy="12" r="9"/><path d="M12 7v10M9.5 9.5h4a1.5 1.5 0 010 3h-3a1.5 1.5 0 000 3h4"/>',plus:'<path d="M12 5v14M5 12h14"/>',swap:'<path d="M7 7h11l-3-3M17 17H6l3 3"/>',scale:'<path d="M12 3v18M5 7h14M5 7l-3 7a3 3 0 006 0zM19 7l-3 7a3 3 0 006 0z"/>',calc:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h4"/>',repeat:'<path d="M17 2l4 4-4 4M3 11V9a3 3 0 013-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 01-3 3H3"/>',refresh:'<path d="M20 11a8 8 0 10-2.3 5.7M20 4v7h-7"/>',bag:'<path d="M6 8h12l1 12H5zM9 8a3 3 0 016 0"/>',bank:'<path d="M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18"/>',list:'<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',moon:'<path d="M21 12.8A9 9 0 1111.2 3a7 7 0 009.8 9.8z"/>',spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M18 6l-2.5 2.5M8.5 15.5L6 18"/>',vibe:'<rect x="8" y="4" width="8" height="16" rx="2"/><path d="M4 8v8M20 8v8"/>',palette:'<circle cx="12" cy="12" r="9"/><circle cx="8.5" cy="10.5" r="1"/><circle cx="12" cy="7.5" r="1"/><circle cx="15.5" cy="10.5" r="1"/>',taskok:'<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 018 0v3"/>',floppy:'<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4M8 20v-6h8v6"/>',alert:'<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17v.01"/>',target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>'};
const ni=n=>`<svg class="nh-i" viewBox="0 0 24 24" aria-hidden="true">${NI[n]||''}</svg>`;
const ring=(r,col,p)=>{const C=Math.round(6.2832*r);return `<circle cx="55" cy="55" r="${r}" stroke="var(--sep)"/><circle cx="55" cy="55" r="${r}" class="f" stroke="${col}" stroke-dasharray="${C}" stroke-dashoffset="${Math.round(C*(1-Math.max(0,Math.min(1,p))))}"/>`};
function orbitHome(){const el=$('#home');if(!el)return;try{setVars8()}catch(e){}el.className='or-home';const still=el.dataset.nht&&Date.now()-(+el.dataset.nht)<120000;if(!still)el.dataset.nht=Date.now();el.innerHTML='<div class="or'+(still?' still':'')+'">'+orbitHTML()+'</div>';if(!still)setTimeout(()=>countUp(el),document.body.classList.contains('launching')?980:200)}
function orbitHTML(){
  const now=new Date(),td=ymd(now),L=loadLog(),ds=new Set(L.map(x=>x.d));
  const done=L.filter(x=>x.d===td).length,pend=tasks.filter(t=>!t.done&&['Overdue','Today'].includes(group(t))),left=pend.length,tot=done+left,pr=tot?done/tot:0;
  const od=tasks.filter(t=>group(t)==='Overdue').length;
  let rem=0,inc=0;try{const c=mCalc(mkey());inc=c.income;rem=Math.max(0,c.remaining)}catch(e){}
  const ms=+S.monthStart||1,d0=new Date(now.getFullYear(),now.getMonth(),now.getDate()),end=new Date(d0.getFullYear(),d0.getMonth()+(d0.getDate()>=ms?1:0),ms),dl=Math.max(1,Math.round((end-d0)/864e5)),pd=Math.floor(rem/dl),bp=inc>0?rem/inc:0;
  const d7=Array.from({length:7},(_,i)=>ymd(addDays(now,i-6)));
  let sp7=d7.map(()=>0);try{sp7=d7.map(k=>M.tx.filter(t=>t.kind==='exp'&&t.date===k).reduce((a,t)=>a+(+t.amt||0),0))}catch(e){}
  const mxs=Math.max(1,...sp7),pts=sp7.map((v,i)=>`${Math.round(i*100/6)},${(22-v/mxs*19).toFixed(1)}`).join(' ');
  const goal=+S.focusGoal||60;let fl=[];try{fl=jget('tf_focuslog',[])}catch(e){}
  const f7=d7.map(k=>fl.filter(x=>x.d===k).reduce((a,x)=>a+(+x.min||0),0)),fm=f7[6],mxf=Math.max(goal,...f7),fb=f7.map((v,i)=>`<i class="${i===6?'t':''}" style="height:${Math.max(8,Math.round(v/mxf*100))}%"></i>`).join('');
  let hn=0,hd=0,hdots='';try{const a=jget('tf_habits',[]),dn=h=>(h.d||[]).includes(td);hn=a.length;hd=a.filter(dn).length;hdots=a.slice(0,6).map(h=>`<i style="width:18px;height:18px;border-radius:50%;${dn(h)?'background:var(--blue)':'border:1.5px solid var(--sep)'}"></i>`).join('')}catch(e){}
  let gl=1,gp=0,gh=false;try{const g=gdLoad();gl=g.lv||1;const P=g.plant,sp=P&&GSP[P.sp];gh=!!P;gp=P&&sp?Math.min(1,P.gp/sp.need):0}catch(e){}
  let sk=0;try{sk=stats().streak}catch(e){}
  const raw=(S.name||'').trim().split(' ')[0],nm=raw?raw[0].toUpperCase()+raw.slice(1).toLowerCase():'',h=now.getHours();
  const greet=(h<12?'Good morning':h<17?'Good afternoon':'Good evening')+(nm?', '+esc(nm):''),dt=now.toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'long'});
  const wd=(now.getDay()+6)%7,wk='MTWTFSS'.split('').map((c,i)=>{const k=ymd(addDays(now,i-wd));return `<div>${c}<i class="${k===td?'n':''}${ds.has(k)&&k!==td?'d':''}"></i></div>`}).join('');
  let al='';try{const a=smart8([],[]);if(a)al=`<button class="nh-al" ${a.a}><span><b>${esc(a.t)}</b>${esc(a.s||'')}</span></button>`}catch(e){}
  let n=null;try{const c=nextInfo8();if(c&&pend.some(t=>t.id===c.t.id))n=c}catch(e){}
  if(!n&&pend.length){const nw=Date.now(),key=t=>t.start?(baseAt(t)>=nw?baseAt(t):2e15+baseAt(t)):(group(t)==='Overdue'?2e15:1e15),t=[...pend].sort((x,y)=>key(x)-key(y))[0];
    n={t,txt:t.start&&baseAt(t)>=nw?'in '+fmtIn(baseAt(t)-nw):(group(t)==='Overdue'?'overdue':'anytime today')}}
  const nxt=n?`<p class="nh-t"><span class="nh-dot"></span>Next up · ${esc(n.txt)}</p><p class="nh-b" data-nx8="${n.t.id}" style="margin:4px 0 12px;font-size:calc(21px*var(--fs))">${esc(n.t.title)}</p><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="nh-pl p" data-nhdone="${n.t.id}">${ni('check')}Done</button><button class="nh-pl" data-nhsnooze="${n.t.id}">${ni('snooze')}Snooze</button></div>`:`<p class="nh-t"><span class="nh-dot"></span>Next up</p><p class="nh-b" style="margin:3px 0 4px">You’re all caught up</p><p class="nh-t">Nothing left for today</p>`;
  const rest=pend.filter(t=>!n||t.id!==n.t.id).sort((a,b)=>(a.start||'99').localeCompare(b.start||'99')).slice(0,3),tom=tasks.filter(t=>!t.done&&group(t)==='Tomorrow').sort((a,b)=>(a.start||'99').localeCompare(b.start||'99')).slice(0,Math.max(0,3-rest.length)),tomRows=tom.map(t=>`<div class="nh-row"><span class="nh-ck dim"></span><span class="nh-tt" data-nx8="${t.id}">${esc(t.title)}</span><span class="nh-tm">Tomorrow${t.start?' · '+t12(t.start):''}</span></div>`).join('');
  const rows0=rest.map(t=>`<div class="nh-row"><button class="nh-ck" data-nhdone="${t.id}" aria-label="Complete"></button><span class="nh-tt" data-nx8="${t.id}">${esc(t.title)}</span><span class="nh-tm">${t.start?t12(t.start):'Anytime'}</span></div>`).join('');const rows=(rows0+tomRows)||`<div class="nh-row"><span class="nh-tt nh-t">Nothing else planned. Enjoy your day.</span></div>`;
  const gk=.55+.45*gp,Q=(a,i,l)=>`<button ${a}><i>${ni(i)}</i>${l}</button>`;
  return `<div class="nh-hd"><div><p class="nh-t">${dt}${od?` · <a data-hgo="today" style="color:var(--orange)">${od} overdue</a>`:''}</p><h2>${greet}</h2><div class="nh-chips"><span class="nh-chip">${ni('flame')}${sk>0?sk+'-day streak':'Start your streak'}</span><span class="nh-chip">${ni('leaf')}Lv ${gl}</span></div></div><div style="display:flex;gap:8px;align-items:center"><button class="nh-ib nh-rf" data-nhrefresh="1" aria-label="Refresh and check for updates" style="width:40px;height:40px">${ni('refresh')}</button><button class="nh-ib" data-nhsearch="1" aria-label="Search">${ni('search')}</button><button class="nh-ib nh-av" data-hgo="settings" aria-label="Profile">${esc((nm||'U')[0])}</button></div></div>
${al}
<div class="nh-c nh-hero"><div style="display:flex;align-items:center;gap:14px"><button data-hgo="today" aria-label="Open tasks" style="position:relative;width:106px;height:106px;flex:none"><svg viewBox="0 0 110 110" width="106" height="106"><g fill="none" stroke-width="8" stroke-linecap="round" transform="rotate(-90 55 55)">${ring(48,'var(--blue)',pr)}${ring(37,'var(--txt)',bp)}${ring(26,'var(--sub)',Math.min(1,fm/goal))}</g></svg><span style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:calc(21px*var(--fs));font-weight:600"><b data-cnt="${Math.round(pr*100)}" data-f="pct" style="font-weight:600">${Math.round(pr*100)}%</b></span></button><div style="flex:1;min-width:0">${nxt}</div></div><div class="nh-wk">${wk}</div></div>
<div class="nh-r"><button class="nh-c" data-hgo="money" style="animation-delay:.1s"><p class="nh-t">Spent today</p><p class="nh-b" data-cnt="${sp7[6]}" data-f="inr">${inr(sp7[6])}</p><svg viewBox="0 0 100 24" width="100%" height="34" preserveAspectRatio="none"><polyline points="${pts}" fill="none" stroke="var(--blue)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="200" style="animation:nhdraw 2s ease-out"/></svg><p class="nh-t">${inc>0?inr(pd)+' safe to spend':'Set a budget'}</p></button>
<button class="nh-c" data-hx="ft" style="animation-delay:.15s"><p class="nh-t">Focus today</p><p class="nh-b" data-cnt="${fm}" data-f="min">${fm} min</p><div class="nh-bars">${fb}</div><p class="nh-t">Goal ${goal} min · tap to start</p></button></div>
<div class="nh-c" style="animation-delay:.2s"><div style="display:flex;justify-content:space-between;align-items:center;padding-bottom:4px"><p class="nh-b" style="font-size:calc(19px*var(--fs))">Today <span class="nh-t">· ${left} left</span></p><a data-hgo="today" class="nh-t" style="color:var(--blue)">See all</a></div>${rows}</div>
<div class="nh-r"><button class="nh-c" data-hgd="1" style="display:flex;align-items:center;gap:10px;animation-delay:.25s"><svg viewBox="0 0 70 46" width="56" height="56" style="flex:none"><g style="transform-origin:35px 46px;animation:nhsway 3s ease-in-out infinite alternate"><g transform="translate(35 46) scale(${gk.toFixed(2)}) translate(-35 -46)"><path d="M35 46V14" stroke="var(--blue)" stroke-width="3" stroke-linecap="round"/><path d="M35 26c0-8 6-12 15-12 0 8-6 12-15 12zM35 34c0-6-5-9-13-9 0 6 5 9 13 9z" fill="var(--blue)"/></g></g></svg><span><span class="nh-t" style="display:block">Garden · Lv ${gl}</span><b class="nh-b" style="font-size:calc(21px*var(--fs))">${gh?Math.round(gp*100)+'%':'Plant a seed'}</b></span></button>
<button class="nh-c" data-hx="hb" style="animation-delay:.3s"><p class="nh-t">Habits${hn?' · '+hd+' of '+hn:''}</p><div style="display:flex;gap:5px;margin-top:8px;flex-wrap:wrap">${hn?hdots:'<span class="nh-t">Tap to add habits</span>'}</div></button></div>
<div class="nh-q">${Q('data-hgo="notes"','notes','Notes')}${Q('data-hgo="wallet"','wallet','Wallet')}${Q('data-hgo="remember"','mark','Saved')}${Q('data-hq="cal"','cal','Calendar')}${Q('data-hgo="progress"','chart','Stats')}</div>`;
}
renderHome=function(){const el=$('#home');if(!el)return;try{ensureMonth();syncCarry(mkey())}catch(e){}try{orbitHome()}catch(e){console.error(e)}};
document.addEventListener('click',e=>{const x=e.target.closest&&e.target.closest('[data-nhdone],[data-nhsnooze],[data-nhsearch],[data-nhrefresh]');if(!x)return;e.stopPropagation();
  if(x.dataset.nhrefresh){nhRefresh();return}
  if(x.dataset.nhsearch){srchOrigin(x);$('#sbtn').click();return}
  const id=x.dataset.nhdone||x.dataset.nhsnooze,t=tasks.find(z=>z.id===id);if(!t||t.done)return;
  if(x.dataset.nhdone){buzz('ok');pushUndo('Task completed');logDone(t);t.done=true}
  else{const tm=ymd(addDays(new Date(),1)),nx=t.date?ymd(addDays(new Date(t.date+'T00:00:00'),1)):tm,to=nx>tm?nx:tm;buzz('ok');pushUndo('Snoozed to '+dateTxt(to));shiftTo(t,to)}
  Store.save(tasks);dver++;render();if(x.dataset.nhdone)try{dayDone()}catch(_){}
},true);
saveS();applyTheme();
if(tab==='home'){dver++;renderHome()}else if(tab==='money')renderMoney();

/* ===== Tasks v23: double-tap safe, and un-ticking a task removes today's "done" record ===== */
function toggleDone(t,row){
  if(row.dataset.tg)return;row.dataset.tg='1';
  const was=t.done,ck=row.querySelector('.chk');
  buzz(was?'tap':'ok');ck.classList.toggle('on');ck.classList.add('pop');row.classList.toggle('done');
  setTimeout(()=>{
    pushUndo(was?'Marked not done':'Task completed');
    if(!was)logDone(t);
    else unlogDone(t);
    t.done=!was;Store.save(tasks);render();if(t.done)try{dayDone()}catch(e){}
  },300);
  if(!was)burst(ck);
}

/* ===== Add / details v23: smarter quick-add, and "Mark as not done" updates stats ===== */
function unlogDone(t){const L=loadLog(),td=ymd(new Date());for(let j=L.length-1;j>=0;j--)if(L[j].id===t.id&&L[j].d===td){L.splice(j,1);saveLog(L);break}}
{const MN=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'],EXP=new RegExp('\\b(today|aaj|tonight|tod)\\b|\\d{1,2}\\s*('+MN.join('|')+')|\\b('+MN.join('|')+')[a-z]*\\s*\\d|\\d{4}-\\d\\d|\\d{1,2}[\\/.-]\\d{1,2}|\\b(mon|tue|wed|thu|fri|sat|sun)[a-z]*\\b','i');
  const _p=parse;
  parse=function(text){
    let x=String(text||''),hi=false;const now=new Date();
    if(/!{2,}/.test(x)){hi=true;x=x.replace(/!{2,}/g,' ').replace(/\s+/g,' ').trim()}
    x=x.replace(/\bin\s+(\d{1,3})\s*(min(?:ute)?s?|h(?:ou)?rs?)\b/i,(m,n,u)=>{const d=new Date(now.getTime()+ +n*(/^h/i.test(u)?60:1)*60000);return 'at '+pad(d.getHours())+':'+pad(d.getMinutes())+(ymd(d)!==ymd(now)?' tomorrow':'')});
    x=x.replace(/\bnext week\b/i,()=>{const d=addDays(now,7);return d.getDate()+' '+MN[d.getMonth()]+(d.getFullYear()!==now.getFullYear()?' '+d.getFullYear():'')});
    let mon=false,dom=0,est=0;
    x=x.replace(/\b(?:every\s+month|monthly|each\s+month)\b/i,()=>{mon=true;return ' '});
    {const m=x.match(/\bevery\s+(\d{1,2})(?:st|nd|rd|th)\b/i)||(mon&&x.match(/\b(?:on\s+(?:the\s+)?)?(\d{1,2})(?:st|nd|rd|th)\b/i));if(m){dom=Math.min(31,Math.max(1,+m[1]));mon=true;x=x.replace(m[0],' ')}}
    x=x.replace(/\b(?:for\s+)?(\d+(?:\.\d+)?)\s*(min(?:ute)?s?|h(?:ou)?rs?)\b/i,(m0,n,u)=>{const v=Math.round(+n*(/^h/i.test(u)?60:1));if(v>=5&&v<=720){est=v;return ' '}return m0});
    x=x.replace(/\s+/g,' ').trim();
    const r=_p(x);
    if(r&&!r.error&&est){r.est=est;if(r.start&&!r.end){const[h,mi]=r.start.split(':').map(Number),e=h*60+mi+est;if(e<1440)r.end=pad(Math.floor(e/60))+':'+pad(e%60)}}
    if(r&&!r.error&&mon){const td0=new Date(now.getFullYear(),now.getMonth(),now.getDate()),base=r.date&&!r.any?new Date(r.date+'T00:00:00'):td0;dom=dom||base.getDate();
      let d=null;for(let k=0;k<3&&!d;k++){const y=td0.getFullYear(),mo=td0.getMonth()+k,dim=new Date(y,mo+1,0).getDate(),c=new Date(y,mo,Math.min(dom,dim));if(c>=td0&&!(ymd(c)===ymd(now)&&r.start&&baseAt({date:ymd(c),start:r.start})<Date.now()))d=c}
      r.repeat='monthly';r.days=[dom];r.any=false;r.date=ymd(d)}
    if(r&&!r.error){if(hi&&!r.pri)r.pri='high';
      if(r.start&&!r.any&&r.date===ymd(now)&&!EXP.test(String(text))&&baseAt(r)<Date.now())r.date=ymd(addDays(now,1))}
    return r}}
{const b=$('#d-done'),nb=b.cloneNode(true);b.replaceWith(nb);
  nb.addEventListener('click',()=>{const t=tasks.find(x=>x.id===curId);if(!t)return;buzz(t.done?'tap':'ok');pushUndo(t.done?'Marked not done':'Task completed');if(!t.done)logDone(t);else unlogDone(t);t.done=!t.done;Store.save(tasks);closeAll();render()})}

/* ===== Add (+) v23: understands "spent 50 on tea", "paid 200 for lunch", "recharge 299 jio" and income ===== */
{const _c=aaClassify,NUM='(?:₹|rs\\.?\\s?)?(\\d+(?:\\.\\d{1,2})?)\\s*(?:rs|rupees|₹)?',
  DT2=/\b(today|tonight|tomorrow|tmrw|tmr|monday|tuesday|wednesday|thursday|friday|saturday|sunday|next|week|weekend|morning|evening|noon|midnight|am|pm|at\s+\d|\d{1,2}:\d{2}|\d{1,2}(st|nd|rd|th))\b|\d\s?(am|pm)\b/i,
  INC=/\b(received|credited|salary|stipend|bonus|income|earned|refund|cashback|pocket money)\b/i,
  TASKV=/^(buy|call|pay|send|submit|finish|complete|read|study|revise|email|book|attend|clean|renew|solve|write|practice|learn|do|make|prepare|meet|watch|go|visit)\b/i,
  UNIT='(?!(?:min|mins|minutes|hours?|hrs?|days?|am|pm|km|kg|times|people|pages?|problems?|questions?|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|mon|tue|wed|thu|fri|sat|sun)\\b)';
  aaClassify=function(t){
    let x=String(t||'').trim();if(!x)return null;
    if(INC.test(x)&&!DT2.test(x)){const m=x.match(/(?:₹|rs\.?\s?)?(\d+(?:\.\d{1,2})?)/i);
      if(m){let d=x.replace(m[0],' ').replace(/(?:₹|\brs\.?|\brupees)/ig,' ').replace(/\b(received|credited|got|earned|from|for|as|of|my)\b/ig,' ').replace(/\s+/g,' ').trim();d=d?d[0].toUpperCase()+d.slice(1):'Income';
        const exp={a:+m[1],d},ov=AA.ov;return{type:ov&&ov!=='income'?(ov==='expense'?'expense':ov):'income',exp,auto:'income',inc:true}}}
    x=x.replace(new RegExp('^(?:spent|spend|paid|gave|expense)\\s+'+NUM+'\\s*(?:on|for|to|at|in)?\\s*(.+)$','i'),'$2 $1')
       .replace(new RegExp('^(?:spent|paid)\\s+(.+?)\\s+'+NUM+'$','i'),'$1 $2');
    if(!TASKV.test(x))x=x.replace(new RegExp('^([a-z][a-z ]*?)\\s+(?:₹|rs\\.?\\s?)?(\\d{2,}(?:\\.\\d{1,2})?)\\s+'+UNIT+'([a-z][a-z ]*)$','i'),'$1 $3 $2');
    return _c(x)}}
function a8Pv(){const i=$('#a8-in'),pv=$('#a8-pv'),c=aaClassify(i.value);if(!c){pv.hidden=true;return}pv.hidden=false;
  pv.innerHTML=(c.type==='income'?`${ic('save')}<span>Income · ${inr(c.exp.a)} · ${esc(c.exp.d)}</span>`:c.type==='expense'?`${ic('spend')}<span>Expense · ${inr(c.exp.a)} · ${esc(c.exp.d)}</span>`:c.type==='task'?`${ic('check')}<span>Task · ${esc(i.value.trim())}</span>`:`${ic('note')}<span>Note</span>`)+'<em>change</em>'}
function a8Cycle(){const i=$('#a8-in'),c=aaClassify(i.value);if(!c)return;const order=(c.exp?(c.inc?['income','expense']:['expense']):[]).concat(['task','note']),k=order.indexOf(c.type);AA.ov=order[(k+1)%order.length];a8Pv();buzz('tap')}
function a8Commit(){
  const i=$('#a8-in'),txt=i.value.trim(),c=aaClassify(txt);if(!c){i.focus();return}
  if(c.type==='task'){$('#in').value=txt;const tk=addTask(null,null,true);flash(tk?'Task added':'Could not add the task')}
  else if(c.type==='income'){M.tx.push({id:uid(),amt:c.exp.a,desc:c.exp.d,b:'',acc:'',ib:'',ia:'',date:TODAY(),kind:'inc'});saveM();renderMoney();flash('Income added · '+inr(c.exp.a)+' · '+c.exp.d)}
  else if(c.type==='expense'){
    const key=c.exp.d.toLowerCase(),prev=M.tx.slice().reverse().find(t=>t.kind==='exp'&&(t.desc||'').toLowerCase()===key&&!t.lid&&!t.ref);
    M.tx.push({id:uid(),amt:c.exp.a,desc:c.exp.d,b:prev?prev.b||'':'',acc:prev?prev.acc||'':'',date:TODAY(),kind:'exp'});saveM();renderMoney();flash('Expense added · '+inr(c.exp.a)+' · '+c.exp.d)}
  else{mkNote8('',txt);flash('Saved as a note')}
  buzz('ok');i.value='';AA.ov='';closeAll();render();if(tab==='home')renderHome();if(tab==='notes')renderNotes();
}

/* ===== More hub v23: same palette as the rest of the app, no purple gradients ===== */
{const st=document.createElement('style');st.textContent=`
#hub,body.lite #hub{background:var(--bg);-webkit-backdrop-filter:none;backdrop-filter:none}
#hub .hbw,#hub .hbw.gdn{background:var(--card)!important;color:var(--txt)!important;box-shadow:none!important;border:1px solid var(--sep)}
#hub .hbw::after{background:var(--blue)}
#hub .hbw i{background:var(--bg);box-shadow:none;border:1px solid var(--sep);color:var(--blue)}
#hub .hbw small{color:var(--sub)}
#hub .hbt{background:var(--card);border:1px solid var(--sep);box-shadow:none}
#hub .hbt i{background:var(--bg)!important;color:var(--blue)!important;box-shadow:none!important;border:1px solid var(--sep)}
`;document.head.appendChild(st)}

/* ===== Progress v23: same palette, icons instead of emoji, overdue matches the Today tab ===== */
{const st=document.createElement('style');st.textContent=`
#progress .hh.ph,#progress .revc,#progress .revc.wrc{background:var(--card)!important;color:var(--txt)!important;border:1px solid var(--sep);box-shadow:none!important}
#progress .hh.ph h2,#progress .hh.ph p{color:var(--txt)}
#progress .hh.ph small,#progress .revc small,#progress .revc span{color:var(--sub);opacity:1}
#progress .hh.ph .hring{background:conic-gradient(var(--blue) calc(var(--p)*1%),var(--sep) 0)}
#progress .hh.ph .hring::before{background:var(--card)!important}
#progress .hh.ph .hring b{color:var(--txt)}#progress .hh.ph .hring small{color:var(--sub)}
#progress .revc em{color:var(--blue)}
#progress .pst,#progress .pc{box-shadow:none;border:1px solid var(--sep)}
#progress .pst span{color:var(--blue);display:flex}
#progress h2 .nh-i{color:var(--blue);vertical-align:-3px}
#progress .pgt .nh-i{color:var(--blue);vertical-align:-3px}
`;document.head.appendChild(st)}

/* ===== Focus + Settings v23 ===== */
S.focusGoal=+S.focusGoal||60;
{const st=document.createElement('style');st.textContent=`
.sgic{background:var(--bg)!important;color:var(--blue);border:1px solid var(--sep);display:inline-flex;align-items:center;justify-content:center}
.sgic svg{width:20px;height:20px}.sgic .ico{stroke:currentColor;fill:none;stroke-width:2}
`;document.head.appendChild(st)}

/* ===== Profile, resume, habits, garden v23: no purple, one palette ===== */
{const st=document.createElement('style');st.textContent=`
:root{--brand:var(--blue);--brand2:var(--blue);--kglow:none}
.rs-ed,.rsi-b button:first-child,.rs-imp,#rsp button,.gd-ok,.kit-btn,.nx8.pill,.ucz-bar button[data-uz=share],.hx-add b{background:var(--blue)!important;color:var(--onb)!important;box-shadow:none!important}
.rs-hero,.hx-hero,.safe{background:var(--card)!important;color:var(--txt)!important;border:1px solid var(--sep);box-shadow:none!important}
.rs-hero h2{color:var(--txt)!important}
.rs-hero::before{background:var(--blue)}
.rs-p{background:var(--bg);color:var(--txt);border:1px solid var(--sep);box-shadow:none}
.rs-lk .rs-p{background:var(--blue);color:var(--onb);box-shadow:none}
.rs-goal,.rsi{background:var(--card)!important;border:1px solid var(--sep);box-shadow:none}
.hx-h em{color:var(--txt);background:var(--sep)}
`;document.head.appendChild(st)}

/* ===== Focus screen, Next-up pill, wallet screens v23: follow the theme (no fixed dark navy / black) ===== */
{const st=document.createElement('style');st.textContent=`
#ft{background:var(--bg)!important;color:var(--txt)}
#ft .grab{background:var(--sep)}
#ft h3,#ft h4,#ft #ft-log{color:var(--sub)!important}
#ft-x{background:var(--card);color:var(--txt);border:1px solid var(--sep)}
#ft #ft-p{background:var(--card)!important;border:1px solid var(--sep)}
#ft #ft-p button{color:var(--sub)!important}
#ft #ft-p button.on,#ft #ft-k button.on{background:var(--blue)!important;color:var(--onb)!important}
#ft #ft-k button{background:var(--card)!important;color:var(--txt)!important;border:1px solid var(--sep)}
#ft .ftr .bg{stroke:var(--sep)}#ft .ftr .fg{stroke:var(--blue)}
#ft .ftr b{color:var(--txt);text-shadow:none}
#ft .pbtn{background:var(--blue)!important;color:var(--onb)!important}
#ft .tbtn{color:var(--sub)!important}
.nx8{background:var(--card);color:var(--txt);border:1px solid var(--sep)}
.nx8.open,.nx8.pill{background:var(--blue)!important;color:var(--onb);box-shadow:none!important}
#wlo:not(.vw){background:var(--bg);color:var(--txt)}
#wlo:not(.vw) button{color:var(--txt)}
`;document.head.appendChild(st)}

function nextOcc(t){
  if(t.repeat==='monthly'){const dom=(t.days&&t.days[0])||new Date(t.date+'T00:00:00').getDate(),td=ymd(new Date());let y=+t.date.slice(0,4),m=+t.date.slice(5,7)-1;
    for(let g=0;g<36;g++){m++;if(m>11){m=0;y++}const s=ymd(new Date(y,m,Math.min(dom,new Date(y,m+1,0).getDate())));if(s>=td&&s>t.date)return s}return null}
  const ed=effDays(t);if(!ed.length)return null;const td=ymd(new Date());let d=new Date(t.date+'T00:00:00');
  for(let g=0;g<800;g++){d=addDays(d,1);if(ed.includes(d.getDay())&&ymd(d)>=td)return ymd(d)}return null}
{const _rt=repTxt;repTxt=function(t){return t.repeat==='monthly'?'Monthly · day '+((t.days&&t.days[0])||new Date(t.date+'T00:00:00').getDate()):_rt(t)}}

/* ===== Focus: iOS-style time wheels ===== */
{const st=document.createElement('style');st.textContent=`
.ftw{position:relative;display:flex;align-items:center;justify-content:center;gap:6px;height:150px;margin:12px 0 4px}
.ftw[hidden]{display:none}
.ftw::before{content:"";position:absolute;left:12%;right:12%;top:50%;height:38px;margin-top:-19px;background:var(--card2);border-radius:12px;z-index:0}
.ftc{position:relative;z-index:1;width:84px;height:150px;overflow-y:scroll;scroll-snap-type:y mandatory;padding:56px 0;box-sizing:border-box;scrollbar-width:none;-webkit-overflow-scrolling:touch;-webkit-mask-image:linear-gradient(transparent,#000 32%,#000 68%,transparent);mask-image:linear-gradient(transparent,#000 32%,#000 68%,transparent)}
.ftc::-webkit-scrollbar{display:none}
.ftc div{height:38px;display:flex;align-items:center;justify-content:center;scroll-snap-align:center;font-size:calc(23px*var(--fs));color:var(--sub);font-variant-numeric:tabular-nums}
.ftc div.on{color:var(--txt);font-weight:600}
.ftl{position:relative;z-index:1;font-size:calc(15px*var(--fs));font-weight:600;color:var(--txt);margin-right:10px}
`;document.head.appendChild(st)}

/* ===== Motion v23: iOS-style transitions (transform + opacity only, so it stays smooth) ===== */
{const st=document.createElement('style');st.textContent=`
:root{--ios:cubic-bezier(.32,.72,0,1)}
.ov{transition:opacity .32s var(--ios)}
.sheet{transition:transform .34s var(--ios),visibility 0s .34s}
.sheet.show{transition:transform .46s var(--ios),visibility 0s}
#toast{transition:transform .45s var(--ios),opacity .28s ease}
.nh-c{animation-fill-mode:backwards;animation-timing-function:var(--ios)}
.nh-c,.nh-ib,.nh-q button,.nh-pl,.qt,.hbt,.ncard,.tabs button,.pbtn{transition:transform .32s var(--ios),background-color .2s ease}
.nh-c:active,.nh-ib:active,.nh-q button:active,.nh-pl:active,.qt:active,.hbt:active,.ncard:active,.tabs button:active,.pbtn:active{transform:scale(.965);transition:transform .12s var(--ios)}
.nh-c{contain:layout style}
@media (prefers-reduced-motion:reduce){.sheet,.ov{transition-duration:.01ms!important}}
`;document.head.appendChild(st)}

/* ===== Calendar: tasks and events show up next to spending ===== */
{const st=document.createElement('style');st.textContent=`
.cald em{display:flex;gap:2px;justify-content:center;height:5px;margin-top:1px}
.cald em i{width:4px;height:4px;border-radius:50%;background:var(--blue)}
.cald em i.e{background:var(--txt)}
`;document.head.appendChild(st)}

/* ===== Motion v2: search opens from its icon, press magnet, tap wave. Money page: one colour family ===== */
function srchOrigin(el){const sh=$('#srch');if(!sh)return;const r=el&&el.getBoundingClientRect?el.getBoundingClientRect():null,x=r?r.left+r.width/2:innerWidth-40,y=r?r.top+r.height/2:50;sh.style.transformOrigin=(x-sh.offsetLeft)+'px '+(y-(innerHeight-sh.offsetHeight))+'px'}
{const st=document.createElement('style');st.textContent=`
#srch{transform:scale(.06);opacity:0;border-radius:36px;visibility:hidden;transition:transform .5s var(--ios),opacity .28s ease,border-radius .5s var(--ios),visibility 0s .5s}
#srch.show{transform:none;opacity:1;border-radius:28px 28px 0 0;visibility:visible;transition:transform .55s var(--ios),opacity .25s ease .04s,border-radius .55s var(--ios),visibility 0s}
.nh-c,.nh-pl,.nh-ib,.nh-q button i,#settings .srow,#money .mb,.hbt{overflow:hidden}
.rip{position:absolute;border-radius:50%;background:currentColor;pointer-events:none;transform:scale(.1);opacity:.16;animation:rip .65s var(--ios) forwards}
@keyframes rip{to{transform:scale(1);opacity:0}}
body.noanim .rip,body.lite .rip{display:none}
#money .mi{background:var(--card2)!important;color:var(--blue)!important;border:1px solid var(--sep)}
#money .sd,#money i[style*="background:#"],#money i[style*="--green"]{background:var(--blue)!important}
#money .sd:nth-child(2){opacity:.72}#money .sd:nth-child(3){opacity:.52}#money .sd:nth-child(4){opacity:.38}#money .sd:nth-child(n+5){opacity:.26}
#money circle[stroke^="#"]{stroke:var(--blue)!important}#money circle[fill^="#"]{fill:var(--blue)!important}
#money .mbp u,#money .mbp.w u{background:var(--blue)!important}#money .mbp.w u{opacity:.55}
#money .mbl>span.neg{color:var(--txt)}
`;document.head.appendChild(st)}
{const RIP='.nh-c,.nh-pl,.nh-ib,.nh-q button i,#settings .srow,#money .mb,.hbt',MAG='.nh-ib,.nh-pl,.nh-q button i,.tabs button,.pbtn';let cur=null,raf=0,px=0,py=0;
  const ok=()=>!document.body.classList.contains('noanim')&&!document.body.classList.contains('lite')&&!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches);
  function mag(){if(!cur)return;const r=cur.getBoundingClientRect(),cl=v=>Math.max(-1,Math.min(1,v));cur.style.transition='transform .12s ease-out';cur.style.transform='translate3d('+cl((px-(r.left+r.width/2))/r.width)*5+'px,'+cl((py-(r.top+r.height/2))/r.height)*5+'px,0) scale(.95)'}
  function wave(e){const t=e.target.closest(RIP);if(!t)return;const r=t.getBoundingClientRect(),z=Math.max(r.width,r.height)*2.2,d=document.createElement('span');d.className='rip';d.style.cssText='left:'+(e.clientX-r.left-z/2)+'px;top:'+(e.clientY-r.top-z/2)+'px;width:'+z+'px;height:'+z+'px';if(getComputedStyle(t).position==='static')t.style.position='relative';t.querySelectorAll(':scope>.rip').forEach(x=>x.remove());t.appendChild(d);setTimeout(()=>d.remove(),720)}
  document.addEventListener('pointerdown',e=>{if(!ok()||!e.target.closest)return;const t=e.target.closest(MAG);if(t){cur=t;px=e.clientX;py=e.clientY;mag()}wave(e)},{passive:true});
  document.addEventListener('pointermove',e=>{if(!cur)return;px=e.clientX;py=e.clientY;if(!raf)raf=requestAnimationFrame(()=>{raf=0;mag()})},{passive:true});
  const end=()=>{if(!cur)return;const c=cur;cur=null;c.style.transition='transform .55s cubic-bezier(.34,1.56,.64,1)';c.style.transform='';setTimeout(()=>{if(!cur||cur!==c)c.style.transition=''},580)};
  document.addEventListener('pointerup',end,{passive:true});document.addEventListener('pointercancel',end,{passive:true});
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#sbtn,[data-hb=srch]');if(b)srchOrigin(b.id==='sbtn'?b:null)},true)}

{const st=document.createElement('style');st.textContent='#money .mi{display:inline-flex;align-items:center;justify-content:center}#money .mi .nh-i{width:20px;height:20px}';document.head.appendChild(st)}

/* ===== Bottom bar v2 (glide + glow), overlap fixes, refresh button, count-up ===== */
{const st=document.createElement('style');st.textContent=`
#app{padding-bottom:calc(var(--navh,72px) + 24px)}
.undo,#ft-pill{bottom:calc(var(--navh,72px) + 12px)}
#pgdots{bottom:calc(var(--navh,72px) + 6px)}
#rmbar{bottom:var(--navh,72px)}
.tabs{padding:0 6px env(safe-area-inset-bottom,0px)!important;transition:transform .45s var(--ios)}
body.has-sheet .tabs{transform:translateY(110%)}
.tabs button{position:relative;z-index:1;min-width:0}
.tabs button span{max-height:0;opacity:0;transform:translateY(5px);overflow:hidden;font-weight:600;transition:max-height .35s var(--ios),opacity .3s ease,transform .4s var(--ios)}
.tabs button.on span{max-height:16px;opacity:1;transform:none;text-shadow:0 0 12px color-mix(in srgb,var(--blue) 65%,transparent)}
.tabs button.on::after{display:none}
.tabs button.on svg{transform:none!important;filter:drop-shadow(0 0 7px color-mix(in srgb,var(--blue) 70%,transparent));animation:tabpop .55s cubic-bezier(.34,1.56,.64,1)}
@keyframes tabpop{from{transform:scale(.7)}60%{transform:scale(1.18)}to{transform:scale(1)}}
.tab-ind{position:absolute;top:8px;left:0;height:calc(var(--tabh) - 16px);border-radius:18px;background:color-mix(in srgb,var(--blue) 13%,transparent);z-index:0;pointer-events:none;transition:transform .55s cubic-bezier(.34,1.35,.64,1),width .4s var(--ios),opacity .2s}
.tab-ind.drag{transition:none}
body.lite .tab-ind{transition:none}body.lite .tabs button.on svg{filter:none;animation:none}
.nh-rf .nh-i{width:1.1em;height:1.1em}
.nh-rf.spin .nh-i{animation:nhspin .9s cubic-bezier(.4,0,.2,1) infinite}
@keyframes nhspin{to{transform:rotate(360deg)}}
#rfbar{position:fixed;top:0;left:0;width:40%;height:3px;z-index:99998;background:var(--blue);transform:translateX(-100%);opacity:0;pointer-events:none;border-radius:0 3px 3px 0}
#rfbar.on{opacity:1;animation:rfb 1s linear infinite}
@keyframes rfb{from{transform:translateX(-100%)}to{transform:translateX(260%)}}
@media (prefers-reduced-motion:reduce){.tab-ind,.tabs{transition:none}.nh-rf.spin .nh-i,#rfbar.on{animation:none}}
`;document.head.appendChild(st)}
function countUp(root){if(document.body.classList.contains('noanim')||document.body.classList.contains('lite'))return;
  root.querySelectorAll('[data-cnt]').forEach(e=>{const v=+e.dataset.cnt,f=e.dataset.f,t0=performance.now(),fm=x=>f==='inr'?inr(Math.round(x)):f==='min'?Math.round(x)+' min':Math.round(x)+'%';
    (function st(t){const k=Math.min(1,(t-t0)/800),z=1-Math.pow(1-k,3);e.textContent=fm(v*z);if(k<1&&e.isConnected)requestAnimationFrame(st)})(t0)})}
function nhRefresh(){
  if(window.__rf)return;window.__rf=1;buzz(8);
  let bar=$('#rfbar');if(!bar){bar=document.createElement('div');bar.id='rfbar';document.body.appendChild(bar)}bar.classList.add('on');
  const h=$('#home');if(h)h.dataset.nht='';dver++;renderHome();const b=$('#home [data-nhrefresh]');if(b)b.classList.add('spin');
  const t0=Date.now();let p;try{p=checkUpdate(true)}catch(e){}
  Promise.resolve(p).catch(()=>{}).then(()=>setTimeout(()=>{const b3=$('#home [data-nhrefresh]');if(b3)b3.classList.remove('spin');bar.classList.remove('on');window.__rf=0},Math.max(0,1000-(Date.now()-t0))))}
function tabPlace(){const tabs=document.querySelector('.tabs');if(!tabs)return;let ind=tabs.querySelector('.tab-ind');
  if(!ind){ind=document.createElement('span');ind.className='tab-ind';tabs.insertBefore(ind,tabs.firstChild)}
  const on=tabs.querySelector('button.on:not(.tab-add)');if(!on||!on.offsetWidth){ind.style.opacity='0';return}
  ind.style.opacity='1';ind.style.width=(on.offsetWidth-8)+'px';ind.style.transform='translateX('+(on.offsetLeft+4)+'px)'}
{const tabs=document.querySelector('.tabs');
  if(tabs&&window.ResizeObserver)new ResizeObserver(()=>{document.documentElement.style.setProperty('--navh',tabs.offsetHeight+'px');tabPlace()}).observe(tabs);
  const _s2=setTab;setTab=function(){const r=_s2.apply(this,arguments);tabPlace();return r};
  addEventListener('resize',tabPlace);setTimeout(tabPlace,80);setTimeout(tabPlace,600);
  let dn=false,mv=false,x0=0,pr=null;
  const btns=()=>[...tabs.querySelectorAll('button:not(.tab-add)')];
  tabs.addEventListener('pointerdown',e=>{if(e.target.closest('.tab-add'))return;dn=true;mv=false;x0=e.clientX;pr=e.target.closest('button')},{passive:true});
  tabs.addEventListener('pointermove',e=>{if(!dn)return;if(!mv&&Math.abs(e.clientX-x0)<8)return;mv=true;const ind=tabs.querySelector('.tab-ind'),r=tabs.getBoundingClientRect(),b=btns(),w=b[0].offsetWidth-8;ind.classList.add('drag');ind.style.width=w+'px';ind.style.transform='translateX('+Math.max(b[0].offsetLeft+4,Math.min(b[b.length-1].offsetLeft+4,e.clientX-r.left-w/2))+'px)'},{passive:true});
  tabs.addEventListener('pointerup',e=>{if(!dn)return;dn=false;const ind=tabs.querySelector('.tab-ind');if(ind)ind.classList.remove('drag');if(!mv)return;const r=tabs.getBoundingClientRect();let best=null,bd=1e9;btns().forEach(b=>{const d=Math.abs(e.clientX-r.left-(b.offsetLeft+b.offsetWidth/2));if(d<bd){bd=d;best=b}});if(best&&best!==pr)best.click();tabPlace()});
  tabs.addEventListener('pointercancel',()=>{dn=false;tabPlace()});
  const chk=()=>document.body.classList.toggle('has-sheet',!!document.querySelector('.sheet.show:not(#hub)')),fix=()=>{setTimeout(chk,40);setTimeout(chk,480)};
  ['openSheet','showSheets'].forEach(n=>{const f=window[n];if(typeof f==='function')window[n]=function(){const r=f.apply(this,arguments);chk();fix();return r}});
  addEventListener('popstate',fix);setInterval(chk,700);chk()}
