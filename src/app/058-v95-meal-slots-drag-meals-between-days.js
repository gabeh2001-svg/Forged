/* ===== v95: meal slots, drag meals between days, and a Food plan widget built around your next meal ===== */
// Research notes for this block:
// - Plans hold up better when they say when, not just what ("I'll have the burrito bowl this evening"): implementation
//   intentions roughly double follow-through (Gollwitzer and Sheeran 2006). So each planned meal has a slot, in the
//   detail you prefer: Morning, Afternoon and Evening; Meal 1, 2, 3; or exact times.
// - Plans change, so changing one should be cheap: drag a meal to another day, or tap Later to push it back a slot.
//   Flexible plans are kept for longer than rigid ones (Lally et al. 2010 on habit formation: missing one occasion
//   doesn't derail a habit, as long as it's easy to pick back up).
// - The widget leads with the one thing you need next (the next meal and when), with the week as a strip you can drop
//   it onto. One primary item per widget keeps it glanceable (Apple HIG, Widgets).
(function(){const st=document.createElement('style');st.textContent=`
.fpwg2{display:flex;flex-direction:column;width:100%;height:100%;gap:7px}
.fpwg2 .wl{display:flex;justify-content:space-between;width:100%;margin:0}
.fpwg2 .wl em{font-style:normal;font-size:12px;color:rgba(243,241,236,.66);letter-spacing:0;text-transform:none;font-weight:500}
.fpnx{display:flex;align-items:center;gap:10px;padding:7px 8px 7px 12px;border-radius:15px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.08);touch-action:pan-y;user-select:none;-webkit-user-select:none;cursor:grab;min-width:0}
.fpnx .tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}
.fpnx small{font-size:10.5px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--ac)}
.fpnx b{font-size:15.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.fpnx span.m{font-size:12px;color:rgba(243,241,236,.6)}
.fpnx .lt{flex:none;all:unset;cursor:pointer;display:flex;align-items:center;gap:4px;padding:7px 10px;border-radius:11px;background:rgba(255,255,255,.1);font-size:12.5px;font-weight:700;color:#F3F1EC}
.fpnx .lt svg{width:14px;height:14px}
.fpnx.none{cursor:pointer}
.fpw7{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin-top:auto}
.fpw7 span{display:flex;flex-direction:column;align-items:center;gap:3px;padding:4px 0 5px;border-radius:10px;font-size:10.5px;font-weight:800;color:rgba(243,241,236,.55);transition:background .15s,transform .15s}
.fpw7 span i{display:flex;gap:2px;height:5px}.fpw7 span i u{width:5px;height:5px;border-radius:50%;background:var(--ac)}.fpw7 span i u.o{background:none;box-shadow:inset 0 0 0 1.2px rgba(243,241,236,.3)}
.fpw7 span.now{background:rgba(255,255,255,.09);color:#F3F1EC}
.fpw7 span.hot,.fpd.hot{background:color-mix(in srgb,var(--ac) 30%,transparent)!important;transform:scale(1.06)}
.fpwl2{display:flex;flex-direction:column;font-size:13px;overflow:hidden}
.fpwl2 div{display:flex;gap:10px;padding:5px 0;border-top:1px solid rgba(255,255,255,.07)}.fpwl2 b{width:30px;flex:none;font-size:11.5px;color:rgba(243,241,236,.55)}
.fpwl2 span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fpwl2 .no span{color:rgba(243,241,236,.4)}
.fpghost2{position:fixed;z-index:90;pointer-events:none;padding:9px 14px;border-radius:14px;background:#F3F1EC;color:#141412;font-weight:700;font-size:14px;box-shadow:0 14px 30px rgba(0,0,0,.45);transform:translate(-50%,-120%) rotate(-2deg)}
#fs .fpm .pl{touch-action:pan-y;user-select:none;-webkit-user-select:none}
#fs .fpm .pl .sl{display:block;font-size:10px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;opacity:.65;margin-bottom:1px}
#fs .fpm .pl.drag{opacity:.35}
.fpmode{display:flex;flex-direction:column;align-items:flex-start;gap:6px;margin:0 2px 12px;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--dim)}.fpmode .seg button{font-size:13px;padding:7px 12px;letter-spacing:0;text-transform:none}`;document.head.appendChild(st)})();
// slots
const FPSM=()=>S.fpsm||'tod';
const TOD=[['am','Morning',8*60],['pm','Afternoon',13*60],['ev','Evening',19*60]];
function slotOf(e,i){const m=FPSM();let v=e.sl;
 if(m==='tod'){if(!TOD.some(x=>x[0]===v))v=TOD[Math.min(i,2)][0];const T=TOD.find(x=>x[0]===v);return{v,lbl:T[1],min:T[2]}}
 if(m==='num'){v=+v>0&&+v<9?+v:i+1;return{v,lbl:'Meal '+v,min:[0,8,13,19,21,22,22,23,23][v]*60}}
 if(!/^\d\d:\d\d$/.test(v||''))v=['08:00','13:00','19:00','21:00'][Math.min(i,3)];return{v,lbl:hm12f(toMin(v)),min:toMin(v)}}
