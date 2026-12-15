/* ===== v23 fixes: small notifications, one design, themes change colours only ===== */
{const st=document.createElement('style');st.textContent=`
#toast{z-index:100000;left:50%;right:auto;margin:0;width:max-content;max-width:min(340px,calc(100vw - 32px));padding:10px 14px;border-radius:14px;background:var(--card);color:var(--txt);border:1px solid var(--sep);box-shadow:0 8px 24px rgba(0,0,0,.25);top:calc(env(safe-area-inset-top,0px) + 10px);bottom:auto;transform:translate(-50%,-12px)}
#toast.show{transform:translate(-50%,0)}
#toast button{color:var(--blue)}
.tfd{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:100001;width:min(300px,calc(100vw - 48px));background:var(--card);color:var(--txt);border:1px solid var(--sep);border-radius:20px;padding:18px;box-shadow:0 12px 40px rgba(0,0,0,.35)}
.tfd b{display:block;font-size:calc(16px*var(--fs))}
.tfd p{margin:6px 0 14px;font-size:calc(14px*var(--fs));color:var(--sub)}
.tfd p:empty{display:none}
.tfd .tfb{display:flex;gap:8px;margin-top:12px}
.tfd button{flex:1;padding:10px;border-radius:12px;border:1px solid var(--sep);background:transparent;color:var(--txt);font:inherit;font-weight:600}
.tfd button.pri{background:var(--blue);border-color:transparent;color:#fff}
:root[data-pack=glass]{--card:#fff;--bar:rgba(244,247,255,.97)}
:root[data-pack=glass][data-theme=dark]{--card:#1c2038;--bar:rgba(16,18,36,.97)}
:root[data-pack=glass] body,:root[data-pack=glass][data-theme=dark] body{background:var(--bg)!important}
:root[data-pack=glass] *,:root[data-pack=glass] .sheet{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
:root[data-pack=glass] .sheet,:root[data-pack=glass][data-theme=dark] .sheet{background:var(--bg)}
:root[data-pack=glass] .ht,:root[data-pack=glass][data-theme=dark] .ht{background:var(--card)}
`;document.head.appendChild(st)}
function tfCard(title,msg,btns){
  document.querySelectorAll('.tfd').forEach(x=>x.remove());
  const d=document.createElement('div');d.className='tfd';d.setAttribute('role','alertdialog');
  d.innerHTML='<b></b><p></p><div class="tfb"></div>';
  d.children[0].textContent=title;d.children[1].textContent=msg||'';
  btns.forEach((b,i)=>{const e=document.createElement('button');e.textContent=b[0];if(i===btns.length-1)e.className='pri';e.onclick=()=>{d.remove();if(b[1])b[1]()};d.children[2].appendChild(e)});
  document.body.appendChild(d);
}
function flash(m,label,fn){
  if(label&&fn){const mm=/^Update (.+) is ready$/.exec(m);tfCard(mm?'Update available':m,mm?'Version '+mm[1]+' is ready to install.':'',[['Later'],[label,fn]]);return}
  toastShow(m,label,fn);
}
window.alert=m=>toastShow(String(m));
/* themes change colours only: no theme sets its own accent, and there is one Home design */
Object.values(PACKS).forEach(p=>{delete p.acc});
function dropPackAccent(){}
if(S.design!=='orbit'){S.design='orbit';saveS()}
applyTheme();
/* small in-app cards instead of the phone's own confirm / prompt popups */
function tfConfirm(msg,o){
  o=o||{};
  return new Promise(res=>{
    const bad=/delete|erase|cannot be undone|replace/i.test(msg);
    tfCard(String(msg),'',[[o.cancel||'Cancel',()=>res(false)],[o.ok||(bad?'Yes, continue':'OK'),()=>res(true)]]);
    const d=document.querySelector('.tfd');if(d){d.children[0].style.fontWeight='600';d.children[0].style.fontSize='calc(15px*var(--fs))';d.children[0].style.whiteSpace='pre-line';if(bad)d.querySelector('button.pri').style.background='#ff3b30'}
  });
}
function tfPrompt(msg,def){
  return new Promise(res=>{
    document.querySelectorAll('.tfd').forEach(x=>x.remove());
    const d=document.createElement('div');d.className='tfd';
    const pin=/PIN/i.test(msg),cp=/^Copy/.test(msg);
    d.innerHTML='<b></b><input class="tfi"><div class="tfb"><button>'+(cp?'Close':'Cancel')+'</button>'+(cp?'':'<button class="pri">OK</button>')+'</div>';
    d.children[0].textContent=msg;const i=d.children[1];i.value=def==null?'':def;
    if(pin){i.type='password';i.inputMode='numeric'}
    const done=v=>{d.remove();res(v)};
    d.querySelector('button').onclick=()=>done(null);
    const ok=d.querySelector('button.pri');if(ok)ok.onclick=()=>done(i.value);
    i.onkeydown=e=>{if(e.key==='Enter'&&ok)done(i.value)};
    document.body.appendChild(d);setTimeout(()=>{i.focus();i.select()},50);
  });
}
{const st=document.createElement('style');st.textContent=`
.tfi{width:100%;box-sizing:border-box;margin-top:10px;padding:10px 12px;border-radius:12px;border:1px solid var(--sep);background:var(--bg);color:var(--txt);font:inherit}
.or{height:auto;min-height:var(--bhh8,640px)}
.or-r{min-height:120px}
body[data-tab=home]{overflow-x:hidden;overflow-y:auto}
`;document.head.appendChild(st)}
