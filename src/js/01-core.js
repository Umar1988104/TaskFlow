
/* ===== core ===== */
const $=s=>document.querySelector(s);
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const MON=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
const DOW=['sun','mon','tue','wed','thu','fri','sat'],DOWN=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const COLORS={Contest:'#af52de',Homework:'#007aff',Assignment:'#ff9500',Exam:'#ff3b30',Task:'#8e8e93'};
const PC={high:'#ff3b30',med:'#ff9500',low:'#34c759'},PR={high:0,med:1,low:2},PRL={high:'High',med:'Medium',low:'Low'};
const KEY='taskflow.v1',SKEY='taskflow.settings',LOGKEY='taskflow.log',CKEY='taskflow.contests';
const jget=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
var dver=0;const jset=(k,v)=>{dver++;try{localStorage.setItem(k,JSON.stringify(v))}catch(e){try{if(!window.__lsw||Date.now()-window.__lsw>6e4){window.__lsw=Date.now();flash('Phone storage is full. Recent changes may not be saved')}}catch(_){}}};
const Store={load:()=>jget(KEY,[]),save(t){jset(KEY,t);setTimeout(sync,0)}};
const FRESH=(()=>{try{return !localStorage.getItem('taskflow.settings')}catch(e){return false}})();
const DEF={theme:'auto',accent:'#6f4cff',anim:true,haptics:true,rem:[60,10],snooze:10,name:'',h24:false,ampm:'contest',showDone:true,tags:true,morning:true,morningTime:'07:30',autoBackup:'daily',autoPri:true,lastBackup:'',lastBackupErr:'',wr:{},wrSeen:'',keepMonths:3,autoCarry:true,swipe:'on',confirmDel:true,bkSnooze:'',addStyle:'button',boxStyle:'comfy',dailyLimit:0,udharBal:false,pin:'',monthStart:1,hideAmt:false,moneyRemind:false,moneyTime:'21:00',noDate:'today',weeklyReview:true,reviewTime:'20:00',pack:'default',design:'orbit',calm:false,todHdr:true,accentAuto:false,textSize:'normal',leftHand:false,view:'list',introDone:false,src:{codeforces:true,leetcode:true,codechef:true,atcoder:true}};
let S=Object.assign({},DEF,jget(SKEY,{}));S.src=Object.assign({},DEF.src,S.src||{});
const saveS=()=>jset(SKEY,S);
/* online activity log: only the website name, the time and whether it worked. No paths, no data. */
const NL_K='tf_netlog';
(function(){const _f=window.fetch;if(typeof _f!=='function')return;
  window.fetch=function(u){let h='';try{h=new URL(typeof u==='string'?u:(u&&u.url)||'',location.href).hostname}catch(e){}
    const p=_f.apply(this,arguments);
    if(h){const note=ok=>{try{const l=JSON.parse(localStorage.getItem(NL_K)||'[]');l.unshift({t:Date.now(),h:h,ok:ok});localStorage.setItem(NL_K,JSON.stringify(l.slice(0,12)))}catch(e){}};p.then(r=>note(!!(r&&r.ok)),()=>note(false))}
    return p}})();