function fpSort(d){const L=fpOf(d);if(!L.length)return;const k=L.map((e,i)=>({e,s:slotOf(e,i).min,i}));k.sort((a,b)=>a.s-b.s||a.i-b.i);FP().d[d]=k.map(x=>{x.e.sl=slotOf(x.e,x.i).v;return x.e})}
function fpEnsure(){try{Object.keys(FP().d).forEach(d=>{if(fpOf(d).some(x=>x.sl==null))fpSort(d)})}catch(_){}}
function fpNext(){fpEnsure();const t=realToday(),now=new Date(),nm=now.getHours()*60+now.getMinutes();for(let o=0;o<7;o++){const d=addDays(t,o),L=fpOf(d);for(let i=0;i<L.length;i++){const s=slotOf(L[i],i),r=rcById(L[i].r);if(!r)continue;if(o>0||s.min+90>nm)return{d,i,e:L[i],r,s}}}return null}
function fpLater(d,i){fpEnsure();const L=fpOf(d),e=L[i];if(!e)return;const m=FPSM(),s=slotOf(e,i);let nd=d,nv=s.v;
 if(m==='tod'){const k=TOD.findIndex(x=>x[0]===s.v);if(k<2)nv=TOD[k+1][0];else{nd=addDays(d,1);nv='am'}}
 else if(m==='num'){if(s.v<6)nv=s.v+1;else{nd=addDays(d,1);nv=1}}
 else{const t=s.min+30;if(t>22*60){nd=addDays(d,1);nv='08:00'}else nv=`${pad2(Math.floor(t/60))}:${pad2(t%60)}`}
 L.splice(i,1);e.sl=nv;(FP().d[nd]=FP().d[nd]||[]).push(e);fpSort(nd);save();try{fpSync()}catch(_){}
 const nl=slotOf(e,0).lbl;toast(nd===d?`Moved to ${m==='time'?nl:nl.toLowerCase()}.`:`Moved to ${new Date(nd+'T12:00').toLocaleDateString('en-GB',{weekday:'long'})}${m==='time'?' at '+nl:m==='num'?', '+nl:' '+nl.toLowerCase()}.`)}
function fpMove(d,i,nd){if(d===nd)return;const L=fpOf(d),[e]=L.splice(i,1);if(!e)return;(FP().d[nd]=FP().d[nd]||[]).push(e);fpSort(nd);save();try{fpSync()}catch(_){}try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}
 const r=rcById(e.r);toast(`${r?r.n:'Meal'} moved to ${new Date(nd+'T12:00').toLocaleDateString('en-GB',{weekday:'long'})}.`)}
