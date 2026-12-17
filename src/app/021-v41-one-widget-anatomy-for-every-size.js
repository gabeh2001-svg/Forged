/* ===== v41: one widget anatomy for every size, glass status bar on scroll, calm guided workout transitions ===== */
(function(){const st=document.createElement('style');st.textContent=`
.sbar,.sbar.on::after{background:none}
.sbar{height:env(safe-area-inset-top,0px);background:rgba(10,12,20,.28)!important;backdrop-filter:blur(14px) saturate(1.7)!important;-webkit-backdrop-filter:blur(14px) saturate(1.7)!important;border-bottom:.5px solid rgba(255,255,255,.08);opacity:0;transition:opacity .28s var(--e-out)}
.sbar.on::after{display:none}
body.scrolled .sbar{opacity:1}
.wl{display:flex;align-items:center;gap:6px;font-size:13px;font-weight:600;color:var(--dim);letter-spacing:.01em;line-height:1.2;margin:0}
.wl svg{width:15px;height:15px;flex:none;opacity:.9}
.wd>.c{display:flex;flex-direction:column;min-height:100%}
.wm{margin-top:auto;display:flex;flex-direction:column;gap:3px;padding-top:10px}
.wm b{font-size:19px;line-height:1.2;font-weight:700}
.wm span,.wcen span{font-size:13px;line-height:1.35;color:var(--dim);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.wm span b,.wcen span b{font-size:inherit;color:#fff;font-weight:600}
.wcen{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;gap:4px}
.wcen .wl{margin-bottom:4px}
.wcen>b{font-size:22px;line-height:1.2;font-weight:700}
.wcen .btn{margin-top:6px;min-height:38px;padding:7px 18px}
.wm b{font-size:18px}
.wd.tall>.c>.wl{align-self:center}
.wd.tall .wl{justify-content:center}
#aw{transition:background-color .45s var(--e-out);margin:0!important;border-radius:0!important;font-size:16px;font-weight:400;line-height:1.45}
/* the guided steps are named load and rest, which also match small pill styles elsewhere; keep those off the screen itself */
#aw .fx-glow::after,#aw.fx-glow::after{display:none!important}
body:has(#aw) .fx-burst,body:has(#aw) .fx-float{display:none!important}`;document.head.appendChild(st)})();
addEventListener('scroll',()=>document.body.classList.toggle('scrolled',scrollY>6),{passive:true});
{const _r=render;render=function(){_r.apply(this,arguments);document.body.classList.toggle('scrolled',scrollY>6)}}
const WIS={lift:WI.lift,bag:WI.bag,plate:WI.plate,moon:WI.moon,
 cal:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',
 flag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>'};
const wlab=(ic,t)=>`<div class="wl">${WIS[ic]||''}<span>${esc(t)}</span></div>`;
const wbuild=(l,o)=>l.w===1?`${wlab(o.ic,o.lab)}<div class="wm"><b>${o.title}</b>${o.sub?`<span>${o.sub}</span>`:''}</div>`:`<div class="wcen">${wlab(o.ic,o.lab2||o.lab)}<b>${o.title}</b>${o.sub&&!o.btn?`<span>${o.sub}</span>`:''}${o.btn||''}</div>`;
function dayInfo(){const p=activePlan(),t=today();try{ensureSched()}catch(_){}const v=S.sch&&S.sch[t];return{p,v,d:p&&v!=null?p.days[v%p.days.length]:null}}
const whenTxt=d=>d===addDays(today(),1)?'tomorrow':'on '+wkName(d);
function smallW(l){const id=l.id;
 if(id==='work'){const {p,v,d}=dayInfo();
  if(!p)return wbuild(l,{ic:'lift',lab:'Workout',title:'No plan yet',sub:'Build one in the Workout tab.',btn:'<button class="btn on" data-a="tab" data-i="plan">Create a plan</button>'});
  if(v==null||!d){const n=nextSession();return wbuild(l,{ic:'moon',lab:'Today',title:'Rest day',sub:n?`Next: <b>${esc(n.name)}</b> ${whenTxt(n.d)}`:'Start a workout any time.'})}
  const k=(d.ex||[]).length;return wbuild(l,{ic:'lift',lab:'Today’s workout',lab2:`Today · ${k} exercise${k===1?'':'s'}`,title:esc(d.name),sub:`${k} exercise${k===1?'':'s'}${d.body?' · '+esc(d.body):''}`,btn:'<button class="btn on" data-a="awgo">Start workout</button>'})}
 if(id==='bring'){const {d}=dayInfo();const kit=d&&d.equip;return wbuild(l,{ic:'bag',lab:'Gym bag',title:kit?'Pack your bag':'Nothing to bring',sub:kit?esc(kit):'You’re travelling light today.'})}
 if(id==='next'){const n=nextSession();if(!n)return wbuild(l,{ic:'cal',lab:'Coming up',title:'Nothing planned',sub:'Your next session shows here.'});const p=activePlan(),day=p&&p.days.find(x=>x.name===n.name),k=day?(day.ex||[]).length:0;
  const wh=n.d===addDays(today(),1)?'Tomorrow':wkName(n.d);return wbuild(l,{ic:'cal',lab:l.w===1?'Coming up':(wh==='Tomorrow'?'Coming up tomorrow':'Coming up on '+wh),title:esc(n.name),sub:l.w===1?`${wh}${k?` · ${k} exercise${k===1?'':'s'}`:''}`:(k?`${k} exercise${k===1?'':'s'}`:'')})}
 if(id==='goal'&&!S.goal2&&!(S.goal&&S.goal.type))return wbuild(l,{ic:'flag',lab:'Goal',title:'No goal yet',sub:l.w===1?'Set one to track progress.':'Set a target and Swell tracks it for you.',btn:'<button class="btn on" data-a="gnew">Set a goal</button>'});
 return null}
{const _wd=wd;wd=function(l){let h=null;
 if(l&&!(l.w===2&&l.h===2)){try{h=smallW(l)}catch(_){h=null}if(h)return h}
 h=_wd.apply(this,arguments);
 if(l&&l.id==='macros'){h=h.replace(/^<h2[^>]*>Macros<\/h2>/,wlab('plate','Macros'))}
 if(l&&l.w===2&&l.h===2){const ic={work:'lift',bring:'bag',macros:'plate',next:'cal',goal:'flag'}[l.id]||'cal';h=h.replace(/^<h2[^>]*>(.*?)<\/h2>/,(m,t)=>wlab(/Rest/.test(t)?'moon':ic,t.replace(/<[^>]+>/g,'')));h=h.replace(/^<h2 style="font-size:15px[^>]*>Gym bag<\/h2>/,wlab('bag','Gym bag'))}
 return h}}
/* keep the page behind still while a guided workout is open, so nothing peeks round the edges */
{const _w0=awr;awr=function(){_w0.apply(this,arguments);const on=!!$('#aw'),h=document.documentElement;if(on)h.classList.add('lock');else if(!$('#sheet,#tour,#wn,#req,#lx2'))h.classList.remove('lock')}}
/* guided workout: the old screen eases out, the new one eases in. No sliding, no morphing, no glows */
AWPT=1e15;
if(typeof fxApply==='function'){const _fa=fxApply;fxApply=function(root){if(root&&root.id==='aw')return;return _fa.apply(this,arguments)}}
{const _w=awr;let busy=false,again=false;
 const key=()=>AW?AW.e+'|'+AW.s+'|'+AW.ph:'';
 const enter=o=>{if(!o||MRM())return;[...o.children].filter(c=>getComputedStyle(c).position!=='fixed'&&getComputedStyle(c).position!=='absolute'&&!c.classList.contains('pulse')).forEach((c,i)=>{c.getAnimations().forEach(x=>{if(!(x instanceof CSSAnimation))x.cancel()});c.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:320,delay:60+i*24,easing:'cubic-bezier(.16,1,.3,1)',fill:'backwards'})})};
 awr=function(){const o=$('#aw'),k=key(),args=arguments,self=this;
  if(busy){again=true;return}
  if(!o||!AW||!o.dataset.k||o.dataset.k===k||MRM()){_w.apply(self,args);const n=$('#aw');if(n){const fresh=!o;n.dataset.k=key();if(fresh)enter(n)}return}
  // v62: crossfade instead of fade-out, redraw, fade-in. A copy of the old step fades away on top while the new one is already
  // in place, so there is never an empty frame (the jitter when swapping a taken machine).
  const flow=c=>{const p=getComputedStyle(c).position;return p!=='fixed'&&p!=='absolute'};
  const gh=document.createElement('div');gh.setAttribute('aria-hidden','true');
  Object.assign(gh.style,{position:'fixed',inset:'0',zIndex:71,pointerEvents:'none'});
  [...o.children].filter(flow).forEach(c=>{const r=c.getBoundingClientRect(),k=c.cloneNode(true);k.removeAttribute('id');k.querySelectorAll('[id]').forEach(x=>x.removeAttribute('id'));
   Object.assign(k.style,{position:'fixed',left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',margin:'0',boxSizing:'border-box',animation:'none'});gh.appendChild(k)});
  document.body.appendChild(gh);_w.apply(self,args);const n=$('#aw');if(n){n.dataset.k=key();enter(n)}
  gh.animate([{opacity:1},{opacity:0}],{duration:160,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'}).onfinish=()=>gh.remove();setTimeout(()=>gh.remove(),400)}}
