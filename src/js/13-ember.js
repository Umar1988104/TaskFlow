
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
