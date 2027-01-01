/* ===== Night Drive: build the car, drive it, repair it, unlock the next ===== */
function ndCars(){return[
  /* name, metres to unlock, paint, roof length, sky, road, scenery */
  ['Hatchback',0,'#ff4d6d',.34,'#0b1026','#1c2033','City'],['Sedan',5000,'#4dabff',.4,'#07131f','#1a2430','Highway'],['SUV',15000,'#ffb84d',.52,'#101a14','#232a24','Mountains'],
  ['Sports car',35000,'#b07cff',.26,'#0d1220','#181c28','Rain'],['Supercar',70000,'#2fe6b0',.2,'#2a160e','#35271c','Desert']]}
const ND_PARTS=['Wheels','Engine','Body','Lights','Paint'],ND_UP=[['eng','Engine','faster, more distance'],['tyre','Tyres','quicker lane changes'],['body','Armour','survives extra hits']];
function ndLoad(){return Object.assign({day:'',got:{t:0,e:0,i:0},parts:5,coins:120,fuel:3,total:0,best:0,car:0,fit:[0,0,0,0,0],up:{},broken:0,mis:0},jget('tf_drive',{}))}
const ndSave=s=>jset('tf_drive',s);
const ndLevel=m=>{const C=ndCars();let i=0;while(i+1<C.length&&m>=C[i+1][1])i++;return i};
/* rewards come from logging, never from the amount, with a daily limit */
function ndClaim(){
  const s=ndLoad(),d=ymd(new Date());if(s.day!==d){const first=!s.day;s.day=d;s.got={t:0,e:0,i:0};s.mis=0;if(!first){s.fuel+=3;s.parts+=1;s.coins+=50}}
  const t=Math.min(6,new Set(loadLog().filter(x=>x.d===d).map(x=>x.id)).size),tx=M.tx.filter(x=>x.date===d&&!x.mv),
    e=Math.min(5,tx.filter(x=>x.kind!=='inc').length+cashLog().filter(x=>x.date===d&&x.amt<0&&!x.mv).length),i=Math.min(3,tx.filter(x=>x.kind==='inc').length);
  const dt=Math.max(0,t-s.got.t),de=Math.max(0,e-s.got.e),di=Math.max(0,i-s.got.i);
  s.parts+=dt;s.fuel+=de;s.coins+=di*100;s.got={t:Math.max(t,s.got.t),e:Math.max(e,s.got.e),i:Math.max(i,s.got.i)};ndSave(s);
  return[dt&&`+${dt} part${dt>1?'s':''}`,de&&`+${de} fuel`,di&&`+${di*100} coins`].filter(Boolean).join(' · ');
}
/* one drawing for the garage and the road: parts appear as they are fitted */
function ndCar(x,cx,cy,w,idx,fit,broken){
  const c=ndCars()[idx],h=w*1.75,l=cx-w/2,t=cy-h/2,box=(a,b,cw,ch,r,f)=>{x.fillStyle=f;x.beginPath();x.roundRect?x.roundRect(a,b,cw,ch,r):x.rect(a,b,cw,ch);x.fill()};
  if(fit[0])for(const[a,b]of[[l-w*.1,t+h*.12],[l+w*.92,t+h*.12],[l-w*.1,t+h*.68],[l+w*.92,t+h*.68]])box(a,b,w*.18,h*.2,w*.06,'#05070c');
  if(fit[3]){const g=x.createLinearGradient(0,t,0,t-h*.8);g.addColorStop(0,'rgba(255,244,190,.35)');g.addColorStop(1,'rgba(255,244,190,0)');x.fillStyle=g;x.beginPath();x.moveTo(l+w*.15,t);x.lineTo(l-w*.3,t-h*.8);x.lineTo(l+w*1.3,t-h*.8);x.lineTo(l+w*.85,t);x.fill()}
  if(fit[2]){box(l,t,w,h,w*(idx>=3?.42:.26),fit[4]?c[2]:'#8a90a0');box(l+w*.14,t+h*.3,w*.72,h*c[3],w*.18,'#0d1424');box(l+w*.2,t+h*.36,w*.6,h*c[3]*.6,w*.12,'#ffffff22')}
  else{x.strokeStyle='#5b647a';x.lineWidth=3;x.strokeRect(l+w*.08,t+h*.05,w*.84,h*.9);x.beginPath();x.moveTo(l+w*.08,t+h*.3);x.lineTo(l+w*.92,t+h*.3);x.moveTo(l+w*.08,t+h*.7);x.lineTo(l+w*.92,t+h*.7);x.stroke()}
  if(fit[1])box(l+w*.3,t+h*.1,w*.4,h*.13,4,'#c9d0dd');
  if(fit[3]){box(l+w*.08,t+2,w*.22,h*.04,2,'#fff4be');box(l+w*.7,t+2,w*.22,h*.04,2,'#fff4be');box(l+w*.08,t+h*.95,w*.22,h*.035,2,'#ff3b3b');box(l+w*.7,t+h*.95,w*.22,h*.035,2,'#ff3b3b')}
  if(broken){x.strokeStyle='#111';x.lineWidth=3;x.beginPath();x.moveTo(l+w*.2,t);x.lineTo(l+w*.5,t+h*.18);x.lineTo(l+w*.35,t+h*.3);x.lineTo(l+w*.7,t+h*.44);x.stroke()}
}
let ndRun=null,ndNote='';
const ndKm=m=>(m/1000).toFixed(1)+' km';
function ndStop(){if(ndRun){cancelAnimationFrame(ndRun.raf);ndRun=null}}
function ndDraw(){
  const o=$('#ndrive');if(!o)return;ndStop();const s=ndLoad(),C=ndCars(),lv=ndLevel(s.total),c=C[s.car],done=s.fit.every(v=>v),next=C[lv+1],stars=Math.max(0,Math.floor((s.total-70000)/50000));
  const wait=s.broken?Math.max(0,Math.ceil((s.broken+6e5-Date.now())/6e4)):0;
  const main=s.broken?`<p>Your car is damaged.</p><div class="nd-row"><button data-nd="fixc"${s.coins<60?' disabled':''}>Repair · 60 coins</button><button data-nd="fixp"${s.parts<1?' disabled':''}>Use 1 part</button></div><button data-nd="fixw"${wait?' disabled':''}>${wait?`Free repair in ${wait} min`:'Free repair'}</button>`
    :!done?`<p>Build your ${c[0]}. Tap a part to fit it.</p><div class="nd-grid">${ND_PARTS.map((p,i)=>`<button data-nd="fit${i}"${s.fit[i]||!s.parts?' disabled':''}>${s.fit[i]?'✓ '+p:p+' · 1 part'}</button>`).join('')}</div>${s.parts?'':'<p class="nd-dim">Finish a task to get a part.</p>'}`
    :`<button class="go" data-nd="go"${s.fuel?'':' disabled'}>${s.fuel?'Drive · 1 fuel':'Log an expense for fuel'}</button><div class="nd-grid three">${ND_UP.map(u=>{const n=s.up[u[0]]||0,price=150*(n+1);return`<button data-nd="up${u[0]}" title="${u[2]}"${n>=3||s.coins<price?' disabled':''}>${u[1]} ${'●'.repeat(n)}${'○'.repeat(3-n)}<small>${n>=3?'Max':price+' coins'}</small></button>`}).join('')}</div>`;
  o.innerHTML=`<div class="nd-in"><div class="nd-top"><div><b>NIGHT DRIVE</b><small>Level ${lv+1}${stars?' · ★'+stars:''} · best ${ndKm(s.best)}</small></div><button data-nd="x" aria-label="Close">✕</button></div>
<div class="nd-st"><span><b>${s.parts}</b>parts</span><span><b>${s.fuel}</b>fuel</span><span><b>${s.coins}</b>coins</span></div>
<canvas class="nd-gar" width="600" height="420" aria-label="${c[0]}"></canvas>
<div class="nd-cars">${C.map((k,i)=>`<button data-nd="car${i}" class="${i===s.car?'on':''}"${i>lv?' disabled':''}>${i>lv?'🔒 ':''}${k[0]}</button>`).join('')}</div>
${next?`<div class="nd-bar"><i style="width:${Math.round((s.total-c0(lv))/(next[1]-c0(lv))*100)}%"></i></div><p class="nd-dim">${ndKm(next[1]-s.total)} more to unlock the ${next[0]}</p>`:`<p class="nd-dim">All cars unlocked · ${ndKm(s.total)} driven. A star every 50 km.</p>`}
${ndNote?`<p class="nd-note">${ndNote}</p>`:''}${main}<p class="nd-dim">${s.mis?'Daily mission done ✓':'Daily mission: drive 1.5 km in one go for 100 coins'}</p></div>`;
  function c0(i){return C[i][1]}
  if(wait)setTimeout(()=>{if($('#ndrive')&&!ndRun&&ndLoad().broken)ndDraw()},30000);
  const x=o.querySelector('.nd-gar').getContext('2d');x.fillStyle=c[4];x.fillRect(0,0,600,420);x.fillStyle='#ffffff0d';x.beginPath();x.ellipse(300,370,230,34,0,0,7);x.fill();ndCar(x,300,222,170,s.car,s.fit,s.broken);
}
function ndStart(){
  const s=ndLoad();if(s.broken||!s.fuel||!s.fit.every(v=>v))return;s.fuel--;ndSave(s);
  const o=$('#ndrive'),c=ndCars()[s.car],W=360,H=640,dpr=Math.min(2,devicePixelRatio||1);
  o.innerHTML=`<div class="nd-road"><canvas width="${W*dpr}" height="${H*dpr}" aria-label="Road. Tap left or right side, or swipe, to change lane"></canvas><button data-nd="end" aria-label="Stop driving">✕</button></div>`;
  const cv=o.querySelector('canvas'),x=cv.getContext('2d');x.scale(dpr,dpr);
  const R=ndRun={raf:0,last:0,lane:1,px:180,dist:0,gap:0,cars:[],lines:0,hp:1+(s.up.body||0),safe:0,near:0,eng:s.up.eng||0,tyre:s.up.tyre||0};
  const lx=i=>80+i*100;
  const move=d=>{R.lane=Math.max(0,Math.min(2,R.lane+d))};R.move=move;
  let sx=null;cv.addEventListener('pointerdown',e=>{sx=e.clientX});
  cv.addEventListener('pointerup',e=>{if(sx===null)return;const d=e.clientX-sx,r=cv.getBoundingClientRect();move(Math.abs(d)>25?Math.sign(d):e.clientX<r.left+r.width/2?-1:1);sx=null});
  const frame=now=>{
    if(ndRun!==R)return;const dt=R.last?Math.min(.05,(now-R.last)/1000):0;R.last=now;
    const speed=Math.min(620,250+R.dist/14+R.eng*25);R.dist+=speed*dt*(.13+R.eng*.012);R.lines=(R.lines+speed*dt)%80;R.safe=Math.max(0,R.safe-dt);
    R.gap-=speed*dt;if(R.gap<=0){const lane=Math.random()*3|0;R.cars.push({lane,y:-80,col:['#9aa3b8','#d96c6c','#6c8fd9','#d9c36c'][Math.random()*4|0]});R.gap=Math.max(190,320-R.dist/40)}
    R.px+=(lx(R.lane)-R.px)*Math.min(1,dt*(9+R.tyre*3));
    x.fillStyle=c[4];x.fillRect(0,0,W,H);x.fillStyle=c[5];x.fillRect(30,0,300,H);x.fillStyle='#ffd66b';x.fillRect(30,0,3,H);x.fillRect(327,0,3,H);x.fillStyle='#ffffff55';for(let y=-80+R.lines;y<H;y+=80){x.fillRect(128,y,4,38);x.fillRect(228,y,4,38)}
    for(let y=(R.lines*2)%160-160;y<H;y+=160){x.fillStyle=s.car===2?'#1f4d2f':s.car===4?'#6b4a26':'#ffe9a8';x.fillRect(8,y,10,s.car===2||s.car===4?26:10);x.fillRect(342,y+80,10,s.car===2||s.car===4?26:10)}
    for(const k of R.cars){
      k.y+=speed*dt*.8;const cx=lx(k.lane);x.fillStyle=k.col;x.beginPath();x.roundRect?x.roundRect(cx-25,k.y-42,50,84,12):x.rect(cx-25,k.y-42,50,84);x.fill();x.fillStyle='#10182b';x.fillRect(cx-18,k.y-14,36,30);x.fillStyle='#ff3b3b';x.fillRect(cx-20,k.y-42,10,4);x.fillRect(cx+10,k.y-42,10,4);
      if(!k.hit&&R.safe<=0&&Math.abs(cx-R.px)<44&&Math.abs(k.y-520)<80){k.hit=1;R.hp--;R.safe=1.2;buzz(40);if(R.hp<=0)return ndEnd(true)}
      if(!k.passed&&!k.hit&&k.y>600){k.passed=1;if(Math.abs(k.lane-R.lane)===1)R.near++}
    }
    R.cars=R.cars.filter(k=>k.y<H+90);
    if(s.car===3){x.strokeStyle='#9cc4ff55';x.lineWidth=1;for(let i=0;i<40;i++){const a=(i*97)%360,b=(i*173+now*.9)%H;x.beginPath();x.moveTo(a,b);x.lineTo(a-3,b+14);x.stroke()}}
    if(R.safe<=0||(now/100|0)%2)ndCar(x,R.px,520,48,s.car,s.fit,false);
    x.fillStyle='#fff';x.font='700 22px sans-serif';x.fillText(ndKm(R.dist),44,32);x.textAlign='right';x.fillText('♥'.repeat(Math.max(0,R.hp))+'  +'+R.near*2,316,32);x.textAlign='left';
    R.raf=requestAnimationFrame(frame);
  };
  R.raf=requestAnimationFrame(frame);
}
function ndEnd(crashed){
  const R=ndRun;if(!R)return;ndStop();const s=ndLoad(),was=ndLevel(s.total),m=Math.round(R.dist);let coins=Math.floor(m/100)+R.near*2;
  s.total+=m;s.best=Math.max(s.best,m);if(!s.mis&&m>=1500){s.mis=1;coins+=100}s.coins+=coins;if(crashed)s.broken=Date.now();
  const lv=ndLevel(s.total);if(lv>was){s.built=s.built||{};s.built[s.car]=s.fit;s.car=lv;s.fit=[0,0,0,0,0];s.parts+=3;ndNote=`🎉 ${ndCars()[lv][0]} unlocked! Build it. +3 parts`}
  else ndNote=`${crashed?'Crashed':'Stopped'} at ${ndKm(m)} · +${coins} coins${R.near?' · '+R.near+' near misses':''}`;
  /* a crash hurts the car you drove, so a freshly unlocked bare frame is not broken */
  if(lv>was)s.broken=0;ndSave(s);ndDraw();
}
function ndClose(){const o=$('#ndrive');if(!o)return;if(ndRun)ndEnd(false);o.remove();if(tab==='home')renderHome()}
function ndOpen(){
  ndClose();const got=ndClaim();ndNote=got?'From your day: '+got:'';
  const o=document.createElement('div');o.id='ndrive';o.setAttribute('role','dialog');o.setAttribute('aria-label','Night Drive');o.dataset.noswipe='';document.body.appendChild(o);
  ['touchstart','touchend','pointerdown','pointerup'].forEach(n=>o.addEventListener(n,e=>e.stopPropagation()));
  o.addEventListener('click',e=>{
    e.stopPropagation();const b=e.target.closest('[data-nd]');if(!b)return;const a=b.dataset.nd,s=ndLoad();
    if(a==='x'){history.back();return}if(a==='end'){ndEnd(false);return}if(a==='go'){ndStart();return}
    ndNote='';
    if(a.startsWith('fit')){const i=+a.slice(3);if(s.parts>0&&!s.fit[i]){s.parts--;s.fit[i]=1;buzz(10)}}
    else if(a.startsWith('up')){const k=a.slice(2),n=s.up[k]||0,price=150*(n+1);if(n<3&&s.coins>=price){s.coins-=price;s.up[k]=n+1;buzz(10)}}
    else if(a.startsWith('car')){const i=+a.slice(3);if(i<=ndLevel(s.total)&&i!==s.car){s.built=s.built||{};s.built[s.car]=s.fit;s.car=i;s.fit=s.built[i]||[0,0,0,0,0]}}
    else if(a==='fixc'&&s.coins>=60){s.coins-=60;s.broken=0}
    else if(a==='fixp'&&s.parts>0){s.parts--;s.broken=0}
    else if(a==='fixw'&&Date.now()-s.broken>=6e5)s.broken=0;
    ndSave(s);ndDraw();
  });
  history.pushState(Object.assign({},history.state,{ndrive:1}),'');ndDraw();
}
addEventListener('popstate',()=>{if(!(history.state&&history.state.ndrive))ndClose()});
addEventListener('keydown',e=>{if(ndRun&&ndRun.move&&(e.key==='ArrowLeft'||e.key==='ArrowRight'))ndRun.move(e.key==='ArrowLeft'?-1:1)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&ndRun)ndEnd(false)});
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-ndopen]')){e.stopPropagation();buzz(6);ndOpen()}},true);
