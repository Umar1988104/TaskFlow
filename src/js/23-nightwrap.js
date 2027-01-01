/* ===== Night wrap: the day on swipeable cards ===== */
function ntwrapData(){
  const d=ymd(new Date()),tm=ymd(addDays(new Date(),1));
  const done=[...new Set(loadLog().filter(x=>x.d===d).map(x=>x.id))].map(id=>tasks.find(t=>t.id===id)).filter(Boolean);
  const exp=M.tx.filter(t=>t.date===d&&t.kind!=='inc'&&!t.mv&&!t.lr).concat(cashLog().filter(e=>e.date===d&&e.amt<0&&!e.mv).map(e=>({desc:e.desc,amt:-e.amt})));
  const next=tasks.filter(t=>!t.done&&t.date===tm).sort((a,b)=>String(a.time||'99').localeCompare(String(b.time||'99')))[0];
  let left=0;try{left=mCalc(mkey()).remaining+cashBal()}catch(e){}
  return{done,exp,spent:sum(exp,t=>+t.amt||0),left,next};
}
function ntwrapClose(){const o=$('#ntwrap');if(o)o.remove()}
function ntwrapOpen(){
  ntwrapClose();const r=ntwrapData(),li=(a,b)=>`<p><span>${esc(a)}</span><b>${b}</b></p>`;
  const cards=[
    ['You did',r.done.length+(r.done.length===1?' task':' tasks'),r.done.slice(0,6).map(t=>li(t.title,'✓')).join('')||'<p>A quiet day. Tomorrow is a fresh start.</p>'],
    ['You spent',inr(r.spent),r.exp.slice().sort((a,b)=>b.amt-a.amt).slice(0,6).map(t=>li(t.desc||'Expense',inr(+t.amt))).join('')||'<p>Nothing spent today.</p>'],
    ['Money left',inr(r.left),'<p>Online and cash together.</p>'],
    ['Tomorrow starts with',r.next?esc(r.next.title):'A free morning',r.next&&r.next.time?`<p>At ${esc(r.next.time)}</p>`:'<p>Good night.</p>']];
  const o=document.createElement('div');o.id='ntwrap';o.setAttribute('role','dialog');o.setAttribute('aria-label','Night wrap');
  o.innerHTML=`<button class="ntwrap-x" aria-label="Close">✕</button><div class="ntwrap-s" data-noswipe>${cards.map(c=>`<section><div class="ntwrap-c"><small>${c[0]}</small><h2>${c[1]}</h2>${c[2]}</div></section>`).join('')}</div><div class="ntwrap-d">${cards.map((c,i)=>`<i class="${i?'':'on'}"></i>`).join('')}</div>`;
  document.body.appendChild(o);
  const s=o.querySelector('.ntwrap-s');s.addEventListener('scroll',()=>{const n=Math.round(s.scrollLeft/s.clientWidth);o.querySelectorAll('.ntwrap-d i').forEach((x,i)=>x.classList.toggle('on',i===n))},{passive:true});
  o.querySelector('.ntwrap-x').addEventListener('click',()=>history.back());
  ['touchstart','touchend','pointerdown'].forEach(n=>o.addEventListener(n,e=>e.stopPropagation()));
  history.pushState(Object.assign({},history.state,{ntwrap:1}),'');
}
addEventListener('popstate',()=>{if(!(history.state&&history.state.ntwrap))ntwrapClose()});
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-ntwrap]'))ntwrapOpen()});
