/* ===== v16: new More hub (replaces the popup menu and the long More sheet) ===== */
{const h=document.createElement('div');h.className='sheet';h.id='hub';document.body.appendChild(h);SHEETS.hub='#hub'}
function hubDraw(){
  const el=$('#hub');if(!el)return;
  let rm=0,nn=0,st=0;
  try{rm=rmOpen().length}catch(e){}
  try{nn=(M.notes||[]).filter(x=>(x.t||'').trim()).length}catch(e){}
  try{st=stats().streak}catch(e){}
  let wd=0;try{const b=$('#more8 .m8b');wd=b?b.children.length:0}catch(e){}
  const U='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8.5" r="3.6"/><path d="M5 20c.8-3.6 3.6-5.4 7-5.4s6.2 1.8 7 5.4"/></svg>';
  const GR='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg>';
  const tile=(i,k,c1,c2,icon,t,sub,badge)=>`<button class="hbt hbi" style="--i:${i};--c1:${c1};--c2:${c2}" data-hb="${k}"><i>${icon}</i><span><b>${t}</b><small>${sub}</small></span>${badge?`<em class="hbd">${badge}</em>`:''}</button>`;
  const nm=(S.name||'').trim();
  el.innerHTML=`<div class="grab"></div>
  <div class="hbh hbi" style="--i:0">${avHTML()}<div><b>${nm?esc(nm):'More'}</b><span>${new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})}</span></div></div>
  <button class="hbw hbi" style="--i:1" data-hb="wallet"><i>${ic('lock')}</i><span><b>Wallet</b><small>Your documents, locked and private</small></span></button>
  <div class="hbg">
    ${tile(2,'remember','#ffb340','#ff7a00',ic('inbox'),'Remember',rm?rm+' to sort':'All sorted',rm>0?(rm>99?'99+':rm):0)}
    ${tile(3,'notes','#ffe066','#f5a300',ic('note'),'Notepad',nn?nn+(nn===1?' note':' notes'):'Write something down')}
    ${tile(4,'progress','#47d98a','#0a9d58',ic('chart'),'Progress',st?st+'-day streak':'Start your streak')}
    ${tile(5,'settings','#7c7bff','#4e26f2',U,'Profile','Settings and backup')}
  </div>
  ${(()=>{const g=gdHub();return '<button class="hbw gdn hbi" style="--i:5" data-hb="garden"><i>'+g.ic+'</i><span><b>Bloom Garden</b><small>'+esc(g.t)+' · '+g.sub+'</small></span>'+(g.dot?'<em></em>':'')+'</button>'})()}
  <div class="hbp hbi" style="--i:6"><button data-hb="srch">${ic('search')}Search</button>${wd?`<button data-hb="widgets">${GR}Home extras</button>`:''}</div>`;
}
function openHub(){hubDraw();openSheet('hub')}
toggleMenu=function(){if(stack.includes('hub'))closeTop();else openHub()};
$('#hub').addEventListener('click',e=>{
  const b=e.target.closest('[data-hb]');if(!b)return;buzz(6);const k=b.dataset.hb;
  if(k==='srch'){closeTop();setTimeout(()=>$('#sbtn').click(),320);return}
  if(k==='widgets'){openSheet('more8');return}
  if(k==='garden'){closeTop();setTimeout(openGarden,330);return}
  closeAll();setTimeout(()=>setTab(k),340);
});

