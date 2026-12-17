/* ===== v127: meal prep you can drag and tap, a Meal prep widget and page, and recipes made the night before ===== */
// Research notes for this block:
// - Direct manipulation: the Prep tag moves the same way a workout does, by dragging it to another day (Shneiderman
//   1983, from memory; consistency, Nielsen heuristic 4).
// - A tap on a day still opens that day, as it always has: changing what a tap does on some days and not others breaks
//   the "same action, same result" rule (Nielsen heuristic 4). The day you've opened shows a "+ Prep" slot if it has no
//   workout, so adding a prep day is still two quick taps and never clashes with dragging a workout. Targets are at
//   least 44 pt (Apple HIG, from memory).
// - Glance, then detail: the calendar tag is the glance, the widget is the summary, its page holds the settings
//   (progressive disclosure, NN/g; Apple HIG "Widgets": glanceable and relevant to the moment, from memory).
// - Not every recipe suits a big batch: some are best made the night before (overnight oats) or fresh, so each recipe
//   can say how it's made, and those leave the batch list and show up as an evening job instead.
// - Food safety (Food Standards Agency, "Leftovers", checked this session): eat leftovers within 48 hours or freeze them;
//   defrost in the fridge and use within 24 hours of defrosting. So the evening job also says which frozen portions to
//   move to the fridge for tomorrow. A single big prep day works, but most of the week then comes from the freezer.
(function(){const st=document.createElement('style');st.textContent=`
.cal .cday .mpc.lift{z-index:9;scale:1.12;box-shadow:0 8px 20px rgba(0,0,0,.5);pointer-events:none}
.cal .cday .mpc::before{content:"";position:absolute;inset:-8px -3px}
.cal .cday .mpadd{display:block;position:relative;margin:4px auto 0;width:calc(100% - 6px);box-sizing:border-box;padding:3px 1px;border-radius:7px;font:inherit;font-size:9.5px;font-weight:800;letter-spacing:.04em;line-height:1.1;text-transform:uppercase;text-align:center;color:#3f8a5c;background:transparent;border:1.5px dashed rgba(63,138,92,.6);cursor:pointer}
.cal .cday .mpadd::before{content:"";position:absolute;inset:-10px -3px}
.cal .cday:not(.now) .mpadd{color:#7FD6A0;border-color:rgba(127,214,160,.5)}
.mpw{display:flex;flex-direction:column;height:100%;gap:4px;text-align:left;overflow:hidden}
.mpw .big{font-size:19px;font-weight:800;letter-spacing:-.01em;line-height:1.15;margin-top:auto}
.mpw .sub{font-size:13px;color:var(--dim);line-height:1.35}
.mpw .wi{display:grid;grid-template-columns:22px 1fr;gap:8px;align-items:center;padding:2px 0}
.mpw .wi .ck{width:20px;height:20px;border-radius:50%;border:2px solid rgba(255,255,255,.35);background:transparent;padding:0;display:grid;place-items:center;color:#14122b}
.mpw .wi .ck svg{width:12px;height:12px;opacity:0}.mpw .wi.dn .ck{background:#7FD6A0;border-color:#7FD6A0}.mpw .wi.dn .ck svg{opacity:1}.mpw .wi.dn span{text-decoration:line-through;opacity:.5}
.mpw .wi span{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.mpw .ai{font-size:10px;letter-spacing:.06em;text-transform:uppercase;color:#7FD6A0;margin-top:4px;font-weight:700}
.mpw2 .wi~.wi~.wi{display:none}.mpw2 .sub{margin-top:2px}.mpw4 .ls{margin-top:8px;display:flex;flex-direction:column;gap:2px}.mpw4 .ls .wi~.wi~.wi~.wi{display:none}.mpw4 .tnb{margin-top:auto}.mpw4 .tnb .wi~.wi~.wi{display:none}.mpw .wi .dot{width:6px;height:6px;border-radius:50%;background:#7FD6A0;justify-self:center}.mpw4 .big{margin-top:6px!important}
.mpp h3{font-size:13px;letter-spacing:.06em;text-transform:uppercase;color:var(--dim);margin:14px 2px 8px}
.mpp .card{margin-bottom:12px}
.mpp .rcm{display:flex;flex-direction:column;align-items:stretch;gap:8px;padding:12px 0;border-top:1px solid rgba(255,255,255,.08)}.mpp .rcm:first-of-type{border-top:0}
.mpp .rcm b{font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.mpp .seg3{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;background:rgba(255,255,255,.06);border-radius:12px;padding:3px}
.mpp .seg3 button{border:0;background:none;color:var(--dim);font:inherit;font-size:12.5px;font-weight:700;padding:7px 9px;border-radius:9px;min-height:32px}
.mpp .seg3 button.on{background:#F3F1EC;color:#141412}
.mpp .chips7{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}.mpp .chips7 .chip{margin:0;padding:10px 0;justify-content:center;text-align:center}
.mpp .tn{display:grid;grid-template-columns:26px 1fr;gap:10px;align-items:start;padding:9px 0}
.mpp .tn .ck{width:24px;height:24px;border-radius:50%;border:2px solid rgba(255,255,255,.35);background:transparent;padding:0;display:grid;place-items:center;color:#14122b}
.mpp .tn .ck svg{width:13px;height:13px;opacity:0}.mpp .tn.dn .ck{background:#7FD6A0;border-color:#7FD6A0}.mpp .tn.dn .ck svg{opacity:1}.mpp .tn.dn b{text-decoration:line-through;opacity:.55}
.mpp .tn small{display:block;color:var(--dim);font-size:13px;margin-top:2px}
.mpp .mprep{margin-bottom:12px}`;document.head.appendChild(st)})();

