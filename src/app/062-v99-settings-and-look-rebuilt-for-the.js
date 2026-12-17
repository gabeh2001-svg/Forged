/* ===== v99: Settings and Look, rebuilt for the looks; the page colour follows your look ===== */
// Research notes for this block:
// - Settings as grouped lists of rows, each with an icon, a name and its current value, with switches for anything
//   that's simply on or off: this is the pattern people already know from their phone's own Settings, so nothing has
//   to be learned (Apple HIG, Lists and tables; Jakob's law, NN/g: users expect your app to work like the ones they
//   already use). A switch shows its state at a glance, where "On"/"Off" text has to be read.
// - One place for how Swell looks (presets, your own colours, and the effects), instead of a Look row and a separate
//   older Customise screen that disagreed with it (consistency and standards, Nielsen's heuristic 4).
(function(){const st=document.createElement('style');st.textContent=`
html[data-look] #sheet .mwc.setv{padding:0 0 calc(env(safe-area-inset-bottom,0px) + 16px)!important}
html[data-look] #sheet .setv>h2{font-family:'Archivo',system-ui,sans-serif;font-size:34px;font-weight:900;font-stretch:74%;margin:6px 18px 6px!important}
html[data-look] #sheet .setv>.btn[data-a=shx]{display:none}
html[data-look] #sheet .setv .sx{position:absolute;top:14px;right:14px;width:36px;height:36px;border-radius:50%;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.08);color:#fff;display:grid;place-items:center;padding:0;z-index:3}
html[data-look] #sheet .setv .sx svg{width:16px;height:16px}
html[data-look] #sheet .setv .setl{padding:0 14px;display:block}
html[data-look] #sheet .setv .setl>p.setg{margin:18px 6px 8px!important;font-size:11.5px;font-weight:700;letter-spacing:.12em;color:rgba(243,241,236,.55)}
html[data-look] #sheet .setv .sgrp{border-radius:18px;background:rgba(255,255,255,.055);border:1px solid rgba(255,255,255,.08);overflow:hidden}
html[data-look] #sheet .setv .sgrp>button{display:grid!important;grid-template-columns:34px 1fr auto 10px;align-items:center;gap:12px;width:100%;min-height:54px;padding:9px 14px!important;margin:0!important;border:0!important;border-top:1px solid rgba(255,255,255,.07)!important;border-radius:0!important;background:none!important;text-align:left;color:#F3F1EC}
html[data-look] #sheet .setv .sgrp>button:first-child{border-top:0!important}
html[data-look] #sheet .setv .sgrp>button:active{background:rgba(255,255,255,.06)!important}
html[data-look] #sheet .setv .sgrp>button>svg{width:34px!important;height:34px!important;padding:7px;border-radius:10px;background:color-mix(in srgb,var(--ac) 22%,transparent);color:color-mix(in srgb,var(--ac) 80%,#fff);box-sizing:border-box}
html[data-look] #sheet .setv .sgrp>button>span{display:flex;flex-direction:column;gap:1px;font-size:15.5px;font-weight:500;min-width:0}
html[data-look] #sheet .setv .sgrp>button>span>small{font-size:12.5px;color:rgba(243,241,236,.55);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
html[data-look] #sheet .setv .sgrp>button::after{content:"";width:7px;height:7px;border-right:2px solid rgba(243,241,236,.35);border-top:2px solid rgba(243,241,236,.35);transform:rotate(45deg)}
html[data-look] #sheet .setv .sgrp>button.tog::after{display:none}
html[data-look] #sheet .setv .sgrp>button.tog>span>small{display:none}
html[data-look] #sheet .setv .sgrp>button>i.sw{position:relative;width:50px;height:30px;border-radius:15px;background:rgba(255,255,255,.16);transition:background .22s;grid-column:3}
html[data-look] #sheet .setv .sgrp>button>i.sw::after{content:"";position:absolute;left:2px;top:2px;width:26px;height:26px;border-radius:50%;background:#fff;box-shadow:0 2px 6px rgba(0,0,0,.35);transition:transform .25s cubic-bezier(.3,1.3,.5,1)}
html[data-look] #sheet .setv .sgrp>button.on>i.sw{background:var(--ac)}html[data-look] #sheet .setv .sgrp>button.on>i.sw::after{transform:translateX(20px)}
.lkg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:2px 0 4px;padding:8px 6px 4px}
html[data-look] #sheet .mwc.setv.lkv{padding:16px 16px calc(env(safe-area-inset-bottom,0px) + 16px)!important}html[data-look] #sheet .setv.lkv .setl{padding:0}html[data-look] #sheet .setv.lkv>h2{margin:4px 0 6px!important}
.lkg button{all:unset;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:7px;font-size:12.5px;font-weight:600;color:rgba(243,241,236,.7)}
.lkg button.on{color:#fff}
.lkg .lkp{position:relative;display:block;width:100%;aspect-ratio:3/4;border-radius:16px;overflow:hidden;box-shadow:inset 0 0 0 1px rgba(255,255,255,.16),0 6px 16px rgba(0,0,0,.35);transition:transform .2s}
.lkg .lkp>em{position:absolute;inset:0}.lkg .lkp>s{position:absolute;left:10px;top:12px;width:45%;height:7px;border-radius:4px;background:var(--t)}
.lkg .lkp>u{position:absolute;left:9px;right:9px;bottom:9px;height:38%;border-radius:11px;background:rgba(14,14,14,.6);box-shadow:inset 0 1px 0 rgba(255,255,255,.18)}
.lkg .lkp>u::after{content:"";position:absolute;left:9px;bottom:10px;width:46%;height:9px;border-radius:5px;background:var(--a)}
.lkg button.on .lkp{transform:translateY(-2px);box-shadow:0 0 0 2px #141414,0 0 0 4px #fff,0 10px 20px rgba(0,0,0,.4)}
.lkg .lkp.cu{background:conic-gradient(from 200deg,#E0643A,#B4BF55,#4F98B8,#8C3E6A,#FF8E7A,#E0643A);display:grid;place-items:center}
.lkg .lkp.cu b{width:34px;height:34px;border-radius:50%;background:rgba(14,14,14,.7);color:#fff;display:grid;place-items:center;font-size:22px}
.lkh{margin:18px 4px 8px;font-size:11.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:rgba(243,241,236,.55)}`;document.head.appendChild(st)})();
// the page behind everything takes the look's colour, so nothing from an old colour shows round the edges
{const _n=natApply;natApply=function(){const r=_n.apply(this,arguments);try{const L=S.nat&&NAT[S.nat];if(L){const R=document.documentElement;R.style.background=L.tone;R.style.setProperty('--tone0',L.tone);document.body.style.background=L.tone;const m=document.querySelector('meta[name=theme-color]');if(m)m.setAttribute('content',L.tone)}}catch(_){}return r}}
try{natApply()}catch(_){}
// Settings: groups as cards, switches for on/off, one Look row, and an X to close
const SETON=/^(On|Off)$/;
function setDress(){const c=$('#sheet .mwc');if(!c||!S.nat||!NAT[S.nat])return;const L=c.querySelector('.setl');if(!L)return;c.classList.add('setv');
 if(!c.querySelector('.sx'))c.insertAdjacentHTML('afterbegin','<button class="sx" data-a="shx" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>');
 const lx=L.querySelector(':scope [data-a=lxopen]');if(lx)lx.remove();
 // wrap each group's rows in a card
 if(!c.querySelector('.lkg')){const B=[...L.querySelectorAll('button[data-a]')].filter(b=>!b.closest('.sgrp')||true);const loose=[...L.querySelectorAll(':scope>button')];
  if(loose.length||!L.querySelector('p.setg')){const all=[...L.querySelectorAll('button[data-a]')],used=new Set(),frag=document.createDocumentFragment();
   (typeof SETG!=='undefined'?SETG:[]).forEach(([name,acts])=>{const bs=acts.map(a=>all.find(b=>b.dataset.a===a)).filter(Boolean);if(!bs.length)return;const h=document.createElement('p');h.className='setg';h.textContent=name;const g=document.createElement('div');g.className='sgrp';bs.forEach(b=>{used.add(b);g.appendChild(b)});frag.append(h,g)});
   const rest=all.filter(b=>!used.has(b));if(rest.length){const h=document.createElement('p');h.className='setg';h.textContent='More';const g=document.createElement('div');g.className='sgrp';rest.forEach(b=>g.appendChild(b));frag.append(h,g)}
   L.innerHTML='';L.appendChild(frag)}}
 L.querySelectorAll('.sgrp>button').forEach(b=>{const sm=b.querySelector('span>small');const v=sm&&sm.textContent.trim();if(v&&SETON.test(v)){b.classList.add('tog');b.classList.toggle('on',v==='On');b.setAttribute('role','switch');b.setAttribute('aria-checked',v==='On');if(!b.querySelector('i.sw'))b.insertAdjacentHTML('beforeend','<i class="sw" aria-hidden="true"></i>')}else{b.classList.remove('tog','on');const s=b.querySelector('i.sw');s&&s.remove()}})}
{const _ss=settingsSheet;settingsSheet=function(){const r=_ss.apply(this,arguments);try{setDress()}catch(_){}return r}}
// keep the switches in step after a tap (the rows update their own text)
window.addEventListener('click',e=>{if(e.target.closest('#sheet .setv .sgrp>button'))setTimeout(()=>{try{setDress()}catch(_){}},0)});
{let busy=false;new MutationObserver(()=>{if(busy||!$('#sheet .setv'))return;busy=true;try{setDress()}catch(_){}busy=false}).observe(document.body,{subtree:true,characterData:true,childList:true})}
// one Look screen: the presets as previews, your own colours, and the effects
function lkBig(k,L){const t=L.g==='l'?'rgba(30,30,30,.55)':'rgba(255,255,255,.7)';return`<span class="lkp" style="--a:${L.ac};--t:${t}"><em style="background:radial-gradient(120% 70% at 90% 0%,${L.p}88,transparent 60%),${L.tone}"></em><s></s><u></u></span>`}
natSheet=function(){const E=Object.entries(NAT).filter(([k])=>k!=='custom');
 const fx=[['lqset','Liquid water and coffee',S.liquid!==false],['motset','Tilt the water widgets',S.motion==='yes'],['glint','Light on widget edges',S.glint!==false]];
 sheet(`<h2>Look</h2><p class="sm" style="margin:-2px 0 6px">Each look comes from something in nature. Your widgets stay dark glass.</p>
 <div class="lkg">${E.map(([k,L])=>`<button class="${S.nat===k?'on':''}" data-a="natpick" data-i="${k}" aria-label="${esc(L.n)}">${lkBig(k,L)}${esc(L.n)}</button>`).join('')}${NAT.custom?`<button class="${S.nat==='custom'?'on':''}" data-a="natpick" data-i="custom">${lkBig('custom',NAT.custom)}Yours</button>`:''}<button data-a="natcu"><span class="lkp cu"><b>+</b></span>${NAT.custom?'Edit yours':'Your colours'}</button></div>
 <p class="lkh">Effects</p><div class="setl"><p class="setg" style="display:none"></p>${fx.map(([a,n,on])=>`<button data-a="${a}">${ico('<circle cx="12" cy="12" r="3"/>')}<span>${n}<small>${on?'On':'Off'}</small></span></button>`).join('')}</div>
 <button class="btn big on" data-a="shx" style="margin-top:14px">Done</button>`);
 try{const c=$('#sheet .mwc');c.classList.add('setv','lkv');const L=c.querySelector('.setl');const g=document.createElement('div');g.className='sgrp';[...L.querySelectorAll(':scope>button')].forEach(b=>g.appendChild(b));L.appendChild(g);setDress();const x=c.querySelector('.sx');x&&x.remove();c.querySelector(':scope>.btn[data-a=shx]').style.display='block';c.querySelector(':scope>h2').style.margin='6px 0 6px'}catch(_){}};
// Customise look now opens the same screen
window.addEventListener('click',e=>{const el=e.target.closest('[data-a=lxopen]');if(!el||!S.nat)return;e.stopImmediatePropagation();e.preventDefault();natSheet()},true);
// a look picked here refreshes the screen in place
window.addEventListener('click',e=>{if(e.target.closest('#sheet .lkg [data-a=natpick]'))setTimeout(()=>{if($('#sheet .lkg'))natSheet()},0)});
