/* ===== src/views/log.js: the one Log sheet (2.0 Phase 4). One box and a camera button, in place of seven ways in
   (scan label, barcode, eaten out, describe, enter numbers, and the meals, recipes and products lists). =====
   - Nothing typed: your usual foods for this time of day, then recent meals, each one tap (Cordeiro et al. 2015:
     re-finding everyday foods is the main reason people stop logging).
   - Typing: your meals, recipes, scanned products and restaurants, best match first (src/lib/foodsearch.js), then
     everyday foods from the built-in food table (UK CoFID first; 28/12/2026, Gabe: "find things by typing"). A food
     opens a weight sheet: a typical portion, common weights and a grams box, with the totals updating live. A
     sentence ("two eggs on toast") goes to Describe a meal; Estimate is always offered for anything typed.
   - The camera opens the barcode scanner; a label is one tap from there, and Swell suggests it when no barcode is
     found (both readers stay on the phone).
   - The sheet updates in place as you type: no reopening, no lost focus (brief: "no flicker").
   - Labels above, one column, results as rows: label left, kcal right (Baymard form research; NN/g list design). */
(function(){const st=document.createElement('style');st.textContent=`
.lg{display:flex;flex-direction:column;gap:var(--sw-3);padding-bottom:56px}
.lg h2{margin:0}
.lgbar{display:flex;gap:var(--sw-2);align-items:stretch}
.lgbar input{flex:1;min-width:0;min-height:48px;margin:0;font-size:16px;border-radius:var(--sw-pill);padding:0 18px}
.lgbar button{flex:none;width:48px;min-height:48px;border-radius:50%;display:grid;place-items:center;border:1px solid var(--sw-line);background:var(--sw-fill-2);color:var(--sw-text);cursor:pointer;padding:0}
.lgbar button svg{width:22px;height:22px}
.lgres{display:flex;flex-direction:column;gap:var(--sw-1);min-height:120px}
.lgh{font-size:var(--sw-fs-xs);font-weight:700;letter-spacing:.1em;text-transform:uppercase;color:var(--sw-text-3);margin:var(--sw-3) 2px var(--sw-1)}
.lgr{display:grid;grid-template-columns:1fr auto;align-items:center;gap:var(--sw-3);min-height:var(--sw-touch);padding:10px 14px;border-radius:var(--sw-r-s);background:var(--sw-fill);border:0;color:var(--sw-text);font:inherit;text-align:left;cursor:pointer;width:100%}
.lgr b{display:block;font-weight:650;font-size:var(--sw-fs);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.lgr small{display:block;font-size:var(--sw-fs-xs);color:var(--sw-text-3);margin-top:2px}
.lgr em{font-style:normal;font-size:var(--sw-fs-s);color:var(--sw-text-2);font-variant-numeric:tabular-nums}
.lgr.est{background:var(--sw-accent);color:var(--sw-on-accent)}.lgr.est small,.lgr.est em{color:inherit;opacity:.8}
.lgmr{display:flex;gap:var(--sw-2);align-items:stretch}.lgmr .lgr{flex:1;min-width:0}
.lgam{flex:none;min-width:var(--sw-touch);padding:0 12px;border-radius:var(--sw-r-s);border:1px solid var(--sw-line);background:none;color:var(--sw-text-2);font:inherit;font-size:var(--sw-fs-xs);font-weight:650;cursor:pointer}
.lgr.lgw b{white-space:normal;overflow:visible;text-overflow:clip;line-height:1.3}
.lgfw .chips{margin:var(--sw-2) 0}.lgfw label{display:block;margin-top:var(--sw-2);font-size:var(--sw-fs-s);color:var(--sw-text-2)}.lgfw label input{margin-top:6px}
.lgfw .src{font-size:var(--sw-fs-xs);color:var(--sw-text-3);margin:var(--sw-1) 2px 0}
.lge{color:var(--sw-text-2);font-size:var(--sw-fs-s);margin:var(--sw-2) 2px;text-wrap:pretty}
.dadd .lgbox{display:flex!important;gap:var(--sw-2);margin:0 0 var(--sw-3)}
.dadd .lgopen{all:unset;box-sizing:border-box;flex:1;min-width:0;display:flex;align-items:center;gap:10px;min-height:52px;padding:0 18px;border-radius:var(--sw-pill);background:#F3F1EC;color:#141412;font-weight:650;font-size:var(--sw-fs);cursor:pointer}
.dadd .lgopen svg{width:20px;height:20px;flex:none}.dadd .lgopen span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dadd .lgcam{all:unset;box-sizing:border-box;flex:none;width:52px;height:52px;border-radius:50%;display:grid;place-items:center;background:var(--sw-fill-2);border:1px solid var(--sw-line);color:var(--sw-text);cursor:pointer}.dadd .lgcam svg{width:22px;height:22px}
.dadd .lgopen:focus-visible,.dadd .lgcam:focus-visible{outline:3px solid var(--sw-accent);outline-offset:2px}
.dadd:not(.dscon) .dscw,.dadd:not(.dscon) .dscr{display:none!important}
.lgft{display:flex;gap:var(--sw-2);flex-wrap:wrap}.lgft button{flex:1 1 28%;padding-left:10px;padding-right:10px;white-space:nowrap;min-height:var(--sw-touch);margin:0}`;document.head.appendChild(st)})();
const LGCAM='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8a2 2 0 0 1 2-2h2l1.5-2h5L16 6h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle cx="12" cy="12.5" r="3.5"/></svg>';
let LG=null;
function lgSources(){const o={meals:[],recipes:[],products:[],chains:[],usuals:[]};try{o.meals=mfMeals()}catch(_){}try{o.recipes=(S.recipes||[]).map((r,i)=>({...r,i}))}catch(_){}
 try{o.products=mfProds()}catch(_){}try{o.chains=eoChains()}catch(_){}try{o.usuals=usuals().map(u=>u.m)}catch(_){}return o}
