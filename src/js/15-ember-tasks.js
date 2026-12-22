
/* =====================================================================
   EMBER · Part 3 · Tasks
   check bloom + confetti, the letters-orbit delete, time rail,
   staggered rows, progress line. Only transform / opacity / blur / clip-path move.
   ===================================================================== */

/* ---------- completion: bloom ring + tiny confetti ---------- */
EM._burstAt=0;
burst=function(chk){
  if(!chk||!chk.getBoundingClientRect||EM.reduce())return;
  EM._burstAt=Date.now();
  const r=chk.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
  const ring=document.createElement('i');ring.className='em-bl';ring.style.left=cx+'px';ring.style.top=cy+'px';document.body.appendChild(ring);
  const ra=ring.animate([{transform:'translate(-50%,-50%) scale(.8)',opacity:.8},{transform:'translate(-50%,-50%) scale(2.7)',opacity:0}],{duration:680,easing:EM.ease.expo});
  ra.onfinish=()=>ring.remove();
  const cols=['#FF7A45','#F2336F','#13C095','#FFC043','#FF6B93'],n=14;
  for(let i=0;i<n;i++){
    const d=document.createElement('i'),w=3+Math.random()*2.6,dot=i%3===0;
    d.className='em-cf';d.style.cssText=`left:${cx}px;top:${cy}px;width:${w}px;height:${dot?w:w*1.9}px;background:${cols[i%cols.length]};border-radius:${dot?'50%':'1.5px'}`;
    document.body.appendChild(d);
    const a=i/n*Math.PI*2+Math.random()*.5,dist=24+Math.random()*26,dx=Math.cos(a)*dist,dy=Math.sin(a)*dist,rot=Math.random()*540-270;
    const an=d.animate([
      {transform:'translate(-50%,-50%) scale(.3) rotate(0deg)',opacity:1},
      {transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(1) rotate(${rot*.5}deg)`,opacity:1,offset:.42},
      {transform:`translate(calc(-50% + ${dx*1.12}px),calc(-50% + ${dy*1.12+24}px)) scale(.6) rotate(${rot}deg)`,opacity:0}
    ],{duration:760+Math.random()*200,easing:EM.ease.expo});
    an.onfinish=()=>d.remove();
  }
};

/* the older ripple adds its own ring; the bloom above replaces it, the dot that flies to the progress ring stays */
{
  const _r=ripple8;
  ripple8=function(){const x=_r.apply(this,arguments);if(Date.now()-EM._burstAt<120)document.querySelectorAll('.rp8').forEach(e=>e.remove());return x};
}

/* ---------- time rail: a small time label to the left of every task card ---------- */
{
  const _box=box;
  const rail=t=>{
    if(t.start){const [h,m]=String(t.start).split(':').map(Number),p=h>=12?'PM':'AM',h12=((h+11)%12)+1;return `${h12}${m?':'+String(m).padStart(2,'0'):''}<small>${p}</small>`}
    return t.any?'Any<small>time</small>':'All<small>day</small>';
  };
  box=function(t,k,virt){
    const h=_box.apply(this,arguments);
    if(typeof h!=='string'||h.indexOf('class="trow')<0)return h;
    return h.replace(/^(<div class="trow[^>]*>)/,'$1<span class="tmr" aria-hidden="true">'+rail(t)+'</span>');
  };
}

/* ---------- the signature delete: letters spring into a ring, orbit and shrink, blur away one by one ---------- */
EM._fxAt=0;
EM.deleteFx=function(o){
  o=o||{};
  const done=()=>{try{o.onCommit&&o.onCommit()}catch(e){console.error(e)}};
  if(EM.reduce()||!document.body.animate){done();return}
  EM._fxAt=Date.now();
  const label=String(o.label||'Delete'),chars=[...label],n=chars.length;
  let cx=o.x,cy=o.y,font='700 16px system-ui',ls='0px';
  if(o.btn){const r=o.btn.getBoundingClientRect(),cs=getComputedStyle(o.btn);cx=r.left+r.width/2;cy=r.top+r.height/2;font=cs.font;ls=cs.letterSpacing}
  /* where each letter sits in the button, so the split starts from the real label */
  const m=document.createElement('span');m.className='em-dfx-m';m.style.font=font;m.style.letterSpacing=ls;
  m.innerHTML=chars.map(c=>'<i>'+(c===' '?'&nbsp;':c)+'</i>').join('');document.body.appendChild(m);
  const pos=[...m.children].map(i=>i.offsetLeft+i.offsetWidth/2),total=m.offsetWidth;m.remove();
  const stage=document.createElement('div');stage.className='em-dfx';stage.setAttribute('aria-hidden','true');document.body.appendChild(stage);
  const halo=document.createElement('i');halo.className='em-dfx-halo';halo.style.left=cx+'px';halo.style.top=cy+'px';stage.appendChild(halo);
  const T=1500,R=36,turns=1.5,N=16;
  halo.animate([{transform:'translate(-50%,-50%) scale(.3)',opacity:0},{transform:'translate(-50%,-50%) scale(1)',opacity:.55,offset:.3},{transform:'translate(-50%,-50%) scale(.5)',opacity:0}],{duration:T*.8,easing:EM.ease.expo,fill:'forwards'});
  if(o.btn){o.btn.style.color='transparent';o.btn.style.pointerEvents='none'}
  const dlg=o.btn&&o.btn.closest('.tfd');
  if(dlg)dlg.animate([{opacity:1},{opacity:0}],{duration:260,delay:90,easing:'ease-out',fill:'forwards'});
  const ease=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
  chars.forEach((c,i)=>{
    const el=document.createElement('i');el.textContent=c===' '?'\u00A0':c;el.style.left=cx+'px';el.style.top=cy+'px';stage.appendChild(el);
    const th0=-Math.PI/2+i/n*Math.PI*2,x0=pos[i]-total/2;
    const P=(th,rad,sc,rot)=>`translate(-50%,-50%) translate(${(Math.cos(th)*rad).toFixed(1)}px,${(Math.sin(th)*rad).toFixed(1)}px) scale(${sc}) rotate(${rot}deg)`;
    const frames=[{transform:`translate(-50%,-50%) translate(${x0.toFixed(1)}px,0) scale(1) rotate(0deg)`,offset:0,easing:EM.ease.spring},
                  {transform:P(th0,R*1.12,1.08,0),offset:.26,easing:'linear'}];
    for(let k=1;k<=N;k++){const f=k/N,e=ease(f);frames.push({transform:P(th0+e*turns*Math.PI*2,R*(1.12-.82*Math.pow(f,1.4)),(1.08-.62*f).toFixed(3),e*turns*360*.6),offset:.26+f*.46,easing:'linear'})}
    el.animate(frames,{duration:T,fill:'forwards'});
    el.animate([{filter:'blur(0px)',opacity:1},{filter:'blur(9px)',opacity:0}],{duration:420,delay:T*.64+i*70,easing:'ease-in',fill:'forwards'});
  });
  setTimeout(done,Math.round(T*.38));
  setTimeout(()=>stage.remove(),T+n*70+500);
};

/* the delete confirmation: its "Delete" button plays the signature moment before the delete is committed */
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('.tfd button.pri[data-fx="delete"]');
  if(!b||b.dataset.go||EM.reduce())return;
  e.stopImmediatePropagation();e.preventDefault();
  b.dataset.go='1';
  EM.deleteFx({btn:b,label:b.textContent.trim(),onCommit:()=>b.click()});
},true);

/* deletes that have no confirmation (confirmation turned off) still get the moment, centred on the row */
{
  const _rm=removeTask;
  removeTask=function(t,row){
    if(row&&row.getBoundingClientRect&&Date.now()-EM._fxAt>2800&&!EM.reduce()){
      const r=row.getBoundingClientRect();EM.deleteFx({x:r.left+r.width/2,y:r.top+r.height/2,label:'Delete'});
    }
    return _rm.apply(this,arguments);
  };
}

/* ---------- Tasks screen: staggered rows when the view changes, progress line ---------- */
{
  const list=document.getElementById('list');
  if(list){
    const prog=document.createElement('div');prog.id='em-prog';prog.className='em-prog';prog.hidden=true;
    prog.innerHTML='<span></span><div class="tr"><i></i></div>';
    list.parentNode.insertBefore(prog,list);
    let last='',timer=0,raf=0;
    const run=()=>{
      raf=0;
      const rows=[...list.querySelectorAll('.trow:not(.virt)')],done=rows.filter(r=>r.classList.contains('done')).length;
      const show=rows.length>0&&typeof tab!=='undefined'&&tab==='today';
      prog.hidden=!show;
      if(show){prog.firstChild.textContent=done+' of '+rows.length+' done';prog.querySelector('i').style.setProperty('--p',(done/rows.length).toFixed(3))}
      const key=(typeof tab!=='undefined'?tab:'')+'|'+(typeof selDay!=='undefined'?selDay:'')+'|'+list.querySelectorAll('h2').length;
      if(key!==last){
        last=key;
        let i=0;list.querySelectorAll('h2,.trow,.empty').forEach(el=>el.style.setProperty('--i',Math.min(i++,10)));
        if(!EM.reduce()){list.classList.remove('em-stag');void list.offsetWidth;list.classList.add('em-stag');clearTimeout(timer);timer=setTimeout(()=>list.classList.remove('em-stag'),1200)}
      }
    };
    new MutationObserver(()=>{if(!raf)raf=requestAnimationFrame(run)}).observe(list,{childList:true});
    run();
  }
}
