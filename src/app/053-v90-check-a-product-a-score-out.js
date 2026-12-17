/* ===== v90: Check a product: a score out of 100 for food, drinks, protein powders and supplements ===== */
// Research notes for this block:
// - Food and drink are scored the way Yuka does it: nutrition 60%, additives 30%, organic 10%, and any high-risk
//   additive caps the score at 49 (Yuka, "How are food products rated?", help.yuka.io). Bands: 75+ excellent,
//   50 to 74 good, 25 to 49 poor, under 25 bad.
// - Nutrition is the 2023 Nutri-Score (Santé publique France, "Nutri-Score 2023 update"), using Open Food Facts' own
//   calculation when it has one. Each nutrient row uses the UK front-of-pack traffic-light limits per 100 g or 100 ml
//   (Department of Health and FSA 2016 guidance), so the words match what's on UK packs.
// - Additive risk levels are Swell's reading of EFSA re-evaluations, IARC classifications, the EU ban on titanium
//   dioxide (E171, 2022), the Southampton colours study (McCann et al. 2007, Lancet) and NutriNet-Santé cohort results
//   on nitrites (Chazelas 2022), sweeteners (Debras 2022) and emulsifiers (Sellem 2023).
// - Protein powders and supplements aren't food, so they get their own checks: protein per 100 g and per calorie,
//   sugar, signs of amino spiking (free glycine, taurine and the like added to lift the protein figure on a nitrogen
//   test), batch testing marks (Informed Sport, NSF), doses against UK reference intakes and EFSA upper limits, and
//   forms with weaker evidence (magnesium oxide, vitamin D2). Supplements aren't checked before sale in the UK, so the
//   score is about what's in the pot, not whether it works.
// - The ring fills and the rows appear in order, quickly (under a second), so the eye goes to the score first
//   (Apple HIG, Motion: brief and purposeful; reduced motion turns it off). Alternatives are shown with the reason they
//   score better, because a suggestion with a reason is more likely to be taken up (Yuka field study, Unknowns 2019).
(function(){const st=document.createElement('style');st.textContent=`
#rt{position:fixed;inset:0;z-index:80;background:rgba(8,8,8,.72);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);display:flex;flex-direction:column;animation:rtin .28s ease-out}
@keyframes rtin{from{opacity:0}to{opacity:1}}
#rt .rtw{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:calc(env(safe-area-inset-top,0px) + 14px) 16px calc(env(safe-area-inset-bottom,0px) + 110px);color:#F3F1EC}
#rt .rtx{position:fixed;top:calc(env(safe-area-inset-top,0px) + 12px);right:14px;width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.18);background:rgba(20,20,20,.7);color:#fff;font-size:22px;z-index:2}
.rth{display:flex;gap:14px;align-items:center;margin:6px 48px 6px 0}.rth img{width:64px;height:64px;border-radius:14px;object-fit:cover;background:#fff;flex:none}
.rth b{display:block;font-size:19px;line-height:1.2}.rth small{color:rgba(243,241,236,.65);font-size:13px}
.rtr{display:flex;flex-direction:column;align-items:center;margin:14px 0 6px}
.rtr svg{width:172px;height:172px}.rtr .num{font-family:'Archivo',system-ui,sans-serif;font-weight:900;font-stretch:72%;font-size:54px}
.rtr .band{margin-top:-4px;font-size:14px;font-weight:800;letter-spacing:.1em;text-transform:uppercase}
.rtv{text-align:center;margin:8px 10px 14px;font-size:15px;line-height:1.45;color:rgba(243,241,236,.85)}
.rts{margin:16px 0 0;border-radius:20px;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.09);overflow:hidden}
.rts h3{margin:0;padding:13px 15px 8px;font-size:11.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:rgba(243,241,236,.6)}
.rtrow{all:unset;box-sizing:border-box;display:grid;grid-template-columns:12px 1fr auto;gap:2px 12px;align-items:center;width:100%;padding:11px 15px;border-top:1px solid rgba(255,255,255,.07);cursor:pointer;opacity:0;transform:translateY(6px);animation:rtup .35s ease-out forwards}
@keyframes rtup{to{opacity:1;transform:none}}
.rtrow i{width:12px;height:12px;border-radius:50%}.rtrow b{font-size:15px;font-weight:600}.rtrow small{grid-column:2;font-size:13px;color:rgba(243,241,236,.62)}.rtrow em{font-style:normal;font-size:13.5px;color:rgba(243,241,236,.8);text-align:right}
.rtrow .det{grid-column:1/-1;display:none;margin-top:8px;font-size:13.5px;line-height:1.45;color:rgba(243,241,236,.78)}.rtrow.open .det{display:block}
.rtbar{position:relative;height:6px;border-radius:3px;margin:8px 0 6px;background:linear-gradient(90deg,#3FB37F 0 33%,#F2B84B 33% 66%,#E5674F 66%)}.rtbar u{position:absolute;top:-4px;width:4px;height:14px;border-radius:2px;background:#fff;box-shadow:0 0 0 2px rgba(0,0,0,.5)}
.rtbar.rev{background:linear-gradient(90deg,#E5674F 0 33%,#F2B84B 33% 66%,#3FB37F 66%)}
.rtmiss{padding:4px 15px 14px;display:grid;grid-template-columns:1fr 1fr;gap:8px}.rtmiss label{font-size:12.5px;color:rgba(243,241,236,.7)}.rtmiss input{margin-top:4px}
.rtalt{all:unset;box-sizing:border-box;display:grid;grid-template-columns:46px 1fr auto;gap:2px 12px;align-items:center;width:100%;padding:10px 15px;border-top:1px solid rgba(255,255,255,.07);cursor:pointer}
.rtalt img,.rtalt .ph{width:46px;height:46px;border-radius:12px;object-fit:cover;background:rgba(255,255,255,.08);grid-row:span 2}
.rtalt b{font-size:14.5px}.rtalt small{grid-column:2;font-size:12.5px;color:rgba(243,241,236,.62)}.rtalt span.sc{grid-row:span 2;font-weight:800;font-size:15px;padding:6px 10px;border-radius:12px;color:#111}
.rtlook{margin:0;padding:4px 15px 14px 33px;font-size:14px;line-height:1.5;color:rgba(243,241,236,.82)}.rtlook li{margin:6px 0}
.rtnote{margin:14px 4px 0;font-size:12px;line-height:1.45;color:rgba(243,241,236,.5)}
.rtft{position:fixed;left:0;right:0;bottom:0;padding:12px 16px calc(env(safe-area-inset-bottom,0px) + 14px);display:flex;gap:10px;background:linear-gradient(180deg,rgba(10,10,10,0),rgba(10,10,10,.92) 40%)}
.rtft .btn{flex:1;margin:0}
.rtmini{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:12px;width:100%;padding:10px 12px;margin:0 0 12px;border-radius:16px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);cursor:pointer}
.rtmini svg{width:44px;height:44px;flex:none}.rtmini b{font-size:15px}.rtmini small{display:block;font-size:12.5px;color:var(--dim)}.rtmini span:last-child{margin-left:auto;font-size:13px;font-weight:700}
.rtentry{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:12px;width:100%;margin:-4px 0 14px;padding:13px 14px;border-radius:20px;background:rgba(255,255,255,.07);border:1px solid var(--edge);cursor:pointer}
.rtentry svg{width:26px;height:26px;flex:none}.rtentry b{display:block;font-size:16px;margin-bottom:2px}.rtentry small{display:block;font-size:12.5px;line-height:1.35;opacity:.72}
@media (prefers-reduced-motion:reduce){.rtrow{animation:none;opacity:1;transform:none}#rt{animation:none}}`;document.head.appendChild(st)})();
// additives: code -> [name, risk 0 none, 1 limited, 2 moderate, 3 high, why]
// the product score now lives in src/lib/product.js (2.0 Phase 2)
const {ADD,ADDC,ADDN,NSP,PROTRE,RTBAND,SDOSE,SUPRE,SUPUL,nsCalc,nsTo100,rtAddRow,rtFrom,rtN,rtProtein,rtScore,rtSupp,supDoses}=SWL.product;
// what to look for, by kind and category
function rtLook(R){if(R.kind==='protein')return['At least 70 g of protein per 100 g, and at least 70% of the calories from protein','Under 5 g of sugar per 100 g','An Informed Sport or NSF mark','No free glycine, taurine or glutamine high in the ingredients','A full amino acid table on the pack'];
 if(R.kind==='supp')return['Doses near 100% of the reference intake (RI), and none above the upper limit','Vitamin D3 rather than D2; magnesium citrate or glycinate rather than oxide','An Informed Sport or NSF mark','No titanium dioxide (E171) or artificial colours','No “proprietary blend” hiding the doses'];
 const c=R.cat.join(' ');if(/cereals|breakfast/.test(c))return['Under 5 g of sugar per 100 g (green on the pack)','At least 6 g of fibre per 100 g','Wholegrain oats, wheat or bran first in the ingredients'];
 if(/yogurts|yoghurts/.test(c))return['Plain or Greek style, and add your own fruit','Under 5 g of sugar per 100 g beyond the milk sugar (about 4 g)','No sweeteners or thickeners like carrageenan'];
 if(/sodas|soft-drinks|beverages/.test(c))return['Water, sparkling water or plain tea','Under 2.5 g of sugar per 100 ml','No sweeteners, or at least no aspartame or acesulfame K'];
 if(/meats|sausages|hams|bacon/.test(c))return['No nitrites or nitrates (E249 to E252)','Fresh rather than cured meat when you can','Under 1.5 g of salt per 100 g'];
 if(/breads/.test(c))return['Wholemeal, with at least 6 g of fibre per 100 g','Under 1 g of salt per 100 g','A short ingredient list'];
 if(/snacks|crisps|chips|biscuits|chocolate|confection/.test(c))return['Nuts, popcorn or rice cakes with no added sugar','Green or amber for sugar and saturated fat on the pack','No palm oil or emulsifiers high in the list'];
 if(/ready-meals|meals/.test(c))return['Under 1.5 g of salt per 100 g','At least 20% of the calories from protein','Vegetables near the top of the ingredients'];
 return['Mostly green and amber on the front-of-pack label','A short ingredient list with foods you recognise','No high-risk additives (red dots)']}