const lgK=k=>k!=null&&+k>0?`${Math.round(+k)} kcal`:'';
// your own meals: the row logs one portion straight away (Undo instead of a question); Amount picks another portion
const lgMeal=m=>`<div class="lgmr">${lgRow('lgm',m.n,m.n,m.rough?'A rough guess':'',lgK(m.k))}<button class="lgam" data-a="lgma" data-i="${esc(m.n)}" aria-label="Choose how much ${esc(m.n)}">Amount</button></div>`;
const lgRow=(a,i,name,sub,right,cls='')=>`<button class="lgr ${cls}" data-a="${a}" data-i="${esc(String(i))}"><span style="min-width:0"><b>${esc(name)}</b>${sub?`<small>${esc(sub)}</small>`:''}</span><em>${esc(right||'')}</em></button>`;
function lgRes(){const q=(LG&&LG.q)||'',R=SWL.foodsearch.search(q,lgSources()),out=[];
 if(!q.trim()){if(R.usual.length)out.push('<p class="lgh">Usual for now</p>'+R.usual.map(lgMeal).join(''));
  if(R.recent.length)out.push('<p class="lgh">Recent</p>'+R.recent.map(lgMeal).join(''));
  if(!out.length)out.push('<p class="lge">Type what you ate, like “banana” or “two eggs on toast”, or scan a barcode or label. Foods you log are kept here for one tap next time.</p>');
  return out.join('')}
 // a sentence makes Estimate the main action (accent); after a name it's a quieter last option
 const est=lgRow('lgest',q,`Estimate “${q.trim().slice(0,40)}”`,'From food tables and menus, with what it assumed','',R.meal?'est':'');
 if(R.meal)out.push(est);
 if(R.meals.length)out.push('<p class="lgh">Your meals</p>'+R.meals.map(lgMeal).join(''));
 if(R.recipes.length)out.push('<p class="lgh">Recipes</p>'+R.recipes.map(r=>{let k='';try{k=lgK(rcPer(r).k)}catch(_){}return lgRow('lgr',r.i,r.n,'A serving',k)}).join(''));
 if(R.products.length)out.push('<p class="lgh">Products</p>'+R.products.map(({code,p})=>lgRow('lgp',code,p.n,p.b||'',p.k100!=null?`${Math.round(p.k100)} kcal per 100 g`:'')).join(''));
 // everyday foods from the food table (loads once, then cached); skipped for a sentence, which goes to Estimate
 if(!R.meal&&SWL.foodsearch.norm(q).length>=3){if(FE.rows){const ix=lgFoods(q);if(ix.length)out.push('<p class="lgh">Foods</p>'+ix.map(i=>{const r=FE.rows[i];return lgRow('lgf',i,r[0],`Per 100 g${LFSRC[r[5]]?' · '+LFSRC[r[5]]+' tables':''}`,`${Math.round(r[1])} kcal`,'lgw')}).join(''))}
  else{try{feReady().then(()=>{if(LG)lgPaint()}).catch(()=>{})}catch(_){}}}
 // drinks: typed by name, they open the drink sheet on that drink (or the coffee builder for coffee, tea and energy)
 {const D=SWL.drinks.DRINKS,sc=SWL.foodsearch.score,dk=Object.entries(D).filter(([k,d])=>sc(d.n,q)>0).slice(0,4),
   caf=[['coffee','Coffee',/^(cof|lat|cap|flat|esp|ame|moch|mach|cold)/],['tea','Tea',/^(tea|gre|mat|chai)/],['energy','Energy drink',/^(ene|red ?b|monst|reli|prime)/]].filter(([,,re])=>re.test(SWL.foodsearch.norm(q)));
  if(dk.length||caf.length)out.push('<p class="lgh">Drinks</p>'+caf.map(([c,n])=>lgRow('dago',c,n,'Shots, milk and size','')).join('')+dk.map(([k,d])=>lgRow('dkopen',k,d.n,d.g==='alcohol'?'Calories, not water':d.kcal>=5?'Water and calories':'Counts as water','')).join(''))}
 if(R.places.length)out.push('<p class="lgh">Eating out</p>'+R.places.map(c=>lgRow('lgc',c.id,c.n,'Pick from the menu','')).join(''));
 if(!R.meal)out.push(est);
 return out.join('')}
