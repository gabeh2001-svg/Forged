/* ===== v142: streamlining. Sections fold away (weekly and set-once things start folded), each page gets a small
   set-up button, Goal is redrawn at every size and for every goal type, the Calm orb becomes a slow tide in a glass
   circle, mood is removed, and the green tick after a tap is gone ===== */
// Research notes for this block:
// - Show the smallest useful set for the task and reveal the rest on request (progressive disclosure, Nielsen
//   Norman Group 2006); decision time grows with the number of options on screen (Hick 1952; Hyman 1953). So
//   daily things stay open, weekly things fold to a heading, and set-once things sit behind one button per page.
// - Fewer than 5% of people change defaults (cited in Uxcel, "8 design tips to reduce cognitive load", read
//   14/11/2026), so what starts folded matters more than the option to fold.
// - Confirmation should come from the thing itself changing (a ticked box, a moved number), not an extra badge:
//   redundant feedback adds noise (Nielsen's heuristic 1, visibility of system status, satisfied by the state
//   change; Tufte on non-data ink). The tick badge is replaced by a light haptic only.
// - Calm orb: paced-breathing visuals work by giving one slow, continuous motion to follow, in then out, with no
//   sudden change (the approach used by watch breathing apps and resonance-breathing pacers; Lehrer and Gevirtz
//   2014). Swell's version is its own: water rising and falling in a glass circle, about 5.5 breaths a minute.
//   Cool blues are rated as calmer than warm hues (Valdez and Mehrabian 1994, J. Exp. Psychology: General).
(function(){const st=document.createElement('style');st.textContent=`
.fhid{display:none!important}
#app>h3.dsec.fd{cursor:pointer;-webkit-tap-highlight-color:transparent;padding-top:6px;padding-bottom:6px}
#app>h3.dsec.fd .fch{order:3;width:16px;height:16px;flex:none;opacity:.55;transition:transform .25s cubic-bezier(.16,1,.3,1)}
#app>h3.dsec.fd.shut .fch{transform:rotate(-90deg)}
#app>h3.dsec.fd{white-space:nowrap}#app>h3.dsec.fd .fct{order:2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:58%;font-weight:500;letter-spacing:0;text-transform:none;opacity:.6;font-size:12px}
#app>h3.dsec.fd::after{order:1}
.pgcog{all:unset;box-sizing:border-box;cursor:pointer;width:38px;height:38px;border-radius:50%;display:grid;place-items:center;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.1);color:#F3F1EC;flex:none}
.pgcog svg{width:18px;height:18px}
.pgs .opt{all:unset;cursor:pointer;display:flex;align-items:center;gap:12px;width:100%;box-sizing:border-box;padding:14px 2px;border-top:1px solid rgba(255,255,255,.08)}
.pgs .opt:first-of-type{border-top:0}.pgs .opt span{flex:1;min-width:0}.pgs .opt b{display:block;font-size:16px;font-weight:650}.pgs .opt small{display:block;font-size:12.5px;color:rgba(243,241,236,.6);margin-top:2px}
.pgs .opt svg{width:18px;height:18px;flex:none;opacity:.45}
.tide{display:block;width:100%;height:100%;overflow:hidden;border-radius:50%}
.tide .lv{animation:tdlv 10.9s cubic-bezier(.45,0,.55,1) infinite}
.tide .w1{animation:tdx 7s linear infinite}.tide .w2{animation:tdx 11s linear infinite reverse}.tide .w3{animation:tdx 16s linear infinite}
@keyframes tdlv{0%,100%{transform:translateY(13px)}50%{transform:translateY(-15px)}}
@keyframes tdx{from{transform:translateX(0)}to{transform:translateX(-50px)}}
.corb{background:none!important;animation:none!important;border-radius:50%;filter:drop-shadow(0 0 10px rgba(96,170,220,.28))}
.corb::before,.corb::after{display:none!important}
.clw .orbw{overflow:hidden;padding:4px}.clw .corb{width:70px;height:70px}.clw.m .corb{width:64px;height:64px}.clw.l .corb{width:118px;height:118px}
.cls .corb{width:84px!important;height:84px!important}
#br .orb{background:none!important;box-shadow:none!important;filter:drop-shadow(0 0 40px rgba(110,190,240,.3))}
#br .end .chips,#br .end p.mdq{display:none}
#br .orb .tide{opacity:.78}#br{text-shadow:0 1px 14px rgba(4,12,22,.85)}
.gv{display:flex;flex-direction:column;height:100%;min-height:0;overflow:hidden;cursor:pointer}.gv>*{flex:none}
.gv .garcw{position:relative;margin:0 auto;width:100%}
.gv .garcw svg{display:block;width:100%;height:auto;overflow:visible}
.gv .gmid{position:absolute;left:0;right:0;bottom:4%;text-align:center;line-height:1}
.gv .gmid b{display:block;font-family:'Archivo',system-ui,sans-serif;font-stretch:72%;font-weight:900;letter-spacing:-.01em}
.gv .gmid span{display:block;color:rgba(243,241,236,.65);margin-top:5px}
.gv .gnm{font-weight:650;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gv .gsb{color:rgba(243,241,236,.65);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.gv.s .garcw{max-width:98px;margin-top:auto}.gv.s .gmid b{font-size:17px}.gv.s .gmid span{display:none}.gv.s .gnm{font-size:13px;text-align:center;margin-top:6px}.gv.s .gsb{font-size:11.5px;text-align:center;margin-top:1px}
.gv.m{flex-direction:row;align-items:center;gap:16px}.gv.m .garcw{width:44%;max-width:150px;margin:0}.gv.m .gmid b{font-size:22px}.gv.m .gmid span{display:none}.gv.m .tx{flex:1;min-width:0}.gv.m .gnm{font-size:16px;margin-top:6px}.gv.m .gsb{font-size:13px;margin-top:3px}.gv.m .gpc{font-size:12.5px;color:rgba(243,241,236,.7);margin-top:6px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;line-height:1.3}
.gv.l .gnm{font-size:15px;margin-top:6px}.gv.l .garcw{max-width:232px}.gv.l .gmid b{font-size:34px}.gv.l .gmid span{font-size:12.5px}
.gv .ends{display:flex;justify-content:space-between;font-size:12px;color:rgba(243,241,236,.6);max-width:264px;width:100%;margin:2px auto 0}.gv .ends b{color:#F3F1EC;font-weight:650}
.gv .st3{display:grid;grid-template-columns:repeat(3,1fr);margin-top:9px;border-top:1px solid rgba(255,255,255,.09);padding-top:10px}
.gv .st3 div{min-width:0;padding:0 8px;border-left:1px solid rgba(255,255,255,.09)}.gv .st3 div:first-child{border-left:0;padding-left:0}
.gv .st3 b{display:block;font-size:16px;font-weight:700;white-space:nowrap}.gv .st3 span{display:block;font-size:11.5px;color:rgba(243,241,236,.58);margin-top:2px}
.gv .pace{font-size:13px;line-height:1.35;color:rgba(243,241,236,.72);margin-top:8px;overflow:hidden;display:-webkit-box;-webkit-line-clamp:1;-webkit-box-orient:vertical}.gv .pace b{color:#F3F1EC;font-weight:650}
@media(prefers-reduced-motion:reduce){.tide .lv,.tide .w1,.tide .w2,.tide .w3{animation:none}}
`;document.head.appendChild(st)})();

