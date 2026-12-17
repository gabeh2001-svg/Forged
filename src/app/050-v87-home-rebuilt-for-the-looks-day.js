/* ===== v87: Home rebuilt for the looks (day header, workout card, one big number per widget) ===== */
// Research notes for this block:
// - One main figure per widget, with a small quiet label: size is picked up before conscious search, so the number you
//   need is found at a glance (Healey and Enns 2012, IEEE TVCG); Apple's widget guidance says the same, one key piece
//   of information, readable in a second (Apple HIG, Widgets).
// - The header leads with today's plan instead of a greeting. Seeing the "when and where" of a plan (push day, shop at
//   5pm, bed by 10:30pm) works like an implementation intention, which roughly doubles follow-through in studies
//   (Gollwitzer and Sheeran 2006, meta-analysis of 94 studies, d = 0.65).
// - The workout card puts Start and the first sets on Home: fewer steps to begin raises the chance a behaviour happens
//   (Fogg 2009, behaviour model, ability), and a cover you chose makes it feel like yours.
// - Macros are bars on a shared scale, because length is read more accurately than arcs or angles (Cleveland and
//   McGill 1984, JASA).
// Only applies with a look picked (Settings > Look); Classic Swell is unchanged.
(function(){const st=document.createElement('style');st.textContent=`
html[data-look] #app>.hdr{margin:4px 2px 12px}
html[data-look] .hdr .row{align-items:flex-end!important;flex-wrap:nowrap!important;gap:12px}
html[data-look] .hdr .row>div:first-child{flex:1;min-width:0}
html[data-look] .hdr .stkb{flex:none}
html[data-look] .hdr .tl{font-family:'Archivo',system-ui,sans-serif;font-size:44px;font-weight:900;font-stretch:74%;letter-spacing:-.01em;line-height:.95}
html[data-look] .hdr .tl::after{display:none}
html[data-look] .hsub{display:block;margin-top:6px;font-size:14px;line-height:1.35;color:var(--dim)}
html[data-ground=l] .hsub{color:#5E5B53}
html[data-look] .hdr .stkb{flex-direction:column;align-items:flex-end!important;gap:0!important;padding:0 0 2px 10px!important}
html[data-look] .hdr .stkb b{font-family:'Archivo',system-ui,sans-serif;font-size:30px;font-weight:900;font-stretch:70%;line-height:1;color:var(--ac)}
html[data-look] .hdr .stkb small{font-size:10px;font-weight:700;letter-spacing:.12em;color:var(--dim)}
html[data-ground=l] .hdr .stkb b{color:var(--p)}
html[data-look] .hdr .stkb svg{display:none}
html[data-look] #app>.card.cal{padding:8px 6px!important;border-radius:20px;margin-bottom:12px}
html[data-look] #app>.card.cal>.row,html[data-look] #app>.card.cal>p.sm{display:none!important}
html[data-look] .cal .cw7{margin:0;gap:4px}
html[data-look] .cal .cday{min-height:0;padding:7px 0 8px;gap:4px;border-radius:13px;justify-content:flex-start}
html[data-look] .cal .cday small{font-size:11px;font-weight:700;letter-spacing:.06em;color:rgba(243,241,236,.6)}
html[data-look] .cal .cday b{font-family:'Archivo',system-ui,sans-serif;font-size:20px;font-weight:800;font-stretch:75%}
html[data-look] .cal .cday .rest{display:none}
html[data-look] .cal .cday .chipw{position:relative;margin:2px auto 0;width:16px;height:4px;padding:0;border-radius:2px;font-size:0;background:var(--ac);border:0}
html[data-look] .cal .cday .chipw::before{content:"";position:absolute;inset:-12px -8px}
html[data-look] .cal .cday .dts{padding-top:2px;height:6px}
html[data-look] .cal .cday.now{background:#F3F1EC}
html[data-look] .cal .cday.now small,html[data-look] .cal .cday.now b{color:#141412}
html[data-look] .whero{position:relative;height:300px;border-radius:24px;overflow:hidden;margin:0 0 12px;isolation:isolate}
html[data-look] .whero.nocv{height:214px}
html[data-look] .whero>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-1}
html[data-look] .whero .wbg{position:absolute;inset:0;z-index:-1;background:radial-gradient(120% 90% at 85% 0%,color-mix(in srgb,var(--ac) 38%,transparent),transparent 60%),radial-gradient(90% 80% at 0% 100%,color-mix(in srgb,var(--ac) 16%,transparent),transparent 65%),var(--cg)}
html[data-look] .whero .wlb{position:absolute;top:13px;left:15px;font-size:10.5px;font-weight:700;letter-spacing:.12em;color:rgba(243,241,236,.75);text-transform:uppercase}
html[data-look] .whp{position:absolute;left:10px;right:10px;bottom:10px;padding:14px;border-radius:17px;background:rgba(12,12,12,.55);backdrop-filter:blur(18px) saturate(140%);-webkit-backdrop-filter:blur(18px) saturate(140%);border:1px solid rgba(255,255,255,.10);box-shadow:inset 0 1px 0 rgba(255,255,255,.14);color:#F3F1EC}
html[data-look] .whp .top{display:flex;align-items:center;justify-content:space-between;gap:12px}
html[data-look] .whp .k{display:block;font-size:11px;font-weight:700;letter-spacing:.12em;color:var(--ac);text-transform:uppercase}
html[data-look] .whp .n{display:block;font-family:'Archivo',system-ui,sans-serif;font-size:30px;font-weight:900;font-stretch:72%;line-height:1;text-transform:uppercase;margin-top:3px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
html[data-look] .whp .go{flex:none;height:48px;padding:0 22px;border:0;border-radius:14px;background:var(--ac);color:var(--on-ac);font:inherit;font-size:15px;font-weight:800;letter-spacing:.04em}
html[data-look] .whp .go.ghost{background:rgba(255,255,255,.12);color:#F3F1EC;font-weight:700;letter-spacing:0;font-size:14px}
html[data-look] .whp .ex{margin-top:10px;font-size:13.5px}
html[data-look] .whp .ex div{display:flex;justify-content:space-between;gap:10px;padding:7px 0;border-top:1px solid rgba(255,255,255,.10)}
html[data-look] .whp .ex span+span{color:rgba(243,241,236,.66);white-space:nowrap}
html[data-look] .whp p{margin:8px 0 0;font-size:13.5px;color:rgba(243,241,236,.72)}
html[data-look] .grid{grid-auto-rows:156px}
html[data-look] .wd{padding:13px 15px!important;border-radius:22px!important}
html[data-look] .wd .wl{gap:0}
html[data-look] .wd .wl svg{display:none}
html[data-look] .wd .wl span{font-size:10.5px!important;color:rgba(243,241,236,.66)}
html[data-look] .wd .wm{gap:2px}
html[data-look] .wd .wm b,html[data-look] .wd .cyw .big{font-family:'Archivo',system-ui,sans-serif;font-size:34px!important;font-weight:900;font-stretch:70%;line-height:1;letter-spacing:-.005em}
html[data-look] .wd .wm span,html[data-look] .wd .cyw .sm{font-size:12.5px!important;color:rgba(243,241,236,.66)!important}
html[data-look] .wd .cyw .big span{font-family:system-ui,sans-serif;font-stretch:100%}
html[data-look] .wd .wsb{height:4px;margin-top:8px;background:rgba(255,255,255,.10)}
html[data-look] .wd .spd{gap:6px;margin:0 0 8px}
html[data-look] .wd .spd i{width:20px;height:20px}
html[data-look] .wd .fpw .wl{display:flex;justify-content:space-between;margin-bottom:4px}
html[data-look] .wd .fpw .wi{display:flex;align-items:center;gap:12px;padding:7px 0;border-top:1px solid rgba(255,255,255,.09);font-size:15px}
html[data-look] .wd .fpw .wi .ck{width:22px;height:22px}
html[data-look] .wcal{display:flex;align-items:center;gap:16px;height:100%}
html[data-look] .wcal .l{flex:none;display:flex;flex-direction:column;gap:2px;min-width:0}
html[data-look] .wcal .l .wl{margin-bottom:auto}
html[data-look] .wcal .big{font-family:'Archivo',system-ui,sans-serif;font-size:40px;font-weight:900;font-stretch:70%;line-height:1;margin-top:18px}
html[data-look] .wcal small{font-size:12.5px;color:rgba(243,241,236,.66)}
html[data-look] .wcal .r{flex:1;display:flex;flex-direction:column;gap:9px;min-width:0}
html[data-look] .wcal .r div div:first-child{display:flex;justify-content:space-between;font-size:12.5px;margin-bottom:4px}
html[data-look] .wcal .r span+span{color:rgba(243,241,236,.66)}
html[data-look] .wcal .tr{height:5px;border-radius:3px;background:rgba(255,255,255,.10);overflow:hidden}
html[data-look] .wcal .tr i{display:block;height:100%;border-radius:3px}
html[data-look] .wcal1{display:flex;flex-direction:column;height:100%}
html[data-look] .wcal1 .big{margin-top:auto;font-family:'Archivo',system-ui,sans-serif;font-size:34px;font-weight:900;font-stretch:70%;line-height:1}
html[data-look] .wcal1 small{font-size:12.5px;color:rgba(243,241,236,.66)}
html[data-look] .wcal1 .tr{height:4px;border-radius:2px;background:rgba(255,255,255,.10);margin-top:8px;overflow:hidden}
html[data-look] .wcal1 .tr i{display:block;height:100%;background:var(--ac)}
html[data-look] .nav button span,html[data-look] .nav button small{text-transform:uppercase;font-size:10.5px;font-weight:800;letter-spacing:.06em}
html[data-look] #app>.card.motc{padding:12px 14px!important;display:flex;align-items:center;gap:12px;border-radius:20px}
html[data-look] #app>.card.motc h2{font-size:15px;margin:0}
html[data-look] #app>.card.motc p{display:none}
html[data-look] #app>.card.motc>*:last-child{margin:0 0 0 auto;display:flex;gap:6px;flex:none}
html[data-look] #app>.card.motc .btn{margin:0;padding:8px 13px;font-size:14px;width:auto;white-space:nowrap;min-height:0}
html[data-look] .wd[data-id=supp] .wm b{font-size:24px!important;font-stretch:78%}
html[data-look] .wd[data-id=supp] .wm span{-webkit-line-clamp:1}
html[data-look] .wd .fpw .wl{width:100%}
html[data-look] .wd .fpw .wl em{margin-left:auto;font-style:normal;font-size:12px;font-weight:500;letter-spacing:0;text-transform:none;color:rgba(243,241,236,.66)}
html[data-look] .wd[style*="grid-row:span 1"] .fpw .wi:nth-of-type(n+4){display:none}`;document.head.appendChild(st)})();
// today's plan in a line: workout, shop day, period, bedtime
function hdrLine(t){const r=realToday(),out=[],wd=new Date(t+'T12:00').getDay();
 if(t!==r)out.push(new Date(t+'T12:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'}));
 try{const d=dayWork(t);if(d)out.push(/day$/i.test(d.name)?d.name:d.name+' day');else if(activePlan())out.push('Rest day')}catch(_){}
 try{const sd=shopDay();if(sd!=null&&sd===wd)out.push('shop today');else if(sd!=null&&t===r&&sd===(wd+1)%7)out.push('shop tomorrow')}catch(_){}
 try{if(typeof cycOn==='function'&&cycOn()){const c=cycNow(t);if(c&&c.ph==='period')out.push('period day '+c.day)}}catch(_){}
 try{if(t===r){const b=bedEff();if(b!=null)out.push('bed by '+hm12f(Math.round(b/5)*5))}}catch(_){}
 if(!out.length)out.push('Nothing planned');return out.map((x,i)=>i?x:x[0].toUpperCase()+x.slice(1)).join(' · ')}
