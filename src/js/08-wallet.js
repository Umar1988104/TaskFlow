/* ===== v7.13: Wallet (photo cards, crop, flip, encrypted, own PIN) ===== */
const WT=[['aadhaar','Aadhaar','🪪','#e8590c'],['pan','PAN','💳','#1c7ed6'],['voter','Voter ID','🗳️','#7048e8'],['dl','Licence','🚗','#2f9e44'],['passport','Passport','📕','#0b7285'],['college','College ID','🎓','#c2255c'],['atm','Debit / ATM','💳','#364fc7'],['credit','Credit card','💎','#9c36b5'],['ins','Insurance','🛡️','#e67700'],['other','Other','📄','#495057']];
const wtOf=k=>WT.find(x=>x[0]===k)||WT[9];
const WDB={db:null,open(){return this.db?Promise.resolve(this.db):new Promise((ok,no)=>{const r=indexedDB.open('tf_wallet',1);r.onupgradeneeded=()=>r.result.createObjectStore('cards',{keyPath:'id'});r.onsuccess=()=>{this.db=r.result;ok(r.result)};r.onerror=()=>no(r.error)})},
  async tx(m,f){const d=await this.open();return new Promise((ok,no)=>{const t=d.transaction('cards',m);let q;t.oncomplete=()=>ok(q&&q.result);t.onerror=()=>no(t.error||new Error('Wallet storage transaction failed'));t.onabort=()=>no(t.error||new Error('Wallet storage transaction aborted'));try{q=f(t.objectStore('cards'))}catch(e){t.abort();no(e)}})},
  all(){return this.tx('readonly',s=>s.getAll())},put(c){return this.tx('readwrite',s=>s.put(c))},putMany(cs){return this.tx('readwrite',s=>cs.forEach(c=>s.put(c)))},del(id){return this.tx('readwrite',s=>s.delete(id))},clear(){return this.tx('readwrite',s=>s.clear())}};
const WL={cards:[],q:'',f:'all',unlocked:false,buf:'',mode:'',tmp:'',menu:false},WO={open:false},WD={},CS={d:null};
const wPin=()=>{try{return localStorage.getItem('tf_wpin')||''}catch(e){return ''}};
const wHash=p=>hashPin('w'+p);
const wImg=s=>s?`<img src="${s}" alt="">`:'';
/* encryption: a random data key seals every card. Since v2026.12 the key is kept on the phone (tf_wkp); older wallets are opened once with their old PIN and moved. */
const CR=()=>window.crypto&&window.crypto.subtle;
const B64=b=>{let s='';const u=new Uint8Array(b);for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode.apply(null,u.subarray(i,i+8192));return btoa(s)};
const UB=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const TE=new TextEncoder(),TD=new TextDecoder();
async function wKek(pw,salt,use){const k=await CR().importKey('raw',TE.encode(pw),'PBKDF2',false,['deriveKey']);return CR().deriveKey({name:'PBKDF2',salt,iterations:150000,hash:'SHA-256'},k,{name:'AES-GCM',length:256},false,use)}
async function wSeal(key,data){const iv=crypto.getRandomValues(new Uint8Array(12)),ct=await CR().encrypt({name:'AES-GCM',iv},key,data);return{iv:B64(iv),ct:B64(ct)}}
const wOpen=(key,o)=>CR().decrypt({name:'AES-GCM',iv:UB(o.iv)},key,UB(o.ct));
async function wlUseRaw(raw){WL.raw=raw;WL.key=await CR().importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt'])}
async function wlSetKey(pin,raw){const salt=crypto.getRandomValues(new Uint8Array(16)),kek=await wKek(pin,salt,['encrypt']);localStorage.setItem('tf_wkey',JSON.stringify({s:B64(salt),w:await wSeal(kek,raw)}))}
async function wlUnlock(pin){try{const m=JSON.parse(localStorage.getItem('tf_wkey')||'null');if(!m)return false;const kek=await wKek(pin,UB(m.s),['decrypt']);await wlUseRaw(new Uint8Array(await wOpen(kek,m.w)));return true}catch(e){return false}}
async function wlRecord(c){const{id,u,...rest}=c;return{id,u,enc:await wSeal(WL.key,TE.encode(JSON.stringify(rest)))}}
async function wlPut(c){await WDB.put(await wlRecord(c))}
async function wlCheck(v){
  if(localStorage.getItem('tf_wkey'))return wlUnlock(v);
  if(wHash(v)!==wPin())return false;
  const raw=crypto.getRandomValues(new Uint8Array(32));await wlSetKey(v,raw);await wlUseRaw(raw);try{localStorage.setItem('tf_wpin','k')}catch(e){}
  try{for(const r of await WDB.all())if(!r.enc){const{id,u,...rest}=r;await WDB.put({id,u,enc:await wSeal(WL.key,TE.encode(JSON.stringify(rest)))})}}catch(e){}
  return true;
}
async function wlLoad(){
  try{const out=[];if(WL.key)for(const r of await WDB.all()){try{out.push(r.enc?{...JSON.parse(TD.decode(await wOpen(WL.key,r.enc))),id:r.id,u:r.u}:r)}catch(e){}}
    WL.cards=out.sort((a,b)=>(b.fav?1:0)-(a.fav?1:0)||b.u-a.u)}catch(e){WL.cards=[];flash('Wallet storage is not available')}
}
/* The Wallet has no PIN of its own any more. Its photo key lives on this phone (tf_wkp); the app lock is the only lock.
   Wallets made before this change are opened once with their old PIN, then moved to the new key store. */
async function wlAutoKey(){
  let b=null;try{b=localStorage.getItem('tf_wkp')}catch(e){}
  if(b){try{await wlUseRaw(UB(b));return 'ok'}catch(e){}}
  let old=false;try{old=!!(localStorage.getItem('tf_wkey')||wPin())}catch(e){}
  if(old){
    let n=0;try{n=(await WDB.all()).length}catch(e){}
    if(n>0)return 'migrate';
    try{['tf_wkey','tf_wpin','tf_walock'].forEach(k=>localStorage.removeItem(k))}catch(e){}
  }
  const raw=crypto.getRandomValues(new Uint8Array(32));
  try{localStorage.setItem('tf_wkp',B64(raw))}catch(e){return 'fail'}
  await wlUseRaw(raw);return 'ok';
}
async function wlSearchOpen(){const r=await wlAutoKey();if(r!=='ok')return false;WL.unlocked=true;window.__wlSU=true;await wlLoad();return true}
const wSec=on=>{try{const p=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.WalletSecure;p&&p.set({on})}catch(e){}};
function wlLock(){WL.unlocked=false;WL.mode='';WL.buf='';WL.menu=false;WL.cards=[];WL.key=null;WL.raw=null;wlHide();wSec(false)}

try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}