// the screen
let RTC=null,RTQ=[];
function rtRing(s,col,big){const r=big?74:19,C=2*Math.PI*r,w=big?14:5,sz=big?172:44;return`<svg viewBox="0 0 ${sz} ${sz}" aria-hidden="true"><circle cx="${sz/2}" cy="${sz/2}" r="${r}" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="${w}"/><circle class="rtarc" cx="${sz/2}" cy="${sz/2}" r="${r}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${big?C:C*(1-s/100)}" data-c="${C}" data-s="${s}" transform="rotate(-90 ${sz/2} ${sz/2})"/>${big?'':`<text x="22" y="27" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">${s}</text>`}</svg>`}
function rtRowH(x,i){const dot=x.lv===0?'#3FB37F':x.lv===1?'#F2B84B':'#E5674F';const bar=x.lim?`<div class="rtbar"><u style="left:calc(${Math.min(100,x.val/x.pos*100)}% - 2px)"></u></div>`:'';
 return`<button class="rtrow" data-a="rtrow" style="animation-delay:${180+i*45}ms"><i style="background:${dot}"></i><b>${esc(x.name)}</b><em>${esc(x.v)}</em><small>${esc(x.sub)}</small>${x.why||bar?`<div class="det">${bar}${esc(x.why||'')}</div>`:''}</button>`}
function rtOpen(o){RTC=o;const O=rtScore(o.R),[bn,bc]=RTBAND(O.score),R=o.R;let i=0;
 const adds=O.adds.filter(a=>a.r>=0);
 const verdict=(()=>{const lc=x=>x.sub.charAt(0).toLowerCase()+x.sub.slice(1);let bad=O.neg.filter(x=>x.lv===2);if(!bad.length)bad=O.neg.filter(x=>x.lv===1&&x.k!=='tst'&&x.k!=='nova');const good=O.pos.filter(x=>x.k!=='add'&&!(R.drink&&/sf|salt|fat/.test(x.k))).sort((a,b)=>(b.k==='prot'||b.k==='fib'?1:0)-(a.k==='prot'||a.k==='fib'?1:0));
  const B=andL(bad.slice(0,2).map(lc)),G=andL(good.slice(0,2).map(lc));let t='';if(O.score>=50)t=G?(G+(B?', but '+B:'')):B;else t=B?(B+(G?', though '+good.slice(0,1).map(lc)[0]:'')):G;return t?t.charAt(0).toUpperCase()+t.slice(1)+'.':''})();
 const missH=O.miss.length?`<div class="rts"><h3>Add what’s missing</h3><div class="rtmiss">${O.miss.map(k=>`<label>${{sug:'Sugars',sf:'Saturates',salt:'Salt',kcal:'Calories',prot:'Protein'}[k]} per 100 ${R.drink?'ml':'g'}<input type="number" inputmode="decimal" data-rtm="${k}" placeholder="${k==='kcal'?'kcal':'g'}"></label>`).join('')}</div></div>`:'';
 let o2=$('#rt');if(!o2){o2=document.createElement('div');o2.id='rt';o2.setAttribute('role','dialog');o2.setAttribute('aria-label','Product rating');document.body.appendChild(o2);try{lockOn()}catch(_){}}
 o2.innerHTML=`<button class="rtx" data-a="rtx" aria-label="Close">×</button><div class="rtw">
 <div class="rth">${R.img&&!PREVIEW?`<img src="${esc(R.img)}" alt="">`:''}<div><b>${esc(R.n)}</b><small>${esc(R.b||'')}${R.kind==='protein'?' · Protein powder':R.kind==='supp'?' · Supplement':R.drink?' · Drink':''}</small></div></div>
 <div class="rtr">${rtRing(O.score,bc,1)}<div style="margin-top:-118px;height:64px;display:flex;align-items:center;justify-content:center"><span class="num" data-rtn>${LRM()?O.score:0}</span></div><span class="band" style="color:${bc};margin-top:62px">${bn}${O.miss.length?' · partial':''}</span></div>
 ${verdict?`<p class="rtv">${esc(verdict)}</p>`:''}
 ${O.neg.length?`<div class="rts"><h3>Not so good</h3>${O.neg.sort((a,b)=>b.lv-a.lv).map(x=>rtRowH(x,i++)).join('')}</div>`:''}
 ${O.pos.length?`<div class="rts"><h3>Good</h3>${O.pos.map(x=>rtRowH(x,i++)).join('')}</div>`:''}
 ${adds.length?`<div class="rts"><h3>Additives</h3>${adds.map(a=>`<button class="rtrow" data-a="rtrow" style="animation-delay:${180+(i++)*45}ms"><i style="background:${ADDC[a.r]}"></i><b>${esc(a.c.toUpperCase())} ${esc(a.n)}</b><em>${ADDN[a.r]}</em>${a.w?`<div class="det">${esc(a.w)}</div>`:''}</button>`).join('')}</div>`:''}
 ${missH}
 <div class="rts" data-rtalt><h3>${O.score<75&&R.kind!=='supp'&&R.kind!=='protein'?'Better choices':'What to look for'}</h3>${O.score<75&&R.kind!=='supp'&&R.kind!=='protein'?'<p class="rtlook" style="padding-left:15px">Looking for better-rated products like this…</p>':''}<ul class="rtlook">${rtLook(R).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>
 <p class="rtnote">${O.note?esc(O.note)+' ':''}Swell’s rating: ${R.kind==='food'||R.kind==='drink'?'nutrition (Nutri-Score 2023) 60%, additives 30%, organic 10%, the same split as Yuka, with a high-risk additive capping it at 49. ':''}Tap any row to see why. It’s a guide, not medical advice.</p>
 </div><div class="rtft">${o.log?'<button class="btn on" data-a="rtlog">Log it</button>':''}<button class="btn" data-a="rtx">Done</button></div>`;
 // count up and fill the ring
 if(!LRM()){const arc=o2.querySelector('.rtarc'),n=o2.querySelector('[data-rtn]'),C=+arc.dataset.c,t0=performance.now(),D=850;const f=t=>{const k=Math.min(1,(t-t0)/D),e=1-Math.pow(1-k,3);arc.setAttribute('stroke-dashoffset',C*(1-O.score/100*e));n.textContent=Math.round(O.score*e);if(k<1&&o2.isConnected)requestAnimationFrame(f)};requestAnimationFrame(f)}else{const arc=o2.querySelector('.rtarc');arc.setAttribute('stroke-dashoffset',+arc.dataset.c*(1-O.score/100))}
 rtHist(o,O.score);if(O.score<75&&R.kind!=='supp'&&R.kind!=='protein')rtAlts(o,O.score)}
function rtHist(o,s){if(!o.code)return;S.rth=(S.rth||[]).filter(x=>x.c!==o.code);S.rth.unshift({c:o.code,n:o.R.n,s,at:Date.now()});S.rth=S.rth.slice(0,20);save()}
function rtClose(){const o=$('#rt');if(o){o.remove();try{lockOff()}catch(_){}}RTC=null}
// better-rated products in the same category, from Open Food Facts (counted against its search limit)
async function rtAlts(o,mine){const box=()=>$('#rt [data-rtalt]');const cats=(o.R.cat||[]).filter(c=>/^en:/.test(c));if(!cats.length||navigator.onLine===false)return rtAltDone(null);
 RTQ=RTQ.filter(t=>Date.now()-t<60e3);if(RTQ.length>=8)return rtAltDone(null);
 let best=[];for(const c of cats.slice(-2).reverse()){RTQ.push(Date.now());try{const ac=new AbortController(),to=setTimeout(()=>ac.abort(),8000);
   const r=await fetch(`https://world.openfoodfacts.org/api/v2/search?categories_tags=${encodeURIComponent(c)}&countries_tags=en:united-kingdom&nutrition_grades_tags=a,b,c&fields=code,product_name,product_name_en,brands,nutriscore_grade,nutriscore_score,additives_tags,labels_tags,nutriments,categories_tags,image_front_small_url,nova_group&sort_by=popularity_key&page_size=30`,{signal:ac.signal});clearTimeout(to);
   const j=await r.json();best=(j.products||[]).filter(p=>p.code!==o.code&&(p.product_name||p.product_name_en)).map(p=>{const R=rtFrom(p);R.kind=o.R.kind;R.drink=o.R.drink;return{code:p.code,R,s:rtScore(R).score}}).filter(x=>x.s>=Math.max(50,mine+10)).sort((a,b)=>b.s-a.s).slice(0,4)}catch(_){}
  if(best.length)break}
 if(RTC!==o)return;rtAltDone(best)}
function rtAltDone(best){const b=$('#rt [data-rtalt]');if(!b)return;const p=b.querySelector('p.rtlook');if(p)p.remove();if(!best||!best.length)return;b.querySelector('h3').insertAdjacentHTML('afterend',best.map((x,i)=>{const [bn,bc]=RTBAND(x.s);return`<button class="rtalt" data-a="rtalt" data-i="${i}">${x.R.img&&!PREVIEW?`<img src="${esc(x.R.img)}" alt="">`:'<span class="ph"></span>'}<b>${esc(x.R.n)}</b><span class="sc" style="background:${bc}">${x.s}</span><small>${esc(x.R.b||'')} · ${esc(rtWhy(x.R))}</small></button>`}).join('')+'<h3 style="padding-top:12px">What to look for</h3>');RTA=best}
let RTA=[];
function rtWhy(R){const a=[];if(R.sug!=null&&R.sug<=5)a.push('low sugar');if(R.sf!=null&&R.sf<=1.5)a.push('low sat fat');if(R.salt!=null&&R.salt<=.3)a.push('low salt');if(R.fib>=3)a.push('more fibre');if(!R.add.some(c=>ADD[c]&&ADD[c][1]>=2))a.push('no risky additives');return a.slice(0,2).join(', ')||'better rated'}
// taps
window.addEventListener('click',e=>{const el=e.target.closest('#rt [data-a],[data-a=rtgo],[data-a=rtmini]');if(!el)return;const a=el.dataset.a;if(!/^rt/.test(a))return;e.stopImmediatePropagation();e.preventDefault();
 if(a==='rtx')return rtClose();
 if(a==='rtrow'){el.classList.toggle('open');return}
 if(a==='rtalt'){const x=RTA[+el.dataset.i];if(x)rtOpen({R:x.R,code:x.code,log:false,alt:1});return}
 if(a==='rtgo'){bcOpen('rate');return}
 if(a==='rtmini'){const p=BPD&&BPD.p;if(p&&p.rt)rtOpen({R:p.rt,code:BPD.code,log:false});return}
 if(a==='rtlog'){const o=RTC;rtClose();if(o&&o.p){BPD=null;BC={mode:'food',code:o.code};bcDone(o.p)}return}},true);
document.addEventListener('input',e=>{const t=e.target;if(!t.matches||!t.matches('[data-rtm]')||!RTC)return;const v=numIn(t.value);RTC.R[t.dataset.rtm]=t.value===''||isNaN(v)?null:v;if(t.dataset.rtm==='kcal')RTC.R.kj=RTC.R.kcal!=null?SWL.units.kcalToKj(RTC.R.kcal):null;RTC.R.edited=1;
 clearTimeout(rtOpen.t);rtOpen.t=setTimeout(()=>{const k=t.dataset.rtm,val=t.value;rtOpen(RTC);const n=$(`#rt [data-rtm="${k}"]`);if(n){n.value=val;n.focus()}},700)});
// barcode: keep what the score needs, and a "check" mode for the scanner
{const _bp=bcProd;bcProd=function(j){const p=_bp.apply(this,arguments);try{p.rt=rtFrom(j.product||{})}catch(_){}return p}}
{const s0='?fields=product_name,product_name_en,brands,nutriments,serving_size,serving_quantity,categories_tags,quantity,product_quantity,product_quantity_unit,additives_tags';
 // the extra fields go on the same lookup, so checking a product costs no more than scanning it
 const _f=window.fetch;window.fetch=function(u,o){if(typeof u==='string'&&u.includes('openfoodfacts.org/api/v2/product/')&&u.includes(s0))u=u.replace(s0,s0+',nutriscore_score,nutriscore_grade,nova_group,labels_tags,ingredients_text,ingredients_text_en,image_front_small_url,generic_name');return _f.call(this,u,o)}}
{const _bd=bcDone;bcDone=function(p){if(!BC||BC.mode!=='rate')return _bd.apply(this,arguments);const code=BC.code;bcClose();if(!p.rt){toast('Found it, but Swell needs to look it up again to rate it. Try scanning once more.');if(S.bc)delete S.bc[code];return}rtOpen({R:{...p.rt},code,log:p.k100!=null||p.ks!=null,p})}}
{const _bl=bcLook;bcLook=function(code){const c=String(code||'').replace(/\D/g,'');if(BC&&BC.mode==='rate'){const h=(S.bc||{})[c];if(h&&h.n&&!h.rt)delete S.bc[c]}
 if(PREVIEW&&RTDEMO[c]){BC.code=c;const P=RTDEMO[c];const p=bcProd({product:P});S.bc=S.bc||{};S.bc[c]={...p,at:Date.now()};return bcDone(S.bc[c])}return _bl.apply(this,arguments)}}
// the logging sheet shows the score too
{const _s=bpSheet;bpSheet=function(){const r=_s.apply(this,arguments);try{const p=BPD&&BPD.p;if(p&&p.rt){const O=rtScore({...p.rt}),[bn,bc]=RTBAND(O.score),h=$('#sheet h2');h&&h.nextElementSibling&&h.nextElementSibling.insertAdjacentHTML('afterend',`<button class="rtmini" data-a="rtmini">${rtRing(O.score,bc,0)}<span><b>${bn}</b><small>${esc((O.neg[0]||O.pos[0]||{}).sub||'')}</small></span><span>See why</span></button>`)}}catch(_){}return r}}
// Diet: a "Check a product" button under the scan tiles
const RTIC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 8.5 8.5"/><path d="M8.5 12.5l2.3 2.3 4.7-5"/></svg>';
{const _d=diet;diet=function(){let h=_d.apply(this,arguments);try{const last=(S.rth||[])[0];h=h.replace(/(<div class="sctiles">[\s\S]*?<\/button><\/div>)/,`$1<button class="rtentry" data-a="rtgo">${RTIC}<span><b>Check a product</b><small>${last?`Last: ${esc(last.n.slice(0,28))}, ${last.s}/100`:'Scan food, drinks, protein powder or supplements for a score out of 100.'}</small></span></button>`)}catch(_){}return h}}
// supplements: check one from the supplement sheet
{const _ss=seSheet;seSheet=function(){const r=_ss.apply(this,arguments);try{const b=$('#sheet [data-a=bcgo][data-i=sup]');if(b&&!$('#sheet [data-a=rtgo]'))b.insertAdjacentHTML('afterend',`<button class="btn" data-a="rtgo" style="width:100%;margin:0 0 10px">${RTIC} Check how good it is</button>`)}catch(_){}return r}}
// the scanner's words for this mode
{const _br=bcRender;bcRender=function(){const r=_br.apply(this,arguments);try{if(BC&&BC.mode==='rate'){const t=$('#bcs .bct b');if(t)t.textContent='Scan to check it';const s=$('#bcs .bct span');if(s)s.textContent='Food, drinks, protein powder or supplements.';const p=$('#bcs .bcp p.sm');if(p&&PREVIEW)p.innerHTML='Preview samples: 2000000000015 (cereal bar), 2000000000022 (whey), 2000000000039 (magnesium), 2000000000046 (cola).'}}catch(_){}return r}}
// preview-only sample products, so every part of the rating can be tried without a signal
const RTDEMO={
 '2000000000015':{product_name:'Chocolate chip cereal bar',brands:'Sample (preview)',categories_tags:['en:snacks','en:sweet-snacks','en:bars','en:cereal-bars'],nutriments:{'energy-kcal_100g':432,proteins_100g:6.1,fat_100g:16,'saturated-fat_100g':7.2,carbohydrates_100g:64,sugars_100g:29,fiber_100g:3.4,salt_100g:.6},additives_tags:['en:e471','en:e322','en:e422','en:e330'],nova_group:4,serving_quantity:25,serving_size:'1 bar (25 g)',ingredients_text:'Oats, glucose syrup, sugar, chocolate chips, palm fat, humectant (glycerol), emulsifiers (E471, soya lecithin), acid (citric acid)'},
 '2000000000022':{product_name:'Vanilla whey protein',brands:'Sample (preview)',categories_tags:['en:dietary-supplements','en:protein-powders'],nutriments:{'energy-kcal_100g':382,proteins_100g:72,fat_100g:6,'saturated-fat_100g':3.6,carbohydrates_100g:9,sugars_100g:6.5,salt_100g:.4},additives_tags:['en:e955','en:e415'],serving_quantity:30,serving_size:'1 scoop (30 g)',ingredients_text:'Whey protein concentrate (milk), flavouring, glycine, taurine, thickener (xanthan gum), sweetener (sucralose), L-glutamine'},
 '2000000000039':{product_name:'Magnesium 375mg tablets',brands:'Sample (preview)',categories_tags:['en:dietary-supplements','en:food-supplements'],nutriments:{},additives_tags:['en:e171','en:e470b','en:e460'],ingredients_text:'Magnesium oxide (375mg magnesium), bulking agent (cellulose), anti-caking agent (magnesium stearate), colour (titanium dioxide), Vitamin D2 25µg'},
 '2000000000046':{product_name:'Cola',brands:'Sample (preview)',categories_tags:['en:beverages','en:carbonated-drinks','en:sodas','en:colas'],nutriments:{'energy-kcal_100g':42,proteins_100g:0,fat_100g:0,'saturated-fat_100g':0,carbohydrates_100g:10.6,sugars_100g:10.6,salt_100g:0},additives_tags:['en:e150d','en:e338','en:e211'],nova_group:4,serving_quantity:330,serving_size:'1 can (330 ml)',ingredients_text:'Carbonated water, sugar, colour (caramel E150d), acid (phosphoric acid), natural flavourings, caffeine'}};
// label scans: a quick score from the table you just read (calories, fat, carbs and protein, then add the rest)
function rtLabel(){if(!SCAN||!SCAN.cols)return;const c=SCAN.cols.find(x=>x.kind==='100')||SCAN.cols[SCAN.sel]||SCAN.cols[0];if(!c)return;const f=c.kind==='100'?1:c.g>0?100/c.g:null;if(!f){toast('Swell needs the per 100 g column or the serving size to rate it.');return}
 const g=k=>c.v&&c.v[k]!=null?+c.v[k]*f:null,kcal=g('k');rtOpen({R:{n:'Scanned label',b:'From your label scan',img:'',cat:[],kind:'food',drink:false,kcal,kj:kcal!=null?SWL.units.kcalToKj(kcal):null,prot:g('p'),fat:g('f'),carb:g('c'),sug:c.v&&c.v.sug!=null?+c.v.sug*f:null,sf:c.v&&c.v.sf!=null?+c.v.sf*f:null,salt:c.v&&c.v.salt!=null?+c.v.salt*f:null,fib:null,fv:0,add:[],lab:'',ing:'',nm:'',sw:false,lbl:1},code:null,log:false})}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(tab==='diet'&&SCAN){const bx=$('.scbox');if(bx&&!bx.parentElement.querySelector('[data-a=rtlbl]'))bx.insertAdjacentHTML('afterend',`<button class="rtentry" data-a="rtlbl" style="margin:10px 0 0">${RTIC}<span><b>Check how good it is</b><small>A score out of 100 from this label.</small></span></button>`)}}catch(_){}return r}}
window.addEventListener('click',e=>{if(!e.target.closest('[data-a=rtlbl]'))return;e.stopImmediatePropagation();e.preventDefault();rtLabel()},true);
{const R=RELEASES.find(r=>r.v===APP_VER);if(R)R.items.push({i:'<circle cx="12" cy="12" r="8.5"/><path d="M8.5 12.5l2.3 2.3 4.7-5"/>',h:'Check a product',p:'Scan food, drinks, protein powder or supplements and get a score out of 100, with what’s good, what isn’t, the additives, and better choices.'})}