// food table matches for what's typed (feMatch, shared with Describe a meal), best first
// UK tables (CoFID) first among the matches, since portions and recipes there are British; otherwise best match first
function lgFoods(q){try{const ix=feMatch(q).slice(0,6);return[...ix.filter(i=>FE.rows[i][5]==='K'),...ix.filter(i=>FE.rows[i][5]!=='K')]}catch(_){return[]}}
const LFSRC={K:'UK',C:'France',U:'USA',N:'Canada'};
// the weight sheet for a food from the table
let LF=null;
const lfVals=()=>{const r=FE.rows[LF.i],m=LF.g/100,r1=v=>Math.round(v*m*10)/10;return{k:Math.round(r[1]*m),p:r1(r[2]),f:r1(r[3]),c:r1(r[4])}};
function lfName(){const r=FE.rows[LF.i],q=(LF.q||'').trim(),qt=feToks(q),t=FE.tok&&FE.tok[LF.i];
 // what you typed when every word of it is in the food's name ("Scrambled eggs"), otherwise the table's name
 const own=q&&qt.length&&t&&qt.every(w=>w.length>=3&&t.all.has(w));const n=own?q.charAt(0).toUpperCase()+q.slice(1):r[0];return n.slice(0,40)}
function lfSheet(){const r=FE.rows[LF.i],v=lfVals(),src={K:'UK food tables (CoFID)',C:'French food tables (CIQUAL)',U:'USDA food tables',N:'Canadian Nutrient File'}[r[5]]||'Food tables';
 const ch=[...(LF.por&&![50,100,150,200].includes(LF.por.g)?[[LF.por.g,`${LF.por.lbl} (${LF.por.g} g)`]]:[]),[50,'50 g'],[100,'100 g'],[150,'150 g'],[200,'200 g']];
 sheet(`<div class="lgfw"><h2>${esc(r[0])}</h2><p class="sm" style="margin:-2px 0 6px">${Math.round(r[1])} kcal and ${r[2]} g protein per 100 g</p>
 <div class="chips">${ch.map(([g,l])=>`<button class="chip ${g===LF.g?'on':''}" data-a="lfg" data-i="${g}">${esc(l)}</button>`).join('')}</div>
 <label>How much did you have? (g)<input type="number" inputmode="decimal" data-lfg value="${LF.g}"></label>
 <div class="bcv"><div><b data-v="k">${v.k}</b><span>kcal</span></div><div><b data-v="p">${v.p}g</b><span>protein</span></div><div><b data-v="f">${v.f}g</b><span>fat</span></div><div><b data-v="c">${v.c}g</b><span>carbs</span></div></div>
 <button class="btn big on" data-a="lfadd">Add to ${today()===realToday()?'today':esc(dLbl(today()))}</button><button class="btn big" data-a="lfback">Back to search</button><p class="src">Values from ${src}.</p></div>`)}
function lfOpen(i){const r=FE.rows[i];if(!r)return;let por=null;try{const x=fePortion(LG&&LG.q||r[0],r);if(x&&x.g&&!x.fixed)por={g:Math.round(x.g),lbl:x.lbl&&x.lbl!=='portion'?(/^\d|^one|^half/.test(x.lbl)?x.lbl:x.lbl):'1 portion'};else if(x&&x.fixed)por={g:Math.round(x.g),lbl:x.lbl}}catch(_){}
 LF={i,q:LG&&LG.q||'',por,g:por?por.g:100};lfSheet()}