const dayWord=(d)=>{const t=realToday();return d===t?'Today':d===addDays(t,1)?'Tomorrow':new Date(d+'T12:00').toLocaleDateString('en-GB',{weekday:'long'})};
// the widget
{const _wd=wd;wd=function(l){if(!l||l.id!=='food')return _wd.apply(this,arguments);let I;try{I=fpWeekInfo()}catch(_){return _wd.apply(this,arguments)}const N=fpNext(),r=realToday();
 const head=`<div class="wl">${WIS.cal7}<span>Food plan</span>${I.sc&&l.w===2?`<em>Week balance ${I.sc.score}/100</em>`:''}</div>`;
 const mac=N?(()=>{const m=rcPer(N.r),f=(+N.e.sv||1);return`${Math.round(m.k*f)} kcal · ${Math.round(m.p*f)}g protein`})():'';
 const nx=N?`<div class="fpnx" data-fpnx="${N.d}|${N.i}"><div class="tx"><small>${esc(dayWord(N.d))} · ${esc(N.s.lbl)}</small><b>${esc(N.r.n)}</b>${l.w===2&&l.h===2?`<span class="m">${mac}</span>`:''}</div>${l.w===2?`<button class="lt" data-a="fplater" data-i="${N.d}|${N.i}" aria-label="Push back">${ico('<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>')}Later</button>`:''}</div>`
  :`<button class="fpnx none" data-a="fpopen" data-i="plan"><div class="tx"><small>Nothing planned</small><b>${(S.recipes||[]).length?'Plan your week':'Add a recipe'}</b></div></button>`;
 const strip=`<div class="fpw7">${I.days.map(d=>{const n=fpOf(d).length,w=new Date(d+'T12:00').getDay();return`<span class="${d===r?'now':''}" data-fpday="${d}">${'SMTWTFS'[w]}<i>${n?[...Array(Math.min(3,n))].map(()=>'<u></u>').join(''):'<u class="o"></u>'}</i></span>`}).join('')}</div>`;
 if(l.w===1)return`<div class="fpwg2" data-a="fpopen" data-i="plan">${head}${nx}</div>`;
 if(l.h===1)return`<div class="fpwg2">${head}${nx}${strip}</div>`;
 return`<div class="fpwg2">${head}${nx}<div class="fpwl2">${I.days.map(d=>{const L=fpOf(d),w=new Date(d+'T12:00').toLocaleDateString('en-GB',{weekday:'short'});return`<div class="${L.length?'':'no'}"><b>${w}</b><span>${L.length?L.map((e,i)=>{const x=rcById(e.r);return x?esc(x.n):''}).filter(Boolean).join(', '):'Nothing yet'}</span></div>`}).join('')}</div>${strip}</div>`}}
// taps: Later; the empty parts of the widget open the planner
window.addEventListener('click',e=>{const el=e.target.closest('[data-a=fplater],[data-a=fpsm],[data-a=fpsl]');if(el){e.stopImmediatePropagation();e.preventDefault();const a=el.dataset.a;
  if(a==='fplater'){const [d,i]=el.dataset.i.split('|');fpLater(d,+i);if(FS==='food')fsr();else render();return}
  if(a==='fpsm'){S.fpsm=el.dataset.i;Object.keys(FP().d).forEach(d=>{fpOf(d).forEach(x=>delete x.sl);fpSort(d)});save();return fsr()}
  if(a==='fpsl'&&FPE){const L=fpOf(FPE.d),x=L[FPE.k];if(x){x.sl=FPSM()==='num'?+el.dataset.i:el.dataset.i;fpSort(FPE.d);FPE.k=fpOf(FPE.d).indexOf(x);save()}document.querySelectorAll('#sheet [data-a=fpsl]').forEach(b=>b.classList.toggle('on',b===el));if(FS==='food')fsr();return}}
 if(FPDG&&FPDG.done){e.stopImmediatePropagation();e.preventDefault();FPDG=null;return}
 const w=e.target.closest('#app .wd[data-id=food] .fpwg2');if(w&&!e.target.closest('.fpnx:not(.none),[data-a=fplater]')&&!ED){e.stopImmediatePropagation();FPT='plan';FPW=0;fsOpen('food')}
 const n=e.target.closest('#app .wd[data-id=food] .fpnx:not(.none)');if(n&&!ED){e.stopImmediatePropagation();FPT='plan';FPW=0;fsOpen('food')}},true);