/* ---------- 1. how each recipe is made: batch (default), the night before, or fresh ---------- */
const PM={b:'Batch',n:'Night before',f:'Fresh'};
const pmOf=r=>r&&PM[r.pm]?r.pm:'b';
function prepPrev(d){for(let k=0;k<=6;k++){const x=addDays(d,-k);if(isPrep(x))return x}return null}
// tonight: night-before recipes planned for tomorrow, and frozen portions to move to the fridge for tomorrow
function tonight(d){const tm=addDays(d,1),make=[],seen=new Set();fpOf(tm).forEach(e=>{const r=rcById(e.r);if(r&&pmOf(r)==='n'&&!seen.has(e.r)){seen.add(e.r);make.push(r)}});
 const P0=prepPrev(d),thaw=[];if(P0){try{prepList(P0).L.forEach(o=>{if(o.fz.includes(tm))thaw.push(o.r)})}catch(_){}}return{tm,make,thaw}}
const MPNT=d=>{const p=MP();p.nt=p.nt||{};return p.nt[d]=p.nt[d]||[]};
const tnIds=T=>[...T.make.map(r=>'m'+rcId(r)),...T.thaw.map(r=>'t'+rcId(r))];

/* ---------- 2. the calendar: drag the Prep tag, and "+ Prep" on the day you've opened ---------- */
{const _c=cal2;cal2=function(){let h=_c.apply(this,arguments);try{const t=today(),r=realToday();
  h=h.replace(/(<div class="cday [^"]*" data-date="(\d{4}-\d\d-\d\d)"[\s\S]*?)(<span class="dts">)/g,(m,a,d,b)=>{let x=a.replace('<div class="mpc" aria-label="Meal prep day">',`<div class="mpc" data-mp="${d}" aria-label="Meal prep day. Drag to move it.">`);
   if(d===t&&d>=r&&!/class="chipw/.test(a)&&!/class="mpc/.test(a))x+=`<button class="mpadd" data-a="mpadd" data-i="${d}" aria-label="Make this a meal prep day">+ Prep</button>`;return x+b})}catch(_){}return h}}
function mpMove(a,b){const p=MP();if(a===b)return;if(isPrep(b)){toast(`${longDay(b)} is already a prep day.`);return}
 if(p.add[a])delete p.add[a];else p.skip[a]=1;if(p.skip[b])delete p.skip[b];else if(!p.w.includes(wdOf(b)))p.add[b]=1;
 if(p.done[a]){p.done[b]=p.done[a];delete p.done[a]}save();toast(`Meal prep moved to ${longDay(b)}.`)}
