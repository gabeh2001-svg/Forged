/* ===== v40: inviting large widgets, calmer editing (solid lifted card, one-tap Done with a wave), edit mode only edits ===== */
(function(){const st=document.createElement('style');st.textContent=`
.wd.lift{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:color-mix(in srgb,var(--g1) 10%,#1b1f2b)!important;opacity:1!important}
.wd.lift *{backdrop-filter:none!important;-webkit-backdrop-filter:none!important}
.edit .wd{will-change:transform}
.wdsnap{z-index:71;background:transparent;border-style:dashed}
.wd.tall>.c{display:flex;flex-direction:column;height:100%}
.wd.tall{position:relative;overflow:hidden}
.wd.tall::after{content:'';position:absolute;left:0;right:0;bottom:0;height:46px;pointer-events:none;opacity:.5;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 46' preserveAspectRatio='none'%3E%3Cpath d='M0 26 C50 14 100 14 150 24 S250 36 300 24 S370 12 400 20 L400 46 L0 46Z' fill='white' fill-opacity='.05'/%3E%3Cpath d='M0 34 C60 24 110 26 170 34 S280 42 330 32 S380 26 400 30 L400 46 L0 46Z' fill='white' fill-opacity='.04'/%3E%3C/svg%3E") bottom/100% 100% no-repeat}
.edit .wd.tall{overflow:visible}
.wbig{flex:1;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:6px;padding:6px 4px 30px}
.wbig .wic{width:52px;height:52px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.1);margin-bottom:4px}
.wbig .wic svg{width:26px;height:26px}
.wbig b.t{font-size:20px;line-height:1.2}
.wbig .sm{max-width:260px;margin:0}
.wbig .btn{margin-top:8px}
.wbl{display:flex;flex-direction:column;gap:6px;width:100%;text-align:left;margin:4px 0 2px}
.wbl div{display:flex;justify-content:space-between;gap:10px;padding:8px 10px;border-radius:12px;background:rgba(255,255,255,.07);font-size:14px}
.wbl div span:last-child{color:var(--dim);white-space:nowrap}
.mbig{display:flex;align-items:center;gap:16px;width:100%}
.mbig .ring2{width:104px;height:104px;flex:none}
.mbars{flex:1;display:flex;flex-direction:column;gap:9px;text-align:left}
.mbars .l{display:flex;justify-content:space-between;font-size:13px}.mbars .l span{color:var(--dim)}
.mbars .bar{height:7px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden;margin-top:3px}.mbars .bar i{display:block;height:100%;border-radius:99px;background:#fff}
#app button[data-a=edone].nudge{animation:dnudge .5s var(--e-spring)}
@keyframes dnudge{0%,100%{transform:translateX(-50%)}30%{transform:translateX(-50%) scale(1.08)}60%{transform:translateX(-50%) scale(.97)}}`;document.head.appendChild(st)})();
const WI={moon:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
 lift:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12"/></svg>',
 plate:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="13" r="7"/><path d="M12 3v3M8 4l1 2M16 4l-1 2"/></svg>',
 bag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="8" width="16" height="12" rx="3"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>'};
const wkName=d=>new Date(d+'T12:00').toLocaleDateString('en-GB',{weekday:'long'});
function nextSession(){const p=activePlan();if(!p||!p.days.length)return null;try{ensureSched()}catch(_){}for(let k=1;k<=14;k++){const d=addDays(today(),k),v=S.sch&&S.sch[d];if(v!=null){const day=p.days[v%p.days.length];return{d,name:day&&day.name||'Workout'}}}return null}
function bigWork(){const p=activePlan(),t=today();try{ensureSched()}catch(_){}
 if(!p)return`<h2>Today’s workout</h2><div class="wbig"><div class="wic">${WI.lift}</div><b class="t">Build your first plan</b><p class="sm">Add your workout days once, and Swell fills your week and guides every set.</p><button class="btn on" data-a="tab" data-i="plan">Create a plan</button></div>`;
 const v=S.sch&&S.sch[t];
 if(v==null){const n=nextSession();return`<h2>Rest day</h2><div class="wbig"><div class="wic">${WI.moon}</div><b class="t">Recovery counts too</b><p class="sm">${n?`Next up: <b style="color:#fff">${esc(n.name)}</b> ${n.d===addDays(t,1)?'tomorrow':'on '+wkName(n.d)}.`:'No workout planned today.'}</p><button class="btn" data-a="awgo">Start one anyway</button></div>`}
 const d=p.days[v%p.days.length];if(!d)return null;const ex=d.ex||[],show=ex.slice(0,5);
 return`<h2>${esc(d.name)}</h2><div class="wbig" style="justify-content:flex-start;padding-top:2px"><div class="wbl">${show.map(e=>`<div><span>${esc(e.n)}</span><span>${e.s?e.s+' × ':''}${esc(String(e.v||''))}${e.t&&/Reps/.test(e.t)?' reps':''}</span></div>`).join('')}${ex.length>show.length?`<p class="sm" style="margin:2px 2px 0">and ${ex.length-show.length} more</p>`:''}</div><button class="btn big on" data-a="awgo" style="width:100%">Start workout</button></div>`}
function bigMacros(){const m=S.macros[today()]||{},g=S.setup,has=['k','p','f','c'].some(k=>+m[k]>0);
 if(!has)return`<h2>Macros</h2><div class="wbig"><div class="wic">${WI.plate}</div><b class="t">Nothing logged yet today</b><p class="sm">Log your first meal and your rings start filling. Scan a label to do it in seconds.</p><button class="btn on" data-a="godiet">Log a meal</button></div>`;
 const pc=k=>g[k]>0?Math.min(1,(+m[k]||0)/g[k]):0,kc=Math.round(+m.k||0),left=Math.max(0,Math.round((+g.k||0)-kc)),C=2*Math.PI*21;
 const ring=`<svg class="ring2" viewBox="0 0 50 50"><circle cx="25" cy="25" r="21" fill="none" stroke="rgba(255,255,255,.14)" stroke-width="5"/><circle cx="25" cy="25" r="21" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="${(pc('k')*C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 25 25)"/><text x="25" y="24" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">${kc}</text><text x="25" y="32" text-anchor="middle" font-size="5" fill="rgba(255,255,255,.7)">kcal</text></svg>`;
 const bar=(k,l)=>`<div><div class="l"><b>${l}</b><span>${Math.round(+m[k]||0)} of ${g[k]||'-'}g</span></div><div class="bar"><i style="width:${(pc(k)*100).toFixed(0)}%"></i></div></div>`;
 return`<h2>Macros</h2><div class="wbig"><div class="mbig">${ring}<div class="mbars">${bar('p','Protein')}${bar('f','Fat')}${bar('c','Carbs')}</div></div><p class="sm" style="margin-top:6px">${left?`${left} kcal left today.`:'Calorie goal reached today.'}</p><button class="btn" data-a="godiet">Log a meal</button></div>`}
{const _wd=wd;wd=function(l){if(l&&l.h===2&&l.w===2){let h=null;try{h=l.id==='work'?bigWork():l.id==='macros'?bigMacros():null}catch(_){h=null}if(h)return h}
 let h=_wd.apply(this,arguments);
 if(l&&l.h===2&&l.id==='bring'&&/Nothing to bring/.test(h))h=`<h2 style="font-size:15px;color:var(--dim);font-weight:500">Gym bag</h2><div class="wbig"><div class="wic">${WI.bag}</div><b class="t">Nothing to bring today</b><p class="sm">Add kit to a plan day, like shoes or a belt, and it shows up here on the day.</p></div>`;
 return h}}
{const _r=render;render=function(){_r.apply(this,arguments);try{document.querySelectorAll('#app .grid .wd').forEach(w=>{const L=S.lay.find(x=>x.id===w.dataset.id);w.classList.toggle('tall',!!L&&L.h===2)})}catch(_){}}}
/* edit mode only edits: taps on anything other than Done, remove and add are ignored, and Done gives a little nudge */
const ED_OK='[data-a=edone],[data-a=rmw],[data-a=addw],.mn,#sheet,#tour,#wn,.ftip,.sw-pill';
let EDQUIET=0;
['click'].forEach(t=>window.addEventListener(t,e=>{if(Date.now()<EDQUIET){e.stopImmediatePropagation();e.preventDefault();return}
 if(!ED||tab!=='home')return;if(e.target.closest(ED_OK))return;if(t==='click'){e.stopImmediatePropagation();e.preventDefault();if(!e.target.closest('.grid')){const d=$('#app [data-a=edone]');if(d){d.classList.remove('nudge');void d.offsetWidth;d.classList.add('nudge')}}}},true));
/* Done: one tap, then a small swell runs up the widgets from the bottom and they settle back down */
window.addEventListener('click',e=>{const el=e.target.closest('[data-a=edone]');if(!el||!ED)return;e.stopImmediatePropagation();e.preventDefault();
 ED=false;EDQUIET=Date.now()+450;navigator.vibrate&&navigator.vibrate(8);save();render();
 if(MRM())return;const ws=[...document.querySelectorAll('#app .grid .wd')];if(!ws.length)return;const R=ws.map(w=>w.getBoundingClientRect()),lo=Math.max(...R.map(r=>r.bottom)),hi=Math.min(...R.map(r=>r.top)),span=Math.max(1,lo-hi);
 ws.forEach((w,i)=>{const delay=(lo-R[i].bottom)/span*260;w.animate([{transform:'none'},{transform:'translateY(-9px) scale(1.012)',offset:.38},{transform:'translateY(1.5px) scale(.998)',offset:.72},{transform:'none'}],{duration:620,delay,easing:'cubic-bezier(.37,0,.25,1)'})})},true);
RELEASES.find(r=>r.v==='2026.11.22').items.push({i:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M3 15c3 0 4-3 9-3s6 3 9 3"/>',h:'Bigger widgets, filled in',p:'Large Workout and Macros widgets now show your session, rings and what’s next, with a nudge to get started when the day is still empty.'});
