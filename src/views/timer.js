/* ---------- Timer: one view (2.0 Phase 6) ----------
 Replaces timer() and timer0() in the base, v113's tmDress (which rebuilt the cards after they were drawn), v135's
 Breathe card injection and v39's "Delete timer" injection. Same actions as before (tal, auto, rgo, rrs, sgo, srs,
 tmpre, data-rt, savt, edt, runt, delt, xdelt and the running-timer buttons), so the base handlers still do the work.
 Changes, against the design rules in CLAUDE.md:
  - Overview first: the rest timer is the page's main thing, with the sets count inside it, because you rest between
    sets (they were two cards that did one job).
  - Quick actions get Undo: "+1 set" shows Undo for 5 seconds instead of a permanent "Minus one" button.
  - No form until it's asked for: "New timer" opens the form; the empty list says what a saved timer is for.
 Research: glanceable digits and the emptying ring are kept from v113 (NN/g on glanceability; Schoenfeld et al. 2016
 for the 1 to 3 minute presets). Undo instead of a reverse button: Nielsen's heuristic 3, user control and freedom
 (Nielsen 1994, from memory); forms only on request follow progressive disclosure (Nielsen 2006, from memory). */
let TNEW=false;
function timer(){const r=T.r,n=(S.tal=S.tal||{})[today()]||0,R=96,C=2*Math.PI*R,cur=Math.round(r.ms/1e3);
 const rt=(k,l,v)=>`<label>${l}<input type="number" inputmode="numeric" min="0" data-rt="${k}" value="${v}"></label>`;
 let run='';
 if(TR)run=`<div class="card tmrun"><h2>${esc(TR.n||'Timer')}</h2><small>Set ${TR.set} of ${TR.sets}</small>${TR.ph==='rest'?`<div class="num" id="trt">${fmt(trLeft())}</div><small>Rest</small><div class="tmact"><button class="btn on" data-a="tpause" aria-label="${TR.run?'Pause':'Carry on'}">${ico(TR.run?IC.pause:IC.play)}</button><button class="btn" data-a="tskip">Skip rest</button><button class="btn" data-a="tend">End</button></div>`:`<div class="num">Go</div><div class="tmact"><button class="btn on" data-a="tdone">Set done</button><button class="btn" data-a="tend">End</button></div>`}</div>`;
 const rest=`<div class="card tmrest" data-c="${C.toFixed(1)}"><h2>Rest timer</h2><span id="rst" hidden>${fmt(rLeft())}</span>
  <div class="tmrw"><svg viewBox="0 0 220 220" aria-hidden="true"><circle cx="110" cy="110" r="${R}" fill="none" stroke="rgba(255,255,255,.1)" stroke-width="10"/><circle class="tmarc" cx="110" cy="110" r="${R}" fill="none" stroke="var(--ac)" stroke-width="10" stroke-linecap="round" stroke-dasharray="${C.toFixed(1)}" stroke-dashoffset="0" transform="rotate(-90 110 110)"/></svg><div class="tdig" data-tdr>${tdig(rLeft(),1)}</div><div class="tlab">${r.run?'Resting':'Rest'}</div></div>
  <div class="tmpre">${TMPRE.map(([s,l])=>`<button class="chip ${cur===s?'on':''}" data-a="tmpre" data-i="${s}">${l}</button>`).join('')}</div>
  <div class="tmact"><button class="btn ${T.auto?'':'on'}" data-a="rgo">${r.run?'Pause':r.left>0&&r.left<r.ms?'Carry on':'Start rest'}</button><button class="btn" data-a="rrs">Reset</button></div>
  <details class="tmcus"><summary>Custom time</summary><div class="row">${rt('m','Minutes',Math.floor(r.ms/6e4))}${rt('s','Seconds',Math.floor(r.ms%6e4/1e3))}</div></details>
  <div class="tmsets"><div><small>Sets today</small><b>${n}</b></div><button class="btn ${T.auto?'on':''}" data-a="tal">+1 set</button></div>
  <div class="npr tmauto"><div><b>Start rest after each set</b><small>Rest begins when you tap +1 set.</small></div><button class="tg ${T.auto?'on':''}" data-a="auto" role="switch" aria-checked="${!!T.auto}" aria-label="Start rest after each set"></button></div></div>`;
 const sw=`<div class="card tmsw"><h2>Stopwatch</h2><span id="swt" hidden>${fmt(swNow())}</span><div class="tdig" data-tds>${tdig(swNow(),2)}</div><div class="tmact"><button class="btn on" data-a="sgo">${T.sw.run?'Pause':swNow()>0?'Carry on':'Start'}</button><button class="btn" data-a="srs">Reset</button></div></div>`;
 const list=(S.timers||[]).map((t,i)=>`<div class="sr"><div class="del" data-a="delt" data-i="${i}">Delete</div><div class="in tmrow" data-a="runt" data-i="${i}"><span class="ic">${ico(IC.timer)}</span><div class="tx"><b>${esc(t.n||'Timer')}</b><small>${t.s} sets, ${mmss(t.r)} rest</small></div><button class="btn" data-a="edt" data-i="${i}">Edit</button></div></div>`).join('');
 const editing=N&&N.ei!=null,open=TNEW||editing,f=(k,l)=>`<label>${l}<input type="number" inputmode="numeric" min="0" data-b="N.${k}" value="${esc(N[k]??'')}"></label>`;
 const form=open?`<div class="card tmform"><h2>${editing?'Edit timer':'New timer'}</h2><label>Name<input placeholder="e.g. Bench press" data-b="N.n" value="${esc(N.n||'')}"></label><div class="row">${f('s','Sets')}${f('m','Rest minutes')}${f('c','Rest seconds')}</div>
  <div class="tmact"><button class="btn on" data-a="savt">Save timer</button><button class="btn" data-a="tcan">Cancel</button></div>${editing?'<button class="btn dng tmdel" data-a="xdelt">Delete timer</button>':''}</div>`:'';
 const mine=`<h3 class="fsec">Your timers</h3>${list?`<div class="tmlist">${list}</div>`:open?'':'<p class="sm tmnone">Save the sets and rest you use for an exercise, then run it with one tap.</p>'}${form}${open?'':'<button class="btn tmnew" data-a="tnew">New timer</button>'}`;
 const calm=`<div class="card brcard"><h2>Breathe</h2><p class="sm">Guided breathing to calm down, focus or wind down for sleep.</p>${brList()}</div>`;
 return`<h1 class="tmh">Timer</h1>${run}${rest}${sw}${mine}${calm}`}
