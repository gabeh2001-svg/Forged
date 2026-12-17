/* ===== v55: what brings people back, done kindly ===== */
{const R=RELEASES.find(r=>r.v==='2026.11.23');if(R)R.items.push(
 {i:'<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>',h:'A streak that bends',p:'Your streak now counts any day you log something, even one glass of water. Miss a day and it’s covered as a rest day, once a week. Tap the bolt to see how it works.'},
 {i:'<path d="M4 7h16M4 12h10M4 17h7"/>',h:'Your usuals',p:'Meals you have often, and yesterday’s, sit at the top of Log a meal. One tap adds them.'},
 {i:'<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16"/>',h:'A weekly check-in',p:'Each new week starts with three numbers from the last, one win, one thing to try, and a single focus that sits on Home.'},
 {i:'<path d="M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z"/>',h:'Coffee counts as water',p:'Coffee and tea now count towards your water, since they hydrate about as well. You can switch this off on the Water page.'})}
// Research behind each part (see the "Swell: what brings people back" doc):
// - a streak day counts with any one log: Duolingo's day-14 retention rose 3.3% when one lesson was enough (blog.duolingo.com/improving-the-streak)
// - one missed day a week is covered: a broken streak makes people disengage, and repair softens it (Silverman & Barasch 2023, J. Consumer Research);
//   one missed day barely dents habit formation (Lally et al. 2010)
// - usuals and "same as yesterday": more days with something logged is the best predictor of results (PMC6856872)
// - welcome back with no guilt: autonomy-supportive, non-stigmatising design keeps people using health apps (King's College London, 2026)
// - weekly check-in and one focus: the fresh start effect, motivation peaks at the start of a week (Dai, Milkman & Riis 2014)
// - "to go" once past halfway and a part-filled bar: the goal gradient effect (Kivetz, Urminsky & Zheng 2006); framing by what's left
//   works best in the second half (Koo & Fishbach 2008)
// - coffee and tea count towards water: moderate coffee hydrates about as well as water (Killer, Blannin & Jeukendrup 2014, PLoS ONE)
(function(){const st=document.createElement('style');st.textContent=`
.wd2 span.sh{background:rgba(255,255,255,.16)}
.wd2 span.sh::after{content:'';width:5px;height:5px;border-radius:50%;background:rgba(255,255,255,.75)}
.wd2 span.rs{border:1.5px dashed rgba(255,255,255,.35);background:none}
.wd2 span{display:inline-flex;align-items:center;justify-content:center}
.stkb:active{transform:scale(.92)}
.qa{display:flex;gap:8px;overflow-x:auto;margin:0 -18px 12px;padding:2px 18px 4px;scroll-snap-type:x proximity}
.qa .chip{flex:none;scroll-snap-align:start;display:flex;flex-direction:column;align-items:flex-start;gap:1px;padding:9px 14px;border-radius:16px;text-align:left;line-height:1.2}
.qa .chip small{font-size:11.5px;color:var(--dim);font-weight:500}
.qa .chip.yd{background:rgba(255,255,255,.14)}
.wfoc{display:flex;align-items:center;gap:12px;padding:12px 16px;margin:14px 0;border-radius:20px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);width:100%;color:inherit;font:inherit;text-align:left}
.wfoc b{font-size:14px}.wfoc small{display:block;color:var(--dim);font-size:12.5px;margin-top:2px}
.wfoc .bar{flex:none;width:64px;height:6px;border-radius:3px;background:rgba(255,255,255,.12);overflow:hidden}.wfoc .bar i{display:block;height:100%;border-radius:3px;background:linear-gradient(90deg,#8fe3ff,#3b82ff)}
.wkr{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:12px 0}
.wkr div{background:rgba(255,255,255,.07);border-radius:16px;padding:12px 8px;text-align:center}.wkr b{display:block;font-size:22px;font-variant-numeric:tabular-nums}.wkr small{color:var(--dim);font-size:12px;line-height:1.25;display:block;margin-top:2px}
.fopt{display:flex;flex-direction:column;gap:8px;margin:10px 0 12px}
.fopt button{display:flex;justify-content:space-between;align-items:center;gap:10px;padding:13px 14px;border-radius:16px;background:rgba(255,255,255,.07);border:1.5px solid transparent;color:inherit;font:inherit;text-align:left}
.fopt button.on{border-color:rgba(143,227,255,.8);background:rgba(59,130,255,.16)}.fopt small{display:block;color:var(--dim);font-size:12.5px;margin-top:2px}`;document.head.appendChild(st)})();

