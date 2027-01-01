
/* ===== Wave bar · Money Activity (Stream) · Money Plan (Envelopes) ===== */
{
  const nav=document.querySelector('.tabs');
  if(nav){
    const bg=document.createElement('span'),bub=document.createElement('span');
    bg.className='wv-bg';bg.innerHTML='<i class="wv-l"></i><span class="wv-n"><svg viewBox="0 0 100 34"><path d="M0 0C25 0 25 34 50 34S75 0 100 0V34H0Z"/></svg><span class="wv-lid"><i></i></span></span><i class="wv-r"></i><i class="wv-rip"></i>';
    bub.className='wv-bub';bg.setAttribute('aria-hidden','true');bub.setAttribute('aria-hidden','true');nav.prepend(bg);nav.appendChild(bub);
    const[L,N,R,RIP]=bg.children,lid=N.querySelector('.wv-lid i');
    let cur=null,anims=[],timers=[];
    const still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||document.body.classList.contains('noanim');
    const cx=b=>b.offsetLeft+b.offsetWidth/2,T=(x,y,sx=1,sy=1)=>`translate(${(x-28).toFixed(1)}px,${(y-28).toFixed(1)}px) scale(${sx},${sy})`;
    const notch=x=>{N.style.transform=`translateX(${x-50}px)`;L.style.transform=`translateX(${x-49.5-nav.clientWidth}px)`;R.style.transform=`translateX(${x+49.5}px)`};
    const now=()=>{const m=new DOMMatrix(getComputedStyle(bub).transform);return m.m41+28};
    const stop=()=>{anims.forEach(a=>a.cancel());timers.forEach(clearTimeout);anims=[];timers=[]};
    const run=(el,k,o)=>anims.push(el.animate(k,Object.assign({fill:'backwards'},o)));
    const place=force=>{
      const b=nav.querySelector('button.on:not(.tab-add)');if(!b||!b.offsetWidth)return;
      if(b===cur&&!force)return;
      const to=cx(b),first=!cur,from=first?to:now(),moved=b!==cur;cur=b;stop();
      const icon=b.querySelector('svg').outerHTML;
      bub.style.transform=T(to,4);
      if(first||!moved||still()){bub.innerHTML=icon;notch(to);if(moved&&!first)run(bub,[{opacity:0},{opacity:1}],{duration:180});return}
      /* squash, jump in an arc, stretch, land, bounce: sampled once, then run by the compositor */
      const D=560,K=[],lift=34+Math.min(30,Math.abs(to-from)/8);
      for(let i=0;i<=34;i++){
        const t=i/34;let x=from,y=4,sx=1,sy=1;
        if(t<.12){const p=Math.sin(t/.12*Math.PI/2);sx=1+.16*p;sy=1-.18*p;y=4+5*p}
        else if(t<.72){const p=(t-.12)/.6,e=p*p*(3-2*p),h=Math.sin(Math.PI*p);x=from+(to-from)*e;y=4-lift*h;const v=Math.abs(Math.cos(Math.PI*p));sx=1-.1*v;sy=1+.12*v}
        else{const p=(t-.72)/.28,w=Math.cos(p*Math.PI*2.5)*(1-p);x=to;sx=1+.2*w;sy=1-.2*w;y=4+6*w}
        K.push({transform:T(x,y,sx.toFixed(3),sy.toFixed(3)),offset:t});
      }
      run(bub,K,{duration:D});
      notch(from);
      run(lid,[{transform:'translateY(100%)'},{transform:'translateY(0)'}],{duration:170,fill:'forwards'});
      timers.push(setTimeout(()=>{notch(to);run(lid,[{transform:'translateY(0)'},{transform:'translateY(100%)'}],{duration:230,easing:'cubic-bezier(.3,1.5,.5,1)'})},D*.55));
      timers.push(setTimeout(()=>{bub.innerHTML=icon},D*.4));
      run(RIP,[{transform:`translateX(${to-50}px) scaleX(.4)`,opacity:.9},{transform:`translateX(${to-50}px) scaleX(2.2)`,opacity:0}],{duration:380,delay:D*.72});
      timers.push(setTimeout(()=>{anims.forEach(a=>{if(a.effect.target===lid)a.cancel()})},D+80));
    };
    let x0=null,drag=false;
    nav.addEventListener('pointerdown',e=>{x0=e.clientX;drag=false});
    nav.addEventListener('pointermove',e=>{if(x0===null||!e.buttons||!drag&&Math.abs(e.clientX-x0)<10)return;drag=true;stop();const x=Math.min(nav.clientWidth-30,Math.max(30,e.clientX-nav.getBoundingClientRect().left));bub.style.transform=T(x,4,1.08,.94);notch(x)});
    ['pointerup','pointercancel'].forEach(n=>nav.addEventListener(n,()=>{x0=null;if(drag){drag=false;setTimeout(()=>place(true),40)}}));
    new MutationObserver(()=>place()).observe(nav,{subtree:true,attributes:true,attributeFilter:['class']});
    if(window.ResizeObserver)new ResizeObserver(()=>place(true)).observe(nav);
    setTimeout(()=>place(true),100);
  }
}