function timer0(){return timer()}
// Undo for +1 set (the base handler adds it; this only offers to take it back)
UNDO.tal=()=>{const t=today();return['Set added.',()=>{S.tal=S.tal||{};S.tal[t]=Math.max(0,(S.tal[t]||0)-1)}]};
document.addEventListener('click',e=>{const el=e.target.closest('#app [data-a=tnew],#app [data-a=tcan]');if(!el)return;e.stopImmediatePropagation();
 if(el.dataset.a==='tnew'){TNEW=true;N={};render();const i=$('#app .tmform input');if(i)i.focus({preventScroll:true});$('#app .tmform')?.scrollIntoView({block:'center',behavior:MRM()?'auto':'smooth'})}
 else{TNEW=false;N={};render()}},true);
// saving a valid timer, or deleting one, closes the form (the base handler saves and redraws)
document.addEventListener('click',e=>{const el=e.target.closest('#app [data-a=savt],#app [data-a=xdelt]');if(!el)return;
 if(el.dataset.a==='xdelt'||(+N.s>0&&(+N.m||0)*6e4+(+N.c||0)*1e3>0))TNEW=false},true);
// What's new
{const r=RELEASES.find(x=>x.v===APP_VER);if(r)r.items.push({i:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 2M9 2h6"/>',h:'A simpler Timer',p:'Sets now live in the rest timer, with Undo instead of Minus one. New timer opens the form only when you want it.'})}
