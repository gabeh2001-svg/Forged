/* ===== v59: edit mode never gets stuck, calendar weeks you can swipe, a cleaner week card, smarter starting widgets, grouped Settings ===== */
(function(){const st=document.createElement('style');st.textContent=`
html,body{overscroll-behavior-y:none}
#splash.sw{margin:0;padding:0;gap:0;top:0;bottom:0;height:auto}#splash.sw .qbg,#splash .qbg{top:-120px;bottom:-220px}
.cal .cw7{gap:2px;margin-top:16px}
.cal .cday{min-height:112px;justify-content:center;gap:7px;padding:10px 0;border-radius:18px}
.cal .cday b{font-size:21px;line-height:1}
.cal .cday small{font-size:13px}
.cal{touch-action:pan-y}
.setg{margin:16px 4px 6px;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--dim)}
.setg:first-child{margin-top:4px}
.wsug{display:inline-block;font-size:10.5px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;background:rgba(143,227,255,.18);color:#bfeeff;border-radius:999px;padding:2px 7px;margin-left:6px;vertical-align:1px}`;document.head.appendChild(st)})();
// the dock: stop the whole page rubber-banding instead of chasing it, which moved and flickered the bar on iPhone
try{const n=$('#app .nav');if(n)n.style.translate=''}catch(_){}

/* ---------- 1. a tip can never cover Done or block edit mode ---------- */
{const _tc=tipCheck;tipCheck=function(){if(ED)return;return _tc.apply(this,arguments)}}
{const _r=render;render=function(){_r.apply(this,arguments);if(ED)document.querySelectorAll('.ftip').forEach(t=>t.remove())}}

/* ---------- 2. Customise look keeps your place in each row when you pick something ---------- */
{const _l=lx2r;lx2r=function(){const o=$('#lx2'),sx=o?[...o.querySelectorAll('.rowx')].map(r=>r.scrollLeft):[],tb=o&&o.querySelector('.tabs .on'),t0=tb&&tb.dataset.i;_l.apply(this,arguments);const n=$('#lx2');if(!n)return;
 const tb2=n.querySelector('.tabs .on');if(sx.length&&tb2&&tb2.dataset.i===t0)n.querySelectorAll('.rowx').forEach((r,i)=>{if(sx[i])r.scrollLeft=sx[i]})}}

