
/* =====================================================================
   EMBER · Part 5 · the + sheet and More
   live parse chips, error shake, spring tiles, the appearance switch.
   Only transform / opacity / blur / clip-path move.
   ===================================================================== */

/* error shake: a short side-to-side, or a plain fade when motion is reduced */
EM.shake=function(el){
  if(!el)return;
  EM.anim(el,[{transform:'translateX(0)'},{transform:'translateX(-9px)'},{transform:'translateX(8px)'},{transform:'translateX(-6px)'},{transform:'translateX(4px)'},{transform:'translateX(-2px)'},{transform:'translateX(0)'}],
    {duration:440,easing:'cubic-bezier(.36,.07,.19,.97)',fill:'none'});
};

/* theme: one place that changes it (the circular reveal in Part 6 hooks in here) */
EM.syncTheme=function(){
  const dark=document.documentElement.dataset.theme==='dark';
  document.querySelectorAll('#hub .ehb-sw').forEach(b=>b.setAttribute('aria-checked',dark));
  document.querySelectorAll('#hub .ehb-api').forEach(i=>{i.innerHTML=ic(dark?'moon':'sun')});
};
EM.setTheme=function(next,origin){
  if(typeof PACKS!=='undefined'&&PACKS[S.pack]&&PACKS[S.pack].mode)S.pack='default';
  S.theme=next;saveS();
  if(EM.themeOrigin)EM.themeOrigin(origin);
  applyTheme();EM.syncTheme();buzz('tap');
};
document.addEventListener('click',e=>{
  const b=e.target.closest&&e.target.closest('[data-em="theme"]');if(!b)return;
  EM.setTheme(document.documentElement.dataset.theme==='dark'?'light':'dark',b);
});

/* ---------- the + sheet ---------- */
{
  const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
  const t12=s=>{const [h,m]=String(s).split(':').map(Number);return ((h+11)%12+1)+':'+String(m).padStart(2,'0')+' '+(h>=12?'PM':'AM')};
  const dl=d=>{
    if(d===TODAY())return'Today';
    const t=new Date();t.setDate(t.getDate()+1);if(d===ymd(t))return'Tomorrow';
    return new Date(d+'T00:00:00').toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});
  };
  const PRI={high:'High',med:'Medium',low:'Low'};
  function chipsFor(txt,c){
    const out=[],add=(label,icon,cls)=>out.push({label,icon,cls:cls||''});
    if(c.type==='income'){add('Income','income','g');add(inr(c.exp.a));add(c.exp.d,0,'n')}
    else if(c.type==='expense'){add('Expense','spend');add(inr(c.exp.a));add(c.exp.d,0,'n')}
    else if(c.type==='task'){
      let p=null;try{p=parse(txt)}catch(e){}
      if(p&&p.error){add(p.category||'Task','check');add(p.error,0,'err')}
      else if(p){
        add(p.category||'Task','check');
        if(!p.any&&p.date)add(dl(p.date),'cal');
        if(p.start)add(t12(p.start)+(p.end?' – '+t12(p.end):''),'clock');
        else if(p.est)add(p.est+' min','timer');
        if(p.repeat)add('Repeats '+(typeof p.repeat==='string'?p.repeat:''),'repeat');
        if(p.pri)add(PRI[p.pri]||cap(p.pri),0,p.pri==='high'?'hi':'');
        (p.tags||[]).forEach(t=>add('#'+t,0,'n'));
      }else add('Task','check');
    }else add('Note','note','n');
    return out;
  }
  window.__a8Pv=function(){
    const i=$('#a8-in'),pv=$('#a8-pv'),c=aaClassify(i.value),box=$('.a8in');
    if(box)box.classList.toggle('has',!!i.value.trim());
    if(!c){pv.hidden=true;pv.innerHTML='';pv._seen=[];return}
    const chips=chipsFor(i.value.trim(),c),seen=new Set(pv._seen||[]);
    pv.hidden=false;
    pv.innerHTML=chips.map((x,k)=>`<span class="a8c ${x.cls}${seen.has(x.label)?'':' pop'}" style="--k:${k}">${x.icon?ic(x.icon):''}${esc(x.label)}</span>`).join('')+'<em>change</em>';
    pv._seen=chips.map(x=>x.label);
    pv.setAttribute('aria-label','Detected: '+chips.map(x=>x.label).join(', ')+'. Tap to change the type.');
  };
  {
    const _draw=a8Draw;
    a8Draw=function(){_draw.apply(this,arguments);document.querySelectorAll('#a8-g .a8r').forEach((b,k)=>b.style.setProperty('--i',k))};
    /* an empty send shakes the field instead of doing nothing */
    window.__a8Guard=function(){
      const i=$('#a8-in');
      if(i.value.trim())return false;
      EM.shake($('.a8in'));buzz('warn');i.focus();return true;
    };
  }
}