/* ===== v17: resume profile ===== */
var RSD={};
const RS_SEC={
 links:{t:'Links',add:'Add link',max:8,f:[['l','Label','e.g. GitHub'],['u','Link','github.com/yourname','url']]},
 edu:{t:'Education',add:'Add education',max:6,f:[['s','School or college','e.g. Galgotias University'],['d','Degree and branch','e.g. B.Tech CSE (AI)'],['y','Years','e.g. 2024 – 2028'],['g','Grade (optional)','CGPA or %']]},
 skills:{t:'Technical skills',add:'Add skill group',max:10,f:[['g','Group','e.g. Languages'],['i','Skills, separated by commas','Python, C++, JavaScript']]},
 proj:{t:'Projects',add:'Add project',max:10,f:[['n','Project name',''],['t','Tech used, separated by commas','HTML, CSS, JavaScript'],['u','Link (optional)','github.com/you/project','url'],['d','What it does and what you did','','area']]},
 intern:{t:'Internship',add:'Add internship',max:8,f:[['c','Company',''],['r','Role',''],['y','Period','e.g. Jun – Aug 2026'],['d','What you worked on','','area']]},
 cert:{t:'Certificates',add:'Add certificate',max:12,f:[['n','Certificate',''],['o','Issued by',''],['y','Year',''],['u','Link (optional)','','url']]}
};
const RS_Q=['GitHub','LinkedIn','Codolio','LeetCode','Portfolio'];
const rsA=x=>Array.isArray(x)?x:[];
function rsHref(u){u=String(u||'').trim();if(!u)return '';if(/^https?:\/\//i.test(u))return u;if(/^[a-z][a-z0-9+.-]*:/i.test(u))return '';if(/^[^\s\/]+\.[^\s\/]{2,}(\/\S*)?$/.test(u))return 'https://'+u;return ''}
const rsShow=u=>String(u||'').replace(/^https?:\/\/(www\.)?/i,'').replace(/\/$/,'');
const rsChips=t=>String(t||'').split(',').map(x=>x.trim()).filter(Boolean);
function rsGet(){
  const p=pfd(),r=p.rs||{},o={};
  Object.keys(RS_SEC).forEach(k=>o[k]=rsA(r[k]).map(x=>Object.assign({},x)));
  o.sum=r.sum!=null?r.sum:(p.about||'');o.ach=r.ach||'';o.goal=r.goal||'';
  if(!o.edu.length&&r.sum==null&&(p.college||p.course))o.edu.push({s:p.college||'',d:p.course||''});
  return o;
}
function rsClean(){
  const c={};
  Object.keys(RS_SEC).forEach(k=>{c[k]=rsA(RSD[k]).map(it=>{const n={};RS_SEC[k].f.forEach(f=>{n[f[0]]=String(it[f[0]]||'').trim()});return n}).filter(it=>Object.values(it).some(Boolean))});
  c.sum=String(RSD.sum||'').trim();c.ach=String(RSD.ach||'').split('\n').map(x=>x.trim()).filter(Boolean).join('\n');c.goal=String(RSD.goal||'').trim();
  return c;
}
function rsSave(p){const c=rsClean();p.rs=c;const e=c.edu[0];p.college=e?e.s:'';p.course=e?e.d:'';p.about=c.sum.slice(0,140)}
function rsLinkErr(){
  for(const k of['links','proj','cert']){const L=rsA(RSD[k]);for(let i=0;i<L.length;i++){const u=String(L[i].u||'').trim();if(u&&!rsHref(u))return{m:'Check this link: '+u.slice(0,32),el:document.querySelector('#pf-rs [data-s="'+k+'"][data-i="'+i+'"][data-f="u"]')}}}
  return null;
}
/* editor */
function rsFH(sec,i,f,v){
  const k=f[0],lab=f[1],ph=f[2]||'',ty=f[3]||'',at='data-s="'+sec+'" data-i="'+i+'" data-f="'+k+'"';
  return '<label>'+lab+(ty==='area'?'<textarea rows="3" maxlength="500" '+at+' placeholder="'+esc(ph)+'">'+esc(v||'')+'</textarea>':'<input '+at+' maxlength="120" value="'+esc(v||'')+'" placeholder="'+esc(ph)+'"'+(ty==='url'?' inputmode="url" autocapitalize="none" autocorrect="off" spellcheck="false"':'')+'>')+'</label>';
}
function drawRsEd(){
  const box=$('#pf-rs');if(!box)return;
  const lst=k=>{const X=RS_SEC[k];
    let q='';if(k==='links'){const used=RSD.links.map(x=>(x.l||'').toLowerCase());const free=RS_Q.filter(n=>!used.includes(n.toLowerCase()));if(free.length&&RSD.links.length<X.max)q='<div class="rsx-q">'+free.map(n=>'<button type="button" data-rx="addl" data-s="links" data-v="'+n+'">＋ '+n+'</button>').join('')+'</div>'}
    return '<h4>'+X.t+'</h4>'+q+RSD[k].map((it,i)=>'<div class="rsx"><button type="button" class="rsx-x" data-rx="del" data-s="'+k+'" data-i="'+i+'">Remove</button>'+X.f.map(f=>rsFH(k,i,f,it[f[0]])).join('')+'</div>').join('')+(RSD[k].length<X.max?'<button type="button" class="rsx-add" data-rx="add" data-s="'+k+'">＋ '+X.add+'</button>':'')};
  const tx=(h,key,rows,max,ph,hint)=>'<h4>'+h+'</h4><div class="rsx"><textarea rows="'+rows+'" maxlength="'+max+'" data-rt="'+key+'" placeholder="'+esc(ph)+'">'+esc(RSD[key]||'')+'</textarea>'+(hint?'<em class="rsx-h">'+hint+'</em>':'')+'</div>';
  const imp='<div class="rsi"><b>✨ Fill this in automatically</b><small>Upload your resume as PDF, Word or text, and it fills this form for you. It is read on your phone and never uploaded.</small><div class="rsi-b"><button type="button" data-ri="file">Choose file</button><button type="button" data-ri="paste">Paste text</button></div></div>';
  box.innerHTML=imp+lst('links')+tx('Summary','sum',4,600,'Two or three lines about who you are and what you build')+lst('edu')+lst('skills')+lst('proj')+lst('intern')+tx('Achievements','ach',4,1200,'One achievement per line','One achievement per line')+lst('cert')+tx('Goal','goal',3,300,'What you are aiming for, for example a software internship');
}
$('#pf-rs').addEventListener('click',e=>{
  const b=e.target.closest('[data-rx]');if(!b)return;const s=b.dataset.s,a=b.dataset.rx;buzz(6);
  if(a==='del'){RSD[s].splice(+b.dataset.i,1);drawRsEd();return}
  const it=a==='addl'?{l:b.dataset.v}:{};RSD[s].push(it);drawRsEd();
  const L=document.querySelectorAll('#pf-rs [data-s="'+s+'"][data-i="'+(RSD[s].length-1)+'"]');
  const t=L[a==='addl'?1:0];if(t){t.focus();setTimeout(()=>t.scrollIntoView({block:'center',behavior:'smooth'}),60)}
});
$('#pf-rs').addEventListener('input',e=>{
  const t=e.target;
  if(t.dataset.s&&RSD[t.dataset.s])RSD[t.dataset.s][+t.dataset.i][t.dataset.f]=t.value;
  else if(t.dataset.rt)RSD[t.dataset.rt]=t.value;
});
/* resume view */
{const h=document.createElement('div');h.className='sheet';h.id='rsm';document.body.appendChild(h);SHEETS.rsm='#rsm'}
const RSI={
  mail:'<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/>',
  phone:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a1 1 0 01-1 1A16 16 0 014 5a1 1 0 011-1z"/>',
  pin:'<path d="M12 21s7-6.2 7-11.5A7 7 0 005 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  link:'<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1M14 10a4 4 0 00-5.7 0l-3 3A4 4 0 0011 18.7l1-1"/>',
  out:'<path d="M7 17L17 7M9 7h8v8"/>',
  sum:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  edu:'<path d="M2 9l10-5 10 5-10 5zM6 11.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-4.5"/>',
  skills:'<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14"/>',
  proj:'<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5"/>',
  intern:'<path d="M4 8h16v11H4zM9 8V6a1 1 0 011-1h4a1 1 0 011 1v2M4 13h16"/>',
  ach:'<path d="M8 4h8v5a4 4 0 01-8 0zM8 6H4.5a3 3 0 003 4M16 6h3.5a3 3 0 01-3 4M12 13v4M8.5 20.5h7M10 17h4"/>',
  cert:'<circle cx="12" cy="9" r="5"/><path d="M8.5 13L7 21l5-3 5 3-1.5-8"/>',
  goal:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4"/>',
  edit:'<path d="M4 20h4L19 9a2.8 2.8 0 00-4-4L4 16z"/>',
  share:'<path d="M12 15V4M8 8l4-4 4 4M5 13v6h14v-6"/>'
};
const rsIc=k=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+RSI[k]+'</svg>';
function drawResume(){
  const el=$('#rsm');if(!el)return;
  const p=pfd(),r=rsGet(),nm=(S.name||'').trim()||'Your name',ph=p.phone?'+91 '+p.phone:'';
  const pill=(ic,t,h)=>h?'<a class="rs-p" href="'+esc(h)+'"'+(/^https?:/.test(h)?' target="_blank" rel="noopener"':'')+'>'+rsIc(ic)+'<span>'+esc(t)+'</span></a>':'<span class="rs-p">'+rsIc(ic)+'<span>'+esc(t)+'</span></span>';
  const links=r.links.filter(x=>rsHref(x.u));
  const done=[p.photo||(p.av&&p.av.k),p.email,p.phone,links.length,r.sum,r.edu.length,r.skills.length,r.proj.length,r.intern.length,r.ach,r.cert.length,r.goal].filter(Boolean).length,pct=Math.round(done/12*100);
  let n=0;
  const card=(k,title,c1,c2,body,cls)=>'<div class="rs-c'+(cls?' '+cls:'')+'" style="--i:'+(n++)+'"><div class="rs-h"><i style="--c1:'+c1+';--c2:'+c2+'">'+rsIc(k)+'</i>'+title+'</div>'+body+'</div>';
  let h='<div class="rs-hero"><div class="grab"></div><div class="rs-av">'+avHTML()+'</div><h2>'+esc(nm)+'</h2>'
   +(p.city?'<div class="rs-ct">'+pill('pin',p.city)+'</div>':'')
   +((p.email||ph)?'<div class="rs-ct">'+(p.email?pill('mail',p.email,'mailto:'+p.email):'')+(ph?pill('phone',ph,'tel:+91'+p.phone):'')+'</div>':'')
   +(links.length?'<div class="rs-lk">'+links.map(x=>pill('link',x.l||rsShow(x.u),rsHref(x.u))).join('')+'</div>':'')
   +(pct<100?'<div class="rs-pc"><i style="width:'+pct+'%"></i><span>Resume '+pct+'% complete</span></div>':'')+'</div><div class="rs-in">';
  const any=r.sum||r.edu.length||r.skills.length||r.proj.length||r.intern.length||r.ach||r.cert.length||r.goal;
  if(!any)h+='<div class="rs-c rs-empty"><b>Your resume builds itself</b><span>Tap Edit and add your summary, education, skills, projects and more. Everything you add shows up here like a real resume.</span><button type="button" class="rs-imp" data-rs="import">✨ Import from my resume file</button></div>';
  if(r.sum)h+=card('sum','Summary','#7c7bff','#4e26f2','<p>'+esc(r.sum)+'</p>');
  if(r.edu.length)h+=card('edu','Education','#5ac8fa','#0a84ff',r.edu.map(x=>'<div class="rs-t"><b>'+esc(x.s||x.d)+'</b>'+(x.s&&x.d?'<span>'+esc(x.d)+'</span>':'')+((x.y||x.g)?'<small>'+esc([x.y,x.g].filter(Boolean).join(' · '))+'</small>':'')+'</div>').join(''));
  if(r.skills.length)h+=card('skills','Technical skills','#47d98a','#0a9d58',r.skills.map(x=>'<div class="rs-sk">'+(x.g?'<b>'+esc(x.g)+'</b>':'')+'<div>'+rsChips(x.i).map(c=>'<i>'+esc(c)+'</i>').join('')+'</div></div>').join(''));
  if(r.proj.length)h+=card('proj','Projects','#ff9f0a','#ff5e3a',r.proj.map(x=>{const u=rsHref(x.u);return '<div class="rs-pj"><div class="rs-pt"><b>'+esc(x.n||'Untitled project')+'</b>'+(u?'<a href="'+esc(u)+'" target="_blank" rel="noopener" aria-label="Open project">'+rsIc('out')+'</a>':'')+'</div>'+(x.t?'<div class="rs-tc">'+rsChips(x.t).map(c=>'<i>'+esc(c)+'</i>').join('')+'</div>':'')+(x.d?'<p>'+esc(x.d)+'</p>':'')+'</div>'}).join(''));
  if(r.intern.length)h+=card('intern','Internship','#bf5af2','#7d3cf0',r.intern.map(x=>'<div class="rs-t"><b>'+esc(x.c||x.r)+'</b>'+(x.c&&x.r?'<span>'+esc(x.r)+'</span>':'')+(x.y?'<small>'+esc(x.y)+'</small>':'')+(x.d?'<p>'+esc(x.d)+'</p>':'')+'</div>').join(''));
  if(r.ach)h+=card('ach','Achievements','#ffd60a','#ff9f0a','<ul class="rs-ul">'+r.ach.split('\n').map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>');
  if(r.cert.length)h+=card('cert','Certificates','#ff6b8a','#ff2d55',r.cert.map(x=>{const u=rsHref(x.u);return '<div class="rs-ce"><div><b>'+esc(x.n||'Certificate')+'</b>'+((x.o||x.y)?'<small>'+esc([x.o,x.y].filter(Boolean).join(' · '))+'</small>':'')+'</div>'+(u?'<a href="'+esc(u)+'" target="_blank" rel="noopener" aria-label="Open certificate">'+rsIc('out')+'</a>':'')+'</div>'}).join(''));
  if(r.goal)h+=card('goal','Goal','#6a46ff','#2d1fb8','<p>'+esc(r.goal)+'</p>','rs-goal');
  h+='</div><div class="rs-bar"><button type="button" class="rs-ed" data-rs="edit">'+rsIc('edit')+'Edit</button><button type="button" class="rs-sh" data-rs="share" aria-label="Share resume">'+rsIc('share')+'</button></div>';
  el.innerHTML=h;
}
function rsText(){
  const p=pfd(),r=rsGet(),L=[(S.name||'').trim()||'Resume'];
  const c=[p.city,p.email,p.phone?'+91 '+p.phone:''].filter(Boolean).join(' | ');if(c)L.push(c);
  r.links.filter(x=>rsHref(x.u)).forEach(x=>L.push((x.l?x.l+': ':'')+rsHref(x.u)));
  const sec=(t,a)=>{if(a&&a.length){L.push('','== '+t+' ==');a.forEach(x=>L.push(x))}};
  if(r.sum)sec('Summary',[r.sum]);
  sec('Education',r.edu.map(x=>[x.s,x.d,x.y,x.g].filter(Boolean).join(' | ')));
  sec('Technical skills',r.skills.map(x=>(x.g?x.g+': ':'')+x.i));
  sec('Projects',r.proj.map(x=>[x.n,x.t,x.u,x.d].filter(Boolean).join(' | ')));
  sec('Internship',r.intern.map(x=>[x.c,x.r,x.y,x.d].filter(Boolean).join(' | ')));
  sec('Achievements',r.ach?r.ach.split('\n').map(x=>'- '+x):[]);
  sec('Certificates',r.cert.map(x=>[x.n,x.o,x.y,x.u].filter(Boolean).join(' | ')));
  if(r.goal)sec('Goal',[r.goal]);
  return L.join('\n');
}
function openResume(){drawResume();openSheet('rsm');setTimeout(()=>{const e=$('#rsm');if(e)e.scrollTop=0},30)}
$('#rsm').addEventListener('click',e=>{
  const b=e.target.closest('[data-rs]');if(!b)return;buzz(6);
  if(b.dataset.rs==='edit')openProfile();
  else if(b.dataset.rs==='import'){openProfile();$('#rsi-file').click()}
  else if(b.dataset.rs==='share'){const t=rsText();if(navigator.share)navigator.share({text:t}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>flash('Resume copied')).catch(()=>prompt('Copy your resume:',t));else prompt('Copy your resume:',t)}
});

/* ===== v18: Bloom garden (plant growing game) ===== */
const GSP={sun:{n:'Sunflower',e:'🌻',need:80,un:0},daisy:{n:'Daisy',e:'🌼',need:110,un:1},tulip:{n:'Tulip',e:'🌷',need:150,un:2},rose:{n:'Rose',e:'🌹',need:200,un:3},sakura:{n:'Cherry blossom',e:'🌸',need:260,un:5},hibiscus:{n:'Hibiscus',e:'🌺',need:320,un:7}};
const GRING={sun:{n:16,len:1,wid:.2,rows:2,c1:'#ffe45c',c2:'#ffb000',disk:.42,d1:'#8a5a2b',d2:'#4b2a12',seeds:1},daisy:{n:13,len:.95,wid:.16,rows:2,c1:'#ffffff',c2:'#d9e6ff',disk:.28,d1:'#ffe066',d2:'#ffb300'},sakura:{n:5,len:.95,wid:.5,notch:1,rows:1,c1:'#ffe3ee',c2:'#ff93bd',disk:.12,d1:'#ffd54a',d2:'#ff8fb1',stamen:1},hibiscus:{n:5,len:1.05,wid:.55,rows:1,c1:'#ff8a8a',c2:'#e5173f',disk:.1,d1:'#ffd54a',d2:'#ff9f1c',stamen:2}};
const GPOT={clay:{n:'Clay',a:'#f59a6b',b:'#c95f37',p:0},mint:{n:'Mint',a:'#9cf0d2',b:'#4fb894',p:40},sunset:{n:'Sunset',a:'#ffd08a',b:'#ff7f5c',p:60},cloud:{n:'Cloud',a:'#f5f7ff',b:'#b6c3f2',p:90},gold:{n:'Gold',a:'#fff0a8',b:'#e3a521',p:150}};
const GQ=[{id:'p',k:'p',n:1,r:25,t:"Finish all of today's tasks"},{id:'t',k:'t',n:3,r:15,t:'Complete 3 tasks today'},{id:'c',k:'c',n:20,r:10,t:'Cheer your plant 20 times'}];
const GD={on:0,last:0,W:360,H:640,dpr:1,gp:0,boing:0,rain:0,combo:0,comboT:0,blink:0,joy:0,shake:0,sec:0,parts:[],head:{x:0,y:0},built:0,mk:null};
var G=null,gdSaveTm=0;
const gdToday=()=>ymd(new Date());
const gdCap=()=>G.cap+2*G.tank;

const gdNeed=l=>40+20*l;
const gdStage=p=>p<.05?'Seed':p<.2?'Sprout':p<.45?'Seedling':p<.7?'Growing':p<1?'Budding':'Full bloom';
function gdNew(){const t=Date.now();return{lv:1,xp:0,coins:20,drops:8,cap:10,tank:0,regen:t,boost:0,plant:{sp:'sun',gp:0,wat:t,done:false,at:gdToday()},shelf:{},unl:['sun'],pots:['clay'],pot:'clay',bloomed:0,streak:0,chest:'',day:{d:gdToday(),w:0,c:0,t:0,p:0,cl:[]},sync:null,last:t,v:2,led:{d:'',n:0,done:0,got:0,g:0},pd:0,best:0,rain:0,fert:0,lastP:'',reps:[]}}
function gdLoad(){
  if(G)return G;
  let g=jget('tf_garden',null);if(!g||typeof g!=='object'||g.coins===undefined)g=gdNew();
  const oldV=g.v,b=gdNew();Object.keys(b).forEach(k=>{if(g[k]===undefined)g[k]=b[k]});
  if(g.plant&&!GSP[g.plant.sp])g.plant=null;
  if(oldV!==2){const old={sun:120,daisy:150,tulip:200,rose:260,sakura:320,hibiscus:400};if(g.plant&&old[g.plant.sp]&&!g.plant.done)g.plant.gp=Math.min(GSP[g.plant.sp].need-1,Math.round(g.plant.gp*GSP[g.plant.sp].need/old[g.plant.sp]*10)/10);g.v=2;g.day={d:g.day.d,w:0,c:0,t:0,p:0,cl:[]}}
  G=g;return G;
}
function gdSave(){clearTimeout(gdSaveTm);gdSaveTm=setTimeout(gdSaveNow,500)}
function gdSaveNow(){clearTimeout(gdSaveTm);if(!G)return;G.last=Date.now();try{localStorage.setItem('tf_garden',JSON.stringify(G))}catch(e){}}
addEventListener('pagehide',gdSaveNow);document.addEventListener('visibilitychange',()=>{if(document.hidden)gdSaveNow()});
function gdRoll(){const d=gdToday();if(G.day.d!==d)G.day={d,w:0,c:0,t:0,p:0,cl:[]}}
function gdReg(){const now=Date.now(),cap=gdCap(),per=48e4;if(G.drops>=cap){G.regen=now;return}const n=Math.floor((now-G.regen)/per);if(n>0){G.drops=Math.min(cap,G.drops+n);G.regen=G.drops>=cap?now:G.regen+n*per}}

function gdGrow(n){const P=G.plant;if(!P||P.done)return;const need=GSP[P.sp].need;P.gp=Math.min(need,P.gp+n);if(P.gp>=need){P.done=true;gdBloom()}}
function gdBloom(){
  const P=G.plant,s=GSP[P.sp];G.shelf[P.sp]=(G.shelf[P.sp]||0)+1;G.bloomed++;const c=30+Math.round(s.need/10);G.coins+=c;gdXp(60);
  const nw=Object.keys(GSP).filter(k=>GSP[k].un<=G.bloomed&&!G.unl.includes(k));nw.forEach(k=>G.unl.push(k));
  gdConfetti(70);buzz(20);gdToast(s.e+' '+s.n+' bloomed!  +'+c+' 🪙'+(nw.length?'  ·  New seed: '+GSP[nw[0]].n+' '+GSP[nw[0]].e:''));
}
function gdXp(n){G.xp+=n;let up=0;while(G.xp>=gdNeed(G.lv)){G.xp-=gdNeed(G.lv);G.lv++;G.coins+=25;up=1}if(up){gdToast('⭐ Level '+G.lv+'!  +25 🪙');gdConfetti(40);buzz(14)}}
function gdSync(){
  const L=loadLog().length,F=jget('tf_focuslog',[]).length;
  if(G.sync==null){G.sync={l:L,f:F};return 0}
  const t=Math.max(0,L-G.sync.l),f=Math.max(0,F-G.sync.f);G.sync.l=L;G.sync.f=F;
  if(!t&&!f)return 0;gdRoll();const add=t*3+f*4;G.drops+=add;G.day.t+=t;gdXp(t*5+f*6);gdToast('💧 +'+add+' drops for your real tasks and focus');gdSave();return add;
}
function gdToast(m){const o=$('#gd');if(!o)return;o.querySelectorAll('.gd-t').forEach(x=>x.remove());const d=document.createElement('div');d.className='gd-t';d.textContent=m;o.appendChild(d);setTimeout(()=>d.remove(),3500)}
function gdFloat(t,x,y){const o=$('#gd');if(!o)return;const d=document.createElement('div');d.className='gd-f';d.textContent=t;d.style.left=x+'px';d.style.top=y+'px';o.appendChild(d);setTimeout(()=>d.remove(),1000)}
/* actions */
function gdWater(){
  const P=G.plant;if(!P){gdModal('seeds');return}if(P.done){gdCollect();return}
  if(G.drops<1){gdToast('No drops left. Finish a task or wait a little 💧');GD.shake=1;buzz('err');return}
  G.drops--;P.wat=Date.now();G.day.w++;if(G.day.w<=5)gdXp(2);GD.rain=1.5;GD.boing=1;GD.joy=1.4;buzz(10);
  gdFloat('💧 Happy plant',GD.head.x,Math.max(120,GD.head.y-30));gdToast('Watering keeps your plant happy. It grows when you finish all of today\'s tasks ☀️');gdSave();gdHud();
}
function gdTap(x,y){
  GD.boing=Math.max(GD.boing,.7);GD.joy=1.2;
  for(let i=0;i<3;i++)gdP({k:'heart',x:x+(Math.random()-.5)*30,y:y-6,vx:(Math.random()-.5)*1.2,vy:-1.6-Math.random()*1.2,g:-.01,l:1.1,r:6+Math.random()*4,c:['#ff6b8b','#ff9eb5','#ffd23f'][i%3]});
  gdP({k:'spark',x,y,vx:0,vy:-.6,l:.6,r:9,c:'#fff3a0'});
  GD.combo=GD.comboT>0?GD.combo+1:1;GD.comboT=.7;if(GD.combo>=5&&GD.combo%5===0)gdFloat('×'+GD.combo+' 💖',x,y-24);
  G.day.c++;if(G.day.c%10===0&&G.day.c<=60)gdXp(1);if(G.day.c%6===0)gdHud();
  buzz(4);gdSave();
}
function gdChest(){
  const t=gdToday();if(G.chest===t){gdToast('Come back tomorrow for a new gift 🎁  Streak: 🔥 '+G.streak);return}
  const y=ymd(new Date(Date.now()-864e5));G.streak=G.chest===y?G.streak+1:1;const c=10+5*Math.min(G.streak,7);
  G.coins+=c;G.drops+=3;G.chest=t;gdXp(15);gdConfetti(36);buzz(14);gdToast('🎁 Daily gift: +'+c+' 🪙  +3 💧  ·  🔥 '+G.streak+(G.streak>1?' days':' day'));gdSave();gdHud();
}
function gdCollect(){G.plant=null;GD.gp=0;gdSave();gdHud();gdModal('seeds')}
function gdPlantSeed(sp){
  if(G.plant&&!G.plant.done)return;if(!G.unl.includes(sp))return;
  G.plant={sp,gp:0,wat:Date.now(),done:false,at:gdToday()};GD.gp=0;gdModal(null);gdToast('Planted '+GSP[sp].e+'  Water it to help it grow');gdSave();gdHud();
}
function gdNo(){gdToast('Not enough 🪙 yet');buzz('err')}
function gdBuy(k){
  if(k==='fert'){if(G.fert>=3)return gdToast('You already have 3 fertilizers');if(G.coins<30)return gdNo();G.coins-=30;G.fert++;gdToast('🧪 Fertilizer ready: your next perfect day grows 2×')}
  else if(k==='tank'){const c=60*(G.tank+1);if(G.tank>=5)return;if(G.coins<c)return gdNo();G.coins-=c;G.tank++;gdToast('💧 Bigger tank! Holds '+gdCap()+' drops')}
  else if(GPOT[k]){if(G.pots.includes(k)){G.pot=k}else{if(G.coins<GPOT[k].p)return gdNo();G.coins-=GPOT[k].p;G.pots.push(k);G.pot=k;gdToast('New pot: '+GPOT[k].n+' 🪴')}}
  gdSave();gdHud();gdModalDraw();
}
function gdClaim(id){const q=GQ.find(x=>x.id===id);if(!q||G.day.cl.includes(id)||G.day[q.k]<q.n)return;G.day.cl.push(id);G.coins+=q.r;gdXp(20);buzz(10);gdToast('✅ Quest done  +'+q.r+' 🪙');gdSave();gdHud();gdModalDraw()}
/* panels */
function gdModal(k){const m=$('#gd-m');if(!m)return;if(!k){m.hidden=true;GD.mk=null;return}GD.mk=k;m.hidden=false;gdModalDraw();$('#gd-mc').scrollTop=0}
function gdModalDraw(){
  const k=GD.mk;if(!k)return;let h='';
  if(k==='quests'){
    h='<h3>Daily quests</h3><p>Tasks you finish in TaskFlow also fill the water tank.</p>'+GQ.map(q=>{const v=Math.min(q.n,G.day[q.k]),ok=v>=q.n,cl=G.day.cl.includes(q.id);return '<div class="gd-q"><div><b>'+q.t+'</b><div class="gd-bar s"><u style="width:'+(v/q.n*100)+'%"></u></div><small>'+v+' / '+q.n+'</small></div><button data-g="claim" data-v="'+q.id+'"'+(!ok||cl?' disabled':'')+'>'+(cl?'Done ✓':'🪙 '+q.r)+'</button></div>'}).join('');
  }else if(k==='shop'){
    const tc=60*(G.tank+1),row=(ic,t,d,btn,dis,k2)=>'<div class="gd-s"><i>'+ic+'</i><div><b>'+t+'</b><small>'+d+'</small></div><button data-g="buy" data-v="'+k2+'"'+(dis?' disabled':'')+'>'+btn+'</button></div>';
    h='<h3>Shop</h3><p>You have 🪙 '+G.coins+'</p>'+row('🧪','Fertilizer',(G.fert?'You have '+G.fert+'. ':'')+'Your next perfect day grows 2×','🪙 30',G.fert>=3,'fert')+row('💧','Bigger water tank',G.tank>=5?'Fully upgraded':'Holds '+(gdCap()+2)+' drops','🪙 '+tc,G.tank>=5,'tank')
     +'<h3 style="margin-top:18px;font-size:17px">Pots</h3>'+Object.keys(GPOT).map(x=>{const o=GPOT[x],own=G.pots.includes(x);return '<div class="gd-s"><i style="background:linear-gradient(145deg,'+o.a+','+o.b+')"></i><div><b>'+o.n+'</b><small>'+(own?(G.pot===x?'In use':'Owned'):'New look for your plant')+'</small></div><button data-g="buy" data-v="'+x+'"'+(G.pot===x?' disabled':'')+'>'+(own?(G.pot===x?'Using':'Use'):'🪙 '+o.p)+'</button></div>'}).join('');
  }else if(k==='seeds'){
    const busy=G.plant&&!G.plant.done;
    h='<h3>Seeds</h3><p>'+(busy?'Finish growing your current plant first.':'Pick a seed to plant. Bloom more flowers to unlock new ones.')+'</p><div class="gd-sg">'+Object.keys(GSP).map(x=>{const o=GSP[x],un=G.unl.includes(x),n=G.shelf[x]||0;return '<div class="gd-sc'+(un?'':' lk')+'">'+(n?'<em>×'+n+'</em>':'')+'<i>'+o.e+'</i><b>'+o.n+'</b><small>'+(un?'Needs '+o.need+' growth':'🔒 Bloom '+o.un+' flowers')+'</small><button data-g="plant" data-v="'+x+'"'+(!un||busy?' disabled':'')+'>Plant</button></div>'}).join('')+'</div>';
  }
  else if(k==='rules'){h='<h3>Your plant has new rules ☀️</h3><p>It now grows from your real day.</p><div class="gd-s"><i>✅</i><div><b>Finish ALL of today\'s tasks</b><small>When every task due today is done, your plant grows. 2 of 3 does not count.</small></div></div><div class="gd-s"><i>🔥</i><div><b>Build a streak</b><small>Perfect days in a row give bonus growth. A rain day protects a streak once.</small></div></div><div class="gd-s"><i>💧</i><div><b>Water and taps</b><small>They keep your plant happy and give you XP, but do not make it grow.</small></div></div><button class="gd-ok" data-g="close">Got it</button>'}
  else if(k==='report'){const R=G.reps.filter(x=>!x.seen&&x.k!=='perfect'&&x.k!=='rest');R.forEach(x=>x.seen=1);G.reps.forEach(x=>x.seen=1);gdSave();
    h='<h3>While you were away</h3><p>Here is how your last days went.</p>'+R.slice(-3).map(x=>{const ic=x.k==='rain'?'🌧️':'🌥️',t=x.k==='rain'?'A rain day protected your streak':'Your plant waited',d=x.k==='rain'?x.done+' of '+x.n+' tasks on '+x.d+'. Streak kept.':x.done+' of '+x.n+' tasks on '+x.d+'. Finish all of them next time to grow.';return '<div class="gd-s"><i>'+ic+'</i><div><b>'+t+'</b><small>'+d+'</small></div></div>'}).join('')+'<button class="gd-ok" data-g="close">OK</button>'}
  $('#gd-mb').innerHTML=h;
}
function gdHud(){
  if(!G||!$('#gd-lv'))return;const P=G.plant,s=P&&GSP[P.sp],p=P?Math.min(1,P.gp/s.need):0,cap=gdCap();
  $('#gd-lv').textContent='Lv '+G.lv;$('#gd-xp').style.width=(G.xp/gdNeed(G.lv)*100)+'%';
  $('#gd-co').textContent='🪙 '+G.coins;$('#gd-dr').textContent='💧 '+G.drops+'/'+cap;
  $('#gd-nm').innerHTML=P?s.e+' '+s.n+'<em>'+gdStage(p)+'</em>':'Empty pot';
  $('#gd-gb').style.width=(p*100)+'%';
  const led=G.led||{n:0,done:0,got:0},stk=G.pd+(led.got?1:0);let sub;
  if(!P)sub='Choose a seed to start growing';
  else if(P.done)sub='Fully grown! Tap Collect';
  else if(led.got)sub='☀️ Perfect day! Your plant grew today';
  else if(!led.n)sub='No tasks due today. Add one to help it grow';
  else sub='☀️ '+led.done+' of '+led.n+' tasks done · '+(led.n-led.done)+' more to grow';
  $('#gd-sub').textContent=sub+(stk?'  ·  🔥 '+stk:'')+(G.rain?'  ·  🌧️×'+G.rain:'');
  const w=$('#gd-w');w.className='gd-w'+(!P||P.done?' go':G.drops<1?' dry':'');
  $('#gd-wi').textContent=!P?'🌱':P.done?'✨':'💧';$('#gd-wl').textContent=!P?'Plant':P.done?'Collect':'Water';
  const q=GQ.filter(x=>G.day[x.k]>=x.n&&!G.day.cl.includes(x.id)).length;const qb=$('#gd-qb');qb.hidden=!q;qb.textContent=q;
  $('#gd-cb').hidden=G.chest===gdToday();
}
/* particles */
function gdP(o){GD.parts.push(Object.assign({x:0,y:0,vx:0,vy:0,g:0,l:1,r:4,k:'spark',c:'#ffd23f',a:0,va:0},o));if(GD.parts.length>280)GD.parts.shift()}
function gdConfetti(n){const C=['#ff6b8b','#ffd23f','#5ee08a','#6ecbff','#c18bff','#fff'];for(let i=0;i<n;i++)gdP({k:'petal',x:Math.random()*GD.W,y:-10-Math.random()*60,vx:(Math.random()-.5)*2,vy:1+Math.random()*2.2,g:.02,l:3.5,r:4+Math.random()*4,c:C[i%C.length],a:Math.random()*6,va:(Math.random()-.5)*.2})}
/* colours and sky */
const gdHx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const gdMix=(a,b,t)=>{const x=gdHx(a),y=gdHx(b);return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const SKY=[[0,'#0e1647','#28286b'],[5,'#1e2a66','#7a5aa6'],[6.5,'#ff9fb2','#ffd6a5'],[8,'#7cc7ff','#d9f2ff'],[12,'#5fb8ff','#cdeeff'],[16.5,'#78c2ff','#e4f4ff'],[18,'#ff9a76','#ffd2a1'],[19.5,'#6a4c9c','#e07a9a'],[21,'#1c2260','#3a2f80'],[24,'#0e1647','#28286b']];
function gdSky(h){for(let i=0;i<SKY.length-1;i++){const a=SKY[i],b=SKY[i+1];if(h>=a[0]&&h<=b[0]){const t=(h-a[0])/(b[0]-a[0]);return[gdMix(a[1],b[1],t),gdMix(a[2],b[2],t)]}}return[SKY[0][1],SKY[0][2]]}
const gdDark=h=>h<5?1:h<7?1-(h-5)/2:h<18.5?0:h<20.5?(h-18.5)/2:1;
function gdBuild(){
  if(GD.built)return;GD.built=1;const R=Math.random;
  GD.stars=[...Array(50)].map(()=>({x:R(),y:R()*.5,s:.6+R()*1.4,t:R()*6}));
  GD.clouds=[...Array(4)].map(()=>({x:R(),y:.12+R()*.22,s:.7+R()*.7,v:.004+R()*.006}));
  GD.tufts=[...Array(34)].map(()=>({x:R(),y:R(),s:.6+R()*.8}));
  GD.gf=[...Array(12)].map(()=>({x:R(),y:.5+R()*.3,a:R()*6,s:.5+R()}));
  GD.fl=[...Array(10)].map(()=>({x:R(),y:R(),c:['#ff7aa2','#ffd23f','#ffffff','#b388ff'][Math.floor(R()*4)]}));
}
function gdResize(){const c=$('#gd-cv');if(!c)return;const r=c.getBoundingClientRect();GD.dpr=Math.min(2,window.devicePixelRatio||1);GD.W=Math.max(200,r.width);GD.H=Math.max(300,r.height);c.width=Math.round(GD.W*GD.dpr);c.height=Math.round(GD.H*GD.dpr);GD.ctx=c.getContext('2d')}
/* drawing */
function gdCloud(c,x,y,s,a){c.fillStyle='rgba(255,255,255,'+a+')';c.beginPath();c.arc(x,y,16*s,0,7);c.arc(x+18*s,y-8*s,20*s,0,7);c.arc(x+40*s,y,16*s,0,7);c.arc(x+20*s,y+6*s,18*s,0,7);c.fill()}
function gdHill(c,W,base,amp,ph,col,H){c.fillStyle=col;c.beginPath();c.moveTo(-2,H);for(let x=-2;x<W+14;x+=12){const X=Math.min(x,W+2);c.lineTo(X,base+Math.sin(X/W*6.28+ph)*amp+Math.sin(X/W*12.5+ph*2)*amp*.35)}c.lineTo(W+2,H);c.closePath();c.fill()}
function gdPetal(c,len,wid,notch){c.beginPath();c.moveTo(0,0);if(notch){c.bezierCurveTo(-wid,-len*.2,-wid*1.2,-len*.85,-wid*.3,-len);c.quadraticCurveTo(0,-len*.86,wid*.3,-len);c.bezierCurveTo(wid*1.2,-len*.85,wid,-len*.2,0,0)}else{c.bezierCurveTo(-wid,-len*.25,-wid*.9,-len*.9,0,-len);c.bezierCurveTo(wid*.9,-len*.9,wid,-len*.25,0,0)}c.closePath()}
function gdHead(c,sp,x,y,r,open,t){
  c.save();c.translate(x,y);
  c.fillStyle='#3f9d4a';for(let i=0;i<5;i++){c.save();c.rotate((i-2)*.5);gdPetal(c,r*.55,r*.16,0);c.fill();c.restore()}
  const E=1-Math.pow(1-open,2);
  if(GRING[sp]){
    const o=GRING[sp];
    for(let row=0;row<o.rows;row++){
      for(let i=0;i<o.n;i++){
        const f=(i+(row?0:.5))/o.n,a=(f-.5)*6.283*E,L=r*o.len*(.5+.5*E)*(row?1:.88),Wd=r*o.wid*(.75+.25*E);
        c.save();c.rotate(a);const g=c.createLinearGradient(0,0,0,-L);g.addColorStop(0,o.c2);g.addColorStop(1,o.c1);c.fillStyle=g;gdPetal(c,L,Wd,o.notch);c.fill();c.restore();
      }
    }
    const dr=r*o.disk*(.55+.45*E),g=c.createRadialGradient(0,-dr*.2,dr*.1,0,0,dr);g.addColorStop(0,o.d1);g.addColorStop(1,o.d2);c.fillStyle=g;c.beginPath();c.arc(0,0,dr,0,7);c.fill();
    if(o.seeds&&E>.5){c.fillStyle='rgba(255,220,150,.55)';for(let i=1;i<46;i++){const a=i*2.39996,d=dr*Math.sqrt(i/46)*.9;c.beginPath();c.arc(Math.cos(a)*d,Math.sin(a)*d,dr*.045,0,7);c.fill()}}
    if(o.stamen&&E>.4){c.strokeStyle=o.d2;c.lineWidth=Math.max(1,r*.03);c.fillStyle=o.d1;for(let i=0;i<(o.stamen===2?3:7);i++){const a=-1.57+(i-(o.stamen===2?1:3))*(o.stamen===2?.35:.3),l=r*(o.stamen===2?.62:.3)*E;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a)*l,Math.sin(a)*l);c.stroke();c.beginPath();c.arc(Math.cos(a)*l,Math.sin(a)*l,r*.05,0,7);c.fill()}}
    if(sp==='daisy'||sp==='sun'){c.fillStyle='rgba(255,255,255,.25)';c.beginPath();c.arc(-dr*.3,-dr*.3,dr*.3,0,7);c.fill()}
  }else if(sp==='tulip'){
    const h=r*1.25,w=r*(.5+.18*E);
    [[-1,'#d61f55'],[1,'#d61f55'],[0,'#ff5c8a']].forEach(q=>{c.save();c.rotate(q[0]*(.1+E*.45));const g=c.createLinearGradient(0,0,0,-h);g.addColorStop(0,'#ff2e63');g.addColorStop(1,q[0]?'#ff6b8b':'#ffa0b8');c.fillStyle=g;gdPetal(c,h*(.7+.3*E),w,0);c.fill();c.restore()});
  }else if(sp==='rose'){
    const cols=['#c9184a','#e0245e','#ff4d6d','#ff758f','#ff9eb1'];
    for(let k=0;k<5;k++){const rr=r*(1-k*.17)*(.5+.5*E)*.95;c.fillStyle=cols[k];c.beginPath();c.arc(Math.sin(k*2)*rr*.06,-k*r*.02,rr,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.28)';c.lineWidth=Math.max(1,r*.03);c.beginPath();c.arc(Math.sin(k*2)*rr*.06,-k*r*.02,rr*.62,k,k+3.3);c.stroke()}
  }
  c.restore();
}
function gdDrawPlant(c,cx,by,sc,t){
  const P=G.plant;if(!P)return;const sp=P.sp,need=GSP[sp].need,p=Math.min(1,GD.gp/need);
  const thirst=P.done?0:gdSad();
  const Hs=sc*(10+240*Math.pow(p,.82)),x0=cx,y0=by,lean=thirst*26*sc,sw=Math.sin(t*.0013)*5*sc*Math.min(1,Hs/(120*sc));
  const x1=x0+lean*.4+sw*.4,y1=y0-Hs*.5,x2=x0+lean+sw,y2=y0-Hs;
  const q=u=>({x:(1-u)*(1-u)*x0+2*(1-u)*u*x1+u*u*x2,y:(1-u)*(1-u)*y0+2*(1-u)*u*y1+u*u*y2,a:Math.atan2((2*(1-u)*(x1-x0)+2*u*(x2-x1)),-(2*(1-u)*(y1-y0)+2*u*(y2-y1)))});
  c.save();
  const b=GD.boing,bs=Math.sin(t*.025)*b*.05;c.translate(cx,by);c.scale(1-bs*.6,1+bs);c.translate(-cx,-by);
  c.lineCap='round';const g=c.createLinearGradient(x0,y0,x2,y2);g.addColorStop(0,'#2f8f48');g.addColorStop(1,'#7bd35e');c.strokeStyle=g;c.lineWidth=sc*(4+8*p);c.beginPath();c.moveTo(x0,y0);c.quadraticCurveTo(x1,y1,x2,y2);c.stroke();
  const leaf=(pt,ang,len)=>{if(len<2)return;c.save();c.translate(pt.x,pt.y);c.rotate(ang);const lg=c.createLinearGradient(0,0,0,-len);lg.addColorStop(0,'#2f9e44');lg.addColorStop(1,'#92e86f');c.fillStyle=lg;c.beginPath();c.moveTo(0,0);c.bezierCurveTo(len*.4,-len*.15,len*.36,-len*.78,0,-len);c.bezierCurveTo(-len*.36,-len*.78,-len*.4,-len*.15,0,0);c.fill();c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=Math.max(1,sc);c.beginPath();c.moveTo(0,-len*.05);c.lineTo(0,-len*.8);c.stroke();c.restore()};
  [.16,.32,.48,.64,.78].forEach((u,i)=>{const gr=Math.max(0,Math.min(1,(p-u*.45)/.2));if(!gr)return;const pt=q(u),side=i%2?-1:1,len=sc*(26+(1-u)*34)*gr;const ang=pt.a+side*(1.3-u*.65+thirst*.7)+Math.sin(t*.002+i*2)*.07;leaf(pt,ang,len)});
  const tip=q(1);
  if(p<.62){const k=Math.min(1,p*9);leaf(tip,tip.a-.7+thirst*-.3,sc*20*k);leaf(tip,tip.a+.7+thirst*.3,sc*20*k)}
  else{const hs=.28+.72*Math.min(1,(p-.5)/.5),open=Math.max(0,Math.min(1,(p-.78)/.22)),r=sc*48*hs*(P.done?1+Math.sin(t*.003)*.02:1);gdHead(c,sp,tip.x,tip.y-r*.25,r,open,t);GD.head={x:tip.x,y:tip.y-r*.25}}
  if(p<.62)GD.head={x:tip.x,y:tip.y};
  c.restore();
}
function gdDrawPot(c,cx,gy,sc,t,dark){
  const o=GPOT[G.pot]||GPOT.clay,top=gy-104*sc,rimH=26*sc,bodyH=78*sc;
  c.fillStyle='rgba(0,30,40,'+(.18+dark*.1)+')';c.beginPath();c.ellipse(cx,gy+2*sc,74*sc,10*sc,0,0,7);c.fill();
  const g=c.createLinearGradient(cx-60*sc,0,cx+60*sc,0);g.addColorStop(0,o.a);g.addColorStop(1,o.b);c.fillStyle=g;
  c.beginPath();c.moveTo(cx-64*sc,top+rimH);c.lineTo(cx+64*sc,top+rimH);c.lineTo(cx+48*sc,top+rimH+bodyH);c.quadraticCurveTo(cx,top+rimH+bodyH+9*sc,cx-48*sc,top+rimH+bodyH);c.closePath();c.fill();
  const g2=c.createLinearGradient(cx-76*sc,0,cx+76*sc,0);g2.addColorStop(0,o.a);g2.addColorStop(1,o.b);c.fillStyle=g2;c.beginPath();c.roundRect?c.roundRect(cx-76*sc,top,152*sc,rimH,12*sc):c.rect(cx-76*sc,top,152*sc,rimH);c.fill();
  c.fillStyle='rgba(255,255,255,.28)';c.beginPath();c.roundRect?c.roundRect(cx-68*sc,top+4*sc,20*sc,rimH-12*sc,6*sc):c.rect(cx-68*sc,top+4*sc,20*sc,rimH-12*sc);c.fill();c.beginPath();c.moveTo(cx-52*sc,top+rimH+8*sc);c.lineTo(cx-40*sc,top+rimH+8*sc);c.lineTo(cx-34*sc,top+rimH+bodyH-8*sc);c.lineTo(cx-42*sc,top+rimH+bodyH-8*sc);c.closePath();c.fill();
  const sg=c.createLinearGradient(0,top,0,top+12*sc);sg.addColorStop(0,'#6b4630');sg.addColorStop(1,'#4a2f1f');c.fillStyle=sg;c.beginPath();c.ellipse(cx,top+5*sc,62*sc,9*sc,0,0,7);c.fill();
  /* face */
  const P=G.plant,thirst=P&&!P.done&&gdSad()>.3,night=dark>.7,fy=top+rimH+38*sc,joy=GD.joy>0||(P&&P.done);
  c.fillStyle='rgba(255,120,150,.5)';[-1,1].forEach(s=>{c.beginPath();c.ellipse(cx+s*36*sc,fy+9*sc,8*sc,5*sc,0,0,7);c.fill()});
  c.strokeStyle='#3a2230';c.fillStyle='#3a2230';c.lineWidth=3*sc;c.lineCap='round';
  [-1,1].forEach(s=>{const ex=cx+s*22*sc;
    if(joy){c.beginPath();c.arc(ex,fy+2*sc,6*sc,3.4,6.0);c.stroke()}
    else if(night){c.beginPath();c.arc(ex,fy-2*sc,6*sc,.3,2.85);c.stroke()}
    else{const bl=GD.blink>0?.12:1;c.beginPath();c.ellipse(ex,fy,5*sc,6*sc*bl,0,0,7);c.fill();if(bl>.5){c.fillStyle='#fff';c.beginPath();c.arc(ex-1.6*sc,fy-2*sc,1.8*sc,0,7);c.fill();c.fillStyle='#3a2230'}}});
  c.beginPath();
  if(joy){c.moveTo(cx-9*sc,fy+12*sc);c.quadraticCurveTo(cx,fy+26*sc,cx+9*sc,fy+12*sc);c.closePath();c.fill()}
  else if(thirst){c.arc(cx,fy+20*sc,7*sc,3.6,5.8);c.stroke();c.fillStyle='rgba(110,200,255,.95)';c.beginPath();c.moveTo(cx+30*sc,fy-12*sc);c.quadraticCurveTo(cx+38*sc,fy,cx+30*sc,fy+4*sc);c.quadraticCurveTo(cx+22*sc,fy,cx+30*sc,fy-12*sc);c.fill()}
  else if(night){c.arc(cx,fy+11*sc,3.5*sc,0,7);c.stroke()}
  else{c.arc(cx,fy+8*sc,9*sc,.25,2.9);c.stroke()}
}
function gdParts(c,dt){
  for(let i=GD.parts.length-1;i>=0;i--){const p=GD.parts[i];p.vy+=p.g*dt/16;p.x+=p.vx*dt/16;p.y+=p.vy*dt/16;p.a+=p.va*dt/16;p.l-=dt/1000;if(p.l<=0||p.y>GD.H+20){GD.parts.splice(i,1);continue}
    c.globalAlpha=Math.min(1,p.l*2.2);c.fillStyle=p.c;const r=p.r,x=p.x,y=p.y;c.beginPath();
    if(p.k==='drop'){c.moveTo(x,y-r*1.6);c.quadraticCurveTo(x+r,y,x,y+r);c.quadraticCurveTo(x-r,y,x,y-r*1.6);c.fill()}
    else if(p.k==='heart'){c.moveTo(x,y+r*.9);c.bezierCurveTo(x-r*1.8,y-r*.2,x-r*.8,y-r*1.6,x,y-r*.5);c.bezierCurveTo(x+r*.8,y-r*1.6,x+r*1.8,y-r*.2,x,y+r*.9);c.fill()}
    else if(p.k==='petal'){c.save();c.translate(x,y);c.rotate(p.a);c.ellipse(0,0,r,r*.55,0,0,7);c.fill();c.restore()}
    else if(p.k==='ring'){c.strokeStyle=p.c;c.lineWidth=2;c.arc(x,y,r*(1+(1-Math.min(1,p.l*2))*2),0,7);c.stroke()}
    else{c.moveTo(x,y-r);c.quadraticCurveTo(x,y,x+r,y);c.quadraticCurveTo(x,y,x,y+r);c.quadraticCurveTo(x,y,x-r,y);c.quadraticCurveTo(x,y,x,y-r);c.fill()}}
  c.globalAlpha=1;
}
function gdFrame(ts,dt){
  const c=GD.ctx;if(!c)return;const W=GD.W,H=GD.H,d=new Date(),h=window.__gdh!=null?window.__gdh:d.getHours()+d.getMinutes()/60,dk=gdDark(h),t=ts;
  c.setTransform(GD.dpr,0,0,GD.dpr,0,0);
  const sc=Math.min(W/380,H/700),cx=W/2+(GD.shake>0?Math.sin(t*.06)*6*GD.shake:0),gy=Math.min(H*.8,H-158),sk=gdSky(h);
  const g=c.createLinearGradient(0,0,0,H*.75);g.addColorStop(0,sk[0]);g.addColorStop(1,sk[1]);c.fillStyle=g;c.fillRect(0,0,W,H);
  if(dk>.05){GD.stars.forEach(s=>{c.fillStyle='rgba(255,255,255,'+(dk*(.4+.6*Math.abs(Math.sin(t*.001+s.t))))+')';c.beginPath();c.arc(s.x*W,s.y*H,s.s,0,7);c.fill()})}
  const sunT=(h-6)/12;
  if(sunT>-.05&&sunT<1.05){const x=W*(.1+.8*sunT),y=H*.33-Math.sin(Math.PI*Math.max(0,Math.min(1,sunT)))*H*.2;const rg=c.createRadialGradient(x,y,4,x,y,70*sc);rg.addColorStop(0,'rgba(255,240,180,.95)');rg.addColorStop(.25,'rgba(255,220,120,.4)');rg.addColorStop(1,'rgba(255,220,120,0)');c.fillStyle=rg;c.beginPath();c.arc(x,y,70*sc,0,7);c.fill();c.fillStyle='#fff3b0';c.beginPath();c.arc(x,y,20*sc,0,7);c.fill()}
  else{const mt=h>=18?(h-18)/12:(h+6)/12,x=W*(.1+.8*mt),y=H*.32-Math.sin(Math.PI*Math.max(0,Math.min(1,mt)))*H*.18;const rg=c.createRadialGradient(x,y,4,x,y,60*sc);rg.addColorStop(0,'rgba(220,230,255,.5)');rg.addColorStop(1,'rgba(220,230,255,0)');c.fillStyle=rg;c.beginPath();c.arc(x,y,60*sc,0,7);c.fill();c.fillStyle='#f4f6ff';c.beginPath();c.arc(x,y,17*sc,0,7);c.fill();c.fillStyle='rgba(150,160,200,.35)';c.beginPath();c.arc(x-5*sc,y-3*sc,4*sc,0,7);c.arc(x+5*sc,y+5*sc,3*sc,0,7);c.fill()}
  GD.clouds.forEach(k=>{k.x+=k.v*dt/1000;if(k.x>1.2)k.x=-.25;gdCloud(c,k.x*W,k.y*H,k.s*sc*1.1,.85-dk*.55)});
  if(G.plant&&G.plant.done){const rc=['#ff6b6b','#ffa94d','#ffe066','#69db7c','#4dabf7','#9775fa'];c.lineWidth=7*sc;c.globalAlpha=.4;rc.forEach((q,i)=>{c.strokeStyle=q;c.beginPath();c.arc(W/2,gy-40*sc,(170-i*7)*sc,Math.PI*1.08,Math.PI*1.92);c.stroke()});c.globalAlpha=1}
  gdHill(c,W,H*.58,16*sc,1,gdMix('#a8e6a0','#2f4a6e',dk),H);gdHill(c,W,H*.65,20*sc,3,gdMix('#7bd88a','#24405e',dk),H);
  const gg=c.createLinearGradient(0,H*.7,0,H);gg.addColorStop(0,gdMix('#58c76c','#1b3a4f',dk));gg.addColorStop(1,gdMix('#3a9d55','#12283a',dk));c.fillStyle=gg;c.beginPath();c.moveTo(-2,H);c.lineTo(-2,gy-6*sc);c.quadraticCurveTo(W/2,gy-34*sc,W+2,gy-6*sc);c.lineTo(W+2,H);c.fill();
  GD.tufts.forEach(k=>{const x=k.x*W,y=gy+(k.y*(H-gy)*.55)-4*sc;c.strokeStyle=gdMix('#2f8f48','#10283a',dk);c.lineWidth=2*sc;c.lineCap='round';for(let i=-1;i<=1;i++){c.beginPath();c.moveTo(x+i*3*sc,y);c.lineTo(x+i*5*sc+Math.sin(t*.002+k.x*9)*2*sc,y-10*sc*k.s);c.stroke()}});
  GD.fl.forEach(k=>{const x=k.x*W,y=gy+6*sc+k.y*(H-gy)*.3;c.fillStyle=dk>.6?gdMix(k.c,'#334466',.5):k.c;c.beginPath();c.arc(x,y,3*sc,0,7);c.fill()});
  GD.gp+=((G.plant?G.plant.gp:0)-GD.gp)*Math.min(1,dt/260);
  gdDrawPot(c,cx,gy,sc,t,dk);
  gdDrawPlant(c,cx,gy-100*sc,sc,t);
  if(dk>.35)GD.gf.forEach(f=>{f.a+=dt*.0006*f.s;const x=(f.x+Math.sin(f.a)*.06)*W,y=(f.y+Math.cos(f.a*1.3)*.05)*H,al=dk*(.35+.65*Math.abs(Math.sin(t*.002+f.a*3)));const rg=c.createRadialGradient(x,y,0,x,y,12*sc);rg.addColorStop(0,'rgba(255,250,150,'+al+')');rg.addColorStop(1,'rgba(255,250,150,0)');c.fillStyle=rg;c.beginPath();c.arc(x,y,12*sc,0,7);c.fill()});
  if(dk<.5&&G.plant&&GD.gp/GSP[G.plant.sp].need>.7)for(let i=0;i<2;i++){const a=t*.0007+i*3.1,x=W/2+Math.sin(a*1.3+i)*110*sc,y=gy-210*sc+Math.cos(a*1.7)*50*sc,fl=Math.abs(Math.sin(t*.018+i)),col=i?'#ff8fb1':'#ffb347';c.fillStyle=col;[-1,1].forEach(s=>{c.beginPath();c.ellipse(x+s*5*sc*fl,y,6*sc*fl+1,8*sc,s*.5,0,7);c.fill()});c.fillStyle='#3a2230';c.fillRect(x-.8*sc,y-5*sc,1.6*sc,10*sc)}
  if(GD.rain>0){const a=Math.min(1,GD.rain*1.2),hx=GD.head.x,hy=Math.max(150*sc,GD.head.y-80*sc);gdCloud(c,hx-30*sc,hy,1.3*sc,.9*a);if(Math.random()<.9)for(let i=0;i<2;i++)gdP({k:'drop',x:hx-40*sc+Math.random()*80*sc,y:hy+12*sc,vx:0,vy:4+Math.random()*2,g:.12,l:1,r:3.2,c:'rgba(120,205,255,.95)'});if(Math.random()<.35)gdP({k:'ring',x:hx+(Math.random()-.5)*50*sc,y:gy-100*sc,l:.5,r:4,c:'rgba(255,255,255,.7)'})}
  if(G.plant&&G.led&&G.led.n>0){const L=G.led,n=Math.min(L.n,8),gap=Math.min(36*sc,(W-60)/n),x0=W/2-(n-1)*gap/2,y=Math.max(H*.285,188);
    const rg=c.createRadialGradient(GD.head.x,GD.head.y,5,GD.head.x,GD.head.y,120*sc);rg.addColorStop(0,'rgba(255,230,120,'+(.38*L.done/L.n)+')');rg.addColorStop(1,'rgba(255,230,120,0)');c.fillStyle=rg;c.beginPath();c.arc(GD.head.x,GD.head.y,120*sc,0,7);c.fill();
    for(let i=0;i<n;i++){const x=x0+i*gap,on=i<L.done,pu=1+Math.sin(t*.004+i)*.06;
      if(on){const g2=c.createRadialGradient(x,y,2,x,y,22*sc);g2.addColorStop(0,'rgba(255,235,130,.95)');g2.addColorStop(1,'rgba(255,200,60,0)');c.fillStyle=g2;c.beginPath();c.arc(x,y,22*sc*pu,0,7);c.fill();c.fillStyle='#ffd23f';c.beginPath();c.arc(x,y,9*sc*pu,0,7);c.fill();c.strokeStyle='rgba(255,210,60,.9)';c.lineWidth=2*sc;for(let k=0;k<8;k++){const a=k*.785+t*.0006;c.beginPath();c.moveTo(x+Math.cos(a)*13*sc,y+Math.sin(a)*13*sc);c.lineTo(x+Math.cos(a)*18*sc,y+Math.sin(a)*18*sc);c.stroke()}}
      else{c.strokeStyle='rgba(255,255,255,.8)';c.setLineDash([4*sc,4*sc]);c.lineWidth=2*sc;c.beginPath();c.arc(x,y,10*sc,0,7);c.stroke();c.setLineDash([])}}}
  gdParts(c,dt);
}
function gdStep(ts){
  const dt=Math.min(50,GD.last?ts-GD.last:16);GD.last=ts;
  GD.boing*=Math.pow(.92,dt/16);GD.shake=Math.max(0,GD.shake-dt/400);GD.rain=Math.max(0,GD.rain-dt/1000);GD.comboT=Math.max(0,GD.comboT-dt/1000);GD.joy=Math.max(0,GD.joy-dt/1000);
  GD.blink-=dt/1000;if(GD.blink<-3.5)GD.blink=.14;if(GD.blink<=0&&GD.blink>-3.4)GD.blink=Math.min(GD.blink,0);
  GD.sec+=dt;if(GD.sec>=1000){GD.sec=0;gdRoll();gdReg();gdHud();if(GD.mk==='shop')gdModalDraw()}
  if(!GD.syn||ts-GD.syn>5000){GD.syn=ts;gdSync();gdHud()}
  gdFrame(ts,dt);
}
function gdLoop(ts){if(!GD.on)return;GD.raf=requestAnimationFrame(gdLoop);try{gdStep(ts)}catch(e){console.error(e)}}
function gdStart(){if(GD.on)return;GD.on=1;GD.last=0;GD.raf=requestAnimationFrame(gdLoop)}
function gdStop(){GD.on=0;cancelAnimationFrame(GD.raf);gdSaveNow()}
/* sheet + ui */
{const o=document.createElement('div');o.className='sheet';o.id='gd';SHEETS.gd='#gd';document.body.appendChild(o);
 o.innerHTML='<canvas id="gd-cv"></canvas>'
  +'<div class="gd-top"><button class="gd-b" data-g="back" aria-label="Back">‹</button><div class="gd-lv"><b id="gd-lv">Lv 1</b><i><u id="gd-xp"></u></i></div><div class="gd-pill" id="gd-co">🪙 0</div><div class="gd-pill" id="gd-dr">💧 0</div></div>'
  +'<div class="gd-info"><b id="gd-nm"></b><div class="gd-bar"><u id="gd-gb"></u></div><small id="gd-sub"></small></div>'
  +'<div class="gd-dock"><button class="gd-d" data-g="quests"><i>🎯</i><span>Quests</span><em id="gd-qb" hidden></em></button><button class="gd-d" data-g="chest"><i>🎁</i><span>Daily</span><em id="gd-cb" hidden>!</em></button>'
  +'<button class="gd-w" id="gd-w" data-g="water"><i id="gd-wi">💧</i><span id="gd-wl">Water</span></button>'
  +'<button class="gd-d" data-g="seeds"><i>🌱</i><span>Seeds</span></button><button class="gd-d" data-g="shop"><i>🛍️</i><span>Shop</span></button></div>'
  +'<div class="gd-m" id="gd-m" hidden><div class="gd-mc" id="gd-mc"><button class="gd-x" data-g="close" aria-label="Close">×</button><div id="gd-mb"></div></div></div>';
 o.addEventListener('click',e=>{
  if(e.target.id==='gd-m'){gdModal(null);return}
  const b=e.target.closest('[data-g]');if(!b||b.disabled)return;const a=b.dataset.g,v=b.dataset.v;buzz(6);
  if(a==='back')closeTop();else if(a==='water')gdWater();else if(a==='chest')gdChest();else if(a==='close')gdModal(null);
  else if(a==='quests'||a==='shop'||a==='seeds')gdModal(a);else if(a==='claim')gdClaim(v);else if(a==='buy')gdBuy(v);else if(a==='plant')gdPlantSeed(v);
 });
 o.querySelector('#gd-cv').addEventListener('pointerdown',e=>{if(!G)return;const r=e.currentTarget.getBoundingClientRect();gdTap(e.clientX-r.left,e.clientY-r.top)});
 addEventListener('resize',()=>{if(GD.on)gdResize()});
}
{const _ss=showSheets;showSheets=function(){_ss.apply(this,arguments);const o=$('#gd'),on=o&&o.classList.contains('show');if(on&&!GD.on){gdResize();gdStart()}else if(!on&&GD.on)gdStop()}}
function openGarden(){
  gdLoad();gdBuild();gdRoll();gdReg();const off=0;gdSync();gdLedgerTick();GD.gp=G.plant?G.plant.gp:0;GD.parts=[];gdHud();gdModal(null);
  openSheet('gd');
  const first=!G.seen;
  setTimeout(()=>{gdResize();if(!G.rules2){G.rules2=1;gdSave();if(!first)gdModal('rules')}else if(gdUnseen())gdModal('report');if(off>=1)gdToast('🌱 Your plant grew +'+Math.round(off)+' while you were away');else if(first){gdToast('Welcome! Finish every task due today and your seed grows ☀️');G.seen=1;gdSave();setTimeout(()=>gdToast('Tap your plant to cheer it on 💖'),3900)}},60);
}
function gdHub(){
  gdLoad();try{gdLedgerTick()}catch(e){}const P=G.plant,s=P&&GSP[P.sp],p=P?Math.min(1,P.gp/s.need):0,rd=G.chest!==gdToday();
  return{ic:P?s.e:'🌱',t:P?(P.done?'Ready to collect!':s.n+' · '+gdStage(p)):'Plant a new seed',sub:(G.led&&G.led.n?'☀️ '+G.led.done+'/'+G.led.n+' today':'No tasks today')+'  ·  🔥 '+(G.pd+(G.led&&G.led.got?1:0)),dot:rd||(P&&P.done)};
}

/* ===== v19: import resume (PDF, Word, text) and auto-fill ===== */
const RS_HEADS={
 sum:['summary','professional summary','career summary','profile','professional profile','about me','about','personal statement','overview','executive summary'],
 obj:['objective','career objective','objectives'],
 goal:['goal','goals','career goal','career goals','aspiration','aspirations'],
 edu:['education','academic background','academics','academic qualifications','educational qualification','educational qualifications','qualifications','education and training','academic details'],
 skills:['skills','technical skills','tech skills','key skills','core skills','core competencies','technologies','skill set','technical proficiency','technical expertise','tools and technologies','technical skills and tools','it skills','skills and tools'],
 proj:['projects','project','academic projects','personal projects','key projects','project work','selected projects','notable projects','technical projects'],
 intern:['internship','internships','experience','work experience','professional experience','employment','employment history','work history','training','industrial training','internship experience','internships and training','experience and internships'],
 ach:['achievements','achievement','accomplishments','awards','honors','honours','awards and honors','awards and achievements','achievements and awards','extracurricular activities','extracurriculars','positions of responsibility','leadership','co curricular activities','activities','achievements and positions'],
 cert:['certifications','certification','certificates','certificate','licenses','licenses and certifications','courses','online courses','courses and certifications','certifications and courses','certifications and achievements'],
 skip:['languages','language','interests','hobbies','hobbies and interests','references','declaration','personal details','personal information','links','social links','contact','contact details','contact information','strengths','volunteering','profiles','online profiles']
};
const RSH={};Object.keys(RS_HEADS).forEach(k=>RS_HEADS[k].forEach(w=>RSH[w]=k));
const RS_MON='jan|feb|mar|apr|may|jun|jul|aug|sep|sept|oct|nov|dec';
const RS_KH='github\\.com|linkedin\\.com|codolio\\.com|leetcode\\.com|codeforces\\.com|codechef\\.com|hackerrank\\.com|kaggle\\.com|medium\\.com|behance\\.net|dribbble\\.com|geeksforgeeks\\.org|twitter\\.com|x\\.com|instagram\\.com|drive\\.google\\.com|[a-z0-9-]+\\.(?:github\\.io|vercel\\.app|netlify\\.app|onrender\\.com|web\\.app|pages\\.dev|dev|me)';
const RS_URL=new RegExp('(https?:\\/\\/[^\\s,;)\\]>"]+)|((?:www\\.)?(?:'+RS_KH+')(?:\\/[^\\s,;)\\]>"]*)?)','gi');
const RS_EM=/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const RS_PH=/(?:\+?\s?91[\s-]*)?[6-9](?:[\s-]?\d){9}(?!\d)/g;
const RS_TECH=/\b(html|css|javascript|js|react|node|python|java|c\+\+|sql|mongo\w*|flask|django|tailwind|bootstrap|firebase|git|github|api|ml|tensorflow|pandas|numpy|php|kotlin|android|flutter|express|next|vue|typescript|angular|docker|pwa|capacitor|opencv|keras|pytorch|scikit\S*|mysql|postgres\w*|aws)\b/i;
const rsT=s=>String(s||'').replace(/^[\s,;:|–—•·-]+|[\s,;:|–—•·-]+$/g,'').replace(/\s+/g,' ');
function rsHead(t){const k=t.toLowerCase().replace(/&/g,' and ').replace(/[^a-z ]/g,' ').replace(/\s+/g,' ').trim();if(!k||k.length>44)return null;if(RSH[k])return RSH[k];const p=k.split(' and ');if(p.length>1&&p.every(x=>RSH[x]))return RSH[p[0]];return null}
function rsLines(t){
  return String(t||'').replace(/\r/g,'').split('\n').map(raw=>{
    let s=raw.replace(/[\u00a0\t]+/g,' ').replace(/[\u200b-\u200d\ufeff]/g,'').trim(),b=false;
    const m=s.match(/^(?:[•●▪◦‣∙·➢➤➔✓✔►▶■□\uf0b7\uf0a7\uf076\uf0d8\uf0fc*]|[-–—](?=\s))\s*(.*)$/);
    if(m){b=true;s=m[1]}
    return{t:s.replace(/\s+/g,' ').trim(),b};
  }).filter(x=>x.t);
}
function rsSegs(L){const head=[],S={};let cur=null;L.forEach(l=>{const h=!l.b&&l.t.length<46?rsHead(l.t):null;if(h){cur=h;S[h]=S[h]||[]}else if(cur){if(cur!=='skip')S[cur].push(l)}else head.push(l)});return{head,S}}
function rsUrls(t){const out=[];let m;RS_URL.lastIndex=0;while((m=RS_URL.exec(t))){const pre=t[m.index-1],nx=t[m.index+m[0].length];if(!m[1]&&((pre&&/[@a-z0-9._-]/i.test(pre))||(nx&&/[a-z0-9@_-]/i.test(nx))))continue;const u=m[0].replace(/[.,;:)\]]+$/,'');out.push({u,i:m.index,n:u.length})}return out}
function rsStrip(t){let s=String(t||'');rsUrls(s).reverse().forEach(x=>{s=s.slice(0,x.i)+' '+s.slice(x.i+x.n)});return rsT(s.replace(RS_EM,' ').replace(RS_PH,' '))}
const rsBare=u=>u.replace(/^https?:\/\/(www\.)?/i,'').replace(/\/$/,'');
function rsProfLink(u){
  const m=rsBare(u).split(/[?#]/)[0].split('/'),h=m[0].toLowerCase(),p=m.slice(1).filter(Boolean);
  if(/(^|\.)github\.com$/.test(h))return p.length===1;
  if(/(^|\.)linkedin\.com$/.test(h))return p.length>=1;
  if(/codolio\.com$/.test(h))return p.length>=1&&p.length<=2;
  if(/leetcode\.com$/.test(h))return p.length===1||(p.length===2&&/^(u|profile)$/.test(p[0]));
  if(/(codeforces|codechef|hackerrank|kaggle|medium|behance|dribbble|geeksforgeeks|twitter|instagram|x)\.(com|net|org)$/.test(h))return p.length>=1&&p.length<=2;
  return false;
}
function rsLabel(u){const h=rsBare(u).split('/')[0].toLowerCase(),M={'github.com':'GitHub','linkedin.com':'LinkedIn','codolio.com':'Codolio','leetcode.com':'LeetCode','codeforces.com':'Codeforces','codechef.com':'CodeChef','hackerrank.com':'HackerRank','kaggle.com':'Kaggle','medium.com':'Medium','behance.net':'Behance','dribbble.com':'Dribbble','geeksforgeeks.org':'GeeksforGeeks','twitter.com':'Twitter','x.com':'X','instagram.com':'Instagram'};
  const k=Object.keys(M).find(x=>h===x||h.endsWith('.'+x));return k?M[k]:'Portfolio'}
function rsDate(t){
  const mo='(?:'+RS_MON+')[a-z]*\\.?',yr='[\'’]?(?:19|20)?\\d{2}',end='(?:present|ongoing|current|till date|expected)';
  let m=t.match(new RegExp('('+mo+'\\s*'+yr+')\\s*(?:-|–|—|to)\\s*('+mo+'\\s*'+yr+'|'+end+')','i'))||t.match(new RegExp('('+mo+')\\s*(?:-|–|—|to)\\s*('+mo+'\\s*(?:19|20)\\d{2})','i'))||t.match(new RegExp('((?:19|20)\\d{2})\\s*(?:-|–|—|to|\\/)\\s*((?:19|20)?\\d{2}|'+end+')','i'));
  if(m){const f=x=>x.replace(/^./,c=>c.toUpperCase());return{s:f(m[1].trim())+' – '+f(m[2].trim()),m:m[0]}}
  m=t.match(new RegExp('('+mo+'\\s*(?:19|20)\\d{2})','i'))||t.match(/\b((?:19|20)\d{2})\b/);
  return m?{s:m[1].replace(/^./,c=>c.toUpperCase()),m:m[0]}:null;
}
function rsGrade(t){
  let m=t.match(/(?:cgpa|gpa|sgpa|cpi)\s*[:\-]?\s*(\d{1,2}(?:\.\d{1,2})?)(?:\s*\/\s*(\d{1,2}))?/i);if(m)return{s:'CGPA '+m[1]+(m[2]?'/'+m[2]:''),m:m[0]};
  m=t.match(/(\d{2}(?:\.\d{1,2})?)\s*%/)||t.match(/(?:percentage|marks|score)\s*[:\-]?\s*(\d{2}(?:\.\d{1,2})?)\s*%?/i);return m?{s:m[1]+'%',m:m[0]}:null;
}
const RS_INST=/\b(university|college|institute|institution|school|academy|iit|nit|iiit|vidyalaya|polytechnic|campus|convent)\b/i;
const RS_DEG=/\b(b\.?\s?tech|m\.?\s?tech|b\.?\s?e|b\.?\s?sc|m\.?\s?sc|bca|mca|bba|mba|b\.?\s?com|m\.?\s?com|bachelor|master|diploma|ph\.?\s?d|intermediate|higher secondary|senior secondary|secondary|class\s*(?:x|xi|xii|10|11|12)|(?:10|12)th|ssc|hsc|cbse|icse|isc|pcm|pcb|computer science|engineering)\b/i;
function rsEdu(L){
  const E=[];let c=null;const push=()=>{if(c&&(c.s||c.d))E.push(c);c=null},mk=()=>({s:'',d:'',y:'',g:''});
  L.forEach(l=>{
    let t=rsStrip(l.t);if(!t)return;
    const dt=rsDate(t),gr=rsGrade(t);let x=t;if(dt)x=x.replace(dt.m,' ');if(gr)x=x.replace(gr.m,' ');x=rsT(x.replace(/\b(cgpa|gpa|sgpa|percentage|marks|score)\b\s*:?/ig,' ').replace(/\(\s*\)|\[\s*\]/g,' '));
    const inst=RS_INST.test(x),deg=RS_DEG.test(x);
    if(inst&&c&&c.s)push();else if(!inst&&deg&&c&&c.d)push();
    if(!c)c=mk();
    if(inst&&deg){const parts=x.split(/\s*[,|–—]\s*|\s+-\s+/);const ip=parts.find(p=>RS_INST.test(p));c.s=c.s||rsT(ip);const rest=parts.filter(p=>p!==ip),dg=rest.filter(p=>RS_DEG.test(p));c.d=c.d||rsT((dg.length?dg:rest).join(', '))}
    else if(inst)c.s=c.s||x;
    else if(deg)c.d=c.d||x;
    else if(x&&!c.s&&!c.d)c.s=x;
    else if(x&&!c.d&&x.length<60)c.d=x;
    if(dt&&!c.y)c.y=dt.s;if(gr&&!c.g)c.g=gr.s;
  });
  push();return E.slice(0,6).map(e=>({s:e.s.slice(0,120),d:e.d.slice(0,120),y:e.y,g:e.g}));
}
function rsSkills(L){
  const G=[];let last=null;
  L.forEach(l=>{
    const t=rsStrip(l.t);if(!t)return;const cm=/[,;]\s*$/.test(l.t);
    const m=t.match(/^([A-Za-z][A-Za-z &\/+.\-]{1,30}?)\s*[:：]\s*(.+)$/)||t.match(/^([A-Za-z][A-Za-z &\/+]{1,22}?)\s+[–—]\s+(.+)$/);
    if(last&&last.cm&&!(m&&m[2].trim())){last.i+=', '+t;last.cm=cm}
    else if(m&&m[2].trim()){last={g:rsT(m[1]),i:m[2].trim(),cm};G.push(last)}
    else if(last&&last.loose){last.i+=', '+t;last.cm=cm}
    else{last={g:'',i:t,loose:1,cm};G.push(last)}
  });
  const only=G.length===1;
  return G.slice(0,10).map(x=>({g:(x.g||(only?'Skills':'Other')).slice(0,120),i:[...new Set(x.i.split(/[,;|•·]/).map(rsT).filter(Boolean))].join(', ').slice(0,500)})).filter(x=>x.i);
}
function rsProj(L){
  const P=[];let c=null;const mk=()=>({n:'',t:'',u:'',dl:[]});
  const push=()=>{if(c&&(c.n||c.dl.length||c.t))P.push({n:(c.n||'Project '+(P.length+1)).slice(0,120),t:c.t.slice(0,120),u:c.u.slice(0,120),d:c.dl.join('\n').slice(0,500)});c=null};
  L.forEach(l=>{
    let t=l.t,pu='';const us=rsUrls(t);
    if(us.length){const x=us.find(q=>!rsProfLink(q.u))||us[0];pu=rsBare(x.u);t=rsStrip(t).replace(/\s*\b(github|git|live demo|live|demo|link|repo|repository|source code|website)\s*$/i,'')}
    if(!t||/^(github|git|live|demo|link|links|repo|repository|source|code|view|visit|website|url|deployed)( link| code| demo| repo)?:?$/i.test(t)){if(pu){if(!c)c=mk();if(!c.u)c.u=pu}return}
    const tm=t.match(/^(?:tech(?:nologies)?(?: stack| used)?|tools?(?: used)?|built with|stack|languages)\s*[:\-–]\s*(.+)$/i);
    if(tm){if(!c)c=mk();c.t=rsT(tm[1]);if(pu&&!c.u)c.u=pu;return}
    if(!l.b&&c&&c.dl.length&&/^[a-z0-9(%+]/.test(t)&&!/[.!?]$/.test(c.dl[c.dl.length-1])){c.dl[c.dl.length-1]+=' '+t;return}
    const title=!l.b&&t.split(' ').length<=12&&t.length<=100&&!/[.!?]$/.test(t)&&(!c||c.dl.length>0||(!c.n&&!c.dl.length&&!c.t));
    if(title){
      push();c=mk();c.u=pu;let r=t;const dt=rsDate(r);if(dt)r=r.replace(dt.m,' ');
      const pm=r.match(/\(([^)]+)\)/);if(pm&&(pm[1].includes(',')||RS_TECH.test(pm[1]))){c.t=rsT(pm[1]);r=r.replace(pm[0],' ')}
      const parts=rsT(r).split(/\s*\|\s*|\s+[–—]\s+|\s+-\s+|\s*:\s+/);c.n=rsT(parts[0]);
      const rest=rsT(parts.slice(1).join(', '));if(rest){if(rest.includes(',')||RS_TECH.test(rest))c.t=c.t||rest;else c.dl.push(rest)}
    }else{if(!c)c=mk();if(pu&&!c.u)c.u=pu;c.dl.push(t)}
  });
  push();return P.slice(0,10);
}
const RS_ROLE=/\b(intern|trainee|developer|engineer|analyst|associate|assistant|manager|lead|member|volunteer|researcher|consultant|designer|tester|architect|executive|head|coordinator|fellow|apprentice|scientist|programmer)\b/i;
const RS_ORG=/\b(pvt|ltd|inc|llp|technologies|solutions|labs|systems|corp|company|software|infotech|services|university|institute|foundation|ventures)\b/i;
function rsIntern(L){
  const I=[];let c=null;const mk=()=>({h:[],dl:[]});
  const push=()=>{if(!c)return;const hs=c.h.join(' | '),dt=rsDate(hs);let r=hs;if(dt)r=r.replace(dt.m,' ');
    const parts=rsT(r).split(/\s*[|–—@]\s*|\s+at\s+|\s+-\s+|\s*,\s*/).map(rsT).filter(Boolean);
    let role=parts.find(p=>RS_ROLE.test(p))||'',co=parts.find(p=>p!==role&&RS_ORG.test(p))||parts.find(p=>p!==role)||'';
    if(co||role||c.dl.length)I.push({c:co.slice(0,120),r:role.slice(0,120),y:dt?dt.s:'',d:c.dl.join('\n').slice(0,500)});c=null};
  L.forEach(l=>{
    const t=rsStrip(l.t);if(!t)return;
    if(!l.b&&c&&c.dl.length&&/^[a-z0-9(%+]/.test(t)&&!/[.!?]$/.test(c.dl[c.dl.length-1])){c.dl[c.dl.length-1]+=' '+t;return}
    const hdr=!l.b&&t.length<=110&&!/[.!?]$/.test(t)&&(RS_ROLE.test(t)||rsDate(t)||RS_ORG.test(t)||t.split(' ').length<=6);
    if(hdr&&(!c||c.dl.length)){push();c=mk();c.h.push(t)}
    else if(!l.b&&c&&!c.dl.length&&t.length<=110&&!/[.!?]$/.test(t))c.h.push(t);
    else{if(!c)c=mk();c.dl.push(t)}
  });
  push();return I.slice(0,8);
}
function rsItems(L){const A=[];L.forEach(l=>{const t=rsStrip(l.t);if(!t)return;if(!l.b&&A.length&&/^[a-z0-9(%+]/.test(t)&&!/[.!?]$/.test(A[A.length-1]))A[A.length-1]+=' '+t;else A.push(t)});return A}
function rsAch(L){return rsItems(L).map(x=>x.replace(/\.$/,'')).slice(0,12).join('\n').slice(0,1200)}
function rsCert(L){
  return rsItems(L.map(l=>({t:l.t,b:l.b}))).slice(0,12).map(raw=>{
    const us=rsUrls(raw),u=us.length?rsBare(us[0].u):'';let t=rsStrip(raw);const dt=rsDate(t);if(dt)t=rsT(t.replace(dt.m,' '));
    const parts=t.split(/\s+[–—|]\s+|\s+-\s+|\s+(?:by|from|issued by|\|)\s+|\s*,\s*(?=[A-Z])/i).map(rsT).filter(Boolean);
    let nn=parts[0]||t,oo=parts[1]||'';if(!oo){const pm=nn.match(/^(.*?)\s*\(([^)]+)\)\s*$/);if(pm){nn=pm[1];oo=pm[2]}}
    return{n:nn.slice(0,120),o:oo.slice(0,120),y:dt?dt.s.slice(-4).replace(/\D/g,'')||dt.s:'',u:u.slice(0,120)};
  }).filter(x=>x.n);
}
function rsName(head){
  for(const l of head.slice(0,8)){
    const t=rsStrip(l.t).replace(/[|•·,]+/g,' ').replace(/\s+/g,' ').trim();if(!t||/[@\d]/.test(t)||t.length>42)continue;
    const w=t.split(' ');if(w.length>5||!/^[A-Za-z.'’ -]+$/.test(t))continue;
    if(/^(resume|curriculum vitae|cv|biodata|profile|contact|summary)$/i.test(t)||rsHead(t))continue;
    if(w.length>2&&/(university|college|engineer|developer|student|intern|software|b\.?tech)/i.test(t))continue;
    return t===t.toUpperCase()?t.toLowerCase().replace(/\b[a-z]/g,c=>c.toUpperCase()):t;
  }
  return '';
}
function rsCity(head){
  for(const l of head.slice(0,8)){for(const p of rsStrip(l.t).split(/\s*[|•·]\s*/)){const q=p.trim();if(q.length<=40&&/^[A-Z][A-Za-z.]+(?: [A-Z][A-Za-z.]+){0,2}(?:,\s*[A-Z][A-Za-z.]+(?: [A-Z][A-Za-z.]+){0,2}){1,2}$/.test(q)&&!/university|college|institute/i.test(q))return q}}
  return '';
}
function rsPhone(t){const m=String(t).replace(/[()]/g,' ').match(RS_PH);return m?m[0].replace(/\D/g,'').slice(-10):''}
function rsParse(raw){
  const L=rsLines(raw),seg=rsSegs(L),head=seg.head,S=seg.S,all=L.map(x=>x.t).join('\n');
  const d={name:rsName(head),email:'',phone:'',city:rsCity(head),links:[],sum:'',goal:'',edu:[],skills:[],proj:[],intern:[],ach:'',cert:[]};
  const em=all.match(RS_EM);if(em)d.email=em[0];
  d.phone=rsPhone(head.map(x=>x.t).join(' '))||rsPhone(all);
  const seen={};const addL=u=>{const lb=rsLabel(u);if(!seen[lb]&&d.links.length<8){seen[lb]=1;d.links.push({l:lb,u:rsBare(u).slice(0,120)})}};
  head.forEach(l=>rsUrls(l.t).forEach(x=>addL(x.u)));
  L.forEach(l=>rsUrls(l.t).forEach(x=>{if(rsProfLink(x.u))addL(x.u)}));
  d.edu=rsEdu(S.edu||[]);d.skills=rsSkills(S.skills||[]);d.proj=rsProj(S.proj||[]);d.intern=rsIntern(S.intern||[]);d.ach=rsAch(S.ach||[]);d.cert=rsCert(S.cert||[]);
  const para=a=>a.map(x=>rsStrip(x.t)).filter(Boolean).join(' ').replace(/\s+/g,' ').trim();
  let sum=para(S.sum||[]),goal=para(S.goal||[]);const obj=para(S.obj||[]);
  if(obj){if(sum&&!goal)goal=obj;else if(!sum)sum=obj}
  if(!sum){const c=head.find(x=>x.t.split(' ').length>=12&&!/@/.test(x.t));if(c)sum=rsStrip(c.t)}
  d.sum=sum.slice(0,600);d.goal=goal.slice(0,300);
  return d;
}
const rsAny=d=>!!(d.edu.length||d.skills.length||d.proj.length||d.intern.length||d.cert.length||d.ach||d.sum||d.goal||d.links.length||d.email||d.phone);
/* file readers */
async function rsUnzip(buf,pick){
  const v=new DataView(buf),u8=new Uint8Array(buf);let e=-1;
  for(let i=u8.length-22;i>=Math.max(0,u8.length-65558);i--){if(v.getUint32(i,true)===0x06054b50){e=i;break}}
  if(e<0)throw new Error('This is not a valid Word file.');
  const n=v.getUint16(e+10,true);let p=v.getUint32(e+16,true);const out={};
  for(let k=0;k<n;k++){
    if(v.getUint32(p,true)!==0x02014b50)break;
    const meth=v.getUint16(p+10,true),cs=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),off=v.getUint32(p+42,true),name=new TextDecoder().decode(u8.subarray(p+46,p+46+nl));
    if(pick(name)){const lnl=v.getUint16(off+26,true),lxl=v.getUint16(off+28,true),st=off+30+lnl+lxl,data=u8.subarray(st,st+cs);
      out[name]=new TextDecoder().decode(meth===0?data:new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()))}
    p+=46+nl+xl+cl;
  }
  return out;
}
function rsDocxText(xml,rels){
  const doc=new DOMParser().parseFromString(xml,'application/xml'),out=[];
  for(const p of doc.getElementsByTagName('w:p')){
    let skip=false;for(let a=p.parentNode;a;a=a.parentNode)if(a.nodeName==='mc:Fallback'){skip=true;break}
    if(skip)continue;
    let s='',pend='';
    const walk=n=>{for(const c of n.childNodes){const nm=c.nodeName;
      if(nm==='w:t')s+=c.textContent;else if(nm==='w:tab')s+=' ';else if(nm==='w:br'||nm==='w:cr')s+='\n';
      else if(nm==='w:instrText'){const m=c.textContent.match(/HYPERLINK\s+"([^"]+)"/i);if(m)pend=m[1]}
      else if(nm==='w:fldChar'){if(c.getAttribute('w:fldCharType')==='end'&&pend){s+=' '+pend+' ';pend=''}}
      else if(nm==='w:hyperlink'){walk(c);const id=c.getAttribute('r:id');if(id&&rels[id])s+=' '+rels[id]+' '}
      else if(nm==='w:r'||nm==='w:smartTag'||nm==='w:sdt'||nm==='w:sdtContent'||nm==='w:fldSimple'||nm==='w:ins'||nm==='w:pPr'&&false)walk(c)}};
    walk(p);
    const pr=p.getElementsByTagName('w:pPr')[0],bul=pr&&pr.getElementsByTagName('w:numPr').length>0;
    s=s.replace(/[ ]+/g,' ').trim();if(s)out.push((bul?'• ':'')+s);
  }
  return out.join('\n');
}
async function rsDocx(buf){
  const z=await rsUnzip(buf,n=>/^word\/(document|header\d?)\.xml$/.test(n)||/^word\/_rels\/(document|header\d?)\.xml\.rels$/.test(n));
  if(!z['word/document.xml'])throw new Error('I could not read that Word file.');
  const rels=part=>{const o={},r=z['word/_rels/'+part+'.rels'];if(r)for(const m of r.matchAll(/<Relationship\b[^>]*>/g)){const id=(m[0].match(/\bId="([^"]+)"/)||[])[1],tg=(m[0].match(/\bTarget="([^"]+)"/)||[])[1];if(id&&tg&&/Mode="External"/.test(m[0])&&/^(https?:|mailto:)/i.test(tg))o[id]=tg.replace(/^mailto:/i,'')}return o};
  const hd=Object.keys(z).filter(n=>/header\d?\.xml$/.test(n)&&!n.includes('_rels')).map(n=>rsDocxText(z[n],rels(n.split('/').pop())));
  return hd.concat([rsDocxText(z['word/document.xml'],rels('document.xml'))]).join('\n');
}
var RSPDF=null;
async function rsPdfLib(){
  if(RSPDF)return RSPDF;const V='4.4.168';let err;
  for(const b of['https://cdn.jsdelivr.net/npm/pdfjs-dist@'+V+'/legacy/build/','https://unpkg.com/pdfjs-dist@'+V+'/legacy/build/']){
    try{const lib=await import(b+'pdf.min.mjs'),w=await(await fetch(b+'pdf.worker.min.mjs')).text();lib.GlobalWorkerOptions.workerSrc=URL.createObjectURL(new Blob([w],{type:'text/javascript'}));RSPDF=lib;return lib}catch(e){err=e}
  }
  throw new Error('NOLIB');
}
function rsPdfLines(items,ann){
  const it=items.filter(i=>typeof i.str==='string'&&i.str!=='').map(i=>({s:i.str,x:i.transform[4],y:i.transform[5],w:i.width||0,h:Math.abs(i.height)||Math.abs(i.transform[3])||10}));
  it.forEach(i=>{const cx=i.x+i.w/2,cy=i.y+i.h/3,a=ann.find(a=>cx>=a.rect[0]-1&&cx<=a.rect[2]+1&&cy>=a.rect[1]-2&&cy<=a.rect[3]+2);if(a)i.u=a.url});
  it.sort((a,b)=>b.y-a.y||a.x-b.x);
  const lines=[];let cur=null;
  it.forEach(i=>{if(!cur||Math.abs(cur.y-i.y)>Math.max(2.5,i.h*.45)){cur={y:i.y,a:[]};lines.push(cur)}cur.a.push(i)});
  return lines.map(Ln=>{Ln.a.sort((p,q)=>p.x-q.x);let s='',px=null,pu=null;
    Ln.a.forEach(i=>{const nu=i.u||null;if(pu&&pu!==nu)s+=' '+pu+' ';if(px!==null&&i.x-px>Math.max(1.2,i.h*.18)&&!/\s$/.test(s)&&!/^\s/.test(i.s))s+=' ';s+=i.s;px=i.x+i.w;pu=nu});
    if(pu)s+=' '+pu;return s.replace(/\s+/g,' ').trim()});
}
async function rsPdf(buf){
  let lib;try{lib=await rsPdfLib()}catch(e){throw new Error('I could not load the PDF reader. Connect to the internet once and try again, or use Paste text.')}
  const pdf=await lib.getDocument({data:new Uint8Array(buf),isEvalSupported:false}).promise,out=[];
  for(let n=1;n<=Math.min(pdf.numPages,6);n++){
    const pg=await pdf.getPage(n),tc=await pg.getTextContent();let an=[];try{an=(await pg.getAnnotations()).filter(a=>a.subtype==='Link'&&a.url&&a.rect)}catch(e){}
    out.push(...rsPdfLines(tc.items,an));
  }
  const txt=out.join('\n');if(txt.replace(/\s/g,'').length<40)throw new Error('This PDF has no readable text (it may be a scan or photo). Use Paste text instead.');
  return txt;
}
async function rsReadFile(f){
  const nm=(f.name||'').toLowerCase(),ty=f.type||'';
  if(nm.endsWith('.pdf')||ty==='application/pdf')return rsPdf(await f.arrayBuffer());
  if(nm.endsWith('.docx'))return rsDocx(await f.arrayBuffer());
  if(nm.endsWith('.doc'))throw new Error('Old .doc files are not supported. Save it as DOCX or PDF first.');
  if(ty.startsWith('image/'))throw new Error('Photos of a resume are not supported. Upload the PDF or Word file instead.');
  return f.text();
}
/* apply to the editor */
function rsApply(d){
  const has=Object.keys(RS_SEC).some(k=>k!=='links'&&RSD[k]&&RSD[k].length)||RSD.sum||RSD.ach||RSD.goal;
  if(has&&!confirm('Replace the sections in your resume with the details found in this file? Your photo stays.'))return;
  const set=(id,v)=>{const el=$(id);if(el&&v&&!el.value.trim())el.value=v};
  set('#pf-n',d.name);set('#pf-e',d.email);set('#pf-p',d.phone);set('#pf-y',d.city);
  d.links.forEach(x=>{const i=RSD.links.findIndex(q=>(q.l||'').toLowerCase()===x.l.toLowerCase());if(i>=0)RSD.links[i]=x;else if(RSD.links.length<RS_SEC.links.max)RSD.links.push(x)});
  ['edu','skills','proj','intern','cert'].forEach(k=>{if(d[k].length)RSD[k]=d[k]});
  if(d.sum)RSD.sum=d.sum;if(d.ach)RSD.ach=d.ach;if(d.goal)RSD.goal=d.goal;
  drawRsEd();
  const P=[['edu','education'],['skills','skill groups'],['proj','projects'],['intern','internships'],['cert','certificates']].filter(x=>d[x[0]].length).map(x=>d[x[0]].length+' '+x[1]);
  if(d.links.length)P.unshift(d.links.length+' links');if(d.sum)P.push('summary');if(d.ach)P.push('achievements');if(d.goal)P.push('goal');
  flash('Filled in: '+(P.join(', ')||'your contact details')+'. Check everything, then tap Done.');
  const h=$('#pf-rs h4');if(h)setTimeout(()=>h.scrollIntoView({behavior:'smooth',block:'start'}),120);
}
async function rsImport(f){
  if(!f)return;if(f.size>12e6){flash('That file is too large (max 12 MB).');return}
  const c=$('#pf-rs .rsi');if(c)c.classList.add('busy');flash('Reading your resume…');
  try{const d=rsParse(await rsReadFile(f));if(!rsAny(d)){flash('I could not find resume details in that file. Try Paste text.');return}rsApply(d)}
  catch(e){flash((e&&e.message)||'I could not read that file.')}
  finally{const c2=$('#pf-rs .rsi');if(c2)c2.classList.remove('busy')}
}
/* ui: file input, paste sheet, import card */
{const i=document.createElement('input');i.type='file';i.id='rsi-file';i.hidden=true;i.accept='.pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain';document.body.appendChild(i);
 i.addEventListener('change',()=>{const f=i.files&&i.files[0];i.value='';rsImport(f)});
 const p=document.createElement('div');p.className='sheet';p.id='rsp';SHEETS.rsp='#rsp';document.body.appendChild(p);
 p.innerHTML='<div class="grab"></div><h3>Paste your resume text</h3><p>Open your resume, select everything, copy it, and paste it here. It stays on your phone.</p><textarea id="rsp-t" placeholder="Paste here"></textarea><button type="button" id="rsp-go">Fill my resume</button>';
 $('#rsp-go').addEventListener('click',()=>{const t=$('#rsp-t').value;if(t.trim().length<30){flash('Paste your resume text first.');return}const d=rsParse(t);if(!rsAny(d)){flash('I could not find resume details in that text.');return}$('#rsp-t').value='';closeTop();setTimeout(()=>rsApply(d),350)});
}
$('#pf-rs').addEventListener('click',e=>{const b=e.target.closest('[data-ri]');if(!b)return;buzz(6);if(b.dataset.ri==='file')$('#rsi-file').click();else{openSheet('rsp');setTimeout(()=>$('#rsp-t').focus(),400)}});

/* ===== v20: the plant grows from your real day ===== */
const gdDays=(a,b)=>Math.round((new Date(b+'T00:00:00')-new Date(a+'T00:00:00'))/864e5);
function gdSad(){if(!G||!G.plant||G.plant.done)return 0;const ref=G.lastP||G.plant.at||'';if(!ref)return 0;const d=gdDays(ref,gdToday());return d>=2?Math.min(1,(d-1)/3):0}
function gdUnseen(){return G.reps.some(x=>!x.seen&&x.k!=='perfect'&&x.k!=='rest')}
function gdDue(){
  const td=gdToday(),wd=new Date().getDay(),lg=new Set(loadLog().filter(x=>x.d===td).map(x=>x.id)),out=[];
  tasks.forEach(t=>{
    if(t.repeat){const ed=effDays(t),hit=lg.has(t.id);if((t.date===td&&!t.done)||(t.date<td&&ed.includes(wd))||(hit&&ed.includes(wd)))out.push({t,done:hit||(t.date===td&&!!t.done)})}
    else if(t.date===td)out.push({t,done:!!t.done});
  });
  return out;
}
function gdSettle(){
  const o=G.led;if(!o||!o.d||o.d>=gdToday())return;let k;
  if(o.got){k='perfect';G.pd++;if(G.pd>G.best)G.best=G.pd;if(G.pd%7===0&&G.rain<2)G.rain++;G.lastP=o.d}
  else if(!o.n)k='rest';
  else if(G.rain>0){G.rain--;k='rain'}
  else{k='missed';G.pd=0}
  G.reps.push({d:o.d,k,n:o.n,done:o.done,g:o.g||0});if(G.reps.length>8)G.reps.shift();
}
function gdPerfect(){
  const L=G.led;if(L.got)return;L.got=1;const n=L.n,P=G.plant;
  const grow=P&&!P.done,base=6+2*Math.min(n,3),bonus=Math.min(G.pd,7)*.5,mult=grow&&G.fert>0?2:1;
  const g=Math.round((base+bonus)*mult*10)/10;if(mult===2)G.fert--;
  L.g=grow?g:0;G.day.p=1;G.lastP=gdToday();G.coins+=10+Math.min(n,5)*2;gdXp(20+n*4);
  if(grow)gdGrow(g);
  gdSave();
  const open=$('#gd')&&$('#gd').classList.contains('show'),msg='☀️ Perfect day! '+(grow?'Your plant grew +'+g:'Everything is done');
  if(open){gdToast(msg);gdConfetti(40);buzz(14)}else{flash(msg,'See plant',()=>openGarden())}
}
function gdLedgerTick(){
  if(typeof tasks==='undefined'||typeof S==='undefined')return;gdLoad();const td=gdToday();
  if(G.led.d!==td){gdSettle();G.led={d:td,n:0,done:0,got:0,g:0};gdRoll()}
  const due=gdDue(),n=due.length,dn=due.filter(x=>x.done).length,ch=n!==G.led.n||dn!==G.led.done;
  G.led.n=n;G.led.done=dn;try{const tl=loadLog().filter(x=>x.d===td).length;if(tl>G.day.t)G.day.t=tl}catch(e){}
  if(n>0&&dn===n&&!G.led.got)gdPerfect();
  if(ch){gdSave();if($('#gd')&&$('#gd').classList.contains('show'))gdHud()}
}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{gdLedgerTick()}catch(e){}return r}}
setInterval(()=>{try{gdLedgerTick()}catch(e){}},30000);setTimeout(()=>{try{gdLedgerTick()}catch(e){}},1500);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)try{gdLedgerTick()}catch(e){}});

