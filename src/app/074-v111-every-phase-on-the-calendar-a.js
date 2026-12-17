/* ===== v111: every phase on the calendar, a heads-up before PMS, and a shorter cycle food card ===== */
// Research notes for this block:
// - People skim on phones: they read the first words of a line and move on, and cutting words roughly doubles how much
//   of a page gets read (NN/g, "How users read on the web" and "Concise, scannable, objective"). Each phase now says one
//   line; the reasons sit behind "Why?" for anyone who wants them (progressive disclosure, NN/g).
// - Showing where you are in the cycle and what's next helps people prepare rather than be caught out; seeing a
//   pattern ahead is the main reason people track (Epstein et al. 2017, CHI, "Examining menstrual tracking to inform
//   the design of personal informatics tools"). Each phase gets its own tint on the calendar.
// - PMS timing differs between people: symptoms start anywhere from about 2 to 14 days before a period (RCOG Green-top
//   48). Swell starts at 5 days (the ACOG window) and, once two or more cycles have symptoms logged, uses the median
//   day your own symptoms usually begin (kept between 3 and 10).
// - The heads-up is worded discreetly for the lock screen, like the period heads-up (v77), and can be turned off.
(function(){const st=document.createElement('style');st.textContent=`
.cym button.ph-f{background:rgba(127,214,160,.13)}.cym button.ph-o{background:rgba(127,208,255,.3)}.cym button.ph-l{background:rgba(255,192,98,.13)}.cym button.ph-pms{background:rgba(255,138,92,.32)}
.cym button.ph-pms.fut,.cym button.ph-l.fut,.cym button.ph-f.fut,.cym button.ph-o.fut{opacity:.8}
.cylg .lgt{display:inline-block;width:10px;height:10px;border-radius:50%}
.cyfood .cyln{margin:2px 2px 0;font-size:15px;line-height:1.4}
.cyfood details{margin:12px 2px 0}.cyfood summary{cursor:pointer;color:var(--dim);font-size:13px;font-weight:600;list-style:none}.cyfood summary::-webkit-details-marker{display:none}
.cyfood details p{font-size:13px;color:var(--dim);margin:8px 0 0;line-height:1.45}
.cyfood .mnc2 button{flex-basis:auto;min-width:34%;padding:10px 12px}.cyfood .mnc2 button small{font-size:11.5px}
.cyfood .hcr{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:12px;padding-top:12px;border-top:1px solid rgba(255,255,255,.1)}
.cyfood .hcr b{font-size:15px}.cyfood .hcr .chips{padding:0;flex:none}
.cyfood .cyst2 .top span{font-size:12px}`;document.head.appendChild(st)})();

/* ---------- 1. when PMS usually starts, from your own logs ---------- */
let PMSL=null;
function pmsLen(){if(PMSL&&PMSL.t===S.cyc?.d&&PMSL.n===Object.keys(S.cyc?.d||{}).length)return PMSL.v;let v=5;
 try{const c=CYC(),P=c.p.map(x=>x.s).sort(),B=[];for(let i=1;i<P.length;i++){let first=null;for(let k=10;k>=1;k--){const d=addDays(P[i],-k),x=c.d[d];if(x&&(x.sy||[]).some(s=>s!=='Good energy')){first=k;break}}if(first)B.push(first)}
  if(B.length>=2){const s=B.sort((a,b)=>a-b),m=s.length>>1;v=Math.max(3,Math.min(10,Math.round(s.length%2?s[m]:(s[m-1]+s[m])/2)))}}catch(_){}
 PMSL={t:S.cyc?.d,n:Object.keys(S.cyc?.d||{}).length,v};return v}
{const _n=cycNow;cycNow=function(d){const n=_n.apply(this,arguments);if(n&&(n.ph==='luteal'||n.ph==='pms')){const L=pmsLen();n.ph=n.toNext>=0&&n.toNext<=L?'pms':'luteal'}return n}}