function hdrDress(){if(!S.nat||!NAT[S.nat]||tab!=='home')return;const H=$('#app>.hdr');if(!H||H.dataset.v87)return;H.dataset.v87=1;const t=today();
 const tl=H.querySelector('.tl');if(tl&&tl.firstChild&&tl.firstChild.nodeType===3)tl.firstChild.nodeValue=WK7[new Date(t+'T12:00').getDay()];
const row=H.querySelector('.row');if(row&&!H.querySelector('.hsub')){const L=row.firstElementChild;const w=document.createElement('div');row.insertBefore(w,L);w.appendChild(L);w.insertAdjacentHTML('beforeend',`<span class="hsub">${esc(hdrLine(t))}</span>`)}
 const sb=H.querySelector('.stkb');if(sb){const n=(sb.textContent||'').trim();sb.innerHTML=`<b>${esc(n)}</b><small>DAY STREAK</small>`}}
// the workout card that replaces the Start workout button
function wHero(){const t=today();let p=null,d=null;try{p=activePlan();d=dayWork(t)}catch(_){}
 if(!p)return`<div class="whero nocv"><div class="wbg"></div><span class="wlb">Workout</span><div class="whp"><div class="top"><div><span class="k">No plan yet</span><span class="n">Build a plan</span></div><button class="go" data-a="tab" data-i="plan">Create</button></div><p>Add your workout days once, and Swell fills your week.</p></div></div>`;
 if(!d){let n=null;try{n=nextSession()}catch(_){}return`<div class="whero nocv"><div class="wbg"></div><span class="wlb">Workout</span><div class="whp"><div class="top"><div><span class="k">Recovery</span><span class="n">Rest day</span></div><button class="go ghost" data-a="wsel">Train anyway</button></div>${n?`<p>Next: ${esc(n.name)} ${n.d===addDays(t,1)?'tomorrow':'on '+wkName(n.d)}.</p>`:''}</div></div>`}
 const ex=d.ex||[],sets=ex.reduce((a,e)=>a+(+e.s||3),0),min=Math.max(10,Math.round(sets*2.6/5)*5),img=typeof cvImg==='function'?cvImg(d):null;
 const ln=e=>`<div><span>${esc(e.n)}</span><span>${e.s?e.s+' × ':''}${esc(String(e.v||''))}${e.t&&/Time/i.test(e.t)?' s':''}</span></div>`;
 return`<div class="whero ${img?'':'nocv'}">${img?`<img src="${img}" alt="">`:'<div class="wbg"></div>'}<span class="wlb">Workout</span><div class="whp"><div class="top"><div style="min-width:0"><span class="k">${ex.length} exercise${ex.length===1?'':'s'} · ${min} min</span><span class="n">${esc(d.name)}</span></div><button class="go" data-a="wsel">START</button></div><div class="ex">${ex.slice(0,2).map(ln).join('')}</div></div></div>`}
{const _h=home;home=function(){let h=_h.apply(this,arguments);if(!S.nat||!NAT[S.nat])return h;if(typeof ED!=='undefined'&&ED){if(S.lay.some(l=>l.id==='work'))h=h.replace(/<button class="btn big on" data-a="wsel">[^<]*<\/button>/,'');return h}try{h=h.replace(/<button class="btn big on" data-a="wsel">[^<]*<\/button>/,S.lay.some(l=>l.id==='work')?'':wHero())}catch(_){}return h}}
// calories with macro bars
{const _wd=wd;wd=function(l){if(!l||l.id!=='macros'||!S.nat||!NAT[S.nat]||l.h===2)return _wd.apply(this,arguments);
 const m=S.macros[today()]||{},g=S.setup||{},kc=Math.round(+m.k||0),gk=+g.k||0,left=Math.max(0,gk-kc),pc=(v,G)=>G>0?Math.min(100,v/G*100):0;
 if(l.w===1)return`<div class="wcal1">${wlab('plate','Calories')}<span class="big">${kc.toLocaleString('en-GB')}</span><small>${gk?(left?left.toLocaleString('en-GB')+' left':'Goal reached'):'kcal today'}</small><div class="tr"><i style="width:${pc(kc,gk).toFixed(0)}%"></i></div></div>`;
 const bar=(k,n,c)=>{const v=Math.round(+m[k]||0),G=+g[k]||0;return`<div><div><span>${n}</span><span>${v} / ${G||'-'} g</span></div><div class="tr"><i style="width:${pc(v,G).toFixed(0)}%;background:${c}"></i></div></div>`};
 return`<div class="wcal"><div class="l">${wlab('plate','Calories')}<span class="big">${kc.toLocaleString('en-GB')}</span><small>${gk?(left?`${left.toLocaleString('en-GB')} left of ${gk.toLocaleString('en-GB')}`:'Goal reached'):'kcal today'}</small></div><div class="r">${bar('p','Protein','#F3F1EC')}${bar('f','Fat','rgba(243,241,236,.5)')}${bar('c','Carbs','var(--ac)')}</div></div>`}}
// shopping: the count sits beside the label instead of a line at the bottom
{const _wd=wd;wd=function(l){let h=_wd.apply(this,arguments);if(!l||l.id!=='shop'||!S.nat||!NAT[S.nat]||typeof h!=='string')return h;try{const vis=(h.match(/class="wi"/g)||[]).length,mm=h.match(/>and (\d+) more<\/span>/),n=vis+(mm?+mm[1]:0);
 h=h.replace(/<span class="sm" style="margin:auto 0 0">and \d+ more<\/span>/,'');if(n)h=h.replace(/(<div class="fpw"><div class="wl">[\s\S]*?<\/span>)/,`$1<em>${n} to get</em>`)}catch(_){}return h}}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{hdrDress()}catch(_){}return r}}
