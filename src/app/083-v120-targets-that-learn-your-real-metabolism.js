/* ===== v120: targets that learn your real metabolism, your own BMR if you know it, and medicines in Supplements ===== */
// Research notes for this block:
// - Formulas are averages. Mifflin-St Jeor, which Swell uses, predicts resting metabolic rate within 10% for only
//   about 70 to 80% of non-obese adults, and errors are larger for individuals (Frankenfield et al. 2005, J Am Diet
//   Assoc, systematic review). Activity multipliers add more error. So a target can genuinely feel too high.
// - The fix used by the best-evidenced apps is to learn from the person: energy balance says intake minus the energy
//   in weight change equals expenditure (about 7,700 kcal per kg of tissue, Hall 2008, Int J Obesity). With two or
//   more weeks of logging and a few weigh-ins, Swell fits a trend line through the weights (so day-to-day water
//   swings don't count) and offers the result. Because it uses intake as logged, it also absorbs any habitual
//   under-logging, which is common (Schoeller 1995): it's the logged number that holds your weight steady.
// - Cycle: resting metabolism is a little higher in the luteal phase (Benton et al. 2020) and water weight rises
//   before and during a period, so for anyone tracking their cycle the window covers at least one full cycle and
//   the cycle-aware targets (v108) handle the within-month shift.
// - A measured BMR (from a metabolic test, or roughly from a smart scale) can replace the formula's starting point.
// - Medicines: the same tick list works for both, so they live in Supplements with a "medicine" switch. Lock-screen
//   reminders never show medicine names (privacy, NHS app guidance on discreet notifications). Doctors ask about
//   adherence, so the report lists medicines and how often each was ticked off.
(function(){const st=document.createElement('style');st.textContent=`
.adb{margin:4px 0 14px;padding:14px;border-radius:16px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1)}
.adb b.k{display:block;font-family:'Archivo',system-ui,sans-serif;font-size:34px;font-weight:900;font-stretch:72%;line-height:1;margin:4px 0}
.adb .pg2{height:6px;border-radius:99px;background:rgba(255,255,255,.1);overflow:hidden;margin:8px 0 4px}.adb .pg2 i{display:block;height:100%;background:var(--ac)}
.adb .btn{margin:10px 0 0;width:100%}
.adn{display:flex;align-items:center;gap:10px;margin:12px 0 0;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.1);font-size:13.5px;line-height:1.35;cursor:pointer}
.adn b{white-space:nowrap}.adn span{flex:1}
.medt{display:inline-block;margin-left:6px;padding:1px 7px;border-radius:99px;font-size:10.5px;font-weight:800;letter-spacing:.04em;background:rgba(127,208,255,.16);color:#9fd8ff;vertical-align:1px}`;document.head.appendChild(st)})();

/* ---------- 1. your own BMR, if you know it ---------- */
{const _c=calcEst;calcEst=function(E){const r=_c.apply(this,arguments);try{const m=+S.setup.bmrM;if(r&&m>500&&m<4000&&r.bmr>0){const f=r.tdee/r.bmr,nt=Math.round(m*f/10)*10,d=nt-r.tdee,floor=E&&E.sex==='Male'?1500:1200;
  r.bmr=m;r.tdee=nt;r.k=Math.max(floor,Math.round((r.k+d)/10)*10);r.c=Math.max(0,Math.round((r.k-r.p*4-r.f*9)/4));r.own=1}}catch(_){}return r}}

/* ---------- 2. learning your real maintenance from logs and weigh-ins ---------- */
function adaptKcal(){const t=realToday(),cyc=typeof cycOn==='function'&&cycOn(),need=14,win=Math.max(28,cyc?Math.min(45,(cycStats().len||28)+7):28);
 const from=addDays(t,-win+1),K=[],W=[];for(let d=from;d<t;d=addDays(d,1)){const m=(S.macros||{})[d];if(m&&+m.k>=600)K.push(+m.k);const b=(S.bm||{})[d];if(b&&+b.w>0)W.push([cyDD?cyDD(from,d):0,U()==='lb'?+b.w*.4536:+b.w])}
 const st={days:K.length,need,wts:W.length,span:W.length?W[W.length-1][0]-W[0][0]:0,win};if(K.length<need||W.length<4||st.span<14)return st;
 const n=W.length,mx=W.reduce((a,x)=>a+x[0],0)/n,my=W.reduce((a,x)=>a+x[1],0)/n,sl=W.reduce((a,x)=>a+(x[0]-mx)*(x[1]-my),0)/Math.max(1e-9,W.reduce((a,x)=>a+(x[0]-mx)**2,0));
 const avg=K.reduce((a,b)=>a+b,0)/K.length,tdee=Math.round((avg-sl*7700)/10)*10;st.tdee=Math.max(1000,Math.min(5000,tdee));st.avg=Math.round(avg);st.kgwk=Math.round(sl*7*100)/100;return st}
