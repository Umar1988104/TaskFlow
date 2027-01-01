/* ===== Breach: crack the vault code by logic. Real work earns the tools ===== */
const BRX_LV=[[3,6],[4,6],[4,8],[5,8]],BRX_SYM='ABCDEF79';
function brxLoad(){
  const s=Object.assign({d:'',used:0,scans:0,wins:0,xp:0,streak:0,best:0,cur:null},jget('tf_breach',{})),d=ymd(new Date());
  if(s.d!==d){s.d=d;s.used=0;s.scans=0}return s;
}
const brxSave=s=>jset('tf_breach',s);
/* keys from finished tasks, scans from logged expenses, double points once income is logged */
function brxPower(s){
  const d=ymd(new Date()),done=new Set(loadLog().filter(x=>x.d===d).map(x=>x.id)).size;
  const exp=M.tx.filter(t=>t.date===d&&t.kind!=='inc'&&!t.mv).length+cashLog().filter(e=>e.date===d&&e.amt<0&&!e.mv).length;
  return{keys:Math.max(0,3+Math.min(done,10)-s.used),scans:Math.max(0,Math.min(exp,3)-s.scans),double:M.tx.some(t=>t.date===d&&t.kind==='inc'&&!t.mv)};
}
/* declared as a function because Home can draw before this file has run */
function brxRank(xp){const R=['Trainee','Analyst','Engineer','Architect','Cipher Master'];return R[Math.min(R.length-1,Math.floor(Math.sqrt(xp/60)))]}
const brxLevel=s=>Math.min(BRX_LV.length-1,Math.floor(s.wins/3));
function brxScore(code,g){
  let hit=0;const a={},b={};
  for(let i=0;i<code.length;i++){if(code[i]===g[i])hit++;else{a[code[i]]=(a[code[i]]||0)+1;b[g[i]]=(b[g[i]]||0)+1}}
  let near=0;for(const k in b)near+=Math.min(b[k],a[k]||0);return hit+':'+near;
}
/* how many codes still fit every clue */
function brxLeft(c){
  let n=0;const S_=BRX_SYM.slice(0,c.k),walk=p=>{
    if(p.length===c.code.length){if(c.tries.every(t=>brxScore(p,t.g)===t.r)&&c.shown.every(i=>p[i]===c.code[i]))n++;return}
    for(const ch of S_)walk(p+ch)};
  walk('');return n;
}
let brxIn='',brxMsg='';
function brxStart(){
  const s=brxLoad();if(brxPower(s).keys<1){brxMsg='No keys left. Finish a task to earn one.';brxDraw();return}
  const[len,k]=BRX_LV[brxLevel(s)];s.used++;
  s.cur={code:Array.from({length:len},()=>BRX_SYM[Math.random()*k|0]).join(''),k,tries:[],shown:[],over:'',left:k**len};
  brxIn='';brxMsg='';brxSave(s);brxDraw();
}
function brxGuess(){
  const s=brxLoad(),c=s.cur;if(!c||c.over||brxIn.length!==c.code.length)return;
  const r=brxScore(c.code,brxIn),before=c.left;c.tries.push({g:brxIn,r});c.left=brxLeft(c);
  brxMsg=`That clue gave ${Math.log2(before/c.left).toFixed(1)} bits of information.`;brxIn='';
  if(r===c.code.length+':0'){
    c.over='win';const pts=(10+c.code.length*5+(8-c.tries.length)*5)*(brxPower(s).double?2:1);
    s.xp+=pts;s.wins++;s.streak++;s.best=Math.max(s.best,s.streak);brxMsg=`Vault breached in ${c.tries.length}. +${pts} XP`;buzz(30);
  }else if(c.tries.length>=8){c.over='lose';s.streak=0;brxMsg='Locked out. The code was '+c.code}
  else buzz(8);
  brxSave(s);brxDraw();
}
function brxDraw(){
  const o=$('#brx');if(!o)return;const s=brxLoad(),p=brxPower(s),c=s.cur,live=c&&!c.over;
  const dots=r=>{const[h,n]=r.split(':').map(Number);return'<i class="h"></i>'.repeat(h)+'<i class="n"></i>'.repeat(n)};
  o.innerHTML=`<div class="brx-in"><div class="brx-top"><div><b>BREACH</b><small>${brxRank(s.xp)} · ${s.xp} XP · level ${brxLevel(s)+1}</small></div><button data-brx="x" aria-label="Close">✕</button></div>
<div class="brx-st"><span><b>${p.keys}</b>keys</span><span><b>${p.scans}</b>scans</span><span><b>${s.streak}</b>streak</span><span><b>${p.double?'×2':'×1'}</b>XP</span></div>
${c?`<div class="brx-log">${c.tries.map(t=>`<p><code>${t.g}</code><span aria-label="${t.r.split(':')[0]} exact, ${t.r.split(':')[1]} misplaced">${dots(t.r)}</span></p>`).join('')}</div>
<p class="brx-msg">${brxMsg||'Green: right symbol, right place. Amber: right symbol, wrong place.'}<br><small>${c.left.toLocaleString('en-IN')} possible code${c.left===1?'':'s'} · ${8-c.tries.length} tries left</small></p>`
:`<p class="brx-intro">A vault hides a secret code. Use the clues to work it out in 8 tries.<br><br>Finished tasks give keys. Logged expenses give scans. Logging income doubles XP.</p><p class="brx-msg">${brxMsg}</p>`}
${live?`<div class="brx-slots">${Array.from(c.code,(x,i)=>`<b class="${c.shown.includes(i)?'sh':''}">${brxIn[i]||(c.shown.includes(i)?c.code[i]:'·')}</b>`).join('')}</div>
<div class="brx-pad">${Array.from(BRX_SYM.slice(0,c.k),ch=>`<button data-brx="k${ch}">${ch}</button>`).join('')}</div>
<div class="brx-act"><button data-brx="del">Delete</button><button data-brx="scan"${p.scans?'':' disabled'}>Scan</button><button class="go" data-brx="go"${brxIn.length===c.code.length?'':' disabled'}>Break in</button></div>`
:`<div class="brx-act"><button class="go" data-brx="new">${c?'Next vault':'Start'} · 1 key</button></div>`}</div>`;
}
function brxClose(){const o=$('#brx');if(!o)return;o.remove();if(tab==='home')renderHome()}
function openBreach(){
  brxClose();brxMsg='';const o=document.createElement('div');o.id='brx';o.setAttribute('role','dialog');o.setAttribute('aria-label','Breach');o.dataset.noswipe='';document.body.appendChild(o);
  ['touchstart','touchend','pointerdown'].forEach(n=>o.addEventListener(n,e=>e.stopPropagation()));
  o.addEventListener('click',e=>{
    e.stopPropagation();const b=e.target.closest('[data-brx]');if(!b)return;const a=b.dataset.brx,s=brxLoad(),c=s.cur;
    if(a==='x'){history.back();return}if(a==='new'){brxStart();return}if(a==='go'){brxGuess();return}
    if(!c||c.over)return;
    if(a==='del')brxIn=brxIn.slice(0,-1);
    else if(a==='scan'){const i=[...c.code].findIndex((x,j)=>!c.shown.includes(j));if(i<0||!brxPower(s).scans)return;c.shown.push(i);s.scans++;c.left=brxLeft(c);brxSave(s);brxMsg=`Scan: position ${i+1} is ${c.code[i]}.`}
    else if(brxIn.length<c.code.length){brxIn+=a.slice(1);buzz(4)}
    brxDraw();
  });
  history.pushState(Object.assign({},history.state,{brx:1}),'');brxDraw();
}
addEventListener('popstate',()=>{if(!(history.state&&history.state.brx))brxClose()});
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-brxopen]')){e.stopPropagation();buzz(6);openBreach()}},true);
