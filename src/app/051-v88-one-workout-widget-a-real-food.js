/* ===== v88: one workout widget, a real Food plan widget, and a new Edit Home ===== */
// Research notes for this block:
// - Duplicated widgets split attention and make the screen harder to scan (Nielsen Norman Group, "Minimize cognitive load":
//   remove redundant elements). Today's workout and Coming up showed the same session, so they're one widget now: today's
//   workout, or what's next on a rest day.
// - Edit Home follows the iOS widget gallery: pick from a visible list with a description and the sizes on offer, rather
//   than remembering what exists (Nielsen's heuristic 6, recognition rather than recall; Apple HIG, Widgets).
// - Size is changed with one labelled button (S, M, L) on each widget instead of a hidden drag handle: a visible, large
//   target is faster and less error-prone to hit (Fitts 1954; Apple HIG minimum 44 pt targets), and the drag still works.
// - The look picker sits in Edit Home too, since look and layout are one decision for most people (card sorting in
//   v73's Settings work put them together under "Look and feel").
(function(){const st=document.createElement('style');st.textContent=`
.edbar{position:sticky;top:calc(env(safe-area-inset-top,0px) + 6px);z-index:30;display:flex;align-items:center;gap:8px;margin:0 0 12px;padding:8px 8px 8px 14px;border-radius:20px;background:rgba(14,14,14,.72);backdrop-filter:blur(20px) saturate(140%);-webkit-backdrop-filter:blur(20px) saturate(140%);border:1px solid rgba(255,255,255,.12);box-shadow:0 14px 30px -14px rgba(0,0,0,.7);color:#F3F1EC}
.edbar b{flex:1;font-size:15px;white-space:nowrap}.edbar .btn{flex:none;margin:0;width:auto;padding:9px 14px;font-size:14px;min-height:0}
.edlk{display:flex;gap:8px;overflow-x:auto;margin:0 0 14px;padding:2px;scrollbar-width:none}.edlk::-webkit-scrollbar{display:none}
.edlk button{flex:none;display:flex;flex-direction:column;align-items:center;gap:5px;background:none;border:0;color:inherit;font:inherit;font-size:11px;padding:0}
.edlk i{display:block;width:44px;height:44px;border-radius:14px;border:2px solid transparent;box-shadow:inset 0 0 0 1px rgba(255,255,255,.14)}
.edlk button.on i{border-color:#fff}
html[data-ground=l] .edlk button{color:#22231E}html[data-ground=l] .edlk button.on i{border-color:#22231E}
.edit .wd .wsz{position:absolute;right:8px;bottom:8px;z-index:6;min-width:44px;height:30px;padding:0 10px;border-radius:15px;border:1px solid rgba(255,255,255,.22);background:rgba(10,10,10,.6);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);color:#fff;font:inherit;font-size:12px;font-weight:700;letter-spacing:.04em}
.edit .wd .hd{opacity:0}
#app:has(.grid.edit)>.chips{display:none}
.wgal{display:flex;flex-direction:column;gap:10px}
.wgal h3{margin:12px 2px 0;font-size:12px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--dim)}
.wgi{display:grid;grid-template-columns:44px 1fr;gap:4px 12px;align-items:start;padding:12px;border-radius:18px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08)}
.wgi .ic{grid-row:span 2;width:44px;height:44px;border-radius:13px;display:grid;place-items:center;background:rgba(255,255,255,.08)}.wgi .ic svg{width:22px;height:22px}
.wgi b{font-size:15px}.wgi p{margin:0;font-size:13px;line-height:1.4;color:var(--dim)}
.wgi .sz{grid-column:2;display:flex;gap:6px;margin-top:6px;flex-wrap:wrap}
.wgi .sz button{border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:inherit;font:inherit;font-size:13px;border-radius:12px;padding:7px 12px}
.wgi .sz button:last-child{margin-left:auto}
.wgi .sz button.add{background:var(--ac,#fff);color:var(--on-ac,#111);border-color:transparent;font-weight:700}
.wgi .sz button.on{background:#fff;color:#111;border-color:#fff}
.wgi.in{opacity:.55}
.fpwg{all:unset;box-sizing:border-box;display:flex;flex-direction:column;width:100%;height:100%;cursor:pointer}
.fpwg .wl{display:flex;justify-content:space-between;width:100%}
.fpwg .wl em{font-style:normal;font-size:12px;color:rgba(243,241,236,.66);letter-spacing:0;text-transform:none;font-weight:500}
.fpwg .bigx{margin-top:auto;font-family:'Archivo',system-ui,sans-serif;font-size:34px;font-weight:900;font-stretch:70%;line-height:1}
.fpwg .bigx small{font-size:16px;font-weight:700;color:rgba(243,241,236,.66)}
.fpwg .sub{font-size:12.5px;color:rgba(243,241,236,.66);margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fpwk7{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin-top:auto}
.fpwk7 span{display:flex;flex-direction:column;align-items:center;gap:5px;font-size:11px;font-weight:700;color:rgba(243,241,236,.6);padding:6px 0;border-radius:10px}
.fpwk7 span i{width:9px;height:9px;border-radius:50%;border:1.5px solid rgba(243,241,236,.35)}
.fpwk7 span.on i{background:var(--ac,#fff);border-color:transparent}
.fpwk7 span.now{background:rgba(255,255,255,.08);color:#F3F1EC}
.fpwl{display:flex;flex-direction:column;margin-top:6px;font-size:13.5px}
.fpwl div{display:flex;gap:10px;padding:6px 0;border-top:1px solid rgba(255,255,255,.08)}.fpwl div b{width:30px;flex:none;font-size:12px;color:rgba(243,241,236,.6)}
.fpwl div span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fpwl div.no span{color:rgba(243,241,236,.45)}
.whero.inw{height:100%!important;margin:0!important;border-radius:inherit}
.wd[data-id=work].hw{padding:0!important}
.whero.sm .whp{padding:12px}.whero.sm .whp .n{font-size:24px}.whero.sm .whp .go{height:40px;padding:0 16px;font-size:14px}
.whero.xs .whp{left:8px;right:8px;bottom:8px;padding:10px}.whero.xs .whp .top{flex-direction:column;align-items:stretch;gap:8px}.whero.xs .whp .n{font-size:22px}.whero.xs .whp .go{height:36px;padding:0 10px;font-size:13px;width:100%}.whero.xs .whp .k{font-size:10px}`;document.head.appendChild(st)})();
// 1. one workout widget
try{delete NM.next}catch(_){}
NM.work='Workout';
function layFix(){try{let ch=false;if(S.lay.some(l=>l.id==='next')){const hasW=S.lay.some(l=>l.id==='work');S.lay=S.lay.map(l=>l.id==='next'?(hasW?null:(ch=true,{...l,id:'work'})):l).filter(Boolean);ch=true}if(ch)save()}catch(_){}}
layFix();
{const _wd=wd;wd=function(l){if(!l||l.id!=='work'||!S.nat||!NAT[S.nat])return _wd.apply(this,arguments);let h='';try{h=wHero()}catch(_){return _wd.apply(this,arguments)}
 const sz=l.w===1?'xs':l.h===1?'sm':'';h=h.replace('<div class="whero ',`<div class="whero inw ${sz} `);
 if(l.w===1)h=h.replace(/<div class="ex">[\s\S]*?<\/div><\/div><\/div>$/,'</div></div>').replace(/<p>[^<]*<\/p>/,'');
 else if(l.h===1)h=h.replace(/<div class="ex">[\s\S]*?<\/div><\/div><\/div>$/,'</div></div>');
 return h}}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(tab==='home')document.querySelectorAll('#app .wd[data-id=work]').forEach(w=>w.classList.toggle('hw',!!w.querySelector('.whero')))}catch(_){}return r}}