const AD_OF=()=>{try{return calcEst({...EST})}catch(_){return null}};
function adaptBox(){const a=adaptKcal();if(!a.tdee){const p=Math.min(1,(a.days/a.need)*.6+(Math.min(a.wts,4)/4)*.4);return`<div class="adb"><span class="sm">Your real maintenance</span><p class="sm" style="margin:4px 0 0;color:inherit">Formulas are a starting point and can be out by 10% or more. Log your food most days and weigh in at least once a week, and after about two weeks Swell works out what actually holds your weight steady.</p><div class="pg2"><i style="width:${Math.round(p*100)}%"></i></div><span class="sm">${a.days} of ${a.need} days logged · ${Math.min(a.wts,4)} of 4 weigh-ins</span></div>`}
 const g=+S.setup.k||0,diff=a.tdee-g;return`<div class="adb"><span class="sm">From your own logs (last ${a.win} days)</span><b class="k">${a.tdee.toLocaleString('en-GB')} kcal</b><p class="sm" style="margin:0;color:inherit">keeps your weight steady. You’ve eaten about ${a.avg.toLocaleString('en-GB')} a day and your weight moved ${a.kgwk>0?'+':''}${U()==='lb'?Math.round(a.kgwk/.4536*10)/10+' lb':a.kgwk+' kg'} a week.${typeof cycOn==='function'&&cycOn()?' This covers a full cycle, so period water weight evens out.':''}</p>
 ${Math.abs(diff)>=100?`<button class="btn on" data-a="aduse">Base my target on this</button><p class="sm" style="margin:6px 2px 0">${(()=>{const gt=String((S.goal2&&S.goal2.type)||(typeof EST!=='undefined'&&EST&&EST.goal)||'');return/lose/i.test(gt)?'As you’re losing weight, your target will be 400 kcal under this (about 0.4 kg a week).':/gain|muscle/i.test(gt)?'As you’re building, your target will be 250 kcal over this.':'Your target becomes this number.'})()}</p>`:'<p class="sm" style="margin:8px 0 0">Your target already matches. Nothing to change.</p>'}</div>`}
{const _e=estForm;estForm=function(){let h=_e.apply(this,arguments);try{h=h.replace(/(<h2>Work out my food goals<\/h2>)/,'$1'+adaptBox());
  const own=+S.setup.bmrM||'';const fld=`<label style="display:block;margin-top:12px">Know your BMR? (optional)<input type="number" inputmode="numeric" data-bmrm="1" value="${own}" placeholder="e.g. 1350, from a metabolic test or smart scale"></label><p class="sm" style="margin:4px 2px 0">Replaces the formula’s starting point. A test is most accurate; smart scales estimate it too.</p>`;
  h=h.replace(/(<button class="btn big on" data-a="estuse")/,fld+'$1')}catch(_){}return h}}
document.addEventListener('change',e=>{const i=e.target.closest&&e.target.closest('[data-bmrm]');if(!i)return;const v=+i.value;S.setup.bmrM=v>500&&v<4000?v:undefined;save();try{sheet(estForm())}catch(_){}},true);
window.addEventListener('click',e=>{const b=e.target.closest('[data-a=aduse],[data-a=adnudge]');if(!b)return;e.stopImmediatePropagation();e.preventDefault();
 if(b.dataset.a==='adnudge'){try{estOpen()}catch(_){}try{sheet(estForm())}catch(_){}return}
 const a=adaptKcal();if(!a.tdee)return;const s=S.setup,gt=String((S.goal2&&S.goal2.type)||(typeof EST!=='undefined'&&EST&&EST.goal)||''),adj=/lose/i.test(gt)?-400:/gain|muscle/i.test(gt)?250:0,nk=Math.max(1200,Math.round((a.tdee+adj)/10)*10),p=+s.p||0;
 s.k=nk;s.f=Math.round(nk*.27/9);s.c=Math.max(0,Math.round((nk-p*4-s.f*9)/4));S.adSeen=nk;save();sheet(null);render();toast(`Target updated to ${nk.toLocaleString('en-GB')} kcal.`)},true);
// a gentle nudge on Diet when your logs say your target is off by 150 kcal or more
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(tab==='diet'&&S.user&&S.setup.done){const hero=$('#app .card.dp');if(hero&&!hero.querySelector('.adn')){const a=adaptKcal();if(a.tdee&&Math.abs(a.tdee-(+S.setup.k||0))>=150&&S.adSeen!==a.tdee){
  hero.insertAdjacentHTML('beforeend',`<div class="adn" data-a="adnudge"><span>Your logs suggest <b>${a.tdee.toLocaleString('en-GB')} kcal</b> holds your weight steady. Your target may need a tweak.</span><b>Review</b></div>`)}}}}catch(_){}return r}}

