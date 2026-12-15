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
  if(label&&fn){const mm=/^Update (.+) is ready$/.exec(m);tfCard(mm?'Update available':m,mm?'Version '+mm[1]+' is ready to install.':'',[['Later'],[label,fn]]);return}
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

/* ===== Home v24: the one design. Rings, live cards, shortcuts ===== */
S.pack='default';S.calm=false;S.accentAuto=false;
{const st=document.createElement('style');st.textContent=`
.or{display:flex;flex-direction:column;gap:12px;height:auto;min-height:calc(100vh - 92px - env(safe-area-inset-bottom) - env(safe-area-inset-top));min-height:calc(100dvh - 92px - env(safe-area-inset-bottom) - env(safe-area-inset-top));position:relative;font-size:calc(13px*var(--fs))}
.or>*{position:relative;z-index:1}
body[data-tab=home]{overflow-x:hidden;overflow-y:auto}
body[data-tab=home] #app{padding-bottom:calc(84px + env(safe-area-inset-bottom))!important}
.nh-c{background:var(--card);border-radius:24px;padding:12px;text-align:left;color:var(--txt);width:100%;animation:nhup .6s ease-out both}
.nh-t{font-size:calc(11px*var(--fs));color:var(--sub);margin:0}
.nh-b{font-size:calc(19px*var(--fs));font-weight:600;margin:0;letter-spacing:-.01em}
.nh-hero{flex:1.5 1 auto;display:flex;flex-direction:column;justify-content:center}
.nh-r{display:flex;gap:10px;flex:1 1 auto}.nh-r .nh-c{display:flex;flex-direction:column;justify-content:space-between}
.nh-fc{flex:none}.nh-q{margin-top:auto;padding-top:4px}
.undo,#toast{color:var(--txt);background:var(--card2);border:1px solid var(--sep)}.nh-r>*{flex:1;min-width:0}
.nh-hd{display:flex;justify-content:space-between;align-items:flex-start;padding-top:4px}
#home .nh-hd h2{font-size:calc(28px*var(--fs));font-weight:600;letter-spacing:-.02em;line-height:1.15;margin:2px 0 8px!important}
.nh-chip{display:inline-flex;align-items:center;gap:4px;background:var(--card);padding:4px 10px;border-radius:999px;font-size:calc(11px*var(--fs))}
.nh-chip .ico{width:14px;height:14px;stroke:var(--blue);fill:none;stroke-width:2}
.nh-av{width:40px;height:40px;border-radius:50%;background:var(--blue);color:var(--onb);font-weight:600;font-size:calc(16px*var(--fs))}
.nh-pl{display:inline-flex;align-items:center;gap:5px;background:var(--blue);color:var(--onb);border-radius:999px;padding:7px 14px;font-size:calc(12px*var(--fs));font-weight:600}
.nh-pl .ico{width:14px;height:14px;stroke:currentColor;fill:none;stroke-width:2.5}
.nh-dot{width:7px;height:7px;border-radius:50%;background:var(--blue);display:inline-block;margin-right:4px;animation:nhlive 1.6s infinite}
.nh-wk{display:flex;justify-content:space-between;margin-top:12px;padding-top:12px;border-top:1px solid var(--sep)}
.nh-wk div{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:calc(10px*var(--fs));color:var(--sub)}
.nh-wk i{width:22px;height:22px;border-radius:50%;border:1.5px solid var(--sep);display:block}
.nh-wk i.d{background:var(--blue);border-color:var(--blue)}.nh-wk i.n{border-color:var(--txt)}
.nh-bar{height:5px;border-radius:3px;background:var(--sep);margin:8px 0 6px}.nh-bar i{display:block;height:5px;border-radius:3px;background:var(--blue);animation:nhbar 1.6s ease-out}
.nh-q{display:flex;justify-content:space-between}
.nh-q button{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:calc(11px*var(--fs));color:var(--sub)}
.nh-q button i{width:48px;height:48px;border-radius:50%;background:var(--card);display:flex;align-items:center;justify-content:center;color:var(--txt)}
.nh-q .ico,.nh-fc .ico{width:21px;height:21px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.nh-fc{display:flex;align-items:center;gap:10px;padding:10px 12px}
.nh-fc>i{width:36px;height:36px;border-radius:50%;background:var(--bg);display:flex;align-items:center;justify-content:center}
.nh-al{display:flex;align-items:center;gap:10px;width:100%;text-align:left;padding:10px 14px;border-radius:20px;background:var(--card);border:1px solid var(--blue);color:var(--txt)}
.nh-al b{display:block;font-size:calc(13px*var(--fs))}.nh-al span{font-size:calc(11px*var(--fs));color:var(--sub)}
.nh-hero svg .f{transition:none;animation:nhfill 1.8s ease-out}
@keyframes nhfill{from{stroke-dashoffset:300}}
@keyframes nhdraw{from{stroke-dashoffset:200}to{stroke-dashoffset:0}}
@keyframes nhsway{from{transform:rotate(-4deg)}to{transform:rotate(4deg)}}
@keyframes nhlive{50%{opacity:.25}}
@keyframes nhup{from{opacity:0;transform:translateY(12px)}}
@keyframes nhbar{from{width:0}}
@media (prefers-reduced-motion:reduce){.or *{animation:none!important}}
`;document.head.appendChild(st)}
const ring=(r,col,p)=>{const C=Math.round(6.2832*r);return `<circle cx="55" cy="55" r="${r}" stroke="var(--sep)"/><circle cx="55" cy="55" r="${r}" class="f" stroke="${col}" stroke-dasharray="${C}" stroke-dashoffset="${Math.round(C*(1-Math.max(0,Math.min(1,p))))}"/>`};
function orbitHome(){const el=$('#home');if(!el)return;try{setVars8()}catch(e){}el.className='or-home';el.innerHTML='<div class="or">'+orbitHTML()+'</div>'}
function orbitHTML(){
  const now=new Date(),td=ymd(now),L=loadLog(),days=new Set(L.map(x=>x.d));
  const done=L.filter(x=>x.d===td).length,left=tasks.filter(t=>!t.done&&['Overdue','Today'].includes(group(t))).length,tot=done+left,pr=tot?done/tot:0;
  const od=tasks.filter(t=>!t.done&&!t.repeat&&t.date&&!t.any&&t.date<td).length;
  let rem=0,inc=0;try{const c=mCalc(mkey());inc=c.income;rem=Math.max(0,c.remaining)}catch(e){}
  const ms=+S.monthStart||1,d0=new Date(now.getFullYear(),now.getMonth(),now.getDate()),end=new Date(d0.getFullYear(),d0.getMonth()+(d0.getDate()>=ms?1:0),ms),dl=Math.max(1,Math.round((end-d0)/864e5)),pd=Math.floor(rem/dl),bp=inc>0?rem/inc:0;
  let fm=0;try{fm=jget('tf_focuslog',[]).filter(x=>x.d===td).reduce((a,x)=>a+(+x.min||0),0)}catch(e){}
  let gl=1,gp=0,gh=0;try{const g=gdLoad();gl=g.lv||1;const P=g.plant,sp=P&&GSP[P.sp];gh=!!P;gp=P&&sp?Math.min(1,P.gp/sp.need):0}catch(e){}
  const sk=stats().streak,nm=(S.name||'').trim().split(' ')[0],h=now.getHours();
  const greet=(h<12?'Good morning':h<17?'Good afternoon':'Good evening')+(nm?',<br>'+esc(nm):''),dt=now.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'});
  const wd=(now.getDay()+6)%7,wk='MTWTFSS'.split('').map((c,i)=>{const k=ymd(addDays(now,i-wd));return `<div>${c}<i class="${k===td?'n':''}${days.has(k)&&k!==td?'d':''}"></i></div>`}).join('');
  let al='';try{const a=smart8([],[]);if(a)al=`<button class="nh-al" ${a.a}><span><b>${esc(a.t)}</b>${esc(a.s||'')}</span></button>`}catch(e){}
  const n=nextInfo8(),nxt=n?`<p class="nh-t"><span class="nh-dot"></span>Next up · ${esc(n.txt)}</p><p class="nh-b" data-nx8="${n.t.id}" style="margin:3px 0 8px;line-height:1.2">${esc(n.t.title)}</p><button class="nh-pl" data-nhdone="${n.t.id}">${ic('check')}Done</button>`:`<p class="nh-t"><span class="nh-dot"></span>Next up</p><p class="nh-b" style="margin:3px 0 4px;line-height:1.2">You’re all caught up</p><p class="nh-t">Nothing left for today</p>`;
  const k=.55+.45*gp;
  const Q=(a,i,l)=>`<button ${a}><i>${ic(i)}</i>${l}</button>`;
  return `<div class="nh-hd"><div><p class="nh-t">${dt}${od?` · <a data-hgo="today" style="color:var(--orange)">${od} overdue</a>`:''}</p><h2>${greet}</h2><span class="nh-chip">${ic('flame')}${sk>0?sk+'-day streak':'Start your streak today'}</span></div><button class="nh-av" data-hgo="settings" aria-label="Profile">${esc((nm||'U')[0].toUpperCase())}</button></div>
${al}
<div class="nh-c nh-hero" style="padding:14px"><div style="display:flex;align-items:center;gap:12px"><button data-hgo="today" aria-label="Open tasks" style="position:relative;width:96px;height:96px;flex:none"><svg viewBox="0 0 110 110" width="96" height="96"><g fill="none" stroke-width="9" stroke-linecap="round" transform="rotate(-90 55 55)">${ring(46,'var(--blue)',pr)}${ring(34,'var(--txt)',bp)}</g></svg><span style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:calc(17px*var(--fs));font-weight:600">${Math.round(pr*100)}%</span></button><div style="flex:1;min-width:0">${nxt}</div></div><div class="nh-wk">${wk}</div></div>
<div class="nh-r"><button class="nh-c" data-hgo="money" style="animation-delay:.2s"><p class="nh-t">Safe to spend today</p><p class="nh-b">${inc>0?inr(pd):'–'}</p><div class="nh-bar"><i style="width:${Math.round(bp*100)}%"></i></div><p class="nh-t">${inc>0?Math.round(bp*100)+'% of budget left':'Set a budget'}</p></button>
<button class="nh-c" data-hgd="1" style="animation-delay:.2s"><p class="nh-t">Garden · Lv ${gl}</p><svg viewBox="0 0 70 46" width="100%" height="46"><g style="transform-origin:35px 46px;animation:nhsway 3s ease-in-out infinite alternate"><g transform="translate(35 46) scale(${k.toFixed(2)}) translate(-35 -46)"><path d="M35 46V14" stroke="var(--blue)" stroke-width="3" stroke-linecap="round"/><path d="M35 26c0-8 6-12 15-12 0 8-6 12-15 12zM35 34c0-6-5-9-13-9 0 6 5 9 13 9z" fill="var(--blue)"/></g></g></svg><p class="nh-t">${gh?Math.round(gp*100)+'% grown':'Plant a seed'}</p></button></div>
<button class="nh-c nh-fc" data-hx="ft" style="animation-delay:.3s"><i>${ic('timer')}</i><span style="flex:1"><b class="nh-b" style="font-size:calc(15px*var(--fs));display:block">Focus 25:00</b><span class="nh-t">${fm} min done today</span></span><span style="font-size:20px">▶</span></button>
<div class="nh-q">${Q('data-hgo="notes"','note','Notes')}${Q('data-hgo="wallet"','wallet','Wallet')}${Q('data-hgo="remember"','save','Saved')}${Q('data-hx="hb"','flame','Habits')}${Q('data-hgo="progress"','chart','Stats')}</div>`;
}
renderHome=function(){const el=$('#home');if(!el)return;try{ensureMonth();syncCarry(mkey())}catch(e){}try{orbitHome()}catch(e){console.error(e)}};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-nhdone]');if(!b)return;e.stopPropagation();const t=tasks.find(x=>x.id===b.dataset.nhdone);if(!t||t.done)return;buzz('ok');pushUndo('Task completed');logDone(t);t.done=true;Store.save(tasks);dver++;render();try{dayDone()}catch(x){}},true);
saveS();applyTheme();
if(tab==='home'){dver++;renderHome()}
/* ===== Tasks v23: double-tap safe, and un-ticking a task removes today's "done" record ===== */
function toggleDone(t,row){
  if(row.dataset.tg)return;row.dataset.tg='1';
  const was=t.done,ck=row.querySelector('.chk');
  buzz(was?'tap':'ok');ck.classList.toggle('on');ck.classList.add('pop');row.classList.toggle('done');
  setTimeout(()=>{
    pushUndo(was?'Marked not done':'Task completed');
    if(!was)logDone(t);
    else{const L=loadLog(),td=ymd(new Date());for(let j=L.length-1;j>=0;j--)if(L[j].id===t.id&&L[j].d===td){L.splice(j,1);saveLog(L);break}}
    t.done=!was;Store.save(tasks);render();if(t.done)try{dayDone()}catch(e){}
  },300);
  if(!was)burst(ck);
}
