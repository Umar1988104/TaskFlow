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
const ND_PAINT=[['Factory','',0,0],['Midnight','#2436a8',200,0],['Pearl','#f2f4fa',300,1],['Lime flip','#8fdc2f',450,2],['Candy red','#c3002f',600,3],['Gold flake','#d4a017',900,4]];
const ndRnd=n=>{const v=Math.sin(n*127.1)*43758.5453;return v-Math.floor(v)};
/* sound made on the spot: engine hum, coin, near miss, nitro and crash */
function ndAudio(mute){
  const A=window.AudioContext||window.webkitAudioContext;if(mute||!A)return{rev(){},beep(){},crash(){},stop(){}};
  try{
    const a=new A(),o=a.createOscillator(),f=a.createBiquadFilter(),v=a.createGain();o.type='sawtooth';f.type='lowpass';f.frequency.value=320;v.gain.value=.035;o.connect(f);f.connect(v);v.connect(a.destination);o.start();
    const beep=(hz,len=.09,type='square',vol=.07,to)=>{const n=a.createOscillator(),q=a.createGain(),t=a.currentTime;n.type=type;n.frequency.setValueAtTime(hz,t);if(to)n.frequency.exponentialRampToValueAtTime(to,t+len);q.gain.setValueAtTime(vol,t);q.gain.exponentialRampToValueAtTime(.001,t+len);n.connect(q);q.connect(a.destination);n.start(t);n.stop(t+len)};
    return{rev(hz){o.frequency.value=hz},beep,crash(){v.gain.value=0;beep(180,.6,'sawtooth',.18,30);beep(90,.5,'square',.14,25)},stop(){a.close().catch(()=>{})}};
  }catch(e){return{rev(){},beep(){},crash(){},stop(){}}}
}
let ndRun=null,ndNote='';
const ndKm=m=>(m/1000).toFixed(1)+' km';
function ndStop(){if(ndRun){cancelAnimationFrame(ndRun.raf);if(ndRun.au)ndRun.au.stop();if(ndRun.free)ndRun.free();ndRun=null}}
function ndDraw(){
  const o=$('#ndrive');if(!o)return;ndStop();const s=ndLoad(),C=ndCars(),lv=ndLevel(s.total),c=C[s.car],done=s.fit.every(v=>v),next=C[lv+1],stars=Math.max(0,Math.floor((s.total-70000)/50000));
  const wait=s.broken?Math.max(0,Math.ceil((s.broken+6e5-Date.now())/6e4)):0;
  const main=s.broken?`<p>Your car is damaged.</p><div class="nd-row"><button data-nd="fixc"${s.coins<60?' disabled':''}>Repair · 60 coins</button><button data-nd="fixp"${s.parts<1?' disabled':''}>Use 1 part</button></div><button data-nd="fixw"${wait?' disabled':''}>${wait?`Free repair in ${wait} min`:'Free repair'}</button>`
    :!done?`<p>Build your ${c[0]}. Tap a part to fit it.</p><div class="nd-grid">${ND_PARTS.map((p,i)=>`<button data-nd="fit${i}"${s.fit[i]||!s.parts?' disabled':''}>${s.fit[i]?'✓ '+p:p+' · 1 part'}</button>`).join('')}</div>${s.parts?'':'<p class="nd-dim">Finish a task to get a part.</p>'}`
    :`<button class="go" data-nd="go"${s.fuel?'':' disabled'}>${s.fuel?'Drive · 1 fuel':'Log an expense for fuel'}</button><div class="nd-cars">${ND_PAINT.map((p,i)=>{const own=!i||(s.own||[]).includes(i),on=((s.paint||{})[s.car]||'')===p[1];return`<button data-nd="paint${i}" class="${on?'on':''}"${!own&&(lv<p[3]||s.coins<p[2])?' disabled':''}><i style="background:${p[1]||c[2]}"></i>${p[0]}${own?'':lv<p[3]?' · level '+(p[3]+1):' · '+p[2]}</button>`}).join('')}</div><div class="nd-grid three">${ND_UP.map(u=>{const n=s.up[u[0]]||0,price=150*(n+1);return`<button data-nd="up${u[0]}" title="${u[2]}"${n>=3||s.coins<price?' disabled':''}>${u[1]} ${'●'.repeat(n)}${'○'.repeat(3-n)}<small>${n>=3?'Max':price+' coins'}</small></button>`}).join('')}</div>`;
  o.innerHTML=`<div class="nd-in"><div class="nd-top"><div><b>NIGHT DRIVE</b><small>Level ${lv+1}${stars?' · ★'+stars:''} · best ${ndKm(s.best)}</small></div><span class="nd-tr"><button data-nd="mute" aria-label="Sound on or off">${s.mute?'🔇':'🔊'}</button><button data-nd="x" aria-label="Close">✕</button></span></div>
<div class="nd-st"><span><b>${s.parts}</b>parts</span><span><b>${s.fuel}</b>fuel</span><span><b>${s.coins}</b>coins</span></div>
<canvas class="nd-gar" width="600" height="420" aria-label="${c[0]}"></canvas>
<div class="nd-cars">${C.map((k,i)=>`<button data-nd="car${i}" class="${i===s.car?'on':''}"${i>lv?' disabled':''}>${i>lv?'🔒 ':''}${k[0]}</button>`).join('')}</div>
${next?`<div class="nd-bar"><i style="width:${Math.round((s.total-c0(lv))/(next[1]-c0(lv))*100)}%"></i></div><p class="nd-dim">${ndKm(next[1]-s.total)} more to unlock the ${next[0]}</p>`:`<p class="nd-dim">All cars unlocked · ${ndKm(s.total)} driven. A star every 50 km.</p>`}
${ndNote?`<p class="nd-note">${ndNote}</p>`:''}${main}<p class="nd-dim">${s.mis?'Daily mission done ✓':'Daily mission: drive 1.5 km in one go for 100 coins'}</p></div>`;
  function c0(i){return C[i][1]}
  if(wait)setTimeout(()=>{if($('#ndrive')&&!ndRun&&ndLoad().broken)ndDraw()},30000);
  ndGarage(o.querySelector('.nd-gar'),s);
}
function ndEnd(crashed){
  const R=ndRun;if(!R)return;ndStop();const s=ndLoad(),was=ndLevel(s.total),m=Math.round(R.dist);crashed=crashed||R.dying>0;let coins=Math.floor(m/100)+R.near*2+R.got;
  s.total+=m;if(m>s.best&&R.rec.length)s.ghost=R.rec;s.best=Math.max(s.best,m);if(!s.mis&&m>=1500){s.mis=1;coins+=100}s.coins+=coins;if(crashed)s.broken=Date.now();
  const lv=ndLevel(s.total);if(lv>was){s.built=s.built||{};s.built[s.car]=s.fit;s.car=lv;s.fit=[0,0,0,0,0];s.parts+=3;ndNote=`🎉 ${ndCars()[lv][0]} unlocked! Build it. +3 parts`}
  else ndNote=`${crashed?'Crashed':'Stopped'} at ${ndKm(m)} · +${coins} coins${R.near?' · '+R.near+' near misses':''}`;
  /* a crash hurts the car you drove, so a freshly unlocked bare frame is not broken */
  if(lv>was)s.broken=0;ndSave(s);ndDraw();
}
function ndClose(){const o=$('#ndrive');if(!o)return;if(ndRun)ndEnd(false);ndGarageStop();o.remove();if(tab==='home')renderHome()}
function ndOpen(){
  ndClose();const got=ndClaim();ndNote=got?'From your day: '+got:'';
  const o=document.createElement('div');o.id='ndrive';o.setAttribute('role','dialog');o.setAttribute('aria-label','Night Drive');o.dataset.noswipe='';document.body.appendChild(o);
  ['touchstart','touchend','pointerdown','pointerup'].forEach(n=>o.addEventListener(n,e=>e.stopPropagation()));
  o.addEventListener('click',e=>{
    e.stopPropagation();const b=e.target.closest('[data-nd]');if(!b)return;const a=b.dataset.nd,s=ndLoad();
    if(a==='x'){history.back();return}if(a==='mute'){s.mute=!s.mute;ndSave(s);ndDraw();return}if(a==='end'){ndEnd(false);return}if(a==='go'){ndStart();return}
    ndNote='';
    if(a.startsWith('fit')){const i=+a.slice(3);if(s.parts>0&&!s.fit[i]){s.parts--;s.fit[i]=1;buzz(10)}}
    else if(a.startsWith('up')){const k=a.slice(2),n=s.up[k]||0,price=150*(n+1);if(n<3&&s.coins>=price){s.coins-=price;s.up[k]=n+1;buzz(10)}}
    else if(a.startsWith('paint')){const i=+a.slice(5),p=ND_PAINT[i];s.own=s.own||[];if(i&&!s.own.includes(i)){if(s.coins<p[2]||ndLevel(s.total)<p[3])return;s.coins-=p[2];s.own.push(i)}s.paint=s.paint||{};s.paint[s.car]=p[1];buzz(10)}
    else if(a.startsWith('car')){const i=+a.slice(3);if(i<=ndLevel(s.total)&&i!==s.car){s.built=s.built||{};s.built[s.car]=s.fit;s.car=i;s.fit=s.built[i]||[0,0,0,0,0]}}
    else if(a==='fixc'&&s.coins>=60){s.coins-=60;s.broken=0}
    else if(a==='fixp'&&s.parts>0){s.parts--;s.broken=0}
    else if(a==='fixw'&&Date.now()-s.broken>=6e5)s.broken=0;
    ndSave(s);ndDraw();
  });
  history.pushState(Object.assign({},history.state,{ndrive:1}),'');ndDraw();
}
addEventListener('popstate',()=>{if(!(history.state&&history.state.ndrive))ndClose()});
addEventListener('keydown',e=>{if(ndRun&&ndRun.nitroGo&&e.key==='ArrowUp')ndRun.nitroGo();if(ndRun&&ndRun.move&&(e.key==='ArrowLeft'||e.key==='ArrowRight'))ndRun.move(e.key==='ArrowLeft'?-1:1)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&ndRun)ndEnd(false)});
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-ndopen]')){e.stopPropagation();buzz(6);ndOpen()}},true);