/* ---------- 3. medicines, inside Supplements ---------- */
{const _ss=seSheet;seSheet=function(){const r=_ss.apply(this,arguments);try{const x=SE.x,sv=$('#sheet [data-a=sesave]');if(sv&&!$('#sheet [data-a=semed]')){
  const anc=$('#sheet .npr')||sv;anc.insertAdjacentHTML('beforebegin',`<div class="npr"><div><b>It’s a medicine</b><small>Reminders won’t show its name on your lock screen, and it’s listed in a doctor report.</small></div><button class="tg ${x.med?'on':''}" data-a="semed" role="switch" aria-checked="${!!x.med}" aria-label="It’s a medicine"></button></div>
  ${x.med?`<div class="npr"><div><b>It’s my contraception</b><small>Swell then keeps cycle targets steady.</small></div><button class="tg ${x.hc?'on':''}" data-a="sehc" role="switch" aria-checked="${!!x.hc}" aria-label="It’s my contraception"></button></div>`:''}`);
  const h2=$('#sheet h2');if(h2&&x.med)h2.textContent=SE.id?'Edit medicine':'Add a medicine';if(x.med){const rg=$('#sheet [data-a=rtgo]');rg&&rg.remove()}}}catch(_){}return r}}
window.addEventListener('click',e=>{const b=e.target.closest('[data-a=semed],[data-a=sehc]');if(!b||!SE)return;e.stopImmediatePropagation();e.preventDefault();document.querySelectorAll('#sheet [data-se]').forEach(i=>{SE.x[i.dataset.se]=i.value});
 if(b.dataset.a==='semed'){SE.x.med=SE.x.med?0:1;if(!SE.x.med)SE.x.hc=0}else{SE.x.hc=SE.x.hc?0:1}seSheet()},true);
// contraception flag carries over to the cycle settings when saved
window.addEventListener('click',e=>{if(!e.target.closest('[data-a=sesave]')||!SE)return;const hc=!!(SE.x.med&&SE.x.hc);setTimeout(()=>{try{if(hc){CYC().hc='y';save()}}catch(_){}},0)});
// the list: a small tag; the button says what it does
{const _v=suppV;suppV=function(){let h=_v.apply(this,arguments);try{SUP().list.forEach(x=>{if(x.med)h=h.replace(new RegExp(`(data-a="sped" data-i="${x.id}"><b>)([^<]*)(</b>)`),`$1$2<span class="medt">Medicine</span>$3`)});h=h.replace('>Add a supplement<','>Add a supplement or medicine<')}catch(_){}return h}}
// lock screen: never a medicine's name
{const _rp=remPlan;remPlan=function(){const L=_rp.apply(this,arguments);try{const meds=new Set(SUP().list.filter(x=>x.med).map(x=>x.n));if(meds.size)L.forEach(x=>{if(x.t==='supp'&&x.p&&x.p.n){const ns=String(x.k||'').split('|').slice(3).join('|').split(',').filter(Boolean);if(!ns.length)ns.push(...x.p.n.split(', '));const hasMed=ns.some(n=>meds.has(n)),keep=ns.filter(n=>!meds.has(n));x.p.n=(keep.length?keep.slice(0,3).join(', ')+(hasMed?' and your medicine':''):'your medicine')}})}catch(_){}return L}}
// the doctor report: medicines and how often they were taken
{const _h=rpHTML;rpHTML=function(o){let h=_h.apply(this,arguments);try{const t=realToday(),from=addDays(t,-Math.round(o.m*30.44)),M=SUP().list.filter(x=>x.med);if(!M.length)return h;
  const row=x=>{let due=0,tk=0;for(let d=from;d<=t;d=addDays(d,1)){if(supDue(d).some(y=>y.id===x.id)){due++;if(((S.supl||{})[d]||[]).includes(x.id))tk++}}return`<tr><td>${esc(x.n)}</td><td>${esc(x.dose||'')}</td><td>${esc(hm12(toMin(supTime(x))))}${x.days&&x.days.length&&x.days.length<7?' · '+esc(daysTxt(x)):''}</td><td class="rpn">${due?Math.round(tk/due*100)+'%':'—'}</td><td class="rpn">${tk} of ${due}</td></tr>`};
  const tbl=`<h2>Medicines</h2><table><tr><th>Medicine</th><th>Dose</th><th>When</th><th class="rpn">Taken</th><th class="rpn">Days</th></tr>${M.map(row).join('')}</table><p class="rpmut" style="margin-top:4px">“Taken” is days ticked off in the app out of days it was due in this period.</p>`;
  h=h.replace('<h2>Bleeding pattern against FIGO 2018 normal limits</h2>',tbl+'<h2>Bleeding pattern against FIGO 2018 normal limits</h2>')}catch(_){}return h}}
{const R=RELEASES.find(r=>r.v===APP_VER);if(R){R.items.push({i:'<path d="M3 17l6-6 4 4 8-8"/>',h:'Targets that learn your metabolism',p:'After two weeks of logging and weigh-ins, Swell works out what really holds your weight steady and offers to update your target. You can also enter a measured BMR.'});
 R.items.push({i:'<rect x="4" y="9" width="16" height="7" rx="3.5"/><path d="M12 9v7"/>',h:'Medicines in Supplements',p:'Add a medicine to your supplements list for a tick and a reminder that never shows its name. It appears in your doctor report too.'})}}