/* PIN pad */
function wlPad(msg){
  const sub=msg||'The Wallet no longer has its own lock. Enter your old PIN once so your saved cards stay readable.';
  $('#wallet').innerHTML=`<div class="wl-pad"><div class="wl-lk">🔑</div><h2 style="margin:6px 0 0;font-size:calc(22px*var(--fs));font-weight:700">Enter your old Wallet PIN</h2><p style="min-height:22px;margin:6px 0 0;color:var(--sub);font-size:calc(14px*var(--fs))">${sub}</p><div class="idots">${[0,1,2,3].map(i=>`<i class="${i<WL.buf.length?'on':''}"></i>`).join('')}</div><div class="kpad">${[1,2,3,4,5,6,7,8,9,'x',0,'<'].map(k=>k==='x'?'<span></span>':`<button data-wk="${k}">${k==='<'?'⌫':k}</button>`).join('')}</div><button class="tbtn" data-wl="reset" style="margin-top:18px;color:var(--red)">Forgot PIN? Reset wallet</button></div>`;
}
function wlKey(k){
  if(k==='<'){WL.buf=WL.buf.slice(0,-1);wlPad();return}
  if(WL.buf.length>=4)return;WL.buf+=k;buzz(6);wlPad();if(WL.buf.length<4)return;
  const v=WL.buf;WL.buf='';
  setTimeout(async()=>{
    if(WL.mode!=='migrate')return;
    if(await wlCheck(v)){
      try{localStorage.setItem('tf_wkp',B64(WL.raw));['tf_wkey','tf_wpin','tf_walock'].forEach(x=>localStorage.removeItem(x))}
      catch(e){WL.key=null;WL.raw=null;wlPad('Could not save. Please try again');return}
      WL.unlocked=true;WL.mode='';flash('Done. The Wallet no longer needs a PIN');renderWallet();
    }else{buzz('err');wlPad('Wrong PIN, try again')}
  },120);
}