/* ---------- 3. date changes slide like tabs: no blank flash when you change week or day ---------- */
let VDFROM=null,VDT=0;
window.addEventListener('click',e=>{const el=e.target.closest('[data-a=wk],[data-a=vd]');if(el){VDFROM=today();VDT=Date.now()}},true);
{const _fa=fxApply;fxApply=function(root,pre,same){if(VDFROM!=null&&Date.now()-VDT>800)VDFROM=null;if(!same&&root&&root.id==='app'&&VDFROM!=null&&!MRM()){const dir=today()>VDFROM?1:today()<VDFROM?-1:0;VDFROM=null;
  [...root.children].forEach(c=>{if(c.classList.contains('nav')||getComputedStyle(c).position==='fixed')return;const isCal=c.classList.contains('cal');
   c.animate(isCal?[{opacity:.55},{opacity:1}]:[{opacity:.4,transform:`translateX(${dir*14}px)`},{opacity:1,transform:'none'}],{duration:isCal?180:240,easing:'cubic-bezier(.2,.8,.2,1)'})});
  const w=$('#app .cal .cw7');if(w&&dir)w.animate([{opacity:.3,transform:`translateX(${dir*28}px)`},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.8,.2,1)'});return}
 return _fa.apply(this,arguments)}}
// swipe the week card left or right to move a week at a time; dragging a workout pill still moves the workout
{let sw=null;
 document.addEventListener('touchstart',e=>{return sw=null;/* replaced by the gliding swipe in v61 */const c=e.target.closest('#app .cal');if(!c||e.touches.length!==1||e.target.closest('.chipw,button'))return sw=null;const t=e.touches[0];sw={x:t.clientX,y:t.clientY,t:Date.now()}},{passive:true});
 document.addEventListener('touchmove',e=>{if(!sw)return;const t=e.touches[0],dx=t.clientX-sw.x,dy=t.clientY-sw.y;if(Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>10){sw=null;return}
  if(Math.abs(dx)>12&&e.cancelable)e.preventDefault();if(Math.abs(dx)>46&&Math.abs(dx)>Math.abs(dy)*1.5){const b=$(`#app .cal [data-a=wk][data-i="${dx<0?7:-7}"]`);sw=null;if(b){try{navigator.vibrate&&navigator.vibrate(6)}catch(_){}b.click()}}},{passive:false});
 document.addEventListener('touchend',()=>{sw=null},{passive:true})}
// the how-to text lives in the tour and a tip, so the week card is just your week
{const _h=home;home=function(){return _h.apply(this,arguments).replace(/<p class="sm" style="margin:8px 0 0">Each pill is that day’s workout[^<]*<\/p>/,'').replace(/<p class="sm" style="margin:8px 0 0">Circle: diet[^<]*<\/p>/,'')}}
TIPS.push({id:'calsw',t:'home',q:'.cal',w:2,u:1,ok:()=>!!activePlan(),h:'Your week',p:'Swipe the week left or right to see other weeks. Hold a workout and drag it to another day to move it. Dots show food (circle) and training (square).'});
TIPS.sort((a,b)=>(b.w||2)-(a.w||2));

/* ---------- 4. starting widgets for new people, and suggestions for the rest ---------- */
// Apple's guidance: a widget should show what people come back to most. For Swell that's today's food and the day's
// small habits, so new people start with Macros, Water, Sleep, what's coming up and their goal. Everything else waits in
// the add list, with the ones their own behaviour points to marked Suggested.
if(!S.lay)S.lay=[{id:'macros',w:2,h:1},{id:'water',w:1,h:1},{id:'sleep',w:1,h:1},{id:'next',w:1,h:1},{id:'goal',w:1,h:1}];
function wSug(id){const days=k=>Object.keys(S[k]||{}).length;try{
 if(id==='caf')return typeof coffeeMeals==='function'&&coffeeMeals()>=2;
 if(id==='water')return days('water')>=1;if(id==='sleep')return days('sleep')>=1||!!(S.slp&&S.slp.bed);
 if(id==='supp')return((S.supps||[]).length>0)||days('supl')>0;if(id==='macros')return days('meals')>=2;
 if(id==='bring')return!!activePlan()&&(S.plans||[]).some(p=>(p.days||[]).some(d=>(d.ex||[]).length>2));if(id==='next')return!!activePlan();if(id==='work')return false;if(id==='goal')return false}catch(_){}return false}
{const _h=home;home=function(){let h=_h.apply(this,arguments);if(!ED)return h;
 // in edit mode, the add buttons are sorted with suggestions first
 return h.replace(/<div class="chips">((?:<button class="chip" data-a="addw" data-i="[^"]+">[^<]*<\/button>)+)<\/div>/,(m,inner)=>{const B=[...inner.matchAll(/<button class="chip" data-a="addw" data-i="([^"]+)">([^<]*)<\/button>/g)].map(x=>({id:x[1],t:x[2],s:wSug(x[1])}));
  B.sort((a,b)=>b.s-a.s);let k=0;B.forEach(x=>{if(x.s&&++k>2)x.s=false});return`<div class="chips">${B.map(x=>`<button class="chip" data-a="addw" data-i="${x.id}">${x.t}${x.s?'<span class="wsug">Suggested</span>':''}</button>`).join('')}</div>`})}}

/* ---------- 5. Settings grouped under headings, with short status lines ---------- */
// Grouping by task ("what am I trying to change?") follows card-sorting practice; status lines say the current value only.
const SETG=[['Your plan and goals',['estopen','trsheet','wkend','setunit']],['Look and feel',['lxopen','glint','tipst']],['Notifications',['npopen']],['Your data',['bkup','rspick','impimg']],['Help',['tour']]];
function setGroup(){try{const L=document.querySelector('#sheet .setl');if(!L)return;L.querySelectorAll(':scope > p.setg').forEach(x=>x.remove());
 const btn=a=>L.querySelector(`:scope > [data-a="${a}"]`),used=new Set(),frag=document.createDocumentFragment();
 SETG.forEach(([t,ids])=>{const bs=ids.map(btn).filter(Boolean);if(!bs.length)return;const hd=document.createElement('p');hd.className='setg';hd.textContent=t;frag.appendChild(hd);bs.forEach(b=>{used.add(b);frag.appendChild(b)})});
 const rest=[...L.children].filter(c=>c.matches('button')&&!used.has(c));if(rest.length){const hd=document.createElement('p');hd.className='setg';hd.textContent='More';frag.appendChild(hd);rest.forEach(b=>frag.appendChild(b))}
 L.prepend(frag);
 // keep each status line to the current value
 [['setunit',s=>s.replace(/^Currently\s+/i,'').replace(/\.\s*Tap to switch\.?$/i,'')],['tipst',s=>s.split('.')[0]],['wkend',s=>s.split('.')[0]],['bkup',s=>s.split('. ')[0]]].forEach(([a,f])=>{const sm=L.querySelector(`[data-a="${a}"] small`);if(sm)sm.textContent=f(sm.textContent).replace(/^./,c=>c.toUpperCase())})}catch(_){}}
{const _sh=sheet;sheet=function(h){const r=_sh.apply(this,arguments);if(document.querySelector('#sheet .setl')){setGroup();queueMicrotask(setGroup);setTimeout(setGroup,0);setTimeout(setGroup,80)}return r}}

/* ---------- 6. found in testing: numbers people type are checked before they're saved ---------- */
// Forgiving input (accept "12,5" as 12.5, trim spaces) with a clear message for anything impossible, rather than saving it
// silently as 0 or a negative number (error prevention, Nielsen's heuristic 5).
const numIn=v=>{if(v==null)return NaN;const s=String(v).trim().replace(/\s/g,'').replace(',','.');if(s==='')return 0;return/^-?\d*\.?\d+$/.test(s)?+s:NaN};
function mealProblem(m){const f=[['k','Calories',10000],['p','Protein',1000],['f','Fat',1000],['c','Carbs',1500]];
 for(const [k,n,max] of f){const v=numIn(m[k]);if(isNaN(v))return`${n} needs to be a number.`;if(v<0)return`${n} can’t be below zero.`;if(v>max)return`${n} looks too high for one meal. Check the number.`}return''}
window.addEventListener('click',e=>{const el=e.target.closest('[data-a=addm]');if(!el||typeof M==='undefined')return;
 // read what's in the boxes now, in case a value hasn't been picked up yet
 document.querySelectorAll('#app [data-b^="M."]').forEach(i=>{const k=i.dataset.b.slice(2);M[k]=i.value});
 const pr=mealProblem(M);if(pr){e.stopImmediatePropagation();e.preventDefault();toast(pr);const k=pr.startsWith('Cal')?'k':pr.startsWith('Pro')?'p':pr.startsWith('Fat')?'f':'c',i=$(`#app [data-b="M.${k}"]`);if(i){i.focus();i.animate&&i.animate([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(0)'}],{duration:260})}return}
 ['k','p','f','c'].forEach(k=>{if(M[k]!==''&&M[k]!=null)M[k]=numIn(M[k])});if(M.n)M.n=String(M.n).trim().slice(0,80)},true);
// every number box has a sensible range; out-of-range values are pulled back when you leave the box (found by fuzzing)
const NUMR={'macro.k':[0,20000],'macro.p':[0,2000],'macro.f':[0,2000],'macro.c':[0,2000],'setup.k':[0,20000],'setup.p':[0,2000],'setup.f':[0,2000],'setup.c':[0,2000],
 'EST.w':[20,800],'setup.w':[20,800],'EST.age':[13,110],'X.w':[0,1500],'X.s':[1,30],'X.v':[0,999],'D.total':[1,14],'D.perWeek':[1,7],'setup.freq':[1,7],'setup.thr':[1,100]};
Object.assign(NUMR,{hcm:[50,250],hft:[1,8],hin:[0,11],'da.mg':[0,1000],'da.kcal':[0,3000],'N.s':[1,50],'N.m':[0,30],'N.c':[0,59],'rt.m':[0,30],'rt.s':[0,59],'rt.ms':[0,999]});
window.addEventListener('change',e=>{const t=e.target,d=t&&t.dataset;if(!d)return;const r=NUMR[d.b||(d.da?'da.'+d.da:d.rt?'rt.'+d.rt:'hcm' in d?'hcm':'hft' in d?'hft':'hin' in d?'hin':'')];if(!r||t.value==='')return;const v=numIn(t.value);
 if(isNaN(v)){t.value='';return}const c=Math.min(r[1],Math.max(r[0],v));if(c!==v){t.value=c;if(d.da||d.rt)t.dispatchEvent(new Event('input',{bubbles:true}));toast(c===r[1]?`That’s more than ${r[1]}, so it’s been set to ${r[1]}.`:`That can’t be below ${r[0]}, so it’s been set to ${r[0]}.`)}},true);
// bottle and glass sizes and the caffeine guide stay within sensible limits
document.addEventListener('change',e=>{const t=e.target;if(!t.matches)return;
 if(t.matches('[data-wb=ml]')){const v=Math.round(numIn(t.value));const c=isNaN(v)?750:Math.max(100,Math.min(3000,v));if(c!==v){t.value=c;toast('Bottle size set to '+c+' ml.')}WAT().btl.ml=c;save()}
 if(t.matches('[data-clim]')){const v=numIn(t.value);if(t.value.trim()==='')return;const c=isNaN(v)?null:Math.max(50,Math.min(1000,Math.round(v)));CAFP().lim=c;if(c!==v)t.value=c||'';save();try{render();if(FS)fsr()}catch(_){}}},true);
{const _wa=watAdd;watAdd=function(ml){ml=Math.round(+ml||0);if(!ml||Math.abs(ml)>5000)return;return _wa.call(this,ml)}}
try{const w=WAT();if(!(w.btl.ml>=100&&w.btl.ml<=3000))w.btl.ml=750;const c=CAFP();if(c.lim!=null&&!(c.lim>=50&&c.lim<=1000))c.lim=null}catch(_){}
// long names wrap instead of running off the card, and tips belong to the tab they were shown on
(function(){const st=document.createElement('style');st.textContent=`#app .sr b,#app .sr .in b,#app .card h2,#sheet b{overflow-wrap:anywhere}`;document.head.appendChild(st)})();
{let lastTab=tab;const _r=render;render=function(){_r.apply(this,arguments);if(tab!==lastTab){lastTab=tab;document.querySelectorAll('.ftip').forEach(t=>t.remove())}}}
// meal names typed into the form are capped so lists stay tidy
document.addEventListener('focusin',e=>{const t=e.target;if(t.matches&&t.matches('[data-b="M.n"]')&&!(t.maxLength>0))t.maxLength=80});
/* ---------- v60: pop-ups have a pull-down handle and close with a slide instead of vanishing ---------- */
// Research: Firefox's Acorn iOS bottom-sheet guidance: "Always provide both a grabber and a close button when possible";
// sheets "can be dismissed by either swiping down, tapping outside" (acorn.firefox.com). eBay Playbook lists the drag handle as
// part of the sheet anatomy and "swiping downwards" as a standard dismissal (playbook.ebay.com/design-system/components/bottom-sheet).
// The Close button stays. Dismissal follows the finger (direct manipulation) and is decided by distance or flick speed.
(function(){const st=document.createElement('style');st.textContent=`
#sheet .mwc{padding-top:0}
#sheet .shg{position:sticky;top:0;z-index:3;display:flex;justify-content:center;align-items:center;height:28px;margin:0 -18px 4px;background:rgba(22,26,40,.96);border-radius:26px 26px 0 0;touch-action:none;cursor:grab}
#sheet .shg i{display:block;width:40px;height:5px;border-radius:3px;background:rgba(255,255,255,.34)}
#sheet .mwc.drag{animation:none!important;transition:none!important}
#sheetx{position:fixed;inset:0;z-index:66;pointer-events:none}
#sheetx .mwb{position:absolute;inset:0}
`;document.head.appendChild(st)})();
{const _s=sheet;sheet=function(h){const o=$('#sheet');
 if(!h){if(o)shClose(o);GF=null;return}
 _s.apply(this,arguments);const c=$('#sheet .mwc');if(c&&!c.querySelector(':scope > .shg')){const g=document.createElement('div');g.className='shg';g.setAttribute('aria-hidden','true');g.innerHTML='<i></i>';c.prepend(g)}}}
// slide the card down and fade the backdrop, then remove it; renamed first so a new pop-up can open straight away
function shClose(o,fromY){const c=o.querySelector('.mwc'),b=o.querySelector('.mwb');
 if(!c||matchMedia('(prefers-reduced-motion: reduce)').matches){o.remove();return}
 const r=c.getBoundingClientRect(),cs=getComputedStyle(c),bs=b?getComputedStyle(b):null;
 Object.assign(c.style,{position:'fixed',left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',margin:'0',background:cs.backgroundColor,animation:'none'});
 if(b&&bs)Object.assign(b.style,{background:bs.backgroundColor,backdropFilter:bs.backdropFilter,webkitBackdropFilter:bs.backdropFilter,animation:'none'});
 o.id='sheetx';o.querySelectorAll('[id],[data-a],[data-b]').forEach(n=>{n.removeAttribute('id');delete n.dataset.a;delete n.dataset.b});const y0=fromY||0,dist=innerHeight-r.top+20;
 const a=c.animate([{transform:`translateY(${y0}px)`},{transform:`translateY(${dist}px)`}],{duration:Math.max(160,280*(1-y0/dist)),easing:'cubic-bezier(.4,0,.9,.6)',fill:'forwards'});
 b&&b.animate([{opacity:getComputedStyle(b).opacity},{opacity:0}],{duration:260,fill:'forwards'});
 const done=()=>o.remove();a.onfinish=done;setTimeout(done,500)}
// pull down on the handle, or anywhere once the pop-up is scrolled to the top
document.addEventListener('pointerdown',e=>{const c=e.target.closest('#sheet .mwc');if(!c||e.button>0)return;
 const onG=!!e.target.closest('.shg');if(!onG&&(c.scrollTop>0||e.target.closest('input,textarea,select,.rowx,.chips,[type=range],.sr,canvas')))return;
 const o=c.parentElement,b=o.querySelector('.mwb'),y0=e.clientY,x0=e.clientX,t0=performance.now();let dy=0,on=false,last=[[t0,y0]];
 const mv=ev=>{const d=ev.clientY-y0;if(!on){if(Math.abs(ev.clientX-x0)>12&&Math.abs(ev.clientX-x0)>Math.abs(d))return end(null,true);if(d<6&&!onG)return;if(d<0&&!onG)return end(null,true);on=true;c.classList.add('drag');try{c.setPointerCapture(e.pointerId)}catch(_){}}
  dy=Math.max(0,d)+(d<0?d/6:0);c.style.transform=`translateY(${dy}px)`;if(b)b.style.opacity=String(Math.max(.15,1-dy/500));last.push([performance.now(),ev.clientY]);if(last.length>5)last.shift();ev.cancelable&&ev.preventDefault()};
 const end=(ev,cancel)=>{['pointermove','pointerup','pointercancel'].forEach(t=>document.removeEventListener(t,t==='pointermove'?mv:end));if(!on||cancel)return;
  const [ta,ya]=last[0],v=(last[last.length-1][1]-ya)/Math.max(1,performance.now()-ta);c.classList.remove('drag');
  if(dy>Math.min(140,c.offsetHeight*.3)||v>.6){swd=Date.now();if(typeof EST!=='undefined')EST=null;GF=null;shClose(o,dy)}
  else{c.animate([{transform:`translateY(${dy}px)`},{transform:'translateY(0)'}],{duration:320,easing:'cubic-bezier(.3,1.3,.5,1)'});c.style.transform='';if(b){b.style.transition='opacity .3s';b.style.opacity='';setTimeout(()=>b.style.transition='',320)}}};
 document.addEventListener('pointermove',mv,{passive:false});document.addEventListener('pointerup',end);document.addEventListener('pointercancel',end)});
{const R=RELEASES.find(r=>r.v==='2026.11.23');if(R)R.items.push(
 {i:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M9 15l-2 0M17 15h-2"/>',h:'Swipe through weeks',p:'Swipe the calendar on Home left or right to move a week at a time. Tap a day to see it.'},
 {i:'<path d="M9 5h6"/><rect x="4" y="3" width="16" height="18" rx="4"/>',h:'Pull down to close',p:'Pop-ups like Settings now have a handle at the top. Pull it down to close, or keep using Close. Settings is grouped into sections too.'})}
// stop the page underneath from scrolling while a pop-up is being pulled
document.addEventListener('touchmove',e=>{if(document.querySelector('#sheet .mwc.drag'))e.preventDefault()},{passive:false});

/* ---------- v61: calendar glide, hold anywhere in the widget area, calmer dock, one Today card, smoother tab pill ---------- */
// Research behind this block:
// - Dock: Apple HIG Materials: "Thicker materials, which are more opaque, can provide better contrast for text"; the regular glass
//   "blurs and adjusts the luminosity of background content to maintain legibility" (developer.apple.com/design/human-interface-guidelines/materials).
// - Tab pill: Material motion guidance puts mobile transitions at about 300 ms, large ones at 375 ms, and warns over 400 ms can feel slow
//   (m1.material.io/motion/duration-easing.html); Val Head's survey suggests 200 to 500 ms, citing NN/g's 0.1 s / 1 s limits (valhead.com).
//   The jitter came from work, not length: the pill was rebuilt on every render and animated width on the main thread, and iOS drew
//   its grey tap highlight on the button. The pill now lives on one kept dock, moves by transform only, and starts on the tap itself.
// - Calendar: the week follows your finger (direct manipulation) and snaps to the next week past a distance or flick speed, like a paged scroller.
(function(){const st=document.createElement('style');st.textContent=`
*{-webkit-tap-highlight-color:transparent}
#app .nav.nav{background:linear-gradient(180deg,color-mix(in srgb,var(--tone0,#080b13) 70%,transparent),color-mix(in srgb,var(--tone0,#080b13) 86%,transparent))!important;
 backdrop-filter:blur(44px) saturate(120%) brightness(.8)!important;-webkit-backdrop-filter:blur(44px) saturate(120%) brightness(.8)!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.07),0 -10px 30px rgba(0,0,0,.18)}
#app .nav .navhl3{position:absolute;top:0;left:0;border-radius:16px;background:rgba(255,255,255,.16);pointer-events:none;z-index:0;will-change:transform}
#app .nav .navhl2,#app .nav .navhl{display:none}
.cal{overflow:hidden;position:relative}.cal .cw7{will-change:transform;touch-action:pan-y}
.sctiles button{display:block}.sctiles button svg{display:block;margin-bottom:8px}.sctiles button b{display:block;margin-bottom:3px}.sctiles button small{display:block}
#sheet .wks .wkr{margin:10px 0 8px}#sheet .wks .wkr div{padding:10px 6px}#sheet .wks .fopt{gap:6px;margin:8px 0 10px}#sheet .wks .fopt button{padding:10px 14px}
#sheet .wks>p.sm{margin:6px 0 0}#sheet .wks .glink[data-a=wkno]{min-height:44px;padding:10px 16px;margin:4px auto 0!important}
#sheet .mwc{padding-bottom:calc(14px + env(safe-area-inset-bottom,0px))}
#sheet .wks .wkft{position:sticky;bottom:calc(-14px - env(safe-area-inset-bottom,0px));z-index:2;margin:0 -18px calc(-14px - env(safe-area-inset-bottom,0px));padding:22px 18px calc(10px + env(safe-area-inset-bottom,0px));background:linear-gradient(rgba(22,26,40,0),rgba(22,26,40,.97) 22px)}#sheet .wks .wkft .btn{margin:0}
.dpa{display:flex;gap:8px;margin-top:14px}.dpa .btn{flex:1;margin:0;padding:11px 10px;font-size:15px}
#sheet .gtl{display:grid;grid-template-columns:1fr 1fr;gap:10px}#sheet .gtl label{margin:0}
`;document.head.appendChild(st)})();

/* 1. tab pill: one dock that stays, moved by transform only */
let NAVK=null;
const navSig=n=>n.innerHTML.replace(/<i class="navhl\d?"[^>]*><\/i>/g,'').replace(/ class="[^"]*"/g,'').replace(/ aria-current="[^"]*"/g,'');
function navPill(n,b,anim){let hl=n.querySelector(':scope > .navhl3');const nr=n.getBoundingClientRect(),br=b.getBoundingClientRect(),x=br.left-nr.left,y=br.top-nr.top;
 if(!hl){hl=document.createElement('i');hl.className='navhl3';n.prepend(hl);anim=false}
 hl.style.width=br.width+'px';hl.style.height=br.height+'px';const key=b.dataset.i;if(hl.__to===key&&hl.__x===x)return;
 const cur=new DOMMatrix(getComputedStyle(hl).transform);hl.getAnimations().forEach(a=>a.cancel());hl.style.transform=`translate(${x}px,${y}px)`;hl.__to=key;hl.__x=x;
 if(anim===false||MRM()||Math.abs(cur.m41-x)<1)return;
 hl.animate([{transform:`translate(${cur.m41}px,${y}px)`},{transform:`translate(${x}px,${y}px)`}],{duration:400,easing:'cubic-bezier(.25,1,.35,1)'})}
navGlide=function(){let n=document.querySelector('#app .nav');if(!n)return;
 if(NAVK&&NAVK!==n&&navSig(NAVK)===navSig(n)){
  const on=[...n.querySelectorAll('button')].map(b=>[b.className,b.getAttribute('aria-current')]);
  [...NAVK.querySelectorAll('button')].forEach((b,i)=>{if(!on[i])return;b.className=on[i][0];if(on[i][1]==null)b.removeAttribute('aria-current');else b.setAttribute('aria-current',on[i][1])});
  NAVK.className=n.className;n.replaceWith(NAVK);n=NAVK}
 else NAVK=n;
 n.classList.add('glide2');const b=n.querySelector('button.on');if(b)navPill(n,b,true)};
// start the glide on the tap itself, before the new page is built
window.addEventListener('click',e=>{const b=e.target.closest('#app .nav button[data-a=tab]');if(!b||ED)return;const n=b.closest('.nav');try{navPill(n,b,true)}catch(_){}},true);

/* 2. calendar: a paged strip. Last and next week sit either side of this one, already drawn, so the swipe never waits on a redraw.
   The week follows your finger and snaps to the next one past a distance or flick speed; the page only redraws once the new
   week is in place, and what it draws is identical, so nothing visibly changes. (v62: replaces v61's slide-out / redraw / slide-in.) */
let CALSNAP=0;
function calRow(dir){const v0=VD;try{const v=addDays(today(),dir*7);VD=v===realToday()?null:v;const T=document.createElement('template');T.innerHTML=cal2();const r=T.content.querySelector('.cw7');return r?r.outerHTML:''}catch(_){return''}finally{VD=v0}}
function calStrip(c){const w=c.querySelector('.cw7:not(.cwn)');if(!w)return null;if(c.__st&&c.__st.w===w)return c.__st;c.querySelectorAll('.cwn').forEach(x=>x.remove());
 const W=w.offsetWidth+28,mk=d=>{const T=document.createElement('template');T.innerHTML=calRow(d);const n=T.content.firstElementChild;if(!n)return null;n.classList.add('cwn');n.setAttribute('aria-hidden','true');
  n.querySelectorAll('[data-a],[data-mv]').forEach(x=>{x.removeAttribute('data-a');x.removeAttribute('data-mv')});
  Object.assign(n.style,{position:'absolute',left:w.offsetLeft+'px',top:w.offsetTop+'px',width:w.offsetWidth+'px',margin:'0',pointerEvents:'none',transform:`translateX(${d*W}px)`});c.appendChild(n);return n};
 return c.__st={w,W,p:mk(-1),n:mk(1)}}
const calEls=st=>[[st.w,0],[st.p,-1],[st.n,1]].filter(x=>x[0]);
function calSet(st,x){calEls(st).forEach(([e,k])=>{e.style.transform=`translateX(${x+k*st.W}px)`})}
function calGo(dir,from,v){const c=$('#app .cal');if(!c)return;const st=MRM()?null:calStrip(c);
 const commit=()=>{const nv=addDays(today(),dir*7);VDFROM=today();VDT=Date.now();VD=nv===realToday()?null:nv;CALSNAP=1;try{render()}finally{CALSNAP=0}};
 if(!st){commit();return}const x0=from||0,x1=-dir*st.W,dist=Math.abs(x1-x0),dur=v>0?Math.max(180,Math.min(340,dist/Math.max(v,.9)*1.6)):340;
 calEls(st).forEach(([e,k])=>{e.getAnimations().forEach(a=>a.cancel());e.style.transform=`translateX(${x1+k*st.W}px)`});
 const A=calEls(st).map(([e,k])=>e.animate([{transform:`translateX(${x0+k*st.W}px)`},{transform:`translateX(${x1+k*st.W}px)`}],{duration:dur,easing:'cubic-bezier(.2,.8,.25,1)'}));
 c.__busy=1;A[0].onfinish=()=>{c.__busy=0;commit()}}
// arrows use the same strip
window.addEventListener('click',e=>{const b=e.target.closest('#app .cal [data-a=wk]');if(!b||ED)return;e.stopImmediatePropagation();e.preventDefault();const c=b.closest('.cal');if(c&&c.__busy)return;calGo(+b.dataset.i>0?1:-1,0,0)},true);
// the redraw after a swipe draws the same week that's already showing, so the usual date-change fade is skipped for the calendar
{const _fa=fxApply;fxApply=function(root,pre,same){const r=_fa.apply(this,arguments);if(CALSNAP&&root&&root.id==='app'){const c=$('#app .cal');if(c){c.getAnimations().forEach(a=>a.cancel());c.querySelectorAll('*').forEach(x=>x.getAnimations().forEach(a=>a.cancel()))}}return r}}
{let g=null;
 document.addEventListener('touchstart',e=>{g=null;const c=e.target.closest('#app .cal');if(!c||c.__busy||ED||e.touches.length!==1||e.target.closest('.chipw,.mpc,.mpadd,[data-a=wk]'))return;const t=e.touches[0];g={c,x:t.clientX,y:t.clientY,on:false,pts:[[performance.now(),t.clientX]]}},{passive:true,capture:true});
 document.addEventListener('touchmove',e=>{if(!g)return;const t=e.touches[0],dx=t.clientX-g.x,dy=t.clientY-g.y;
  if(!g.on){if(Math.abs(dy)>10&&Math.abs(dy)>Math.abs(dx)){g=null;return}if(Math.abs(dx)<8)return;g.st=calStrip(g.c);if(!g.st){g=null;return}g.on=true;calEls(g.st).forEach(([el])=>el.getAnimations().forEach(a=>a.cancel()))}
  e.cancelable&&e.preventDefault();e.stopImmediatePropagation();g.dx=dx;calSet(g.st,dx);g.pts.push([performance.now(),t.clientX]);if(g.pts.length>6)g.pts.shift()},{passive:false,capture:true});
 const end=()=>{if(!g||!g.on){g=null;return}const {st,dx=0,pts}=g;g=null;swd=Date.now();const [t0,x0]=pts[0],[t1,x1]=pts[pts.length-1],v=(x1-x0)/Math.max(1,t1-t0);
  if(Math.abs(dx)>st.W*.22||(Math.abs(v)>.45&&Math.sign(v)===Math.sign(dx))){try{navigator.vibrate&&navigator.vibrate(6)}catch(_){}calGo(dx<0?1:-1,dx,Math.abs(v))}
  else{calSet(st,0);calEls(st).forEach(([el,k])=>el.animate([{transform:`translateX(${dx+k*st.W}px)`},{transform:`translateX(${k*st.W}px)`}],{duration:320,easing:'cubic-bezier(.3,1.25,.5,1)'}))}};
 document.addEventListener('touchend',end,{passive:true,capture:true});document.addEventListener('touchcancel',end,{passive:true,capture:true})}

/* 3. hold an empty spot in the widget area to rearrange, the same as holding a widget */
document.addEventListener('pointerdown',e=>{if(tab!=='home'||ED||!S.user||e.button>0)return;const gr=e.target.closest('#app .grid');if(!gr||e.target.closest('.wd'))return;
 const x=e.clientX,y=e.clientY,lp=setTimeout(()=>{off();ED=true;try{navigator.vibrate&&navigator.vibrate(15)}catch(_){}render()},800),
 c=ev=>{if(ev.type==='pointermove'&&Math.hypot(ev.clientX-x,ev.clientY-y)<=8)return;clearTimeout(lp);off()},off=()=>['pointermove','pointerup','pointercancel'].forEach(t=>document.removeEventListener(t,c));
 ['pointermove','pointerup','pointercancel'].forEach(t=>document.addEventListener(t,c))});

/* 4. weekly focus sheet: fits on the screen, and "1 session" */
{const _w=wkSheet;wkSheet=function(){const r=_w.apply(this,arguments);const c=$('#sheet .mwc');if(c){c.classList.add('wks');const ok=c.querySelector('[data-a=wkok]'),no=c.querySelector('[data-a=wkno]');if(ok&&no&&!ok.parentElement.classList.contains('wkft')){const f=document.createElement('div');f.className='wkft';ok.before(f);f.append(ok,no)}c.querySelectorAll('.fopt small').forEach(s=>{s.textContent=s.textContent.replace(/^1 sessions/,'1 session')})}return r}}

/* 5. Diet: one Today card. The totals card is folded into Today so far, with Edit goals and Work out my goals for me */
{const _d=diet;diet=function(){const h=_d.apply(this,arguments);try{const T=document.createElement('template');T.innerHTML=h;
  const kids=[...T.content.children],tot=kids.filter(c=>c.matches('.card')).find(c=>{const h=[...c.children].find(x=>x.tagName==='H2'),t=h?h.textContent:'';return/^(Today’s totals|Totals for this day)$/.test(t)});
  const dp=kids.find(c=>c.matches('.card.dp'));
  if(tot&&dp){tot.remove();const a=document.createElement('div');a.className='dpa';a.innerHTML=`<button class="btn" data-a="dgoals">${today()===realToday()?'Edit goals':'Edit totals'}</button><button class="btn" data-a="estopen">Work out my goals</button>`;dp.appendChild(a)}
  return T.innerHTML}catch(_){return h}}}
function dgSheet(){const g=S.setup,t=today(),m=S.macros[t]||{};const f=(k,v,a)=>`<label>${LBL[k][0]} (${LBL[k][1]})<input type="number" inputmode="decimal" ${a} value="${esc(v??'')}"></label>`;
 sheet(`<h2>Goals and totals</h2><p class="sm" style="margin:0 0 6px">Your daily goals</p><div class="gtl">${SZ.map(k=>f(k,g[k],`data-gl="${k}"`)).join('')}</div>
 <p class="sm" style="margin:14px 0 6px">Eaten ${t===realToday()?'today':dLbl(t)}. Meals you log add up here; change a number to correct it.</p><div class="gtl">${SZ.map(k=>f(k,m[k],`data-b="macro.${k}" placeholder="0"`)).join('')}</div>
 <button class="btn big on" data-a="dgsave">Save</button><button class="btn" data-a="estopen" style="width:100%">Work out my goals for me</button>`)}
Object.assign(NUMR,{'gl.k':[0,20000],'gl.p':[0,2000],'gl.f':[0,2000],'gl.c':[0,2000]});
window.addEventListener('change',e=>{const t=e.target;if(!t.dataset||!t.dataset.gl)return;const r=NUMR['gl.'+t.dataset.gl],v=numIn(t.value);if(t.value===''||isNaN(v))return;const c=Math.min(r[1],Math.max(r[0],v));if(c!==v){t.value=c;toast(`That’s been set to ${c}.`)}},true);
window.addEventListener('click',e=>{const el=e.target.closest('[data-a=dgoals],[data-a=dgsave]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();
 if(el.dataset.a==='dgoals'){dgSheet();return}
 document.querySelectorAll('#sheet [data-gl]').forEach(i=>{const v=numIn(i.value);if(i.value!==''&&!isNaN(v)&&v>0)S.setup[i.dataset.gl]=Math.round(v)});
 const t=today();S.macros[t]=S.macros[t]||{};document.querySelectorAll('#sheet [data-b^="macro."]').forEach(i=>{const k=i.dataset.b.slice(6),v=numIn(i.value);S.macros[t][k]=i.value===''?'':(isNaN(v)?0:Math.max(0,v))});
 save();sheet(null);render();try{evalDay()}catch(_){}toast('Saved.')},true);
// the tour and tips point at the new button
[TOUR,FULLTOUR,ESS].forEach(L=>L.forEach(s=>{if(s.q==='[data-a=editgoal]'){s.q='[data-a=dgoals]';s.h='Your goals';s.p='Tap Edit goals to change a target or correct what you’ve eaten.'}
 if(s.h==='Today so far')s.p='Shows how much of your calories and macros you’ve had, with your goals. On a past day it becomes a summary of whether you hit them.'}));
TIPS.forEach(x=>{if(x.q==='[data-a=editgoal]')x.q='[data-a=dgoals]'});

/* 6. scan tiles: shorter lines that fit */
{const _d=diet;diet=function(){return _d.apply(this,arguments).replace('Reads the nutrition table on your phone. Works offline.','Reads the nutrition table, even offline.').replace('Quickest. Needs a signal to look it up.','Quickest. Needs a signal.')}}

/* 7. describe-a-meal example that fits the box: the longest one that fits is used */
const DSCX=['Describe it: large bowl of chilli','Describe it: big bowl of chilli','e.g. large bowl of chilli','e.g. big bowl of chilli'];
function dscFit(){const i=$('#app [data-dsc]');if(!i)return;const c=getComputedStyle(i),w=i.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight)-2;if(w<=0)return;
 const x=(dscFit.cx=dscFit.cx||document.createElement('canvas').getContext('2d'));x.font=`${c.fontWeight} ${c.fontSize} ${c.fontFamily}`;i.placeholder=DSCX.find(t=>x.measureText(t).width<=w)||DSCX[DSCX.length-1]}
{const _r=render;render=function(){_r.apply(this,arguments);if(tab==='diet')try{dscFit()}catch(_){}}}
addEventListener('resize',()=>{try{dscFit()}catch(_){}});

{const R=RELEASES.find(r=>r.v==='2026.11.23');if(R)R.items.push(
 {i:'<path d="M3 12h18M14 5l7 7-7 7"/>',h:'Smoother Home and dock',p:'The week now glides under your finger and snaps to the next one. Hold any empty spot in your widgets to rearrange them. The dock is calmer, and tab changes glide more smoothly.'},
 {i:'<circle cx="12" cy="12" r="8"/><path d="M12 7v5l3 2"/>',h:'One Today card on Diet',p:'Today so far now holds everything: your progress, Edit goals (targets and what you’ve eaten) and Work out my goals.'})}

/* ---------- v62: tidy counts ("1 exercise", not "1 exercises") ---------- */
['home','planner','diet'].forEach(f=>{const o=window[f];if(typeof o!=='function')return;window[f]=function(){return o.apply(this,arguments).replace(/([ >])1 exercises/g,'$11 exercise').replace(/([ >])1 sessions/g,'$11 session')}});
/* ---------- v63: the add-button water fill lives inside the button, so it scrolls with it; deeper blue to match the app ---------- */
(function(){const st=document.createElement('style');st.textContent=`
.wfx.inb{position:absolute;inset:0;z-index:3;border-radius:inherit}
.wfx .wv{background:linear-gradient(180deg,#3f6fe0,#1b3c9e)}`;document.head.appendChild(st)})();
{const _fb=fxBurst;fxBurst=function(el,x,y){if(MRM())return;let b=el&&el.isConnected?el:null;
 if(!b&&FXT2){b=document.querySelector(`[data-a="${FXT2.a}"]${FXT2.i!=null?`[data-i="${CSS.escape(FXT2.i)}"]`:''}`)}
 const r=b&&b.getBoundingClientRect();
 // a button that's gone or off screen keeps the old floating version
 if(!b||!r||!r.width||r.bottom<0||r.top>innerHeight||b.matches('input,select,textarea'))return _fb.apply(this,arguments);
 const n=document.querySelectorAll('body > .wfx').length;_fb.apply(this,arguments);const o=[...document.querySelectorAll('body > .wfx')][n];if(!o)return;
 if(getComputedStyle(b).position==='static')b.style.position='relative';if(getComputedStyle(b).overflow==='visible'){b.style.overflow='hidden';setTimeout(()=>{b.style.overflow=''},1500)}
 o.classList.add('inb');o.style.left=o.style.top=o.style.width=o.style.height='';b.appendChild(o);
 o.querySelector('.wv path')&&o.querySelector('.wv path').setAttribute('fill','#3f6fe0')}}
/* ---------- v64: last time's numbers, personal bests, warm-ups, weight trend and adaptive goals, recipes, fibre ---------- */
// Research behind this block:
// - Progression: ACSM position stand, Progression Models in Resistance Training (2009): "2–10% increase in load be applied when the
//   individual can perform the current workload for one to two repetitions over the desired number". Swell suggests the smallest
//   plate step (about 2.5 kg) once every set last time reached the top of the range, or one rep past a fixed target.
// - Estimated one-rep max: Epley, 1RM = w × (1 + reps/30), only used for sets of 12 reps or fewer.
// - Warm-up: StrengthLog's review of the evidence: a short general warm-up (light cardio, then dynamic moves; static stretching isn't
//   needed) and ramp-up sets on the first heavy lift, e.g. empty bar × 10, then about 45–60% × 5 and 80% × 3; "your last warm-up
//   sets should feel snappy, not tiring". Skippable every time, and can be switched off.
// - Weight trend: The Hacker's Diet (John Walker) exponentially smoothed average, trend = trend + 0.1 × (weigh-in − trend).
// - Energy: about 7,700 kcal per kg of weight change (the 3,500 kcal per lb rule). Hall (2008) shows it overstates the deficit
//   for lean people, so the estimate is labelled as one, needs 2+ weeks of logs and is recalculated every week (MacroFactor's approach).
// - Fibre: SACN Carbohydrates and Health (2015): 30 g a day for adults (16 and over). CoFID AOAC fibre, USDA "Fiber, total dietary".
(function(){const st=document.createElement('style');st.textContent=`
#aw .awl{display:flex;gap:10px;justify-content:center;width:100%;max-width:340px}
#aw .awl>div{flex:1;background:rgba(255,255,255,.08);border-radius:18px;padding:8px 6px 10px}
#aw .awl small{display:block;font-size:12px;color:var(--dim);margin-bottom:2px}
#aw .awl .st{display:flex;align-items:center;justify-content:space-between;gap:4px}
#aw .awl .st b{font-size:26px;font-variant-numeric:tabular-nums;min-width:56px}
#aw .awl .st button{width:40px;height:40px;border-radius:50%;border:0;background:rgba(255,255,255,.14);color:#fff;font-size:22px;line-height:1;padding:0;flex:none}
#aw .awlt{font-size:14px;color:var(--dim);max-width:340px}
#aw .awsg{font-size:14px;max-width:340px;background:rgba(59,130,255,.16);border:1px solid rgba(143,190,255,.35);border-radius:14px;padding:8px 12px;color:#dfe9ff}
#aw .prb{position:absolute;left:50%;top:calc(64px + env(safe-area-inset-top,0px));transform:translateX(-50%);background:linear-gradient(135deg,#ffcf5a,#ff8a3d);color:#2a1600;font-weight:800;padding:8px 16px;border-radius:999px;font-size:14px;white-space:nowrap;box-shadow:0 8px 24px rgba(255,150,60,.35)}
#aw .wul{list-style:none;padding:0;margin:0;max-width:340px;width:100%;text-align:left}
#aw .wul li{display:flex;gap:12px;align-items:flex-start;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.07);margin-bottom:8px;font-size:15px;line-height:1.35}
#aw .wul li b{display:block;font-size:16px}
#aw .wul li span.n{flex:none;width:26px;height:26px;border-radius:50%;background:rgba(255,255,255,.14);display:grid;place-items:center;font-size:13px;font-weight:700}
#aw .wul small{display:block;color:var(--dim);font-size:13px;margin-top:2px}
.trc svg{display:block;width:100%;height:64px;margin:6px 0 4px}
.trn{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}.trn div{background:rgba(255,255,255,.07);border-radius:14px;padding:10px}.trn b{display:block;font-size:20px}.trn small{color:var(--dim);font-size:12px}
.rcl .rci{display:flex;align-items:center;gap:10px;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.07);margin-bottom:8px;cursor:pointer}
.rcl .rci b{flex:1}.rcl .rci small{color:var(--dim)}
#sheet .rcing{display:flex;gap:8px;align-items:center;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.08);font-size:14px}
#sheet .rcing .nm{flex:1;min-width:0}#sheet .rcing .nm small{display:block;color:var(--dim);font-size:12px}
#sheet .rcing input{width:72px;margin:0;padding:8px}
#sheet .rcadd{display:flex;gap:8px;margin-top:10px}#sheet .rcadd input{flex:1;margin:0}#sheet .rcadd .btn{margin:0;flex:none}
`;document.head.appendChild(st)})();

/* ===== A. guided workouts: log weight and reps, last time's numbers, a suggestion to add weight ===== */
const xKey=e=>String((e&&(e.n||e.act))||'').trim().toLowerCase().replace(/\s+/g,' ');
const EQN=e=>({Barbell:'Bar','EZ bar':'Bar','EZ Bar':'Bar',Dumbbell:'Free Weights',Dumbbells:'Free Weights',Kettlebell:'Free Weights',Cable:'Machine',Smith:'Machine','Smith machine':'Machine'}[e&&e.eq]||(e&&e.eq)||(typeof kind==='function'?kind((e&&e.n)||''):''));
const WEQ=e=>['Bar','Free Weights','Machine'].includes(EQN(e));
const xHist=e=>((S.xh=S.xh||{})[xKey(e)]=S.xh[xKey(e)]||[]);
function xLast(e){const h=xHist(e),t=today();for(let i=h.length-1;i>=0;i--){if(h[i].d!==t&&(h[i].s||[]).length)return h[i]}return null}
function xTop(e){if(e.t==='Rep Range'){const m=String(e.v||'').match(/(\d+)\s*[-–]\s*(\d+)/);return m?{lo:+m[1],hi:+m[2],range:1}:null}
 if(e.t==='Target Reps'||e.t==='Reps'){const n=parseInt(e.v,10);return n?{lo:n,hi:n,range:0}:null}return null}
function xStep(e){const lb=U()==='lb';if(EQN(e)==='Free Weights')return lb?5:2;return lb?5:2.5}
// the weight to use today: the suggestion if there is one, otherwise last time's, otherwise the plan's
function xPlan(e){const L=xLast(e),tp=xTop(e),w0=+e.w||0;if(!L)return{w:w0,r:tp?tp.lo:0,last:null,sug:null};
 const sets=L.s,lw=Math.max(...sets.map(x=>+x.w||0)),need=tp?(tp.range?tp.hi:tp.hi+1):null;
 const hit=need!=null&&WEQ(e)&&lw>0&&sets.length>=(+e.s||1)&&sets.every(x=>(+x.r||0)>=need&&(+x.w||0)>=lw);
 const sug=hit?Math.round((lw+xStep(e))*100)/100:null;return{w:sug||lw||w0,r:tp?tp.lo:(+sets[0].r||0),last:L,sug,need,tp}}
const fmtW=w=>(Math.round(w*100)/100).toString();
function xLastTxt(e){const L=xLast(e);if(!L)return'';const u=U(),ws=[...new Set(L.s.map(x=>+x.w||0))];
 const reps=L.s.map(x=>x.r).join(', ');const when=L.d===addDays(today(),-1)?'yesterday':fD(L.d);
 return ws.length===1?(ws[0]?`Last time (${when}): ${fmtW(ws[0])}${u} × ${reps}`:`Last time (${when}): ${reps} reps`):`Last time (${when}): ${L.s.map(x=>`${fmtW(+x.w||0)}×${x.r}`).join(', ')}`}
function awCur(){const e=AW.d.ex[AW.e];AW.cur=AW.cur||{};if(!AW.cur[AW.e]){const p=xPlan(e);AW.cur[AW.e]={w:p.w,r:p.r||0,sug:p.sug}}return AW.cur[AW.e]}
function awLogHTML(e){if(e.eq==='Cardio'||e.t==='Time Under Tension')return'';const c=awCur(),u=U(),wt=WEQ(e)||(e.eq==='Body Weight'&&+c.w>0);
 return`<div class="awl">${wt?`<div><small>Weight (${u})</small><div class="st"><button data-a="awlw" data-i="-1" aria-label="Less weight">−</button><b data-awv="w">${fmtW(+c.w||0)}</b><button data-a="awlw" data-i="1" aria-label="More weight">+</button></div></div>`:''}<div><small>Reps done</small><div class="st"><button data-a="awlr" data-i="-1" aria-label="One fewer rep">−</button><b data-awv="r">${c.r||0}</b><button data-a="awlr" data-i="1" aria-label="One more rep">+</button></div></div></div>`}
function awSugHTML(e){if(e.eq==='Cardio')return'';const p=xPlan(e),lt=xLastTxt(e),u=U();
 return(lt?`<div class="awlt">${esc(lt)}</div>`:'')+(p.sug?`<div class="awsg">Try ${fmtW(p.sug)}${u} today. ${p.tp&&p.tp.range?`You hit ${p.tp.hi} reps, the top of your range, on every set last time.`:`You beat ${p.tp?p.tp.hi:p.need} reps on every set last time.`}</div>`:'')}
{const _a0=awr0;awr0=function(){
 // whole-workout warm-up first (see C below)
 if(AW&&!AW.wuSeen&&AW.ph==='go'&&AW.e===0&&AW.s===1&&!S.wuOff&&!(AW.dn&&Object.keys(AW.dn).length)){AW.wuSeen=1;AW.ph='wu'}
 if(AW&&AW.ph==='wu')return wuRender();
 _a0.apply(this,arguments);const o=$('#aw');if(!o||!AW)return;const e=AW.d.ex[AW.e]||{};
 try{if(AW.ph==='begin'){const b=o.querySelector('[data-a=awn]');if(b)b.insertAdjacentHTML('beforebegin',awSugHTML(e))}
  if(AW.ph==='set'){const b=o.querySelector('[data-a=awn]');const L=xLast(e),ls=L&&L.s[AW.s-1];if(b){b.insertAdjacentHTML('beforebegin',awLogHTML(e)+(ls?`<div class="awlt">Last time, set ${AW.s}: ${WEQ(e)||+ls.w?`${fmtW(+ls.w||0)}${U()} × `:''}${ls.r} reps</div>`:''))}}
  if(AW.ph==='load'&&WEQ(e)){const ws=wuRamp(AW.e);if(ws){const b=o.querySelector('[data-a=awn]');b&&b.insertAdjacentHTML('beforebegin',ws)}}}catch(_){}}}
// set-up screen uses today's weight (suggested or last time's) for the plates
{const _s2=setup2;setup2=function(e){try{if(AW&&AW.d.ex[AW.e]===e&&WEQ(e)){const c=awCur();if(+c.w>0)return _s2.call(this,{...e,eq:EQN(e),w:+c.w})}}catch(_){}return _s2.apply(this,arguments)}}
// steppers change the numbers in place, no redraw
window.addEventListener('click',e=>{const el=e.target.closest('#aw [data-a=awlw],#aw [data-a=awlr]');if(!el||!AW)return;e.stopImmediatePropagation();e.preventDefault();
 const c=awCur(),ex=AW.d.ex[AW.e],d=+el.dataset.i;
 if(el.dataset.a==='awlw')c.w=Math.max(0,Math.round(((+c.w||0)+d*xStep(ex))*100)/100);else c.r=Math.max(0,Math.min(200,(+c.r||0)+d));
 const v=$(`#aw [data-awv=${el.dataset.a==='awlw'?'w':'r'}]`);if(v)v.textContent=el.dataset.a==='awlw'?fmtW(c.w):c.r;try{navigator.vibrate&&navigator.vibrate(5)}catch(_){}},true);
// "Completed set": record what you did before the step moves on
window.addEventListener('click',e=>{const el=e.target.closest('#aw [data-a=awn]');if(!el||!AW||AW.ph!=='set')return;const ex=AW.d.ex[AW.e];if(!ex||ex.eq==='Cardio'||ex.t==='Time Under Tension')return;
 const c=awCur(),h=xHist(ex),t=today();let s=h[h.length-1];if(!s||s.d!==t||s.sid!==AW.sid){AW.sid=AW.sid||Date.now();s={d:t,sid:AW.sid,s:[]};h.push(s);if(h.length>40)h.splice(0,h.length-40)}
 const set={w:WEQ(ex)||+c.w>0?+c.w||0:0,r:+c.r||0};s.s.push(set);prCheck(ex,set);save()},true);

/* ===== B. personal bests ===== */
const e1rm=(w,r)=>w>0&&r>0&&r<=12?w*(1+r/30):0;
function prCheck(ex,set){const k=xKey(ex),P=(S.pr=S.pr||{}),h=xHist(ex),had=h.filter(x=>x.d!==today()).length>0||(h.length>1);
 const cur=P[k]||{w:0,e1:0,r:0},e1=e1rm(set.w,set.r),msg=[];
 if(set.w>0){if(set.w>cur.w+1e-9){msg.push(`Heaviest ${ex.n} yet: ${fmtW(set.w)}${U()}`);cur.w=set.w}if(e1>cur.e1+0.5){if(!msg.length)msg.push(`Best ${ex.n} set yet: ${fmtW(set.w)}${U()} × ${set.r}`);cur.e1=Math.round(e1*10)/10}}
 else if(set.r>cur.r){msg.push(`Most ${ex.n} reps yet: ${set.r}`);cur.r=set.r}
 P[k]=cur;if(had&&msg.length){AW.prm=msg[0];AW.prt=Date.now();try{navigator.vibrate&&navigator.vibrate([12,60,12])}catch(_){}try{boom&&window.confetti&&confetti({particleCount:70,spread:70,origin:{y:.3},scalar:.9})}catch(_){}}}
{const _w=awr;awr=function(){_w.apply(this,arguments);const o=$('#aw');if(!o||!AW||!AW.prm||Date.now()-AW.prt>4000)return;
 if(!o.querySelector('.prb')){const b=document.createElement('div');b.className='prb';b.textContent=AW.prm;o.appendChild(b);if(!MRM())b.animate([{opacity:0,transform:'translate(-50%,-10px) scale(.9)'},{opacity:1,transform:'translate(-50%,0) scale(1)'}],{duration:420,easing:'cubic-bezier(.2,1.4,.4,1)'});
  setTimeout(()=>{if(b.isConnected)b.animate([{opacity:1},{opacity:0}],{duration:400,fill:'forwards'}).onfinish=()=>b.remove()},3400)}}}

/* ===== C. warm-up: one quick warm-up for the whole session, built from what's in it ===== */
const WUM={push:['Arm circles, 10 each way','Band pull-aparts or wall slides, 10','Push-ups, 8 to 10 (knees are fine)'],
 pull:['Arm circles, 10 each way','Cat-cow, 8 slow reps','Scapular hangs or band pull-aparts, 10'],
 legs:['Bodyweight squats, 10','Leg swings, 10 each leg','Walking lunges, 6 each leg'],
 hinge:['Hip hinges with a dowel or broomstick, 10','Glute bridges, 10'],
 core:['Dead bugs, 8 each side'],full:['Bodyweight squats, 10','Arm circles, 10 each way','Inchworm walk-outs, 5']};
function wuAreas(d){const txt=(d.name+' '+(d.body||'')+' '+d.ex.map(x=>x.n||'').join(' ')).toLowerCase(),A=new Set();
 if(/push|chest|bench|press|shoulder|tricep|dip|fly/.test(txt))A.add('push');if(/pull|back|row|lat|chin|curl|bicep|face pull/.test(txt))A.add('pull');
 if(/leg|squat|lunge|quad|calf|leg press|glute|hamstring/.test(txt))A.add('legs');if(/deadlift|rdl|romanian|hip thrust|good morning|hinge/.test(txt))A.add('hinge');
 if(/core|abs|plank|crunch/.test(txt))A.add('core');if(!A.size)A.add('full');return[...A]}
function wuMoves(d){const out=[];wuAreas(d).forEach(a=>WUM[a].forEach(m=>{if(!out.includes(m))out.push(m)}));return out.slice(0,5)}
const r2=(w,st)=>Math.max(0,Math.round(w/st)*st);
function wuRampSets(e){const c=(AW.cur&&AW.cur[AW.d.ex.indexOf(e)])||xPlan(e),W=+c.w||+e.w||0,u=U(),lb=u==='lb';if(!W)return null;
 if(EQN(e)==='Bar'){const bar=+e.bar||BAR();if(W<bar+(lb?40:20))return null;const st=lb?10:5,L=[[bar,10]],p=[[.5,5],[.7,3],[.85,1]];p.forEach(([f,r])=>{const x=r2(W*f,st);if(x>L[L.length-1][0]&&x<W)L.push([x,r])});return L}
 if(W<(lb?40:20))return null;const st=EQN(e)==='Free Weights'?(lb?10:4):(lb?10:5),L=[];[[.5,8],[.75,3]].forEach(([f,r])=>{const x=r2(W*f,st);if(x>0&&x<W&&(!L.length||x>L[L.length-1][0]))L.push([x,r])});return L.length?L:null}
// ramp-up sets only on the first heavy lift of the session; later lifts are already warm
function wuRamp(i){if(S.wuOff)return'';const L=AW.d.ex,first=L.findIndex(x=>WEQ(x)&&(+x.w>0||xLast(x)));if(i!==first)return'';const e=L[i],sets=wuRampSets(e);if(!sets)return'';const u=U();
 return`<div class="awlt" style="text-align:left;background:rgba(255,255,255,.07);border-radius:14px;padding:10px 12px"><b style="color:#fff">Ramp-up sets (optional)</b><br>${sets.map(([w,r],k)=>`${k===0&&EQN(e)==='Bar'&&w===(+e.bar||BAR())?'Empty bar':fmtW(w)+u} × ${r}`).join(' · ')}<br><small>Light and snappy, short rests. Then your working sets.</small></div>`}
function wuRender(){let o=$('#aw');if(!o){o=document.createElement('div');o.id='aw';document.body.appendChild(o)}o.className='wu';const d=AW.d,mv=wuMoves(d),f=d.ex.find(x=>WEQ(x)),rs=f&&wuRampSets(f),u=U();
 o.innerHTML=`<button class="btn" data-a="awx" style="position:absolute;top:calc(14px + env(safe-area-inset-top,0px));left:16px;margin:0">Exit</button>
 <small>Warm up · about 5 minutes</small><div class="big2" style="font-size:26px">Get ready for ${esc(d.name||'your workout')}</div>
 <ol class="wul"><li><span class="n">1</span><div><b>2 to 3 minutes of easy cardio</b><small>Bike, rower, or a brisk walk. Enough to feel warm.</small></div></li>
 <li><span class="n">2</span><div><b>Moves for today</b><small>${mv.map(esc).join('<br>')}</small></div></li>
 ${rs&&f?`<li><span class="n">3</span><div><b>Ramp up on ${esc(f.n)}</b><small>Shown again when you get to it.</small></div></li>`:''}</ol>
 <button class="btn big on" data-a="wugo">I’m warmed up</button><button class="glink" data-a="wuskip" style="margin-top:2px">Skip warm-up</button>`}
window.addEventListener('click',e=>{const el=e.target.closest('#aw [data-a=wugo],#aw [data-a=wuskip]');if(!el||!AW)return;e.stopImmediatePropagation();e.preventDefault();
 if(el.dataset.a==='wuskip'){S.wuSk=(S.wuSk||0)+1;save()}else{S.wuSk=0;save()}AW.ph='go';awr()},true);

/* ===== D. weight trend and goals that follow what you actually burn ===== */
function wTrend(){const B=S.bm||{},ds=Object.keys(B).filter(d=>B[d]&&+B[d].w>0).sort();if(ds.length<2)return null;let tr=+B[ds[0]].w,prev=ds[0];const pts=[[ds[0],tr,tr]];
 for(const d of ds.slice(1)){const g=Math.max(1,Math.round((new Date(d+'T12:00')-new Date(prev+'T12:00'))/864e5)),a=1-Math.pow(.9,g),m=+B[d].w;tr=tr+a*(m-tr);pts.push([d,m,tr]);prev=d}
 const last=pts[pts.length-1],back=pts.filter(p=>p[0]<=addDays(last[0],-14)).pop()||pts[0],days=Math.max(1,(new Date(last[0]+'T12:00')-new Date(back[0]+'T12:00'))/864e5);
 return{pts,tr:last[2],rate:days>=6?(last[2]-back[2])/days*7:null}}
function eBurn(){const tr=wTrend();if(!tr)return null;const end=realToday(),start=addDays(end,-27),M=S.macros||{},ML=S.meals||{};
 const logged=[];for(let i=0;i<28;i++){const d=addDays(start,i);if(d>=end)break;const k=+((M[d]||{}).k)||0;if(k>300&&((ML[d]||[]).length||k))logged.push(k)}
 const ws=tr.pts.filter(p=>p[0]>=start);if(logged.length<10||ws.length<3)return{need:Math.max(0,10-logged.length),wneed:Math.max(0,3-ws.length),tr};
 const span=Math.max(7,(new Date(ws[ws.length-1][0]+'T12:00')-new Date(ws[0][0]+'T12:00'))/864e5);if(span<10)return{need:0,wneed:1,tr};
 const kpu=U()==='lb'?3500:7700,dW=ws[ws.length-1][2]-ws[0][2],avg=logged.reduce((a,b)=>a+b,0)/logged.length;
 return{tdee:Math.round((avg-dW*kpu/span)/10)*10,avg:Math.round(avg),days:logged.length,tr}}
const TGO=[['lose',-0.5,'Lose about 0.5 a week'],['slow',-0.25,'Lose slowly'],['keep',0,'Stay the same'],['gain',0.25,'Gain slowly']];
function tgTarget(b,g){const kpu=U()==='lb'?3500:7700,lb=U()==='lb',rate=(TGO.find(x=>x[0]===g)||TGO[2])[1]*(lb?1.1/.5:1);return Math.round((b.tdee+rate*kpu/7)/10)*10}
function trSpark(pts){const P=pts.slice(-30),ys=P.flatMap(p=>[p[1],p[2]]),lo=Math.min(...ys),hi=Math.max(...ys),sp=Math.max(.5,hi-lo),W=300,H=60,x=i=>P.length<2?W/2:i/(P.length-1)*W,y=v=>H-4-(v-lo)/sp*(H-8);
 return`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${P.map((p,i)=>`<circle cx="${x(i).toFixed(1)}" cy="${y(p[1]).toFixed(1)}" r="2.2" fill="rgba(255,255,255,.35)"/>`).join('')}<polyline fill="none" stroke="#8fb4ff" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" points="${P.map((p,i)=>`${x(i).toFixed(1)},${y(p[2]).toFixed(1)}`).join(' ')}"/></svg>`}
function trCard(){const b=eBurn();if(!b)return'';const tr=b.tr,u=U(),r=tr.rate;
 const rt=r==null?'Keep weighing in to see your weekly rate':Math.abs(r)<.05?'Steady':`${r<0?'Down':'Up'} ${Math.abs(r).toFixed(2)} ${u} a week`;
 return`<div class="card trc"><h2>Weight trend</h2>${trSpark(tr.pts)}<div class="trn"><div><b>${tr.tr.toFixed(1)} ${u}</b><small>Trend weight</small></div><div><b style="font-size:16px;padding-top:3px">${rt}</b><small>Last two weeks</small></div></div>
 ${b.tdee?`<p class="sm" style="margin:4px 0 8px">From ${b.days} days of logs, you burn about <b>${b.tdee.toLocaleString('en-GB')} kcal</b> a day.</p><button class="btn" data-a="tgopen" style="width:100%">Update my calorie goal</button>`:`<p class="sm" style="margin:4px 0 0">${b.need?`Log food on ${b.need} more day${b.need===1?'':'s'}`:''}${b.need&&b.wneed?' and ':''}${b.wneed?`weigh in ${b.wneed} more time${b.wneed===1?'':'s'}`:''} and Swell will work out how much you really burn.</p>`}
 <p class="dscr" style="margin-top:8px">The line smooths out day-to-day swings from water and food. Dots are your weigh-ins.</p></div>`}
function tgSheet(){const b=eBurn();if(!b||!b.tdee)return;const cur=+S.setup.k||0,g=S.tgoal||(cur<b.tdee-150?'lose':cur>b.tdee+150?'gain':'keep'),T=tgTarget(b,g);TGS={g};
 sheet(`<h2>Your calorie goal</h2><p class="sm" style="margin:0 0 8px">You eat about ${b.avg.toLocaleString('en-GB')} kcal a day and burn about ${b.tdee.toLocaleString('en-GB')}. Pick what you want to happen next.</p>
 <div class="fopt">${TGO.map(([k,,n])=>`<button class="${g===k?'on':''}" data-a="tgg" data-i="${k}"><span><b>${U()==='lb'?n.replace('about 0.5','about 1 lb'):n.replace('0.5','0.5 kg')}</b></span>${g===k?'<span aria-hidden="true">✓</span>':''}</button>`).join('')}</div>
 <div class="trn"><div><b>${cur?cur.toLocaleString('en-GB'):'-'}</b><small>Goal now (kcal)</small></div><div><b>${T.toLocaleString('en-GB')}</b><small>Suggested (kcal)</small></div></div>
 <p class="dscr">Protein stays at ${S.setup.p||'-'}g. Fat and carbs change in proportion. This is an estimate, so Swell checks it again each week.</p>
 <button class="btn big on" data-a="tguse" data-i="${T}">Use ${T.toLocaleString('en-GB')} kcal</button><button class="btn big" data-a="shx">Not now</button>`)}
let TGS=null;
window.addEventListener('click',e=>{const el=e.target.closest('[data-a=tgopen],[data-a=tgg],[data-a=tguse]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();const a=el.dataset.a;
 if(a==='tgopen')return tgSheet();if(a==='tgg'){S.tgoal=el.dataset.i;save();return tgSheet()}
 const T=+el.dataset.i,g=S.setup,p=+g.p||0,f=+g.f||0,c=+g.c||0,rest=T-p*4,old=f*9+c*4;
 if(rest>0&&old>0){g.f=Math.round(f*9/old*rest/9);g.c=Math.round(c*4/old*rest/4)}g.k=T;S.tgAt=realToday();save();sheet(null);render();toast(`Calorie goal set to ${T.toLocaleString('en-GB')} kcal.`)},true);
// the weekly check-in mentions it when the goal has drifted from what you burn
{const _w=wkSheet;wkSheet=function(){const r=_w.apply(this,arguments);try{const b=eBurn(),c=$('#sheet .mwc');if(b&&b.tdee&&c&&+S.setup.k){const T=tgTarget(b,S.tgoal||(+S.setup.k<b.tdee-150?'lose':+S.setup.k>b.tdee+150?'gain':'keep'));
  if(Math.abs(T-S.setup.k)>=100){const p=c.querySelector('.fopt');p&&p.insertAdjacentHTML('beforebegin',`<p class="sm" style="margin:8px 2px 0"><b>Your goal:</b> you burn about ${b.tdee.toLocaleString('en-GB')} kcal a day. <button class="glink" data-a="tgopen" style="display:inline;padding:0">Adjust to ${T.toLocaleString('en-GB')} kcal</button></p>`)}}}catch(_){}return r}}

{const _d=diet;diet=function(){const h=_d.apply(this,arguments);try{const c=trCard();if(!c)return h;return h.includes('<div class="card eat">')?h.replace('<div class="card eat">',c+'<div class="card eat">'):h+c}catch(_){return h}}}

/* ===== E. recipes ===== */
let RCD=null;
const rcTot=r=>r.items.reduce((a,x)=>{['k','p','f','c'].forEach(k=>a[k]+=+x[k]||0);if(x.fb!=null&&x.fb>=0)a.fb+=+x.fb;return a},{k:0,p:0,f:0,c:0,fb:0});
function rcCard(){const L=S.recipes||[];return`<div class="card rcl"><h2>Recipes</h2>${L.length?L.map((r,i)=>{const t=rcTot(r),sv=+r.sv||1;return`<div class="rci" data-a="rcpick" data-i="${i}"><b>${esc(r.n)}</b><small>${Math.round(t.k/sv)} kcal a serving</small></div>`}).join(''):'<p class="sm">Build a meal you cook often from its ingredients, then log a portion in one tap.</p>'}<button class="btn" data-a="rcnew" style="width:100%">New recipe</button></div>`}
{const _d=diet;diet=function(){const h=_d.apply(this,arguments);return h.includes('<div class="card"><h2>Saved meals</h2>')?h.replace('<div class="card"><h2>Saved meals</h2>',rcCard()+'<div class="card"><h2>Saved meals</h2>'):h.replace('<div class="card"><h2>Body metrics</h2>',rcCard()+'<div class="card"><h2>Body metrics</h2>')}}
function rcItem(txt){const it=feEstimate(txt)[0];if(!it||!it.c.length)return null;const m=feMac(it),row=FE.rows[it.c[it.pick]];return{q:txt,nm:row[0],g:Math.round(it.g),k:m.k,p:m.p,f:m.f,c:m.c,fb:m.fb,ri:it.c[it.pick]}}
function rcReg(x){const row=FE.rows&&FE.rows[x.ri];if(!row)return;const f=x.g/100;x.k=Math.round(row[1]*f);x.p=Math.round(row[2]*f*10)/10;x.f=Math.round(row[3]*f*10)/10;x.c=Math.round(row[4]*f*10)/10;x.fb=row[6]>=0?Math.round(row[6]*f*10)/10:null}
function rcParts(r){const t=rcTot(r),sv=Math.max(1,+r.sv||1);
 return{li:r.items.map((x,j)=>`<div class="rcing"><div class="nm">${esc(x.nm||x.q)}<small>${x.k} kcal · ${x.p}g protein</small></div>${x.ri!=null?`<input type="number" inputmode="decimal" data-rcg="${j}" value="${x.g}" aria-label="Grams"><span class="sm">g</span>`:''}<button class="glink" data-a="rcrm" data-i="${j}">Remove</button></div>`).join('')||'<p class="sm">None yet.</p>',
 msg:r.msg?esc(r.msg):'One ingredient at a time, with the amount if you know it.',
 tot:`<div><b>${Math.round(t.k).toLocaleString('en-GB')}</b><small>kcal in total</small></div><div><b>${Math.round(t.k/sv)}</b><small>kcal a serving (${Math.round(t.p/sv)}g protein)</small></div>`}}
function rcSheet(){const r=RCD,P=rcParts(r);
 sheet(`<h2>${r.i!=null?'Edit recipe':'New recipe'}</h2><input placeholder="Name, like Chicken curry" data-rc="n" value="${esc(r.n||'')}" maxlength="60">
 <label>Servings it makes<input type="number" inputmode="numeric" data-rc="sv" value="${esc(r.sv||'')}" placeholder="4"></label>
 <p class="sm" style="margin:12px 0 4px"><b>Ingredients</b></p><div class="rcli">${P.li}</div>
 <div class="rcadd"><input data-rcq placeholder="e.g. 500g chicken breast" enterkeyhint="done" autocomplete="off"><button class="btn on" data-a="rcadd">Add</button></div>
 <p class="dscr rcmsg">${P.msg}</p>
 <div class="trn rctot">${P.tot}</div>
 <button class="btn big on" data-a="rcsave" ${r.items.length?'':'disabled'}>Save recipe</button>${r.i!=null?'<button class="btn big" data-a="rcdel">Delete recipe</button>':''}<button class="btn big" data-a="shx">Cancel</button>`);
 const q=$('#sheet [data-rcq]');if(q&&RCD.focus){RCD.focus=0;q.focus()}}
// v68: adding, removing or changing an ingredient updates the list in place, so the pop-up and the keyboard stay put
function rcPaint(){const c=$('#sheet .rcli');if(!c||!RCD)return rcSheet();const P=rcParts(RCD);c.innerHTML=P.li;const m=$('#sheet .rcmsg');if(m)m.innerHTML=P.msg;const t=$('#sheet .rctot');if(t)t.innerHTML=P.tot;const b=$('#sheet [data-a=rcsave]');if(b)b.disabled=!RCD.items.length}
function rcLogSheet(i){const r=S.recipes[i],t=rcTot(r),sv=Math.max(1,+r.sv||1);RCD={log:i,q:1};
 sheet(`<h2>${esc(r.n)}</h2><p class="sm" style="margin:0 0 8px">${Math.round(t.k/sv)} kcal, ${Math.round(t.p/sv)}g protein a serving. How much did you have?</p>
 <div class="chips">${[.5,1,1.5,2].map(q=>`<button class="chip ${q===1?'on':''}" data-a="rcq" data-i="${q}">${q===.5?'Half':q===1.5?'1½':q} serving${q>1?'s':''}</button>`).join('')}</div>
 <button class="btn big on" data-a="rclog" data-i="${i}">Add 1 serving</button><button class="btn big" data-a="rcedit" data-i="${i}">Edit recipe</button><button class="btn big" data-a="shx">Cancel</button>`)}
document.addEventListener('input',e=>{const t=e.target;if(!RCD||!t.dataset)return;if(t.dataset.rc)RCD[t.dataset.rc]=t.value;if(t.dataset.rcg!=null){const x=RCD.items[+t.dataset.rcg];if(x){x.g=Math.max(0,Math.min(5000,+t.value||0));rcReg(x)}}});
document.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.rcg!=null&&RCD)rcPaint()});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches&&e.target.matches('[data-rcq]')){e.preventDefault();const b=$('#sheet [data-a=rcadd]');b&&b.click()}});
window.addEventListener('click',e=>{const el=e.target.closest('[data-a^=rc]');if(!el)return;const a=el.dataset.a;if(!/^rc(new|pick|add|rm|save|del|q|log|edit)$/.test(a))return;e.stopImmediatePropagation();e.preventDefault();
 if(a==='rcnew'){RCD={n:'',sv:'',items:[],focus:1};feReady().catch(()=>{});return rcSheet()}
 if(a==='rcpick')return rcLogSheet(+el.dataset.i);
 if(a==='rcedit'){const r=S.recipes[+el.dataset.i];RCD={i:+el.dataset.i,n:r.n,sv:r.sv,items:r.items.map(x=>({...x}))};feReady().catch(()=>{});return rcSheet()}
 if(a==='rcq'){RCD.q=+el.dataset.i;document.querySelectorAll('#sheet [data-a=rcq]').forEach(b=>b.classList.toggle('on',b===el));const b=$('#sheet [data-a=rclog]');if(b)b.textContent=`Add ${RCD.q===.5?'half a':RCD.q===1.5?'1½':RCD.q} serving${RCD.q>1?'s':''}`;return}
 if(a==='rclog'){const r=S.recipes[+el.dataset.i],t=rcTot(r),f=(RCD&&RCD.q||1)/Math.max(1,+r.sv||1),x={n:r.n+(RCD.q!==1?` (${RCD.q===.5?'half':RCD.q} serving${RCD.q>1?'s':''})`:''),k:Math.round(t.k*f),p:Math.round(t.p*f*10)/10,f:Math.round(t.f*f*10)/10,c:Math.round(t.c*f*10)/10,fb:Math.round(t.fb*f*10)/10};
  const d=today();S.meals=S.meals||{};(S.meals[d]=S.meals[d]||[]).push(x);addTot(x,1);RCD=null;sheet(null);save();render();try{evalDay()}catch(_){}try{fxBurst(null,innerWidth/2,innerHeight/2)}catch(_){}toast(`${r.n} added to ${dLbl(d)}.`);return}
 if(a==='rcadd'){const q=$('#sheet [data-rcq]'),v=q?q.value.trim():'';if(!v)return;feReady().then(()=>{const x=rcItem(v);if(!x){RCD.msg=`Couldn’t find “${v}”. Try a simpler name.`}else{RCD.items.push(x);RCD.msg='';if(q)q.value=''}rcPaint();if(q&&document.activeElement!==q)q.focus({preventScroll:true})}).catch(()=>{RCD.msg='The food list needs a signal the first time.';rcPaint()});return}
 if(a==='rcrm'){RCD.items.splice(+el.dataset.i,1);return rcPaint()}
 if(a==='rcdel'){S.recipes.splice(RCD.i,1);RCD=null;save();sheet(null);render();toast('Recipe deleted.');return}
 if(a==='rcsave'){if(!RCD.items.length)return;const r={n:(RCD.n||'').trim()||'My recipe',sv:Math.max(1,Math.min(50,Math.round(+RCD.sv||1))),items:RCD.items};S.recipes=S.recipes||[];if(RCD.i!=null)S.recipes[RCD.i]=r;else S.recipes.push(r);RCD=null;save();sheet(null);render();toast('Recipe saved. Tap it to log a serving.')}},true);

/* ===== F. fibre ===== */
{const _m=feMac;feMac=function(it){const m=_m.apply(this,arguments),r=FE.rows&&FE.rows[it.c&&it.c[it.pick]];m.fb=r&&r[6]>=0?Math.round(r[6]*it.g/100*10)/10:null;return m}}
{const _a=addTot;addTot=function(x,s){_a.apply(this,arguments);if(x&&x.fb!=null&&!isNaN(+x.fb)){const m=S.macros[today()]=S.macros[today()]||{};m.fb=Math.max(0,Math.round(((+m.fb||0)+s*(+x.fb))*10)/10)}}}
{const _bp=bcProd;bcProd=function(j){const p=_bp.apply(this,arguments),n=(j.product||{}).nutriments||{},v=x=>x==null||x===''||isNaN(+x)?null:+x;p.fb100=v(n.fiber_100g);p.fbs=v(n.fiber_serving);return p}}
{const _v=bpVals;bpVals=function(){const r=_v.apply(this,arguments);try{const {p,g,srv}=BPD,x=p.fb100!=null?p.fb100*g/100:p.fbs!=null&&p.sg?p.fbs*g/p.sg:p.fbs!=null&&srv?p.fbs:null;r.fb=x==null?null:Math.round(x*10)/10}catch(_){}return r}}
// describe-a-meal: carry fibre into the form (worked out on press, applied when the form redraws)
let FBP=null,FBT=0;
window.addEventListener('pointerdown',e=>{const el=e.target.closest('[data-a=dsuse]');if(!el||!DSC)return;let fb=0,any=false;DSC.items.forEach(x=>{const y=feMacApp(x);if(y.fb!=null){fb+=y.fb;any=true}});FBP=any?Math.round(fb*10)/10:null;FBT=Date.now()},true);
{const _r=render;render=function(){if(FBP!=null&&Date.now()-FBT<3000&&!DSC&&M&&M.k){M.fb=FBP;FBP=null}return _r.apply(this,arguments)}}
// the meal form gets an optional fibre box
{const _d=diet;diet=function(){const h=_d.apply(this,arguments);return h.replace(/(<label>Carbs \(g\)<input[^>]*data-b="M\.c"[^>]*><\/label>)(<\/div>)?/,(m,a,b)=>`${a}${b||''}<label class="sm" style="display:block">Fibre (g), optional<input type="number" inputmode="decimal" data-b="M.fb" value="${esc(M.fb??'')}"></label>`)}}
Object.assign(NUMR,{'M.fb':[0,200]});
// a meal added from the form or a barcode keeps its fibre
{let before=0;window.addEventListener('click',e=>{const el=e.target.closest('[data-a=addm]');if(!el)return;before=((S.meals||{})[today()]||[]).length;const fb=numIn(M.fb);
 setTimeout(()=>{const L=(S.meals||{})[today()]||[];if(L.length===before+1&&fb!=null&&!isNaN(fb)&&fb>0){const x=L[L.length-1];if(x.fb==null){x.fb=fb;const m=S.macros[today()];m.fb=Math.round(((+m.fb||0)+fb)*10)/10;save();render()}}},0)},true)}
// fibre on the Today card, against the UK's 30 g a day
{const _d=diet;diet=function(){const h=_d.apply(this,arguments);try{const t=today();if(t>realToday())return h;const m=S.macros[t]||{},fb=+m.fb||0,any=Object.values(S.meals||{}).some(L=>(L||[]).some(x=>x.fb!=null));if(!any)return h;
  const g=+S.setup.fb||30;return h.replace('<div class="dpa">',`<div style="margin-top:10px">${bar('Fibre',fb,g,'g',fb>=g?'var(--G)':'linear-gradient(90deg,#8fb4ff,#c9dbff)')}</div><div class="dpa">`)}catch(_){return h}}}

/* ===== G. the add-button fill only when something was actually added ===== */
{let snap=null;window.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(el&&FXADD.test(el.dataset.a)){try{snap=JSON.stringify(S)}catch(_){snap=null}}},true);
 const _fb=fxBurst;fxBurst=function(){try{if(snap!=null&&JSON.stringify(S)===snap){snap=null;return}}catch(_){}snap=null;return _fb.apply(this,arguments)}}
{const t=FXADD.test.bind(FXADD);FXADD.test=s=>s!=='edone'&&t(s)}

/* settings: warm-ups can be switched off */
try{const g=SETG.find(x=>x[0]==='Your plan and goals');if(g&&!g[1].includes('wutog'))g[1].splice(g[1].indexOf('trsheet')+1,0,'wutog')}catch(_){}
{const _ss=settingsSheet;settingsSheet=function(){const r=_ss.apply(this,arguments);try{const L=$('#sheet .setl');if(L&&!L.querySelector('[data-a=wutog]')){
  L.insertAdjacentHTML('beforeend',`<button data-a="wutog">${ico('<path d="M12 3c2 3 5 4.5 5 9a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.5 1.5 1.5 2.5 3 2.5-1-3 0-5 0-7z"/>')}<span>Warm-up before workouts<small>${S.wuOff?'Off':'On'}</small></span></button>`);setGroup()}}catch(_){}return r}}
window.addEventListener('click',e=>{const el=e.target.closest('[data-a=wutog]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();S.wuOff=!S.wuOff;save();const s=el.querySelector('small');if(s)s.textContent=S.wuOff?'Off':'On';toast(S.wuOff?'Warm-ups switched off.':'Warm-ups switched on.')},true);

{const R=RELEASES.find(r=>r.v==='2026.11.23');if(R)R.items.push(
 {i:'<path d="M6 7v10M18 7v10M3 10v4M21 10v4M6 12h12"/>',h:'Last time’s numbers',p:'Log the weight and reps for each set as you go. Next time Swell shows what you did and suggests adding weight once you’ve beaten your target.'},
 {i:'<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',h:'Personal bests',p:'Lift your heaviest or beat your best set and Swell celebrates it there and then.'},
 {i:'<path d="M12 3c2 3 5 4.5 5 9a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5.5 1.5 1.5 2.5 3 2.5-1-3 0-5 0-7z"/>',h:'A warm-up for your workout',p:'A five-minute warm-up built from what you’re training today, with ramp-up sets on your first heavy lift. Skip it any time.'},
 {i:'<path d="M3 17l5-5 4 4 8-8"/><path d="M15 8h5v5"/>',h:'Weight trend and smarter goals',p:'Body metrics now shows your smoothed weight trend. After a couple of weeks Swell works out what you really burn and can update your calorie goal.'},
 {i:'<path d="M4 20h16M6 20V10a6 6 0 0 1 12 0v10"/><path d="M9 14h6"/>',h:'Recipes',p:'Build a meal from its ingredients once, then log a serving in one tap.'},
 {i:'<path d="M12 21c-4-3-7-7-7-11a7 7 0 0 1 14 0c0 4-3 8-7 11z"/><path d="M12 7v9"/>',h:'Fibre',p:'Fibre now comes through from the food tables, barcodes and your own entries, with the UK’s 30 g a day on the Today card.'})}

/* ---------- v65: Customise look keeps one height, so the tabs never move ---------- */
// web.dev (Cumulative Layout Shift): unexpected shifts lead people "to click the wrong link or button". The panel sits on the
// bottom edge, so a shorter tab used to pull the tab row down under your finger. Every tab now gets the height of the tallest.
{const _l=lx2r;lx2r=function(){_l.apply(this,arguments);const o=$('#lx2');if(!o||!o.querySelector('.lxb>div'))return;
 if(!LX2.hm||LX2.hmW!==innerWidth){const cur=LX2.tab;LX2.seen=1;let m=0;LX2.hm=1;
  for(const id of ['look','col','lit','more']){LX2.tab=id;_l.apply(this,arguments);const bb=$('#lx2 .lxb>div');if(bb){bb.style.minHeight='';m=Math.max(m,bb.scrollHeight)}}
  LX2.tab=cur;_l.apply(this,arguments);LX2.hm=m;LX2.hmW=innerWidth}
 const bb=$('#lx2 .lxb>div');if(bb){bb.style.minHeight=LX2.hm+'px';if(bb.scrollHeight>LX2.hm+1)LX2.hm=bb.scrollHeight}}}
/* ---------- v66: Customise look shows every option at once, in tidy grids, instead of rows that scroll sideways ---------- */
// With a fixed height (v65) the short tabs looked empty. Laying the options out as grids uses that space and shows everything
// without swiping; items off the edge of a sideways row are easily missed (Queensland Government design system, "The case
// against carousels": 89% of clicks go to the first item, later ones are "easily overlooked").
(function(){const st=document.createElement('style');st.textContent=`
#lx2 .lxb .rowx{display:grid;grid-template-columns:repeat(var(--cols,2),minmax(0,1fr));gap:8px;overflow:visible;padding:10px 2px 4px}
#lx2 .lxb .rowx:has(.look){--cols:3;gap:10px}
#lx2 .lxb .rowx:has([data-a=lx2str]),#lx2 .lxb .rowx:has([data-a=lx2tone]){--cols:3}
#lx2 .lxb .rowx .ch{min-width:0;width:100%;justify-content:flex-start;overflow:hidden}
#lx2 .lxb .rowx:has([data-a=lx2str]) .ch{justify-content:center;padding:10px 8px!important}
#lx2 .lxb .rowx .ch>:not(.dot):not(.pv):not(input){overflow:hidden;text-overflow:ellipsis}
#lx2 .lxb .look{width:100%;padding:0}
#lx2 .lxb .look i{width:100%;height:auto;aspect-ratio:1/1.05;border-radius:18px}
#lx2 .lxb .rowx:has([data-a=lx2pre]),#lx2 .lxb .rowx:has([data-a=lx2tone]){--cols:3}
#lx2 .lxb .rowx:has([data-a=lx2lay]){--cols:5;gap:6px}
#lx2 .lxb .rowx:is(:has([data-a=lx2pre]),:has([data-a=lx2tone]),:has([data-a=lx2lay])) .ch{flex-direction:column;align-items:stretch;justify-content:flex-start;gap:6px;padding:6px 6px 8px!important;border-radius:16px;white-space:normal;text-align:center;font-size:13px;line-height:1.15}
#lx2 .lxb .rowx:is(:has([data-a=lx2pre]),:has([data-a=lx2tone])) .ch .dot{width:100%;height:40px;border-radius:11px}
#lx2 .lxb .rowx:has([data-a=lx2lay]) .ch{font-size:11.5px;padding:5px 4px 7px!important;border-radius:14px}
#lx2 .lxb .rowx:has([data-a=lx2lay]) .ch .pv{width:100%;height:auto;aspect-ratio:3/4;border-radius:9px}
`;document.head.appendChild(st)})();
/* ---------- v67: more colour presets (some silly) and more background tones ---------- */
// All backgrounds stay very dark so white text keeps well over 7:1 contrast (Apple HIG, Dark Mode: aim for 7:1 for custom colours).
PRE.push(['Beans on toast','#e8641c','#f2c14e'],['Mushy peas','#6fae3a','#1f4d1a'],['Builder’s tea','#a8582b','#e3b98a'],['Unicorn sneeze','#ff6fd8','#5ee7ff'],['Sunburnt tourist','#ff4b2b','#ffb4a2']);
TONES.push(['Espresso','#150e0b'],['Deep sea','#031518'],['Wine','#1a080d']);
try{LX2.hm=0}catch(_){}
{const R=RELEASES.find(r=>r.v==='2026.11.23');if(R)R.items.push({i:'<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><circle cx="12" cy="16" r="3"/>',h:'More colours',p:'Five new colour sets, including Beans on toast and Unicorn sneeze, plus three new backgrounds. Find them in Customise look.'})}
/* ---------- v68: Customise look gets a pull-down handle and collapses cleanly; pop-ups hold still when the keyboard changes ---------- */
// Same grabber pattern as the other pop-ups (Firefox Acorn bottom-sheet guidance: show a grabber and a close button; swipe down to dismiss).
// Pull down once to tuck it away and preview the Home screen, pull down again (or tap Done) to finish, pull up to edit again.
(function(){const st=document.createElement('style');st.textContent=`
#lx2.min .lxb>div{min-height:0!important}
#lx2 .lxg{display:flex;justify-content:center;align-items:flex-start;height:18px;margin:-6px 0 0;touch-action:none;cursor:grab}
#lx2 .lxg i{display:block;width:38px;height:5px;border-radius:3px;background:rgba(255,255,255,.32);margin-top:4px}
#lx2.min .lxg{height:12px;margin:-4px 0 0}#lx2.min .lxg i{margin-top:2px;width:30px}
#lx2.lxdrag{transition:none!important;animation:none!important}`;document.head.appendChild(st)})();
{const _l=lx2r;lx2r=function(){_l.apply(this,arguments);const o=$('#lx2');if(o&&!o.querySelector(':scope > .lxg')){const g=document.createElement('div');g.className='lxg';g.setAttribute('aria-hidden','true');g.innerHTML='<i></i>';o.prepend(g)}const sm=o&&o.querySelector('.mini small');if(sm)sm.textContent='Tap or pull up to keep editing.'}}
document.addEventListener('pointerdown',e=>{const o=e.target.closest('#lx2');if(!o||e.button>0)return;const onG=!!e.target.closest('.lxg'),mini=o.classList.contains('min');
 if(!onG&&!(mini&&e.target.closest('.lxh')))return;const y0=e.clientY,t0=performance.now();let dy=0,on=false;
 const mv=ev=>{dy=ev.clientY-y0;if(!on&&Math.abs(dy)<6)return;if(!on){on=true;o.classList.add('lxdrag');try{o.setPointerCapture(e.pointerId)}catch(_){}}
  o.style.transform=`translateY(${dy>0?dy:dy/4}px)`;ev.cancelable&&ev.preventDefault()};
 const up=()=>{document.removeEventListener('pointermove',mv);document.removeEventListener('pointerup',up);document.removeEventListener('pointercancel',up);if(!on)return;swd=Date.now();
  const v=dy/Math.max(1,performance.now()-t0),from=o.style.transform;o.classList.remove('lxdrag');o.style.transform='';
  if(dy>50||v>.5){if(mini){const d=o.querySelector('[data-a=lx2done]');swd=0;d&&d.click();return}o.classList.add('min');LXY=scrollY}
  else if(dy<-30&&mini){o.classList.remove('min');LXY=scrollY}
  if(!MRM())o.animate([{transform:from},{transform:'none'}],{duration:300,easing:'cubic-bezier(.3,1.25,.5,1)'})};
 document.addEventListener('pointermove',mv,{passive:false});document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up)});
// pop-ups above the keyboard: size them for the tallest keyboard seen, so swapping between the letter and number keyboards doesn't move them
let KBMAX=0;
{const kbHold=()=>{const v=visualViewport,kb=innerHeight-v.height;if(kb<=120)return;KBMAX=Math.max(KBMAX,kb);const h=Math.min(v.height,innerHeight-KBMAX);
 document.querySelectorAll('#sheet,#req,#mw,#imp,#wn').forEach(o=>{o.style.height=h+'px'})};if(window.visualViewport){visualViewport.addEventListener('resize',kbHold);visualViewport.addEventListener('scroll',kbHold)}}
/* ---------- v69: text boxes are at least 16px, so iPhone never zooms the page in when you tap one ---------- */
// Safari zooms in on any input with text smaller than 16px when it's focused (the "snap" between boxes in the recipe builder,
// where Servings was 13px). WebKit's guidance is to use a 16px or larger font for form fields rather than disabling zoom.
(function(){const st=document.createElement('style');st.textContent=`
input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=color]):not([type=file]),select,textarea{font-size:max(16px,1em)!important}`;document.head.appendChild(st)})();
/* ---------- v70: horse riding, and an easy calorie estimate for every cardio session ---------- */
// Calories: METs from the Compendium of Physical Activities (Ainsworth et al., 2024 update), where 1 MET is about 1 kcal per kg per hour,
// so kcal ≈ MET × body weight (kg) × hours. Riding: walk 3.8, trot 5.8, canter or gallop 7.3, general riding 5.5 (Compendium codes
// 15400/15390/15380/15370; the British Horse Society's riding report gives 5.0 to 6.5 METs for trotting). Runs and walks with a
// distance use the ACSM metabolic equations (running VO2 = 0.2 × speed in m/min + 3.5; walking 0.1 × speed + 3.5; 1 MET = 3.5).
CARDIO.splice(CARDIO.indexOf('Other'),0,'Horse riding','Walk');
const RIDE=[['Mixed','A bit of everything',5.5],['Walk','Mostly walking',3.8],['Trot','Mostly trotting',5.8],['Canter','Cantering or galloping',7.3]];
const CMET={Treadmill:8,'Exercise bike':6.8,Rower:7,'Cross trainer':5,'Stair climber':9,'Ski erg':6.8,'Outdoor run':9,'Outdoor cycle':7.5,Swim:6,Skipping:11.8,Walk:3.5,Other:5};
function bodyKg(){try{const B=S.bm||{},ds=Object.keys(B).filter(d=>B[d]&&+B[d].w>0).sort(),u=U(),w=ds.length?+B[ds[ds.length-1]].w:(+S.setup.w||0);if(!w)return 0;return u==='lb'?w/2.2046:w}catch(_){return 0}}
function cMet(e){const a=e.act||'Other';if(a==='Horse riding'){const r=RIDE.find(x=>x[0]===e.int)||RIDE[0];return r[2]}
 const min=+e.v||0,km=+e.dist||0;if(km>0&&min>0&&/Treadmill|Outdoor run|Walk/.test(a)){const mpm=km*1000/min,kph=km/(min/60);return Math.max(2,(kph<8?0.1*mpm+3.5:0.2*mpm+3.5)/3.5)}
 if(km>0&&min>0&&a==='Outdoor cycle'){const kph=km/(min/60);return kph<16?6:kph<19?6.8:kph<22?8:kph<25?10:12}
 return CMET[a]||5}
function cKcal(e){const kg=bodyKg();if(!kg)return null;let h;const m=cMet(e);
 if(e.mode==='Intervals'){const w=(+e.rd||0)*(+e.wk||0)/3600,r=(+e.rd||0)*(+e.rs||0)/3600;if(!w)return null;return Math.round(kg*(m*w+2.5*r)/5)*5}
 h=(+e.v||0)/60;if(!h)return null;return Math.round(m*kg*h/5)*5}
const cKcalTxt=e=>{const k=cKcal(e);return k==null?(bodyKg()?'':'Add your weight in Body metrics to see calories burned.'):`About ${k} kcal for you`};
// builder: riding gets a simple Pace choice instead of the speed or level box, and the estimate updates as you type
{const _cf=cardioFields;cardioFields=function(){let h=_cf.apply(this,arguments).replace('<select data-b="X.act">','<select data-b="X.act" data-r>');
 const X2={...X,v:X.dur??X.v,act:X.act||'Treadmill'};
 if(X2.act==='Horse riding'){h=h.replace(/<label>Style<select[^]*?<\/select><\/label>/,`<label>Pace<select data-b="X.int" data-r>${RIDE.map(r=>`<option value="${r[0]}" ${(X.int||'Mixed')===r[0]?'selected':''}>${r[0]}</option>`).join('')}</select></label>`)
  .replace(/<label>Speed, incline or level \(optional\)<input[^>]*><\/label>/,'');if(!X.int)X.int='Mixed';X.mode='Steady'}
 return h+`<p class="sm cfk" style="margin:6px 2px 12px">${cKcalTxt(X2)}</p>`}}
document.addEventListener('input',e=>{const t=e.target;if(!t.dataset||!/^X\.(dur|dist|wk|rs|rd)$/.test(t.dataset.b||''))return;setTimeout(()=>{const c=$('.cfk');if(c)c.textContent=cKcalTxt({...X,v:X.dur??X.v,act:X.act||'Treadmill'})},0)});
// the plan view shows the estimate, and "Pace" for riding
{const _eb=exBlock;exBlock=function(e){let h=_eb.apply(this,arguments);if(e.eq!=='Cardio')return h;if(e.act==='Horse riding'){const r=RIDE.find(x=>x[0]===e.int)||RIDE[0];h=h.replace(/<dt>Settings<\/dt><dd>[^<]*<\/dd>/,`<dt>Pace</dt><dd>${r[1]}</dd>`).replace('Steady cardio','Riding')}
 const k=cKcal(e);return k==null?h:h.replace('</dl>',`<dt>Burns</dt><dd>About ${k} kcal</dd></dl>`)}}
// guided session: riding-friendly set-up text, the estimate before you start, and what you burned when you finish
{const _w=awr;awr=function(){_w.apply(this,arguments);const o=$('#aw');if(!o||!AW)return;const e=AW.d.ex[AW.e]||{};if(e.eq!=='Cardio')return;
 try{if(AW.ph==='load'&&e.act==='Horse riding'){const b=o.querySelector('.big2');const r=RIDE.find(x=>x[0]===e.int)||RIDE[0];if(b)b.innerHTML=`Get your horse ready and mount up<div class="sm" style="font-size:18px;margin-top:10px">${esc(r[1])}</div>`}
  if(AW.ph==='begin'||AW.ph==='set'){const k=cKcal(e),sm=o.querySelector('.big2+small');if(k!=null&&sm&&!sm.dataset.k){sm.dataset.k=1;sm.insertAdjacentHTML('afterend',`<small class="awlt">About ${k} kcal for you</small>`)}}}catch(_){}}}
{const _c=completeSet;completeSet=function(now){const x=AW&&AW.d.ex[AW.e];const r=_c.apply(this,arguments);try{if(x&&x.eq==='Cardio'){const k=cKcal(x);if(k!=null){const d=today();(S.burn=S.burn||{})[d]=(+S.burn[d]||0)+k;save();setTimeout(()=>toast(`Nice. About ${k} kcal burned on that ${x.act==='Horse riding'?'ride':(x.act||'session').toLowerCase()}.`),400)}}}catch(_){}return r}}
{const R=RELEASES.find(r=>r.v==='2026.11.23');if(R)R.items.push({i:'<path d="M4 20c2-6 6-9 11-9l3-4 2 1-1 4c0 4-2 7-5 8"/><path d="M8 20v-4M15 20v-3"/>',h:'Horse riding, and calories for cardio',p:'Horse riding and walking are now in cardio. Just add how long you rode and your pace. Every cardio session shows roughly how many calories it burns for you.'})}
/* ---------- v71: effort for every cardio activity, swim laps, log a session afterwards, burned today, and the new-icon guide ---------- */
// Effort levels use Compendium of Physical Activities values (Ainsworth et al., 2011 and 2024 updates) for light, moderate and
// vigorous versions of each activity, e.g. swimming leisurely 6.0, freestyle moderate 8.3, vigorous 9.8; stationary bike 4.8 / 6.8 / 8.8;
// rowing machine 4.8 / 7.0 / 8.5; elliptical 4.0 / 5.0 / 6.8. kcal ≈ MET × kg × hours (1 MET ≈ 1 kcal/kg/h).
// When a distance and time are given for running, walking or cycling, real speed is used instead (ACSM equations, as in v70).
// New icon: iPhone keeps the icon a Home Screen app was added with, and each Home Screen app has its own storage
// (WebKit bug 181849), so the guide walks through back up, re-add, restore. "x-safari-https://" opens Safari itself from a
// Home Screen app (tested on iOS 15, 17 and 18). Android updates installed app icons by itself (web.dev, manifest updates), so it isn't shown there.
(function(){const st=document.createElement('style');st.textContent=`
#sheet .clg .fopt button{padding:10px 14px}#sheet .clg .row{gap:10px}
#sheet .nis ol{padding-left:0;list-style:none;margin:10px 0}#sheet .nis li{display:flex;gap:12px;padding:10px 0;border-top:1px solid rgba(255,255,255,.08)}
#sheet .nis li:first-child{border-top:0}#sheet .nis li span.n{flex:none;width:26px;height:26px;border-radius:50%;background:rgba(255,255,255,.14);display:grid;place-items:center;font-weight:700;font-size:13px}
#sheet .nis li b{display:block}#sheet .nis li small{display:block;color:var(--dim);font-size:13px;margin-top:2px}
#sheet .nis .btn{margin:8px 0 0}#sheet .nis a.btn{display:inline-flex;text-decoration:none;justify-content:center}
.clr{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-top:1px solid rgba(255,255,255,.08);font-size:14px}.clr:first-of-type{border-top:0}.clr small{color:var(--dim)}`;document.head.appendChild(st)})();

/* --- 1. effort for every activity --- */
const EFF=[['Easy','Easy, could chat'],['Moderate','Moderate, a bit out of breath'],['Hard','Hard, can’t talk much']];
const EMET={Treadmill:[7,9,11],'Exercise bike':[4.8,6.8,8.8],Rower:[4.8,7,8.5],'Cross trainer':[4,5,6.8],'Stair climber':[6,8.8,10],'Ski erg':[5,7,9],'Outdoor run':[7,9,11],'Outdoor cycle':[5.8,7.5,10],Swim:[6,8.3,9.8],Skipping:[8.8,11.8,12.3],Walk:[2.8,3.5,5],Other:[3.5,5,7]};
const effI=e=>Math.max(0,EFF.findIndex(x=>x[0]===(e.eff||'Moderate')));
{const _m=cMet;cMet=function(e){const a=e.act||'Other';if(a==='Horse riding')return _m.apply(this,arguments);
 const min=+e.v||0,km=+e.dist||(e.act==='Swim'&&+e.laps?(+e.laps)*(+e.pool||25)/1000:0);
 if(km>0&&min>0&&/Treadmill|Outdoor run|Walk|Outdoor cycle/.test(a))return _m.call(this,{...e,dist:km});
 return(EMET[a]||EMET.Other)[effI(e)]}}
// swim: laps and pool length instead of km; every other activity gets an effort choice
{const _cf=cardioFields;cardioFields=function(){let h=_cf.apply(this,arguments);const act=X.act||'Treadmill',iv=(X.mode||'Steady')==='Intervals';if(act==='Horse riding')return h;
 const eff=`<label>How hard?<select data-b="X.eff" data-r>${EFF.map(([k,l])=>`<option value="${k}" ${(X.eff||'Moderate')===k?'selected':''}>${l}</option>`).join('')}</select></label>`;
 if(act==='Swim')h=h.replace(/<label>Distance \(km, optional\)<input[^>]*><\/label>/,`<label>Laps (optional)<input type="number" inputmode="numeric" data-b="X.laps" value="${esc(X.laps??'')}"></label></div><div class="row"><label>Pool<select data-b="X.pool" data-r>${[25,33,50,20].map(p=>`<option value="${p}" ${(+X.pool||25)===p?'selected':''}>${p} m</option>`).join('')}</select></label><label style="visibility:hidden"> <input disabled></label>`);
 if(act==='Swim')h=h.replace(/<label>Speed, incline or level \(optional\)<input[^>]*><\/label>/,'');if(!iv)h=h.replace('<p class="sm cfk"',eff+'<p class="sm cfk"');
 if(!X.eff)X.eff='Moderate';return h.replace(/<p class="sm cfk"[^>]*>[^<]*<\/p>/,`<p class="sm cfk" style="margin:6px 2px 12px">${cKcalTxt({...X,v:X.dur??X.v,act})}</p>`)}}
document.addEventListener('input',e=>{const t=e.target;if(!t.dataset||t.dataset.b!=='X.laps')return;setTimeout(()=>{const c=$('.cfk');if(c)c.textContent=cKcalTxt({...X,v:X.dur??X.v,act:X.act||'Treadmill'})},0)});
{const _eb=exBlock;exBlock=function(e){let h=_eb.apply(this,arguments);if(e.eq!=='Cardio'||e.act==='Horse riding'||e.mode==='Intervals')return h;
 const add=[];if(e.act==='Swim'&&+e.laps)add.push(['Laps',`${e.laps} × ${+e.pool||25} m (${(+e.laps*(+e.pool||25)/1000).toFixed(2).replace(/0$/,'')} km)`]);add.push(['Effort',(EFF[effI(e)]||EFF[1])[0]]);
 return h.replace('<dt>Burns</dt>',add.map(x=>`<dt>${x[0]}</dt><dd>${x[1]}</dd>`).join('')+'<dt>Burns</dt>')}}

/* --- 2. log a session you've already done (swimming, a ride, a run without your phone) --- */
let CL=null;
function clSheet(){const c=CL,iv=false,act=c.act,ride=act==='Horse riding',swim=act==='Swim',k=cKcal({...c,eq:'Cardio',v:c.min});
 sheet(`<div class="clg"><h2>Log a session</h2><p class="sm" style="margin:0 0 8px">For workouts you did without your phone. Roughly is fine.</p>
 <label>Activity<select data-cl="act">${CARDIO.map(x=>`<option ${x===act?'selected':''}>${x}</option>`).join('')}</select></label>
 <div class="row"><label>How long (min)<input type="number" inputmode="numeric" data-cl="min" value="${esc(c.min??'')}" placeholder="40"></label>
 ${swim?`<label>Laps (optional)<input type="number" inputmode="numeric" data-cl="laps" value="${esc(c.laps??'')}"></label>`:`<label>Distance (km, optional)<input type="number" inputmode="decimal" step="0.1" data-cl="dist" value="${esc(c.dist??'')}"></label>`}</div>
 ${swim?`<div class="chips" style="padding:0 0 4px">${[25,33,50].map(p=>`<button class="chip ${(+c.pool||25)===p?'on':''}" data-a="clpool" data-i="${p}">${p} m pool</button>`).join('')}</div>`:''}
 <p class="sm" style="margin:10px 2px 0"><b>${ride?'Pace':'How hard was it?'}</b></p><div class="fopt">${(ride?RIDE.map(r=>[r[0],r[1]]):EFF).map(([key,l])=>{const on=(ride?(c.int||'Mixed'):(c.eff||'Moderate'))===key;return`<button class="${on?'on':''}" data-a="cleff" data-i="${key}"><span><b>${esc(l)}</b></span>${on?'<span aria-hidden="true">✓</span>':''}</button>`}).join('')}</div>
 <p class="sm clk" style="margin:0 2px 10px">${k!=null?`About <b>${k} kcal</b> burned`:cKcalTxt({act,v:0})||'Add how long it lasted.'}</p>
 <button class="btn big on" data-a="clsave" ${+c.min>0?'':'disabled'}>Log it</button><button class="btn big" data-a="shx">Cancel</button></div>`)}
const clUpd=()=>{const c=CL;if(!c)return;const k=cKcal({...c,eq:'Cardio',v:c.min}),p=$('#sheet .clk'),b=$('#sheet [data-a=clsave]');if(p)p.innerHTML=k!=null?`About <b>${k} kcal</b> burned`:(cKcalTxt({act:c.act,v:0})||'Add how long it lasted.');if(b)b.disabled=!(+c.min>0)};
document.addEventListener('input',e=>{const t=e.target;if(!CL||!t.dataset||!t.dataset.cl)return;CL[t.dataset.cl]=t.dataset.cl==='act'?t.value:t.value;if(t.dataset.cl==='act'){CL.eff=CL.eff||'Moderate';return clSheet()}clUpd()});
document.addEventListener('change',e=>{const t=e.target;if(CL&&t.dataset&&t.dataset.cl==='act'){CL.act=t.value;clSheet()}});
window.addEventListener('click',e=>{const el=e.target.closest('[data-a=clopen],[data-a=cleff],[data-a=clpool],[data-a=clsave],[data-a=cldel]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();const a=el.dataset.a;
 if(a==='clopen'){CL={act:'Swim',eff:'Moderate',pool:25};return clSheet()}
 if(a==='cleff'){if(CL.act==='Horse riding')CL.int=el.dataset.i;else CL.eff=el.dataset.i;return clSheet()}
 if(a==='clpool'){CL.pool=+el.dataset.i;return clSheet()}
 if(a==='cldel'){const d=today(),L=(S.clog||{})[d]||[],x=L[+el.dataset.i];if(x){L.splice(+el.dataset.i,1);S.burn[d]=Math.max(0,(+S.burn[d]||0)-(+x.k||0));save();render()}return}
 const c=CL,min=+c.min;if(!(min>0))return;const ex={eq:'Cardio',act:c.act,v:min,dist:+c.dist||0,laps:+c.laps||0,pool:+c.pool||25,eff:c.eff,int:c.int};const k=cKcal(ex)||0,d=today();
 ((S.clog=S.clog||{})[d]=S.clog[d]||[]).push({act:c.act,min,dist:ex.dist||undefined,laps:ex.laps||undefined,pool:ex.laps?ex.pool:undefined,eff:c.act==='Horse riding'?(c.int||'Mixed'):(c.eff||'Moderate'),k});
 (S.burn=S.burn||{})[d]=(+S.burn[d]||0)+k;CL=null;save();sheet(null);render();try{fxBurst(null,innerWidth/2,innerHeight/2)}catch(_){}toast(k?`Logged. About ${k} kcal burned.`:'Logged.')},true);
{const _s=showed;showed=function(d){return _s.apply(this,arguments)||!!((S.clog||{})[d]||[]).length}}
// Workout tab: a small card to log one, and today's logged sessions
function clCard(){const d=today(),L=(S.clog||{})[d]||[];
 return`<div class="card"><h2>Did a workout without your phone?</h2>${L.map((x,i)=>`<div class="clr"><span><b>${esc(x.act)}</b>, ${x.min} min${x.laps?`, ${x.laps} laps`:x.dist?`, ${x.dist} km`:''}<br><small>${esc(x.eff||'')}${x.k?` · about ${x.k} kcal`:''}</small></span><button class="glink" data-a="cldel" data-i="${i}">Remove</button></div>`).join('')}<button class="btn" data-a="clopen" style="width:100%;margin-top:${L.length?10:0}px">Log a session</button></div>`}
{const _p=planner;planner=function(){const h=_p.apply(this,arguments);if(D)return h;return h.replace('<h2 style="font-size:22px;margin:22px 2px 10px">Your plans</h2>',clCard()+'<h2 style="font-size:22px;margin:22px 2px 10px">Your plans</h2>')}}

/* --- 3. burned today, alongside calories on the Today card --- */
{const _d=diet;diet=function(){const h=_d.apply(this,arguments);try{const b=+((S.burn||{})[today()])||0;if(!b)return h;return h.replace(/(<b>Today so far<\/b><div class="sm">)([^<]*)(<\/div>)/,(m,a,t,c)=>`${a}${t} <span style="white-space:nowrap">· ${b} kcal burned in workouts</span>${c}`)}catch(_){return h}}}

/* --- 4. the new icon: a one-time guide for people who added Swell before it changed (iPhone only) --- */
const NI_STANDALONE=matchMedia('(display-mode: standalone)').matches||navigator.standalone===true,NI_IOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const NI_URL=(BUD_SITE?location.origin:'https://everythings-swell.netlify.app')+'/?newicon=1';
if(S.iconV==null){S.iconV=S.user?1:2;save()}
function niSheet(){sheet(`<div class="nis"><h2>Swell has a new icon</h2><p class="sm" style="margin:0">Your Home Screen keeps the icon Swell had when you added it. To get the new one, add Swell again. It takes about a minute, and a backup brings all your data across.</p>
 <ol><li><span class="n">1</span><div><b>Back up your data</b><small>Save the file to Files or iCloud Drive.</small><button class="btn" data-a="bkup">Back up now</button></div></li>
 <li><span class="n">2</span><div><b>Open Swell in Safari</b><small>Then tap Share, then Add to Home Screen. Swell will show you how.</small><a class="btn on" href="${NI_URL.replace(/^https:/,'x-safari-https:')}" data-ni="go">Click here</a><small style="margin-top:8px">Didn’t open? <button class="glink" data-a="nicopy" style="display:inline;padding:0">Copy the address</button> and paste it into Safari.</small></div></li>
 <li><span class="n">3</span><div><b>Restore in the new Swell</b><small>Open the new icon, go to Settings, then Restore from a backup, and pick your file.</small></div></li>
 <li><span class="n">4</span><div><b>Remove the old one</b><small>Hold the old icon, then Remove App.</small></div></li></ol>
 <button class="btn big" data-a="nilater">Remind me later</button><button class="glink" data-a="nidone" style="display:block;margin:6px auto 0">I’ve done it, don’t show this again</button></div>`)}
function niGuide(){const ios=NI_IOS,and=/Android/.test(navigator.userAgent);
 sheet(`<div class="nis"><h2>Add Swell to your Home Screen</h2><ol>${ios?`<li><span class="n">1</span><div><b>Tap Share</b><small>The square with an arrow, in Safari’s toolbar (or in the ••• menu).</small></div></li><li><span class="n">2</span><div><b>Tap Add to Home Screen</b><small>Scroll down the list if you can’t see it.</small></div></li><li><span class="n">3</span><div><b>Tap Add</b><small>Then open Swell from the new icon and restore your backup in Settings.</small></div></li>`
 :and?`<li><span class="n">1</span><div><b>Tap the ⋮ menu</b><small>Top right in Chrome.</small></div></li><li><span class="n">2</span><div><b>Tap Add to Home screen or Install app</b></div></li>`:`<li><span class="n">1</span><div><b>Use your browser’s menu</b><small>Look for Add to Home Screen or Install.</small></div></li>`}</ol><button class="btn big on" data-a="shx">Got it</button></div>`)}
window.addEventListener('click',e=>{const el=e.target.closest('[data-a=nilater],[data-a=nidone],[data-a=nicopy],[data-a=niopen],[data-ni=go]');if(!el)return;const a=el.dataset.a||'go';
 if(a==='go'){S.niGo=Date.now();save();return}
 e.stopImmediatePropagation();e.preventDefault();
 if(a==='niopen')return niSheet();
 if(a==='nicopy'){try{navigator.clipboard.writeText(NI_URL.replace('?newicon=1',''));toast('Address copied. Paste it into Safari.')}catch(_){toast(NI_URL.replace('?newicon=1',''))}return}
 if(a==='nilater'){S.niLater=Date.now();save();sheet(null);return}
 S.iconV=2;save();sheet(null);toast('Got it.')},true);
// when to show it: on a Home Screen copy from before the change, iPhone only, once things are quiet, then every few days if put off
setTimeout(()=>{try{if(!NI_STANDALONE||!NI_IOS||S.iconV>=2||!S.user)return;if(S.niLater&&Date.now()-S.niLater<3*864e5)return;if($('#sheet,#wn,#req,#splash,#aw,#tour,.ftip')||ED)return;niSheet()}catch(_){}},6000);
// opened from that link in Safari: show how to add it
setTimeout(()=>{try{if(/[?&]newicon=1/.test(location.search)&&!NI_STANDALONE){history.replaceState(null,'',location.pathname);if(!$('#sheet'))niGuide()}}catch(_){}},1500);
// it stays in Settings for anyone on an old copy
{const _ss=settingsSheet;settingsSheet=function(){const r=_ss.apply(this,arguments);try{if(NI_STANDALONE&&NI_IOS&&S.iconV<2){const L=$('#sheet .setl');if(L&&!L.querySelector('[data-a=niopen]')){L.insertAdjacentHTML('beforeend',`<button data-a="niopen">${ico('<rect x="5" y="5" width="14" height="14" rx="4"/><path d="M9 12h6M12 9v6"/>')}<span>Get the new icon<small>Add Swell to your Home Screen again</small></span></button>`);try{const g=SETG.find(x=>x[0]==='Help');if(g&&!g[1].includes('niopen'))g[1].push('niopen');setGroup()}catch(_){}}}}catch(_){}return r}}

{const R=RELEASES.find(r=>r.v==='2026.11.23');if(R)R.items.push({i:'<path d="M2 16c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2"/><path d="M2 20c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2"/>',h:'Log a session afterwards',p:'Swam, rode or ran without your phone? On Workout, tap Log a session, say how long and how hard, and Swell works out roughly what you burned. Swims can use laps.'})}

RELEASES.push({v:'2026.11.24',date:'Next update',items:[{i:'<circle cx="12" cy="12" r="9"/><path d="M10 8l6 4-6 4z"/>',h:'A better guided tour',p:'The full tour in Settings now points at every feature, including recipes, water, describe a meal and logging a session.'}]});
/* ---------- v72: the full tour works from Settings and covers everything that's new ---------- */
// Found by stepping through it: starting the tour from Settings left the Settings pop-up open over every Home step, so the
// highlights pointed at things hidden behind it, and an action step completed itself. Tall cards are now scrolled to the top
// and only their top part is ringed, so the explanation never covers what it's pointing at. Short, task-based steps that
// point at the real control follow NN/g's guidance on onboarding tutorials (keep them brief, contextual and skippable).
window.addEventListener('click',e=>{const el=e.target.closest('[data-a=tour]');if(!el)return;ED=false;setTimeout(()=>{try{if($('#sheet'))sheet(null);document.querySelectorAll('.ftip').forEach(x=>x.remove());render()}catch(_){}},0)},true);
{const at=(h,step)=>{const i=FULLTOUR.findIndex(x=>x.h===h);FULLTOUR.splice(i<0?FULLTOUR.length:i+1,0,step)};
 const fix=(h,f)=>{const s=FULLTOUR.find(x=>x.h===h);if(s)f(s)};
 const card=t=>a=>a.find(c=>((c.querySelector('h2')||{}).textContent||'').startsWith(t));
 at('Macros',{t:'home',q:'.wd[data-id=water]',h:'Water',p:'Tap the bottle to add a glass. Open the widget to change sizes, take some off, or count coffee and tea towards your water.'});
 at('Water',{t:'home',q:'.grid',h:'Your widgets',p:'Each widget is one part of your day: water, caffeine, sleep, supplements, macros and more. Tap one to open it full screen.'});
 fix('Start workout',s=>{s.p='Guided walks you through a short warm-up, then every set, plate and rest. Log the weight and reps as you go and next time Swell shows what you did and when to add weight.'});
 at('Scan label or barcode',{t:'diet',q:'.dsc',h:'Describe a meal',p:'No label? Type something like “large bowl of chilli” and Swell estimates the calories, macros and fibre from UK food tables. Check the portion and adjust it.'});
 at('Saved meals',{t:'diet',q:'.card',pick:card('Recipes'),h:'Recipes',p:'Build a meal you cook often from its ingredients and servings, then log a portion in one tap.'});
 at('Body metrics',{t:'diet',q:'.trc',h:'Weight trend',p:'Your weigh-ins smoothed into a trend line. After a couple of weeks Swell works out what you really burn and can update your calorie goal.'});
 at('Start any workout',{t:'plan',q:'.card',pick:card('Did a workout'),h:'Log a session',p:'Swam, rode or ran without your phone? Log how long and how hard afterwards, and Swell works out roughly what you burned.'});
 // keep the live tour in step if it's the full one
 if(!TOURESS)tourSet(FULLTOUR)}
/* ---------- v73: shopping lists, one per store, with prices, barcode scanning and a running total ---------- */
// Research: a written list and a set budget are the two habits most linked to spending less on food (WRAP's household food
// research; Which? advice on cutting the supermarket bill: plan meals, write a list, compare unit prices between shops).
// Swell remembers what you paid for each product at each store, so the list can show the week's cost before you go and which of
// your stores would be cheaper for the same list. Prices are only ever what you've entered, never fetched.
(function(){const st=document.createElement('style');st.textContent=`
.shc .chips{padding:2px 0 8px}.shc .shs{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin:2px 2px 10px}.shc .shs b{font-size:24px}
#sheet .shl .shi{display:grid;grid-template-columns:28px 1fr auto;gap:10px;align-items:center;padding:10px 0;border-top:1px solid rgba(255,255,255,.08)}
#sheet .shl .shi:first-child{border-top:0}
#sheet .shl .shi.dn .nm{opacity:.45;text-decoration:line-through}
#sheet .shl .ck{width:26px;height:26px;border-radius:50%;border:2px solid rgba(255,255,255,.45);background:none;padding:0;display:grid;place-items:center;color:#10121a}
#sheet .shl .shi.dn .ck{background:var(--G);border-color:var(--G)}
#sheet .shl .nm{min-width:0;font-size:15px}#sheet .shl .nm small{display:block;color:var(--dim);font-size:12px;margin-top:2px}
#sheet .shl .qp{display:flex;align-items:center;gap:6px}
#sheet .shl .qp button{width:32px;height:32px;border-radius:50%;border:0;background:rgba(255,255,255,.12);color:#fff;font-size:18px;padding:0}
#sheet .shl .qp b{min-width:18px;text-align:center;font-variant-numeric:tabular-nums}
#sheet .shl .pr{display:flex;align-items:center;gap:4px;margin-top:6px}#sheet .shl .pr input{width:84px;margin:0;padding:6px 8px}
#sheet .shl .pr small{color:var(--dim)}
#sheet .shadd{display:flex;gap:8px;margin:6px 0 4px}#sheet .shadd input{flex:1;margin:0}#sheet .shadd .btn{margin:0;flex:none}
#sheet .shtot{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0 6px}#sheet .shtot div{background:rgba(255,255,255,.07);border-radius:14px;padding:10px}#sheet .shtot b{display:block;font-size:20px}#sheet .shtot small{color:var(--dim);font-size:12px}
#sheet .shcmp{font-size:13.5px;background:rgba(59,130,255,.14);border:1px solid rgba(143,190,255,.3);border-radius:14px;padding:9px 12px;margin:6px 0}
#sheet .shacts{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0}#sheet .shacts .btn{margin:0;flex:1 1 45%;font-size:15px;padding:10px 8px;white-space:nowrap}`;document.head.appendChild(st)})();
const SHD=()=>{S.shop=S.shop||{stores:[],cur:null};return S.shop};
const shStore=id=>SHD().stores.find(s=>s.id===id);
const shKey=x=>x.bc?'b'+x.bc:'n'+String(x.n||'').trim().toLowerCase().replace(/\s+/g,' ');
const money=v=>'£'+(Math.round((+v||0)*100)/100).toFixed(2);
// what you last paid for something at a store
const shPrice=(sid,x)=>{const P=((S.prices||{})[sid]||{})[shKey(x)];return P?P.p:null};
const shRemember=(sid,x)=>{if(!(+x.p>0))return;S.prices=S.prices||{};(S.prices[sid]=S.prices[sid]||{})[shKey(x)]={p:+x.p,d:realToday(),n:x.n}};
function shTot(st){let t=0,dn=0,miss=0;(st.items||[]).forEach(x=>{const p=+x.p||0,q=+x.q||1;if(!p)miss++;t+=p*q;if(x.done)dn+=p*q});return{t,dn,miss,n:(st.items||[]).length}}
// the same list priced at your other stores, using what you've paid there
function shCompare(st){const out=[];SHD().stores.forEach(o=>{if(o.id===st.id)return;let t=0,k=0;(st.items||[]).forEach(x=>{const p=shPrice(o.id,x);if(p!=null){t+=p*(+x.q||1);k++}});if(k&&k>=Math.ceil((st.items||[]).length*.6))out.push({n:o.n,t,k})});
 const mine=shTot(st).t;out.sort((a,b)=>a.t-b.t);return out.length&&out[0].t<mine-0.5?out[0]:null}
function shCard(){const D0=SHD(),L=D0.stores;const cur=shStore(D0.cur)||L[0];
 if(!L.length)return`<div class="card shc"><h2>Shopping lists</h2><p class="sm">Keep a list for each shop you use. Scan barcodes as you go, add prices, and see what the week will cost before you get to the till.</p><button class="btn" data-a="shnew" style="width:100%">Add a shop</button></div>`;
 const t=shTot(cur);return`<div class="card shc"><h2>Shopping lists</h2><div class="chips">${L.map(s=>`<button class="chip ${s===cur?'on':''}" data-a="shpick" data-i="${s.id}">${esc(s.n)}</button>`).join('')}<button class="chip" data-a="shnew">+ Shop</button></div>
 <div class="shs"><span><b>${money(t.t)}</b> <span class="sm">for ${t.n} item${t.n===1?'':'s'}${t.miss?`, ${t.miss} without a price`:''}</span></span></div><button class="btn on" data-a="shopen" data-i="${cur.id}" style="width:100%">Open ${esc(cur.n)} list</button></div>`}
{const _d=diet;diet=function(){const h=_d.apply(this,arguments);return h.includes('<div class="card rcl">')?h.replace('<div class="card rcl">',shCard()+'<div class="card rcl">'):h.replace('<div class="card"><h2>Saved meals</h2>',shCard()+'<div class="card"><h2>Saved meals</h2>')}}
let SHO=null;
function shItems(st){const L=(st.items||[]);if(!L.length)return'<p class="sm" style="margin:6px 0">Nothing on the list yet.</p>';
 const ord=[...L.keys()].sort((a,b)=>(L[a].done?1:0)-(L[b].done?1:0));
 return ord.map(i=>{const x=L[i],lp=x.p?null:shPrice(st.id,x);return`<div class="shi ${x.done?'dn':''}"><button class="ck" data-a="shck" data-i="${i}" aria-label="${x.done?'Untick':'Tick'} ${esc(x.n)}">${x.done?'✓':''}</button>
  <div class="nm"><span data-a="shnm" data-i="${i}" style="cursor:text">${esc(x.n)}</span>${x.amt?`<small>${esc(x.amt)}</small>`:''}<div class="pr"><small>£</small><input type="number" inputmode="decimal" step="0.01" data-shp="${i}" value="${x.p??''}" placeholder="${lp!=null?lp.toFixed(2):'price'}" aria-label="Price each"><small>${+x.q>1&&+x.p?`each · ${money(x.p*x.q)}`:'each'}</small></div></div>
  <div class="qp"><button data-a="shq" data-i="${i}" data-d="-1" aria-label="One fewer">−</button><b>${+x.q||1}</b><button data-a="shq" data-i="${i}" data-d="1" aria-label="One more">+</button></div></div>`}).join('')}
function shParts(st){const t=shTot(st),c=shCompare(st);return{
 tot:`<div><b>${money(t.t)}</b><small>Whole list${t.miss?` (${t.miss} unpriced)`:''}</small></div><div><b>${money(t.dn)}</b><small>In your trolley</small></div>`,
 cmp:c?`<div class="shcmp">This list would be about <b>${money(c.t)}</b> at ${esc(c.n)}, going by what you’ve paid there.</div>`:''}}
function shSheet(id){const st=shStore(id);if(!st)return;SHO={id};const P=shParts(st);
 sheet(`<div class="shl-wrap"><h2>${esc(st.n)}</h2><div class="shtot">${P.tot}</div><div class="shcmpw">${P.cmp}</div>
 <div class="shadd"><input data-shq placeholder="Add an item, e.g. 2 x milk" enterkeyhint="done" autocomplete="off"><button class="btn on" data-a="shadd">Add</button></div>
 <div class="shacts"><button class="btn" data-a="shscan">Scan barcode</button><button class="btn" data-a="shrc">Add recipe</button></div>
 <div class="shl">${shItems(st)}</div>
 <div class="shacts" style="margin-top:14px"><button class="btn" data-a="shweek">New week</button><button class="btn" data-a="shclr">Clear ticked</button><button class="btn" data-a="shcopy">Copy list</button><button class="btn" data-a="shren">Rename</button></div>
 <button class="btn big" data-a="shx">Done</button></div>`)}
function shPaint(){const st=SHO&&shStore(SHO.id);if(!st)return;const l=$('#sheet .shl');if(!l)return shSheet(SHO.id);l.innerHTML=shItems(st);const P=shParts(st),t=$('#sheet .shtot'),c=$('#sheet .shcmpw');if(t)t.innerHTML=P.tot;if(c)c.innerHTML=P.cmp}
// "6 eggs", "2 x milk", "chicken breast 500g": a leading number becomes the quantity, the rest stays as written
function shParse(v){let q=1,n=v.trim();const m=n.match(/^(\d{1,2})\s*(?:x|×)\s*(.+)$/i)||n.match(/^(.+?)\s*(?:x|×)\s*(\d{1,2})$/i);if(m){const num=/^\d+$/.test(m[1])?m[1]:m[2],rest=/^\d+$/.test(m[1])?m[2]:m[1];q=+num;n=rest.trim()}return{n:n.charAt(0).toUpperCase()+n.slice(1),q:Math.max(1,Math.min(99,q)),amt:''}}
function shAdd(st,x){st.items=st.items||[];const k=shKey(x),ex=st.items.find(y=>shKey(y)===k&&!y.done);if(ex){ex.q=Math.min(99,(+ex.q||1)+(+x.q||1));return ex}
 const lp=shPrice(st.id,x);const it={n:x.n,q:+x.q||1,amt:x.amt||'',bc:x.bc||'',p:x.p!=null?x.p:(lp!=null?lp:null),done:false,at:Date.now()};st.items.push(it);return it}
document.addEventListener('input',e=>{const t=e.target;if(!t.dataset||t.dataset.shp==null||!SHO)return;const st=shStore(SHO.id),x=st&&st.items[+t.dataset.shp];if(!x)return;const v=numIn(t.value);x.p=t.value===''||isNaN(v)?null:Math.max(0,Math.min(999,v));shRemember(st.id,x);save();
 const P=shParts(st),tt=$('#sheet .shtot'),c=$('#sheet .shcmpw');if(tt)tt.innerHTML=P.tot;if(c)c.innerHTML=P.cmp});
document.addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.shp!=null&&SHO)shPaint()});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches&&e.target.matches('[data-shq]')){e.preventDefault();const b=$('#sheet [data-a=shadd]');b&&b.click()}});
window.addEventListener('click',e=>{const el=e.target.closest('[data-a^=sh]');if(!el)return;const a=el.dataset.a;if(!/^sh(new|pick|open|add|scan|rc|rcp|ck|q|week|clr|copy|ren|rename|del|mk|nm|nmok)$/.test(a))return;e.stopImmediatePropagation();e.preventDefault();
 const D0=SHD(),st=SHO&&shStore(SHO.id);
 if(a==='shnew'){const sugg=['Sainsbury’s','Tesco','Aldi','Lidl','Asda','Morrisons','Co-op','M&S','Waitrose','Iceland'].filter(n=>!D0.stores.some(s=>s.n===n));
  sheet(`<h2>Add a shop</h2><div class="chips" style="flex-wrap:wrap">${sugg.map(n=>`<button class="chip" data-a="shmk" data-i="${esc(n)}">${esc(n)}</button>`).join('')}</div><input data-shname placeholder="Or type a name" maxlength="30"><button class="btn big on" data-a="shmk">Add shop</button><button class="btn big" data-a="shx">Cancel</button>`);return}
 if(a==='shmk'){const n=(el.dataset.i||($('#sheet [data-shname]')||{}).value||'').trim();if(!n)return;const s={id:'s'+Date.now().toString(36),n:n.slice(0,30),items:[]};D0.stores.push(s);D0.cur=s.id;save();sheet(null);render();setTimeout(()=>shSheet(s.id),30);return}
 if(a==='shpick'){D0.cur=el.dataset.i;save();render();return}
 if(a==='shopen'){D0.cur=el.dataset.i;save();return shSheet(el.dataset.i)}
 if(!st)return;
 if(a==='shadd'){const q=$('#sheet [data-shq]'),v=q?q.value.trim():'';if(!v)return;shAdd(st,shParse(v));save();q.value='';shPaint();q.focus({preventScroll:true});return}
 if(a==='shck'){const x=st.items[+el.dataset.i];if(x){x.done=!x.done;try{navigator.vibrate&&navigator.vibrate(6)}catch(_){}}save();return shPaint()}
 if(a==='shq'){const x=st.items[+el.dataset.i];if(!x)return;const nq=(+x.q||1)+(+el.dataset.d);if(nq<1){st.items.splice(+el.dataset.i,1);toast(`${x.n} removed.`)}else x.q=Math.min(99,nq);save();return shPaint()}
 if(a==='shweek'){(st.items||[]).forEach(x=>x.done=false);save();toast('Everything’s back on the list for this week.');return shPaint()}
 if(a==='shclr'){const n0=st.items.length;st.items=st.items.filter(x=>!x.done);save();toast(n0-st.items.length?`${n0-st.items.length} ticked item${n0-st.items.length===1?'':'s'} cleared.`:'Nothing ticked yet.');return shPaint()}
 if(a==='shcopy'){const t=`${st.n} list\n`+st.items.filter(x=>!x.done).map(x=>`${+x.q>1?x.q+' × ':''}${x.n}${x.p?` (${money(x.p*(+x.q||1))})`:''}`).join('\n')+`\nTotal: ${money(shTot(st).t)}`;try{navigator.clipboard.writeText(t);toast('List copied.')}catch(_){toast('Couldn’t copy on this phone.')}return}
 if(a==='shren'){sheet(`<h2>${esc(st.n)}</h2><input data-shname value="${esc(st.n)}" maxlength="30"><button class="btn big on" data-a="shrename">Save name</button><button class="btn big" data-a="shdel">Delete this list</button><button class="btn big" data-a="shopen" data-i="${st.id}">Back</button>`);return}
 if(a==='shrename'){const n=(($('#sheet [data-shname]')||{}).value||'').trim();if(n)st.n=n.slice(0,30);save();render();return shSheet(st.id)}
 if(a==='shdel'){D0.stores=D0.stores.filter(s=>s!==st);D0.cur=(D0.stores[0]||{}).id||null;SHO=null;save();sheet(null);render();toast('List deleted.');return}
 if(a==='shrc'){const R=S.recipes||[];if(!R.length){toast('Save a recipe first, then add its ingredients here.');return}
  sheet(`<h2>Add a recipe</h2><p class="sm" style="margin:0 0 8px">Its ingredients go on your ${esc(st.n)} list.</p><div class="fopt">${R.map((r,i)=>`<button data-a="shrcp" data-i="${i}"><span><b>${esc(r.n)}</b><small>${r.items.length} ingredient${r.items.length===1?'':'s'}</small></span></button>`).join('')}</div><button class="btn big" data-a="shopen" data-i="${st.id}">Back</button>`);return}
 if(a==='shrcp'){const r=(S.recipes||[])[+el.dataset.i];if(!r)return;r.items.forEach(x=>{const nm=(x.nm||x.q||'').split(',')[0].trim();shAdd(st,{n:nm.charAt(0).toUpperCase()+nm.slice(1),q:1,amt:x.g?x.g+' g':''})});save();shSheet(st.id);toast(`${r.items.length} ingredient${r.items.length===1?'':'s'} from ${r.n} added.`);return}
 if(a==='shscan'){SHO.scan=1;bcOpen('shop');return}
 if(a==='shnm'){const x=st.items[+el.dataset.i];if(!x)return;sheet(`<h2>Rename item</h2><input data-shname value="${esc(x.n)}" maxlength="50"><button class="btn big on" data-a="shnmok" data-i="${el.dataset.i}">Save</button><button class="btn big" data-a="shopen" data-i="${st.id}">Back</button>`);const i=$('#sheet [data-shname]');i&&i.focus();return}
 if(a==='shnmok'){const x=st.items[+el.dataset.i],n=(($('#sheet [data-shname]')||{}).value||'').trim();if(x&&n)x.n=n.slice(0,50);save();return shSheet(st.id)}},true);
