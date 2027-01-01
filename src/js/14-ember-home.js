
/* ===== Ember · Home (Part 2) =====
   Draws the Home page. Every data-* hook from the old Home is kept, so all
   existing taps (open tasks, money, focus, garden, search, done, snooze...) still work. */
function emberHomeHTML(c){
  const R=96,CX=124,CY=118,f1=n=>n.toFixed(1);
  const pt=t=>[CX-R*Math.cos(Math.PI*t),CY-R*Math.sin(Math.PI*t)];
  const tOf=m=>Math.max(0,Math.min(1,(m-360)/960));            /* 6 AM -> 0, 10 PM -> 1 */
  const tn=tOf(c.nowMin),[sx,sy]=pt(tn);
  const dots=c.timed.map(k=>{const[x,y]=pt(tOf(k.m)),a=f1(x),b=f1(y);
    if(k.s==='d')return `<circle cx="${a}" cy="${b}" r="4.8" fill="var(--mint)"/><path d="M${f1(x-2.1)} ${b}l1.7 1.7 2.7-3.2" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    if(k.s==='n')return `<circle cx="${a}" cy="${b}" r="10.5" fill="url(#ehg)" opacity=".2"/><circle cx="${a}" cy="${b}" r="5.4" fill="var(--card)" stroke="url(#ehg)" stroke-width="2.5"/>`;
    return `<circle cx="${a}" cy="${b}" r="4" fill="var(--card)" stroke="var(--sub)" stroke-width="1.5"/>`}).join('');
  const arc=tn>.01?`<path class="eh-arc" d="M28 118A96 96 0 0 1 ${f1(sx)} ${f1(sy)}" stroke="url(#ehg)" stroke-width="7" stroke-linecap="round" fill="none"/>`:'';
  const dial=`<svg id="tring" class="eh-dial" viewBox="2 0 244 130" aria-hidden="true" fill="none"><defs><linearGradient id="ehg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="var(--em-e1)"/><stop offset="1" stop-color="var(--em-e2)"/></linearGradient></defs>
<path d="M28 118A96 96 0 0 1 220 118" stroke="var(--sep)" stroke-width="7" stroke-linecap="round" stroke-dasharray="1 9"/>${arc}${dots}
<g class="eh-sun" style="--sw:${f1(tn*180)}deg"><circle cx="28" cy="118" r="16" fill="var(--em-e1)" opacity=".22"/><circle cx="28" cy="118" r="7.5" fill="#fff" stroke="url(#ehg)" stroke-width="2.5"/></g>
<text x="24" y="129" font-size="8" font-weight="600" fill="var(--sub)" font-family="Inter,system-ui,sans-serif">6 AM</text><text x="196" y="129" font-size="8" font-weight="600" fill="var(--sub)" font-family="Inter,system-ui,sans-serif">10 PM</text></svg>`;
  let i=0;const st=()=>`style="--i:${i++}"`;
  const n=c.n;
  const next=n?`<div class="eh-c eh-next" ${st()}><span class="eh-nic">${ni('snooze')}</span><div class="eh-nt"><small>Next · ${esc(n.txt)}</small><b data-nx8="${n.t.id}">${esc(n.t.title)}</b></div><button class="eh-sn" data-nhsnooze="${n.t.id}" aria-label="Snooze ${esc(n.t.title)}">Snooze</button><button class="eh-ckb" data-nhdone="${n.t.id}" aria-label="Mark ${esc(n.t.title)} done">${ni('check')}</button></div>`
    :`<div class="eh-c eh-next ok" ${st()}><span class="eh-nic mint">${ni('leaf')}</span><div class="eh-nt"><small>Next up</small><b>You’re all caught up</b></div><span class="eh-sub">Nothing left today</span></div>`;
  const mx=Math.max(1,...c.sp7),bars=c.sp7.map((v,k)=>`<i class="${k===6?'t':''}" style="height:${Math.max(10,Math.round(v/mx*100))}%;--k:${k}"></i>`).join('');
  const fp=Math.max(0,Math.min(1,c.fm/c.goal)),C=Math.round(2*Math.PI*9);
  const wk=c.wkd.map(x=>`<i class="${x.t?'t':''}${x.d?' d':''}"></i>`).join('');
  const rowOf=t=>`<div class="eh-row"><button class="eh-ck" data-nhdone="${t.id}" aria-label="Complete ${esc(t.title)}"></button><span class="eh-tt" data-nx8="${t.id}">${esc(t.title)}</span><span class="eh-tm">${t.start?t12(t.start):'Anytime'}</span></div>`;
  const rows=c.rest.map(rowOf).join('')+c.tom.map(t=>`<div class="eh-row dim"><span class="eh-ck"></span><span class="eh-tt" data-nx8="${t.id}">${esc(t.title)}</span><span class="eh-tm">Tomorrow${t.start?' · '+t12(t.start):''}</span></div>`).join('')
    ||`<div class="eh-row"><span class="eh-tt eh-sub">Nothing else planned. Enjoy your day.</span></div>`;
  const hab=c.hn?c.hl.map(d=>`<i class="${d?'d':''}"></i>`).join(''):'';
  const Q=(a,ic,l)=>`<button ${a}><i>${ni(ic)}</i>${l}</button>`;
  const al=c.al?c.al.replace('class="nh-al"',`class="eh-c eh-al" ${st()}`):'';
  const ar=`${c.left} ${c.left===1?'task':'tasks'} left today, ${c.done} of ${c.tot} done. Open tasks`;
  return `<div class="eh-hd"><div><p class="eh-ov">${c.dt}${c.od?` · <button class="eh-od" data-hgo="today">${c.od} overdue</button>`:''}</p><h2>${c.greet}</h2></div><div class="eh-act"><button class="eh-ib nh-rf" data-nhrefresh="1" aria-label="Refresh and check for updates">${ni('refresh')}</button><button class="eh-ib" data-nhsearch="1" aria-label="Search">${ni('search')}</button><button class="eh-ib eh-av" data-hgo="settings" aria-label="Profile">${esc(c.av)}</button></div></div>
${al}
${c.free?`<button class="eh-free" data-hgo="money" ${st()}><span><b>${inr(c.free.day)}</b> free today</span><i aria-hidden="true"><u style="width:${Math.round(c.free.day/Math.max(1,c.free.day+c.sp7[6])*100)}%"></u></i></button>`:''}
<button class="eh-c eh-hero" data-sky="${c.nowMin<660?'am':c.nowMin<1020?'noon':c.nowMin<1170?'dusk':'night'}" data-hgo="today" aria-label="${ar}" ${st()}><span class="eh-ht"><span>Your day</span><span><b>${c.done}</b> of ${c.tot} done</span></span>${dial}<span class="eh-cnt${c.free&&S.dialMoney?' money':''}"${c.free?' data-dial="1" data-noswipe':''}><span class="eh-a"><b data-cnt="${c.left}" data-f="n">${c.left}</b><small>${c.left?'left today':'all clear'}</small></span>${c.free?`<span class="eh-z"><b>${inr(c.free.day)}</b><small>free today</small></span><em aria-hidden="true"><i></i><i></i></em>`:''}</span></button>
${next}
<button class="eh-c eh-ntwrap" data-ntwrap="1" ${st()}><b>Night wrap</b><small>Your day in 30 seconds</small></button>
<div class="eh-bn">
<button class="eh-c eh-spend" data-hgo="money" ${st()}><small>Spent today</small><b data-cnt="${c.sp7[6]}" data-f="inr">${inr(c.sp7[6])}</b><span class="eh-bars" aria-hidden="true">${bars}</span><small class="eh-ft">${c.inc>0?'Left '+inr(c.mleft):c.mleft?'Left '+inr(c.mleft):'Set a budget'}</small></button>
<button class="eh-c eh-focus" data-hx="ft" ${st()}><small>Focus</small><b data-cnt="${c.fm}" data-f="min">${c.fm} min</b><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true" fill="none"><circle cx="12" cy="12" r="9" stroke="var(--card2)" stroke-width="4"/><circle class="eh-fr" cx="12" cy="12" r="9" stroke="var(--em-e2)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${Math.round(C*(1-fp))}" transform="rotate(-90 12 12)"/></svg></button>
<button class="eh-c eh-streak" data-hgo="progress" ${st()}><small>Streak</small><b data-cnt="${c.sk}" data-f="days">${c.sk} ${c.sk===1?'day':'days'}</b><span class="eh-wk" aria-hidden="true">${wk}</span></button>
</div>
<div class="eh-c eh-today" ${st()}><div class="eh-th"><b>Today <span>· ${c.left} left</span></b><button class="eh-link" data-hgo="today">See all</button></div>${rows}</div>
<div class="eh-pair">
<button class="eh-c eh-garden" data-hgd="1" ${st()}><svg viewBox="0 0 70 46" width="52" height="40" aria-hidden="true"><g style="transform-origin:35px 46px;animation:nhsway 3s ease-in-out infinite alternate"><g transform="translate(35 46) scale(${c.gk.toFixed(2)}) translate(-35 -46)"><path d="M35 46V14" stroke="var(--mint)" stroke-width="3" stroke-linecap="round"/><path d="M35 26c0-8 6-12 15-12 0 8-6 12-15 12zM35 34c0-6-5-9-13-9 0 6 5 9 13 9z" fill="var(--mint)"/></g></g></svg><span><small>Garden · Lv ${c.gl}</small><b>${c.gh?Math.round(c.gp*100)+'%':'Plant a seed'}</b></span></button>
<button class="eh-c eh-habits" data-hx="hb" ${st()}><small>Habits${c.hn?' · '+c.hd+' of '+c.hn:''}</small>${c.hn?`<span class="eh-hd2" aria-hidden="true">${hab}</span>`:'<b class="eh-sub">Tap to add habits</b>'}</button>
</div>
<div class="eh-q" ${st()}>${Q('data-hgo="notes"','notes','Notes')}${Q('data-hgo="wallet"','wallet','Wallet')}${Q('data-hgo="remember"','mark','Saved')}${Q('data-hq="cal"','cal','Calendar')}${Q('data-hgo="progress"','chart','Stats')}</div>`;
}

{const h=$('#home');let x0=null,swiped=false;
const flip=d=>{S.dialMoney=!S.dialMoney;saveS();d.classList.toggle('money',!!S.dialMoney);buzz(8)};
h.addEventListener('pointerdown',e=>{const d=e.target.closest('[data-dial]');x0=d?e.clientX:null;swiped=false});
h.addEventListener('pointerup',e=>{const d=e.target.closest('[data-dial]');if(d&&x0!==null&&Math.abs(e.clientX-x0)>24){swiped=true;flip(d)}x0=null});
window.addEventListener('click',e=>{const d=e.target.closest&&e.target.closest('[data-dial]');if(!d)return;e.stopImmediatePropagation();e.preventDefault();if(!swiped)flip(d);swiped=false},true);}
