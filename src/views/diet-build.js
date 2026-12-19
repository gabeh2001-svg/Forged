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
/* (step 1 builders, replaced by step 2 below) */

// adding food: usuals, the describe box, a label being read, then the fields to type it in (the Log box itself is
// added by dietDress)
/* (step 1 builders, replaced by step 2 below) */

// the day's meals
/* (step 1 builders, replaced by step 2 below) */

// products you checked and saved for later (v133)
function dietSaved(){const L=S.rsave||[];if(!L.length)return'';
 return`<div class="card svd2"><h2>Saved for later</h2>${L.slice(0,6).map((x,i)=>{const [,bc]=RTBAND(x.s);return`<button class="row3" data-a="rtsvopen" data-i="${i}" style="width:100%;background:none;border:0;color:inherit;font:inherit;text-align:left"><span class="sc" style="background:${bc}">${x.s}</span><span><b>${esc(x.n)}</b>${x.b?`<small>${esc(x.b)}</small>`:''}</span><span class="sm" style="margin:0">›</span></button>`}).join('')}</div>`}

// ---- step 2 (2.0 Phase 7): the finished page, laid out here instead of by dietDress (v93), dietArrange and the
// render patches of v90, v96, v98, v108 and v120 ----
const dayName=d=>WK7[new Date(d+'T12:00').getDay()];
const dtpl=h=>{const T=document.createElement('template');T.innerHTML=h;return T.content};
// the header: an eyebrow, the weekday, and the day in one line (from dietDress)
function dietHdr(h){try{const t=today(),m=S.macros[t]||{},kc=Math.round(+m.k||0),meals=((S.meals||{})[t]||[]).length,C=dtpl(h),H=C.querySelector('.hdr');if(!H)return h;
 const tl=H.querySelector('.tl');if(tl&&tl.firstChild&&tl.firstChild.nodeType===3)tl.firstChild.nodeValue=dayName(t);
 const row=H.querySelector('.row');if(row){const L=row.firstElementChild,w=document.createElement('div');row.insertBefore(w,L);w.insertAdjacentHTML('afterbegin','<span class="deye">DIET</span>');w.appendChild(L);
  let wl='';try{const w=watOn();if(w>0)wl=L1(w)+' L water'}catch(_){} /* water only once there is some (2.0 Phase 7: "0.0 L water" wrapped onto its own line) */w.insertAdjacentHTML('beforeend',`<span class="hsub">${[kc.toLocaleString('en-GB')+' kcal',meals+' meal'+(meals===1?'':'s'),wl].filter(Boolean).join(' · ')}</span>`)}
 const sb=H.querySelector('.stkb');if(sb){const n=(sb.textContent||'').trim();sb.innerHTML=`<b>${esc(n)}</b><small>DAY STREAK</small>`}
 const d=document.createElement('div');d.appendChild(C);return d.innerHTML}catch(_){return h}}
