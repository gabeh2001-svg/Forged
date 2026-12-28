/* ===== src/views/workout.js: the Workout page, built in one place (2.0 Phase 7) =====
 Replaces the base planner() and its two wrappers (v29 reports, v59 the log-a-session card), wkDress (v100, which
 rebuilt the page after drawing) and v134's Recovery insertion. Fixed on the way: with no plans yet, wkDress gave up
 (it looked for the start card) and new people saw the old unstyled page; now they get the same layout, with a line
 saying where to start. Pinned by tests/golden area workoutx (every block's visible text and buttons, 7 situations). */
// the header: an eyebrow, the weekday, and the day in one line (from wkDress)
function workHdr(h){try{const t=today(),C=document.createElement('template');C.innerHTML=h;const H=C.content.querySelector('.hdr');if(!H)return h;
 const tl=H.querySelector('.tl');if(tl&&tl.firstChild&&tl.firstChild.nodeType===3)tl.firstChild.nodeValue=WK7[new Date(t+'T12:00').getDay()];
 const row=H.querySelector('.row');if(row){const L=row.firstElementChild,w=document.createElement('div');row.insertBefore(w,L);w.insertAdjacentHTML('afterbegin','<span class="deye">WORKOUT</span>');w.appendChild(L);
  let line='';try{if(!(S.plans||[]).length)line='No plan yet';else{const d=dayWork(t);if(d)line=`${d.name} today · ${(d.ex||[]).length} exercises`;else{const n=nextSession();line=n?`Rest day · ${n.name} ${n.d===addDays(t,1)?'tomorrow':'on '+wkName(n.d)}`:'Rest day'}}}catch(_){}
  if(line)w.insertAdjacentHTML('beforeend',`<span class="hsub">${esc(line)}</span>`)}
 const sb=H.querySelector('.stkb');if(sb){const n=(sb.textContent||'').trim();sb.innerHTML=`<b>${esc(n)}</b><small>DAY STREAK</small>`}
 const d=document.createElement('div');d.appendChild(C.content);return d.innerHTML}catch(_){return h}}
// starting a session: "Different one?" as swipe tiles, and the rest between sets, folded (the hero above has the Start button)
/* Tiles replace the dropdown (Gabe, 19/12/2026, option B). Dropdowns hide the choices behind a tap and cost about
 three interactions for a short list; with a handful of options, showing them inline lets people see and pick in one
 tap (NN/g "Dropdowns: design guidelines"; Baymard drop-down usability; Wroblewski, "dropdowns should be the UI of
 last resort"). Tiles match the hero card above; the tag says Today, Chosen or the next day it's planned. */
function wkNextDays(){const m={},p=activePlan&&activePlan();if(!p||!p.days.length)return m;try{ensureSched()}catch(_){}
 for(let k=1;k<=14;k++){const d=addDays(today(),k),v=S.sch&&S.sch[d];if(v!=null){const i=v%p.days.length,key=p.id+'|'+i;if(!m[key])m[key]=d}}return m}
function workTiles(o,one){if(o.length<2)return'';const nx=wkNextDays(),t=today();let tk='';try{const dw=dayWork(t);S.plans.forEach(p=>p.days.forEach((d,i)=>{if(d===dw)tk=p.id+'|'+i}))}catch(_){}
 const tile=x=>{const[pi,di]=x[0].split('|'),p=S.plans.find(q=>q.id===pi),d=p.days[+di],ex=d.ex||[],sets=ex.reduce((a,e)=>a+(+e.s||3),0),min=Math.max(10,Math.round(sets*2.6/5)*5),on=x[0]===W.k;
  const tag=x[0]===tk?'Today':on?'Chosen':nx[x[0]]?WK7[new Date(nx[x[0]]+'T12:00').getDay()].slice(0,3):one?'':x[1];
  return`<button class="wkt${on?' on':''}" data-a="wkpick" data-k="${x[0]}" aria-pressed="${on}"><i>${esc(tag)}</i><b>${esc(x[2])}</b><small>${ex.length} exercise${ex.length===1?'':'s'}<br>${min} min</small></button>`};
 return`<div class="wkpl"><span>Different one?</span>${o.length>2?'<small>Swipe</small>':''}</div><div class="wkpk" role="group" aria-label="Choose a workout">${o.map(tile).join('')}</div>`}
