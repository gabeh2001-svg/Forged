/* ===== v34: refinement pass: consistent spacing, concentric corners, comfortable tap targets, tidier edit mode ===== */
(function(){const st=document.createElement('style');st.textContent=`
/* rhythm: one gap size between blocks (14px), tighter gaps inside them */
.grid{gap:14px}.card{margin-bottom:14px}
h2{margin:0 0 10px;line-height:1.25}
.sm{line-height:1.45}
/* concentric corners: an inner shape's radius = outer radius - the padding between them */
.card .sr,.card .sr .in{border-radius:14px}
.card input,.card select,.card textarea,.mwc input,.mwc select,.mwc textarea{border-radius:12px}
.prev{border-radius:12px}
.wd .sr,.wd .sr .in{border-radius:14px}
#sheet .mwc .sr,#sheet .mwc .sr .in{border-radius:14px}
.pc{border-radius:18px}.pc i{border-radius:10px}
.rpr{border-radius:14px}.rpr i{border-radius:10px}
/* comfortable tap targets (44pt minimum) */
.btn{min-height:44px}.chip{min-height:40px;padding:9px 16px;display:inline-flex;align-items:center}
.glink{padding:6px 0;display:inline-block}
.hd{width:36px;height:36px;right:6px;bottom:6px}
/* pressing: big things move less than small things */
.btn.big:active,.card[data-a]:active{transform:scale(.98)}.wd:active{transform:scale(.97)}.chip:active{transform:scale(.95)}
/* numbers that change sit still while they count */
.ring2 text,.est4 b,.pbl span:last-child,#wr .big,.stat b{font-variant-numeric:tabular-nums}
/* edit mode: badges sit on the corner instead of over the titles; resize handle points into free space */
.edit .wd{overflow:visible}
.mn{left:-8px!important;top:-8px!important;width:30px!important;height:30px!important;z-index:4;box-shadow:0 4px 12px rgba(0,0,0,.45)}
.edit .wd.rcol .hd{right:auto;left:6px}
/* Done floats above the bottom bar instead of covering the calendar */
#app button[data-a=edone]{top:auto!important;right:auto!important;left:50%!important;bottom:calc(92px + env(safe-area-inset-bottom,0px))!important;transform:translateX(-50%);padding:12px 32px;min-width:140px;box-shadow:0 10px 30px rgba(0,0,0,.45);z-index:30!important}
#app button[data-a=edone]:active{transform:translateX(-50%) scale(.96)}
/* Macros 1:1: rings centred in the space under the title */
.wd:has(.mg.two)>.c{display:flex;flex-direction:column;height:100%}.wd .mg.two{flex:1;height:auto!important;align-content:center!important;gap:6px 6px!important;margin-top:4px!important}.wd .mg.two .mr .ring2{width:38px!important;height:38px!important}`;document.head.appendChild(st)})();
/* mark widgets in the right-hand column so resizing works by pulling left */
{const _r=render;render=function(){_r.apply(this,arguments);try{const g=document.querySelector('#app .grid.edit');if(!g)return;const gr=g.getBoundingClientRect(),mid=gr.left+gr.width/2;g.querySelectorAll('.wd').forEach(w=>{const r=w.getBoundingClientRect();w.classList.toggle('rcol',r.width<gr.width*.75&&r.left>mid-4)})}catch(_){}}}
RELEASES.find(r=>r.v==='2026.10.27').items.push({i:'<rect x="3" y="3" width="8" height="8" rx="2"/><rect x="13" y="3" width="8" height="8" rx="2"/><rect x="3" y="13" width="18" height="8" rx="2"/>',h:'Easier widget editing',p:'Resize widgets from whichever side has room, remove buttons no longer cover titles, and Done sits at the bottom of the screen.'});