document.addEventListener('pointerdown',e=>{const c=e.target.closest('#app .cal .mpc[data-mp]');if(!c||ED||e.button>0)return;const from=c.dataset.mp,x=e.clientX,y=e.clientY;let on=false;
 const dayAt=ev=>document.elementFromPoint(ev.clientX,ev.clientY)?.closest('#app .cal .cday');
 const m=ev=>{const dx=ev.clientX-x,dy=ev.clientY-y;if(!on&&Math.hypot(dx,dy)>6){on=true;c.classList.add('lift');try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}}if(on){ev.preventDefault();c.style.translate=`${dx}px ${dy}px`;document.querySelectorAll('.cday').forEach(el=>el.classList.remove('cdrop'));const t=dayAt(ev);t&&t.classList.add('cdrop')}};
 const u=ev=>{document.removeEventListener('pointermove',m);document.removeEventListener('pointerup',u);document.removeEventListener('pointercancel',u);if(!on)return;swd=Date.now();const t=dayAt(ev);document.querySelectorAll('.cday').forEach(el=>el.classList.remove('cdrop'));
  if(t&&t.dataset.date&&t.dataset.date!==from){if(t.dataset.date<realToday())toast('Pick today or a day ahead.');else mpMove(from,t.dataset.date)}render()};
 document.addEventListener('pointermove',m);document.addEventListener('pointerup',u);document.addEventListener('pointercancel',u)},true);
window.addEventListener('click',e=>{const el=e.target.closest('[data-a=mpadd]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();const d=el.dataset.i,p=MP();
 delete p.skip[d];if(!p.w.includes(wdOf(d)))p.add[d]=1;save();try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}
 toast(`${longDay(d)} is a meal prep day. Drag the tag to move it.`);render()},true);
// tapping the Prep tag on the day you've opened shows its options; on other days it opens that day, like any tap
window.addEventListener('click',e=>{const el=e.target.closest('#app .cal .cday.now .mpc');if(!el||ED)return;e.stopImmediatePropagation();e.preventDefault();mpSheet(el.dataset.mp)},true);

