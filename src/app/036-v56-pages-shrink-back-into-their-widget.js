/* ===== v56: pages shrink back into their widget, and taking things off is one tap ===== */
// Closing: the page itself scales down to the widget's width and slides into it while its outline closes in, so the eye can follow
// where it went (object constancy: Apple HIG on motion, "help people stay oriented"; Material's container transform).
(function(){const st=document.createElement('style');st.textContent=`
.rowm{display:flex;gap:10px;align-items:stretch}.rowm>.btn{flex:1;margin:0}
.rowm>.mbtn{flex:none;width:52px;padding:0;font-size:26px;font-weight:500;line-height:1;display:flex;align-items:center;justify-content:center}
.rowm>.mbtn:disabled{opacity:.35}
.wtop .rowm{width:100%}`;document.head.appendChild(st)})();
function fsMap(o,r){const W=innerWidth,H=innerHeight,s=r.width/W,st=o.scrollTop,tx=r.left,ty=r.top+st*(1-s);
 return`translate(${tx.toFixed(1)}px,${ty.toFixed(1)}px) scale(${s.toFixed(4)})`}
/* this fsOpen/fsClose is now src/views/motion.js (2.0 Phase 7) */
/* this fsOpen/fsClose is now src/views/motion.js (2.0 Phase 7) */

/* ---------- caffeine: remove the last drink with one tap ---------- */
function cafRemove(i){const d=today(),L=cafLog(d);if(!L.length)return;if(i==null){i=0;L.forEach((x,j)=>{if(x.t>=L[i].t)i=j})}const x=L[i];if(!x)return;L.splice(i,1);
 // the milk's food goes with it
 const M=(S.meals||{})[d]||[];let mi=-1;for(let j=M.length-1;j>=0;j--)if(M[j].caf&&M[j].n===x.n&&Math.round(M[j].k)===Math.round(x.k||0)){mi=j;break}const m=mi>=0?M.splice(mi,1)[0]:null;if(m&&d===today())addTot({k:m.k,p:m.p||0,f:m.f||0,c:m.c||0},-1);
 save();render();if(FS==='caf')fsr();
 toastUndo(`${x.n} removed.`,()=>{(S.cafl[d]=S.cafl[d]||[]).splice(i,0,x);if(m){(S.meals[d]=S.meals[d]||[]).splice(mi,0,m);addTot({k:m.k,p:m.p||0,f:m.f||0,c:m.c||0},1)}save();render();if(FS==='caf')setTimeout(fsr,0)})}
/* a page wrapper, now part of src/views/pages.js (2.0 Phase 7) */

/* ---------- water: take some off, or empty it ---------- */
/* a page wrapper, now part of src/views/pages.js (2.0 Phase 7) */
window.addEventListener('click',e=>{const el=e.target.closest('[data-a=cafrm],[data-a=wempty]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();
 if(el.dataset.a==='cafrm')return cafRemove();
 const d=today(),was=+((S.water||{})[d]||0);if(!was)return;S.water[d]=0;save();try{btKick(-1)}catch(_){}render();if(FS==='water')fsr();
 toastUndo(`Water emptied for ${dLbl(d)}.`,()=>{S.water[d]=was;save();try{btKick(1)}catch(_){}render();if(FS==='water')setTimeout(fsr,0)})},true);
