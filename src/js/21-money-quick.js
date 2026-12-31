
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
renderMoney();