/* ---------- 2. every phase on the calendar ---------- */
function cyPhaseOf(d){const st=cycStats(),n=cycNow(),t=realToday(),len=st.len||28,pl=st.pl||5,S0=st.P.map(x=>x.s);if(!S0.length)return null;
 if(n)for(let k=0;k<14;k++)S0.push(addDays(n.next,k*len));const starts=[...new Set(S0)].sort();
 let s=null,nx=null;for(const x of starts){if(x<=d)s=x;else{nx=x;break}}if(!s)return null;if(!nx)nx=addDays(s,len);
 const day=cyDD(s,d)+1,toN=cyDD(d,nx);if(cyDD(s,nx)>45)return null;
 if(day<=pl)return'period';if(Math.abs(toN-14)<=1)return'o';if(toN<=pmsLen())return'pms';if(toN<14)return'l';return'f'}
{const _m=cycMonth;cycMonth=function(ym){let h=_m.apply(this,arguments);const t=realToday();
 return h.replace(/<button class="([^"]*)" data-a="cyday" data-i="(\d{4}-\d\d-\d\d)" aria-label="([^"]*)"/g,(m,cl,d,al)=>{if(/\b(p|pr)\b/.test(cl))return m;const ph=cyPhaseOf(d);if(!ph||ph==='period')return m;
  const nm={f:'after your period',o:'around ovulation',l:'second half of your cycle',pms:'before your period'}[ph];return`<button class="${cl} ph-${ph}${d>t?' fut':''}" data-a="cyday" data-i="${d}" aria-label="${al}, ${nm}"`})}}
const CYLG=`<div class="cylg"><span><i style="background:#ff6f91"></i>Period</span><span><i style="box-shadow:inset 0 0 0 1.5px #ff6f91"></i>Period forecast</span><span><i class="lgt" style="background:rgba(127,214,160,.5)"></i>After period (follicular)</span><span><i class="lgt" style="background:rgba(127,208,255,.6)"></i>Ovulation (estimate)</span><span><i class="lgt" style="background:rgba(255,192,98,.45)"></i>Second half (luteal)</span><span><i class="lgt" style="background:rgba(255,138,92,.75)"></i>Before your period (PMS)</span></div>`;