// a barcode Open Food Facts doesn't know still goes on the list, ready to name
{const _br=bcRender;bcRender=function(){if(BC&&BC.mode==='shop'&&(BC.st==='nf'||BC.st==='off')){const p={n:'',b:''};setTimeout(()=>{if(BC&&BC.mode==='shop'){bcDone(p);const st=SHO&&shStore(SHO.id);const it=st&&st.items[st.items.length-1];if(it&&!it.n){it.n='New item';save();shPaint()}toast('Couldn’t find that one. Tap its name to rename it.')}},0);return}return _br.apply(this,arguments)}}
// barcode scanning for the list: the product name comes from Open Food Facts (straight from the phone), the price from you
{const _bd=bcDone;bcDone=function(p){if(!BC||BC.mode!=='shop')return _bd.apply(this,arguments);const code=BC.code;bcClose();const st=SHO&&shStore(SHO.id);if(!st)return;
 const it=shAdd(st,{n:[p.b,p.n].filter(Boolean).join(' ').slice(0,50)||'New item',q:1,bc:code||'',amt:p.ss||''});save();shSheet(st.id);
 setTimeout(()=>{const i=st.items.indexOf(it),inp=$(`#sheet [data-shp="${i}"]`);if(inp){inp.scrollIntoView({block:'center'});if(!it.p)inp.focus()}},120);toast(it.p?`${it.n} added at ${money(it.p)}.`:`${it.n} added. Pop the price in.`)}}
{const _bl=bcLook;bcLook=function(code){if(BC&&BC.mode==='shop'){const c=String(code).replace(/\D/g,''),h=(S.bc||{})[c];if(h&&h.n){BC.code=c;return bcDone(h)}}return _bl.apply(this,arguments)}}
{const _sh=sheet;sheet=function(h){if(!h)SHO=SHO&&$('#sheet .shl')?null:SHO;return _sh.apply(this,arguments)}}
FULLTOUR.splice(Math.max(0,FULLTOUR.findIndex(x=>x.h==='Recipes')),0,{t:'diet',q:'.shc',h:'Shopping lists',p:'A list for each shop. Scan barcodes in store, add what you paid, and see the week’s total before the till. Swell remembers prices for next time.'});if(!TOURESS)tourSet(FULLTOUR);
{const R=RELEASES.find(r=>r.v===APP_VER);if(R)R.items.push({i:'<path d="M3 4h2l2.4 10.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/><circle cx="10" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/>',h:'Shopping lists',p:'On Diet, keep a list for each shop. Scan barcodes, add prices, tick things off, and see what the week will cost.'})}