/* ---------- 1 and 2. a streak that bends instead of snapping ---------- */
function showed(d){const m=(S.macros||{})[d]||{};return!!((S.fd||{})[d]||((S.meals||{})[d]||[]).length||+((S.water||{})[d]||0)>0||((S.cafl||{})[d]||[]).length||((S.supl||{})[d]||[]).length||((S.checks||{})[d]||[]).length||(S.wins||{})[d]||SZ.some(k=>+m[k]>0)||(S.bm||{})[d])}
const dGap=(a,b)=>Math.round((new Date(a+'T12:00')-new Date(b+'T12:00'))/864e5);
function stk2(){const r=realToday(),rest=new Set();let d=showed(r)?r:addDays(r,-1),n=0,last=null;
 for(let i=0;i<1200;i++){if(showed(d))n++;else{if(n===0&&!showed(addDays(d,-1)))break;if(last&&dGap(last,d)<7)break;if(!showed(addDays(d,-1)))break;rest.add(d);last=d}d=addDays(d,-1)}
 return{n,rest}}
function stkSheet(){const K=stk2(),r=realToday(),t=showed(r),mon=addDays(r,-((new Date(r+'T12:00').getDay()+WKO)%7));let w=0;for(let i=0;i<7;i++)if((S.wins||{})[addDays(mon,i)])w++;
 sheet(`<h2>${K.n?`${K.n} day${K.n===1?'':'s'} in a row`:'Start a streak today'}</h2><p class="sm">${t?'Today already counts.':K.n?'Log anything today to keep it going.':'Log anything today and it starts.'} A day counts when you log something: a meal, a glass of water, a coffee, a supplement or a workout.</p>
 <p class="sm">Miss a day and it’s covered as a rest day, once a week, so one off day never undoes your progress. Rest days show with a dashed outline in your week.</p>
 <p class="sm">Ticks are winning days, when every goal was hit. ${w?`You have ${w} this week.`:'They’re a bonus, not the bar.'}</p><button class="btn big" data-a="shx">Got it</button>`)}

/* ---------- 3. your usuals and yesterday's meals, one tap each ---------- */
// meals don't record a time, so new ones are stamped with the hour they were logged, which lets suggestions follow the time of day
function mealStamp(){const d=realToday(),M=(S.meals||{})[d];if(!M)return;const h=new Date().getHours();let ch=0;M.forEach(m=>{if(m.h==null){m.h=h;ch=1}});if(ch)save()}
function usuals(){const t=today(),y=addDays(t,-1),now=new Date().getHours(),seen={},today0=new Set(((S.meals||{})[t]||[]).map(m=>m.n.toLowerCase()));
 for(let i=1;i<=28;i++){const d=addDays(t,-i);((S.meals||{})[d]||[]).forEach(m=>{if(m.caf||!m.n||!(+m.k>0))return;const k=m.n.trim().toLowerCase();const o=seen[k]||(seen[k]={m,c:0,h:[],y:0});o.c+=1/(1+i/14);if(m.h!=null)o.h.push(m.h);if(d===y)o.y=1;if(i<o.last||o.last==null){o.m=m;o.last=i}})}
 return Object.values(seen).filter(o=>!today0.has(o.m.n.trim().toLowerCase())).map(o=>{const hh=o.h.length?Math.min(...o.h.map(h=>Math.min(Math.abs(h-now),24-Math.abs(h-now)))):6;return{...o,sc:o.c*(1.6-Math.min(hh,8)/8)+(o.y?.6:0)}}).sort((a,b)=>b.sc-a.sc).slice(0,8)}
