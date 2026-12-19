/* ===== v27: a one-time hello for Oscar ===== */
{hk('login',function(next,u){const r=next.apply(this,[...arguments].slice(1));if(nrm(u)===nrm('Oscar Smith')&&!S.pookie){S.pookie=1;save();setTimeout(pookie,60)}return r});}
function pookie(){if($('#pk'))return;const o=document.createElement('div');o.id='pk';o.setAttribute('role','status');
 o.style.cssText='position:fixed;inset:0;z-index:210;display:grid;place-items:center;background:#080b13;padding:24px';
 o.innerHTML='<p style="margin:0;font-size:40px;font-weight:700;letter-spacing:-.01em;text-align:center;color:#fff">Hey Pookie 🙈</p>';document.body.appendChild(o);
 const t=o.firstChild;if(!o.animate||matchMedia('(prefers-reduced-motion: reduce)').matches){setTimeout(()=>o.remove(),2200);return}
 t.animate([{opacity:0,transform:'translateY(14px) scale(.96)',filter:'blur(8px)'},{opacity:1,transform:'none',filter:'blur(0)'}],{duration:800,easing:'cubic-bezier(.2,.8,.2,1)',fill:'both'});
 const out=o.animate([{opacity:1},{opacity:0}],{duration:900,delay:2600,easing:'ease',fill:'forwards'});out.onfinish=()=>o.remove();o.addEventListener('click',()=>out.finish())}