/* ---------- v74: fixes from testing on the phone ---------- */
// Notes: double-tap zoom is turned off with touch-action: manipulation (the cause of the dock appearing half-way up the page:
// a zoomed page shows fixed bars mid-screen). Caffeine reminders now count an early coffee as your first one. Scanned drinks
// are measured in ml and count towards water; scanned items with caffeine go into the caffeine log too. Drinks with next to no
// calories or macros (water, Diet Coke, sugar-free energy drinks) stay out of the food log, where they'd only add clutter.
(function(){const st=document.createElement('style');st.textContent=`
html{touch-action:manipulation}
.wq{flex:none!important;width:auto!important;align-self:center;margin:2px auto!important;padding:4px 6px!important;border-radius:18px}
.qa{margin:0 0 12px!important;padding:2px 0 4px!important;-webkit-mask-image:linear-gradient(90deg,#000 88%,transparent);mask-image:linear-gradient(90deg,#000 88%,transparent)}
.qa .chip{max-width:200px}.qa .chip span{display:block;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#sheet .mebtns{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:10px}#sheet .mebtns .btn{margin:0;width:100%}
#sheet .mesv{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:10px 2px 0;font-size:15px}`;document.head.appendChild(st)})();
// tidy shouty product names ("CHICKEN SATAY SKEWERS" becomes "Chicken satay skewers")
const niceName=n=>{n=String(n||'').trim();return n.length>3&&n===n.toUpperCase()&&/[A-Z]/.test(n)?n.charAt(0)+n.slice(1).toLowerCase():n};
{const _q=qaHTML;qaHTML=function(){return _q.apply(this,arguments).replace(/<span>([^<]*)<\/span><small>/g,(m,t)=>`<span>${niceName(t)}</span><small>`)}}

