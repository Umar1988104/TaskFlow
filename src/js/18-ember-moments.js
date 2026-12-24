
/* =====================================================================
   EMBER · Part 6 · signature moments
   circular theme reveal, blur-fade page transitions, skeleton shimmer,
   shared-element morph. Only transform / opacity / blur / clip-path move.
   ===================================================================== */
EM._bootAt=EM._bootAt||Date.now();EM._vtBusy=false;

/* ---------- theme: the new theme grows out of the control you touched ---------- */
{
  const _at=applyTheme;
  let last={x:innerWidth/2,y:innerHeight/2,t:0};
  addEventListener('pointerdown',e=>{last={x:e.clientX,y:e.clientY,t:Date.now()}},true);
  EM.themeOrigin=el=>{if(el&&el.getBoundingClientRect){const r=el.getBoundingClientRect();last={x:r.left+r.width/2,y:r.top+r.height/2,t:Date.now()}}};
  const willBeDark=()=>{
    const pk=(typeof PACKS!=='undefined'&&PACKS[S.pack])||{};
    return pk.mode?pk.mode==='dark':(S.theme==='dark'||(S.theme==='auto'&&window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches));
  };
  applyTheme=function(){
    const args=arguments,self=this,root=document.documentElement,cur=root.dataset.theme;
    const run=()=>{const r=_at.apply(self,args);if(EM.syncTheme)EM.syncTheme();return r};
    if(!cur||EM._vtBusy||EM.reduce()||!document.startViewTransition||Date.now()-EM._bootAt<3500||(willBeDark()?'dark':'light')===cur)return run();
    const o=Date.now()-last.t<1500?last:{x:innerWidth/2,y:innerHeight/2};
    EM._vtBusy=true;root.classList.add('em-vt');
    let vt;
    try{vt=document.startViewTransition(()=>{run()})}catch(e){EM._vtBusy=false;root.classList.remove('em-vt');return run()}
    const R=Math.hypot(Math.max(o.x,innerWidth-o.x),Math.max(o.y,innerHeight-o.y));
    vt.ready.then(()=>{root.animate({clipPath:[`circle(0px at ${o.x}px ${o.y}px)`,`circle(${R}px at ${o.x}px ${o.y}px)`]},
      {duration:900,easing:'cubic-bezier(.5,.05,.2,1)',pseudoElement:'::view-transition-new(root)'})}).catch(()=>{});
    const end=()=>{EM._vtBusy=false;root.classList.remove('em-vt')};
    vt.finished.then(end,end);
  };
}

/* ---------- pages: blur-fade in, instead of a plain slide ---------- */
slideIn=function(dir){
  if(NOANIM()||EM.reduce())return;
  const x=dir?(dir>0?18:-18):0,y=dir?0:8;
  document.querySelectorAll('#app>*:not(header):not(#tseg):not([hidden])').forEach((el,i)=>
    el.animate([{opacity:0,filter:'blur(8px)',transform:`translate(${x}px,${y}px)`},{opacity:1,filter:'blur(0px)',transform:'none'}],
      {duration:EM.dur.page,delay:Math.min(i,5)*30,easing:EM.ease.expo,fill:'backwards'}));
};

/* ---------- skeleton shimmer while the contest list loads ---------- */
{
  const _dc=drawContests;
  drawContests=function(){
    const r=_dc.apply(this,arguments),l=$('#c-list');
    if(l){
      if(CT.loading&&l.hidden){
        l.hidden=false;l.setAttribute('aria-busy','true');
        l.innerHTML=Array(4).fill('<div class="crow em-skr" aria-hidden="true"><span class="cb em-sk"></span><div class="cm"><i class="em-sk w70"></i><i class="em-sk w45"></i></div><i class="em-sk btn"></i></div>').join('');
      }else l.removeAttribute('aria-busy');
    }
    return r;
  };
}

/* ---------- shared-element morph: the tapped card grows into the sheet's header ---------- */
EM.morph=function(src,open,targetFn,sheetSel){
  const root=document.documentElement;
  if(!document.startViewTransition||EM.reduce()||EM._vtBusy||!src||!src.isConnected)return open();
  EM._vtBusy=true;root.classList.add('em-vt','em-vt-card');src.style.viewTransitionName='em-card';
  let sh=null;
  const done=()=>{EM._vtBusy=false;root.classList.remove('em-vt','em-vt-card');src.style.viewTransitionName='';const t=targetFn();if(t)t.style.viewTransitionName='';if(sh)sh.style.transition=''};
  try{
    const vt=document.startViewTransition(()=>{
      src.style.viewTransitionName='';
      open();
      sh=document.querySelector(sheetSel);if(sh)sh.style.transition='none';
      const t=targetFn();if(t)t.style.viewTransitionName='em-card';
    });
    vt.finished.then(done,done);
  }catch(e){done();open()}
};
{
  const SRC='#list .trow .task,.eh-row,#next,.eh-next';
  document.addEventListener('pointerdown',e=>{
    const el=e.target.closest&&e.target.closest(SRC);
    EM._ms=el&&!e.target.closest('.chk,.eh-ck,.eh-ckb,.eh-sn,button')?{el,t:Date.now()}:null;
  },true);
  const _os=openSheet;
  openSheet=function(n){
    if(n==='details'&&EM._ms&&Date.now()-EM._ms.t<700){
      const src=EM._ms.el;EM._ms=null;const self=this,args=arguments;
      return EM.morph(src,()=>_os.apply(self,args),()=>document.querySelector('#sheet .dhead'),'#sheet');
    }
    return _os.apply(this,arguments);
  };
}