// ---- no tick badge after a tap: the thing you tapped changing is the confirmation
pressOk=function(){try{navigator.vibrate&&navigator.vibrate(6)}catch(_){}};

// ---- the tide: water rising as you breathe in and settling as you breathe out
let TDN=0;
function tideSvg(){const id='td'+(++TDN),wave=(y,a)=>{let d=`M-100,${y}`;for(let x=-100;x<200;x+=25)d+=` q6.25,${-a} 12.5,0 t12.5,0`;return d+' V160 H-100 Z'};
 return`<svg class="tide" viewBox="0 0 100 100" aria-hidden="true"><defs><clipPath id="${id}c"><circle cx="50" cy="50" r="46"/></clipPath><radialGradient id="${id}b" cx=".5" cy=".3" r=".8"><stop offset="0" stop-color="#17364E"/><stop offset="1" stop-color="#0A1826"/></radialGradient><linearGradient id="${id}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFE6F7"/><stop offset=".5" stop-color="#5FAEDB"/><stop offset="1" stop-color="#2C6C9C"/></linearGradient><radialGradient id="${id}s" cx=".32" cy=".24" r=".6"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".5" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
 <circle cx="50" cy="50" r="46" fill="url(#${id}b)"/><g clip-path="url(#${id}c)"><g class="lv"><path class="w3" d="${wave(47,3.2)}" fill="#3F86B8" opacity=".5"/><path class="w2" d="${wave(51,4.4)}" fill="#6DB6DE" opacity=".5"/><path class="w1" d="${wave(55,3.4)}" fill="url(#${id}w)" opacity=".82"/></g></g>
 <circle cx="50" cy="50" r="46" fill="url(#${id}s)"/><circle cx="50" cy="50" r="46" fill="none" stroke="#DDF1FB" stroke-opacity=".3" stroke-width=".8"/></svg>`}
{let q=0;const fill=()=>{q=0;document.querySelectorAll('.corb:not([data-t]),#br .orb:not([data-t])').forEach(el=>{el.dataset.t=1;el.innerHTML=tideSvg()});const e=document.querySelector('#br .end');if(e&&!e.dataset.t){e.dataset.t=1;e.querySelectorAll('p').forEach(p=>{if(/feel/i.test(p.textContent))p.remove()});e.querySelectorAll('.chips').forEach(c=>c.remove())}};
 new MutationObserver(()=>{if(!q)q=requestAnimationFrame(fill)}).observe(document.body,{childList:true,subtree:true})}