/* 1. tapping the Goal widget opens it, whatever its size */
document.addEventListener('click',e=>{const w=e.target.closest('#app .grid:not(.edit) .wd[data-id=goal]');if(!w||ED||e.target.closest('button,input,a,[data-a]'))return;if(S.goal2)goalSheet();else{GF={type:'Lose weight'};sheet(gForm())}});
(function(){const st=document.createElement('style');st.textContent='.wd[data-id=goal]{cursor:pointer}';document.head.appendChild(st)})();

/* 2. Coming up shows the session after today when Today's workout is already on Home, so the two never say the same thing */
{const _cu=comingUp;comingUp=function(l){const has=(S.lay||[]).some(x=>x.id==='work'),n=nextUp();if(!has||!n||n.i!==0)return _cu.apply(this,arguments);
 const _n=nextUp;nextUp=function(){const p=activePlan();if(!p||!p.days.length)return null;ensureSched();const r=realToday();for(let i=1;i<42;i++){const d=addDays(r,i),s=S.sch[d];if(s!=null&&!(S.fd||{})[d])return{i,d,day:p.days[s%p.days.length]}}return null};
 try{return _cu.apply(this,arguments)}finally{nextUp=_n}}}

/* 4. pop-ups above the keyboard: the backdrop fills the visible screen and the card keeps its place, never pushed under the status bar */
{const kbFix=()=>{const v=window.visualViewport;if(!v)return;const kb=innerHeight-v.height>120;document.querySelectorAll('#sheet,#req,#mw,#imp,#wn').forEach(o=>{if(!kb){o.style.paddingBottom='';return}
  const h=Math.min(v.height,innerHeight-(typeof KBMAX!=='undefined'&&KBMAX?KBMAX:innerHeight-v.height));o.style.top=v.offsetTop+'px';o.style.height=v.height+'px';o.style.paddingTop='calc(10px + env(safe-area-inset-top,0px))';o.style.paddingBottom=(12+Math.max(0,v.height-h))+'px';
  const c=o.querySelector('.mwc');if(c)c.style.maxHeight=Math.max(200,h-24-(v.offsetTop?0:0))+'px'});if(!kb)document.querySelectorAll('#sheet .mwc,#req .mwc,#mw .mwc,#imp .mwc,#wn .mwc').forEach(c=>c.style.maxHeight='')};
 if(window.visualViewport){visualViewport.addEventListener('resize',()=>setTimeout(kbFix,0));visualViewport.addEventListener('scroll',()=>setTimeout(kbFix,0))}}

