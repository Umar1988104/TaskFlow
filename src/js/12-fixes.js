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
/* Premium design: Dark and Light change mode only; one fixed accent is used everywhere. */
function dropPackAccent(){S.accent='#0a84ff';S.accentAuto=false}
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

/* ===== Home v23: one summary screen with quick access to every feature ===== */
{const st=document.createElement('style');st.textContent=`
.or{display:flex;flex-direction:column;gap:12px;height:auto;min-height:0}
body[data-tab=home] #app{padding-bottom:calc(84px + env(safe-area-inset-bottom))!important}
.or-hero{height:auto;padding:14px}.or-hero svg{height:116px;max-height:none}
`;document.head.appendChild(st)}
const ring=(r,col,p)=>{const C=Math.round(6.2832*r);return `<circle cx="80" cy="80" r="${r}" class="or-t"/><circle cx="80" cy="80" r="${r}" class="or-f" stroke="${col}" stroke-dasharray="${C}" stroke-dashoffset="${Math.round(C*(1-Math.max(0,Math.min(1,p))))}"/>`};
function orbitHome(){const el=$('#home');if(!el)return;try{setVars8()}catch(e){}el.className='or-home';el.innerHTML='<div class="or">'+orbitHTML()+'</div>'}
function orbitHTML(){
  const td=ymd(new Date()),done=loadLog().filter(x=>x.d===td).length,left=tasks.filter(t=>!t.done&&['Overdue','Today'].includes(group(t))).length,tot=done+left,pr=tot?done/tot:0;
  let rem=0,inc=0,sp=0,pts='0,34 100,34';
  try{const c=mCalc(mkey());inc=c.income;rem=Math.max(0,c.remaining);sp=M.tx.filter(t=>t.kind!=='inc'&&t.date===td).reduce((a,t)=>a+(+t.amt||0),0);
    const v=[...Array(7)].map((_,i)=>{const k=ymd(addDays(new Date(),i-6));return M.tx.filter(t=>t.kind!=='inc'&&t.date===k).reduce((a,t)=>a+(+t.amt||0),0)}),mx=Math.max(...v);
    pts=v.map((x,i)=>(i*100/6).toFixed(1)+','+(mx?34-x/mx*28:34).toFixed(1)).join(' ')
  }catch(e){}
  const bp=inc>0?rem/inc:0;
  let fm=0;try{fm=jget('tf_focuslog',[]).filter(x=>x.d===td).reduce((a,x)=>a+(+x.min||0),0)}catch(e){}
  const goal=+S.focusGoal||60,k=gdLoad?(()=>{try{return gdLoad()}catch(e){return {lv:1}}})():{lv:1};
  const st=stats(),mxw=Math.max(1,...st.w.map(x=>x.c)),bars=st.w.map((x,i)=>`<i class="${i===6?'td':''}" style="height:${Math.max(12,Math.round(x.c/mxw*100))}%"></i>`).join('');
  const h=new Date().getHours(),nm=(S.name||'').trim().split(' ')[0],hello=(h<12?'Morning':h<17?'Afternoon':'Evening')+(nm?', '+esc(nm):''),dt=new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'});
  const od=tasks.filter(t=>!t.done&&!t.repeat&&t.date&&!t.any&&t.date<td).length;
  const n=nextInfo8(),nx=n?`<button class="or-nx" data-nx8="${n.t.id}"><b><i></i>${esc(n.t.title)}</b><span>${esc(n.txt)}</span></button>`:`<div class="or-nx"><b><i></i>You’re all caught up</b><span>Clear</span></div>`;
  const lg=(c,t,v)=>`<div><i style="background:${c}"></i><span><span class="or-s">${t}</span><b>${v}</b></span></div>`;
  const qi=paths=>`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  let gk=.7,gl='Garden',gs='Tap to open';try{const g=gdLoad(),P=g.plant;if(P&&GSP[P.sp]&&!P.done){const f=Math.min(1,P.gp/GSP[P.sp].need);gk=.6+.4*f;gl='Level '+g.lv;gs=GSP[P.sp].n+' · '+Math.round(f*100)+'%'}else{gl='Level '+g.lv;gs=P&&P.done?'Fully grown':'Plant a seed'}}catch(e){}
  return `<div class="or-hd"><div><h2>${hello}</h2><p>${dt}${od?` · <a data-hgo="today" style="color:#FF9F6B">${od} overdue</a>`:''}</p></div><div><button class="or-av" data-hgo="settings" aria-label="Profile">${esc((nm||'U')[0].toUpperCase())}</button></div></div>
<button class="or-c or-hero" data-hgo="today" style="width:100%"><svg viewBox="0 0 160 160" role="img" aria-label="Today rings">${ring(70,'var(--blue)',pr)}${ring(50,'var(--txt)',bp)}${ring(30,'#7C86A0',Math.min(1,fm/goal))}<text x="80" y="87" text-anchor="middle" fill="var(--txt)" font-size="22" font-weight="700">${done}/${tot}</text></svg><div class="or-lg">${lg('var(--blue)','Tasks done',done+' of '+tot)}${lg('var(--txt)','Money left',inc>0?inr(rem):'Set a budget')}${lg('#7C86A0','Focus',fm+' / '+goal+' min')}</div></button>
${nx}
<div class="or-r"><button class="or-c or-g" data-hgd="1"><div class="or-k">Garden</div><svg viewBox="0 0 70 86" aria-hidden="true"><g transform="translate(35 66) scale(${gk.toFixed(2)}) translate(-35 -66)"><g class="or-sw"><path d="M35 66V32" stroke="var(--blue)" stroke-width="4" stroke-linecap="round"/><path d="M35 44c0-12 10-18 24-18 0 12-10 18-24 18zM35 54c0-9-8-14-20-14 0 9 8 14 20 14z" fill="var(--blue)"/></g></g><path d="M20 66h30l-4 16H24z" fill="#7C86A0"/></svg><div class="or-v" style="font-size:calc(18px*var(--fs))">${esc(gl)}</div><div class="or-s">${esc(gs)}</div></button>
<div class="or-col"><button class="or-c" data-hgo="money"><div class="or-k">Spend today</div><div class="or-v">${inr(sp)}</div><svg class="or-sp" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}"/></svg></button><button class="or-c" data-hgo="progress"><div class="or-k">This week</div><div class="or-bars">${bars}</div></button></div></div>
<div class="or-q"><button data-hq="notes">${qi('<path d="M6 3h9l4 4v14H6zM15 3v5h5M9 12h6M9 16h6"/>')}Note</button><button data-hgo="wallet">${qi('<path d="M3 7h17v12H3zM16 12h4"/>')}Wallet</button><button data-hgo="remember">${qi('<path d="M6 3h12v18l-6-4-6 4z"/>')}Remember</button><button data-hx="ft">${qi('<circle cx="12" cy="13" r="7"/><path d="M12 10v4l3 2M9 3h6"/>')}Focus</button></div>`;
}
renderHome=function(){const el=$('#home');if(!el)return;try{ensureMonth();syncCarry(mkey())}catch(e){}try{orbitHome()}catch(e){console.error(e)}};
if(tab==='home'){dver++;renderHome()}
