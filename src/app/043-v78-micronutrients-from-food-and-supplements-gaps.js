/* ===== v78: micronutrients from food and supplements: gaps, effects, what's too high, sweeteners ===== */
// Research notes for this block:
// - Targets are the UK Reference Nutrient Intakes for adults 19 to 64 (COMA 1991, Dietary Reference Values), vitamin D
//   10 µg (SACN 2016), and EFSA adequate intakes where the UK has no RNI (vitamins E and K). An RNI covers 97.5% of people,
//   so being a little under on one day isn't a deficiency. That's why Swell looks at the week, and calls a gap "low" under
//   two thirds of the RNI on average (around the Estimated Average Requirement, which is about 77% of the RNI).
// - Upper limits: sodium 2.4 g (6 g salt, SACN 2003), saturated fat 20 g (women) or 30 g (men) and total sugars 90 g
//   (UK label reference intakes). Safe upper levels for vitamins and minerals come from the Expert Group on Vitamins and
//   Minerals (EVM 2003). Most high readings come from supplements, so Swell says so.
// - Sweeteners: WHO's 2023 guideline advises against relying on non-sugar sweeteners to control weight. JECFA (2023) kept
//   aspartame's acceptable daily intake at 40 mg per kg; at 200 to 300 mg a can, a 70 kg adult would need 9 to 14 cans a
//   day to pass it. Swell counts sweetened drinks and gives the number for your weight, without alarm.
// - Coverage: many foods have no nutrient figures, so Swell says how many meals the view is based on.
// - Supplements count when ticked, read from their name and dose (for example "Vitamin D 25 µg"); a multivitamin is
//   counted at 100% of the label reference values for vitamins (EU 1169/2011 Annex XIII), which is typical.
// the nutrient table and maths now live in src/lib/nutrition.js (2.0 Phase 2)
const MN=SWL.nutrition.MN,MNK=SWL.nutrition.MNK;
const MNTIP={kp:['Bananas','a couple of bananas'],ca:['Greek yoghurt','some yoghurt or milk'],mg:['Almonds','a handful of almonds'],fe:['Red lentils','lentils or lean red meat'],zn:['Pumpkin seeds','pumpkin seeds or beef mince'],
 se:['Brazil nuts','a couple of Brazil nuts'],io:['Milk','milk or yoghurt'],va:['Carrots','carrots or sweet potato'],vd:['Salmon fillets','oily fish, or a vitamin D supplement'],ve:['Sunflower seeds','sunflower seeds or almonds'],
 vk:['Spinach','spinach or broccoli'],b1:['Peas','peas or wholemeal bread'],b2:['Mushrooms','mushrooms or eggs'],b3:['Chicken breast','chicken or tuna'],b6:['Chickpeas','chickpeas or bananas'],b9:['Broccoli','broccoli or chickpeas'],b12:['Eggs','eggs, fish or fortified plant milk'],vc:['Kiwis','kiwis, peppers or oranges']};
const male=()=>S.setup&&S.setup.sex==='m';
const rni=k=>SWL.nutrition.rni(k,male());
const SUPRX=SWL.nutrition.SUPRX,MULTI=SWL.nutrition.MULTI,supMi=SWL.nutrition.supplement;
function dayMi(d){return SWL.nutrition.day({meals:(S.meals||{})[d]||[],sups:SUP().list||[],taken:supTaken(d)})}
function miRange(days){return SWL.nutrition.range(days.map(dayMi))}
const miPct=(k,v)=>SWL.nutrition.pct(k,v,male());
// what to watch today
function watchList(d){return SWL.nutrition.watch({meals:(S.meals||{})[d]||[],day:dayMi(d),male:male(),sweet:sweetToday(d).n,kg:bodyKg()})}
// sweetened drinks: from scanned additives (E950 to E969 and steviol glycosides) or the name
const SWRE=SWL.nutrition.SWRE;
function sweetToday(d){return{n:SWL.nutrition.sweetCount({meals:(S.meals||{})[d]||[],drk:(S.drk||{})[d]||[],cafl:(S.cafl||{})[d]||[]})}}
// scanned products: additives tell us about sweeteners; trivial drinks are remembered for this even though they stay out of the food log
{const _bp=bcProd;bcProd=function(j){const p=_bp.apply(this,arguments),P=j.product||{},n=P.nutriments||{},ad=(P.additives_tags||[]).join(' '),nm=`${P.product_name||''} ${P.product_name_en||''}`;
 p.sw=/en:e9(5\d|6[0-9])\b/.test(ad)||SWRE.test(nm)?1:0;const v=x=>x==null||x===''||isNaN(+x)?null:+x;p.sf100=v(n['saturated-fat_100g']);return p}}
{const _h=bpHook;bpHook=function(v,nm,t){const p=BPD&&BPD.p,g=+(BPD&&BPD.g)||0,L0=((S.meals||{})[t]||[]).length,C0=((S.cafl||{})[t]||[]).length;const r=_h.apply(this,arguments);try{const L=(S.meals||{})[t]||[];
 if(L.length===L0+1){const x=L[L.length-1];if(p&&p.sw)x.sw=1;if(p&&p.sf100!=null&&g)x.sf=Math.round(p.sf100*g/10)/10}
 else if(p&&p.drink){S.drk=S.drk||{};(S.drk[t]=S.drk[t]||[]).push({n:nm,ml:g,sw:p.sw?1:0});const C=(S.cafl||{})[t]||[];if(C.length===C0+1&&p.sw)C[C.length-1].sw=1}}catch(_){}return r}}