/* 6. Edit meal: save it to Saved meals, and the two buttons share the width */
{const _f=meForm;meForm=function(){let h=_f.apply(this,arguments);const x=ME&&ME.x,sv=x&&(S.saved||[]).some(y=>y.n===x.n&&+y.k===+x.k);
 h=h.replace('<p class="sm">Your totals for the day update to match.</p>',`<p class="sm">Your totals for the day update to match.</p><label class="mesv"><span>Keep in Saved meals</span><button class="tg ${sv||ME.sv?'on':''}" data-a="mesv" role="switch" aria-checked="${!!(sv||ME.sv)}" aria-label="Keep in Saved meals"></button></label>`);
 return h.replace('<div class="row"><button class="btn" data-a="medel">Delete meal</button><button class="btn" data-a="shx">Cancel</button></div>','<div class="mebtns"><button class="btn" data-a="medel">Delete meal</button><button class="btn" data-a="shx">Cancel</button></div>')}}
window.addEventListener('click',e=>{const el=e.target.closest('#sheet [data-a=mesv]');if(!el||!ME)return;e.stopImmediatePropagation();e.preventDefault();ME.sv=!el.classList.contains('on');el.classList.toggle('on',ME.sv);el.setAttribute('aria-checked',ME.sv)},true);
window.addEventListener('click',e=>{const el=e.target.closest('#sheet [data-a=mesave]');if(!el||!ME)return;const was=(S.saved||[]).findIndex(y=>y.n===ME.x.n),want=ME.sv,idx=ME.i,d0=today();
 setTimeout(()=>{try{if(want===undefined)return;const L=(S.meals||{})[d0]||[],src=L[idx];if(!src)return;S.saved=S.saved||[];const i=S.saved.findIndex(y=>y.n===src.n);
  if(want&&i<0){S.saved.push({n:src.n,k:+src.k||0,p:+src.p||0,f:+src.f||0,c:+src.c||0,fb:src.fb});toast('Saved for next time.')}else if(want===false&&i>=0&&was>=0){S.saved.splice(i,1)}save();render()}catch(_){}},0)},true);

