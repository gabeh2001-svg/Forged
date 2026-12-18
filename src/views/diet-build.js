/* ===== src/views/diet-build.js: Diet's page, built in one place (2.0 Phase 7) =====
 Replaces three base layers (diet0, diet15, diet) and the 20 blocks that each wrapped diet() to add or rewrite a piece
 of its HTML by searching for another piece's text (v29, v37, v48, v55, v57, v59 ×8, v75, v78, v79, v81, v90, v127,
 v133). Those anchors made every change fragile: removing one card silently dropped the next. Here each part is built
 by its own function, in order. dietDress (v93) and dietArrange (src/views/diet.js) still lay the page out afterwards.
 Not rebuilt, because they've been hidden on Diet for a while (the Log sheet does their job since 2.0 Phase 4): the
 scan tiles, "Check a product", "Eaten out?", "Save for later", the Saved meals and Recipes cards, and the old
 "Today's totals" card (its Edit buttons moved into the summary in v59).
 Pinned by tests/golden areas diet and dietx (every block's visible text and buttons in six situations). */

// the summary: what's eaten and left, macro bars, sugar under carbs, fibre, workout burn, and the goal buttons
function dietSummary(){const t=today(),r=realToday();let h=dietPanel();
 // burned in workouts, on today's line (v59)
 try{const b=+((S.burn||{})[t])||0;if(b)h=h.replace(/(<b>Today so far<\/b><div class="sm">)([^<]*)(<\/div>)/,(m,a,x,c)=>`${a}${x} <span style="white-space:nowrap">· ${b} kcal burned in workouts</span>${c}`)}catch(_){}
 // the goal buttons sit at the bottom of the summary (v59)
 const dpa=`<div class="dpa"><button class="btn" data-a="dgoals">${t===r?'Edit goals':'Edit totals'}</button><button class="btn" data-a="estopen">Work out my goals</button></div>`;
 // fibre, once any meal has a fibre figure (v59)
 let fib='';try{if(t<=r){const m=S.macros[t]||{},fb=+m.fb||0,any=Object.values(S.meals||{}).some(L=>(L||[]).some(x=>x.fb!=null));if(any){const g=+S.setup.fb||30;fib=`<div style="margin-top:10px">${bar('Fibre',fb,g,'g',fb>=g?'var(--G)':'linear-gradient(90deg,#8fb4ff,#c9dbff)')}</div>`}}}catch(_){}
 // sugar, a tap away under carbs (v75)
 let sug='';try{const k='<div class="pb"><div class="pbl"><span>Carbs</span>',i=h.indexOf(k);if(i>=0){
  const chev='<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';
  h=h.slice(0,i)+`<div class="pb sugx ${SUGX?'open':''}" data-a="sugx" role="button" tabindex="0" aria-expanded="${SUGX}" aria-controls="sugp"><div class="pbl"><span>Carbs${chev}</span>`+h.slice(i+k.length);
  const s=sugToday(),RI=90,body=s==null?`<p class="sm" style="margin:0 2px">No sugar figures yet today. Food you scan or describe adds them.</p>`:`${bar('Of which sugars',s,RI,'g',s>RI?'linear-gradient(90deg,#ffb36b,#ffd8a8)':'linear-gradient(90deg,#b99cff,#e2d6ff)')}<p class="sm">90 g is the reference intake on food labels, for all sugars. The NHS suggests keeping free sugars, the kind added to food plus honey, syrups and juice, under 30 g a day.</p>`;
  sug=`<div class="sugp ${SUGX?'open':''}" id="sugp"><div><div class="in">${body}</div></div></div>`}}catch(_){}
 // the card ends with: sugar panel, fibre, buttons
 const end=h.lastIndexOf('</div>');return h.slice(0,end)+sug+fib+dpa+h.slice(end)}