/* ---------- 3. a heads-up before PMS ---------- */
{const _rp=remPlan;remPlan=function(){const L=_rp.apply(this,arguments);try{const c=CYC();if(cycOn()&&c.pmsr!==false){const n=cycNow();if(n&&n.ph!=='period'&&n.ph!=='late'){const d=addDays(n.next,-pmsLen()),x=at(d,'09:00');if(d>realToday()&&x.getTime()>Date.now())L.push({k:'pms|'+d,t:'pms',at:x,p:{}})}}}catch(_){}return L}}
{const _rs=remSig;remSig=function(){let v='';try{v=JSON.stringify([S.cyc&&S.cyc.pmsr,cycOn()?pmsLen():0])}catch(_){}return _rs.apply(this,arguments)+v}}
window.addEventListener('click',e=>{const el=e.target.closest('[data-a=cypmsr]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();const c=CYC();c.pmsr=c.pmsr===false;save();fsr();try{remSync&&remSync()}catch(_){}},true);

/* ---------- 4. the cycle page, shorter ---------- */
CYPH.period[1]='Train as you feel. Skipping isn’t needed if you’re up for it.';
CYPH.follicular[1]='Often the best time for harder sessions.';
CYPH.ovulation[1]='Energy is usually good. Easy days are fine too.';
CYPH.luteal[1]='You might feel hungrier or more tired. Drink a bit more water.';
CYPH.pms[1]='Hunger, tiredness and mood can shift now. That’s hormones, not willpower.';
// what the hormones are doing, in a line (NHS 'Periods' and the standard four-phase model: menstrual, follicular, ovulation, luteal)
const CYHORM={period:'Oestrogen and progesterone are at their lowest, so the womb lining sheds. That’s day 1.',follicular:'FSH grows a follicle and rising oestrogen rebuilds the lining. This phase starts on day 1 and overlaps your period.',ovulation:'An LH surge releases an egg. It can be fertilised for about a day.',luteal:'Progesterone rises to keep the lining ready, and your body runs slightly warmer.',pms:'Progesterone and oestrogen fall before a period, which is what brings on PMS symptoms.',late:'Stress, illness, travel or training can all delay ovulation, which pushes a period back.'};
const CYFS={period:'Iron-rich foods help replace what you lose.',follicular:'Protein and slow carbs fuel harder sessions.',ovulation:'Nothing special. Regular meals and plenty of water.',luteal:'Slow carbs and calcium help keep hunger steady.',pms:'Smaller, regular meals, slow carbs and calcium can ease PMS.',late:'Smaller, regular meals, slow carbs and calcium can ease PMS.'};
cyFoodCard=function(){const c=CYC(),n=cycNow();if(!n)return'';const ph=CYFOOD[n.ph]||CYFOOD.follicular,A=cyAdjToday(),T=S.cyT||{},base=(T.b&&T.b.k)||+S.setup.k||0,hc=c.hc==='y';
 const foods=(()=>{const f=dietPick(ph[2]).slice(0,8);if(f.length<3)({period:['Iron tablets (ask a pharmacist)'],pms:['Calcium tablets','Magnesium tablets'],luteal:['Calcium tablets']}[n.ph]||[]).forEach(s=>f.push(s));return f})();
 const crave=(n.ph==='pms'||n.ph==='late')?dietPick(CYCRAVE).slice(0,5):[];
 const chips=L=>`<div class="mnc2">${L.map(f=>`<button data-a="cyfadd" data-i="${esc(f.replace(/,.*$/,'').replace(/ made with.*$/,''))}"><b>${esc(f)}</b><small>+ Add to list</small></button>`).join('')}</div>`;
 let tgt='';if(!hc&&c.fd&&A){const a=A.a;tgt=`<div class="cyst2"><div class="top"><b>${a>0?'+'+a:a<0?a:'±0'} kcal</b><span>Today ${(+S.setup.k||0).toLocaleString('en-GB')} · usually ${base.toLocaleString('en-GB')}</span></div>${cyKSVG(A.P,n.day)}<div class="cykl"><span>Period</span><span>Before your period</span></div></div>`}
 return`<div class="card cyfood"><h2>Food and your cycle</h2><p class="cyln"><b>${esc(ph[0])}.</b> ${esc(CYFS[n.ph]||ph[1])}</p>${tgt}
 ${foods.length?`<h3>Foods to have</h3>${chips(foods)}`:''}${crave.length?`<h3>If cravings hit</h3>${chips(crave)}`:''}
 <div class="npr"><div><b>Targets follow my cycle</b><small>More room before your period, less after. Same monthly total.</small></div><button class="tg ${c.fd?'on':''}" data-a="cyfd" role="switch" aria-checked="${!!c.fd}" aria-label="Targets follow my cycle"></button></div>
 <div class="hcr"><b>Hormonal contraception?</b><div class="chips">${[['n','No'],['y','Yes']].map(x=>`<button class="chip ${(c.hc||'n')===x[0]?'on':''}" data-a="cyhc" data-i="${x[0]}">${x[1]}</button>`).join('')}</div></div>
 ${hc?'<p class="sm" style="margin:8px 2px 0">With hormonal contraception your targets stay steady.</p>':''}
 <details><summary>Why?</summary><p>${esc(CYHORM[n.ph]||'')}</p><p>${esc(ph[1])}</p><p>People eat about 170 kcal a day more in the second half of the cycle. With targets following your cycle you get that room before your period, taken back a little on other days, so your goal stays on track.</p><p>The pill, patch, ring, implant, injection and hormonal coil usually even out these hormone changes, so targets stay steady with them.</p><p>If PMS or period pain gets in the way of everyday life, a GP can help.</p></details></div>`};
{const _v=cycV;cycV=function(){let h=_v.apply(this,arguments);try{h=h.replace(/<div class="cylg">[\s\S]*?<\/div>/,CYLG)
  .replace('<p class="sm" style="margin:8px 2px 0">Tap any day to log your period, flow or how you feel.</p>','<p class="sm" style="margin:8px 2px 0">Tap a day to log it.</p>')
  .replace(/<p class="sm" style="margin:0 0 10px">Make a report of your cycles[^<]*<\/p>/,'<p class="sm" style="margin:0 0 10px">A summary of your cycles and symptoms for a GP.</p>')
  .replace('<div class="npr"><div><b>Heads-up before my period</b>',`<div class="npr"><div><b>Heads-up before PMS</b><small>Around ${pmsLen()} days before your period${(()=>{try{return Object.values(CYC().d).filter(v=>(v.sy||[]).length).length>3?', from your logs':''}catch(_){return''}})()}.</small></div><button class="tg ${CYC().pmsr!==false?'on':''}" data-a="cypmsr" role="switch" aria-checked="${CYC().pmsr!==false}" aria-label="Heads-up before PMS"></button></div><div class="npr"><div><b>Heads-up before my period</b>`)}catch(_){}return h};FSX.cyc=cycV}
// the report questions, shorter
{const _s=rpSheet;rpSheet=function(){const r=_s.apply(this,arguments);try{const p=$('#sheet .rps>p.sm');if(p)p.textContent='Your cycles and symptoms in one page for a GP. Stays on your phone unless you share it.'}catch(_){}return r}}