/* 9. the tour's highlight follows its target while the page settles, so it always sits on the right thing */
(function loop(){try{const o=$('#tour');if(o&&typeof TEL!=='undefined'&&TEL&&TEL.isConnected){const rg=o.querySelector('.tring');if(rg&&rg.style.opacity!=='0'){const r0=TEL.getBoundingClientRect(),vh=innerHeight,hh=Math.min(r0.height,vh*.44),pad=8,top=Math.max(4,r0.top-pad),h=Math.min(r0.top+hh+pad,vh-4)-top;
  const L=Math.round(r0.left-pad),T=Math.round(top),W=Math.round(r0.width+pad*2),H=Math.round(h);if(Math.abs(parseFloat(rg.style.top)-T)>1||Math.abs(parseFloat(rg.style.left)-L)>1||Math.abs(parseFloat(rg.style.height)-H)>1){Object.assign(rg.style,{left:L+'px',top:T+'px',width:W+'px',height:H+'px'});
   const cd=o.querySelector('.tcard');if(cd&&cd.dataset.k&&cd.dataset.k!=='end'&&cd.dataset.k!=='ok'){const below=r0.top+hh/2<vh/2;cd.style.top=below?Math.min(T+H+14,vh-260)+'px':'';cd.style.bottom=below?'':Math.min(vh-T+14,vh-260)+'px'}}}}}catch(_){}requestAnimationFrame(loop)})();