function workStart(){const o=S.plans.flatMap(p=>p.days.map((d,i)=>[p.id+'|'+i,p.name,d.name]));if(!o.length)return'';if(!W.k)W.k=defK();
 const[pi,di]=W.k.split('|'),pl=S.plans.find(x=>x.id===pi),d=(pl&&pl.days[+di])||{},r=d.rest||90000,one=o.every(x=>x[1]===o[0][1]),rm=Math.floor(r/6e4),rs=Math.floor(r%6e4/1e3);
 return`<div class="card wkst">${workTiles(o,one)}`
  +`<details class="wrest"${WKR.open?' open':''}><summary><span>Rest between sets</span><b>${rm}:${String(rs).padStart(2,'0')}</b></summary><h2 style="margin-top:18px">Personalised workout timer</h2><p class="sm">Rest between sets for this day. It is saved with the workout and used every time you start it.</p><div class="row"><label>Rest min<input type="number" inputmode="numeric" data-b="W.rm" value="${rm}"></label><label>Rest sec<input type="number" inputmode="numeric" data-b="W.rs" value="${rs}"></label></div><button class="btn" data-a="awsave">Save rest times</button></details></div>`}
// picking a tile: choose that workout, only the hero changes (QFX gives the calm switch), and keep the tile in view
document.addEventListener('click',e=>{const el=e.target.closest('#app [data-a=wkpick]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();
 const k=el.dataset.k;if(k===W.k)return;const sl=(el.parentNode||{}).scrollLeft||0;W.k=k;delete W.rm;delete W.rs;QFX=Date.now();render();
 const pk=document.querySelector('#app .wkpk');if(pk){pk.scrollLeft=sl;const on=pk.querySelector('.wkt.on');if(on&&on.scrollIntoView)on.scrollIntoView({block:'nearest',inline:'nearest',behavior:MRM()?'auto':'smooth'})}},true);
// first draw: if the chosen tile is off to the right, start the row there
{RMW.push(function(next){const r=next();try{const pk=document.querySelector('#app .wkpk:not([data-sc])');if(pk){pk.dataset.sc=1;const on=pk.querySelector('.wkt.on');if(on&&on.offsetLeft+on.offsetWidth>pk.clientWidth)pk.scrollLeft=on.offsetLeft-14}}catch(_){}return r});}
function planner(){if(D)return builder();const has=(S.plans||[]).length>0;
 const sec=t=>`<h3 class="dsec">${t}</h3>`,I=p=>ico(p);
 // plan rows come from planner0 (with its own blocks: covers, focus); only the rows are taken
 let rows='';try{const T=document.createElement('template');T.innerHTML=planner0();rows=[...T.content.children].filter(x=>x.matches('.sr')).map(x=>x.outerHTML).join('')}catch(_){}
 const tiles=`<div class="wnew"><button class="pri" data-a="newp">${I('<path d="M12 5v14M5 12h14"/>')}New plan</button><button data-a="imp">${I('<rect x="6" y="4" width="12" height="16" rx="2"/><path d="M9 4h6v3H9z"/>')}Paste a plan</button><button data-a="impimg">${I('<rect x="4" y="5" width="16" height="14" rx="3"/><circle cx="9" cy="10" r="1.6"/><path d="m5 17 5-5 4 4 2-2 3 3"/>')}From an image</button></div>`;
 let hero='';try{hero=has?(wkHeroFor(W.k||defK())||''):''}catch(_){}
 let mu='';try{mu=muCard()}catch(_){}
 return`<h1>Workout</h1>${workPanel()}`
  +sec('Today')+(has?hero+workStart():'<p class="sm wpi">Start with a plan: build one, paste one you have, or add one from a picture a friend shared.</p>'+tiles)
  +`<button class="wlog" data-a="clopen">${I('<path d="M3 12h18M6 8v8M18 8v8M3 10v4M21 10v4"/>')}<span><b>Log a session</b><small>For a workout you did without your phone</small></span></button>`
  // with no plans yet, the way to start sits under Today (Your plans is folded by default, which would hide it)
  +(has?sec('Your plans')+'<p class="sm wpi" style="margin:-8px 2px 12px">Your active plan has the tick. Tap a plan to edit it, swipe left to delete.</p>'+rows+tiles:'')
  +(mu?sec('Recovery')+mu:'')
  +sec('Reports')+`<button class="wlog wprog" data-a="achopen">${I('<path d="M4 19h16M7 16l4-5 3 3 5-7"/>')}<span><b>Progress</b><small>Strength, personal bests and workouts</small></span></button>`
  +`<div class="card" style="margin-top:14px"><h2>Workout reports</h2><p class="sm">Your training each month, with your Wrapped.</p>${repList('work')}</div>`}
const WKR={open:false};
document.addEventListener('toggle',e=>{const d=e.target;if(d&&d.matches&&d.matches('#app .wkst details.wrest'))WKR.open=d.open},true);
{const r=RELEASES.find(x=>x.v==='2026.12.22');if(r)r.items.push({i:'<rect x="3" y="6" width="7" height="12" rx="2"/><rect x="14" y="6" width="7" height="12" rx="2"/>',h:'Pick a workout at a glance',p:'On Workout, swipe the tiles under “Different one?” to see each workout’s exercises and time, then tap to choose.'})}
