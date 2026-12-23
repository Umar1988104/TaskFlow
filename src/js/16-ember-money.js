
/* =====================================================================
   EMBER · Part 4 · Money
   odometer figures, the self-drawing "left this month" chart with a scrub
   marker, Ember palette for the donut. Only transform / opacity / blur /
   clip-path move.
   ===================================================================== */

/* the globe and orbit canvases were part of the old look: the chart replaces them */
{
  const _h=h8canvas;
  h8canvas=function(kind){
    if(kind==='wire'||kind==='orbit')return document.createComment('');
    return _h.apply(this,arguments);
  };
  orb8=function(){};
}
if(typeof DCOL!=='undefined')DCOL.splice(0,DCOL.length,'#FF6A3D','#F2336F','#7A5CFF','#13C095','#FFC043','#3DA5FF','#C06CFF','#8C8F9C');

/* ---------- odometer: digits roll to the new value ---------- */
EM._odo={};EM._odoReplay=false;
EM.odo=function(el,key){
  if(!el)return false;
  const txt=el.textContent.trim(),m=/^([^\d•]*)([\d,]+)(\.\d+)?$/.exec(txt);
  if(!m)return false;                                   /* hidden amounts ("₹ ••••") are left alone */
  const pre=m[1].trim(),num=m[2],dec=m[3]||'',target=num.replace(/,/g,''),prev=EM._odo[key];
  const from=EM._odoReplay?'0':prev,animate=!EM.reduce()&&from!==undefined&&from!==target;
  EM._odo[key]=target;
  let h=pre?`<em class="od-p">${pre}</em>`:'';
  [...num].forEach(ch=>{
    if(ch===','){h+='<em class="od-s">,</em>';return}
    h+='<u class="od-c"><i class="od-r">'+'0123456789'.repeat(2).replace(/(\d)/g,'<i>$1</i>')+'</i></u>';
  });
  h+=dec?`<em class="od-s">${dec}</em>`:'';
  el.innerHTML=h;el.setAttribute('role','text');el.setAttribute('aria-label',txt);
  const rolls=[...el.querySelectorAll('.od-r')];
  const td=target.split(''),fd=(from===undefined?target:from).padStart(target.length,'0').slice(-target.length).split('');
  rolls.forEach((r,i)=>{
    const t=+td[i],f=+fd[i],end=t>=f?t:t+10;
    r.style.transform=`translateY(${-t}em)`;
    if(animate&&(f!==t||EM._odoReplay)){
      const j=rolls.length-1-i;                         /* rightmost digit starts first */
      r.animate([{transform:`translateY(${-f}em)`,filter:'blur(0px)'},{filter:'blur(1.2px)',offset:.45},{transform:`translateY(${-end}em)`,filter:'blur(0px)'}],
        {duration:EM.dur.hero,delay:j*70,easing:EM.ease.expo,fill:'backwards'});
    }
  });
  return true;
};

