/* ===== v54: one-tap add on the small water and caffeine widgets, and a blue pulse when you add a widget ===== */
(function(){const st=document.createElement('style');st.textContent=`
.wqh{display:flex;align-items:center;justify-content:space-between;gap:6px}
.wqt{font-size:11.5px;font-weight:600;color:var(--dim);opacity:.8;white-space:nowrap}
.wd>.c:has(.wq){overflow:hidden;touch-action:manipulation}
.wd .wq{flex:1;display:flex;align-items:center;justify-content:center;background:none;border:0;padding:4px 0;margin:2px 0;width:100%;color:inherit;-webkit-tap-highlight-color:transparent;transition:transform .2s cubic-bezier(.3,1.2,.5,1);min-height:0}
.wd .wq:active{transform:scale(.9)}
.wd .wq svg{display:block;overflow:visible;filter:drop-shadow(0 6px 12px rgba(0,0,0,.28))}
.wqv{text-align:center;font-variant-numeric:tabular-nums;line-height:1.2;white-space:nowrap;margin-top:4px}
.wqv b{font-size:18px;font-weight:700}.wqv span{font-size:13px;color:var(--dim)}
.wd:has(.wq:active){transform:none!important}
.grid.edit .wq{pointer-events:none}
/* no scroll bars anywhere: the pages are short, and on iPhone the bar could be grabbed by accident */
html,body,*{scrollbar-width:none;-ms-overflow-style:none}
::-webkit-scrollbar,*::-webkit-scrollbar{display:none;width:0;height:0;background:transparent}`;document.head.appendChild(st)})();
{hk('newW',function(next,l){let h=next.apply(this,[...arguments].slice(1));if(l.w!==1||l.h!==1||(l.id!=='water'&&l.id!=='caf'))return h;
 let a,lab;if(l.id==='water'){const b=WAT().btl;a=`data-a="wadd" data-i="${b.ml}"`;lab=`Add your ${esc(b.n.toLowerCase())}`}
 else{const r=CAFP().reg;a=r?'data-a="careg"':'data-a="dago" data-i="coffee"';lab=r?`Add your ${esc(DRK[r.type].n.toLowerCase())}`:'Add a coffee'}
 // small widget: name at the top, the bottle or cup large in the middle (tap it to add), one line of numbers underneath
 let ic,val;if(l.id==='water'){ic=btl('w',40,72);val=`<b>${L1(watOn())}</b> <span>of ${L1(watGoal())} L</span>`}
 else{const tot=cafLog(today()).reduce((x,y)=>x+y.mg,0),lim=cafLim();ic=cupSVG(tot/lim,'w1',70);val=`<b>${tot}</b> <span>of ${lim} mg</span>`}
 return`<div class="wqh">${wlab(l.id==='water'?'drop':'cup',l.id==='water'?'Water':'Caffeine')}</div><button class="wq" ${a} aria-label="${lab}">${ic}</button><div class="wqv">${val}</div>`});}
// tapping the bottle or the cup adds your usual (the bottle sloshes, the cup ripples), and a tip explains it once
window.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('#app .grid:not(.edit) .wq')&&!S.wqUsed){S.wqUsed=1;try{save()}catch(_){}document.querySelectorAll('.ftip').forEach(t=>t.remove())}},true);
TIPS.push({id:'tap-wq',t:'home',q:'.wd .wq',w:3,u:1,ok:()=>!S.wqUsed&&!!document.querySelector('#app .wd .wq'),h:'One tap to add',p:'Tap the bottle to add your usual bottle of water, or the cup to add your regular coffee. Tap anywhere else on the widget to open it.'});
TIPS.sort((a,b)=>(b.w||2)-(a.w||2));
// adding a widget: no water-fill on the chip (the chip moves away, so the fill was left floating); the new widget pulses blue instead
{const t=FXADD.test.bind(FXADD);FXADD.test=s=>s!=='addw'&&t(s)}
window.addEventListener('click',e=>{const el=e.target.closest('[data-a=addw]');if(!el)return;const id=el.dataset.i;
 setTimeout(()=>{const w=$(`#app .grid .wd[data-id="${id}"]`);if(!w)return;try{w.scrollIntoView({block:'nearest',behavior:MRM()?'auto':'smooth'})}catch(_){}
  if(MRM())return;w.animate([{boxShadow:'0 0 0 0 rgba(96,150,255,.85)',borderColor:'rgba(140,180,255,1)'},{boxShadow:'0 0 0 9px rgba(96,150,255,0)',borderColor:'rgba(140,180,255,.6)',offset:.5},{boxShadow:'0 0 0 0 rgba(96,150,255,.6)',borderColor:'rgba(140,180,255,.9)',offset:.5001},{boxShadow:'0 0 0 9px rgba(96,150,255,0)'}],{duration:1500,easing:'ease-out'})},60)},true);
