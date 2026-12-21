
/* ===== Ember motion helpers (Part 1) =====
   One place for the shared curves, durations and the rule that only
   transform, opacity, filter (blur) and clip-path are ever animated. */
const EM=(()=>{
  const mq=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
  const SAFE=/^(transform|opacity|filter|clipPath|scale|translate|rotate|offset|easing)$/;
  const E={
    ease:{sheet:'cubic-bezier(.32,.72,0,1)',expo:'cubic-bezier(.16,1,.3,1)',spring:'cubic-bezier(.34,1.56,.64,1)'},
    dur:{tap:120,hover:200,sheet:320,page:520,hero:800},
    step:40,
    /* true when the person asked for less motion, or the app is in no-animation / lite mode */
    reduce(){const b=document.body;return !!(mq.matches||(b&&(b.classList.contains('noanim')||b.classList.contains('lite'))))},
    /* Web Animations wrapper. Unsafe properties are dropped; reduced motion becomes a short fade. */
    anim(el,frames,opts){
      if(!el||!el.animate)return null;
      if(E.reduce())return el.animate([{opacity:0},{opacity:1}],{duration:90,easing:'linear'});
      const clean=frames.map(f=>{const o={};for(const k in f)if(SAFE.test(k))o[k]=f[k];return o});
      return el.animate(clean,Object.assign({duration:E.dur.sheet,easing:E.ease.expo,fill:'backwards'},opts));
    },
    /* staggered entrance for a list of elements */
    enter(list,opts){
      [...list].forEach((el,i)=>E.anim(el,[{opacity:0,transform:'translateY(10px)'},{opacity:1,transform:'none'}],
        Object.assign({delay:i*E.step,duration:E.dur.page},opts)));
    }
  };
  return E;
})();
window.EM=EM;

/* Tab bar accessibility: icon-only tabs still need names, and the current page should be announced. */
{
  const tabs=document.querySelector('.tabs');
  if(tabs){
    const sync=()=>tabs.querySelectorAll('button').forEach(b=>{
      const sp=b.querySelector('span');
      if(sp&&!b.getAttribute('aria-label'))b.setAttribute('aria-label',sp.textContent.trim());
      if(b.classList.contains('tab-add'))return;
      if(b.classList.contains('on'))b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
    });
    sync();
    if(window.MutationObserver)new MutationObserver(sync).observe(tabs,{subtree:true,attributes:true,attributeFilter:['class']});
  }
}

/* Cards: cursor spotlight + border glow. Mouse follows the pointer; on touch it blooms where you press. */
{
  const CARD='.eh-c';
  const set=(el,e)=>{const r=el.getBoundingClientRect();el.style.setProperty('--mx',(e.clientX-r.left)+'px');el.style.setProperty('--my',(e.clientY-r.top)+'px')};
  const fine=window.matchMedia&&matchMedia('(hover:hover) and (pointer:fine)').matches;
  let tilt=null;
  document.addEventListener('pointermove',e=>{
    if(EM.reduce()||!e.target.closest)return;
    const el=e.target.closest(CARD);
    if(tilt&&tilt!==el){tilt.classList.remove('lit');tilt.style.transform='';tilt=null}
    if(!el||!fine)return;
    tilt=el;el.classList.add('lit');set(el,e);
    /* subtle tilt for the larger cards only */
    const r=el.getBoundingClientRect();
    if(r.height>110){const x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
      el.style.transform=`perspective(900px) rotateX(${(-y*2.2).toFixed(2)}deg) rotateY(${(x*2.6).toFixed(2)}deg)`}
  },{passive:true});
  document.addEventListener('pointerleave',()=>{if(tilt){tilt.classList.remove('lit');tilt.style.transform='';tilt=null}},true);
  let pressed=null;
  document.addEventListener('pointerdown',e=>{
    if(EM.reduce()||!e.target.closest)return;
    const el=e.target.closest(CARD);if(!el)return;
    pressed=el;el.classList.add('lit');set(el,e);
  },{passive:true});
  const off=()=>{if(pressed){const el=pressed;pressed=null;setTimeout(()=>{if(el!==tilt)el.classList.remove('lit')},260)}};
  ['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,off,{passive:true}));
}

/* First launch: Home's entrance waits for the launch splash to fade, then everything plays at normal speed. */
{
  const root=document.documentElement,L=document.getElementById('launch');
  const off=()=>root.style.setProperty('--boot','0s');
  if(!L||getComputedStyle(L).display==='none'||EM.reduce())off();else setTimeout(off,2400);
}
