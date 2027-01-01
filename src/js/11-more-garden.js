/* ===== v16: new More hub (replaces the popup menu and the long More sheet) ===== */
{const h=document.createElement('div');h.className='sheet';h.id='hub';document.body.appendChild(h);SHEETS.hub='#hub'}
function hubDraw(){
  const el=$('#hub');if(!el)return;
  let rm=0,nn=0,st=0;
  try{rm=rmOpen().length}catch(e){}
  try{nn=(M.notes||[]).filter(x=>(x.t||'').trim()).length}catch(e){}
  try{st=stats().streak}catch(e){}
  let wd=0;try{const b=$('#more8 .m8b');wd=b?b.children.length:0}catch(e){}
  const GR='<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/></svg>';
  const tile=(i,k,icon,t,sub,badge,tone)=>`<button class="ehb hbi ${tone||''}" style="--i:${i}" data-hb="${k}"><i>${icon}</i><span><b>${t}</b><small>${sub}</small></span>${badge?`<em class="hbd">${badge}</em>`:''}</button>`;
  const nm=(S.name||'').trim(),dark=document.documentElement.dataset.theme==='dark';
  el.innerHTML=`<div class="grab"></div>
  <div class="ehb-head hbi" style="--i:0"><small>Everything else</small><h3>More</h3></div>
  <button class="ehb-prof hbi" style="--i:1" data-hb="settings">${avHTML()}<span><b>${nm?esc(nm):'You'}</b><small>${nm?'Settings and backup':'Add your details'}</small></span><svg class="ico chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>
  <div class="ehb-grid">
    ${tile(2,'wallet',ic('lock'),'Wallet','Private')}
    ${tile(3,'remember',ic('inbox'),'Remember',rm?rm+' to sort':'All sorted',rm>0?(rm>99?'99+':rm):0)}
    ${tile(4,'notes',ic('note'),'Notepad',nn?nn+(nn===1?' note':' notes'):'Write down')}
    ${tile(5,'progress',ic('chart'),'Progress',st?st+'-day streak':'Start a streak')}
    ${tile(6,'drive','🚗','Night Drive','Build and race','','g')}
    ${tile(7,'srch',ic('search'),'Search','Everything')}
  </div>
  ${wd?`<button class="ehb-x hbi" style="--i:8" data-hb="widgets">${GR}<b>Home extras</b></button>`:''}
  <div class="ehb-ap hbi" style="--i:9"><i class="ehb-api">${ic(dark?'moon':'sun')}</i><b>Appearance</b><button class="ehb-sw" type="button" role="switch" aria-checked="${dark}" aria-label="Dark mode" data-em="theme"><u>${ic('sun')}${ic('moon')}</u></button></div>`;
}
function openHub(){hubDraw();openSheet('hub')}
toggleMenu=function(){if(stack.includes('hub'))closeTop();else openHub()};
$('#hub').addEventListener('click',e=>{
  const b=e.target.closest('[data-hb]');if(!b)return;buzz(6);const k=b.dataset.hb;
  if(k==='srch'){closeTop();setTimeout(()=>$('#sbtn').click(),320);return}
  if(k==='widgets'){openSheet('more8');return}
  if(k==='drive'){closeTop();setTimeout(ndOpen,330);return}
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
  else if(b.dataset.rs==='share'){const t=rsText();if(navigator.share)navigator.share({text:t}).catch(()=>{});else if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>flash('Resume copied')).catch(()=>tfPrompt('Copy your resume:',t));else tfPrompt('Copy your resume:',t)}
});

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
async function rsApply(d){
  const has=Object.keys(RS_SEC).some(k=>k!=='links'&&RSD[k]&&RSD[k].length)||RSD.sum||RSD.ach||RSD.goal;
  if(has&&!await tfConfirm('Replace the sections in your resume with the details found in this file? Your photo stays.'))return;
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

/* ===== v20: new Home ===== */
delete SHEETS.more8;
var hxLast=0;

/* ===== v21: one-time accent migration to the brand violet ===== */

/* ===== v22: Orbit Home ===== */



/* ===== v22: your smart card ===== */
var UC={f:+(S.ucf||0)%3,contact:false};
const ucFaces=['Identity','Stats','Drive'];
function ucFace(i){
  const p=pfd(),r=rsGet(),nm=(S.name||'').trim()||'Your name';
  if(i===0){
    const e=r.edu[0],sub=e?[e.d,e.s].filter(Boolean).join(' · '):[p.course,p.college].filter(Boolean).join(' · ')||'Add your details in Profile';
    const lk=r.links.filter(x=>rsHref(x.u)).slice(0,4);
    return '<div class="uc-top"><span>TaskFlow</span><em></em></div><div class="uc-id">'+avHTML('avt')+'<div><b>'+esc(nm)+'</b><span>'+esc(sub)+'</span></div></div>'
      +'<div class="uc-ct">'+(p.email?'<span>'+esc(p.email)+'</span>':'')+(p.phone?'<span>+91 '+esc(p.phone)+'</span>':'')+'</div>'
      +(lk.length?'<div class="uc-lk">'+lk.map(x=>'<i>'+esc(x.l||rsShow(x.u))+'</i>').join('')+'</div>':'');
  }
  if(i===1){
    const t=stats(),mx=Math.max(1,...t.w.map(x=>x.c)),open=tasks.filter(x=>!x.done).length;
    return '<div class="uc-top"><span>This week</span><em>'+esc(nm.split(' ')[0])+'</em></div><div class="uc-g4"><div><b>🔥 '+t.streak+'</b><small>Day streak</small></div><div><b>'+t.week+'</b><small>Done this week</small></div><div><b>'+t.ok+'</b><small>On time</small></div><div><b>'+open+'</b><small>Open tasks</small></div></div><div class="uc-bars">'+t.w.map(x=>'<i style="height:'+Math.max(8,x.c/mx*100)+'%"></i>').join('')+'</div>';
  }
  const nd=ndLoad();
  return '<div class="uc-top"><span>Night Drive</span><em>Lv '+(ndLevel(nd.total)+1)+'</em></div><div class="uc-gd"><i>🚗</i><div><b>'+ndCars()[nd.car][0]+'</b><small>'+ndKm(nd.total)+' driven · best '+ndKm(nd.best)+'</small></div></div>';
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
  txt(['TASKFLOW','THIS WEEK','NIGHT DRIVE'][UC.f],64,100,30,800,'left',.9);
  if(UC.f===0){
    txt('Lv '+(ndLevel(ndLoad().total)+1),W-64,100,30,800,'right',.9);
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
    const nd=ndLoad();txt(ndCars()[nd.car][0],64,260,84,800);txt(ndKm(nd.total)+' driven',64,320,40,500,'left',.9);
    [[ndLevel(nd.total)+1,'Level'],[ndKm(nd.best),'Best run'],[nd.coins,'Coins']].forEach((q,i)=>{const x=64+i*322;c.fillStyle='rgba(255,255,255,.16)';rr(x,470,296,150,36);c.fill();c.fillStyle='#fff';txt(String(q[0]),x+34,552,54,800);txt(q[1],x+34,594,28,600)});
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