/* wallet page */
const fmtD=s=>new Date(s+'T00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
const wMask=n=>n.length>4?'•••• '+n.slice(-4):'••••';
const wlExp=c=>{if(!c.exp)return null;const d=Math.round((new Date(c.exp+'T00:00')-new Date(new Date().toDateString()))/864e5);return d<0?{t:'Expired',c:'bad'}:d===0?{t:'Expires today',c:'soon'}:d<=30?{t:'Expires in '+d+' days',c:'soon'}:null};
function wlListHTML(){
  const q=WL.q.toLowerCase(),L=WL.cards.filter(c=>(WL.f==='all'||(WL.f==='fav'?c.fav:WL.f==='soon'?wlExp(c):WL.f.startsWith('o:')?c.who===WL.f.slice(2):c.type===WL.f))&&(!q||(c.name+' '+(c.who||'')+' '+wtOf(c.type)[1]).toLowerCase().includes(q)));
  return L.length?`<div class="wl-stack">${L.map(c=>{const e=wlExp(c);return `<button class="wlc" data-wid="${c.id}" style="--c:${wtOf(c.type)[3]}">${wImg(c.front)}<span class="wlc-l">${wtOf(c.type)[2]} ${esc(c.name)}${c.who?' · '+esc(c.who):''}${c.fav?' ★':''}</span>${e?`<span class="wlc-x ${e.c}">${e.t}</span>`:''}</button>`}).join('')}</div>`
   :emptyBox('🪪',WL.cards.length?'No card matches':'Your wallet is empty','Add Aadhaar, PAN, college ID, ATM card and more. Photos stay encrypted on this phone.','');
}
async function renderWallet(){
  if(tab!=='wallet')return;
  if(!CR()){$('#wallet').innerHTML='<p style="padding:30px;text-align:center;color:var(--sub)">Encryption is not available in this browser, so the Wallet is turned off here. It works in the Android app and the installed web app.</p>';return}
  wSec(true);
  if(!WL.unlocked&&WL.mode!=='migrate'){
    let r='fail';try{r=await wlAutoKey()}catch(e){}
    if(tab!=='wallet')return;
    if(r==='migrate')WL.mode='migrate';
    else if(r==='ok'){WL.unlocked=true;WL.mode=''}
    else{$('#wallet').innerHTML='<p style="padding:30px;text-align:center;color:var(--sub)">The Wallet could not open its storage on this device. Check that the phone has free space, then try again.</p>';return}
  }
  if(WL.mode){wlPad();return}
  await wlLoad();if(tab!=='wallet'||!WL.unlocked)return;
  const owners=[...new Set(WL.cards.map(c=>c.who).filter(Boolean))],types=[...new Set(WL.cards.map(c=>c.type))],att=WL.cards.filter(wlExp).length;
  $('#wallet').innerHTML=`<div class="wl-top"><input id="wl-q" type="search" placeholder="Search cards" value="${esc(WL.q)}" autocomplete="off"><button class="wl-plus" data-wl="add" aria-label="Add card"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button><button class="chipbtn" data-wl="menu" aria-label="Wallet options">⋯</button></div>`
   +(WL.addMenu?`<div class="wl-menu"><button class="chipbtn" data-wl="scan">Scan with camera</button><button class="chipbtn" data-wl="gallery">From gallery</button><button class="chipbtn" data-wl="manual">Add manually</button></div>`:'')
   +(WL.menu?`<div class="wl-menu"><button class="chipbtn" data-wl="bk">Back up</button><button class="chipbtn" data-wl="rs">Restore</button><button class="chipbtn" data-wl="reset" style="color:var(--red)">Reset wallet</button></div>`:'')
   +(att&&WL.f!=='soon'?`<button class="wl-warn" data-wf="soon">⚠ ${att} card${att>1?'s':''} expired or expiring soon</button>`:'')
   +(WL.cards.length>1?`<div class="wl-chips">${[['all','All'],['fav','★ Favourites'],...(att?[['soon','⏰ Expiring']]:[]),...owners.map(o=>['o:'+o,'👤 '+o]),...types.map(k=>[k,wtOf(k)[1]])].map(([k,n])=>`<button data-wf="${k}" class="${WL.f===k?'on':''}">${n}</button>`).join('')}</div>`:'')
   +`<div id="wl-list">${wlListHTML()}</div>`;
}

/* overlay (viewer, editor, crop) */
function wlShow(h){const o=$('#wlo');o.className='';o.innerHTML=h;o.hidden=false;o.scrollTop=0;if(!WO.open){WO.open=true;history.pushState({tab,stack:stack.slice(),wl:1},'')}}
function wlHide(){const o=$('#wlo');if(!o)return;o.hidden=true;o.innerHTML='';WO.open=false}
const wlClose=()=>{if(WO.open)history.back();else wlHide()};
addEventListener('popstate',()=>{if(WO.open&&!(history.state&&history.state.wl))wlHide()});
function wlView(id){
  const c=WL.cards.find(x=>x.id===id);if(!c)return;WD.id=id;const e=wlExp(c);
  wlShow(`<div class="wlo-h"><button data-wl="close" aria-label="Close">✕</button><b>${esc(c.name)}</b><button data-wl="fav" aria-label="Favourite">${c.fav?'★':'☆'}</button></div>
  <div class="wlf" id="wlf" data-wl="flip"><div class="wlf-in"><div class="wlf-s">${wImg(c.front)}</div><div class="wlf-s wlf-b">${c.back?wImg(c.back):'<div class="wlf-no">No back side added</div>'}</div></div></div>
  <p class="wlo-s">${wtOf(c.type)[2]} ${wtOf(c.type)[1]}${c.who?' · '+esc(c.who):''}${c.exp?' · '+(e?`<b class="wlx ${e.c}">${e.t}</b>`:'valid till '+fmtD(c.exp)):''} · tap the card to flip</p>
  ${c.num?`<div class="wlo-n"><span id="wl-nv">${esc(wMask(c.num))}</span><button data-wl="reveal">Show</button><button data-wl="copy">Copy</button></div>`:''}
  ${c.note?`<p class="wlo-note">${esc(c.note)}</p>`:''}
  <div class="wlo-a"><button data-wl="flip"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 0 1 14-5l2 2M20 12a8 8 0 0 1-14 5l-2-2M20 4v5h-5M4 20v-5h5"/></svg><span>Flip</span></button><button data-wl="share"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M8 8l4-4 4 4"/><path d="M5 12v7h14v-7"/></svg><span>Share</span></button><button data-wl="edit"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19z"/></svg><span>Edit</span></button><button data-wl="del" class="dng"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/></svg><span>Delete</span></button></div>`);$('#wlo').classList.add('vw');
}
function wlEdit(id){
  const c=id&&WL.cards.find(x=>x.id===id);
  Object.keys(WD).forEach(k=>delete WD[k]);
  Object.assign(WD,c?{...c}:{id:'',type:'aadhaar',name:'',front:'',back:'',fav:false,num:'',note:'',exp:'',lead:30,tid:'',who:''});
  wlEditDraw();
}
function wlSnap(){['name','who','num','note','exp','lead'].forEach(k=>{const e=$('#wl-'+k);if(e)WD[k]=e.value})}
function wlEditDraw(){
  wlShow(`<div class="wlo-h"><button data-wl="close" aria-label="Close">✕</button><b>${WD.id?'Edit card':'New card'}</b><button class="chipbtn" data-wl="save">Save</button></div>
  <div class="wlo-b"><div class="wl-types">${WT.map(t=>`<button data-wt="${t[0]}" class="${WD.type===t[0]?'on':''}" style="--c:${t[3]}">${t[2]} ${t[1]}</button>`).join('')}</div>
  <input id="wl-name" class="wl-in" maxlength="40" placeholder="Name, e.g. My Aadhaar" value="${esc(WD.name||'')}">
  <input id="wl-who" class="wl-in" maxlength="24" list="wl-owners" placeholder="Whose card? e.g. Dad (optional)" value="${esc(WD.who||'')}" autocomplete="off"><datalist id="wl-owners">${[...new Set(WL.cards.map(c=>c.who).filter(Boolean))].map(o=>`<option value="${esc(o)}">`).join('')}</datalist>
  <div class="wl-slots">${['front','back'].map(s=>WD[s]?`<div class="wl-slot has" data-slot="${s}">${wImg(WD[s])}<span class="wl-tag">${s==='front'?'Front':'Back'} · tap to crop or change</span></div>`:`<div class="wl-slot"><span class="wl-sl">${s==='front'?'Front side':'Back side (optional)'}</span><div class="wl-sb"><button data-cam="${s}"><svg class="ic" viewBox="0 0 24 24"><path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg> Camera</button><button data-gal="${s}"><svg class="ic" viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="14" rx="2"/><circle cx="9" cy="10" r="1.5"/><path d="M5 18l5-5 3 3 3-3 3 3"/></svg> Gallery</button></div></div>`).join('')}</div>
  ${WD.menu&&WD[WD.menu]?`<div class="wl-sm"><button data-cam="${WD.menu}">Retake</button><button data-gal="${WD.menu}">Choose another</button><button data-wl="adj">Crop manually</button><button data-wl="rmslot" class="dng">Remove</button></div>`:''}
  ${''}
  <input id="wl-num" class="wl-in" maxlength="40" placeholder="Card / ID number (optional)" value="${esc(WD.num||'')}" autocomplete="off">
  <div class="wl-r2"><label>Expiry date<input id="wl-exp" type="date" class="wl-in" value="${esc(WD.exp||'')}"></label><label>Remind me<select id="wl-lead" class="wl-in">${[7,30,60].map(n=>`<option value="${n}"${+WD.lead===n?' selected':''}>${n} days before</option>`).join('')}</select></label></div>
  <textarea id="wl-note" class="wl-in" rows="2" maxlength="200" placeholder="Notes, e.g. helpline number. Never store a PIN or CVV.">${esc(WD.note||'')}</textarea>
  <p class="wlo-s">Photos are cropped and sharpened automatically. You can adjust them after.</p></div>`);
}

/* crop: auto-detect, 4 draggable corners, perspective flatten */
function autoQuad(cv){
  const W=cv.width,H=cv.height,s=Math.min(1,220/Math.max(W,H)),w=Math.max(8,Math.round(W*s)),h=Math.max(8,Math.round(H*s)),t=document.createElement('canvas');
  t.width=w;t.height=h;const x=t.getContext('2d',{willReadFrequently:true});x.drawImage(cv,0,0,w,h);
  const d=x.getImageData(0,0,w,h).data,g=new Float32Array(w*h),e=new Float32Array(w*h);let sum=0;
  for(let i=0;i<w*h;i++)g[i]=.3*d[i*4]+.59*d[i*4+1]+.11*d[i*4+2];
  for(let y=1;y<h-1;y++)for(let X=1;X<w-1;X++){const i=y*w+X,m=Math.abs(g[i+1]-g[i-1])+Math.abs(g[i+w]-g[i-w]);e[i]=m;sum+=m}
  const th=Math.max(30,sum/(w*h)*2.5),col=new Float32Array(w),row=new Float32Array(h);
  for(let y=1;y<h-1;y++)for(let X=1;X<w-1;X++)if(e[y*w+X]>th){col[X]++;row[y]++}
  const f=(a,n,k)=>{let i=0,j=n-1;while(i<n&&a[i]<k)i++;while(j>i&&a[j]<k)j--;return[i,j]};
  const[l,r]=f(col,w,h*.22),[tp,b]=f(row,h,w*.22);
  let q=[l/w*W,tp/h*H,r/w*W,b/h*H];
  let fb=false;if(r-l<w*.3||b-tp<h*.3){q=[W*.08,H*.12,W*.92,H*.88];fb=true}
  const Q=[{x:q[0],y:q[1]},{x:q[2],y:q[1]},{x:q[2],y:q[3]},{x:q[0],y:q[3]}];Q.fb=fb;return Q;
}
function warp(cv,P,W,H){
  const S=cv.getContext('2d').getImageData(0,0,cv.width,cv.height).data,sw=cv.width,sh=cv.height;
  const[x0,x1,x2,x3]=P.map(p=>p.x),[y0,y1,y2,y3]=P.map(p=>p.y);
  const dx1=x1-x2,dx2=x3-x2,dx3=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,dy3=y0-y1+y2-y3,den=dx1*dy2-dx2*dy1;
  const g=(dx3*dy2-dx2*dy3)/den,h=(dx1*dy3-dx3*dy1)/den,a=x1-x0+g*x1,b=x3-x0+h*x3,d=y1-y0+g*y1,e=y3-y0+h*y3;
  const out=document.createElement('canvas');out.width=W;out.height=H;const ox=out.getContext('2d'),od=ox.createImageData(W,H),D=od.data;
  const cx=v=>v<0?0:v>sw-1?sw-1:v,cy=v=>v<0?0:v>sh-1?sh-1:v;
  for(let y=0;y<H;y++){const t=(y+.5)/H;for(let x=0;x<W;x++){
    const s=(x+.5)/W,z=g*s+h*t+1,px=(a*s+b*t+x0)/z-.5,py=(d*s+e*t+y0)/z-.5,ix=Math.floor(px),iy=Math.floor(py),fx=px-ix,fy=py-iy;
    const A=(cy(iy)*sw+cx(ix))*4,B=(cy(iy)*sw+cx(ix+1))*4,C=(cy(iy+1)*sw+cx(ix))*4,E=(cy(iy+1)*sw+cx(ix+1))*4,o=(y*W+x)*4;
    for(let k=0;k<3;k++)D[o+k]=(S[A+k]*(1-fx)+S[B+k]*fx)*(1-fy)+(S[C+k]*(1-fx)+S[E+k]*fx)*fy;
    D[o+3]=255}}
  ox.putImageData(od,0,0);return out;
}
function loadSrc(file){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{const s=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*s);c.height=Math.round(im.naturalHeight*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c)};im.onerror=()=>{URL.revokeObjectURL(u);no()};im.src=u})}

