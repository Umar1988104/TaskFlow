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
/* paint, glass and trees are drawn in code: no image files, works offline */
const ND_PAINT=[['Factory','',0,0],['Midnight','#2436a8',200,0],['Pearl','#dfe6f5',300,1],['Lime flip','#8fdc2f',450,2],['Candy red','#c3002f',600,3],['Gold flake','#d4a017',900,4]];
const ndRnd=n=>{const v=Math.sin(n*127.1)*43758.5453;return v-Math.floor(v)};
const ndRR=(x,a,b,w,h,r)=>{x.beginPath();x.roundRect?x.roundRect(a,b,w,h,r):x.rect(a,b,w,h)};
const ndGrad=(x,x0,y0,x1,y1,stops)=>{const g=x.createLinearGradient(x0,y0,x1,y1);stops.forEach((c,i)=>g.addColorStop(i/(stops.length-1),c));return g};
const ndCanvas=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));return c};
/* the painted shell, shared by the clearcoat and the moving reflections */
function ndShell(x,cx,cy,w,idx){
  const roof=[.36,.33,.46,.25,.2][idx],top=cy-w*.06-w*roof*.8,mid=cy-w*.06,taper=idx>=3?.24:idx===2?.12:.18;
  x.beginPath();x.moveTo(cx-w*.5,mid+w*.06);x.quadraticCurveTo(cx-w*.5,mid,cx-w*.4,mid-w*.02);x.lineTo(cx-w*(.5-taper),top+w*.05);
  x.quadraticCurveTo(cx-w*(.48-taper),top,cx-w*.2,top);x.lineTo(cx+w*.2,top);x.quadraticCurveTo(cx+w*(.48-taper),top,cx+w*(.5-taper),top+w*.05);
  x.lineTo(cx+w*.4,mid-w*.02);x.quadraticCurveTo(cx+w*.5,mid,cx+w*.5,mid+w*.06);x.lineTo(cx+w*.48,cy+w*.24);x.quadraticCurveTo(cx+w*.47,cy+w*.29,cx+w*.4,cy+w*.29);
  x.lineTo(cx-w*.4,cy+w*.29);x.quadraticCurveTo(cx-w*.47,cy+w*.29,cx-w*.48,cy+w*.24);x.closePath();return{top,mid,taper};
}
function ndCar(x,cx,cy,w,idx,fit,broken,paint){
  const col=fit[4]?(paint||ndCars()[idx][2]):'#7c8291';x.save();
  let g=x.createRadialGradient(cx,cy+w*.36,2,cx,cy+w*.36,w*.62);g.addColorStop(0,'rgba(0,0,0,.65)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(cx-w*.7,cy+w*.2,w*1.4,w*.3);
  if(fit[0])for(const d of[-.47,.29]){x.fillStyle=ndGrad(x,cx+w*d,0,cx+w*(d+.18),0,['#05060a','#2b2f3a','#05060a']);ndRR(x,cx+w*d,cy+w*.16,w*.18,w*.22,w*.05);x.fill()}
  if(!fit[2]){x.strokeStyle='#7b87a3';x.lineWidth=Math.max(1.5,w*.014);ndShell(x,cx,cy,w,idx);x.stroke();x.beginPath();x.moveTo(cx-w*.4,cy);x.lineTo(cx+w*.4,cy+w*.24);x.moveTo(cx+w*.4,cy);x.lineTo(cx-w*.4,cy+w*.24);x.stroke()}
  else{
    const S_=ndShell(x,cx,cy,w,idx);x.fillStyle=col;x.fill();x.save();x.clip();
    x.fillStyle=ndGrad(x,0,S_.top,0,cy+w*.3,['rgba(255,255,255,.55)','rgba(255,255,255,.05)','rgba(0,0,0,.05)','rgba(255,255,255,.28)','rgba(0,0,0,.35)','rgba(0,0,0,.6)']);x.fillRect(cx-w*.6,S_.top,w*1.2,w);
    x.fillStyle=ndGrad(x,cx-w*.5,0,cx+w*.5,0,['rgba(0,0,0,.55)','rgba(0,0,0,0)','rgba(255,255,255,.12)','rgba(0,0,0,0)','rgba(0,0,0,.55)']);x.fillRect(cx-w*.6,S_.top,w*1.2,w);
    if(fit[4])for(let i=0;i<420;i++){x.fillStyle=ndRnd(i+9)>.5?'rgba(255,255,255,.75)':'rgba(0,0,0,.35)';const q=Math.max(1,w*.006);x.fillRect(cx-w*.5+ndRnd(i)*w,S_.top+ndRnd(i+500)*(cy+w*.3-S_.top),q,q)}
    x.restore();
    /* rear window with a sky reflection */
    x.beginPath();x.moveTo(cx-w*(.46-S_.taper),S_.top+w*.05);x.lineTo(cx+w*(.46-S_.taper),S_.top+w*.05);x.lineTo(cx+w*.35,S_.mid-w*.035);x.lineTo(cx-w*.35,S_.mid-w*.035);x.closePath();
    x.fillStyle=ndGrad(x,cx-w*.3,S_.top,cx+w*.2,S_.mid,['#0a1020','#1d2c4d','#7d9ed0','#16223c','#080c17']);x.fill();
    x.fillStyle='rgba(0,0,0,.45)';ndRR(x,cx-w*.42,cy+w*.19,w*.84,w*.09,w*.03);x.fill();
    x.fillStyle='#e9edf5';ndRR(x,cx-w*.11,cy+w*.09,w*.22,w*.075,w*.012);x.fill();
    x.strokeStyle='rgba(255,255,255,.3)';x.lineWidth=Math.max(1,w*.008);x.beginPath();x.moveTo(cx-w*.45,S_.mid+w*.035);x.quadraticCurveTo(cx,S_.mid-w*.01,cx+w*.45,S_.mid+w*.035);x.stroke();
    if(idx>=3){x.fillStyle=col;ndRR(x,cx-w*.48,S_.mid-w*.045,w*.96,w*.045,w*.02);x.fill();x.fillStyle='rgba(0,0,0,.35)';x.fillRect(cx-w*.48,S_.mid-w*.015,w*.96,w*.015)}
  }
  if(fit[1])for(const d of[-.27,.27]){x.fillStyle='#b9c0ce';x.beginPath();x.ellipse(cx+w*d,cy+w*.25,w*.055,w*.032,0,0,7);x.fill();x.fillStyle='#0a0a0f';x.beginPath();x.ellipse(cx+w*d,cy+w*.25,w*.037,w*.02,0,0,7);x.fill()}
  if(fit[3]){x.shadowColor='#ff1f3d';x.shadowBlur=w*.14;x.fillStyle='#ff2b45';for(const d of[-.45,.23]){ndRR(x,cx+w*d,cy+w*.015,w*.22,w*.055,w*.025);x.fill()}if(idx>=2)x.fillRect(cx-w*.23,cy+w*.033,w*.46,w*.012);x.shadowBlur=0}
  if(broken){x.strokeStyle='#05060a';x.lineWidth=Math.max(2,w*.018);x.beginPath();x.moveTo(cx-w*.3,cy-w*.25);x.lineTo(cx-w*.05,cy-w*.12);x.lineTo(cx-w*.16,cy);x.lineTo(cx+w*.14,cy+w*.14);x.moveTo(cx-w*.05,cy-w*.12);x.lineTo(cx+w*.2,cy-w*.18);x.stroke()}
  x.restore();
}
/* leaves with light coming through them: a dim tree and a backlit one */
function ndTree(lit,pine){return ndCanvas(160,240,x=>{
  x.fillStyle=ndGrad(x,70,0,92,0,['#160f0a','#3b2a1a','#140d08']);x.fillRect(73,130,14,110);
  for(let i=0;i<260;i++){const a=ndRnd(i)*6.283,r=Math.sqrt(ndRnd(i+300)),y=pine?30+ndRnd(i+40)*150:90+Math.sin(a)*r*78,xx=pine?80+(ndRnd(i+70)-.5)*(y-10)*.75:80+Math.cos(a)*r*66,core=1-Math.abs(xx-80)/75;
    x.fillStyle=lit?`hsla(${70+ndRnd(i+7)*30},85%,${34+core*34}%,.72)`:`hsl(${120+ndRnd(i+7)*35},38%,${7+ndRnd(i+11)*13}%)`;x.beginPath();x.ellipse(xx,y,11,5,a,0,7);x.fill();
    if(lit&&i%4===0){x.strokeStyle='rgba(255,255,190,.5)';x.lineWidth=.8;x.beginPath();x.moveTo(xx-Math.cos(a)*9,y-Math.sin(a)*9);x.lineTo(xx+Math.cos(a)*9,y+Math.sin(a)*9);x.stroke()}}
})}
/* sky, moon and a skyline or mountains for the current place */
function ndSky(W,HY,idx){return ndCanvas(W+80,HY,x=>{
  const desert=idx===4,hills=idx===2||desert;x.fillStyle=ndGrad(x,0,0,0,HY,desert?['#1a0f2e','#5b2545','#e0703a']:idx===3?['#04060d','#101a2c','#26364f']:['#03050f','#101845','#5a2a6e']);x.fillRect(0,0,W+80,HY);
  for(let i=0;i<90;i++){x.fillStyle=`rgba(255,255,255,${.2+ndRnd(i+3)*.7})`;x.fillRect(ndRnd(i)*(W+80),ndRnd(i+90)*HY*.6,1.4,1.4)}
  let g=x.createRadialGradient(330,54,8,330,54,60);g.addColorStop(0,'rgba(255,250,230,.95)');g.addColorStop(.25,'rgba(255,240,210,.5)');g.addColorStop(1,'rgba(255,240,210,0)');x.fillStyle=g;x.fillRect(260,0,140,130);
  if(hills)for(const[h,c]of[[70,desert?'#4a2232':'#122a2a'],[40,desert?'#27121c':'#081616']]){x.fillStyle=c;x.beginPath();x.moveTo(0,HY);for(let i=0;i<=12;i++)x.lineTo(i*(W+80)/12,HY-h*(.45+ndRnd(i+h)*.75));x.lineTo(W+80,HY);x.fill()}
  else for(let i=0,a=0;a<W+80;i++){const bw=18+ndRnd(i)*26,bh=20+ndRnd(i+50)*80;x.fillStyle='#070a1c';x.fillRect(a,HY-bh,bw,bh);for(let y=HY-bh+5;y<HY-5;y+=8)for(let q=a+4;q<a+bw-4;q+=7)if(ndRnd(q*y)>.68){x.fillStyle=ndRnd(q+y)>.5?'#ffd98a':'#7fd8ff';x.fillRect(q,y,2.5,3)}a+=bw+2}
})}
let ndRun=null,ndNote='';
const ndKm=m=>(m/1000).toFixed(1)+' km';
function ndStop(){if(ndRun){cancelAnimationFrame(ndRun.raf);ndRun=null}}
function ndDraw(){
  const o=$('#ndrive');if(!o)return;ndStop();const s=ndLoad(),C=ndCars(),lv=ndLevel(s.total),c=C[s.car],done=s.fit.every(v=>v),next=C[lv+1],stars=Math.max(0,Math.floor((s.total-70000)/50000));
  const wait=s.broken?Math.max(0,Math.ceil((s.broken+6e5-Date.now())/6e4)):0;
  const main=s.broken?`<p>Your car is damaged.</p><div class="nd-row"><button data-nd="fixc"${s.coins<60?' disabled':''}>Repair · 60 coins</button><button data-nd="fixp"${s.parts<1?' disabled':''}>Use 1 part</button></div><button data-nd="fixw"${wait?' disabled':''}>${wait?`Free repair in ${wait} min`:'Free repair'}</button>`
    :!done?`<p>Build your ${c[0]}. Tap a part to fit it.</p><div class="nd-grid">${ND_PARTS.map((p,i)=>`<button data-nd="fit${i}"${s.fit[i]||!s.parts?' disabled':''}>${s.fit[i]?'✓ '+p:p+' · 1 part'}</button>`).join('')}</div>${s.parts?'':'<p class="nd-dim">Finish a task to get a part.</p>'}`
    :`<button class="go" data-nd="go"${s.fuel?'':' disabled'}>${s.fuel?'Drive · 1 fuel':'Log an expense for fuel'}</button><div class="nd-cars">${ND_PAINT.map((p,i)=>{const own=!i||(s.own||[]).includes(i),on=((s.paint||{})[s.car]||'')===p[1];return`<button data-nd="paint${i}" class="${on?'on':''}"${!own&&(lv<p[3]||s.coins<p[2])?' disabled':''}><i style="background:${p[1]||c[2]}"></i>${p[0]}${own?'':lv<p[3]?' · level '+(p[3]+1):' · '+p[2]}</button>`}).join('')}</div><div class="nd-grid three">${ND_UP.map(u=>{const n=s.up[u[0]]||0,price=150*(n+1);return`<button data-nd="up${u[0]}" title="${u[2]}"${n>=3||s.coins<price?' disabled':''}>${u[1]} ${'●'.repeat(n)}${'○'.repeat(3-n)}<small>${n>=3?'Max':price+' coins'}</small></button>`}).join('')}</div>`;
  o.innerHTML=`<div class="nd-in"><div class="nd-top"><div><b>NIGHT DRIVE</b><small>Level ${lv+1}${stars?' · ★'+stars:''} · best ${ndKm(s.best)}</small></div><button data-nd="x" aria-label="Close">✕</button></div>
<div class="nd-st"><span><b>${s.parts}</b>parts</span><span><b>${s.fuel}</b>fuel</span><span><b>${s.coins}</b>coins</span></div>
<canvas class="nd-gar" width="600" height="420" aria-label="${c[0]}"></canvas>
<div class="nd-cars">${C.map((k,i)=>`<button data-nd="car${i}" class="${i===s.car?'on':''}"${i>lv?' disabled':''}>${i>lv?'🔒 ':''}${k[0]}</button>`).join('')}</div>
${next?`<div class="nd-bar"><i style="width:${Math.round((s.total-c0(lv))/(next[1]-c0(lv))*100)}%"></i></div><p class="nd-dim">${ndKm(next[1]-s.total)} more to unlock the ${next[0]}</p>`:`<p class="nd-dim">All cars unlocked · ${ndKm(s.total)} driven. A star every 50 km.</p>`}
${ndNote?`<p class="nd-note">${ndNote}</p>`:''}${main}<p class="nd-dim">${s.mis?'Daily mission done ✓':'Daily mission: drive 1.5 km in one go for 100 coins'}</p></div>`;
  function c0(i){return C[i][1]}
  if(wait)setTimeout(()=>{if($('#ndrive')&&!ndRun&&ndLoad().broken)ndDraw()},30000);
  const x=o.querySelector('.nd-gar').getContext('2d');x.fillStyle=c[4];x.fillRect(0,0,600,420);x.fillStyle='#ffffff0d';x.beginPath();x.ellipse(300,370,230,34,0,0,7);x.fill();ndCar(x,300,225,300,s.car,s.fit,s.broken,(s.paint||{})[s.car]);
}
function ndStart(){
  const s=ndLoad();if(s.broken||!s.fuel||!s.fit.every(v=>v))return;s.fuel--;ndSave(s);
  const o=$('#ndrive'),idx=s.car,c=ndCars()[idx],W=360,H=640,HY=240,PZ=6,CAM=(545-HY)*PZ,paint=(s.paint||{})[idx];
  let dpr=Math.min(1.75,devicePixelRatio||1),low=document.body.classList.contains('lite');if(low)dpr=1;
  o.innerHTML=`<div class="nd-road"><canvas width="${W*dpr}" height="${H*dpr}" aria-label="Road. Tap left or right side, or swipe, to change lane"></canvas><button data-nd="end" aria-label="Stop driving">✕</button></div>`;
  const cv=o.querySelector('canvas'),x=cv.getContext('2d',{alpha:false});x.scale(dpr,dpr);
  /* everything detailed is painted once, then reused every frame */
  const sky=ndSky(W,HY,idx),dim=ndTree(false,idx===2),glow=ndTree(true,idx===2),
    mine=ndCanvas(260,230,k=>ndCar(k,130,125,220,idx,s.fit,false,paint)),
    traffic=['#aab3c8','#b83a46','#2f62c9','#c9a13a'].map((col,i)=>ndCanvas(260,230,k=>ndCar(k,130,125,220,[0,1,2,1][i],[1,1,1,1,1],false,col))),
    grain=x.createPattern(ndCanvas(128,128,k=>{for(let i=0;i<1300;i++){k.fillStyle=ndRnd(i+1)>.5?'rgba(255,255,255,.07)':'rgba(0,0,0,.22)';k.fillRect(ndRnd(i)*128,ndRnd(i+2000)*128,1.6,1.6)}}),'repeat');
  const R=ndRun={raf:0,last:0,t:0,lane:1,px:0,dist:0,gap:30,cars:[],hp:1+(s.up.body||0),safe:0,near:0,eng:s.up.eng||0,tyre:s.up.tyre||0,rec:[],slow:0,shake:0};
  const move=d=>{R.lane=Math.max(0,Math.min(2,R.lane+d))};R.move=move;
  let sx=null;cv.addEventListener('pointerdown',e=>{sx=e.clientX});
  cv.addEventListener('pointerup',e=>{if(sx===null)return;const d=e.clientX-sx,r=cv.getBoundingClientRect();move(Math.abs(d)>25?Math.sign(d):e.clientX<r.left+r.width/2?-1:1);sx=null});
  let bend=0;
  const sc=z=>PZ/z,yy=z=>HY+CAM/z,xx=(off,z)=>180+off*sc(z)+bend*Math.max(0,z-PZ)*(1-PZ/z)*1.1;
  const quad=(o1,o2,z1,z2,f)=>{x.fillStyle=f;x.beginPath();x.moveTo(xx(o1,z2),yy(z2));x.lineTo(xx(o2,z2),yy(z2));x.lineTo(xx(o2,z1),yy(z1));x.lineTo(xx(o1,z1),yy(z1));x.fill()};
  const sprite=(img,off,z,w,alpha)=>{const q=sc(z),ww=w*q*260/220,hh=ww*230/260;x.globalAlpha=alpha;x.drawImage(img,xx(off,z)-ww/2,yy(z)-hh*.82,ww,hh);x.globalAlpha=1};
  const ground=idx===4?['#3a2414','#321f12']:idx===2?['#0b1a12','#09150f']:['#0a0d18','#080a13'];
  const draw=()=>{
    bend=Math.sin(R.dist/260)*.75;
    x.save();if(R.shake>0)x.translate((Math.random()-.5)*14*R.shake,(Math.random()-.5)*10*R.shake);
    x.drawImage(sky,-40-bend*14,0);
    x.fillStyle=ground[0];x.fillRect(-10,HY,W+20,H-HY+10);
    const off=R.dist%8;
    for(let i=16;i>=0;i--){
      const z1=Math.max(4.4,4.4+i*i*.42-off*(i?1:0)),z2=4.4+(i+1)*(i+1)*.42-off,odd=(i+Math.floor(R.dist/8))%2;if(z2<=z1)continue;
      quad(-900,900,z1,z2,ground[odd]);quad(-172,172,z1,z2,odd?'#1b1f2e':'#1f2333');quad(-172,-164,z1,z2,odd?'#ff4d6d':'#e9edf5');quad(164,172,z1,z2,odd?'#ff4d6d':'#e9edf5');
    }
    for(let k=0;k<14;k++){const z=5+k*8-R.dist%8;if(z<4.6)continue;quad(-57,-52,z,z+3.5,'rgba(255,255,255,.55)');quad(52,57,z,z+3.5,'rgba(255,255,255,.55)')}
    if(!low&&grain){x.save();x.beginPath();x.moveTo(xx(-172,110),yy(110));x.lineTo(xx(172,110),yy(110));x.lineTo(xx(172,4.4),H);x.lineTo(xx(-172,4.4),H);x.clip();x.translate(0,(R.dist*34)%128);x.fillStyle=grain;x.fillRect(-10,HY-128,W+20,H);x.restore()}
    /* lamps, trees and cars, far to near */
    const things=[],step=14,base=Math.floor(R.dist/step);
    for(let k=1;k<(low?7:10);k++){const id=base+k,z=id*step-R.dist+3;if(z<4.6)continue;things.push({z,id,tree:1});if(id%2===0)things.push({z:z+5,id,lamp:id%4?1:-1})}
    for(const k of R.cars)if(k.z>3.6)things.push({z:k.z,car:k});
    const gi=Math.floor(R.t*2),gh=s.ghost&&s.ghost[gi];if(gh){const gz=PZ+gh[0]-R.dist;if(gz>PZ+1.5&&gz<100)things.push({z:gz,ghost:gh[1]})}
    things.push({z:PZ,me:1});
    things.sort((a,b)=>b.z-a.z);
    for(const t of things){
      const q=sc(t.z),fade=Math.min(1,(130-t.z)/40);
      if(t.tree){if(idx===4){continue}for(const d of[-1,1]){const w=170*q,h=255*q,X=xx(d*(300+ndRnd(t.id*d)*70),t.z),Y=yy(t.z);x.globalAlpha=fade;x.drawImage(dim,X-w/2,Y-h,w,h);
          const lit=Math.max(0,1-Math.abs(t.z-22)/18)*(t.id%2===0?1:.45);if(lit>.02&&!low){x.globalAlpha=lit*fade;x.drawImage(glow,X-w/2,Y-h,w,h)}x.globalAlpha=1}}
      else if(t.lamp){const d=t.lamp,X=xx(d*205,t.z),Y=yy(t.z),top=Y-300*q,hx=X-d*46*q;x.globalAlpha=fade;x.strokeStyle='#3a4258';x.lineWidth=Math.max(1,7*q);x.beginPath();x.moveTo(X,Y);x.lineTo(X,top);x.lineTo(hx,top);x.stroke();
        x.globalCompositeOperation='lighter';let g=x.createRadialGradient(hx,top,1,hx,top,Math.max(3,62*q));g.addColorStop(0,'rgba(255,226,160,.95)');g.addColorStop(1,'rgba(255,190,90,0)');x.fillStyle=g;x.fillRect(hx-62*q,top-62*q,124*q,124*q);
        /* the lamp's reflection stretched down the wet road */
        const rx=xx(d*105,t.z);x.fillStyle=ndGrad(x,0,Y,0,Y+190*q,['rgba(255,200,110,.38)','rgba(255,200,110,0)']);x.fillRect(rx-9*q,Y,18*q,190*q);x.globalCompositeOperation='source-over';x.globalAlpha=1}
      else if(t.car){const off=(t.car.lane-1)*108,X=xx(off,t.z),Y=yy(t.z);if(!low){x.globalCompositeOperation='lighter';x.fillStyle=ndGrad(x,0,Y,0,Y+80*q,['rgba(255,40,70,.4)','rgba(255,40,70,0)']);x.fillRect(X-40*q,Y,16*q,80*q);x.fillRect(X+24*q,Y,16*q,80*q);x.globalCompositeOperation='source-over'}sprite(traffic[t.car.col],off,t.z,92,fade)}
      else if(t.ghost!==undefined)sprite(mine,(t.ghost-1)*108,t.z,96,.28);
      else if(R.safe<=0||(R.t*10|0)%2){
        const w=112,X=180+R.px,Y=545;x.globalCompositeOperation='lighter';x.fillStyle=ndGrad(x,0,Y-200,0,Y,['rgba(255,240,190,0)','rgba(255,240,190,.16)']);x.beginPath();x.moveTo(X-30,Y-20);x.lineTo(X-105,Y-230);x.lineTo(X+105,Y-230);x.lineTo(X+30,Y-20);x.fill();x.globalCompositeOperation='source-over';
        const ww=w*260/220,hh=ww*230/260,tilt=((R.lane-1)*108-R.px)*.0009;x.save();x.translate(X,Y);x.rotate(tilt);x.drawImage(mine,-ww/2,-hh*.82,ww,hh);
        /* street light sliding across the clearcoat as each lamp goes by */
        if(!low){const p=(R.dist%28)/28,cy=-hh*.82+hh*125/230;ndShell(x,0,cy,w,idx);x.clip();x.globalCompositeOperation='lighter';const by=-hh*.85+p*hh*1.1;x.fillStyle=ndGrad(x,0,by-16,0,by+16,['rgba(255,214,150,0)','rgba(255,214,150,.34)','rgba(255,214,150,0)']);x.fillRect(-w,by-16,w*2,32)}
        x.restore();
      }
    }
    if(idx===3){x.strokeStyle='rgba(160,200,255,.35)';x.lineWidth=1;x.beginPath();for(let i=0;i<(low?30:70);i++){const a=ndRnd(i)*W,b=(ndRnd(i+99)*H+R.t*900)%H;x.moveTo(a,b);x.lineTo(a-3,b+16)}x.stroke()}
    x.restore();
    x.fillStyle='rgba(5,8,18,.55)';ndRR(x,12,12,336,42,14);x.fill();x.fillStyle='#fff';x.font='800 20px sans-serif';x.fillText(ndKm(R.dist),24,40);x.textAlign='center';x.fillStyle='#ffd66b';x.fillText(Math.round(R.v*3.6)+' km/h',180,40);x.textAlign='right';x.fillStyle='#ff5c7a';x.fillText('♥'.repeat(Math.max(0,R.hp))+'  +'+R.near*2,336,40);x.textAlign='left';
  };
  const frame=now=>{
    if(ndRun!==R)return;
    try{
      const raw=R.last?(now-R.last)/1000:0,dt=Math.min(.05,raw);R.last=now;R.t+=dt;
      /* a slow phone gets fewer effects instead of stutter */
      if(!low&&raw>.03){if(++R.slow>40)low=true}else if(R.slow>0)R.slow--;
      R.v=Math.min(64,28+R.dist/190+R.eng*3);R.dist+=R.v*dt;R.safe=Math.max(0,R.safe-dt);R.shake=Math.max(0,R.shake-dt*3);
      if(R.t*2>=R.rec.length&&R.rec.length<900)R.rec.push([Math.round(R.dist),R.lane]);
      R.gap-=R.v*dt;if(R.gap<=0){R.cars.push({lane:Math.random()*3|0,z:110,col:Math.random()*4|0});R.gap=Math.max(24,46-R.dist/260)}
      R.px+=((R.lane-1)*108-R.px)*Math.min(1,dt*(9+R.tyre*3));
      for(const k of R.cars){
        k.z-=R.v*dt*.72;
        if(!k.hit&&R.safe<=0&&Math.abs(k.z-PZ)<1.1&&Math.abs((k.lane-1)*108-R.px)<62){k.hit=1;R.hp--;R.safe=1.3;R.shake=1;buzz(40);if(R.hp<=0)return ndEnd(true)}
        if(!k.passed&&!k.hit&&k.z<PZ-1.2){k.passed=1;if(Math.abs((k.lane-1)*108-R.px)<150)R.near++}
      }
      R.cars=R.cars.filter(k=>k.z>3.6);
      draw();R.raf=requestAnimationFrame(frame);
    }catch(e){console.error(e);ndEnd(false)}
  };
  R.v=28;R.raf=requestAnimationFrame(frame);
}
function ndEnd(crashed){
  const R=ndRun;if(!R)return;ndStop();const s=ndLoad(),was=ndLevel(s.total),m=Math.round(R.dist);let coins=Math.floor(m/100)+R.near*2;
  s.total+=m;if(m>s.best&&R.rec.length)s.ghost=R.rec;s.best=Math.max(s.best,m);if(!s.mis&&m>=1500){s.mis=1;coins+=100}s.coins+=coins;if(crashed)s.broken=Date.now();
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
addEventListener('keydown',e=>{if(ndRun&&ndRun.move&&(e.key==='ArrowLeft'||e.key==='ArrowRight'))ndRun.move(e.key==='ArrowLeft'?-1:1)});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&ndRun)ndEnd(false)});
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-ndopen]')){e.stopPropagation();buzz(6);ndOpen()}},true);