const lfUpd=()=>{const v=lfVals();['k','p','f','c'].forEach(k=>{const b=$(`#sheet [data-v=${k}]`);if(b)b.textContent=v[k]+(k==='k'?'':'g')})};
document.addEventListener('input',e=>{if(e.target.hasAttribute&&e.target.hasAttribute('data-lfg')&&LF){LF.g=Math.max(0,+e.target.value||0);lfUpd();document.querySelectorAll('#sheet [data-a=lfg]').forEach(b=>b.classList.toggle('on',+b.dataset.i===LF.g))}});
window.addEventListener('click',e=>{const el=e.target.closest('#sheet [data-a=lfg],#sheet [data-a=lfadd],#sheet [data-a=lfback]');if(!el||!LF)return;e.stopImmediatePropagation();e.preventDefault();const a=el.dataset.a;
 if(a==='lfg'){LF.g=+el.dataset.i;const inp=$('#sheet [data-lfg]');if(inp)inp.value=LF.g;document.querySelectorAll('#sheet [data-a=lfg]').forEach(b=>b.classList.toggle('on',b===el));return lfUpd()}
 if(a==='lfback'){const q=LF.q;LF=null;return logOpen(q)}
 if(a==='lfadd'){if(!(LF.g>0)){const inp=$('#sheet [data-lfg]');if(inp)inp.focus();return}
  const r=FE.rows[LF.i],v=lfVals(),m=LF.g/100,t=today(),y={n:`${lfName()}, ${Math.round(LF.g)} g`,k:v.k,p:v.p,f:v.f,c:v.c,h:new Date().getHours()};
  if(r[6]>=0)y.fb=Math.round(r[6]*m*10)/10;if(r[7]>=0)y.sug=Math.round(r[7]*m*10)/10;
  try{const o={};MK.forEach((k,j)=>{const x=r[9+j];if(x>0)o[k]=x*m});if(Object.keys(o).length)y.mi=miRound(o)}catch(_){}
  S.meals=S.meals||{};const L=S.meals[t]=S.meals[t]||[];L.push(y);addTot(y,1);LF=null;LG=null;sheet(null);save();render();try{evalDay()}catch(_){}try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}
  return toastUndo(`${y.n} added to ${dLbl(t)}.`,()=>{const k=L.indexOf(y);if(k>=0){L.splice(k,1);addTot(y,-1);save();render()}})}},true);
function logOpen(q=''){LF=null;LG={q};try{feReady().catch(()=>{})}catch(_){}
 sheet(`<div class="lg"><h2>Log food or drink</h2><div class="lgbar"><input data-lgq type="search" value="${esc(q)}" placeholder="Search or describe it" aria-label="Search your foods, or describe what you ate" enterkeyhint="go" autocomplete="off" autocapitalize="off"><button data-a="lgcam" aria-label="Scan a barcode or label">${LGCAM}</button></div>
 <div class="lgres" aria-live="polite">${lgRes()}</div><div class="lgft"><button class="btn" data-a="dkopen">Drink</button><button class="btn" data-a="lgout">Eaten out</button><button class="btn" data-a="lgnum">Type it in</button></div></div>`);
 setTimeout(()=>{const i=$('#sheet [data-lgq]');if(i&&!matchMedia('(pointer:coarse)').matches)i.focus()},50)}
const lgPaint=()=>{const r=$('#sheet .lgres');if(r)r.innerHTML=lgRes()};
// hand over to Diet's own describe box, which shows the estimate and what it assumed
function lgEstimate(text){sheet(null);LG=null;if(tab!=='diet'){tab='diet';render()}setTimeout(()=>{const i=$('#app [data-dsc]');if(i)i.value=text;try{dscRun(text)}catch(_){}const w=$('#app .dscw');w&&w.scrollIntoView({block:'center',behavior:MRM()?'auto':'smooth'})},30)}
document.addEventListener('input',e=>{if(e.target.matches&&e.target.matches('[data-lgq]')&&LG){LG.q=e.target.value;lgPaint()}});
document.addEventListener('keydown',e=>{if(e.key!=='Enter'||!(e.target.matches&&e.target.matches('[data-lgq]'))||!LG)return;e.preventDefault();const q=LG.q.trim();if(!q)return;
 const first=$('#sheet .lgres .lgr');if(first&&!first.classList.contains('est')&&!SWL.foodsearch.looksLikeMeal(q))first.click();else lgEstimate(q)});