function qaHTML(){if(typeof M!=='undefined'&&M.n)return'';const U=usuals();if(!U.length)return'';
 return`<p class="sm" style="margin:2px 2px 8px">Your usuals <span style="opacity:.7">· tap to add</span></p><div class="qa">${U.map((o,i)=>`<button class="chip ${o.y?'yd':''}" data-a="qadd" data-i="${i}"><span>${esc(o.m.n)}</span><small>${Math.round(o.m.k)} kcal${o.y?' · yesterday':''}</small></button>`).join('')}</div>`}
let QA=[];
{const _d=diet;diet=function(){let h=_d.apply(this,arguments);QA=usuals();const q=qaHTML();return q?h.replace('<div class="card"><h2>Log a meal</h2>','<div class="card"><h2>Log a meal</h2>'+q):h}}
window.addEventListener('click',e=>{const el=e.target.closest('[data-a=qadd]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();const o=QA[+el.dataset.i];if(!o)return;
 const t=today(),x=o.m,m={n:x.n,k:+x.k||0,p:+x.p||0,f:+x.f||0,c:+x.c||0,h:new Date().getHours()};S.meals=S.meals||{};(S.meals[t]=S.meals[t]||[]).push(m);addTot(m,1);S.fd=S.fd||{};save();try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}render();try{evalDay()}catch(_){}
 toastUndo(`${x.n} added to ${dLbl(t)}.`,()=>{const L=S.meals[t],i=L.lastIndexOf(m);if(i>=0){L.splice(i,1);addTot(m,-1)}save();render()})},true);

/* ---------- 4. welcome back, with nothing to catch up on ---------- */
function lastSeenDay(){const r=realToday();let best=null;Object.keys(S.useD||{}).forEach(k=>{const d=k.split('|')[0];if(d<r&&(!best||d>best))best=d});return best}
const WB={gap:0};try{const l=lastSeenDay();WB.gap=l?dGap(realToday(),l):0}catch(_){}
function wbShow(){if(!S.user||!S.setup||!S.setup.done||WB.gap<3||S.wbDay===realToday())return false;S.wbDay=realToday();save();
 const g=WAT().glass;sheet(`<h2>Welcome back</h2><p class="sm">Good to see you. There’s nothing to catch up on: pick up wherever you like, and today counts from your first log.</p>
 <button class="btn big on" data-a="wbw" data-i="${g}">Log a glass of water</button><button class="btn big" data-a="wbm">Log something I’ve eaten</button><button class="btn big" data-a="shx">Just look around</button>`);return true}
