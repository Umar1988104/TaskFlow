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