// 2. the Food plan widget: your week of meals
NM.food='Food plan';
WIS.cal7=WIS.cal7||'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>';
function fpWeekInfo(){let ws=realToday();try{fpRoll();ws=fpWs(0)}catch(_){}const days=fpDays(ws),r=realToday();
 const names=d=>fpOf(d).map(e=>{const x=rcById(e.r);return x?x.n:null}).filter(Boolean);
 const pl=days.filter(d=>fpOf(d).length).length;let sc=null;try{sc=pl?fpScore(ws):null}catch(_){}
 const td=days.includes(r)?r:days[0];return{ws,days,names,pl,sc,td}}
{const _wd=wd;wd=function(l){if(!l||l.id!=='food')return _wd.apply(this,arguments);const I=fpWeekInfo(),r=realToday(),tn=I.names(r);
 const head=`<div class="wl">${WIS.cal7}<span>Food plan</span>${I.sc&&l.w===2?`<em>Balance ${I.sc.score}</em>`:''}</div>`;
 if(!I.pl){const has=(S.recipes||[]).length;return`<button class="fpwg" data-a="fpopen" data-i="plan">${head}<span class="bigx">${l.w===1?'Plan':'Plan your week'}</span><span class="sub">${has?'Drop recipes into days':'Add a recipe to start'}</span></button>`}
 if(l.w===1)return`<button class="fpwg" data-a="fpopen" data-i="plan">${head}<span class="bigx">${I.pl}<small> / 7</small></span><span class="sub">${tn.length?esc(tn[0]):'days planned'}</span></button>`;
 if(l.h===1)return`<button class="fpwg" data-a="fpopen" data-i="plan">${head}<span class="sub" style="font-size:14px;color:#F3F1EC;margin-top:8px">${tn.length?'Today: '+esc(tn.join(', ')):'Nothing planned today'}</span><div class="fpwk7">${I.days.map(d=>{const w=new Date(d+'T12:00').getDay();return`<span class="${fpOf(d).length?'on':''} ${d===r?'now':''}">${'SMTWTFS'[w]}<i></i></span>`}).join('')}</div></button>`;
 return`<button class="fpwg" data-a="fpopen" data-i="plan">${head}<div class="fpwl">${I.days.map(d=>{const n=I.names(d),w=new Date(d+'T12:00').toLocaleDateString('en-GB',{weekday:'short'});return`<div class="${n.length?'':'no'}"><b>${w}</b><span>${n.length?esc(n.join(', ')):'Nothing yet'}</span></div>`}).join('')}</div></button>`}}