// the summary: what's left (or eaten), the macro bars, then sugar, fibre, the goal buttons and any nudges
function dietHero(){const t=today(),r=realToday(),m=S.macros[t]||{},g=S.setup||{},kc=Math.round(+m.k||0),gk=+g.k||0,left=Math.max(0,gk-kc);
 // past days are labelled by their day (fixed in 2.0: they used to say "Left today")
 const when=t===r?'today':t<r?'on '+dayName(t):'';
 const lab=t>r?`Goal for ${dayName(t)}`:gk?`Left ${when}`:`Eaten ${when}`,big=t>r?gk:gk?left:kc,sm=t>r?'kcal':gk?`${kc.toLocaleString('en-GB')} of ${gk.toLocaleString('en-GB')} kcal`:'kcal';
 let bars='';try{const P=dtpl(dietPanel()).querySelector('.pb2');if(P){const d=document.createElement('div');d.append(...P.children);bars=d.innerHTML}}catch(_){}
 let sug='';const k='<div class="pb"><div class="pbl"><span>Carbs</span>',i=bars.indexOf(k);if(i>=0){
  const chev='<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>';
  bars=bars.slice(0,i)+`<div class="pb sugx ${SUGX?'open':''}" data-a="sugx" role="button" tabindex="0" aria-expanded="${SUGX}" aria-controls="sugp"><div class="pbl"><span>Carbs${chev}</span>`+bars.slice(i+k.length);
  const s=sugToday(),RI=90,body=s==null?`<p class="sm" style="margin:0 2px">No sugar figures yet today. Food you scan or describe adds them.</p>`:`${bar('Of which sugars',s,RI,'g',s>RI?'linear-gradient(90deg,#ffb36b,#ffd8a8)':'linear-gradient(90deg,#b99cff,#e2d6ff)')}<p class="sm">90 g is the reference intake on food labels, for all sugars. The NHS suggests keeping free sugars, the kind added to food plus honey, syrups and juice, under 30 g a day.</p>`;
  sug=`<div class="sugp ${SUGX?'open':''}" id="sugp"><div><div class="in">${body}</div></div></div>`}
 let fib='';try{if(t<=r){const fb=+m.fb||0,any=Object.values(S.meals||{}).some(L=>(L||[]).some(x=>x.fb!=null));if(any){const gf=+g.fb||30;fib=`<div style="margin-top:10px">${bar('Fibre',fb,gf,'g',fb>=gf?'var(--G)':'linear-gradient(90deg,#8fb4ff,#c9dbff)')}</div>`}}}catch(_){}
 const dpa=`<div class="dpa"><button class="btn" data-a="dgoals">${t===r?'Edit goals':'Edit totals'}</button><button class="btn" data-a="estopen">Work out my goals</button></div>`;
 // your cycle's calorie adjustment (v108) and a target that may need a tweak (v120)
 let cy='';try{const T=S.cyT||{};if(cyFoodOn()&&T.adj&&T.ph)cy=`<button class="cykc" data-a="cykc"><i></i>${esc(CYKT[T.ph]||'Your cycle')}: ${T.adj>0?'+':''}${T.adj} kcal today</button>`}catch(_){}
 let ad='';try{const a=adaptKcal();if(a.tdee&&Math.abs(a.tdee-(+g.k||0))>=150&&S.adSeen!==a.tdee)ad=`<div class="adn" data-a="adnudge"><span>Your logs suggest <b>${a.tdee.toLocaleString('en-GB')} kcal</b> holds your weight steady. Your target may need a tweak.</span><b>Review</b></div>`}catch(_){}
 return`<div class="card dp"><div class="dhero"><div class="l"><span class="lab">${lab}</span><span class="big">${big.toLocaleString('en-GB')}</span><small>${sm}</small></div><div class="r">${bars}</div></div>${sug}${fib}${dpa}${cy}${ad}</div>`}
// adding food: the Log box and camera (2.0 Phase 4), the describe estimate, a label being read with its score, and the
// fields to type it in yourself behind "Enter numbers"
function dietAdd(){QA=usuals();const q=qaHTML()||'';
 let box='',rt='';if(SCAN)try{const c=SCAN.cols[SCAN.sel],un=['k','p','f','c'].filter(k=>SCAN.u[k]);
  const chips=SCAN.cols.length>1?`<div class="chips">${SCAN.cols.map((x,i)=>`<button class="chip ${i===SCAN.sel?'on':''}" data-a="scsel" data-i="${i}">${esc(x.lab)}${x.kind!=='100'&&x.g&&!/\d/.test(x.lab)?` (${x.g}g)`:''}</button>`).join('')}</div>`:`<p class="sm" style="margin-top:4px">${esc(c.lab)}${c.kind!=='100'&&c.g&&!/\d/.test(c.lab)?` (${c.g}g)`:''}</p>`;
  const amt=c.kind==='100'?`<label>How much did you have? (g)<input type="number" inputmode="decimal" data-scamt placeholder="100" value="${esc(SCAN.amt)}"></label>`:'';
  const note=c.off?'The numbers don’t quite add up, so check them all against the label.':un.length?`Swell isn’t sure about <span class="unsk">${andL(un.map(k=>NMK[k]))}</span>, so ${un.length>1?'they’re':'it’s'} highlighted. Check against the label, and change anything that’s wrong.`:'Check the numbers match the label, then add it. You can still change them.';
  box=`<div class="scbox"><b>Read from your label</b>${chips}${amt}<p class="sm">${note}</p><button class="glink" data-a="scclr">Clear</button></div>`;
  // the label's score (v96)
  const R=rtLabelR();if(R){const O=rtScore({...R}),[bn,bc]=RTBAND(O.score),why=(O.neg[0]||O.pos[0]||{}).sub||'';rt=`<button class="rtlb" data-a="rtlbl">${rtRing(O.score,bc,0)}<span><b>${bn}${O.miss.length?' · partial':''}</b><small>${esc(why)}${navigator.onLine===false?'. Better choices when you’re online.':''}</small></span><span>See why</span></button>`}}catch(_){}
 const un=SCAN?['k','p','f','c'].filter(k=>SCAN.u&&SCAN.u[k]):[],f=(k,l)=>{let x=mi(k,l);if(un.includes(k))x=x.replace(`data-b="M.${k}"`,`data-b="M.${k}" data-uns`);return x};
 const hasM=typeof M==='object'&&M&&['n','k','p','f','c'].some(k=>M[k]!==undefined&&M[k]!=='');
 return`<div class="card dadd${typeof DSC!=='undefined'&&DSC&&DSC.text?' dscon':''}"><span class="dlab">Add food</span><div class="lgbox"><button class="lgopen" data-a="lgopen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/></svg><span>Search or describe it</span></button><button class="lgcam" data-a="lgcam" aria-label="Scan a barcode or label">${LGCAM}</button></div>`
  +`<h2>Log a meal</h2><div class="dscw">${dscHTML()}</div>${box}${rt}<input type="file" id="fi" accept="image/*" capture="environment" style="position:fixed;left:-9999px;top:0;opacity:0" tabindex="-1" aria-hidden="true">`
  +`<details class="dman"${DGO.man||hasM||SCAN?' open':''}><summary>Enter numbers</summary>${q}<input placeholder="Meal name" data-b="M.n" value="${esc(M.n)}"><div class="row">${f('k','Calories')}${f('p','Protein (g)')}</div><div class="row">${f('f','Fat (g)')}${f('c','Carbs (g)')}</div><label class="sm" style="display:block">Fibre (g), optional<input type="number" inputmode="decimal" data-b="M.fb" value="${esc(M.fb??'')}"></label><div class="row"><button class="btn on" data-a="addm">Add meal</button></div></details></div>`}
