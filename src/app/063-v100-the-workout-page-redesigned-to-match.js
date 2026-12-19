/* ===== v100: the Workout page, redesigned to match Home and Diet ===== */
// Research notes for this block:
// - The page leads with today's session and one Start button, the action people open it for (Fogg 2009: make the
//   target behaviour the easiest thing on the screen). The choice of a different session sits right under it, small.
// - Settings you set once (rest between sets) fold into a single row showing the current value, opened when needed
//   (progressive disclosure, NN/g 2006).
// - Plans read as cards with each day's name and exercise count, and the three ways to add a plan are equal tiles, so
//   none is hidden below the fold (Hick's law: a few equal options are picked faster than a long stack of buttons).
// Only applies with a look picked.
(function(){const st=document.createElement('style');st.textContent=`
html[data-look] #app.wv>h1,html[data-look] #app.wv>.card.dp{display:none!important}
html[data-look] #app.wv .whero{margin-bottom:10px}
html[data-look] #app.wv .whero .wprog{position:absolute;left:24px;right:24px;top:36px;height:4px;border-radius:2px;background:rgba(255,255,255,.14);overflow:hidden}
html[data-look] #app.wv .whero .wprog i{display:block;height:100%;background:var(--ac)}
html[data-look] .wkst>h2:first-child{display:none}
html[data-look] .wkst{padding:12px 14px!important}
html[data-look] .wkst>label{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:0!important;font-size:13.5px;color:rgba(243,241,236,.7);white-space:nowrap}
html[data-look] .wkst>label select{width:auto;max-width:62%;margin:0;padding:8px 30px 8px 12px;font-size:14px;border-radius:12px}
html[data-look] .wkst>[data-a=wsel]{display:none!important}
html[data-look] .wkst .wrest{margin-top:10px;border-top:1px solid rgba(255,255,255,.08);padding-top:2px}
html[data-look] .wkst .wrest>summary{list-style:none;cursor:pointer;display:flex;justify-content:space-between;align-items:center;padding:10px 0 6px;font-size:13.5px;color:rgba(243,241,236,.7)}
html[data-look] .wkst .wrest>summary::-webkit-details-marker{display:none}
html[data-look] .wkst .wrest>summary b{color:#F3F1EC;font-weight:700;display:flex;align-items:center;gap:8px}
html[data-look] .wkst .wrest>summary b::after{content:"";width:7px;height:7px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg);opacity:.6;transition:transform .2s}
html[data-look] .wkst .wrest[open]>summary b::after{transform:rotate(-135deg)}
html[data-look] .wkst .wrest h2{display:none}html[data-look] .wkst .wrest p.sm{font-size:12.5px;margin:2px 0 8px}
html[data-look] .wlog{all:unset;box-sizing:border-box;cursor:pointer;display:flex;align-items:center;gap:12px;width:100%;margin:0 0 12px;padding:13px 14px;border-radius:20px;background:var(--cg);border:1px solid rgba(255,255,255,.1);box-shadow:inset 0 1px 0 rgba(255,255,255,.12);color:#F3F1EC}
html[data-look] .wlog svg{width:22px;height:22px;flex:none;padding:7px;border-radius:11px;background:color-mix(in srgb,var(--ac) 22%,transparent);color:color-mix(in srgb,var(--ac) 80%,#fff);box-sizing:content-box}
html[data-look] .wlog b{display:block;font-size:15px}html[data-look] .wlog small{font-size:12.5px;color:rgba(243,241,236,.6)}
html[data-look] .wlog::after{content:"";margin-left:auto;width:7px;height:7px;border-right:2px solid rgba(243,241,236,.4);border-top:2px solid rgba(243,241,236,.4);transform:rotate(45deg)}
html[data-look] #app.wv>h2{display:none}
html[data-look] #app.wv>p.sm.wpi{font-size:12.5px;margin:-4px 4px 10px;color:var(--dim)}
html[data-ground=l] #app.wv>p.sm.wpi{color:#5E5B53}
html[data-look] #app.wv .sr{border-radius:22px;margin-bottom:10px}
html[data-look] #app.wv .sr .in{background:linear-gradient(var(--cg),var(--cg)),#141414!important;border:1px solid rgba(255,255,255,.1)!important;border-radius:22px!important;box-shadow:inset 0 1px 0 rgba(255,255,255,.12)!important;color:#F3F1EC}
html[data-look] #app.wv .sr .in.act-on{box-shadow:inset 0 0 0 1.5px var(--ac),inset 0 1px 0 rgba(255,255,255,.12)!important}
html[data-look] #app.wv .sr .in h2{font-family:'Archivo',system-ui,sans-serif;font-size:24px!important;font-weight:900;font-stretch:74%}
html[data-look] #app.wv .sr .pill{font-size:11px;padding:3px 9px;background:rgba(255,255,255,.08);border-radius:999px}
html[data-look] #app.wv .sr .pdr{background:rgba(255,255,255,.05)!important;border:0!important;border-radius:14px!important}
html[data-look] #app.wv .sr .pdn{background:color-mix(in srgb,var(--ac) 85%,#000)!important;color:var(--on-ac)!important;font-weight:800;text-transform:uppercase;font-size:11.5px;letter-spacing:.04em}
html[data-look] .wnew{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin:2px 0 14px}
html[data-look] .wnew button{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;min-height:84px;padding:10px 4px;border-radius:18px;background:var(--cg);border:1px solid rgba(255,255,255,.1);text-align:center;font-size:12.5px;font-weight:700;color:#F3F1EC}
html[data-look] .wnew button.pri{background:#F3F1EC;color:#141412}
html[data-look] .wnew svg{width:22px;height:22px}
html[data-look] #app.wv>.btn.big[data-a=newp],html[data-look] #app.wv>.btn.big[data-a=imp],html[data-look] #app.wv>.btn.big[data-a=impimg]{display:none!important}
html[data-look] #app.wv>.card:not(.wkst)>h2{font-size:10.5px!important;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:rgba(243,241,236,.62);margin-bottom:10px}`;document.head.appendChild(st)})();
function wkHeroFor(k){const [pi,di]=String(k||'').split('|'),p=(S.plans||[]).find(x=>x.id===pi),d=p&&p.days[+di];if(!d)return null;const t=today(),isT=(()=>{try{return dayWork(t)===d}catch(_){return false}})();
 const ex=d.ex||[],sets=ex.reduce((a,e)=>a+(+e.s||3),0),min=Math.max(10,Math.round(sets*2.6/5)*5),img=typeof cvImg==='function'?cvImg(d):null;
 const done=isT?(S.checks&&S.checks[t]||[]).filter(Boolean).length:0;
 const ln=e=>`<div><span>${esc(e.n)}</span><span>${e.s?e.s+' × ':''}${esc(String(e.v||''))}${e.t&&/Time/i.test(e.t)?' s':''}</span></div>`;
 return`<div class="whero ${img?'':'nocv'}" style="${img?'':'height:250px'}">${img?`<img src="${img}" alt="">`:'<div class="wbg"></div>'}<span class="wlb">${isT?'Today’s workout':'Chosen workout'}</span>${done?`<span class="wprog"><i style="width:${Math.round(done/Math.max(1,ex.length)*100)}%"></i></span>`:''}<div class="whp"><div class="top"><div style="min-width:0"><span class="k">${ex.length} exercise${ex.length===1?'':'s'} · ${min} min${done?` · ${done} done`:''}</span><span class="n">${esc(d.name)}</span></div><button class="go" data-a="wsel">${done?'CARRY ON':'START'}</button></div><div class="ex">${ex.slice(0,3).map(ln).join('')}</div></div></div>`}
/* wkDress(): the page is built by src/views/workout.js (2.0 Phase 7) */ /* 2.0 Phase 5: the one Progress view */
/* WKR moved to src/views/workout.js (2.0 Phase 7) */
/* a render patch for Workout, now part of src/views/workout.js (2.0 Phase 7) */
{const R=RELEASES.find(r=>r.v===APP_VER);if(R)R.items.push({i:'<path d="M3 12h18M6 8v8M18 8v8"/>',h:'A cleaner Workout page',p:'Today’s session up top with one Start button, your plans as cards, and rest times tucked into a single row.'})}