// 3. Edit Home: a bar with Add widget and Done, looks to pick from, and a size button on each widget
const WDESC={water:['Water','Fills up as you drink. Tap + to add a glass.','drop','Today'],caf:['Caffeine','What you’ve had and when to stop for good sleep.','drop2','Today'],macros:['Calories','Calories left, with protein, fat and carbs.','plate','Food'],
 food:['Food plan','Your week of meals at a glance.','cal7','Food'],shop:['Shopping list','Tick things off as you shop, in aisle order.','cart','Food'],micro:['Nutrients','How many vitamins and minerals you’re getting enough of.','leaf','Food'],
 work:['Workout','Today’s session with a Start button, or what’s next on a rest day.','lift','Training'],bring:['Gym bag','What to pack for today’s session.','bag','Training'],goal:['Goal','A goal with a deadline, and how far along you are.','flag','Training'],
 sleep:['Sleep','Last night’s sleep and your bedtime.','moon','Body'],supp:['Supplements','Tick off today’s supplements.','plate','Body'],cyc:['Cycle','Where you are in your cycle and what’s next.','moon','Body']};
const WSZ=[{w:1,h:1,t:'S'},{w:2,h:1,t:'M'},{w:2,h:2,t:'L'}];
const wszOf=l=>l.w===1?'S':l.h===1?'M':'L';
function wAvail(){return Object.keys(NM).filter(k=>WDESC[k]||NM[k]).filter(k=>k!=='cyc'||(typeof cycOn==='function'&&cycOn()))}
let WGS={};
function wGallery(){const on=new Set(S.lay.map(l=>l.id)),groups={};wAvail().filter(k=>!on.has(k)).forEach(k=>{const d=WDESC[k]||[NM[k],'','',' Other'];(groups[d[3]]=groups[d[3]]||[]).push(k)});const onl=wAvail().filter(k=>on.has(k)).map(k=>(WDESC[k]||[NM[k]])[0]);
 const ord=['Today','Food','Training','Body',' Other'];
 sheet(`<h2>Add a widget</h2><p class="sm" style="margin:-2px 0 4px">Pick a size, then add it. You can move and resize it after.</p><div class="wgal">${ord.filter(g=>groups[g]).map(g=>`<h3>${g.trim()}</h3>${groups[g].map(k=>{const d=WDESC[k]||[NM[k],''],s=WGS[k]||'M',inn=on.has(k);
  return`<div class="wgi ${inn?'in':''}"><span class="ic">${WIS[d[2]]||''}</span><b>${esc(d[0])}</b><p>${esc(d[1])}${inn?' Already on Home.':''}</p>${inn?'':`<div class="sz">${WSZ.map(z=>`<button class="${s===z.t?'on':''}" data-a="wgsz" data-i="${k}|${z.t}" aria-label="${{S:'Small',M:'Wide',L:'Large'}[z.t]}">${z.t}</button>`).join('')}<button class="add" data-a="wgadd" data-i="${k}">Add</button></div>`}</div>`}).join('')}`).join('')}${ord.some(g=>groups[g])?'':'<p class="sm">Everything’s already on Home.</p>'}${onl.length?`<h3>On Home</h3><p class="sm" style="margin:0 2px">${esc(andL(onl))}. Tap − on a widget to take it off.</p>`:''}</div><button class="btn big" data-a="shx" style="margin-top:12px">Done</button>`)}