// saturated fat for described meals, from the food tables
{window.addEventListener('pointerdown',e=>{const el=e.target.closest('[data-a=dsuse]');if(!el||!DSC||!DSC.items)return;let sf=0,any=false;DSC.items.forEach(x=>{const ri=x.off?x.off.ri:x.c&&x.c[x.pick];const r=ri!=null&&FE.rows[ri];if(r&&r[8]>=0){sf+=r[8]*x.g/100;any=true}});if(MX)MX.sf=any?Math.round(sf*10)/10:null},true)}
window.addEventListener('click',e=>{const el=e.target.closest('[data-a=addm]');if(!el||!MX||MX.sf==null)return;const before=((S.meals||{})[today()]||[]).length,sf=MX.sf,k=MX.k;setTimeout(()=>{const L=(S.meals||{})[today()]||[];if(L.length!==before+1)return;const x=L[L.length-1];if(x.sf==null)x.sf=Math.round(sf*(k>0?(+x.k||0)/k:1)*10)/10;save()},0)},true);
// the Diet card
let MNV='w'; // 2.0 Phase 4: the week first (one day is noisy; the v78 notes judge gaps over the week)
function mnRows(per){return SWL.nutrition.rows(per,male())}
function mnCard(){const t=today(),wk=[...Array(7)].map((_,i)=>addDays(t,-i)).filter(d=>d<=realToday()),R=MNV==='w'?miRange(wk):miRange([t]);
 const rows=mnRows(R.per),low=rows.filter(([k,v])=>miPct(k,v)<67),cov=rows.length-low.length,W=MNV==='d'?watchList(t):[];
 const tip=low.length&&R.dn?low.find(([k])=>MNTIP[k]):null;
 // 2.0 Phase 4, overview first: only what stands out (too low, or over the safe upper level); the rest folds away
 const SO=SWL.nutrition.standout(R.per,male()),hiK=new Set(SO.high.map(x=>x[0])),all=typeof DGO!=='undefined'&&DGO.mn,show=all?rows:[...SO.high,...SO.low].map(([k,v])=>[k,v]);
 const bar=([k,v])=>{const p=miPct(k,v),hi=hiK.has(k),c=hi?'#ff8f8f':p>=100?'var(--G)':p>=67?'#ffd27a':'#ff8f8f';return`<button class="mnb ${hi?'hi':''}" data-a="mninfo" data-i="${k}"><span>${esc(MN[k][0])}</span><i><u style="width:${Math.min(100,p)}%;background:${c}"></u></i><b>${R.dn?p+'%':'–'}</b></button>`};
 const bars=R.dn?show.map(bar).join('')+(show.length<rows.length||all?`<button class="mnmore" data-a="mnmore">${all?'Show fewer':`Show all ${rows.length}`}</button>`:''):'';
 return`<div class="card mnc"><div class="mnh"><h2>Nutrients</h2><div class="seg"><button class="${MNV==='d'?'on':''}" data-a="mnv" data-i="d">Today</button><button class="${MNV==='w'?'on':''}" data-a="mnv" data-i="w">7 days</button></div></div>
 ${R.dn?`<p class="sm" style="margin:0 0 10px">${SO.good} of ${rows.length} at a good level${MNV==='w'?' on average':''}.${SO.high.length?` Above the safe level: ${SO.high.map(([k])=>MN[k][0].replace(/ \(.*\)/,'')).join(', ')}.`:''}${!SO.low.length&&!SO.high.length?' Nothing stands out.':''}</p>`:'<p class="sm" style="margin:0 0 10px">Scan or describe your food and tick off supplements, and Swell shows your vitamins and minerals here.</p>'}
 ${tip?`<div class="mntip"><span>Low on ${esc(MN[tip[0]][0].replace(/ \(.*\)/,''))}? ${esc(MNTIP[tip[0]][1].replace(/^./,c=>c.toUpperCase()))} would help.</span><button class="chip" data-a="mnshop" data-i="${tip[0]}">Add ${esc(MNTIP[tip[0]][0].toLowerCase())} to list</button></div>`:''}
 <div class="mnl">${bars}</div>
 ${W.length?`<div class="mnw"><b>Worth knowing</b>${W.map(([h,p])=>`<p><span>${esc(h)}</span>${esc(p)}</p>`).join('')}</div>`:''}
 ${R.n?`<p class="dscr" style="margin-top:10px">Based on ${R.have} of ${R.n} meal${R.n===1?'':'s'} with nutrient figures${Object.keys(R.sup).length?', plus supplements you ticked':''}. Against UK reference intakes. Tap a nutrient for what it does.</p>`:''}</div>`}