function wlCropDraw(){
  const cv=CS.cv,m=Math.max(cv.width,cv.height);
  wlShow(`<div class="wlo-h"><button data-wl="cback">‹ Back</button><b>Crop ${WD.slot}</b><button class="chipbtn" data-wl="use">Use</button></div>
  <div class="wlo-b"><div class="wl-crop"><canvas id="wl-cc"></canvas><svg id="wl-sv" viewBox="0 0 ${cv.width} ${cv.height}"><polygon id="wl-pg"/>${[0,1,2,3].map(i=>`<circle data-i="${i}" r="${m/24}"/>`).join('')}</svg></div>
  <div class="wl-fx">${[['org','Original'],['enh','Enhance'],['bw','B&amp;W']].map(([k,n])=>`<button data-fx="${k}" class="${CS.fx===k?'on':''}">${n}</button>`).join('')}</div>
  <div class="wl-fx"><button data-wl="rot">⟳ Rotate</button><button data-wl="auto">Auto-detect</button></div>
  <p class="wlo-s">Drag the four corners onto the corners of the card. Tilted photos are straightened.</p></div>`);
  const c=$('#wl-cc');c.width=cv.width;c.height=cv.height;c.getContext('2d').drawImage(cv,0,0);wlPoly();
}
function wlPoly(){const pg=$('#wl-pg');if(!pg)return;pg.setAttribute('points',CS.q.map(p=>p.x+','+p.y).join(' '));document.querySelectorAll('#wl-sv circle').forEach(c=>{const p=CS.q[+c.dataset.i];c.setAttribute('cx',p.x);c.setAttribute('cy',p.y)})}
function wlUse(){
  WD.src=WD.src||{};WD.src[WD.slot]=CS.cv;
  const P=CS.q;let ar=0;for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)%4];ar+=a.x*b.y-b.x*a.y}
  if(Math.abs(ar)/2<CS.cv.width*CS.cv.height*.02){flash('Move the corners onto the card');return}
  let out;try{out=warp(CS.cv,P,856,540)}catch(e){flash('Could not crop that photo');return}
  if(CS.fx!=='org'){const f=document.createElement('canvas');f.width=856;f.height=540;const x=f.getContext('2d');x.filter=CS.fx==='bw'?'grayscale(1) contrast(1.35) brightness(1.08)':'contrast(1.18) brightness(1.06) saturate(1.12)';x.drawImage(out,0,0);out=f}
  WD[WD.slot]=out.toDataURL('image/jpeg',.88);wlEditDraw();
}
/* v4: expiry reminder task */
function wlTask(rec){
  const i=tasks.findIndex(t=>t.id===rec.tid);if(i>-1)tasks.splice(i,1);rec.tid='';
  const ex=rec.exp&&new Date(rec.exp+'T09:00');if(!ex||isNaN(ex)||ex<Date.now())return null;
  let r=new Date(ex.getTime()-rec.lead*864e5);if(r<Date.now())r=new Date(Date.now()+12e4);
  const e=new Date(r.getTime()+18e5),sd=ymd(r),en=ymd(e)!==sd?'23:59':pad(e.getHours())+':'+pad(e.getMinutes());
  const t={id:uid(),done:false,title:'Renew '+wtOf(rec.type)[1]+' (expires '+fmtD(rec.exp)+')',desc:'From your Wallet',category:'Task',date:sd,start:pad(r.getHours())+':'+pad(r.getMinutes()),end:en,tags:['wallet'],pri:null,rem:[0],fired:[],subs:[]};
  t.fired=fireTimes(t).filter(f=>f<=Date.now());tasks.push(t);rec.tid=t.id;return t;
}
async function wlSave(){
  wlSnap();
  if(!WD.front){flash('Add the front side first');return}
  const rec={id:WD.id||uid(),type:WD.type,name:(WD.name||'').trim()||wtOf(WD.type)[1],who:(WD.who||'').trim(),front:WD.front,back:WD.back||'',fav:!!WD.fav,num:(WD.num||'').trim(),note:(WD.note||'').trim(),exp:WD.exp||'',lead:+WD.lead||30,tid:WD.tid||'',u:Date.now()};
  const oldTasks=tasks.slice(),reminder=wlTask(rec);
  try{await wlPut(rec)}catch(e){tasks=oldTasks;Store.save(tasks);render();console.error('wallet save',e);flash('Could not save the card'+(e&&e.name?' ('+e.name+')':'')+(e&&e.name==='QuotaExceededError'?'. Free some phone storage and try again':'. Please try again'));return}
  Store.save(tasks);if(reminder)askPerm();render();
  flash(rec.tid?'Saved, reminder added to your tasks':'Saved to wallet');wlClose();renderWallet();
}

