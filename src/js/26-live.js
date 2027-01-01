/* ===== three live touches: receipt print, magnet assign, skyline ===== */
{
const still=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||document.body.classList.contains('noanim');
const money=$('#money'),prog=$('#progress');

/* receipt print: an entry seen for the first time slides out like paper */
const seen=new Set(M.tx.map(t=>t.id).concat(cashLog().map(e=>e.id)));
const print=()=>{
  money.querySelectorAll('.wv-a .wv-card[data-tx],.wv-a .wv-card[data-ced]').forEach(el=>{
    const id=el.dataset.tx||el.dataset.ced;if(seen.has(id)||!el.offsetParent)return;seen.add(id);
    if(still())return;
    el.classList.add('rcpt');
    el.animate([{clipPath:'inset(0 0 100% 0)',transform:'translateY(-22px)'},{clipPath:'inset(0 0 45% 0)',transform:'translateY(-10px)',offset:.4},{clipPath:'inset(0 0 40% 0)',transform:'translateY(-9px)',offset:.52},{clipPath:'inset(0 0 0 0)',transform:'none'}],{duration:900,easing:'ease-out'});
    setTimeout(()=>el.classList.remove('rcpt'),2200);
  });
};

/* magnet assign: drag the unassigned money onto a folder */
const chip=()=>{
  const env=money.querySelector('.wv-p .wv-env');if(!env||money.querySelector('.mg-chip')||!M.months[mSel])return;
  const c=mCalc(mSel),un=Math.floor(c.income-sum(c.bs,x=>x.al));
  if(un<1||c.mo.locked||!c.bs.length)return;
  const b=document.createElement('button');b.className='mg-chip';b.dataset.noswipe='';b.textContent=`${inr(un)} · drag onto a folder`;
  env.before(b);
  let from=null,over=null;
  const mark=t=>{if(over===t)return;if(over)over.classList.remove('mg-pull');over=t;if(t){t.classList.add('mg-pull');buzz(8)}};
  const home=()=>{mark(null);from=null;b.style.transform=''};
  b.addEventListener('pointerdown',e=>{from={x:e.clientX,y:e.clientY};b.setPointerCapture(e.pointerId);b.classList.add('go')});
  b.addEventListener('pointermove',e=>{
    if(!from)return;let dx=e.clientX-from.x,dy=e.clientY-from.y;
    const t=[...env.querySelectorAll('button')].find(f=>{const r=f.getBoundingClientRect();return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom})||null;
    mark(t);
    if(t){const r=t.getBoundingClientRect(),q=b.getBoundingClientRect();b.dataset.tx0=dx;const m=new DOMMatrix(b.style.transform);dx+=((r.left+r.width/2)-(q.left-m.m41+q.width/2)-dx)*.6;dy+=((r.bottom-6)-(q.top-m.m42+q.height/2)-dy)*.6}
    b.style.transform=`translate(${dx}px,${dy}px) scale(${t?.62:1})`;
  });
  b.addEventListener('pointercancel',()=>{b.classList.remove('go');home()});
  b.addEventListener('pointerup',async()=>{
    b.classList.remove('go');const t=over;if(!t){home();return}
    const id=t.dataset.bk,k=mSel,name=(M.buckets.find(x=>x.id===id)||{}).name;
    const v=await tfPrompt(`How much for ${name}? (up to ${inr(un)})`,String(un));
    home();const n=Math.min(un,Math.round(+v*100)/100);if(!(n>0))return;
    allocAdj(id,k,n);saveM();renderMoney();
    const f=money.querySelector(`.wv-env button[data-bk="${id}"]`);
    if(f&&!still()){f.animate([{transform:'scale(1.08)'},{transform:'scale(.96)'},{transform:'none'}],{duration:420});
      const ring=money.querySelector('.wv-p svg');if(ring)ring.animate([{transform:'rotate(-40deg) scale(.9)',opacity:.4},{transform:'none',opacity:1}],{duration:600,easing:'cubic-bezier(.2,1.3,.4,1)'})}
    flash(`${inr(n)} added to ${name}`,'Undo',()=>{allocAdj(id,k,-n);saveM();renderMoney()});
  });
};
new MutationObserver(()=>{chip();print()}).observe(money,{childList:true,subtree:true,attributes:true,attributeFilter:['data-mpg']});

/* skyline: buildings rise when Stats opens or the view changes */
let shown='';
const io=new IntersectionObserver(es=>es.forEach(en=>{
  if(!en.isIntersecting)return;io.unobserve(en.target);if(shown===ST.v)return;shown=ST.v;if(still())return;
  en.target.querySelectorAll('i').forEach((el,i)=>el.animate([{transform:'scaleY(0)'},{transform:'scaleY(1.06)',offset:.8},{transform:'none'}],{duration:600,delay:i*(ST.v==='m'?18:70),easing:'ease-out',fill:'backwards'}));
}),{threshold:.3});
new MutationObserver(()=>{const s=prog.querySelector('.st-bars');if(s)io.observe(s)}).observe(prog,{childList:true});
document.addEventListener('click',e=>{if(!e.target.closest('#progress'))shown=''},true);
}