// the Timer page keeps one calm row instead of the long list
brList=function(){const wkm=calmWeek();return`<div class="clw m" data-a="bropen" style="margin-top:6px"><div class="orbw"><i class="corb"></i></div><div class="tx"><div class="ct">Take a minute</div><div class="cs">${wkm?wkm+' min this week':'Breathing, stillness or a body scan'}</div></div></div>`};
// mood is gone: nothing reads or writes it any more
try{delete FSX.mood}catch(_){}

// ---- Goal at every size and for every kind of goal: an arc from start to target
function gArc(pct,el,thin){const R=132,cx=150,cy=146,pt=(f,r)=>{const a=Math.PI*(1-f);return[cx+(r||R)*Math.cos(a),cy-(r||R)*Math.sin(a)]},arc=f=>{const [x,y]=pt(f);return`M${cx-R},${cy} A${R},${R} 0 0 1 ${x.toFixed(1)},${y.toFixed(1)}`},[px,py]=pt(pct),w=thin?7:4;
 let tick='';if(el!=null){const a=pt(el,R+10),b=pt(el,R-10);tick=`<path d="M${a[0].toFixed(1)},${a[1].toFixed(1)} L${b[0].toFixed(1)},${b[1].toFixed(1)}" stroke="rgba(243,241,236,.75)" stroke-width="${thin?3:1.5}" stroke-linecap="round"/>`}
 return`<svg viewBox="0 0 300 158" aria-hidden="true"><path d="${arc(1)}" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="${thin?4:2}" stroke-linecap="round"/><path d="${arc(Math.max(.004,pct))}" fill="none" stroke="var(--ac,#F07A4E)" stroke-width="${w}" stroke-linecap="round"/>${tick}<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${thin?15:9}" fill="var(--ac,#F07A4E)" opacity=".22"/><circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${thin?8:4.5}" fill="#F3F1EC"/></svg>`}
{const _g=goalW;goalW=function(l){const G=S.goal2;if(!G||!l||(G.due&&G.due<=realToday()))return _g.apply(this,arguments);
 try{const c=gCalc(G),pct=Math.max(0,Math.min(1,c.pct||0)),t=realToday(),tot=G.sd&&G.due?Math.max(1,dn(G.due)-dn(G.sd)):0,el0=tot?Math.max(0,Math.min(1,(dn(t)-dn(G.sd))/tot)):null,cus=G.type==='Custom',dev=G.type==='Develop',keep=!!c.tol,el=cus||keep?null:el0;
  const big=cus?Math.round(pct*100)+'%':dev?`${c.now!=null?c.now:0}/${c.target}`:c.now!=null?c.fmt(c.now):Math.round(pct*100)+'%',left=c.left!=null?`${c.left} day${c.left===1?'':'s'} left`:'Ongoing';
  const mid=cus?'of the time gone':dev?'sessions done':keep?'now':`${Math.round(pct*100)}% of the way`,behind=el!=null?el-pct:0,r1x=v=>Math.round(v*10)/10;
  const pace=keep?`Holding within <b>±${c.tol}${c.u}</b> of ${c.fmt(c.start)}.`:pct>=1&&!cus?'<b>Target reached.</b>':el==null?esc(c.sugg||''):behind>.12?`<b>Behind the line.</b> ${esc(c.sugg||'')}`:behind<-.05?`<b>Ahead of the line.</b> ${esc(c.sugg||'')}`:`<b>On the line.</b> ${esc(c.sugg||'')}`;
  const arcw=thin=>`<div class="garcw">${gArc(pct,el,thin)}<div class="gmid"><b>${big}</b><span>${mid}</span></div></div>`;
  if(l.w===1&&l.h===1)return`<div class="gv s" data-a="gopen">${wlab('flag','Goal')}${arcw(1)}<div class="gnm">${esc(G.name)}</div><div class="gsb">${left}</div></div>`;
  if(l.h===1)return`<div class="gv m" data-a="gopen">${arcw(1)}<div class="tx">${wlab('flag','Goal')}<div class="gnm">${esc(G.name)}</div><div class="gsb">${cus||dev||keep||c.now==null?left:`${c.fmt(c.now)} of ${c.fmt(c.target)}, ${left}`}</div><div class="gpc">${pace}</div></div></div>`;
  const gap=dev?Math.max(0,c.target-(c.now||0)):c.now!=null?Math.abs(c.target-c.now):null,wk=gap!=null&&c.left>0?gap/(c.left/7):null,u=dev?'':c.u;
  const st=cus?`<div><b>${Math.round(pct*100)}%</b><span>time gone</span></div><div><b>${c.left!=null?c.left:'-'}</b><span>day${c.left===1?'':'s'} left</span></div><div><b>${G.due?new Date(G.due+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'}):'-'}</b><span>deadline</span></div>`
   :`<div><b>${keep||gap==null?'-':r1x(gap)+u}</b><span>${dev?'sessions to go':'to go'}</span></div><div><b>${wk!=null&&!keep?r1x(wk)+u:'-'}</b><span>a week needed</span></div><div><b>${c.left!=null?c.left:'-'}</b><span>day${c.left===1?'':'s'} left</span></div>`;
  return`<div class="gv l" data-a="gopen">${wlab('flag','Goal')}<div class="gnm">${esc(G.name)}</div>${arcw(0)}${cus?'':`<div class="ends"><span>Start <b>${dev?0:c.fmt(c.start)}</b></span><span>${keep?'Range':'Target'} <b>${keep?'±'+c.tol+c.u:dev?c.target:c.fmt(c.target)}</b></span></div>`}<div class="st3">${st}</div><div class="pace">${pace}</div></div>`}catch(_){return _g.apply(this,arguments)}}}