// adding food: usuals, the describe box, a label being read, then the fields to type it in (the Log box itself is
// added by dietDress)
function dietAddCard(){QA=usuals();const q=qaHTML();
 let box='';if(SCAN)try{const c=SCAN.cols[SCAN.sel],un=['k','p','f','c'].filter(k=>SCAN.u[k]);
  const chips=SCAN.cols.length>1?`<div class="chips">${SCAN.cols.map((x,i)=>`<button class="chip ${i===SCAN.sel?'on':''}" data-a="scsel" data-i="${i}">${esc(x.lab)}${x.kind!=='100'&&x.g&&!/\d/.test(x.lab)?` (${x.g}g)`:''}</button>`).join('')}</div>`:`<p class="sm" style="margin-top:4px">${esc(c.lab)}${c.kind!=='100'&&c.g&&!/\d/.test(c.lab)?` (${c.g}g)`:''}</p>`;
  const amt=c.kind==='100'?`<label>How much did you have? (g)<input type="number" inputmode="decimal" data-scamt placeholder="100" value="${esc(SCAN.amt)}"></label>`:'';
  const note=c.off?'The numbers don’t quite add up, so check them all against the label.':un.length?`Swell isn’t sure about <span class="unsk">${andL(un.map(k=>NMK[k]))}</span>, so ${un.length>1?'they’re':'it’s'} highlighted. Check against the label, and change anything that’s wrong.`:'Check the numbers match the label, then add it. You can still change them.';
  box=`<div class="scbox"><b>Read from your label</b>${chips}${amt}<p class="sm">${note}</p><button class="glink" data-a="scclr">Clear</button></div>`}catch(_){box=''}
 const un=SCAN?['k','p','f','c'].filter(k=>SCAN.u&&SCAN.u[k]):[],f=(k,l)=>{let x=mi(k,l);if(un.includes(k))x=x.replace(`data-b="M.${k}"`,`data-b="M.${k}" data-uns`);return x};
 return`<div class="card"><h2>Log a meal</h2>${q||''}<div class="dscw">${dscHTML()}</div>${box}<input type="file" id="fi" accept="image/*" capture="environment" style="position:fixed;left:-9999px;top:0;opacity:0" tabindex="-1" aria-hidden="true"><input placeholder="Meal name" data-b="M.n" value="${esc(M.n)}"><div class="row">${f('k','Calories')}${f('p','Protein (g)')}</div><div class="row">${f('f','Fat (g)')}${f('c','Carbs (g)')}</div><label class="sm" style="display:block">Fibre (g), optional<input type="number" inputmode="decimal" data-b="M.fb" value="${esc(M.fb??'')}"></label><div class="row"><button class="btn on" data-a="addm">Add meal</button></div></div>`}

// the day's meals
function dietMeals(){const t=today(),ml=(S.meals=S.meals||{})[t]||[];if(!ml.length)return'';
 return`<div class="card logc"><h2>${t===realToday()?'Logged today':'Logged this day'}</h2>`+ml.map((x,i)=>`<div class="sr"><div class="del" data-a="delm" data-i="${i}">Delete</div><div class="in"><b>${esc(x.n)}</b><div class="sm">${x.k} kcal, ${x.p}g protein, ${x.f}g fat, ${x.c}g carbs</div></div></div>`).join('')+`<p class="sm">Tap a meal to edit it. Swipe left to delete.</p></div>`}

// products you checked and saved for later (v133)
function dietSaved(){const L=S.rsave||[];if(!L.length)return'';
 return`<div class="card svd2"><h2>Saved for later</h2>${L.slice(0,6).map((x,i)=>{const [,bc]=RTBAND(x.s);return`<button class="row3" data-a="rtsvopen" data-i="${i}" style="width:100%;background:none;border:0;color:inherit;font:inherit;text-align:left"><span class="sc" style="background:${bc}">${x.s}</span><span><b>${esc(x.n)}</b>${x.b?`<small>${esc(x.b)}</small>`:''}</span><span class="sm" style="margin:0">›</span></button>`}).join('')}</div>`}

function diet(){const fut=today()>realToday(),safe=f=>{try{return f()||''}catch(e){console.warn('Swell diet:',e);return''}};
 return'<h1>Diet</h1>'+dietSummary()+dietAddCard()+dietMeals()+(fut?'':safe(mnCard))+safe(fpCard)+dietSaved()+safe(mpDietCard)
  +safe(bmCard)+safe(trCard)+safe(eatCard)+`<div class="card" style="margin-top:14px"><h2>Diet reports</h2><p class="sm">Your food each month, with your Wrapped.</p>${repList('diet')}</div>`}