/* ---------- "left this month" series for the chart ---------- */
function emSeries(){
  const k=mSel,[a,b]=mrange(k),c=mCalc(k),mo=c.mo,today=ymd(new Date());
  const end=today<a?a:(today>b?b:today),days=[];
  for(let d=new Date(a+'T00:00:00');ymd(d)<=end;d.setDate(d.getDate()+1))days.push(ymd(d));
  const by={};c.tx.forEach(t=>{if(t.mv)return;const o=by[t.date]||(by[t.date]={e:0,i:0});if(t.kind==='inc')o.i+=t.amt;else o.e+=t.amt});
  const base=(mo.income||0)+(mo.carry||0);let ce=0,ci=0;
  const vals=days.map(d=>{const o=by[d];if(o){ce+=o.e;ci+=o.i}return base+ci-ce});
  const total=Math.round((new Date(b+'T00:00:00')-new Date(a+'T00:00:00'))/864e5)+1;
  return{a,b,days,vals,total};
}
function emChart(host,play){
  const s=emSeries();if(!s.vals.length)return;
  const W=300,H=84,T=12,B=6,n=s.vals.length,mn=Math.min(...s.vals),mx=Math.max(...s.vals),span=(mx-mn)||1;
  const X=i=>s.total>1?i/(s.total-1)*W:0,Y=v=>mx===mn?T+(H-T-B)*.45:T+(H-T-B)*(1-(v-mn)/span);
  const pts=s.vals.map((v,i)=>[X(i),Y(v)]);
  let d='M'+pts[0][0].toFixed(1)+' '+pts[0][1].toFixed(1);
  if(pts.length===1)d+=' L'+(pts[0][0]+.1)+' '+pts[0][1].toFixed(1);
  for(let i=1;i<pts.length;i++){const p0=pts[i-2]||pts[i-1],p1=pts[i-1],p2=pts[i],p3=pts[i+1]||p2,t=.18;
    const lo=Math.min(p1[1],p2[1]),hi=Math.max(p1[1],p2[1]),cl=y=>Math.min(hi,Math.max(lo,y));
    d+=` C${(p1[0]+(p2[0]-p0[0])*t).toFixed(1)} ${cl(p1[1]+(p2[1]-p0[1])*t).toFixed(1)} ${(p2[0]-(p3[0]-p1[0])*t).toFixed(1)} ${cl(p2[1]-(p3[1]-p1[1])*t).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`}
  const last=pts[pts.length-1],area=d+` L${last[0].toFixed(1)} ${H} L${pts[0][0].toFixed(1)} ${H}Z`;
  const wrap=document.createElement('div');wrap.className='em-chart'+(play?' em-draw':'')+(S.hideAmt?' hid':'');
  wrap.innerHTML=`<div class="em-plot"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><defs>
<linearGradient id="emA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2336F" stop-opacity=".30"/><stop offset="1" stop-color="#F2336F" stop-opacity="0"/></linearGradient>
<linearGradient id="emL" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FF7A45"/><stop offset="1" stop-color="#F2336F"/></linearGradient></defs>
<line x1="0" y1="${H-.5}" x2="${W}" y2="${H-.5}" class="bs"/><path d="${area}" fill="url(#emA)" class="ar"/><path d="${d}" stroke="url(#emL)" class="ln" vector-effect="non-scaling-stroke"/></svg></div>
<i class="em-vl"></i><i class="em-dot"></i><div class="em-tip" role="status"></div>
<div class="em-ax"><span>${fmd(s.a)}</span><span>${fmd(s.b)}</span></div>`;
  host.appendChild(wrap);
  const dot=wrap.querySelector('.em-dot'),vl=wrap.querySelector('.em-vl'),tip=wrap.querySelector('.em-tip'),plot=wrap.querySelector('.em-plot');
  const show=i=>{
    const p=pts[i],x=p[0]/W,y=p[1]/H,w=plot.clientWidth,hh=plot.clientHeight,dt=new Date(s.days[i]+'T00:00:00');
    dot.style.left=(x*100)+'%';dot.style.top=(y*100)+'%';vl.style.left=(x*100)+'%';vl.style.top=(y*100)+'%';
    tip.textContent=dt.toLocaleDateString('en-IN',{weekday:'short',day:'numeric'})+' · '+inr(s.vals[i])+' left';
    const tw=tip.offsetWidth||110,px=Math.min(Math.max(x*w,tw/2),w-tw/2);tip.style.left=px+'px';
  };
  const home=()=>show(pts.length-1);
  home();requestAnimationFrame(home);
  const move=e=>{const r=plot.getBoundingClientRect(),f=Math.min(1,Math.max(0,(e.clientX-r.left)/r.width)),i=Math.min(pts.length-1,Math.max(0,Math.round(f*(s.total-1))));show(i);wrap.classList.add('scrub')};
  wrap.addEventListener('pointerdown',move);wrap.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.buttons||wrap.classList.contains('scrub'))move(e)});
  ['pointerup','pointercancel','pointerleave'].forEach(t=>wrap.addEventListener(t,()=>{wrap.classList.remove('scrub');home()}));
}

/* ---------- the Money screen, after the existing renderers ---------- */
function emMoney(){
  const el=document.getElementById('money');if(!el||el.hidden)return;
  el.querySelectorAll('.orb8').forEach(x=>x.remove());
  const play=EM._odoReplay&&!EM.reduce();
  const s=el.querySelector('.safe');
  if(s){
    s.querySelectorAll('canvas').forEach(c=>c.remove());
    EM.odo(s.querySelector('b'),'safe');
    if(!s.querySelector('.em-chart'))emChart(s,play);
  }
  el.querySelectorAll('.mdn-b rect').forEach((r,i)=>r.style.setProperty('--k',i));
  el.classList.toggle('em-play',play);
}
{
  const _rm=renderMoney;
  renderMoney=function(){const r=_rm.apply(this,arguments);try{emMoney()}catch(e){console.error(e)}return r};
  const _st=setTab;
  setTab=function(t){
    if(t==='money'&&typeof tab!=='undefined'&&tab!=='money'){EM._odoReplay=true;clearTimeout(EM._odoT);EM._odoT=setTimeout(()=>{EM._odoReplay=false},1500)}
    return _st.apply(this,arguments);
  };
}