function edBar(){const lk=`<div class="edlk">${[['','Classic','#2a1560','#7c3aed']].concat(Object.entries(NAT).map(([k,L])=>[k,L.n,L.tone,L.p])).map(([k,n,a,b])=>`<button class="${(S.nat||'')===k?'on':''}" data-a="edlook" data-i="${k}"><i style="background:linear-gradient(135deg,${a} 55%,${b} 55%)"></i>${esc(n)}</button>`).join('')}</div>`;
 return`<div class="edbar"><b>Edit Home</b><button class="btn on" data-a="wgal">+ Add widget</button></div>${lk}`}
{const _r=render;render=function(){layFix();const r=_r.apply(this,arguments);try{if(ED&&tab==='home'&&!$('#app .edbar'))$('#app').insertAdjacentHTML('afterbegin',edBar())}catch(_){}try{if(ED&&tab==='home')document.querySelectorAll('#app .wd').forEach(w=>{if(w.querySelector('.wsz'))return;const L=S.lay.find(l=>l.id===w.dataset.id);if(!L)return;w.insertAdjacentHTML('beforeend',`<button class="wsz" data-a="wszc" data-i="${L.id}" aria-label="Change size">${wszOf(L)}</button>`)})}catch(_){}return r}}
function edAct(el){const a=el.dataset.a;
 if(a==='wgal')return wGallery();
 if(a==='wgsz'){const [k,t]=el.dataset.i.split('|');WGS[k]=t;return wGallery()}
 if(a==='wgadd'){const k=el.dataset.i,z=WSZ.find(x=>x.t===(WGS[k]||'M'));if(!S.lay.some(l=>l.id===k))S.lay.push({id:k,w:z.w,h:z.h});save();render();toast(`${(WDESC[k]||[NM[k]])[0]} added.`);return wGallery()}
 if(a==='wszc'){const L=S.lay.find(l=>l.id===el.dataset.i);if(!L)return;const i=WSZ.findIndex(z=>z.t===wszOf(L)),z=WSZ[(i+1)%3];L.w=z.w;L.h=z.h;save();render();try{navigator.vibrate&&navigator.vibrate(6)}catch(_){}return}
 if(a==='edlook'){natSet(el.dataset.i||null);return}}
// Edit Home's own buttons act on pointer up, because edit mode treats taps on Home as drags
{let P=null;const Q='[data-a=wgal],[data-a=wgsz],[data-a=wgadd],[data-a=wszc],[data-a=edlook]';
 window.addEventListener('pointerdown',e=>{const el=e.target.closest(Q);if(!el)return;P={el,x:e.clientX,y:e.clientY};e.stopImmediatePropagation()},true);
 window.addEventListener('pointerup',e=>{const p=P;P=null;if(!p)return;const el=e.target.closest(Q);if(el!==p.el||Math.hypot(e.clientX-p.x,e.clientY-p.y)>10)return;e.stopImmediatePropagation();edAct(el);EDQ=Date.now()},true);
 window.addEventListener('click',e=>{const el=e.target.closest(Q);if(!el)return;e.stopImmediatePropagation();e.preventDefault();if(Date.now()-EDQ>600)edAct(el)},true)}
let EDQ=0;
{const R=RELEASES.find(r=>r.v===APP_VER);if(R)R.items.push({i:'<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="16" height="7" rx="2"/>',h:'A new Edit Home',p:'Hold Home to edit it. Add widgets from a gallery, change sizes with the S, M and L button, and pick your look in the same place. There’s a Food plan widget for your week of meals, and Workout now covers today and what’s next.'})}