/* v4: delivering files */
function wlB64(b){return new Promise(r=>{const f=new FileReader();f.onload=()=>r(String(f.result).split(',')[1]);f.readAsDataURL(b)})}
async function wlDeliver(b,name,mime,share){
  const f=new File([b],name,{type:mime});
  if(share&&navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e&&e.name==='AbortError')return}}
  const fs=FS();
  if(fs){try{await askFsPerm()}catch(e){}const d64=await wlB64(b);for(const[dir,path]of[['DOCUMENTS','TaskFlow/'+name],['DOCUMENTS',name],['EXTERNAL','TaskFlow/'+name]]){try{await fs.writeFile({path,data:d64,directory:dir,recursive:true});flash(dir==='DOCUMENTS'?'Saved to Documents/'+path:'Saved in the app storage');return}catch(e){}}
    if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e&&e.name==='AbortError')return}}}
  const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove();flash('File saved');
}

/* v4: safe share with watermark */
const WS={};
function wlShareForm(){
  const c=WL.cards.find(x=>x.id===WS.c);if(!c)return;if(!c.back&&WS.sides!=='front')WS.sides='front';
  wlShow(`<div class="wlo-h"><button data-wl="vback">‹ Back</button><b>Share safely</b><span style="width:34px"></span></div>
  <div class="wlo-b"><p class="wlo-s">A watermark with the reason and today's date is stamped across the image, so it is hard to reuse for anything else.</p>
  <div class="wl-fx" style="margin:0">${[['front','Front'],...(c.back?[['back','Back'],['both','Both']]:[])].map(([k,n])=>`<button data-wl="ss:${k}" class="${WS.sides===k?'on':''}">${n}</button>`).join('')}</div>
  <input id="wl-why" class="wl-in" maxlength="40" value="${esc(WS.why)}" placeholder="Reason, e.g. For college admission only">
  <button class="pbtn" data-wl="ss-make">Preview</button></div>`);
}
const wLoadImg=s=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=s});
async function wlMakeShare(){
  const c=WL.cards.find(x=>x.id===WS.c),w=$('#wl-why');if(!c)return;if(w)WS.why=w.value.trim()||'For verification only';
  const list=WS.sides==='both'?['front','back']:[WS.sides],ims=await Promise.all(list.map(s=>wLoadImg(c[s]))),W=856,H=540,g=24,cv=document.createElement('canvas');
  cv.width=W+g*2;cv.height=(H+g)*ims.length+g;const x=cv.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,cv.width,cv.height);
  ims.forEach((im,i)=>x.drawImage(im,g,g+i*(H+g),W,H));
  const txt=WS.why+' · '+fmtD(ymd(new Date())),span=Math.hypot(cv.width,cv.height);
  x.save();x.rotate(-Math.PI/7);x.font='700 32px sans-serif';x.textBaseline='middle';const tw=x.measureText(txt).width+90;x.lineWidth=5;x.strokeStyle='rgba(255,255,255,.4)';x.fillStyle='rgba(190,0,0,.36)';
  for(let yy=-span/2,r=0;yy<span;yy+=105,r++)for(let xx=-span/2-(r%2)*tw/2;xx<span;xx+=tw){x.strokeText(txt,xx,yy);x.fillText(txt,xx,yy)}
  x.restore();
  const b=await new Promise(r=>cv.toBlob(r,'image/jpeg',.9));if(!b){flash('Could not create the image');return}
  WS.blob=b;WS.name='wallet-'+c.type+'-'+ymd(new Date())+'-'+pad(new Date().getHours())+pad(new Date().getMinutes())+pad(new Date().getSeconds())+'.jpg';
  wlShow(`<div class="wlo-h"><button data-wl="ss-back">‹ Back</button><b>Preview</b><span style="width:34px"></span></div>
  <div class="wlo-b"><img src="${URL.createObjectURL(b)}" alt="" style="width:100%;border-radius:12px;background:#fff"><button class="pbtn" data-wl="ss-send">Share / Save</button><p class="wlo-s">This copy leaves the wallet and is not encrypted. Delete it once it has been used.</p></div>`);
}