const PACKS={default:{n:'Default'},amoled:{n:'AMOLED',mode:'dark',acc:'#0a84ff',bg:'#000',cd:'#1c1c1e'},paper:{n:'Paper',mode:'light',acc:'#b8733a',bg:'#f6f1e7',cd:'#fffaf0'},midnight:{n:'Midnight',mode:'dark',acc:'#5b8cff',bg:'#0b1020',cd:'#141b33'},sakura:{n:'Sakura',mode:'light',acc:'#e8548a',bg:'#fff1f5',cd:'#fffafc'},sunset:{n:'Sunset',mode:'light',acc:'#ff6a3d',bg:'#fff3ea',cd:'#fffaf5'},forest:{n:'Forest',mode:'dark',acc:'#3ddc84',bg:'#0d1a14',cd:'#14271e'},ocean:{n:'Ocean',mode:'light',acc:'#0a9fd6',bg:'#eaf6fb',cd:'#fbfeff'},mono:{n:'Mono',mode:'light',acc:'#1c1c1e',bg:'#f2f2f2',cd:'#ffffff'},glass:{n:'Glass',bg:'linear-gradient(135deg,#bcd3ff,#ecc9ff 55%,#ffd2de)',cd:'rgba(255,255,255,.75)'}};
const isBackupRecord=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const validBackupTasks=ts=>Array.isArray(ts)&&ts.every(isBackupRecord);
function validBackupMoney(m){
  if(!isBackupRecord(m))return false;
  const arrays=['accounts','buckets','xa','xb','trash','tx','udhar','loans','wish','goals','subs','notes','recur','moves'];
  if(arrays.some(k=>m[k]!=null&&(!Array.isArray(m[k])||!m[k].every(isBackupRecord))))return false;
  if(m.months!=null&&(!isBackupRecord(m.months)||Object.values(m.months).some(v=>v!=null&&(!isBackupRecord(v)||(v.alloc!=null&&!isBackupRecord(v.alloc))||(v.cb!=null&&!isBackupRecord(v.cb))))))return false;
  if(m.plans!=null&&(!isBackupRecord(m.plans)||Object.values(m.plans).some(v=>v!=null&&(!Array.isArray(v)||!v.every(isBackupRecord)))))return false;
  if(m.cash!=null&&(!isBackupRecord(m.cash)||(m.cash.log!=null&&!validBackupTasks(m.cash.log))))return false;
  return true;
}
function validBackup(j){
  return isBackupRecord(j)&&validBackupTasks(j.tasks)&&(j.log==null||validBackupTasks(j.log))&&(j.money==null||validBackupMoney(j.money));
}
function applyBackup(j){
  if(!validBackup(j))throw new Error('Invalid backup');
  tasks=j.tasks;Store.save(tasks);saveLog(j.log||[]);
  if(j.money){
    M=Object.assign({accounts:[],buckets:[],xa:[],xb:[],trash:[],months:{},tx:[],plans:{},udhar:[],loans:[],wish:[],cash:{log:[]},goals:[],subs:[],notes:[],recur:[],moves:[]},j.money);
    ['accounts','buckets','xa','xb','trash','tx','udhar','loans','wish','goals','subs','notes','recur','moves'].forEach(k=>{M[k]=M[k]||[]});
    M.months=M.months||{};
    M.plans=M.plans||{};M.cash=M.cash||{log:[]};M.cash.log=M.cash.log||[];
    Object.keys(M.months).forEach(k=>{const mo=M.months[k];if(mo&&typeof mo==='object')mo.alloc=mo.alloc||{}});
    M.recur=M.recur||[];M.moves=M.moves||[];
    saveM()
  }
  if(j.habits)jset('tf_habits',j.habits);if(j.garden){jset('tf_garden',j.garden);G=null}if(j.focuslog)jset('tf_focuslog',j.focuslog);if(j.events)jset('tf_events',j.events);if(j.rem)jset('tf_rem',j.rem);if(j.settings){const ou=S.otaUrl;S=Object.assign({},DEF,j.settings,(S.pin&&!(j.settings&&j.settings.pin))?{pin:S.pin}:{});S.otaUrl=ou;S.src=Object.assign({},DEF.src,S.src||{});saveS();applyTheme()}
  render();renderSettings();
}
async function checkEmptyRestore(){
  try{const fs=FS();if(!fs||tasks.length||M.tx.length||M.accounts.length||(M.loans||[]).length)return;
    const td=ymd(new Date());if(S.rsDay===td)return;await askFsPerm();
    const r=await fs.readdir({path:'TaskFlow',directory:'DOCUMENTS'}),names=r.files.map(f=>f.name||f).filter(n=>/^taskflow-backup-.*\.json$/.test(n)).sort();if(!names.length)return;
    const n=names[names.length-1],d=await fs.readFile({path:'TaskFlow/'+n,directory:'DOCUMENTS',encoding:'utf8'}),j=JSON.parse(typeof d.data==='string'?d.data:await d.data.text());
    if(!validBackup(j))return;S.rsDay=td;saveS();
    if(await tfConfirm('Your data looks empty, but a backup from '+n.replace(/^taskflow-backup-|\.json$/g,'')+' was found on this phone ('+j.tasks.length+' tasks). Restore it now?'))applyBackup(j);
  }catch(e){}
}
/* ===== self update (from your GitHub Pages link) ===== */
const otaBase=()=>{let u=(S.otaUrl||'').trim();if(!u)return '';if(!/^https?:\/\//.test(u))u='https://'+u;u=u.replace(/index\.html.*$/,'').replace(/\/?$/,'/');return u.toLowerCase()==='https://umar1988104.github.io/taskflow/'?u:''};
async function checkUpdate(manual){
  const base=otaBase();if(!base){if(manual)flash('Set the official TaskFlow update link first');return}
  if(!manual&&S.otaT&&Date.now()-S.otaT<216e5)return;
  try{
    const r=await fetch(base+'index.html?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw 0;
    const html=await r.text(),d=new DOMParser().parseFromString(html,'text/html'),app=d.getElementById('app-src'),mv=d.querySelector('meta[name=app-version]'),m=[0,[mv&&mv.content,(html.match(/<!--var BV='([^']+)'-->/)||[])[1],(html.match(/var BV='([^']+)';window\.__BV/)||[])[1]].filter(Boolean).sort().pop()];
    if(!m[1]||!app)throw 0;
    S.otaT=Date.now();saveS();
    if(m[1]>window.__BV){
      const code=app.textContent;d.body.querySelectorAll('script').forEach(x=>x.remove());
      await autoBackup(true);
      localStorage.setItem('taskflow.ota',JSON.stringify({v:m[1],code,body:d.body.innerHTML,css:[...d.head.querySelectorAll('style')].map(x=>x.textContent).join('\n')}));
      flash('Update '+m[1]+' is ready','Restart now',()=>location.reload());updStatus();
    }else if(manual)flash('You already have the latest version');
  }catch(e){if(manual)flash("Couldn't check for updates. Check the link and your internet.")}
}
function perfLite(){const p=S.perf||'auto';if(p==='on')return true;if(p==='off')return false;const dm=navigator.deviceMemory||8,hc=navigator.hardwareConcurrency||8;return dm<=3||hc<=4}
function dropPackAccent(){if(S.accent==='#C8FF4D'||Object.values(PACKS).some(p=>p.acc&&p.acc===S.accent)){S.accent=DEF.accent;S.accentAuto=DEF.accentAuto}}
function applyTheme(){
  if(S.pack==='orbit'){S.pack='default';S.theme='dark';S.accent='#C8FF4D';S.accentAuto=false;S.design='orbit';saveS()}
  document.body.classList.toggle('lite',perfLite());
  const pk=PACKS[S.pack]||{};
  const dark=pk.mode?pk.mode==='dark':(S.theme==='dark'||(S.theme==='auto'&&window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches));
  document.documentElement.dataset.theme=dark?'dark':'light';document.documentElement.dataset.pack=(S.calm&&S.pack==='glass')?'default':(PACKS[S.pack]?S.pack:'default');document.documentElement.dataset.design=S.design||'orbit';
  document.documentElement.style.setProperty('--fs',({normal:1,large:1.12,xl:1.25})[S.textSize]||1);document.body.classList.toggle('lh',!!S.leftHand);
  {const ac=(S.accentAuto&&S.pf&&S.pf.av&&S.pf.av.c)||S.accent;document.documentElement.style.setProperty('--blue',dark&&ac==='#6f4cff'?'#8f74ff':ac)}document.body.classList.toggle('calm',!!S.calm);
  const m=document.querySelector('meta[name=theme-color]');if(m){let bg='';try{bg=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()}catch(e){}m.content=bg||(dark?'#000000':'#f2f2f7')}
  document.body.classList.toggle('noanim',!S.anim);document.body.classList.toggle('bs-compact',S.boxStyle==='compact');document.body.classList.toggle('bs-detail',S.boxStyle==='detail');document.body.dataset.add=S.addStyle;document.body.dataset.mode=S.mode==='simple'?'simple':'full';
}
try{matchMedia('(prefers-color-scheme: dark)').addEventListener('change',applyTheme)}catch(e){}
applyTheme();
/* haptics: tap = soft tick, ok = firm success, warn = double buzz. Old calls with numbers still work. */
const HAP={tap:[6],sel:[9],med:[16],ok:[26],warn:[34,70,34],err:[60,40,60]};
function buzz(n){
  if(!S.haptics)return;
  try{
    const k=typeof n==='string'?n:Array.isArray(n)?null:n<=9?'tap':n<=11?'sel':n<=14?'ok':'med';
    const H=window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.Haptics;
    if(H&&k&&H.impact){
      if(k==='ok')H.notification&&H.notification({type:'SUCCESS'});
      else if(k==='warn'||k==='err')H.notification&&H.notification({type:k==='err'?'ERROR':'WARNING'});
      else H.impact({style:k==='med'?'MEDIUM':'LIGHT'});
      return;
    }
    navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive)&&navigator.vibrate(k?HAP[k]:n);
  }catch(e){}
}

/* ===== parser ===== */
/* ---------- natural-language parser ---------- */

/* Hinglish: turn common Hindi/Hinglish words into the English the parser understands */
function hinglish(t){
  let s=' '+t+' ';
  const ap=(w,h)=>{w=w.toLowerCase();h=+h;if(/^(subah|savere)$/.test(w))return 'am';if(/^raat$/.test(w))return(h===12||h<=4)?'am':'pm';if(/^(dopahar|dophar)$/.test(w))return(h>=10&&h<12)?'am':'pm';return 'pm'};
  const TOD='subah|savere|dopahar|dophar|shaam|sham|raat';
  const WK=[['mon','somvar|somwar|sombar'],['tue','mangalvar|mangalwar|mangal'],['wed','budhvar|budhwar|budh'],['thu','guruvar|guruwar|brihaspativar|veervar|veerwar'],['fri','shukravar|shukrawar|shukra'],['sat','shanivar|shaniwar|shani'],['sun','ravivar|raviwar|itwar|itvar']];
  s=s.replace(/\bparso\b/gi,' day after tomorrow ').replace(/\bkal\b/gi,' tomorrow ').replace(/\baaj\b/gi,' today ');
  WK.forEach(([en,hi])=>{s=s.replace(new RegExp('\\b(?:'+hi+')\\b','gi'),' '+en+' ')});
  s=s.replace(/\bagl[ea]\s+(mon|tue|wed|thu|fri|sat|sun)\b/gi,' next $1 ');
  s=s.replace(/\bhar\s+(mon|tue|wed|thu|fri|sat|sun)\b/gi,' every $1 ');
  s=s.replace(/\b(?:har\s+roz|har\s+din|rozana|roz|roj)\b/gi,' daily ').replace(/\b(?:har\s+hafte|haftawar)\b/gi,' weekly ');
  s=s.replace(new RegExp('\\b('+TOD+')\\s+(\\d{1,2})(?::(\\d{2}))?\\s*(?:baje)?\\s*(?:se|to|-|–)\\s*(\\d{1,2})(?::(\\d{2}))?\\s*(?:baje)?(?:\\s*tak)?','gi'),(m,w,h1,m1,h2,m2)=>' '+h1+(m1?':'+m1:'')+ap(w,h1)+'-'+h2+(m2?':'+m2:'')+ap(w,h2)+' ');
  s=s.replace(new RegExp('\\b('+TOD+')\\s+(\\d{1,2})(?::(\\d{2}))?\\s*(?:baje)?','gi'),(m,w,h,mi)=>' '+h+(mi?':'+mi:'')+ap(w,h)+' ');
  s=s.replace(new RegExp('\\b(\\d{1,2})(?::(\\d{2}))?\\s*(?:baje\\s*)?('+TOD+')\\b','gi'),(m,h,mi,w)=>' '+h+(mi?':'+mi:'')+ap(w,h)+' ');
  s=s.replace(/\b(\d{1,2})(?::(\d{2}))?\s*(?:baje)?\s*se\s+(\d{1,2})(?::(\d{2}))?\s*(?:baje)?(?:\s*tak)?/gi,(m,a,b,c,d)=>' '+a+(b?':'+b:'')+'-'+c+(d?':'+d:'')+' ');
  s=s.replace(/\b(\d{1,2})(?::(\d{2}))?\s*baje\b/gi,(m,h,mi)=>' at '+h+(mi?':'+mi:'')+' ');
  s=s.replace(/\b(?:subah|savere)\b/gi,' at 8am ').replace(/\b(?:dopahar|dophar)\b/gi,' at 1pm ').replace(/\b(?:shaam|sham)\b/gi,' at 6pm ').replace(/\braat\b/gi,' at 9pm ');
  s=s.replace(/\b(?:kabhi\s+bhi|jab\s+time\s+mile|jab\s+mile|kisi\s+bhi\s+time|koi\s+bhi\s+time)\b/gi,' anytime ');
  s=s.replace(/\b(?:zaruri|jaruri|zaroori|urgent|important)\b/gi,' !high ').replace(/\bpariksha\b/gi,' exam ');
  s=s.replace(/\b(?:ke\s+liye|karna\s+hai|karna|hai|hain|ko|tak|ka|ki|ke|par|pe|mein)\b/gi,' ');
  return s.replace(/\s+/g,' ').trim();
}
function parse(text){
  let s=' '+hinglish(text)+' ';
  const now=new Date(), today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
  const cut=re=>{const m=s.match(re);if(m)s=s.replace(re,' ');return m};
  const cat=/contest|codeforces|leetcode|codechef|atcoder|hackathon|hackerrank|hackerearth|geeksforgeeks|gfg|topcoder|kickstart|codingame/i.test(s)?'Contest'
    :/homework|\bhw\b/i.test(s)?'Homework'
    :/assignment|submission|submit|project/i.test(s)?'Assignment'
    :/exam|quiz|viva|\btest\b/i.test(s)?'Exam':'Task';
  // time: no am/pm -> 1-6 means PM; 7-11 means PM only for contests
  let parseError='';
  const conv=(h,m,mer)=>{h=+h;m=+(m||0);
    if(m>59||h>(mer?12:23)||(mer&&h<1))return null;
    if(mer){mer=mer.toLowerCase();if(mer==='pm'&&h<12)h+=12;if(mer==='am'&&h===12)h=0}
    else if(h>=1&&h<=6)h+=12;else if(h>=7&&h<=11&&(S.ampm==='pm'||(S.ampm==='contest'&&cat==='Contest')))h+=12;
    return pad(h)+':'+pad(m)};
  const takeTime=(re,read)=>{const x=s.match(re);if(!x)return false;const v=read(x);if(!v||!v.start)parseError='Enter a valid time (for example, 7:30 pm).';else{s=s.replace(x[0],' ');st=v.start;en=v.end||null}return true};
  let st=null,en=null,m;
  const lk=cut(/\s((?:https?:\/\/|www\.)\S+)/i);let link=lk?lk[1].replace(/[.,;)]+$/,''):null;
  if(link&&!/^https?:/i.test(link))link='https://'+link;
  let pri=null;const tags=[];
  if(m=cut(/\s!(high|medium|med|low|h|m|l)(?=[\s,.]|$)/i))pri={h:'high',m:'med',l:'low'}[m[1][0].toLowerCase()];
  else if(m=cut(/\s(high|medium|low)\s+priority(?=[\s,.]|$)/i))pri={h:'high',m:'med',l:'low'}[m[1][0].toLowerCase()];
  for(let k=0;k<6&&(m=cut(/\s#([a-z0-9_-]+)(?=[\s,.]|$)/i));k++)tags.push(m[1].toLowerCase());
  if(takeTime(/\s(?:from\s+|at\s+|@\s*)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)?\s*(?:-|–|to|till|until)\s*(\d{1,2})(?::(\d{2}))?\s*(am|pm)?(?=[\s,.])/i,x=>{
    const mer=x[3]||x[6],start=conv(x[1],x[2],mer);let end=conv(x[4],x[5],x[6]||x[3]);
    if(!start||!end)return null;
    if(!x[3]&&!x[6]&&end<=start){const[hh,mm]=end.split(':').map(Number);if(hh<12)end=pad(hh+12)+':'+pad(mm)}
    return{start,end}
  })){}
  else if(takeTime(/\s(?:at\s+|@\s*)?(\d{1,2})(?::(\d{2}))?\s*(am|pm)(?=[\s,.])/i,x=>({start:conv(x[1],x[2],x[3])}))) {}
  else if(takeTime(/\s(?:at\s+|@\s*)?(\d{1,2}):(\d{2})(?=[\s,.])/i,x=>({start:conv(x[1],x[2])}))) {}
  else if(takeTime(/\sat\s+(\d{1,2})(?=[\s,.])/i,x=>({start:conv(x[1])}))) {}
  const anyM=cut(/\s(?:anytime|any time|someday|whenever|no deadline|no date)(?=[\s,.]|$)/i);
  // date + repeat
  let d=null,rp=null,dys=null;
  const WD='(?:sunday|monday|tuesday|wednesday|thursday|friday|saturday|sun|mon|tues?|wed|thur?s?|fri|sat)';
  const dl=x=>[...new Set((x.match(new RegExp(WD,'gi'))||[]).map(w=>DOW.indexOf(w.slice(0,3).toLowerCase())))].sort();
  const LST='((?:'+WD+'(?:\\s*(?:,|and|&)?\\s*))+)';
  if(m=cut(new RegExp('\\s(?:every\\s*day|daily)\\s+(?:except|but not|excluding|other than)\\s+'+LST+'(?=[\\s,.]|$)','i'))){
    const ex=dl(m[1]);dys=[0,1,2,3,4,5,6].filter(x=>!ex.includes(x));rp='days';
  }else if(cut(/\s(?:every\s+weekday|weekdays)(?=[\s,.])/i)){dys=[1,2,3,4,5];rp='days'}
  else if(cut(/\s(?:every\s+weekend|weekends)(?=[\s,.])/i)){dys=[0,6];rp='days'}
  else if((m=s.match(new RegExp('\\severy\\s+'+LST+'(?=[\\s,.]|$)','i')))&&dl(m[1]).length>1){s=s.replace(m[0],' ');dys=dl(m[1]);rp='days'}
  else if(m=cut(/\severy\s+(sunday|monday|tuesday|wednesday|thursday|friday|saturday|sun|mon|tues?|wed|thur?s?|fri|sat)(?=[\s,.])/i)){
    rp='weekly';d=addDays(today,(DOW.indexOf(m[1].slice(0,3).toLowerCase())-today.getDay()+7)%7);
  }else if(cut(/\s(?:every\s*day|daily)(?=[\s,.])/i))rp='daily';
  else if(cut(/\s(?:every\s+week|weekly)(?=[\s,.])/i))rp='weekly';
  const mk=(dd,mm,yy)=>{
    const day=+dd,month=+mm;
    let y=yy?(+yy<100?2000+ +yy:+yy):today.getFullYear();
    if(day<1||day>31||month<0||month>11)return null;
    let x=new Date(y,month,day);
    if(x.getFullYear()!==y||x.getMonth()!==month||x.getDate()!=day)return null;
    if(!yy&&x<today)x=new Date(y+1,month,day);
    if(!yy&&x<today)return null;
    return x;
  };
  const takeDate=(re,read)=>{const x=s.match(re);if(!x)return false;const date=read(x);if(date){s=s.replace(x[0],' ');d=date}else parseError='Enter a valid date.';return true};
  if(d){}else if(cut(/\sday after\s+(?:to+m+o+r+o+w|tmrw)(?=[\s,.])/i))d=addDays(today,2);
  else if(cut(/\s(?:to+m+o+r+o+w|tmrw|tmr)(?=[\s,.])/i))d=addDays(today,1);
  else if(cut(/\s(?:today|tonight)(?=[\s,.])/i))d=today;
  else if(m=cut(/\sin\s+(\d+)\s+days?(?=[\s,.])/i))d=addDays(today,+m[1]);
  else if(m=cut(/\s(?:(next|this|on)\s+)?(sunday|monday|tuesday|wednesday|thursday|friday|saturday|sun|mon|tues?|wed|thur?s?|fri|sat)(?=[\s,.])/i)){
    let diff=(DOW.indexOf(m[2].slice(0,3).toLowerCase())-today.getDay()+7)%7;
    if(diff===0&&m[1]&&m[1].toLowerCase()==='next')diff=7;d=addDays(today,diff);
  }else if(takeDate(/\s(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?(?=[\s,.])/,x=>mk(x[1],x[2]-1,x[3]))){}
  else if(takeDate(/\s(\d{1,2})(?:st|nd|rd|th)?\s+(?:of\s+)?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*(?=[\s,.])/i,x=>mk(x[1],MON.indexOf(x[2].toLowerCase())))){}
  else if(takeDate(/\s(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+(\d{1,2})(?:st|nd|rd|th)?(?=[\s,.])/i,x=>mk(x[2],MON.indexOf(x[1].toLowerCase())))){}
  const nowT=pad(now.getHours())+':'+pad(now.getMinutes()),hadD=!!d;
  if(!d){d=today;if(st&&st<nowT)d=addDays(today,rp==='weekly'?7:1)}
  else if(rp==='weekly'&&st&&ymd(d)===ymd(today)&&st<nowT)d=addDays(d,7);
  if(rp==='days'){let g=0;while(g++<8&&(!dys.includes(d.getDay())||(ymd(d)===ymd(today)&&st&&st<nowT)))d=addDays(d,1)}
  // title
  let title=s.replace(/\s+/g,' ').trim()
    .replace(/^(?:(?:at|on|from|by|due|the|-|,)\s+)+/i,'').replace(/(?:\s+(?:at|on|from|by|due|-|,))+$/i,'').trim();
  title=title?title[0].toUpperCase()+title.slice(1):cat;
  const any=!hadD&&!st&&!rp&&(!!anyM||S.noDate==='anytime');
  return{title,category:cat,date:any?'':ymd(d),any,start:st,end:en,repeat:rp,days:dys,link,pri,tags,...(parseError?{error:parseError}:{})};
}


/* ===== formatting ===== */
const t12=t=>{let[h,m]=t.split(':').map(Number);if(S.h24)return pad(h)+':'+pad(m);return(h%12||12)+':'+pad(m)+' '+(h>=12?'PM':'AM')};
function timeTxt(t){if(!t.start)return'All day';const a=t12(t.start);if(!t.end)return a;const b=t12(t.end);return(!S.h24&&a.slice(-2)===b.slice(-2)?a.slice(0,-3):a)+' – '+b}
function dateTxt(ds){if(!ds)return'Anytime';const td=ymd(new Date());if(ds===td)return'Today';if(ds===ymd(addDays(new Date(),1)))return'Tomorrow';
  return new Date(ds+'T00:00:00').toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'})}
const fullDate=ds=>!ds?'Anytime':new Date(ds+'T00:00:00').toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
const endAt=t=>{
  const d=new Date(t.date+'T'+(t.end||t.start||'23:59')+':00');
  if(t.start&&t.end&&t.end<t.start)d.setDate(d.getDate()+1);
  return d;
};
const baseAt=t=>new Date(t.date+'T'+(t.start||'09:00')+':00').getTime();
function group(t){if(t.done)return'Completed';if(t.any)return t.plan===ymd(new Date())?'Today':'Anytime';if(endAt(t)<new Date())return'Overdue';
  const td=ymd(new Date());if(t.date===td)return'Today';if(t.date===ymd(addDays(new Date(),1)))return'Tomorrow';return'Upcoming'}
function urg(t){
  if(t.done||t.any)return'';const now=Date.now();if(endAt(t).getTime()<now)return'od';
  if(!t.start)return t.date===ymd(new Date())?'soon':'';
  return baseAt(t)-now<3*36e5?'soon':'';
}
const fmtIn=ms=>{const m=Math.max(0,Math.round(ms/60000));if(m<1)return'now';if(m<60)return m+' min';const h=Math.floor(m/60);if(h<24)return h+'h '+pad(m%60)+'m';const d=Math.round(h/24);return d+(d===1?' day':' days')};
const fmtDur=ms=>{const m=Math.round(ms/60000),d=Math.floor(m/1440);if(d>=2)return d+' days';return Math.floor(m/60)+'h'+(m%60?' '+pad(m%60)+'m':'')};

/* ===== repeat rules ===== */
const effDays=t=>t.repeat==='daily'?[0,1,2,3,4,5,6]:t.repeat==='weekly'?[new Date(t.date+'T00:00:00').getDay()]:t.repeat==='days'?(t.days||[]):[];
function repTxt(t){
  if(t.repeat==='daily')return'Daily';if(t.repeat==='weekly')return'Weekly';
  const d=t.days||[];if(d.length===7)return'Daily';if(d.join()==='1,2,3,4,5')return'Weekdays';if(d.join()==='0,6')return'Weekends';
  if(d.length>=5)return'Daily except '+[0,1,2,3,4,5,6].filter(x=>!d.includes(x)).map(x=>DOWN[x]).join(', ');
  return d.map(x=>DOWN[x]).join(' ');
}
function nextOcc(t){ /* next scheduled date after this instance, never in the past */
  const ed=effDays(t);if(!ed.length)return null;const td=ymd(new Date());let d=new Date(t.date+'T00:00:00');
  for(let g=0;g<800;g++){d=addDays(d,1);if(ed.includes(d.getDay())&&ymd(d)>=td)return ymd(d)}return null;
}
function roll(){ /* a repeating task done on an earlier day comes back as a fresh task for its next day */
  const td=ymd(new Date());let ch=false;
  tasks.forEach(t=>{if(t.repeat&&t.done&&t.date<td){const nd=nextOcc(t);if(nd){t.date=nd;t.done=false;delete t.snooze;(t.subs||[]).forEach(x=>x.d=false);t.fired=fireTimes(t).filter(f=>f<=Date.now());ch=true}}});
  /* auto priority: a task due tomorrow, today or overdue becomes High once; reschedule it far away and the old priority returns */
  if(S.autoPri!==false){
    const lim=ymd(new Date(Date.now()+864e5)),moved=[];
    tasks.forEach(t=>{
      if(t.done||t.repeat||!t.date)return;
      if(t.date<=lim){
        if(t.autoFor!==t.date){if(t.pri!=='high'){t.priBefore=t.pri||null;t.pri='high';moved.push(t.title||'A task')}t.autoFor=t.date;ch=true}
      }else if(t.autoFor&&t.autoFor!==t.date){
        if(t.pri==='high'&&t.priBefore!==undefined)t.pri=t.priBefore;
        delete t.priBefore;delete t.autoFor;ch=true;
      }
    });
    if(moved.length)setTimeout(()=>flash(moved.length===1?'"'+moved[0]+'" is due soon, so it is now High priority':moved.length+' tasks due soon are now High priority'),600);
  }
  if(ch)Store.save(tasks);
}

/* ===== log, stats, history ===== */
const loadLog=()=>jget(LOGKEY,[]);
const saveLog=l=>jset(LOGKEY,l.slice(-2000));
function logDone(t){const L=loadLog();L.push({d:ymd(new Date()),ok:!!t.any||endAt(t).getTime()>=Date.now(),id:t.id});saveLog(L)}
function stats(){
  const L=loadLog(),days=new Set(L.map(x=>x.d));let n=0,d=new Date();
  if(!days.has(ymd(d)))d=addDays(d,-1);
  while(days.has(ymd(d))){n++;d=addDays(d,-1)}
  const w=[...Array(7)].map((_,i)=>{const k=ymd(addDays(new Date(),i-6));return{k,c:L.filter(x=>x.d===k).length}});
  const m=L.filter(x=>x.d>=ymd(addDays(new Date(),-29)));
  return{streak:n,week:w.reduce((a,b)=>a+b.c,0),ok:m.length?Math.round(m.filter(x=>x.ok).length*100/m.length)+'%':'–',w};
}
function repHistory(t){
  const done=new Set(loadLog().filter(x=>x.id===t.id).map(x=>x.d)),ed=effDays(t),now=new Date(),td=ymd(now);
  const start=addDays(now,-now.getDay()-21),first=[...done].sort()[0]||'9999-12-31';let cells='',sch=0,dn=0;
  for(let i=0;i<28;i++){const d=addDays(start,i),k=ymd(d),fut=k>td,sc=ed.includes(d.getDay()),h=done.has(k);
    if(!fut){if(sc&&k>=first&&(k<td||h))sch++;if(h)dn++}
    cells+=`<i class="${h?'d':(!fut&&sc&&k<td&&k>=first)?'m':'n'}${k===td?' t':''}"></i>`}
  let st=0;for(let i=0;i<400;i++){const d=addDays(now,-i),k=ymd(d);if(done.has(k)){st++;continue}if(!ed.includes(d.getDay())||k===td)continue;break}
  return `<div class="stats" style="margin-top:0"><div class="stat"><b>${st}</b><span>Streak</span></div><div class="stat"><b>${dn}</b><span>Done, 4 weeks</span></div><div class="stat"><b>${sch?Math.min(100,Math.round(dn*100/sch)):0}%</b><span>Kept up</span></div></div><div class="hist">`+['S','M','T','W','T','F','S'].map(l=>`<em>${l}</em>`).join('')+cells+`</div>`;
}

/* ===== reminders, morning summary, notifications ===== */
let tasks=Store.load();
const OPTS=[[1440,'1 day before'],[60,'1 hour before'],[10,'10 minutes before'],[0,'At the time']];
const SH={1440:'1 day',60:'1 hour',10:'10 min',0:'At the time'};
const LN=()=>window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.LocalNotifications;
const FS=()=>window.Capacitor&&window.Capacitor.Plugins&&window.Capacitor.Plugins.Filesystem;
function fireTimes(t){if(t.any||!t.date)return[];const b=baseAt(t),a=(t.rem||[]).map(o=>b-o*60000);if(t.snooze)a.push(t.snooze);return a}
const msgFor=t=>dateTxt(t.date)+(t.start?' · '+timeTxt(t):'');
const hash=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))|0;return Math.abs(h)%800000000};
let bnTask=null,bnTimer;
function showBanner(t){
  bnTask=t;$('#bn-t').textContent=t.title;$('#bn-s').textContent=msgFor(t);$('#bn-sn').textContent='Snooze '+S.snooze+' min';
  $('#banner').classList.add('show');clearTimeout(bnTimer);bnTimer=setTimeout(hideBanner,9000);buzz('warn');
  try{if(!LN()&&window.Notification&&Notification.permission==='granted')new Notification(t.title,{body:msgFor(t)})}catch(e){}
}
const hideBanner=()=>$('#banner').classList.remove('show');
function tick(){
  const now=Date.now();let ch=false;
  tasks.forEach(t=>{if(t.done)return;t.fired=t.fired||[];const end=endAt(t).getTime();
    fireTimes(t).forEach(f=>{if(f<=now&&f<end&&f>now-6*36e5&&!t.fired.includes(f)){t.fired.push(f);ch=true;showBanner(t)}})});
  if(ch)Store.save(tasks);
}
function tasksOn(ds){
  const wd=new Date(ds+'T00:00:00').getDay();
  return tasks.filter(t=>t.repeat?((t.date===ds&&!t.done)||(t.date<ds&&effDays(t).includes(wd))):(!t.done&&t.date===ds));
}
function morningList(){
  const out=[],[hh,mm]=(S.morningTime||'07:30').split(':').map(Number),now=Date.now();
  for(let i=0;i<7;i++){
    const d=addDays(new Date(),i);d.setHours(hh,mm,0,0);if(d.getTime()<=now)continue;
    const ds=ymd(d),list=tasksOn(ds).sort((a,b)=>(a.start||'99:99')<(b.start||'99:99')?-1:1);
    const od=i===0?tasks.filter(t=>!t.done&&endAt(t).getTime()<now).length:0;
    const anyN=tasks.filter(t=>t.any&&!t.done).length;if(!list.length&&!od&&!anyN)continue;
    const first=list.find(t=>t.start),parts=[];
    if(list.length)parts.push(list.length+(list.length===1?' task today':' tasks today')+(first?' · first: '+first.title+' at '+t12(first.start):''));
    if(od)parts.push(od+' overdue');
    if(anyN)parts.push(anyN+(anyN===1?' anytime task':' anytime tasks')+' waiting');
    out.push({id:900000000+i,title:'Good morning'+(S.name?', '+S.name:''),at:d.getTime(),body:parts.join(' · ')});
  }
  return out;
}
async function sync(){ /* real Android notifications (Capacitor) */
  const ln=LN();if(!ln)return;
  try{
    const p=await ln.getPending();if(p.notifications.length)await ln.cancel({notifications:p.notifications});
    const now=Date.now(),n=[];
    tasks.forEach(t=>{let u=t;
      if(t.done){if(!t.repeat)return;const nd=nextOcc(t);if(!nd)return;u=Object.assign({},t,{date:nd,snooze:null})}
      fireTimes(u).forEach(f=>{if(f>now)n.push({id:hash(t.id+f),title:t.title,body:msgFor(u),at:f})})});
    if(S.morning)morningList().forEach(x=>n.push(x));
    if(S.weeklyReview)reviewAlerts().forEach(x=>n.push(x));
    if(S.moneyRemind)moneyAlerts().forEach(x=>n.push(x));
    udharAlerts().forEach(x=>n.push(x));
    loanAlerts().forEach(x=>n.push(x));
    subsAlerts().forEach(x=>n.push(x));
    n.sort((a,b)=>a.at-b.at);
    if(n.length)await ln.schedule({notifications:n.slice(0,100).map(x=>({id:x.id,title:x.title,body:x.body,schedule:{at:new Date(x.at),allowWhileIdle:true}}))});
  }catch(e){}
}
async function askPerm(){
  try{const ln=LN();if(ln)await ln.requestPermissions();else if(window.Notification&&Notification.permission==='default')await Notification.requestPermission()}catch(e){}
}
const sure=async m=>S.confirmDel===false||await tfConfirm(m);
const agoTxt=d=>{const n=Math.round((new Date(ymd(new Date()))-new Date(d))/864e5);return n<=0?'today':n===1?'yesterday':n+' days ago'};
async function askFsPerm(){try{const f=FS();if(f&&f.requestPermissions)await f.requestPermissions()}catch(e){}}


const subj=()=>null; /* old tasks may carry a subject id; ignored */
/* ===== money data ===== */
const MKEY='taskflow.money';
let M=Object.assign({accounts:[],buckets:[],xa:[],xb:[],trash:[],months:{},tx:[],plans:{},udhar:[],loans:[],wish:[],cash:{log:[]},goals:[],subs:[],notes:[]},jget(MKEY,{}));
const saveM=()=>jset(MKEY,M);
const inr=n=>S.hideAmt?'₹ ••••':'₹'+(Math.round(+n*100)/100).toLocaleString('en-IN');
function mkey(d){const x=new Date(d||new Date());if(x.getDate()<(S.monthStart||1))x.setMonth(x.getMonth()-1,1);return x.getFullYear()+'-'+pad(x.getMonth()+1)}
function mrange(k){
  const[y,m]=k.split('-').map(Number),sd=Math.max(1,Math.min(31,+S.monthStart||1));
  const startDays=new Date(y,m,0).getDate();
  const start=new Date(y,m-1,Math.min(sd,startDays));
  const nextDays=new Date(y,m+1,0).getDate();
  const next=new Date(y,m,Math.min(sd,nextDays));
  const end=new Date(next);end.setDate(end.getDate()-1);
  return[ymd(start),ymd(end)];
}
function moneyAlerts(){const out=[],[hh,mm]=(S.moneyTime||'21:00').split(':').map(Number),now=Date.now();for(let i=0;i<7;i++){const d=addDays(new Date(),i);d.setHours(hh,mm,0,0);if(d.getTime()>now)out.push({id:899600000+i,title:'Log today’s expenses',body:'Add anything you spent today.',at:d.getTime()})}return out}

function udharAlerts(){const out=[],now=Date.now();(M.udhar||[]).filter(u=>!u.done&&u.due).forEach((u,i)=>{const d=new Date(u.due+'T09:00:00').getTime();if(d>now)out.push({id:899700000+i,title:u.dir==='owed'?'Udhar due: '+u.who:'Pay back '+u.who,body:'Open Money, then Udhar, to update it.',at:d})});return out}

/* ===== weekly review data (Phase 9) ===== */
const mondayOf=d=>{const x=new Date(d);x.setHours(0,0,0,0);x.setDate(x.getDate()-((x.getDay()+6)%7));return x};
function weekStats(mon){
  const days=[...Array(7)].map((_,i)=>ymd(addDays(mon,i))),L=loadLog().filter(x=>days.includes(x.d));
  const per=days.map(k=>({k,c:L.filter(x=>x.d===k).length})),done=L.length,ok=L.filter(x=>x.ok).length;
  const missed=tasks.filter(t=>!t.done&&days.includes(t.date)&&endAt(t).getTime()<Date.now()).length;
  const best=per.slice().sort((a,b)=>b.c-a.c)[0],bySub={},byCat={};
  L.forEach(x=>{const t=tasks.find(y=>y.id===x.id);if(!t)return;byCat[t.category]=(byCat[t.category]||0)+1;if(t.sid&&subj(t.sid))bySub[t.sid]=(bySub[t.sid]||0)+1});
  const top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1])[0],ts=top(bySub),tc=top(byCat);
  return{days,per,done,missed,ok:done?Math.round(ok*100/done):null,best:best&&best.c?best:null,
    topSub:ts?{name:subj(ts[0]).name,n:ts[1]}:null,topCat:tc?{name:tc[0],n:tc[1]}:null};
}
function planned(mon){
  let n=0;
  for(let i=0;i<7;i++){const d=addDays(mon,i),k=ymd(d),wd=d.getDay();
    n+=tasks.filter(t=>t.date===k&&(!t.done||t.repeat)).length+tasks.filter(t=>t.repeat&&t.date<k&&effDays(t).includes(wd)).length}
  return{tasks:n};
}
function reviewAlerts(){
  const out=[],[hh,mm]=(S.reviewTime||'20:00').split(':').map(Number),now=Date.now();
  for(let i=0;i<35&&out.length<4;i++){const d=addDays(new Date(),i);if(d.getDay()!==0)continue;d.setHours(hh,mm,0,0);
    if(d.getTime()>now)out.push({id:899500000+out.length,title:'Your weekly review is ready',body:'See how your week went and plan the next one.',at:d.getTime()})}
  return out;
}

/* ===== backup ===== */
const backup=full=>JSON.stringify({app:'taskflow',v:7,tasks,log:loadLog(),settings:full?S:Object.assign({},S,{pin:''}),habits:jget('tf_habits',[]),garden:jget('tf_garden',null),focuslog:jget('tf_focuslog',[]),events:jget('tf_events',[]),rem:jget('tf_rem',[]),money:M},null,1);
async function autoBackup(force){
  const fs=FS();if(!fs)return false;
  const td=ymd(new Date());
  if(!force){if(S.autoBackup==='off')return false;const gap=S.autoBackup==='weekly'?7:1;if(S.lastBackup&&(new Date(td)-new Date(S.lastBackup))/864e5<gap)return false}
  const now=new Date(),nm='taskflow-backup-'+td+'-'+pad(now.getHours())+pad(now.getMinutes())+pad(now.getSeconds())+'.json',data=backup();let err='';
  for(const[dir,path]of[['DOCUMENTS','TaskFlow/'+nm],['DOCUMENTS',nm],['EXTERNAL','TaskFlow/'+nm]]){
    try{
      await fs.writeFile({path,data,directory:dir,encoding:'utf8',recursive:true});
      S.lastBackup=td;S.lastBackupErr='';saveS();
      if(dir==='DOCUMENTS'&&path.indexOf('TaskFlow/')===0)try{const r=await fs.readdir({path:'TaskFlow',directory:'DOCUMENTS'}),names=r.files.map(f=>f.name||f).filter(n=>/^taskflow-backup-.*\.json$/.test(n)).sort();
        for(const n of names.slice(0,-7))await fs.deleteFile({path:'TaskFlow/'+n,directory:'DOCUMENTS'}).catch(()=>{})}catch(e){}
      return true;
    }catch(e){err=String((e&&e.message)||e).slice(0,80)}
  }
  S.lastBackupErr=err;saveS();return false;
}
async function shareBackupFile(){
  try{const f=new File([backup()],'taskflow-backup-'+ymd(new Date())+'.json',{type:'application/json'});
    if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});return true}
    const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.appendChild(a);a.click();a.remove();return true}catch(e){return false}
}