// ---- sections fold. Weekly and set-once sections start folded; your choice is remembered.
const FOLD0={'diet:Nutrition':1,'diet:Body and habits':1,'plan:Your plans':1,'plan:Reports':1};
function foldApply(){const A=$('#app');if(!A)return;S.fold=S.fold||{};const hs=[...A.querySelectorAll(':scope>h3.dsec')];hs.forEach(h=>{if(h.classList.contains('emp'))return;let ttl=h.dataset.t;if(!ttl){ttl=h.dataset.t=h.textContent.trim();h.classList.add('fd');h.setAttribute('role','button');h.tabIndex=0;h.insertAdjacentHTML('beforeend','<span class="fct"></span><svg class="fch" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>')}
  const key=tab+':'+ttl,shut=S.fold[key]!=null?!!S.fold[key]:!!FOLD0[key];let n=h.nextElementSibling,c=0;const names=[];while(n&&!n.matches('h3.dsec,.nav,.navfade')){n.classList.toggle('fhid',shut);if(n.matches('.card,.sr')){c++;const t=n.querySelector('h2,.nm');if(t)names.push(t.textContent.replace(/\s*·.*$/,'').trim())}n=n.nextElementSibling}
  h.classList.toggle('shut',shut);h.setAttribute('aria-expanded',shut?'false':'true');const ct=h.querySelector('.fct');if(ct)ct.textContent=shut&&names.length?names.slice(0,3).join(', ')+(names.length>3?' and more':''):''})}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{foldApply();pgCog()}catch(_){}return r}}