const WV={f:'',day:''};
const wvD=s=>new Date(s+'T00:00:00');
function wvStream(el,c,k){
  const[a,b]=mrange(k),today=ymd(new Date()),yest=ymd(addDays(new Date(),-1));
  if(WV.f&&WV.f!=='cash'&&!c.bs.some(x=>x.bk.id===WV.f))WV.f='';
  const out=t=>t.kind!=='inc'&&!t.mv,days=[];for(let d=wvD(a);ymd(d)<=b;d.setDate(d.getDate()+1))days.push(ymd(d));
  const cs=cashIn(k).filter(e=>!e.mv).map(e=>({id:e.id,date:e.date,desc:e.desc,b:e.b||'',amt:Math.abs(e.amt),kind:e.amt>0?'inc':'exp',cash:1})),all=c.tx.concat(cs),spent=c.spent+cashSpent(k),tot=days.map(d=>sum(all.filter(t=>t.date===d&&out(t)),t=>t.amt)),mx=Math.max(1,...tot);
  const prev=mCalc(prevKey(k)).spent+cashSpent(prevKey(k)),diff=prev>0?Math.round((spent-prev)*100/prev):null;
  const list=all.filter(t=>!WV.f||(WV.f==='cash'?t.cash:t.b===WV.f)).sort((x,y)=>y.date.localeCompare(x.date));
  const row=t=>{
    const bk=t.b&&bkOf(t.b),ac=accOf(t.acc||(bk&&bk.acc)),inc=t.kind==='inc',lock=t.mv||t.lr;
    const col=inc?'var(--mint)':(bk&&bk.color)||'#8C8F9C';
    const n=parseInt(String(t.id).slice(0,-3),36),d0=new Date(n),tm=n>1e12&&ymd(d0)===t.date?d0.toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'}):'';
    const meta=[inc?(t.cash?'Cash added':'Income'):bk?bk.name:t.mv?'Moved':t.cash?'':'No folder',t.cash?'Cash':ac&&ac.name,tm].filter(Boolean).map(esc).join(' · ');
    const card=`<span><b>${esc(t.desc||(inc?'Income':'Expense'))}</b><small>${meta}</small></span><strong class="${inc?'in':''}">${inc?'+':'−'}${inr(Math.abs(t.amt))}</strong>`;
    return `<div class="wv-row"><i class="wv-ic" style="--c:${col}">${ic(inc||t.cash?'cash':'wallet')}</i>${lock?`<div class="wv-card">${card}</div>`
      :`<div class="wv-sw" data-noswipe><button class="wv-card" data-${t.cash?'ced':'tx'}="${t.id}">${card}</button><button class="wv-ed" data-${t.cash?'ced':'wved'}="${t.id}">Edit</button><button class="wv-del" data-${t.cash?'cdel':'wvdel'}="${t.id}">Delete</button></div>`}</div>`;
  };
  let h='',last='';
  list.forEach(t=>{
    if(t.date!==last){
      last=t.date;const day=list.filter(x=>x.date===last&&!x.mv),net=sum(day,x=>x.kind==='inc'?x.amt:-x.amt);
      const nm=wvD(last).toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});
      h+=`<div class="wv-day" data-d="${last}"><b>${last===today?'Today · ':last===yest?'Yesterday · ':''}${nm}</b><span>${net<0?'−':'+'}${inr(Math.abs(net))}</span></div>`;
    }
    h+=row(t);
  });
  const box=document.createElement('div');box.className='wv wv-a';box.dataset.mp='a';
  box.innerHTML=`<div class="wv-top"><div><small>Spent · ${mname(k)}</small><b class="wv-big">${inr(spent)}</b></div>${diff===null?'':`<em class="${diff>0?'up':''}">${diff>0?'↑':'↓'} ${Math.abs(diff)}% vs last month</em>`}</div>
<div class="wv-rib" data-noswipe aria-label="Spending by day">${days.map((d,i)=>`<i data-d="${d}" class="${d===today?'now':d>today?'fut':''}" style="height:${tot[i]?Math.max(10,tot[i]/mx*100):5}%"></i>`).join('')}<span class="wv-tip" hidden></span></div>
<div class="wv-ax"><span>${fmd(a)}</span><span>${fmd(b)}</span></div>
<div class="wv-chips" data-noswipe>${[{id:'',name:'All'},{id:'cash',name:'Cash',color:'#0E9F78'}].concat(c.bs.map(x=>x.bk)).map(f=>`<button data-wvf="${f.id}" class="${WV.f===f.id?'on':''}">${f.color?`<i style="--c:${f.color}"></i>`:''}${esc(f.name)}</button>`).join('')}</div>
<div class="wv-list">${h||'<p class="wv-none">Nothing here yet. Tap + to add an expense.</p>'}</div>`;
  const rib=box.querySelector('.wv-rib'),tip=box.querySelector('.wv-tip');
  const scrub=e=>{
    const r=rib.getBoundingClientRect(),i=Math.max(0,Math.min(days.length-1,Math.floor((e.clientX-r.left)/r.width*days.length))),d=days[i];
    tip.hidden=false;tip.textContent=fmd(d)+' · '+inr(tot[i]);tip.style.left=Math.max(14,Math.min(86,(i+.5)/days.length*100))+'%';
    rib.querySelectorAll('i').forEach((x,j)=>x.classList.toggle('sel',j===i));
    if(d===WV.day)return;WV.day=d;
    const g=[...box.querySelectorAll('.wv-day')].find(x=>x.dataset.d<=d);
    if(g)window.scrollTo(0,Math.max(0,g.getBoundingClientRect().top+scrollY-rib.getBoundingClientRect().bottom-12));
  };
  rib.addEventListener('pointerdown',e=>{try{rib.setPointerCapture(e.pointerId)}catch(x){}scrub(e)});
  rib.addEventListener('pointermove',e=>{if(e.buttons)scrub(e)});
  let x0=0,y0=0,sw=null,moved=false;
  box.addEventListener('pointerdown',e=>{sw=e.target.closest('.wv-sw');x0=e.clientX;y0=e.clientY;moved=false});
  box.addEventListener('pointermove',e=>{
    if(!sw||!e.buttons)return;const dx=e.clientX-x0;
    if(Math.abs(dx)<24||Math.abs(dx)<Math.abs(e.clientY-y0))return;
    moved=true;box.querySelectorAll('.wv-sw.open').forEach(s=>s!==sw&&s.classList.remove('open'));sw.classList.toggle('open',dx<0);
  });
  box.addEventListener('click',e=>{if(moved){moved=false;e.stopPropagation();e.preventDefault()}},true);
  el.appendChild(box);
  {const f=box.querySelector('.wv-chips')||box.firstElementChild;if(f)f.insertAdjacentHTML('afterend',smAgain())}
}
function wvPlan(el,c,k){
  const B=c.bs,un=c.unassigned,L=M.goals||[],C=2*Math.PI*40;
  const col=x=>x.bk.color||'#F2336F',base=Math.max(1,c.income,c.alloc);
  let off=0;const arcs=B.filter(x=>x.al>0).map(x=>{const len=x.al/base*C,s=`<circle cx="50" cy="50" r="40" style="stroke:${col(x)}" stroke-dasharray="${len.toFixed(1)} ${(C-len).toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}"/>`;off+=len;return s}).join('');
  const short=n=>S.hideAmt?'••••':n>=1000?'₹'+Math.round(n/100)/10+'k':'₹'+Math.round(n);
  const save=B.find(x=>x.bk.type==='save'),past=[c.spent+cashSpent(k)];let p=k;for(let i=0;i<2;i++){p=prevKey(p);const v=(M.months[p]?mCalc(p).spent:0)+cashSpent(p);if(v)past.push(v)}
  const goal=3*sum(past,v=>v)/past.length,tip=save&&un>=1&&!c.mo.locked?Math.round(Math.max(0,Math.min(un,goal-save.rem))):0;
  const sim=msSimilar(),opts=M.buckets.map(b=>`<option value="${b.id}">${esc(b.name)}</option>`).join('');
  const box=document.createElement('div');box.className='wv wv-p';box.dataset.mp='p';
  box.innerHTML=`<div class="wv-ring"><div class="wv-donut"><svg viewBox="0 0 100 100"><circle class="rest" cx="50" cy="50" r="40"/>${arcs}</svg><div><b>${short(c.alloc)}</b><small>Planned</small></div></div>
<div><small>${un<0?'Over-assigned':'Left to assign'}</small><b class="wv-big${un<0?' neg':''}">${inr(Math.abs(un))}</b><p>of ${inr(c.income)} income.</p><button class="wv-pri" data-ma="budget">Assign +</button>${un>=1&&c.bs.some(z=>!z.al&&((M.months[prevKey(k)]||{}).alloc||{})[z.bk.id]>0)?'<button class="wv-more" data-sm="same">Same as last month</button>':''}</div></div>
<div class="wv-h"><h3>Folders</h3>${B.length>1?'<button data-mso>Merge</button>':''}<button data-ma="budget">+ New</button></div>
${sim?`<div class="ms-ask"><b>“${esc(sim[0].name)}” and “${esc(sim[1].name)}” look alike</b><div><button class="wv-pri" data-msm="${sim[0].id}|${sim[1].id}">Merge</button><button data-msk="${sim[1].id}${sim[0].id}">Keep separate</button></div></div>`:''}
<div class="ms-merge" hidden><label>Move everything from<select data-msf>${opts}</select></label><label>into<select data-mst>${opts}</select></label><button class="wv-pri" data-msgo>Merge folders</button></div>
<div class="wv-env">${B.map(x=>`<button data-bk="${x.bk.id}"><span><i style="--c:${col(x)}"></i>${esc(x.bk.name)}</span><b>${inr(x.al)}</b><u><i style="width:${x.al>0?Math.min(100,x.sp/x.al*100):x.sp?100:0}%;--c:${x.sp>x.al?'var(--red)':col(x)}"></i></u><small>${inr(x.sp)} spent</small></button>`).join('')||'<p class="wv-none">No folders yet. Tap + New.</p>'}</div>
<div class="wv-h"><h3>Goals</h3><button data-ma="goals">+ New</button></div>
<div class="wv-goals" data-noswipe>${L.map(g=>`<button data-ma="goals"><i class="wv-pc" style="--p:${goalPct(g)}"><em>${goalPct(g)}%</em></i><b>${esc(g.name)}</b><small>${inr(g.saved||0)} of ${inr(g.target)}</small></button>`).join('')||'<p class="wv-none">Save towards something: tap + New.</p>'}</div>
<div class="wv-h"><h3>Tools</h3></div>
<div class="wv-tools">${[['budget','wallet','Accounts'],['subs','repeat','Subscriptions'],['report','chart','Reports']].map(t=>`<button data-ma="${t[0]}">${ic(t[1])}<span>${t[2]}</span></button>`).join('')}</div>
<button class="wv-more" data-wvmore>More tools</button>
<div class="wv-tools" hidden>${[['income','plus','Add income'],['move','swap','Move folders'],['xf','cash','Cash and account'],['ck','cash','Cash book'],['rn','scale','Match balance'],['recur','clock','Recurring'],['wish','bag','Planned buys'],['loan','bank','Loans'],['udhar','split','Udhar'],['cal','cal','Calendar'],['all','list','All expenses']].map(t=>`<button data-ma="${t[0]}">${ic(t[1])}<span>${t[2]}</span></button>`).join('')}</div>
${(M.loans||[]).length?`<div class="wv-h"><h3>Loans</h3></div><div class="ms-list">${msLoans()}</div>`:''}
${tip?`<div class="wv-h"><h3>Unassigned tip</h3></div><button class="wv-tipc" data-wvsave="${save.bk.id}" data-v="${tip}">${ic('target')}<span><b>Keep 3 months safe</b><small>Move ${inr(tip)} of the ${inr(un)} into ${esc(save.bk.name)}?</small></span></button>`:''}`;
  el.appendChild(box);
}
$('#money').addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.ced){openSheet('cs');drawCash();setTimeout(()=>{const x=document.querySelector(`#cs-list [data-kd="${d.ced}"]`);if(x)x.closest('.srow').click()},60)}
  else if(d.cdel)delCash(d.cdel);
  else if(d.mny)$('#meye').click();
  else if(d.wvf!==undefined){WV.f=d.wvf;renderMoney()}
  else if(d.wved)openExp(d.wved);
  else if(d.wvdel){openExp(d.wvdel);$('#mx-del').click()}      /* same confirm, trash and Undo as the sheet */
  else if(d.wvmore!==undefined){const g=$('#money .wv-p .wv-more+.wv-tools');g.hidden=!g.hidden}
  else if(d.wvsave){
    const v=+d.v,bk=bkOf(d.wvsave);
    if(await tfConfirm('Move '+inr(v)+' into '+bk.name+'?')){const mo=M.months[mSel];mo.alloc[bk.id]=(+mo.alloc[bk.id]||0)+v;saveM();renderMoney()}
  }
});
/* hold a folder, then drag it over another to reorder */
{let h=0,id='',el=null;const m=$('#money'),end=()=>{clearTimeout(h);if(el){el.classList.remove('drag');el=null;saveM();setTimeout(renderMoney,30)}};
m.addEventListener('pointerdown',e=>{const b=e.target.closest('.wv-env button');if(!b)return;h=setTimeout(()=>{el=b;id=b.dataset.bk;b.classList.add('drag');buzz(10)},450)});
m.addEventListener('pointermove',e=>{if(!el){return}const o=document.elementFromPoint(e.clientX,e.clientY),t=o&&o.closest('.wv-env button');if(!t||t===el)return;const L=M.buckets,i=L.findIndex(x=>x.id===id),j=L.findIndex(x=>x.id===t.dataset.bk);if(i<0||j<0)return;L.splice(j,0,L.splice(i,1)[0]);i<j?t.after(el):t.before(el)});
m.addEventListener('touchmove',e=>{if(el)e.preventDefault()},{passive:false});
['pointerup','pointercancel'].forEach(n=>m.addEventListener(n,end));}