window.addEventListener('click',e=>{const el=e.target.closest('[data-a=wbw],[data-a=wbm],[data-a=stk]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();const a=el.dataset.a;
 if(a==='stk')return stkSheet();sheet(null);if(a==='wbw')watAdd(+el.dataset.i);else{tab='diet';render();setTimeout(()=>{const c=[...document.querySelectorAll('#app .card h2')].find(h=>h.textContent==='Log a meal');c&&c.scrollIntoView({block:'start',behavior:'smooth'})},120)}},true);

/* ---------- 5 and 7. a weekly check-in: three honest numbers, one win, one thing to try, one focus ---------- */
const FOC={log:{n:'Log something every day',p:'Any meal, drink or workout counts.',goal:7,u:'days'},water:{n:'Hit your water goal',p:'5 days this week.',goal:5,u:'days'},protein:{n:'Hit your protein goal',p:'5 days this week.',goal:5,u:'days'},train:{n:'Train as planned',p:'Every planned session this week.',goal:0,u:'sessions'}};
const monOf=d=>addDays(d,-((new Date(d+'T12:00').getDay()+WKO)%7));
function wkStats(mon){const g=S.setup||{};let sh=0,wo=0,wa=0,pr=0,n=0;for(let i=0;i<7;i++){const d=addDays(mon,i);if(d>realToday())break;n++;if(showed(d))sh++;if((S.fd||{})[d])wo++;if(watOn(d)>=watGoal(d))wa++;const m=(S.macros||{})[d]||{};if(+g.p&&+m.p>=+g.p)pr++}
 let pl=0;for(let i=0;i<7;i++){const d=addDays(mon,i);if((S.sch||{})[d]&&S.sch[d]!=='rest')pl++}if(!pl){const p=typeof activePlan==='function'&&activePlan();pl=p?+p.perWeek||0:+g.freq||0}
 return{sh,wo,wa,pr,n,pl}}
function focGoal(k,st){return k==='train'?Math.max(1,st.pl||3):FOC[k].goal}
function focProg(k,st){return k==='log'?st.sh:k==='water'?st.wa:k==='protein'?st.pr:st.wo}
function wkDue(){const r=realToday(),now=new Date(),dow=(now.getDay()+WKO)%7;let target;
 if(dow===6&&now.getHours()>=17)target=addDays(monOf(r),7);else target=monOf(r);
 const last=addDays(target,-7);if((S.wkSeen||'')>=target)return null;
 // only once there's a real week to look back on
 const st=wkStats(last);if(st.sh<3)return null;return{target,last,st}}
function wkSheet(w){w=w||wkDue();if(!w)return false;S.wkSeen=w.target;save();const st=w.st,g=S.setup||{};
 const wins=[];if(st.sh>=7)wins.push(`You logged something every day.`);if(st.pl&&st.wo>=st.pl)wins.push(`Every planned workout done.`);if(st.wa>=5)wins.push(`Water goal hit on ${st.wa} days.`);if(+g.p&&st.pr>=4)wins.push(`Protein goal hit on ${st.pr} days.`);if(!wins.length&&st.wo)wins.push(`${st.wo} workout${st.wo>1?'s':''} done.`);if(!wins.length)wins.push(`You showed up on ${st.sh} days.`);
 const opts=[['water',st.wa/7],['protein',+g.p?st.pr/7:1],['log',st.sh/7],['train',st.pl?st.wo/st.pl:1]].sort((a,b)=>a[1]-b[1]),sug=opts[0][0];
 const tip={water:'Water was the lowest this week. Keeping a bottle where you work is the simplest fix.',protein:'Protein was the hardest to hit. A protein-heavy breakfast makes the rest of the day easier.',log:'A few days had nothing logged. Even one glass of water keeps the day counted.',train:'Some planned sessions slipped. Moving one to your best day is easier than adding a new one.'}[sug];
 const cur=(S.focus&&S.focus.wk===w.target)?S.focus.k:sug;
 sheet(`<h2>${w.target>realToday()?'Your week, wrapped up':'A fresh week'}</h2><p class="sm" style="margin-bottom:0">Last week in three numbers.</p>
 <div class="wkr"><div><b>${st.sh}<span style="font-size:14px;color:var(--dim)">/7</span></b><small>days logged</small></div><div><b>${st.wo}${st.pl?`<span style="font-size:14px;color:var(--dim)">/${st.pl}</span>`:''}</b><small>workouts</small></div><div><b>${st.wa}<span style="font-size:14px;color:var(--dim)">/7</span></b><small>water goal days</small></div></div>
 <p class="sm"><b>Best part:</b> ${esc(wins[0])}</p><p class="sm"><b>One thing to try:</b> ${esc(tip)}</p>
 <p class="sm" style="margin:14px 2px 0"><b>Pick one focus for this week</b></p><div class="fopt">${Object.entries(FOC).filter(([k])=>k!=='protein'||+g.p).map(([k,f])=>`<button class="${cur===k?'on':''}" data-a="wkf" data-i="${k}" data-w="${w.target}"><span><b>${f.n}</b><small>${k==='train'?`${focGoal(k,wkStats(w.target))} sessions this week.`:f.p}</small></span>${cur===k?'<span aria-hidden="true">✓</span>':''}</button>`).join('')}</div>
 <button class="btn big on" data-a="wkok" data-i="${cur}" data-w="${w.target}">Start the week</button><button class="glink" data-a="wkno" style="display:block;margin:8px auto 0">No focus this week</button>`);return true}
window.addEventListener('click',e=>{const el=e.target.closest('[data-a=wkf],[data-a=wkok],[data-a=wkno],[data-a=wfoc]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();const a=el.dataset.a;
 if(a==='wfoc'){const mon=monOf(realToday());return wkSheet({target:mon,last:addDays(mon,-7),st:wkStats(addDays(mon,-7))})}
 if(a==='wkf'){document.querySelectorAll('#sheet [data-a=wkf]').forEach(b=>{b.classList.toggle('on',b===el);const m=b.querySelector('span[aria-hidden]');if(m&&b!==el)m.remove()});if(!el.querySelector('span[aria-hidden]'))el.insertAdjacentHTML('beforeend','<span aria-hidden="true">✓</span>');const ok=$('#sheet [data-a=wkok]');if(ok)ok.dataset.i=el.dataset.i;return}
 if(a==='wkok'){S.focus={wk:el.dataset.w,k:el.dataset.i};save();sheet(null);render();toast('Focus set. It sits on Home all week.');return}
 if(a==='wkno'){S.focus=null;save();sheet(null);render()}},true);
function focusBar(){const f=S.focus,mon=monOf(realToday());if(!f||f.wk!==mon||!FOC[f.k])return'';const st=wkStats(mon),g=focGoal(f.k,st),n=Math.min(g,focProg(f.k,st)),left=g-n;
 // goal gradient: start the bar with a small head start, and talk about what's left once past halfway
 const pct=Math.min(100,Math.max(6,n/g*100));const sub=n>=g?'Done for this week. Nicely done.':n/g>=.5?`${left} to go`:`${n} of ${g} ${FOC[f.k].u}`;
 return`<button class="wfoc" data-a="wfoc"><span style="flex:1"><b>This week: ${esc(FOC[f.k].n.toLowerCase())}</b><small>${sub}</small></span><span class="bar"><i style="width:${pct}%"></i></span></button>`}
{const _r=render;render=function(){_r.apply(this,arguments);try{mealStamp();if(tab==='home'&&!ED){const g=$('#app .grid');const fb=focusBar();if(g&&fb&&!$('#app .wfoc'))g.insertAdjacentHTML('beforebegin',fb)}}catch(_){}}}

/* ---------- 6. coffee and tea count towards water ---------- */
const DVOL={espresso:[30],americano:[250,350],flatwhite:[180],latte:[300,380],cappuccino:[220,280],mocha:[280,360],iced:[300],filter:[250],coldbrew:[250],instant:[250],tea:[250,350],green:[250],matcha:[300,380]};
{const _dc=daCalc;daCalc=function(a){const v=_dc.apply(this,arguments),x=a||DA;if(x&&(x.cat==='coffee'||x.cat==='tea')&&DVOL[x.type]){const z=DVOL[x.type];v.ml=z[Math.min(x.size||0,z.length-1)]}return v}}
{const _ca=cafAdd;cafAdd=function(x){_ca.apply(this,arguments);try{if(x&&x.ml){const L=cafLog(today()),e=L[L.length-1];if(e&&!e.ml){e.ml=x.ml;save();render();if(FS)fsr()}}}catch(_){}}}
const cafWat=d=>WAT().cafw===false?0:cafLog(d||today()).reduce((a,x)=>a+(+x.ml||0),0);
{const _w=watOn;watOn=d=>_w(d)+cafWat(d)}
{const _wv=waterV;waterV=function(){const h=_wv.apply(this,arguments),c=cafWat(),on=WAT().cafw!==false;
 return h+`<div class="card fset"><div class="npr"><div><b>Count coffee and tea</b><small>${on?(c?`Today’s total includes ${L1(c)} L from coffee and tea.`:'Coffee and tea you log will count towards your water.'):'Only water you log counts.'} Moderate coffee hydrates about as well as water.</small></div><button class="tg ${on?'on':''}" data-a="cafw" role="switch" aria-checked="${on}" aria-label="Count coffee and tea towards water"></button></div></div>`}}
window.addEventListener('click',e=>{const el=e.target.closest('[data-a=cafw]');if(!el)return;e.stopImmediatePropagation();const w=WAT();w.cafw=w.cafw===false?true:false;save();render();if(FS)fsr()},true);

/* ---------- the right moment for each: after the opening, one at a time, never over something else ---------- */
setInterval(()=>{if(!S.user||!S.setup||!S.setup.done||document.hidden||$('#splash,#sheet,#wn,#req,#lx2,#wr,#aw,#fs,#tour,#bed,#imp,#sc')||ED||AW||TU!=null)return;
 if(wbShow())return;wkSheet()},2500);