window.addEventListener('click',e=>{const el=e.target.closest('[data-a^=lg]');if(!el||!/^(lgopen|lgm|lgma|lgr|lgp|lgf|lgc|lgest|lgcam|lgout|lgnum)$/.test(el.dataset.a))return;e.stopImmediatePropagation();e.preventDefault();const a=el.dataset.a,i=el.dataset.i;
 if(a==='lgopen')return logOpen('');
 if(a==='lgm'){const x=mfMeals().find(m=>nmk(m.n)===nmk(i));if(!x)return mfLog('m',i);const t=today(),y={n:x.n,k:Math.round(x.k),p:x.p,f:x.f,c:x.c,h:new Date().getHours()};if(x.rough)y.rough=1;
  S.meals=S.meals||{};const L=S.meals[t]=S.meals[t]||[];L.push(y);addTot(y,1);sheet(null);LG=null;save();render();try{evalDay()}catch(_){}try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}
  return toastUndo(`${x.n} added to ${dLbl(t)}.`,()=>{const k=L.indexOf(y);if(k>=0){L.splice(k,1);addTot(y,-1)}})}
 if(a==='lgma')return mfLog('m',i);
 if(a==='lgr')return mfLog('r',i);
 if(a==='lgp')return mfLog('p',i);
 if(a==='lgf')return lfOpen(+i);
 if(a==='lgest')return lgEstimate(i);
 if(a==='lgcam'){sheet(null);return bcOpen('food')}
 if(a==='lgout'||a==='lgc'){// the eating-out menus have their own sheet; open it through its own handler
  const b=document.createElement('button');b.dataset.a=a==='lgc'?'eoopen':'eostart';if(a==='lgc')b.dataset.i=i;b.hidden=true;document.body.appendChild(b);if(a==='lgc')EO={q:{},open:{},find:''};b.click();b.remove();return}
 if(a==='lgnum'){sheet(null);if(tab!=='diet'){tab='diet';render()}setTimeout(()=>{const d=$('#app .dman');if(d){d.open=true;d.scrollIntoView({block:'center'});const f=d.querySelector('input');f&&f.focus()}},30)}},true);
// the guided tour and the first-run tip point at the new box and camera instead of the old tiles and describe box
try{const i=FULLTOUR.findIndex(x=>x.q==='.sctiles');if(i>=0)FULLTOUR.splice(i,1,{t:'diet',q:'.lgbox',h:'Log food or drink',p:'One box for everything: search what you’ve had before, or describe a meal in a sentence and Swell estimates it. The camera reads barcodes and nutrition labels.'});
 const j=FULLTOUR.findIndex(x=>x.q==='.dsc'&&x.h==='Describe a meal');if(j>=0)FULLTOUR.splice(j,1)}catch(_){}
try{const t=(typeof TIPS!=='undefined'?TIPS:[]).find(x=>x.id==='barcode');if(t){t.q='[data-a=lgcam]';t.h='Scan a barcode or label';t.p='The camera reads barcodes, and nutrition labels even with no signal.'}}catch(_){}
{const r=RELEASES.find(x=>x.v===APP_VER);if(r)r.items.splice(0,0,{i:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',h:'One box to log food',p:'Search what you’ve had before, or describe a meal in a sentence. The camera reads barcodes and labels.',tour:[{t:'diet',q:'.lgbox',h:'Log food or drink',p:'Tap here to search or describe what you ate. The camera button scans a barcode or label.'}]})}

// What's new for the next update
RELEASES.push({v:'2026.12.28',date:'28 Dec',items:[{i:'<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',h:'Find any food by typing',p:'Type a food like “scrambled eggs” or “salt beef” in the Log box and pick it from thousands of everyday foods, then say how many grams.',tour:[{t:'diet',q:'.lgbox',h:'Find any food',p:'Tap here and type a food. Everyday foods appear under Foods; pick one and choose the weight.'}]}]});
APP_VER='2026.12.28';
RELEASES.push({v:'2026.12.28b',date:'28 Dec',items:[
 {i:'<path d="M9 7h-2a4 4 0 0 0 0 8h2M15 7h2a4 4 0 0 1 0 8h-2M8 11h8"/>',h:'Supersets in one tap',p:'When building a plan, tap the link between two exercises to pair them. Tap Linked to split them.'},
 {i:'<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',h:'Copy a day',p:'Copy a day of your plan into another day, or as a new one.'},
 {i:'<circle cx="12" cy="14" r="6"/><path d="M9 8a3 3 0 0 1 6 0"/>',h:'Kettlebells, and one dumbbell',p:'Kettlebell is now an equipment choice, and one dumbbell or kettlebell is shown as just one.'}]});
APP_VER='2026.12.28b';
