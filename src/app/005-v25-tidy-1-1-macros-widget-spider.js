/* ===== v25: tidy 1:1 Macros widget, Spider-Man preset ===== */
{hk('macroW',function(next,l){if(l.w!==1)return next.apply(this,[...arguments].slice(1));const m=S.macros[today()]||{},rs=ragState();
 const it=SZ.map((k,i)=>{const v=+m[k]||0,g=+S.setup[k]||0,p=g?Math.min(1,v/g):0,col=v?(rs[i]>=0?C3[cls(rs[i])]:'#fff'):'rgba(255,255,255,.25)';
  return`<div class="mr" title="${LBL[k][0]}: ${Math.round(v)} of ${g}${k==='k'?' kcal':'g'}">${ring(p,col,`<text x="25" y="25.5" text-anchor="middle" font-size="11.5" font-weight="700" fill="#fff" font-family="system-ui">${Math.round(p*100)}%</text><text x="25" y="35" text-anchor="middle" font-size="7.5" font-weight="600" fill="rgba(255,255,255,.7)" font-family="system-ui">${['Cal','Prot','Fat','Carb'][i]}</text>`)}</div>`}).join('');
 return`<h2 style="margin:0 0 3px;font-size:16px;line-height:1.2">Macros</h2><div class="mg two">${it}</div>`});}
(function(){const st=document.createElement('style');st.textContent=`
.mg.two{height:auto;align-content:center;grid-template-columns:1fr 1fr;gap:5px 6px;margin-top:0}
.mg.two .mr .ring2{width:42px;height:42px}
.wd:has(.mg.two),.card:has(>.mg.two){overflow:hidden!important}
.pset+.btn.big{width:100%}`;document.head.appendChild(st)})();
{const r=RELEASES.find(x=>x.v==='2026.10.26');r&&r.items.push({i:'<circle cx="12" cy="12" r="8"/><path d="M12 4v16M4 12h16"/>',h:'New colours: Spider-Man',p:'Red and blue lights at full brightness. Find it in Settings, then Customise look.'})}
// Spider-Man: red and blue lights at full strength
document.addEventListener('click',e=>{const el=e.target.closest('[data-a=pre],[data-a=lx2pre]');if(!el)return;const pr=PRE[+el.dataset.i];if(!pr||pr[0]!=='Spider-Man')return;
 setTimeout(()=>{S.gi=100;S.lxl='corners';S.lxs='bold';lx2Lights();S.lights.forEach(l=>l.a=100);save();applyBg();if($('#lx2'))lx2r()},0)},true);