/* ===== v20: new Home ===== */
delete SHEETS.more8;
const hxIc=()=>{const P=G.plant;if(!P)return '🪴';const p=Math.min(1,P.gp/GSP[P.sp].need);return P.done?GSP[P.sp].e:p<.2?'🌱':p<.5?'🌿':p<.75?'🪴':GSP[P.sp].e};
var hxLast=0;
renderHome=function(){
  const el=$('#home');if(!el)return;
  try{ensureMonth();syncCarry(mkey())}catch(e){}
  gdLoad();try{gdLedgerTick()}catch(e){}
  const td=ymd(new Date()),due=gdDue(),n=due.length,dn=due.filter(x=>x.done).length,left=n-dn,pct=n?Math.round(dn/n*100):0;
  const P=G.plant,sp=P&&GSP[P.sp],gp=P?Math.min(1,P.gp/sp.need):0,stk=G.pd+(G.led.got?1:0);
  const play=Date.now()-hxLast>8000;hxLast=Date.now();el.className='hx'+(play?' hx-play':'');
  let tiles='';const tile=(a,ic,l,v,sub)=>`<button class="ht" data-hsh="${a}"><span>${ic}</span><small>${l}</small><b>${v}</b><em>${sub||''}</em></button>`;
  try{const c=mCalc(mkey()),ms=S.monthStart||1,d0=new Date();d0.setHours(0,0,0,0);
    const end=new Date(d0.getFullYear(),d0.getMonth()+(d0.getDate()>=ms?1:0),ms),dl=Math.max(1,Math.round((end-d0)/864e5));
    if(c.income>0){const pd=c.remaining>0?Math.floor(c.remaining/dl):0;tiles+=tile('money','💰','Money left',inr(c.remaining),c.remaining>0?inr(pd)+' a day':'')}}catch(e){}
  if(cashLog().length)tiles+=tile('cs','💵','Cash',inr(cashBal()),'in hand');
  {const cand=[];(M.loans||[]).forEach(l=>{const u=loanDue(l);if(u)cand.push({d:loanDays(u.date),a:l.emi,n:'EMI',k:'ml'})});(M.subs||[]).forEach(x=>cand.push({d:subDays(x),a:x.amt,n:x.name,k:'sb'}));
    cand.sort((a,b)=>a.d-b.d);const c0=cand[0];if(c0)tiles+=tile(c0.k,c0.k==='ml'?'🏦':'🔁','Next payment',inr(c0.a),c0.n+' · '+(c0.d<0?'overdue':c0.d===0?'today':c0.d===1?'tomorrow':'in '+c0.d+' days'))}
  {const g=(M.goals||[]).slice().sort((a,b)=>goalPct(b)-goalPct(a)).find(x=>goalPct(x)<100);if(g)tiles+=tile('sg','🎯',g.name,goalPct(g)+'%',inr(Math.max(0,g.target-(g.saved||0)))+' to go')}
  const ids=new Set(due.map(x=>x.t.id));
  const soon=tasks.filter(t=>!t.done&&t.date&&!t.any&&!t.repeat&&!ids.has(t.id)&&tDays(t.date)>=1&&tDays(t.date)<=7).sort((a,b)=>a.date<b.date?-1:1).slice(0,4);
  const od=tasks.filter(t=>!t.done&&!t.repeat&&t.date&&!t.any&&t.date<td);
  const ws=weekCard(),nm=(S.name||'').trim();
  const ds=new Date().toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'});
  const pn=sp?sp.n.toLowerCase():'';
  const msg=!n?'No tasks due today. Add one, and your plant will have something to grow for.'
    :left===0?(P&&!P.done?'Perfect day! Your '+pn+' grew today 🌱':'Perfect day! Everything is done 🎉')
    :(left===1?'One more task':left+' more tasks')+(P&&!P.done?' and your '+pn+' grows today ☀️':' to finish today.');
  const suns=n?'<span class="hx-suns">'+due.slice(0,6).map((x,i)=>`<s class="${i<dn?'on':''}"></s>`).join('')+(n>6?'<em>+'+(n-6)+'</em>':'')+'</span>':'';
  const gstat=!P?'Tap to choose a seed':P.done?'In full bloom · tap to collect':gdStage(gp)+' · '+Math.round(gp*100)+'%';
  const rows=due.slice().sort((a,b)=>(a.done-b.done)||((a.t.start||'99:99')<(b.t.start||'99:99')?-1:1));
  const gi=(k,ic,l)=>`<button data-hq="${k}"><span>${ic}</span>${l}</button>`;
  let i=0;const A=()=>' hx-in" style="--i:'+(i++);
  el.innerHTML=`<section class="hx-hero${G.led.got?' win':''}${A()}">
    <div class="hx-top"><button class="hav" data-pf="1" aria-label="Profile">${avHTML('avt')}</button><div class="hx-date">${ds}</div><div class="hx-chip">🔥 ${stk} ${stk===1?'day':'days'}${G.rain?' · 🌧️'+G.rain:''}</div></div>
    <div class="hx-mid"><div class="hx-ring"><svg viewBox="0 0 92 92"><circle class="tr" cx="46" cy="46" r="38"/><circle class="pg" cx="46" cy="46" r="38" style="stroke-dashoffset:${(239*(1-pct/100)).toFixed(1)}"/></svg><b>${n?dn+'/'+n:'–'}<small>today</small></b></div>
    <div class="hx-msg"><h2>${greet()}${nm?', '+esc(nm):''}</h2><p>${msg}</p></div></div>
    <button class="hx-gd" data-hgd="1"><i>${hxIc()}</i><span><b>${P?esc(sp.n):'Plant a seed'}</b><small>${gstat}</small>${P&&!P.done?`<u class="hx-pb"><u style="width:${gp*100}%"></u></u>`:''}</span>${suns}</button>
  </section>
  <div class="hx-qa${A()}"><button class="hx-add" data-hq="task"><b>＋</b>Add a task</button><button class="hx-sq" data-hq="exp" aria-label="Add expense">💸</button><button class="hx-sq" data-hq="notes" aria-label="Notepad">📝</button></div>
  ${wrCard()}${bkCard()}${od.length?`<div class="odc"><div><b>${od.length} overdue ${od.length===1?'task':'tasks'}</b><span>They do not count for your plant, but do not let them pile up</span></div><button data-od="today">Move to today</button><button data-od="review">Review</button></div>`:''}
  <div class="hx-h${A()}">Today${n?' <em>'+dn+'/'+n+'</em>':''}<small>${n?(left?left+' to go':'All done'):''}</small></div>
  <div class="hx-l">${rows.length?rows.map(x=>{const t=x.t;return x.done?`<div class="hc hx-r done" data-hid="${t.id}"><span class="chk on"></span><div class="hcm"><b>${esc(t.title)}</b></div></div>`:`<div class="hc hx-r" data-hid="${t.id}"><button class="chk" data-hdone="${t.id}" aria-label="Done"></button><div class="hcm"><b>${esc(t.title)}</b>${dlTag(t)}${cntRow(t)}</div></div>`}).join('')+(n&&!left?'<div class="hx-ok"><b>Perfect day 🎉</b><span>Every task is done. See you tomorrow.</span></div>':''):emptyBox('🎯','No tasks today','Add a task for today. Finish them all to grow your plant.','<button class="chipbtn" data-hq="task">Add a task</button>')}</div>
  ${tiles?`<div class="hx-h">At a glance</div><div class="htiles">${tiles}</div>`:''}
  ${ws.html?ws.html:''}
  ${soon.length?'<div class="hx-h">Coming up</div><div class="group">'+soon.map(t=>{const d=tDays(t.date);return `<button class="cu" data-hid="${t.id}"><span class="cud"><b>${new Date(t.date+'T00:00:00').getDate()}</b>${new Date(t.date+'T00:00:00').toLocaleDateString('en-IN',{month:'short'})}</span><span class="cut">${esc(t.title)}</span><em>${d===0?'today':d===1?'tomorrow':'in '+d+' days'}</em></button>`}).join('')+'</div>':''}
  <div class="hx-h">Quick links</div><div class="hgrid">${gi('cal','📅','Calendar')}${gi('goals','🎯','Goals')}${gi('subs','🔁','Subscriptions')}${gi('cash','💵','Cash')}${gi('progress','📊','Progress')}${gi('profile','👤','Profile')}</div>`;
};
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-hgd]');if(b){e.stopPropagation();buzz(6);openGarden()}},true);