(function(){const st=document.createElement('style');st.textContent=`
.mnh{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}.mnh h2{margin:0}
.seg{display:inline-flex;background:rgba(255,255,255,.08);border-radius:999px;padding:3px}.seg button{border:0;background:transparent;color:var(--dim);font:inherit;font-size:13px;font-weight:600;padding:6px 12px;border-radius:999px}.seg button.on{background:#fff;color:#14122b}
.mnl{display:grid;grid-template-columns:1fr 1fr;gap:6px 14px}
.mnb{display:grid;grid-template-columns:1fr 38px;grid-template-rows:auto 5px;gap:3px 6px;border:0;background:transparent;color:inherit;font:inherit;padding:3px 0;text-align:left}
.mnb span{grid-column:1;grid-row:1;font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mnb b{grid-column:2;grid-row:1;font-size:12px;text-align:right;font-variant-numeric:tabular-nums}
.mnb i{grid-row:2;grid-column:1/3;height:5px;border-radius:3px;background:rgba(255,255,255,.1);overflow:hidden;display:block}.mnb u{display:block;height:100%;border-radius:3px}
.mntip{display:flex;flex-direction:column;gap:8px;background:rgba(255,255,255,.06);border-radius:14px;padding:10px 12px;margin:0 0 12px;font-size:13.5px}.mntip .chip{align-self:flex-start;margin:0}
.mnw{margin-top:12px;display:flex;flex-direction:column;gap:6px}.mnw>b{font-size:14px}.mnw p{margin:0;font-size:13px;color:var(--dim);line-height:1.4}.mnw p span{color:#fff;font-weight:700;margin-right:6px}
.mnwg{display:flex;flex-direction:column;gap:6px;height:100%;align-items:stretch;text-align:left}.mnwg .wl{justify-content:flex-start;align-self:flex-start}.mnwg .mnl{gap:2px}.mnwg .chips{margin:0}`;document.head.appendChild(st)})();
{const _d=diet;diet=function(){const h=_d.apply(this,arguments);try{if(today()>realToday())return h;const k=h.indexOf('<div class="card shc">')>=0?h.indexOf('<div class="card shc">'):h.indexOf('<div class="card rcl">');if(k>=0)return h.slice(0,k)+mnCard()+h.slice(k)}catch(_){}return h}}
window.addEventListener('click',e=>{const el=e.target.closest('[data-a=mnv],[data-a=mninfo],[data-a=mnshop]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();const a=el.dataset.a,k=el.dataset.i;
 if(a==='mnv'){MNV=k;const c=el.closest('.mnc');if(c){c.outerHTML=mnCard()}return}
 if(a==='mninfo'){const m=MN[k],t=today(),d=miRange([t]),w=miRange([...Array(7)].map((_,i)=>addDays(t,-i)).filter(x=>x<=realToday()));
  sheet(`<h2>${esc(m[0])}</h2><p class="sm" style="margin:-2px 0 12px">Daily target ${rni(k)} ${m[1]}${m[3]?` · safe upper level ${m[3]} ${m[1]}`:''}</p>
  <div class="cyst"><div><b>${d.dn?Math.round(d.per[k]*10)/10+' '+m[1]:'–'}</b><small>Today</small></div><div><b>${w.dn?Math.round(w.per[k]*10)/10+' '+m[1]:'–'}</b><small>Daily average, 7 days</small></div></div>
  <p style="margin:14px 2px 0"><b>What it does.</b> ${esc(m[4])}</p><p style="margin:10px 2px 0"><b>If you’re low.</b> ${esc(m[5])}</p><p style="margin:10px 2px 0"><b>Good sources.</b> ${esc(m[6])}</p>
  ${MNTIP[k]?`<button class="btn big" data-a="mnshop" data-i="${k}" style="margin-top:14px">Add ${esc(MNTIP[k][0].toLowerCase())} to my shopping list</button>`:''}<button class="btn big on" data-a="shx">Done</button>`);return}
 if(a==='mnshop'){const it=MNTIP[k];if(!it)return;const D0=SHD();let st=shStore(D0.cur)||D0.stores[0];if(!st){st={id:'s'+Date.now().toString(36),n:'My shop',items:[]};D0.stores.push(st);D0.cur=st.id}shAdd(st,{n:it[0],q:1});save();toast(`${it[0]} added to your ${st.n} list.`);if($('#sheet'))sheet(null);render();return}},true);
// Home widget
NM.micro='Nutrients';
WIS.leaf=WIS.leaf||'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19 13 11"/></svg>';
{const _wd=wd;wd=function(l){if(!l||l.id!=='micro')return _wd.apply(this,arguments);const t=today(),R=miRange([t]),rows=mnRows(R.per),low=rows.filter(([k,v])=>miPct(k,v)<67),cov=rows.length-low.length;
 if(!R.dn)return`${wlab('leaf','Nutrients')}<p class="sm" style="margin:8px 0 0">Scan or describe food to see your vitamins and minerals.</p>`;
 if(l.w===1&&l.h===1)return`<div class="cyw">${wlab('leaf','Nutrients')}<div><div class="big">${cov}<span style="font-size:15px;color:var(--dim);font-weight:600"> / ${rows.length}</span></div><span class="sm" style="margin:0">at a good level today</span></div></div>`;
 const n=l.h===2?6:3;return`<div class="mnwg">${wlab('leaf','Nutrients')}${l.h===2?`<div class="mnl" style="grid-template-columns:1fr">${rows.slice(0,n).map(([k,v])=>{const p=miPct(k,v),c=p>=100?'var(--G)':p>=67?'#ffd27a':'#ff8f8f';return`<div class="mnb"><span>${esc(MN[k][0])}</span><i><u style="width:${Math.min(100,p)}%;background:${c}"></u></i><b>${p}%</b></div>`}).join('')}</div>`:`<p class="sm" style="margin:0">${cov} of ${rows.length} at a good level. Lowest today:</p><div class="chips">${low.slice(0,3).map(([k])=>`<span class="chip">${esc(MN[k][0].replace(/ \(.*\)/,''))}</span>`).join('')}</div>`}</div>`}}
document.addEventListener('click',e=>{const w=e.target.closest('#app .grid:not(.edit) .wd[data-id=micro]');if(!w||ED||e.target.closest('button,input,a'))return;if(Date.now()-WTD>450)return;const b=$('[data-a=tab][data-i=diet]');if(b)b.click();setTimeout(()=>{const c=$('#app .mnc');c&&c.scrollIntoView({block:'start',behavior:MRM()?'auto':'smooth'})},120)});
{const R=RELEASES.find(r=>r.v===APP_VER);if(R)R.items.push({i:'<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/>',h:'Vitamins and minerals',p:'The Diet tab now shows 18 vitamins and minerals from your food and supplements, today and over 7 days, what each does, what to buy to fill a gap, and what’s running high. There’s a Home widget too.'})}