/* 12. a refresh keeps you on the tab you were on (a fresh launch still opens on Home) */
try{const t=sessionStorage.getItem('swTab');if(t&&['diet','plan','timer'].includes(t)&&S.user&&S.setup&&S.setup.done)tab=t}catch(_){}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{sessionStorage.setItem('swTab',tab)}catch(_){}return r}}

/* 14. pulling a full-screen page down shrinks it back into its widget, from wherever you dragged it */
{const _fc=fsClose;fsClose=function(){const o=$('#fs');if(o&&o.style.transform){const cur=o.style.transform,br=o.style.borderRadius;o.style.transform='';o.style.borderRadius='';if(!MRM())o.animate([{transform:cur,borderRadius:br||'0px'},{transform:'none',borderRadius:'0px'}],{duration:400,easing:typeof FSE!=='undefined'?FSE:'cubic-bezier(.2,.8,.2,1)'})}return _fc.apply(this,arguments)}}

/* 11, 17, 23. scanned drinks: ml, water, caffeine, and only real food in the food log */
const CAFGUESS=[[/red ?bull/i,32],[/monster|relentless|rockstar|reign|nos\b/i,32],[/prime energy|celsius|ghost energy|c4 energy/i,56],[/diet coke|coke light|coca[- ]cola light/i,12.9],[/coke zero|coca[- ]cola zero|zero sugar cola/i,9.6],[/coca[- ]cola|\bcoke\b/i,9.7],[/pepsi max|pepsi zero/i,13],[/pepsi/i,10.5],[/dr ?pepper/i,12.4],[/irn[- ]bru/i,4.5],[/mountain dew/i,16],[/cold brew|iced coffee|frappuccino|latte|cappuccino|coffee/i,30],[/green tea|matcha/i,12],[/\btea\b/i,10]];
{const _bp=bcProd;bcProd=function(j){const p=_bp.apply(this,arguments),P=j.product||{},n=P.nutriments||{},cats=(P.categories_tags||[]).join(' '),q=String(P.quantity||''),ss=String(P.serving_size||'');
 const vol=s=>{const m=String(s).match(/(\d+(?:[.,]\d+)?)\s*(ml|cl|l)\b/i);if(!m)return null;const v=+m[1].replace(',','.');return Math.round(m[2].toLowerCase()==='l'?v*1000:m[2].toLowerCase()==='cl'?v*10:v)};
 p.ml=vol(q)||(String(P.product_quantity_unit||'').toLowerCase()==='ml'&&+P.product_quantity?Math.round(+P.product_quantity):null);p.sml=vol(ss);
 p.drink=/en:(beverages|waters|drinks|sodas|energy-drinks|soft-drinks|juices|teas|coffees|milks|plant-milks)/.test(cats)||!!(p.ml&&!/\bg\b/i.test(q))||!!p.sml;
 p.sug100=n.sugars_100g!=null&&n.sugars_100g!==''?+n.sugars_100g:null;p.sugs=n.sugars_serving!=null&&n.sugars_serving!==''?+n.sugars_serving:null;
 if(p.caf100==null){const name=[p.b,p.n].join(' ');const g=CAFGUESS.find(([re])=>re.test(name));if(g&&(p.drink||/energy|cola|coffee|tea/i.test(name))&&!/decaf|caffeine[- ]free|0 ?caffeine/i.test(name)){p.caf100=g[1];p.cafGuess=1}}
 if(p.drink&&p.sml&&!p.sg)p.sg=p.sml;return p}}
// the amount screen talks in ml for drinks, and offers the whole bottle or can
{const _bs=bpSheet;bpSheet=function(){_bs.apply(this,arguments);try{const p=BPD&&BPD.p;if(!p||!p.drink)return;const c=$('#sheet .mwc');if(!c)return;
  c.innerHTML=c.innerHTML.replace('How much did you have? (g)','How much did you drink? (ml)').replace(/>100 g</,'>100 ml<').replace(/\((\d+) g\)/,'($1 ml)');
  const ch=c.querySelector('.chips');if(ch&&p.ml&&!ch.querySelector(`[data-i="${p.ml}"]`))ch.insertAdjacentHTML('afterbegin',`<button class="chip ${BPD.g===p.ml?'on':''}" data-a="bpg" data-i="${p.ml}">Whole ${p.ml>=1000?(p.ml/1000)+' L':p.ml+' ml'}</button>`);
  const v=bpVals(),cafmg=p.caf100!=null?Math.round(p.caf100*BPD.g/100):0;const add=[`<b>${BPD.g} ml</b> towards your water`];if(cafmg>=20)add.push(`<b>${cafmg} mg</b> caffeine${p.cafGuess?' (typical for this drink)':''}`);
  const btn=c.querySelector('[data-a=bpadd]');if(btn)btn.insertAdjacentHTML('beforebegin',`<p class="sm bpx" style="margin:4px 2px 10px">${add.join(' · ')}${bpTrivial(v)?'. Hardly any calories, so it stays out of your food log.':''}</p>`)}catch(_){}}}
const bpTrivial=v=>(+v.k||0)<5&&(+v.p||0)<1&&(+v.f||0)<1&&(+v.c||0)<1;
// what happens when you tap Add
function bpHook(v,nm,t){const p=BPD&&BPD.p;if(!p)return null;nm=niceName(p.b&&!String(p.n||'').toLowerCase().includes(String(p.b).toLowerCase())?`${p.b} ${p.n||''}`.trim():nm).slice(0,50);const g=+BPD.g||0,out=[];const cafmg=p.caf100!=null?Math.round(p.caf100*g/100):0;
 if(p.sug100!=null)v.sug=Math.round(p.sug100*g/10)/10;
 const food=!(p.drink&&bpTrivial(v))&&!(cafmg>=20&&bpTrivial(v));
 if(food){S.meals=S.meals||{};(S.meals[t]=S.meals[t]||[]).push({n:nm,...v,drink:p.drink?1:undefined,ml:p.drink?g:undefined});addTot(v,1);out.push(`${Math.round(v.k)} kcal`)}
 if(p.drink&&g>0){S.water=S.water||{};S.water[t]=Math.max(0,(+S.water[t]||0)+g);out.push(`${g} ml water`);try{btKick(1)}catch(_){}}
 if(cafmg>=20){S.cafl=S.cafl||{};(S.cafl[t]=S.cafl[t]||[]).push({t:nowMin(),mg:cafmg,n:nm,k:0,scan:1});out.push(`${cafmg} mg caffeine`);try{remSync(true)}catch(_){}}
 return`${nm}: ${out.join(', ')||'added'}.`}
{const R=RELEASES.find(r=>r.v===APP_VER);if(R)R.items.push({i:'<path d="M8 2h8l-1 4H9z"/><path d="M9 6c-1 2-2 3-2 6v8a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-8c0-3-1-4-2-6"/>',h:'Scanned drinks count as water',p:'Scan a drink and Swell measures it in ml, adds it to your water, logs any caffeine, and only puts it in your food log if it has calories worth counting.'})}