// the day's food, kcal on the right (past days are labelled by their day: fixed in 2.0, they said "Today's food")
function dietFood(){const t=today(),r=realToday(),ml=(S.meals=S.meals||{})[t]||[];if(!ml.length)return'';const ttl=t===r?'Today’s food':dayName(t)+'’s food';
 return`<div class="card logc"><h2>${ttl} · ${ml.length}</h2>`+ml.map((x,i)=>`<div class="sr"><div class="del" data-a="delm" data-i="${i}">Delete</div><div class="in"><b>${esc(x.n)}${x.rough?'<span class="rgt">rough</span>':''}</b><div class="sm">${x.p}g protein, ${x.f}g fat, ${x.c}g carbs</div><em>${x.k}<small style="font-size:11px;font-weight:600;opacity:.6"> kcal</small></em></div></div>`).join('')+`<p class="sm" data-dl="1">Tap a meal to edit it. Swipe left, or open it, to delete.</p></div>`}
// rarely changed cards fold into one line until tapped (from dietDress)
function dietAcc(h,id,sum){if(!h)return'';const C=dtpl(h),c=C.querySelector('.card');if(!c)return h;c.classList.add('dacc');c.dataset.acc=id;if(DGO.acc.has(id))c.classList.add('open');const h2=c.querySelector(':scope>h2');if(h2)h2.insertAdjacentHTML('afterend',`<p class="dsum">${esc(sum)}</p>`);const d=document.createElement('div');d.appendChild(C);return d.innerHTML}
function diet(){const t=today(),fut=t>realToday(),safe=f=>{try{return f()||''}catch(e){console.warn('Swell diet:',e);return''}};
 const bmd=(()=>{try{const ks=Object.keys(S.bm||{}).filter(k=>S.bm[k]&&S.bm[k].w).sort();if(ks.length){const k=ks[ks.length-1];return`Last weight ${S.bm[k].w} kg, ${new Date(k+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'})}`}}catch(_){}return'Weight, body fat and more'})();
 const ne=(S.eat||[]).length,sec=(t,body)=>body?`<h3 class="dsec">${t}</h3>${body}`:'';
 let dpc='';try{if(!S.setup.diet&&!S.dietAsk)dpc=dietCard()}catch(_){}
 return'<h1>Diet</h1>'+dietHero()+dpc
  +sec('Today',dietAdd()+dietSaved()+safe(trCard)+dietFood())
  +sec('Nutrition',(fut?'':safe(mnCard))+safe(fpCard)+safe(mpDietCard)+safe(fstCard))
  +sec('Body and habits',`<div class="card" style="margin-top:14px"><h2>Diet reports</h2><p class="sm">Your food each month, with your Wrapped.</p>${repList('diet')}</div>`+dietAcc(safe(bmCard),'bm',bmd)+dietAcc(safe(eatCard),'eat',ne?`${ne} meal time${ne===1?'':'s'} set`:'Optional meal-time nudges'))}
// "Enter numbers" remembers whether you left it open (was a listener added on every redraw)
document.addEventListener('toggle',e=>{const d=e.target;if(d&&d.matches&&d.matches('#app .dadd details.dman'))DGO.man=d.open},true);
