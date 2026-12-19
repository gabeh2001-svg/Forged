/* ===== src/views/log.js: the one Log sheet (2.0 Phase 4). One box and a camera button, in place of seven ways in
   (scan label, barcode, eaten out, describe, enter numbers, and the meals, recipes and products lists). =====
   - Nothing typed: your usual foods for this time of day, then recent meals, each one tap (Cordeiro et al. 2015:
     re-finding everyday foods is the main reason people stop logging).
   - Typing: your meals, recipes, scanned products and restaurants, best match first (src/lib/foodsearch.js). A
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
 // drinks: typed by name, they open the drink sheet on that drink (or the coffee builder for coffee, tea and energy)
 {const D=SWL.drinks.DRINKS,sc=SWL.foodsearch.score,dk=Object.entries(D).filter(([k,d])=>sc(d.n,q)>0).slice(0,4),
   caf=[['coffee','Coffee',/^(cof|lat|cap|flat|esp|ame|moch|mach|cold)/],['tea','Tea',/^(tea|gre|mat|chai)/],['energy','Energy drink',/^(ene|red ?b|monst|reli|prime)/]].filter(([,,re])=>re.test(SWL.foodsearch.norm(q)));
  if(dk.length||caf.length)out.push('<p class="lgh">Drinks</p>'+caf.map(([c,n])=>lgRow('dago',c,n,'Shots, milk and size','')).join('')+dk.map(([k,d])=>lgRow('dkopen',k,d.n,d.g==='alcohol'?'Calories, not water':d.kcal>=5?'Water and calories':'Counts as water','')).join(''))}
 if(R.places.length)out.push('<p class="lgh">Eating out</p>'+R.places.map(c=>lgRow('lgc',c.id,c.n,'Pick from the menu','')).join(''));
 if(!R.meal)out.push(est);
 return out.join('')}
function logOpen(q=''){LG={q};try{feReady().catch(()=>{})}catch(_){}
 sheet(`<div class="lg"><h2>Log food or drink</h2><div class="lgbar"><input data-lgq type="search" value="${esc(q)}" placeholder="Search or describe it" aria-label="Search your foods, or describe what you ate" enterkeyhint="go" autocomplete="off" autocapitalize="off"><button data-a="lgcam" aria-label="Scan a barcode or label">${LGCAM}</button></div>
 <div class="lgres" aria-live="polite">${lgRes()}</div><div class="lgft"><button class="btn" data-a="dkopen">Drink</button><button class="btn" data-a="lgout">Eaten out</button><button class="btn" data-a="lgnum">Type it in</button></div></div>`);
 setTimeout(()=>{const i=$('#sheet [data-lgq]');if(i&&!matchMedia('(pointer:coarse)').matches)i.focus()},50)}
const lgPaint=()=>{const r=$('#sheet .lgres');if(r)r.innerHTML=lgRes()};
// hand over to Diet's own describe box, which shows the estimate and what it assumed
function lgEstimate(text){sheet(null);LG=null;if(tab!=='diet'){tab='diet';render()}setTimeout(()=>{const i=$('#app [data-dsc]');if(i)i.value=text;try{dscRun(text)}catch(_){}const w=$('#app .dscw');w&&w.scrollIntoView({block:'center',behavior:MRM()?'auto':'smooth'})},30)}
document.addEventListener('input',e=>{if(e.target.matches&&e.target.matches('[data-lgq]')&&LG){LG.q=e.target.value;lgPaint()}});
document.addEventListener('keydown',e=>{if(e.key!=='Enter'||!(e.target.matches&&e.target.matches('[data-lgq]'))||!LG)return;e.preventDefault();const q=LG.q.trim();if(!q)return;
 const first=$('#sheet .lgres .lgr');if(first&&!first.classList.contains('est')&&!SWL.foodsearch.looksLikeMeal(q))first.click();else lgEstimate(q)});
window.addEventListener('click',e=>{const el=e.target.closest('[data-a^=lg]');if(!el||!/^(lgopen|lgm|lgma|lgr|lgp|lgc|lgest|lgcam|lgout|lgnum)$/.test(el.dataset.a))return;e.stopImmediatePropagation();e.preventDefault();const a=el.dataset.a,i=el.dataset.i;
 if(a==='lgopen')return logOpen('');
 if(a==='lgm'){const x=mfMeals().find(m=>nmk(m.n)===nmk(i));if(!x)return mfLog('m',i);const t=today(),y={n:x.n,k:Math.round(x.k),p:x.p,f:x.f,c:x.c,h:new Date().getHours()};if(x.rough)y.rough=1;
  S.meals=S.meals||{};const L=S.meals[t]=S.meals[t]||[];L.push(y);addTot(y,1);sheet(null);LG=null;save();render();try{evalDay()}catch(_){}try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}
  return toastUndo(`${x.n} added to ${dLbl(t)}.`,()=>{const k=L.indexOf(y);if(k>=0){L.splice(k,1);addTot(y,-1)}})}
 if(a==='lgma')return mfLog('m',i);
 if(a==='lgr')return mfLog('r',i);
 if(a==='lgp')return mfLog('p',i);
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