/* v4: encrypted backup and restore */
function wlAsk(title,sub,two,cb){
  WL.ask=cb;WL.two=two;
  wlShow(`<div class="wlo-h"><button data-wl="close" aria-label="Close">✕</button><b>${title}</b><span style="width:34px"></span></div>
  <div class="wlo-b"><p class="wlo-s">${sub}</p><input id="wl-p1" type="password" class="wl-in" placeholder="Password" autocomplete="off">${two?'<input id="wl-p2" type="password" class="wl-in" placeholder="Repeat password" autocomplete="off">':''}<button class="pbtn" data-wl="ask-ok">Continue</button><p id="wl-pe" class="wlo-s" style="color:#ff6b6b;min-height:18px"></p></div>`);
}
async function wlPack(pw,obj){const salt=crypto.getRandomValues(new Uint8Array(16)),k=await wKek(pw,salt,['encrypt']);return JSON.stringify({tfw:1,s:B64(salt),...await wSeal(k,TE.encode(JSON.stringify(obj)))})}
async function wlUnpack(pw,txt){const j=JSON.parse(txt);if(!j.tfw)throw 0;return JSON.parse(TD.decode(await wOpen(await wKek(pw,UB(j.s),['decrypt']),j)))}
async function wlBackup(pw){
  const txt=await wlPack(pw,{app:'taskflow-wallet',v:1,cards:WL.cards});
  await wlDeliver(new Blob([txt],{type:'application/octet-stream'}),'taskflow-wallet-'+ymd(new Date())+'-'+pad(new Date().getHours())+pad(new Date().getMinutes())+pad(new Date().getSeconds())+'.tfw','application/octet-stream',false);
}
async function wlRestore(pw,txt){
  const d=await wlUnpack(pw,txt);if(!d||!Array.isArray(d.cards))throw 0;const oldTasks=tasks.slice(),records=[];let reminders=0;
  try{
    for(const source of d.cards){
      if(!source||typeof source.id!=='string'||!source.id||typeof source.front!=='string'||!source.front)continue;
      const c={...source};if(c.exp&&!tasks.some(t=>t.id===c.tid)&&wlTask(c))reminders++;
      records.push(await wlRecord(c))
    }
    try{await WDB.putMany(records)}catch(e){const err=new Error('Could not write wallet cards');err.name=e&&e.name==='QuotaExceededError'?'QuotaExceededError':'WalletStorageError';throw err}
  }catch(e){tasks=oldTasks;Store.save(tasks);if(reminders)render();throw e}
  if(reminders){Store.save(tasks);askPerm();render()}
  return records.length;
}