window.addEventListener('click',e=>{const h=e.target.closest&&e.target.closest('#app>h3.dsec.fd');if(!h)return;e.stopImmediatePropagation();e.preventDefault();const key=tab+':'+h.dataset.t,shut=!h.classList.contains('shut');S.fold=S.fold||{};S.fold[key]=shut?1:0;save();foldApply();try{navigator.vibrate&&navigator.vibrate(4)}catch(_){}
 if(!shut){let n=h.nextElementSibling,i=0;while(n&&!n.matches('h3.dsec,.nav,.navfade')){if(!MRM())n.animate([{opacity:0,transform:'translateY(-6px)'},{opacity:1,transform:'none'}],{duration:280,delay:i++*40,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'});n=n.nextElementSibling}}},true);

// ---- one set-up button per page for the things you set once
const PGSET={diet:[['estopen','Calorie and macro goals','Work them out again or change them'],['dietpref','How you eat','Diet style and foods to avoid'],['mpopen','Meal prep','Prep days and what gets cooked'],['fstset','Fasting','Eating window and reminders'],['npopen','Reminders','Which nudges you get, and when']],
 plan:[['gopen','Goal','What you’re working towards'],['mufix','Exercise muscles','Tell Swell what an exercise works'],['npopen','Reminders','Which nudges you get, and when']]};
function pgCog(){const L=PGSET[tab];if(!L)return;const row=$('#app>.hdr>.row')||$('#app>.hdr');if(!row||row.querySelector('.pgcog'))return;const b=document.createElement('button');b.className='pgcog';b.dataset.a='pgset';b.setAttribute('aria-label','Set up this page');b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>';
 const stk=row.querySelector('.stkb');if(stk)stk.insertAdjacentElement('beforebegin',b);else row.appendChild(b)}
window.addEventListener('click',e=>{const el=e.target.closest&&e.target.closest('[data-a=pgset]');if(!el)return;e.stopImmediatePropagation();e.preventDefault();const L=PGSET[tab]||[];
 sheet(`<div class="pgs"><h2>${tab==='diet'?'Diet':'Workout'} set-up</h2>${L.map(([a,n,d])=>`<button class="opt" data-a="${a}"><span><b>${n}</b><small>${d}</small></span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>`).join('')}</div>`)},true);

{const R=RELEASES.find(r=>r.v===APP_VER);if(R){R.items=R.items.filter(x=>x.h!=='Calm'&&x.h!=='Clearer Goal and Meal prep'&&x.h!=='Mood and energy');
 R.items.push({i:'<circle cx="12" cy="12" r="9"/><path d="M4 13c2-2 4-2 6 0s4 2 6 0 3-1.5 4-.5"/>',h:'Calm',p:'Mood is replaced by Calm: water rising and falling in a glass circle. Tap it and pick what you need, from calming down to a body scan.'});
 R.items.push({i:'<path d="M4 18a8 8 0 0116 0"/><circle cx="12" cy="10" r="1.6"/>',h:'A clearer Goal',p:'Every size of the Goal widget now shows an arc from start to target, with a mark for where you’d need to be today.'});
 R.items.push({i:'<path d="M6 9l6 6 6-6"/>',h:'Tidier pages',p:'Tap a section heading to fold it away. Diet and Workout each have a small set-up button for the things you only set once.'})}}

