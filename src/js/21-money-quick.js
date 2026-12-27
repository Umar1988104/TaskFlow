
/* ===== One-line entry and "runs out on" warning (Overview) ===== */
async function mqAdd(text){
  if(!(parseExp(text).amt>0)){flash('Type a name and amount, like: chai 20');return false}
  const cash=/\bcash\b/i.test(text)&&!M.accounts.some(a=>a.name.toLowerCase()==='cash');
  const clean=cash?text.replace(/\bcash\b/ig,' ').trim():text;
  openExp('');X.b='';X.acc='';
  const f=$('#mx-nl');f.value=clean;f.dispatchEvent(new Event('input'));
  if(cash){X.src='cash';drawExp()}
  $('#mx-save').click();          /* same checks and saving as the Add expense screen */
  return true;
}
/* folders that will be empty before the month ends, at the speed spent so far */
function mqForecast(c){
  if(mSel!==mkey())return[];
  const[a,b]=mrange(mSel),now=wvD(ymd(new Date())),gone=Math.round((now-wvD(a))/864e5)+1;
  if(gone<3)return[];
  return c.bs.filter(x=>x.al>0&&x.bk.type!=='save'&&c.tx.filter(t=>t.b===x.bk.id&&t.kind!=='inc'&&!t.mv).length>=3).map(x=>{
    if(x.rem<0)return{x,text:x.bk.name+' is over by '+inr(-x.rem),k:0};
    const day=ymd(addDays(now,Math.floor(x.rem/(x.sp/gone))));
    return day<b?{x,text:'At this speed, '+x.bk.name+' runs out on '+fmd(day),k:wvD(day).getTime()}:null;
  }).filter(Boolean).sort((p,q)=>p.k-q.k).slice(0,3);
}
{
  const _r=renderMoney;
  renderMoney=function(){
    const r=_r.apply(this,arguments);
    try{
      const box=$('#money .ms-o');
      if(box&&!box.querySelector('.mq')){
        const warn=mqForecast(mCalc(mSel)).map(w=>`<button class="mq-warn" data-bk="${w.x.bk.id}">${esc(w.text)}</button>`).join('');
        box.querySelector('.ms-act').insertAdjacentHTML('beforebegin',`<div class="mq"><input enterkeyhint="done" autocomplete="off" placeholder="Quick add: chai 20 cash" aria-label="Quick add expense"><button aria-label="Add">+</button></div>${warn}`);
        const i=box.querySelector('.mq input'),go=async()=>{const v=i.value.trim();if(await mqAdd(v))i.value=''};
        i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();i.blur();go()}});
        box.querySelector('.mq button').addEventListener('click',e=>{e.stopPropagation();go()});
      }
    }catch(e){console.error(e)}
    return r;
  };
}