/* ===== v21: one-time accent migration to the brand violet ===== */
if(!S.skin4){if(S.accent==='#007aff'&&!S.accentAuto)S.accent='#6f4cff';S.skin4=1;saveS();applyTheme()}
/* ===== v22: Orbit Home ===== */
(function(){
const IC={note:'M6 3h9l4 4v13a1 1 0 01-1 1H6a1 1 0 01-1-1V4a1 1 0 011-1zM9 12h6M9 16h6',wallet:'M3 7a2 2 0 012-2h13a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2zM16 13h2',mark:'M6 3h12v18l-6-4-6 4z',timer:'M12 6a8 8 0 100 16 8 8 0 000-16zM12 10v4l2 1M9 2h6',up:'M6 14l6-6 6 6',search:'M11 4a7 7 0 100 14 7 7 0 000-14zM20 20l-4-4'};
const I=(n,z)=>`<svg width="${z||22}" height="${z||22}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
const ring=(r,col,p)=>{const C=Math.round(6.2832*r);return `<circle cx="80" cy="80" r="${r}" class="or-t"/><circle cx="80" cy="80" r="${r}" class="or-f" stroke="${col}" stroke-dasharray="${C}" stroke-dashoffset="${Math.round(C*(1-Math.max(0,Math.min(1,p))))}"/>`};
const odTxt=()=>{const k=tasks.filter(t=>!t.done&&!t.repeat&&t.date&&!t.any&&t.date<ymd(new Date())).length;return k?` · <span style="color:#FF9F6B">${k} overdue</span>`:''};
function orbitHTML(){
  const td=ymd(new Date()),done=loadLog().filter(x=>x.d===td).length,left=tasks.filter(t=>!t.done&&['Overdue','Today'].includes(group(t))).length,tot=done+left,pr=tot?done/tot:0;
  let rem=0,bp=0,sp=0,pts='0,30 100,30';
  try{const c=mCalc(mkey());rem=Math.max(0,c.remaining);bp=c.income>0?rem/c.income:0;
    const v=[...Array(7)].map((_,i)=>{const k=ymd(addDays(new Date(),i-6));return M.tx.filter(t=>t.kind!=='inc'&&t.date===k).reduce((a,t)=>a+(+t.amt||0),0)}),mx=Math.max(...v);sp=v[6];
    pts=v.map((x,i)=>(i*100/6).toFixed(1)+','+(mx?34-x/mx*28:34).toFixed(1)).join(' ')}catch(e){}
  let fm=0;try{fm=jget('tf_focuslog',[]).filter(x=>x.d===td).reduce((a,x)=>a+(+x.min||0),0)}catch(e){}
  const st=stats(),mxw=Math.max(1,...st.w.map(x=>x.c)),bars=st.w.map((x,i)=>`<i class="${i===6?'td':''}" style="height:${Math.max(12,Math.round(x.c/mxw*100))}%;animation-delay:${i*.08}s"></i>`).join('');
  let gl='Garden',gs='Tap to open',gk=.7;try{const g=gdLoad(),P=g.plant;gl='Level '+g.lv;if(P&&GSP[P.sp]&&!P.done){const f=Math.min(1,P.gp/GSP[P.sp].need);gk=.6+.4*f;gs=GSP[P.sp].n+' · '+Math.round(f*100)+'%'}else{gk=1;gs=P&&P.done?'Fully grown':'Plant a seed'}}catch(e){}
  const h=new Date().getHours(),nm=(S.name||'').trim().split(' ')[0],hello=(h<12?'Morning':h<17?'Afternoon':'Evening')+(nm?', '+esc(nm):''),dt=new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'});
  const n=nextInfo8(),nx=n?`<button class="or-nx" data-nx8="${n.t.id}"><b><i></i>${esc(n.t.title)}</b><span>${esc(n.txt)}</span></button>`:`<div class="or-nx"><b><i></i>You’re all caught up</b><span>Clear</span></div>`;
  const lg=(c,k,v)=>`<div><i style="background:${c}"></i><span><span class="or-s">${k}</span><b>${v}</b></span></div>`;
  return `<div class="or-hd"><div><h2>${hello}</h2><p>${dt}${odTxt()}</p></div><div><button class="or-av" data-hgo="settings" aria-label="Profile">${esc((nm||'U')[0].toUpperCase())}</button></div></div>
<button class="or-c or-hero" data-hgo="today" style="width:100%"><svg viewBox="0 0 160 160" role="img" aria-label="Today rings">${ring(70,'#C8FF4D',pr)}${ring(50,'#FFFFFF',bp)}${ring(30,'#7C86A0',Math.min(1,fm/60))}<text x="80" y="87" text-anchor="middle" fill="#fff" font-size="22" font-weight="700">${done}/${tot}</text></svg><div class="or-lg">${lg('#C8FF4D','Tasks done',done+' of '+tot)}${lg('#FFFFFF','Budget left',inr(rem))}${lg('#7C86A0','Focus today',fm+' min')}</div></button>
${nx}
<div class="or-r"><button class="or-c or-g" data-hgd="1"><div class="or-k">Garden</div><svg viewBox="0 0 70 86" aria-hidden="true"><g transform="translate(35 66) scale(${gk.toFixed(2)}) translate(-35 -66)"><g class="or-sw"><path d="M35 66V32" stroke="#C8FF4D" stroke-width="4" stroke-linecap="round"/><path d="M35 44c0-12 10-18 24-18 0 12-10 18-24 18zM35 54c0-9-8-14-20-14 0 9 8 14 20 14z" fill="#C8FF4D"/></g></g><path d="M20 66h30l-4 16H24z" fill="#7C86A0"/></svg><div class="or-v" style="font-size:calc(18px*var(--fs))">${gl}</div><div class="or-s">${esc(gs)}</div></button>
<div class="or-col"><button class="or-c" data-hgo="money"><div class="or-k">Spend today</div><div class="or-v">${inr(sp)}</div><svg class="or-sp" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts}"/></svg></button><button class="or-c" data-hgo="progress"><div class="or-k">This week</div><div class="or-bars">${bars}</div></button></div></div>
<div class="or-q"><button data-hq="notes">${I('note')}Note</button><button data-hgo="wallet">${I('wallet')}Wallet</button><button data-hgo="remember">${I('mark')}Remember</button><button data-hx="ft">${I('timer')}Focus</button></div>
<button class="or-more" data-ormore="1">${I('up',18)}More</button>`;
}
function orbitHome(){const el=$('#home');if(!el)return;try{setVars8()}catch(e){}el.className='or-home';el.innerHTML='<div class="or">'+orbitHTML()+'</div>'}
{const _o=renderHome;renderHome=function(){const r=_o.apply(this,arguments);try{if(S.pack==='orbit')orbitHome()}catch(e){console.error(e)}return r}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-ormore]');if(b){e.stopPropagation();const x=document.querySelector('.tabs [data-menu]');if(x)x.click()}},true);
if(!S.orb1){S.orb1=1;if(FRESH){S.pack='orbit';S.accent='#C8FF4D';S.accentAuto=false;applyTheme()}saveS()}
/* every Home layer is installed by now: draw the final design once, before the first paint */
if(tab==='home'){dver++;renderHome()}
else if(tab==='money')renderMoney();
})();


/* ===== v22: your smart card ===== */
var UC={f:+(S.ucf||0)%3,contact:false};
const ucFaces=['Identity','Stats','Garden'];
function ucFace(i){
  const p=pfd(),r=rsGet(),nm=(S.name||'').trim()||'Your name';
  if(i===0){
    gdLoad();const e=r.edu[0],sub=e?[e.d,e.s].filter(Boolean).join(' · '):[p.course,p.college].filter(Boolean).join(' · ')||'Add your details in Profile';
    const lk=r.links.filter(x=>rsHref(x.u)).slice(0,4);
    return '<div class="uc-top"><span>TaskFlow</span><em>Lv '+G.lv+'</em></div><div class="uc-id">'+avHTML('avt')+'<div><b>'+esc(nm)+'</b><span>'+esc(sub)+'</span></div></div>'
      +'<div class="uc-ct">'+(p.email?'<span>'+esc(p.email)+'</span>':'')+(p.phone?'<span>+91 '+esc(p.phone)+'</span>':'')+'</div>'
      +(lk.length?'<div class="uc-lk">'+lk.map(x=>'<i>'+esc(x.l||rsShow(x.u))+'</i>').join('')+'</div>':'');
  }
  if(i===1){
    const t=stats(),mx=Math.max(1,...t.w.map(x=>x.c)),open=tasks.filter(x=>!x.done).length;
    return '<div class="uc-top"><span>This week</span><em>'+esc(nm.split(' ')[0])+'</em></div><div class="uc-g4"><div><b>🔥 '+t.streak+'</b><small>Day streak</small></div><div><b>'+t.week+'</b><small>Done this week</small></div><div><b>'+t.ok+'</b><small>On time</small></div><div><b>'+open+'</b><small>Open tasks</small></div></div><div class="uc-bars">'+t.w.map(x=>'<i style="height:'+Math.max(8,x.c/mx*100)+'%"></i>').join('')+'</div>';
  }
  gdLoad();const P=G.plant,sp=P&&GSP[P.sp],gp=P?Math.min(1,P.gp/sp.need):0;
  return '<div class="uc-top"><span>Bloom Garden</span><em>Lv '+G.lv+'</em></div><div class="uc-gd"><i>'+hxIc()+'</i><div><b>'+(P?esc(sp.n):'No plant yet')+'</b><small>'+(P?(P.done?'In full bloom':gdStage(gp)+' · '+Math.round(gp*100)+'%'):'Plant a seed in the garden')+'</small>'+(P?'<u><u style="width:'+gp*100+'%"></u></u>':'')+'</div></div><div class="uc-g3"><div><b>🔥 '+(G.pd+(G.led.got?1:0))+'</b><small>Perfect days</small></div><div><b>'+G.best+'</b><small>Best streak</small></div><div><b>'+G.bloomed+'</b><small>Flowers</small></div></div>';
}
function ucPaint(c){c.className='uc-card f'+UC.f;c.innerHTML=ucFace(UC.f)+'<div class="uc-shine"></div>'}
function ucSet(i){UC.f=(i+3)%3;S.ucf=UC.f;saveS();document.querySelectorAll('.uc-card').forEach(ucPaint);document.querySelectorAll('.uc-dots i').forEach((d,k)=>d.classList.toggle('on',k===UC.f))}
function ucFlipTo(card,i){buzz(5);card.style.transition='transform .2s ease-in';card.style.transform='perspective(800px) rotateY(88deg)';setTimeout(()=>{ucSet(i);card.style.transition='none';card.style.transform='perspective(800px) rotateY(-88deg)';requestAnimationFrame(()=>requestAnimationFrame(()=>{card.style.transition='transform .3s cubic-bezier(.2,.9,.3,1.2)';card.style.transform=''}))},200)}
function ucSlide(t,dir){buzz(5);t.style.transition='transform .16s ease-in';t.style.transform='translateX('+(-dir*120)+'%) rotate('+(-dir*8)+'deg)';setTimeout(()=>{ucSet(UC.f+dir);t.style.transition='none';t.style.transform='translateX('+(dir*120)+'%) rotate('+(dir*8)+'deg)';requestAnimationFrame(()=>requestAnimationFrame(()=>{t.style.transition='transform .34s cubic-bezier(.2,.9,.3,1.15)';t.style.transform=''}))},160)}
function ucTilt(t,x,y){const r=t.getBoundingClientRect(),px=Math.min(1,Math.max(0,(x-r.left)/r.width)),py=Math.min(1,Math.max(0,(y-r.top)/r.height));t.style.transition='transform .08s linear';t.style.transform='perspective(900px) rotateX('+((.5-py)*22).toFixed(1)+'deg) rotateY('+((px-.5)*26).toFixed(1)+'deg) scale(1.02)';const c=t.firstElementChild;c.style.setProperty('--mx',(px*100).toFixed(0)+'%');c.style.setProperty('--my',(py*100).toFixed(0)+'%')}
function ucReset(t){t.style.transition='transform .45s cubic-bezier(.2,.9,.3,1.1)';t.style.transform='';const c=t.firstElementChild;c.style.removeProperty('--mx');c.style.removeProperty('--my')}
function ucBind(t,big){
  const card=t.firstElementChild;let st=null,tm=0;
  t.addEventListener('pointerdown',e=>{if(e.button>0)return;st={x:e.clientX,y:e.clientY,sw:0,mv:0,lp:0};clearTimeout(tm);if(big)ucTilt(t,e.clientX,e.clientY);else tm=setTimeout(()=>{if(st&&!st.sw&&!st.mv){st.lp=1;buzz(14);ucZoom()}},430)});
  t.addEventListener('pointermove',e=>{if(!st)return;const dx=e.clientX-st.x,dy=e.clientY-st.y;if(Math.abs(dx)>8||Math.abs(dy)>8)st.mv=1;
    if(!st.sw&&Math.abs(dx)>14&&Math.abs(dx)>Math.abs(dy)*1.4){st.sw=1;clearTimeout(tm);try{t.setPointerCapture(e.pointerId)}catch(_){}}
    if(st.sw){t.style.transition='none';t.style.transform='translateX('+dx*.7+'px) rotate('+dx*.025+'deg)'}else if(big)ucTilt(t,e.clientX,e.clientY)});
  t.addEventListener('pointerup',e=>{clearTimeout(tm);if(!st)return;const s=st,dx=e.clientX-s.x;st=null;
    if(s.sw){if(Math.abs(dx)>55)ucSlide(t,dx<0?1:-1);else ucReset(t)}
    else if(!s.lp&&!s.mv)ucFlipTo(card,UC.f+1);else if(big)ucReset(t)});
  t.addEventListener('pointercancel',()=>{clearTimeout(tm);st=null;ucReset(t)});
  t.addEventListener('pointerleave',()=>{if(big&&!st)ucReset(t)});
}
function ucMount(){
  const sl=$('#ucard-slot');if(!sl)return;
  sl.innerHTML='<div class="uc-wrap"><div class="uc-tilt" id="uc-t"><div class="uc-card" id="uc-c" role="button" aria-label="Your card. Tap to flip."></div></div><div class="uc-dots">'+ucFaces.map((_,k)=>'<i class="'+(k===UC.f?'on':'')+'"></i>').join('')+'</div><div class="uc-hint">Tap to flip · swipe to switch · hold to zoom</div></div>';
  ucPaint($('#uc-c'));ucBind($('#uc-t'),false);
}
{const z=document.createElement('div');z.className='sheet';z.id='ucz';SHEETS.ucz='#ucz';document.body.appendChild(z);
 z.innerHTML='<button class="ucz-x" data-uz="close" aria-label="Close">×</button><div class="uc-wrap"><div class="uc-tilt" id="ucz-t"><div class="uc-card" id="ucz-c"></div></div></div><div class="ucz-bar"><button class="sq" data-uz="prev" aria-label="Previous">‹</button><button data-uz="share">Share image</button><button data-uz="contact" id="ucz-ct">Contact: hidden</button><button class="sq" data-uz="next" aria-label="Next">›</button></div>';
 ucBind($('#ucz-t'),true);
 z.addEventListener('click',e=>{const b=e.target.closest('[data-uz]');if(!b){if(e.target===z)closeTop();return}buzz(6);const a=b.dataset.uz;
   if(a==='close')closeTop();else if(a==='prev')ucSlide($('#ucz-t'),-1);else if(a==='next')ucSlide($('#ucz-t'),1);
   else if(a==='contact'){UC.contact=!UC.contact;b.textContent='Contact: '+(UC.contact?'shown':'hidden')}else if(a==='share')ucShare()});
 addEventListener('deviceorientation',e=>{if(!z.classList.contains('show')||e.gamma==null)return;const t=$('#ucz-t');if(!t||t.matches(':active'))return;const ry=Math.max(-14,Math.min(14,e.gamma*.35)),rx=Math.max(-12,Math.min(12,((e.beta||45)-45)*-.3));t.style.transition='transform .12s linear';t.style.transform='perspective(900px) rotateX('+rx.toFixed(1)+'deg) rotateY('+ry.toFixed(1)+'deg)'},true);
}
function ucZoom(){ucPaint($('#ucz-c'));$('#ucz-t').style.transform='';UC.contact=false;$('#ucz-ct').textContent='Contact: hidden';openSheet('ucz')}
/* share as an image */
const ucPal=[['#7a58ff','#241a9a'],['#13c2c2','#0b4f8a'],['#46e08f','#0a6b4a']];
async function ucImage(){
  const W=1080,H=680,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d'),p=pfd(),r=rsGet(),nm=(S.name||'').trim()||'Your name',pal=ucPal[UC.f],F='system-ui,-apple-system,Segoe UI,Roboto,sans-serif';
  const rr=(x,y,w,h,q)=>{c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,q);else c.rect(x,y,w,h)};
  rr(0,0,W,H,64);c.clip();const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,pal[0]);g.addColorStop(1,pal[1]);c.fillStyle=g;c.fillRect(0,0,W,H);
  c.fillStyle='rgba(255,255,255,.1)';c.beginPath();c.arc(W-60,40,200,0,7);c.fill();c.fillStyle='rgba(255,255,255,.07)';c.beginPath();c.arc(120,H+40,260,0,7);c.fill();
  c.fillStyle='#fff';c.textBaseline='alphabetic';
  const txt=(t,x,y,sz,wt,al,o)=>{c.font=wt+' '+sz+'px '+F;c.textAlign=al||'left';c.globalAlpha=o||1;c.fillText(t,x,y);c.globalAlpha=1};
  const pill=(t,x,y,bg,fg)=>{c.font='800 30px '+F;const w=c.measureText(t).width+44;c.fillStyle=bg;rr(x,y-38,w,56,28);c.fill();c.fillStyle=fg;c.textAlign='left';c.fillText(t,x+22,y+2);c.fillStyle='#fff';return w+14};
  txt(['TASKFLOW','THIS WEEK','BLOOM GARDEN'][UC.f],64,100,30,800,'left',.9);
  if(UC.f===0){
    gdLoad();txt('Lv '+G.lv,W-64,100,30,800,'right',.9);
    const ax=64,ay=170,ar=96;c.save();c.beginPath();c.arc(ax+ar,ay+ar,ar,0,7);c.clip();
    let im=null;if(p.photo)im=await new Promise(q=>{const i=new Image();i.onload=()=>q(i);i.onerror=()=>q(null);i.src=p.photo});
    if(im)c.drawImage(im,ax,ay,ar*2,ar*2);else{const a=p.av||{},ag=c.createLinearGradient(ax,ay,ax+ar*2,ay+ar*2);ag.addColorStop(0,a.c||'#2f7bff');ag.addColorStop(1,a.c2||a.c||'#6a46ff');c.fillStyle=ag;c.fillRect(ax,ay,ar*2,ar*2);c.fillStyle='#fff';c.font='700 96px '+F;c.textAlign='center';c.fillText(a.k==='emoji'&&a.e?a.e:(nm[0]||'?').toUpperCase(),ax+ar,ay+ar+34)}
    c.restore();c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=6;c.beginPath();c.arc(ax+ar,ay+ar,ar,0,7);c.stroke();
    txt(nm,290,230,68,800);const e=r.edu[0],sub=e?[e.d,e.s].filter(Boolean).join(' · '):'';if(sub){c.font='500 34px '+F;let q=sub;while(q.length>3&&c.measureText(q).width>720)q=q.slice(0,-2);txt(q===sub?q:q.trimEnd()+'…',290,284,34,500,'left',.88)}
    let y=440;if(UC.contact){if(p.email){txt(p.email,64,y,34,600);y+=48}if(p.phone){txt('+91 '+p.phone,64,y,34,600)}}
    let x=64;r.links.filter(l=>rsHref(l.u)).slice(0,4).forEach(l=>{x+=pill(l.l||rsShow(l.u),x,590,'#fff','#2c1fb0')});
  }else if(UC.f===1){
    const t=stats(),open=tasks.filter(x=>!x.done).length,cells=[['🔥 '+t.streak,'Day streak'],[t.week,'Done this week'],[t.ok,'On time'],[open,'Open tasks']];
    cells.forEach((q,i)=>{const x=64+(i%2)*500,y=150+Math.floor(i/2)*170;c.fillStyle='rgba(255,255,255,.16)';rr(x,y,452,150,36);c.fill();c.fillStyle='#fff';txt(String(q[0]),x+34,y+82,70,800);txt(q[1],x+34,y+126,28,600,'left',.85)});
    const mx=Math.max(1,...t.w.map(x=>x.c));t.w.forEach((d,i)=>{const bh=Math.max(10,d.c/mx*110);c.fillStyle='rgba(255,255,255,.78)';rr(64+i*146,640-bh,118,bh,12);c.fill()});
  }else{
    gdLoad();const P=G.plant,sp=P&&GSP[P.sp],gp=P?Math.min(1,P.gp/sp.need):0;
    c.fillStyle='rgba(255,255,255,.2)';rr(64,150,220,220,56);c.fill();c.font='140px '+F;c.textAlign='center';c.fillStyle='#fff';c.fillText(hxIc(),174,300);
    txt(P?sp.n:'No plant yet',320,232,64,800);txt(P?(P.done?'In full bloom':gdStage(gp)+' · '+Math.round(gp*100)+'%'):'Plant a seed',320,284,34,500,'left',.9);
    if(P){c.fillStyle='rgba(255,255,255,.25)';rr(320,318,640,22,11);c.fill();c.fillStyle='#fff';rr(320,318,Math.max(22,640*gp),22,11);c.fill()}
    [['🔥 '+(G.pd+(G.led.got?1:0)),'Perfect days'],[G.best,'Best streak'],[G.bloomed,'Flowers']].forEach((q,i)=>{const x=64+i*322;c.fillStyle='rgba(255,255,255,.16)';rr(x,470,296,150,36);c.fill();c.fillStyle='#fff';txt(String(q[0]),x+148,550,62,800,'center');txt(q[1],x+148,596,26,600,'center',.85)});
  }
  return cv;
}
async function ucShare(){
  try{const cv=await ucImage(),b=await new Promise(q=>cv.toBlob(q,'image/png')),f=new File([b],'taskflow-card.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f],title:'My TaskFlow card'});
    else{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='taskflow-card.png';document.body.appendChild(a);a.click();a.remove();flash('Card image saved')}
  }catch(e){if(e&&e.name!=='AbortError')flash('Could not share the card')}
}
{const _rs=renderSettings;renderSettings=function(){const r=_rs.apply(this,arguments);try{ucMount()}catch(e){}return r}}