/* ---------- 3. the Meal prep widget ---------- */
NM.prep='Meal prep';
WIS.pot='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11h16v3a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6z"/><path d="M2 11h20M9 7c0-1.5 1-2 1-3M14 7c0-1.5 1-2 1-3"/></svg>';
WDESC.prep=['Meal prep','Your next prep day, what to cook, and anything to do tonight.','pot','Food'];
const nextPrepFrom=d=>isPrep(d)?d:prepNext(d);
const whenLbl=d=>{const t=today();return d===t?(t===realToday()?'Today':'This day'):d===addDays(t,1)?'Tomorrow':new Date(d+'T12:00').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'})};
{const _wd=wd;wd=function(l){if(!l||l.id!=='prep')return _wd.apply(this,arguments);const t=today(),p=MP(),np=nextPrepFrom(t),T=tonight(t),tn=MPNT(t),ids=tnIds(T);
 if(!np&&!ids.length)return`<div class="mpw">${wlab('pot','Meal prep')}<div class="big">No prep day yet</div><span class="sub">Tap to pick one, or tap a free day on the calendar.</span></div>`;
 const P=np?prepList(np):null,dn=np?(p.done[np]||[]):[],left=P?P.L.filter(o=>!dn.includes(rcId(o.r))):[],isT=np===t;
 const jobs=[...T.make.map(r=>[`m${rcId(r)}`,`Make ${r.n}`]),...T.thaw.map(r=>[`t${rcId(r)}`,`Defrost ${r.n}`])],tnLeft=ids.filter(k=>!tn.includes(k)).length;
 const jobRow=([k,n])=>`<div class="wi ${tn.includes(k)?'dn':''}"><button class="ck" data-a="mptn" data-i="${t}|${k}" aria-label="Tick ${esc(n)}">${TK}</button><span>${esc(n)}</span></div>`;
 const big=np?(isT?(left.length?`${left.length} to cook`:'All cooked'):whenLbl(np)):'Tonight';
 const sub=P?(P.L.length?`${isT?'':P.L.length+' recipe'+(P.L.length===1?'':'s')+' · '}${P.portions} portions for ${shortDay(P.days[0])} to ${shortDay(P.end)}`:'Nothing to batch cook yet'):'';
 if(l.w===1&&l.h===1){if(!isT&&tnLeft)return`<div class="mpw">${wlab('pot','Tonight')}<div class="big">${tnLeft} job${tnLeft===1?'':'s'}</div><span class="sub">${esc(jobs.filter(j=>!tn.includes(j[0])).map(j=>j[1]).slice(0,2).join(', '))}</span></div>`;
  return`<div class="mpw">${wlab('pot',isT?'Prep today':'Meal prep')}<div class="big">${big}</div><span class="sub">${sub}</span></div>`}
 if(l.h===1){const rows=isT&&P?P.L.map(o=>{const id=rcId(o.r);return`<div class="wi ${dn.includes(id)?'dn':''}"><button class="ck" data-a="mpck" data-i="${np}|${id}" aria-label="Tick ${esc(o.r.n)}">${TK}</button><span>${esc(o.r.n)}</span></div>`}).join(''):jobs.map(jobRow).join('');
  return`<div class="mpw mpw2">${wlab('pot',isT?'Prep today':np?'Prep · '+whenLbl(np):'Tonight')}${!isT&&np?`<span class="sub">${sub}</span>`:''}${rows?`${!isT&&jobs.length?'<div class="ai">Tonight</div>':''}${rows}`:`<span class="sub">${isT?sub:'Nothing to do tonight.'}</span>`}</div>`}
 const cook=P&&P.L.length?P.L.map(o=>{const id=rcId(o.r);return isT?`<div class="wi ${dn.includes(id)?'dn':''}"><button class="ck" data-a="mpck" data-i="${np}|${id}" aria-label="Tick ${esc(o.r.n)}">${TK}</button><span>${esc(o.r.n)} · ${o.n} portions</span></div>`:`<div class="wi"><i class="dot"></i><span>${esc(o.r.n)} · ${o.n} portions</span></div>`}).join(''):'';
 return`<div class="mpw mpw4">${wlab('pot','Meal prep')}<div class="big" style="margin-top:6px">${big}</div><span class="sub">${sub}</span><div class="ls">${cook}</div>${jobs.length?`<div class="tnb"><div class="ai">Tonight</div>${jobs.map(jobRow).join('')}</div>`:''}</div>`}}
window.addEventListener('click',e=>{const el=e.target.closest('[data-a=mptn]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();const [d,k]=el.dataset.i.split('|'),L=MPNT(d),i=L.indexOf(k);i>=0?L.splice(i,1):L.push(k);save();try{navigator.vibrate&&navigator.vibrate(6)}catch(_){}FS==='prep'?(fsr(),render()):render()},true);

/* ---------- 4. the Meal prep page (from the widget or the Diet page) ---------- */
function prepV(){const t=today(),p=MP(),np=nextPrepFrom(t),T=tonight(t),tn=MPNT(t),sd=shopDay(),R=S.recipes||[];
 const tnRows=[...T.make.map(r=>[`m${rcId(r)}`,`Make ${r.n}`,'For tomorrow']),...T.thaw.map(r=>[`t${rcId(r)}`,`Move ${r.n} to the fridge`,'From the freezer, for tomorrow'])].map(([k,n,s])=>`<div class="tn ${tn.includes(k)?'dn':''}"><button class="ck" data-a="mptn" data-i="${t}|${k}" aria-label="Tick ${esc(n)}">${TK}</button><div><b>${esc(n)}</b><small>${s}</small></div></div>`).join('');
 const used=new Set();Object.keys(FP().d).filter(d=>d>=addDays(realToday(),-7)).forEach(d=>fpOf(d).forEach(e=>used.add(e.r)));
 const recs=[...R].sort((a,b)=>(used.has(rcId(b))?1:0)-(used.has(rcId(a))?1:0));
 return`<h1>Meal prep</h1><div class="mpp">
 ${np?prepCard(np):`<div class="card"><h2>No prep day yet</h2><p class="sm" style="margin:0">Pick a day below, or tap a free day on the Home calendar and then “+ Prep”.</p></div>`}
 ${tnRows?`<div class="card"><h2>Tonight</h2>${tnRows}</div>`:''}
 <h3>Prep days</h3><div class="card"><p class="sm" style="margin:0 0 8px">Every week</p><div class="chips7">${[1,2,3,4,5,6,0].map(n=>`<button class="chip ${p.w.includes(n)?'on':''}" data-a="mpwd" data-i="${n}" aria-pressed="${p.w.includes(n)}" aria-label="${WK7[n]}">${WK7[n].slice(0,2)}</button>`).join('')}</div>
 <p class="sm" style="margin:10px 2px 0">For a one-off, tap a free day on the Home calendar, then “+ Prep”. Drag the Prep tag to move it.${sd!=null?` Your shop day is ${WK7[sd]}.`:''}</p></div>
 ${recs.length?`<h3>How each recipe is made</h3><div class="card"><p class="sm" style="margin:0 0 4px">Batch recipes are cooked on prep day. Night-before ones show up in Tonight, and fresh ones are left off.</p>${recs.map(r=>`<div class="rcm"><b>${esc(r.n)}</b><div class="seg3" role="radiogroup" aria-label="${esc(r.n)}">${Object.entries(PM).map(([k,v])=>`<button class="${pmOf(r)===k?'on':''}" data-a="mppm" data-i="${rcId(r)}|${k}" role="radio" aria-checked="${pmOf(r)===k}">${v}</button>`).join('')}</div></div>`).join('')}</div>`:''}
 <h3>Keeping it safe</h3><div class="card"><p class="sm" style="margin:0">Cool cooked food and get it in the fridge within 2 hours. Eat it within 2 days, or freeze it. Defrost in the fridge overnight and eat within 24 hours. Cooked rice: fridge for 1 day at most. Guidance from the Food Standards Agency and the NHS.</p></div></div>`}
FSX.prep=prepV;
window.addEventListener('click',e=>{const el=e.target.closest('[data-a=mppm],[data-a=mpopen]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();
 if(el.dataset.a==='mpopen'){sheet(null);return fsOpen('prep')}
 const [id,k]=el.dataset.i.split('|'),r=rcById(id);if(!r)return;if(k==='b')delete r.pm;else r.pm=k;save();try{navigator.vibrate&&navigator.vibrate(6)}catch(_){}fsr();render()},true);
// the cook list when everything planned is made another way
{const _p=prepCard;prepCard=function(d){try{const P=prepList(d);if(!P.L.length&&(P.other||[]).length){const t=realToday(),lead=d===t?'Meal prep today':d===addDays(t,1)?'Meal prep tomorrow':'Meal prep · '+longDay(d);
  return`<div class="card mprep"><div class="mph"><div><small>${lead}</small><h2>Nothing to batch cook</h2></div></div><p class="mptip" style="margin-top:8px">Everything planned until your next prep day is made the night before or fresh: ${P.other.map(o=>esc(o.r.n)).join(', ')}. Add batch recipes in your food plan.</p><div class="mpq"><button class="btn on" data-a="fpopen" data-i="plan">Food plan</button></div></div>`}}catch(_){}return _p.apply(this,arguments)}}

/* ---------- 5. the Diet page: a line and a way in ---------- */
function mpDietCard(){const t=today(),np=nextPrepFrom(t),T=tonight(t),n=tnIds(T).filter(k=>!MPNT(t).includes(k)).length,P=np?prepList(np):null;
 const line=np?`${np===t?'Prep today':'Next prep '+whenLbl(np).replace(/^T/,'t')}${P&&P.L.length?` · ${P.L.length} recipe${P.L.length===1?'':'s'}, ${P.portions} portions`:''}${n?` · ${n} job${n===1?'':'s'} tonight`:''}.`:'Pick a day to batch cook, and Swell lists what to make from your food plan.';
 return`<div class="card fpc mpdc"><h2>Meal prep</h2><p class="sm" style="margin:0">${line}</p><div class="fpq"><button class="btn ${np===t?'on':''}" data-a="mpopen">${np?'Open meal prep':'Set a prep day'}</button></div></div>`}
{const _d=diet;diet=function(){const h=_d.apply(this,arguments);try{const T=document.createElement('template');T.innerHTML=h;const c=T.content.querySelector('.card.fpc');if(!c)return h;c.insertAdjacentHTML('afterend',mpDietCard());return T.innerHTML}catch(_){return h}}}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(tab==='diet'){const m=$('#app>.mpdc'),f=$('#app>.fpc:not(.mpdc)');if(m&&f&&f.nextElementSibling!==m)f.after(m)}}catch(_){}return r}}

/* ---------- 6. what's new ---------- */
{const R=RELEASES.find(r=>r.v===APP_VER);if(R){const it=R.items.find(x=>x.h==='Meal prep days');if(it)it.p='Tap a free day on the calendar, then “+ Prep”, or drag a Prep tag to move it. The Meal prep widget shows what to cook and anything to do tonight, like overnight oats or defrosting.';
 const tr=(R.tour||[]).find(x=>x.h==='Meal prep days');if(tr)tr.p='Tap a free day, then “+ Prep” to make it a meal prep day. Drag the Prep tag to move it.'}}
// the Claude preview: oats are made the night before, and the widget is on Home
setTimeout(()=>{try{if(PREVIEW&&!S.prevMP2&&rcById('rdemo2')){S.prevMP2=1;const o=rcById('rdemo2');if(o)o.pm='n';if(!S.lay.some(l=>l.id==='prep'))S.lay.splice(1,0,{id:'prep',w:2,h:2});save();render()}}catch(_){}},0);