/* ===== contests ===== */
const jf=async(u,o)=>{const c=new AbortController(),tm=setTimeout(()=>c.abort(),14000);try{const r=await fetch(u,Object.assign({signal:c.signal},o));if(!r.ok)throw new Error('HTTP '+r.status);return r}finally{clearTimeout(tm)}};
const SRC={
  codeforces:{n:'Codeforces',c:'#1f8acb',get:async()=>{const j=await(await jf('https://codeforces.com/api/contest.list?gym=false')).json();
    return j.result.filter(x=>x.phase==='BEFORE').map(x=>({k:'cf'+x.id,p:'codeforces',name:x.name,start:x.startTimeSeconds*1000,dur:x.durationSeconds*1000,link:'https://codeforces.com/contest/'+x.id}))}},
  leetcode:{n:'LeetCode',c:'#f89f1b',get:async()=>{const j=await(await jf('https://leetcode.com/graphql',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query:'{ allContests { title titleSlug startTime duration } }'})})).json();
    return j.data.allContests.filter(x=>x.startTime*1000>Date.now()).map(x=>({k:'lc'+x.titleSlug,p:'leetcode',name:x.title,start:x.startTime*1000,dur:x.duration*1000,link:'https://leetcode.com/contest/'+x.titleSlug}))}},
  codechef:{n:'CodeChef',c:'#7b5c4b',get:async()=>{const j=await(await jf('https://www.codechef.com/api/list/contests/all?sort_by=START&sorting_order=asc&offset=0&mode=all')).json();
    return(j.future_contests||[]).map(x=>{const st=Date.parse(x.contest_start_date_iso),en=Date.parse(x.contest_end_date_iso);return{k:'cc'+x.contest_code,p:'codechef',name:x.contest_name,start:st,dur:en-st,link:'https://www.codechef.com/'+x.contest_code}}).filter(x=>x.start>Date.now())}},
  atcoder:{n:'AtCoder',c:'#222222',get:async()=>{const h=await(await jf('https://atcoder.jp/contests/?lang=en')).text();
    const doc=new DOMParser().parseFromString(h,'text/html');
    return[...doc.querySelectorAll('#contest-table-upcoming tbody tr')].map(tr=>{const td=tr.querySelectorAll('td'),a=td[1]&&td[1].querySelector('a[href^="/contests/"]');if(!a)return null;
      const st=Date.parse(td[0].textContent.trim().replace(' ','T').replace(/([+-]\d\d)(\d\d)$/,'$1:$2')),dm=(td[2]?td[2].textContent.trim():'').split(':');
      return{k:'ac'+a.getAttribute('href'),p:'atcoder',name:a.textContent.trim(),start:st,dur:((+dm[0]||0)*60+(+dm[1]||0))*60000,link:'https://atcoder.jp'+a.getAttribute('href')}}).filter(x=>x&&x.start>Date.now())}}
};
let CT=jget(CKEY,{t:0,items:[],err:{}});
async function refreshContests(){
  CT.loading=true;drawContests();
  const keys=Object.keys(SRC).filter(k=>S.src[k]),res=await Promise.allSettled(keys.map(k=>SRC[k].get()));
  const items=[],err={};
  res.forEach((r,i)=>{if(r.status==='fulfilled')items.push(...r.value);else err[keys[i]]=String((r.reason&&r.reason.message)||r.reason).slice(0,40)});
  const keep=(CT.items||[]).filter(x=>err[x.p]),lim=Date.now()+60*864e5;
  CT={t:Date.now(),err,items:items.concat(keep).filter(x=>x.start&&x.start<lim).sort((a,b)=>a.start-b.start)};
  jset(CKEY,CT);drawContests();
}
function drawContests(){
  const en=Object.keys(SRC).filter(k=>S.src[k]),now=Date.now();
  const items=(CT.items||[]).filter(x=>en.includes(x.p)&&x.start>now-36e5);
  $('#c-sub').textContent=CT.t?'Updated '+new Date(CT.t).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}):'Not loaded yet';
  const errs=Object.keys(CT.err||{}).filter(k=>en.includes(k)).map(k=>SRC[k].n);
  $('#c-msg').textContent=CT.loading?'Loading contests…':errs.length?"Couldn't load "+errs.join(', ')+". It needs internet, and some sites only work inside the Android app.":'';
  $('#c-list').hidden=!items.length;
  $('#c-list').innerHTML=items.map(c=>{const s=new Date(c.start),added=tasks.some(t=>t.link===c.link);
    return `<div class="crow"><span class="cb" style="background:${SRC[c.p].c}">${SRC[c.p].n[0]}</span><div class="cm"><b>${esc(c.name)}</b><span>${dateTxt(ymd(s))} · ${t12(pad(s.getHours())+':'+pad(s.getMinutes()))} · ${fmtDur(c.dur)}</span></div><button class="cadd${added?' on':''}" data-k="${esc(c.k)}">${added?'Added':'Add'}</button></div>`}).join('');
}
function addContest(k){
  const c=(CT.items||[]).find(x=>x.k===k);if(!c||tasks.some(t=>t.link===c.link))return;
  const s=new Date(c.start),e=new Date(c.start+c.dur),sd=ymd(s);let en=pad(e.getHours())+':'+pad(e.getMinutes());if(ymd(e)!==sd)en='23:59';
  const t={id:uid(),done:false,title:c.name,desc:SRC[c.p].n+' · '+fmtDur(c.dur),category:'Contest',date:sd,start:pad(s.getHours())+':'+pad(s.getMinutes()),end:en,link:c.link,tags:[c.p],pri:null,rem:S.rem.slice(),fired:[],subs:[]};
  t.fired=fireTimes(t).filter(f=>f<=Date.now());tasks.push(t);Store.save(tasks);askPerm();buzz(10);drawContests();render();
}