/* v7.25: automatic crop, so a photo becomes a card in one step */
async function wlAuto(file){
  let cv;try{cv=await loadSrc(file)}catch(e){flash('Could not open that photo');return}
  let q=autoQuad(cv);
  if(!q.fb){const w=q[1].x-q[0].x,h=q[3].y-q[0].y;if(h>w*1.15){const r=document.createElement('canvas');r.width=cv.height;r.height=cv.width;const x=r.getContext('2d');x.translate(cv.height,0);x.rotate(Math.PI/2);x.drawImage(cv,0,0);cv=r;q=autoQuad(cv)}}
  CS.cv=cv;CS.q=q;CS.fx='enh';wlCropDraw();
  if(q.fb)flash('Drag the corners onto the card');
}
/* crop again: from the original photo if it is still here, else from the saved picture */
function wlAdjust(sl){
  if(!WD[sl])return;WD.slot=sl;WD.menu='';
  const open=(cv,fresh)=>{CS.cv=cv;const W=cv.width,H=cv.height;CS.q=fresh?autoQuad(cv):[{x:0,y:0},{x:W,y:0},{x:W,y:H},{x:0,y:H}];CS.fx=fresh?'enh':'org';wlCropDraw()};
  if(WD.src&&WD.src[sl])return open(WD.src[sl],true);
  const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;c.getContext('2d').drawImage(im,0,0);open(c,false)};
  im.onerror=()=>flash('Could not open that picture');im.src=WD[sl];
}
/* clicks */
async function wlClick(e){
  const t=e.target.closest('[data-wl],[data-wt],[data-slot],[data-cam],[data-gal],[data-wid],[data-wf],[data-wk],[data-fx]');if(!t)return;const d=t.dataset;
  if(d.wk!==undefined)return wlKey(d.wk);
  if(d.wid)return wlView(d.wid);
  if(d.wf){WL.f=d.wf;return renderWallet()}
  if(d.wt){wlSnap();WD.tt=1;WD.type=d.wt;return wlEditDraw()}
  if(d.cam||d.gal){wlSnap();WD.slot=d.cam||d.gal;WD.menu='';const f=$(d.cam?'#wl-cam':'#wl-file');f.value='';return f.click()}
  if(d.slot){wlSnap();WD.menu=WD.menu===d.slot?'':d.slot;return wlEditDraw()}
  if(d.fx){CS.fx=d.fx;document.querySelectorAll('.wl-fx [data-fx]').forEach(b=>b.classList.toggle('on',b.dataset.fx===d.fx));return}
  const a=d.wl;
  if(a==='add'){WL.addMenu=!WL.addMenu;renderWallet()}
  else if(a==='scan'||a==='gallery'){WL.addMenu=false;renderWallet();wlEdit('');WD.slot='front';const f=$(a==='scan'?'#wl-cam':'#wl-file');f.value='';f.click()}
  else if(a==='manual'){WL.addMenu=false;wlEdit('')}
  else if(a==='adj'){wlSnap();wlAdjust(WD.menu)}
  else if(a==='rmslot'){const sl=WD.menu;WD[sl]='';if(WD.src)delete WD.src[sl];WD.menu='';wlEditDraw()}
  else if(a==='menu'){WL.menu=!WL.menu;renderWallet()}
  else if(a==='reset'&&await tfConfirm('Reset the wallet? This deletes every card. It cannot be undone.')){
    try{await WDB.clear()}catch(e){wlLock();flash('Could not reset the wallet. Please try again.');renderWallet();return}
    let ok=true;for(const k of ['tf_wpin','tf_wkey','tf_walock','tf_wkp']){try{localStorage.removeItem(k)}catch(e){ok=false}}
    wlLock();flash(ok?'Wallet reset':'Cards deleted, but the old key could not be removed');renderWallet()
  }
  else if(a==='close')wlClose();
  else if(a==='flip'){const f=$('#wlf');if(f)f.classList.toggle('flip')}
  else if(a==='fav'){const c=WL.cards.find(x=>x.id===WD.id);if(c){const oldFav=c.fav,oldU=c.u;c.fav=!c.fav;c.u=Date.now();try{await wlPut(c)}catch(e){c.fav=oldFav;c.u=oldU;flash(e&&e.name==='QuotaExceededError'?'Not enough phone storage to update the card':'Could not update favourites');return}wlView(c.id);flash(c.fav?'Added to favourites':'Removed from favourites')}}
  else if(a==='edit'){const id=WD.id;wlEdit(id)}
  else if(a==='del'){const c=WL.cards.find(x=>x.id===WD.id);if(c&&await sure('Delete "'+c.name+'" from the wallet?')){
    try{await WDB.del(c.id)}catch(e){flash(e&&e.name==='QuotaExceededError'?'Not enough phone storage to delete the card':'Could not delete the card');return}
    const i=tasks.findIndex(t=>t.id===c.tid);if(i>-1){tasks.splice(i,1);Store.save(tasks);render()}
    flash('Card deleted');wlClose();renderWallet()
  }}
  else if(a==='save')wlSave();
  else if(a==='rmback'){wlSnap();WD.back='';wlEditDraw()}
  else if(a==='share'){const c=WL.cards.find(x=>x.id===WD.id);if(c){WS.c=c.id;WS.sides='front';WS.why='For verification only';wlShareForm()}}
  else if(a==='vback')wlView(WS.c);
  else if(a&&a.startsWith('ss:')){const q=$('#wl-why');if(q)WS.why=q.value;WS.sides=a.slice(3);wlShareForm()}
  else if(a==='ss-make')wlMakeShare();
  else if(a==='ss-back')wlShareForm();
  else if(a==='ss-send')wlDeliver(WS.blob,WS.name,'image/jpeg',true);
  else if(a==='reveal'){const c=WL.cards.find(x=>x.id===WD.id),s=$('#wl-nv');if(!c||!s)return;const on=t.textContent==='Show';s.textContent=on?c.num:wMask(c.num);t.textContent=on?'Hide':'Show';clearTimeout(WL.rv);if(on)WL.rv=setTimeout(()=>{const s2=$('#wl-nv');if(s2){s2.textContent=wMask(c.num);t.textContent='Show'}},10000)}
  else if(a==='copy'){const c=WL.cards.find(x=>x.id===WD.id);if(!c)return;try{await navigator.clipboard.writeText(c.num);flash('Number copied')}catch(_){const x=document.createElement('textarea');x.value=c.num;document.body.appendChild(x);x.select();try{document.execCommand('copy');flash('Number copied')}catch(__){flash('Could not copy')}x.remove()}}
  else if(a==='bk'){WL.menu=false;if(!WL.cards.length){flash('Nothing to back up yet');renderWallet();return}wlAsk('Back up wallet','Choose a password. You will need it to restore. It is not your Wallet PIN and it cannot be recovered.',true,async pw=>{try{await wlBackup(pw);wlClose()}catch(_){$('#wl-pe').textContent='Could not create the backup'}})}
  else if(a==='rs'){WL.menu=false;const f=$('#wl-rf');f.value='';f.click()}
  else if(a==='ask-ok'){const p1=$('#wl-p1').value,p2=$('#wl-p2'),er=$('#wl-pe');if(WL.two){if(p1.length<6){er.textContent='Use at least 6 characters';return}if(!p2||p1!==p2.value){er.textContent='The passwords do not match';return}}else if(!p1){er.textContent='Enter the password';return}WL.ask(p1)}
  else if(a==='cback'){wlEditDraw()}
  else if(a==='use')wlUse();
  else if(a==='rot'){const s=CS.cv,c=document.createElement('canvas');c.width=s.height;c.height=s.width;const x=c.getContext('2d');x.translate(s.height,0);x.rotate(Math.PI/2);x.drawImage(s,0,0);CS.cv=c;CS.q=autoQuad(c);wlCropDraw()}
  else if(a==='auto'){CS.q=autoQuad(CS.cv);wlPoly()}
}
$('#wallet').addEventListener('click',wlClick);$('#wlo').addEventListener('click',wlClick);
$('#wallet').addEventListener('input',e=>{if(e.target.id==='wl-q'){WL.q=e.target.value;const l=$('#wl-list');if(l)l.innerHTML=wlListHTML()}});
$('#wl-file').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(f)wlAuto(f)});$('#wl-cam').addEventListener('change',e=>{const f=e.target.files&&e.target.files[0];if(f)wlAuto(f)});
document.addEventListener('pointerdown',e=>{const c=e.target.closest&&e.target.closest('#wl-sv circle');if(!c)return;CS.d=+c.dataset.i;try{c.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
document.addEventListener('pointermove',e=>{if(CS.d==null)return;const sv=$('#wl-sv');if(!sv){CS.d=null;return}const r=sv.getBoundingClientRect(),W=CS.cv.width,H=CS.cv.height;CS.q[CS.d]={x:Math.min(W,Math.max(0,(e.clientX-r.left)/r.width*W)),y:Math.min(H,Math.max(0,(e.clientY-r.top)/r.height*H))};wlPoly()});
document.addEventListener('pointerup',()=>{CS.d=null});document.addEventListener('pointercancel',()=>{CS.d=null});
$('#wl-rf').addEventListener('change',async e=>{const f=e.target.files&&e.target.files[0];if(!f)return;let txt='';try{txt=await f.text()}catch(_){flash('Could not read that file');return}
  wlAsk('Restore wallet','Enter the password you chose when you made this backup.',false,async pw=>{try{const n=await wlRestore(pw,txt);flash('Restored '+n+' card'+(n===1?'':'s'));wlClose();renderWallet()}catch(e){$('#wl-pe').textContent=e&&e.name==='QuotaExceededError'?'Not enough phone storage to restore the wallet':e&&e.name==='WalletStorageError'?'Could not save restored cards. Please try again':'Wrong password, or not a wallet backup'}})});
if(location.hash==='#wallet')setTimeout(()=>{try{setTab('wallet')}catch(e){}},600);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){if(WL.unlocked||WO.open)document.body.classList.add('wl-priv')}
  else document.body.classList.remove('wl-priv');
});