// the planner: slot labels on each meal, a choice of how detailed, and slot chips in the meal sheet
{const _p=fpPlanTab;fpPlanTab=function(){Object.keys(FP().d).forEach(d=>{if(fpOf(d).some(x=>x.sl==null))fpSort(d)});let h=_p.apply(this,arguments);
 h=h.replace(/<button class="pl" data-a="fpent" data-i="([^"|]+)\|(\d+)">/g,(m,d,i)=>{const e=fpOf(d)[+i];return e?`${m}<span class="sl">${esc(slotOf(e,+i).lbl)}</span>`:m});
 const md=FPSM(),seg=`<div class="fpmode"><span>Plan meals by</span><div class="seg"><button class="${md==='tod'?'on':''}" data-a="fpsm" data-i="tod">Time of day</button><button class="${md==='num'?'on':''}" data-a="fpsm" data-i="num">Meal 1, 2, 3</button><button class="${md==='time'?'on':''}" data-a="fpsm" data-i="time">Times</button></div></div>`;
 return h.replace('<div class="card"><p class="sm" style="margin:0 0 8px">',seg+'<div class="card"><p class="sm" style="margin:0 0 8px">').replace('Tap a recipe, then a day. Or drag it onto a day.','Tap a recipe, then a day, or drag it onto a day. Hold a planned meal to drag it to another day.')}}
{const _s=sheet;sheet=function(h){const r=_s.apply(this,arguments);try{if(h&&FPE&&$('#sheet [data-a=fpmv]')&&!$('#sheet [data-a=fpsl]')){const x=fpOf(FPE.d)[FPE.k];if(x){const cur=slotOf(x,FPE.k).v,m=FPSM();
  const opts=m==='tod'?TOD.map(t=>[t[0],t[1]]):m==='num'?[1,2,3,4,5].map(n=>[n,'Meal '+n]):['07:00','08:00','10:00','12:00','13:00','15:00','18:00','19:00','20:00'].map(t=>[t,hm12f(toMin(t))]);
  const mv=$('#sheet [data-a=fpmv]').parentElement;mv.insertAdjacentHTML('afterend',`<p class="sm" style="margin:12px 2px 6px">When</p><div class="chips">${opts.map(([v,l])=>`<button class="chip ${String(v)===String(cur)?'on':''}" data-a="fpsl" data-i="${v}">${l}</button>`).join('')}</div>`)}}}catch(_){}return r}}
// drag a planned meal to another day: in the planner, and from the widget onto its week strip
let FPDG=null;
function fpdStart(el,lbl,src,x,y){FPDG={src,on:true,done:false,el};el.classList.add('drag');const g=document.createElement('div');g.className='fpghost2';g.textContent=lbl;document.body.appendChild(g);FPDG.g=g;g.style.left=x+'px';g.style.top=y+'px';try{navigator.vibrate&&navigator.vibrate(12)}catch(_){}}
function fpdTarget(x,y){const t=document.elementFromPoint(x,y);return t&&(t.closest('#fs .fpd[data-fpd]')||t.closest('.fpw7 [data-fpday]'))}
{let P=null;
 window.addEventListener('pointerdown',e=>{if(ED)return;const pl=e.target.closest('#fs .fpm .pl[data-a=fpent]'),nx=e.target.closest('#app .wd[data-id=food] .fpnx[data-fpnx]');const el=pl||nx;if(!el||e.target.closest('[data-a=fplater]'))return;
  const [d,i]=(pl?pl.dataset.i:nx.dataset.fpnx).split('|'),en=fpOf(d)[+i],r=en&&rcById(en.r);if(!r)return;
  P={x:e.clientX,y:e.clientY,t:setTimeout(()=>{if(P){fpdStart(el,r.n,{d,i:+i},P.x,P.y)}},300)}},true);
 window.addEventListener('pointermove',e=>{if(P&&!FPDG&&Math.hypot(e.clientX-P.x,e.clientY-P.y)>8){clearTimeout(P.t);P=null;return}if(P){P.x=e.clientX;P.y=e.clientY}
  if(!FPDG||!FPDG.on)return;FPDG.g.style.left=e.clientX+'px';FPDG.g.style.top=e.clientY+'px';document.querySelectorAll('.hot').forEach(x=>x.classList.remove('hot'));const t=fpdTarget(e.clientX,e.clientY);t&&t.classList.add('hot')},true);
 const end=e=>{if(P){clearTimeout(P.t);P=null}if(!FPDG||!FPDG.on)return;const t=fpdTarget(e.clientX,e.clientY);FPDG.g.remove();FPDG.el.classList.remove('drag');document.querySelectorAll('.hot').forEach(x=>x.classList.remove('hot'));FPDG.on=false;FPDG.done=true;
  const nd=t&&(t.dataset.fpd||t.dataset.fpday);if(nd)fpMove(FPDG.src.d,FPDG.src.i,nd);setTimeout(()=>{FPDG=null},350);if(FS==='food')fsr();else render()};
 window.addEventListener('pointerup',end,true);window.addEventListener('pointercancel',end,true);
 document.addEventListener('touchmove',e=>{if(FPDG&&FPDG.on&&e.cancelable)e.preventDefault()},{passive:false,capture:true})}
